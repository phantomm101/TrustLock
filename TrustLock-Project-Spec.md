# TrustLock — Developer Project Spec

**Event:** EAG Hackathon 2026
**Track:** Real-World Ethereum Applications
**Tagline:** *"Don't send money to a person, send it to code that only lets go when both sides keep their word."*

---

## 1. Project Overview

TrustLock is a blockchain-powered escrow platform on Ethereum that secures three real-world transaction types under one shared engine:

1. **SafeRent** — Rentals & purchases (houses, cars, items) with security deposits
2. **Verified Delivery** — Purchases requiring delivery confirmation (builds trust for small businesses)
3. **Freelance Escrow** — Milestone-based payments for freelance work

All three share **one core smart contract** with a `dealType` flag that changes release logic — this is a deliberate architecture decision to keep the hackathon build scoped and the demo coherent ("one engine, three front doors").

**Core principle:** Funds are never sent peer-to-peer. They are locked in a smart contract and released automatically only when on-chain-verifiable conditions are met.

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Smart Contracts | Solidity ^0.8.x, Hardhat |
| Blockchain | Ethereum Sepolia testnet |
| Backend | Node.js + TypeScript, Express (or Fastify) |
| Frontend | React + TypeScript, Vite |
| Web3 integration | ethers.js v6 |
| Wallet connection | MetaMask / WalletConnect |
| File/image storage | IPFS (via web3.storage or Pinata) |
| Database (off-chain metadata) | PostgreSQL or SQLite (Prisma ORM) |
| QR generation/scanning | `qrcode` (gen) + `html5-qrcode` (scan) |
| Live location (delivery) | Browser Geolocation API + WebSocket (Socket.io) |

> **Why an off-chain DB at all?** The blockchain stores the trust-critical state (amounts, hashes, status). The DB stores everything else — user profiles, item listings, chat, notifications — so we don't pay gas for data that doesn't need tamper-proofing.

---

## 3. Architecture Overview

```
┌─────────────────┐      ┌──────────────────┐      ┌─────────────────────┐
│   Frontend       │      │   Backend API     │      │   Smart Contract     │
│  (React + TS)    │◄────►│  (Node + TS)      │◄────►│  (Solidity/Sepolia)  │
│                  │      │                    │      │                      │
│ - Wallet connect │      │ - Auth/sessions    │      │ - Escrow logic       │
│ - Create deal UI │      │ - Off-chain data   │      │ - Deal state         │
│ - QR scan/gen    │      │ - IPFS upload proxy│      │ - Fund release       │
│ - Live map       │      │ - Notification hub │      │ - Dispute flags      │
└─────────────────┘      └────────┬───────────┘      └─────────────────────┘
                                    │
                          ┌─────────▼─────────┐
                          │  PostgreSQL/SQLite │
                          │  (users, listings, │
                          │  notifications)     │
                          └────────────────────┘
```

**Golden rule for devs:** If a piece of data determines *where money goes*, it must live on-chain (or be a hash anchored on-chain). If it's just UX/display data, it lives in the off-chain DB.

---

## 4. Smart Contract Spec

### 4.1 Shared Base Struct

```solidity
enum DealType { RENTAL, PURCHASE, FREELANCE }
enum Status { CREATED, ACTIVE, IN_TRANSIT, DELIVERED, RETURNED, DISPUTED, RESOLVED, RELEASED, CANCELLED }

struct Agreement {
    uint256 id;
    DealType dealType;
    address payer;      // renter / buyer / client
    address payee;      // owner / seller / freelancer
    uint256 amount;      // total value locked (interpretation varies by dealType)
    Status status;
    uint256 createdAt;
    uint256 deadline;    // dispute window / duration, depending on type
    bool disputed;
}
```

Each `dealType` extends this with type-specific fields (see below). For the hackathon, store type-specific data in **parallel mappings** keyed by `agreementId` rather than one giant struct — keeps gas costs sane and code readable.

### 4.2 RENTAL (SafeRent)

```solidity
struct RentalDetails {
    uint256 rentalFee;         // paid to owner immediately, non-refundable
    uint256 securityDeposit;   // held in escrow
    bytes32 pickupImageHash;   // IPFS hash of pickup condition photos
    bytes32 returnImageHash;   // IPFS hash of return condition photos
    uint8 damagePercent;       // set only if disputed & resolved
}
```

