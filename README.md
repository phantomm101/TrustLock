# TrustLock

> Escrow secured by code. Lock funds in an Ethereum smart contract and release them only when both sides keep their word.

## Overview

TrustLock is a comprehensive Web3 escrow platform built on Ethereum (Sepolia testnet). It provides three product lines — **SafeRent**, **Verified Delivery**, and **Freelance Escrow** — all powered by a single smart contract primitive.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite
- **Animations:** Framer Motion, Anime.js v4
- **Web3:** ethers.js v6, MetaMask integration
- **Styling:** Custom CSS design system (no Tailwind)
- **Fonts:** Sora (UI), JetBrains Mono (code)

## Features

- 🔐 **Wallet Authentication** — Connect via MetaMask, sign to verify identity
- 📜 **Smart Contract Escrow** — Funds locked in Ethereum code, not custodied
- 🏠 **SafeRent** — Rental deposit escrow with damage assessment
- 📦 **Verified Delivery** — QR-verified pickup/dropoff escrow
- 💼 **Freelance Escrow** — Milestone-based payment releases
- ⚖️ **Arbitration Portal** — On-chain dispute resolution with evidence
- 📊 **Trust Score** — On-chain reputation system
- 📱 **Fully Responsive** — Mobile-first, works on all screen sizes

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Type-check
npx tsc --noEmit

# Lint
npm run lint
```

## Project Structure

```
src/
  components/
    animations/     # Reusable animation components (BlurText, SplitText, TiltCard, etc.)
    agreements/     # Agreement forms (Rental, Purchase, Freelance)
    auth/           # Authentication components
    layout/         # Navbar, Footer, MarketingNav, MorphingNav
    shared/         # Avatar, Button, Modal, ParticleNetwork, EscrowFlow, etc.
  context/          # Web3Context (wallet, auth, contract state)
  hooks/            # Custom hooks (useAnimeScrollReveal, useAnimeCounter, etc.)
  pages/            # Route pages (Landing, Dashboard, Connect, etc.)
  services/         # Storage, receipt services
  config/           # Contract config, product definitions
  types/            # TypeScript type definitions
  utils/            # Crypto utilities
```

## Animation System

The landing page uses a hybrid animation system:

- **Framer Motion** — Scroll-triggered reveals, parallax, staggered entrances
- **Anime.js v4** — Card entrance animations, scroll-triggered effects
- **Custom hooks** — `useAnimeScrollReveal`, `useAnimeCounter`
- **Reusable components** — `BlurText`, `SplitText`, `CountUp`, `TiltCard`, `FloatingOrb`, `MagneticButton`

All animations respect `prefers-reduced-motion` and use GPU-accelerated properties (transform, opacity).

## Smart Contract

- **Network:** Sepolia testnet
- **Contract:** TrustLock Escrow (see `src/config/contract.ts`)
- **Features:** Create agreements, lock funds, release on conditions, dispute resolution

## Running in Production

The app is deployed on Vercel. The smart contract runs on Sepolia testnet.

```bash
# Preview production build
npm run preview
```

## License

2nd place winner at EAG Hackathon 2026.