**Functions:**
- `createRental(address renter, uint256 fee, uint256 deposit, uint256 duration)`
- `confirmPickup(uint256 id, bytes32 imageHash)` — owner or renter, sets `pickupImageHash`, status → `ACTIVE`
- `confirmReturn(uint256 id, bytes32 imageHash)` — sets `returnImageHash`, status → `RETURNED`, starts 24hr dispute window
- `raiseDispute(uint256 id)` — owner only, before window closes
- `resolveDispute(uint256 id, uint8 damagePercent)` — **arbiter role only**, splits deposit accordingly
- `claimDeposit(uint256 id)` — callable by anyone once window passes with no dispute; sends full deposit to renter

### 4.3 PURCHASE (Verified Delivery)

```solidity
struct PurchaseDetails {
    bytes32 senderQRHash;      // hash of sender's unique QR payload
    bytes32 receiverQRHash;    // hash of receiver's unique QR payload
    bool pickedUp;
    bool delivered;
}
```

**Functions:**
- `createPurchase(address seller, uint256 amount)` — buyer deposits full `amount`
- `scanSenderQR(uint256 id, bytes32 qrProof)` — delivery agent, verifies against `senderQRHash`, status → `IN_TRANSIT`
- `scanReceiverQR(uint256 id, bytes32 qrProof)` — delivery agent at drop-off, verifies against `receiverQRHash`, status → `DELIVERED`, **auto-calls internal `_release()`**
- `raiseDispute(uint256 id)` — buyer only, within 48hr window post-delivery
- `cancelIfNotShipped(uint256 id)` — buyer, if seller hasn't triggered pickup within 48hrs

> **QR security note for devs:** Don't put the raw QR payload on-chain — only its hash. The QR code itself encodes a secret (agreement ID + random salt), generated at creation and delivered to each party off-chain (e.g., in-app, not printed publicly). Scanning submits the secret to the contract, which checks `keccak256(secret) == storedHash`. This prevents anyone who *sees* the QR in a photo from replaying it, since only whoever holds the physical/digital code at the right moment scans it.

### 4.4 FREELANCE (Milestone Escrow)

```solidity
struct Milestone {
    string description;
    uint256 amount;
    bool approved;
    bool released;
}
// mapping(uint256 agreementId => Milestone[]) milestones
```

**Functions:**
- `createFreelanceDeal(address freelancer, Milestone[] calldata milestones)` — client deposits sum of all milestone amounts
- `submitMilestone(uint256 id, uint256 milestoneIndex)` — freelancer, starts 72hr window
- `approveMilestone(uint256 id, uint256 milestoneIndex)` — client, releases that milestone's funds immediately
- `claimMilestone(uint256 id, uint256 milestoneIndex)` — freelancer, callable after window passes with no rejection
- `rejectMilestone(uint256 id, uint256 milestoneIndex, string calldata reason)` — client, freezes that milestone pending renegotiation/arbitration

### 4.5 Arbiter Role (hackathon scope)

```solidity
address public arbiter; // single trusted address for the demo
modifier onlyArbiter() { require(msg.sender == arbiter); _; }
```
Keep it simple: one arbiter wallet (can literally be a backend-controlled key for the demo). Note in your pitch that production would use a staked, decentralized arbiter pool — but don't build that today.

---

## 5. Backend Spec (Node.js + TypeScript)

### 5.1 Responsibilities
- Wallet-based auth (sign-in with Ethereum / SIWE-style nonce signing — no passwords)
- Proxy image/file uploads to IPFS, return hash to frontend for on-chain anchoring
- Generate & store QR secrets (encrypted at rest), map them to agreement IDs
- Listen to on-chain events (via ethers.js provider) and push real-time updates to frontend (Socket.io)
- Serve listings (items for rent/sale, freelance gigs) from the off-chain DB
- Live location relay for delivery tracking (WebSocket room per agreement)

### 5.2 Suggested Folder Structure

```
/backend
  /src
    /config          # env, chain config, contract addresses/ABI
    /routes
      auth.routes.ts
      listings.routes.ts
      agreements.routes.ts
      upload.routes.ts
      delivery.routes.ts
    /services
      contract.service.ts   # ethers.js contract read/write wrapper
      ipfs.service.ts
      qr.service.ts
      notification.service.ts
    /events
      chainListener.ts       # subscribes to contract events, syncs DB
    /db
      schema.prisma
      client.ts
    /sockets
      deliveryTracking.ts
    server.ts
  .env.example
  package.json
  tsconfig.json
```

### 5.3 Core API Endpoints (indicative)

| Method | Route | Purpose |
|---|---|---|
| POST | `/auth/nonce` | Get nonce to sign for wallet login |
| POST | `/auth/verify` | Verify signature, issue session token |
| POST | `/listings` | Create a rental/purchase listing |
| GET | `/listings` | Browse listings |
| POST | `/agreements` | Create agreement record (mirrors on-chain create) |
| GET | `/agreements/:id` | Get full agreement status (on-chain + off-chain merged) |
| POST | `/upload/image` | Upload image → IPFS → return hash |
| POST | `/delivery/:id/location` | Delivery agent pushes location update |
| GET | `/delivery/:id/track` | WebSocket upgrade for live tracking |

### 5.4 Environment Variables

```
RPC_URL=              # Sepolia RPC (Alchemy/Infura)
CONTRACT_ADDRESS=
ARBITER_PRIVATE_KEY=   # backend-held, hackathon-only
IPFS_API_KEY=
DATABASE_URL=
JWT_SECRET=
```

---

## 6. Frontend Spec (React + TypeScript)

### 6.1 Core Screens

1. **Wallet connect / onboarding**
2. **Dashboard** — active agreements across all 3 types, status badges
3. **Create Agreement flow** — branches by `dealType`:
   - Rental: item details, deposit amount, duration, pickup photo capture
   - Purchase: item, price, generates sender/receiver QR pair
   - Freelance: milestone builder (add/remove milestones with amounts)
4. **Agreement Detail view** — status timeline, action buttons contextual to role (payer vs payee) and current status
5. **QR Scanner screen** — for delivery agent role, camera-based scan
6. **Live Tracking view** — map with delivery agent's live location (buyer side)
7. **Dispute view** — side-by-side before/after images (rental), reason input, arbiter decision display

### 6.2 Suggested Folder Structure

```
/frontend
  /src
    /components
      /agreements
        RentalCreateForm.tsx
        PurchaseCreateForm.tsx
        FreelanceCreateForm.tsx
        AgreementCard.tsx
        StatusTimeline.tsx
      /qr
        QRGenerate.tsx
        QRScanner.tsx
      /delivery
        LiveMap.tsx
      /shared
        WalletConnectButton.tsx
        ImageUploader.tsx
    /hooks
      useContract.ts
      useWallet.ts
      useSocket.ts
    /pages
      Dashboard.tsx
      CreateAgreement.tsx
      AgreementDetail.tsx
      Dispute.tsx
    /lib
      contractABI.ts
      ethers.ts
      api.ts
    App.tsx
  .env.example
  package.json
  tsconfig.json
```

### 6.3 Key UX Notes
- Every state-changing button (confirm pickup, scan QR, approve milestone) should trigger a wallet signature — make the loading/pending states obvious, testnet confirmations aren't instant.
- Show gas cost estimate before any write transaction, even if using testnet ETH — reinforces the "this is real" feel for the demo.
- Status timeline component should be shared across all 3 deal types (just different step labels) — don't build 3 separate timeline components.

---

## 7. Demo Script (for the 3-min showcase)

1. **Rental:** Create a motorcycle rental, upload pickup photo, simulate return with a *damaged* photo, raise dispute, show arbiter resolving split.
2. **Purchase:** Create a purchase, show both QR codes, scan sender QR (live location triggers), scan receiver QR → funds auto-release live on screen.
3. **Freelance:** Show a 2-milestone gig, approve milestone 1 live, show partial fund release.

End on the shared-engine point: *"Three completely different real-world problems, one smart contract, one trust guarantee."*

---

## 8. Build Priority (given ~3.5hr window)

1. Deploy base contract with all 3 `dealType` structures — **do this first, everything depends on it**
2. Purchase flow end-to-end (simplest, most demo-able — QR scan → auto release)
3. Rental flow (pickup/return photo hash + dispute)
4. Freelance flow (milestone approve/claim)
5. Polish frontend only after all 3 flows work on testnet, even ugly

**Do not** build user profiles, ratings, search/filter, or anything not required to demo the three core flows. Cut scope aggressively — a working end-to-end flow beats a polished but broken one.
