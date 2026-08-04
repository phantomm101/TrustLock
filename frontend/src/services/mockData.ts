import type { Agreement, UserReputation } from '../types';
import { TRUSTLOCK_CONTRACT_ADDRESS } from '../lib/contractABI';

export const INITIAL_MOCK_AGREEMENTS: Agreement[] = [
  {
    id: 'tl-rent-101',
    title: 'Ducati Scrambler 800 - Weekend Rental',
    description: 'Security deposit and 3-day weekend rental fee for Ducati Scrambler motorcycle. Requires return in original condition.',
    type: 'saferent',
    status: 'FUNDS_LOCKED',
    createdAt: '2026-08-02T10:00:00Z',
    updatedAt: '2026-08-02T10:15:00Z',
    totalAmount: 450,
    currency: 'USDT',
    contractAddress: '0x82A1B7e93bC920141aB21bC751a44eB10C058911',
    txHash: '0x7a8f9c0d1e2b3a4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c',
    creatorAddress: '0x71C4A51f28bB020436d40c6A4C2E4aF7E8159E42', // Current connected user (Renter)
    counterpartyAddress: '0x94B8291c9E10293841029410A840d129C0142941', // Vehicle Owner
    userRole: 'renter',
    rentalDetails: {
      itemName: 'Ducati Scrambler 800 (2024)',
      rentalFee: 150,
      securityDeposit: 300,
      durationDays: 3,
      pickupImageUrl: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80',
      returnImageUrl: undefined,
      isPickedUp: true,
      isReturned: false,
    }
  },
  {
    id: 'tl-del-202',
    title: 'MacBook Pro M3 Max 16" Purchase',
    description: 'Escrow for peer-to-peer sale of 16-inch M3 Max MacBook Pro. Funds unlocked upon physical QR scan verification.',
    type: 'delivery',
    status: 'WORK_STARTED',
    createdAt: '2026-08-01T14:30:00Z',
    updatedAt: '2026-08-03T09:00:00Z',
    totalAmount: 2800,
    currency: 'USDT',
    contractAddress: TRUSTLOCK_CONTRACT_ADDRESS,
    txHash: '0x3b2a1c0f9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8b7a6f5e4d3c2b',
    creatorAddress: '0x71C4A51f28bB020436d40c6A4C2E4aF7E8159E42', // Buyer
    counterpartyAddress: '0x4819C0a821B76102910245C108529C0198421054', // Tech Seller
    userRole: 'buyer',
    deliveryDetails: {
      productName: 'MacBook Pro 16" M3 Max 36GB RAM 1TB SSD',
      deliveryAddress: '742 Evergreen Terrace, Tech District, SF',
      trackingCode: 'TL-FEDEX-998241',
      senderQrCode: 'TRUSTLOCK:QR:SENDER:tl-del-202:SECRET889',
      receiverQrCode: 'TRUSTLOCK:QR:RECEIVER:tl-del-202:SECRET441',
      isQrScanned: false
    }
  },
  {
    id: 'tl-free-303',
    title: 'DeFi Staking Dashboard & Smart Contract Audit UI',
    description: 'Full stack React + Web3 dashboard integration for decentralized yield aggregator with 3 milestone releases.',
    type: 'freelance',
    status: 'WORK_STARTED',
    createdAt: '2026-07-28T11:00:00Z',
    updatedAt: '2026-08-04T08:20:00Z',
    totalAmount: 1800,
    currency: 'USDT',
    contractAddress: '0x51E28a1c97B94101eC53112A346C89d8161726a4',
    txHash: '0x1f2e3d4c5b6a7f8e9d0c1b2a3f4e5d6c7b8a9f0e1d2c3b4a5f6e7d8c9b0a1f2e',
    creatorAddress: '0x551A08c81928410294C7192A0142941094821039', // Client
    counterpartyAddress: '0x71C4A51f28bB020436d40c6A4C2E4aF7E8159E42', // Freelancer (Current User)
    userRole: 'freelancer',
    freelanceDetails: {
      projectTitle: 'DeFi Yield Dashboard Development',
      milestones: [
        {
          id: 'ms-1',
          title: 'UI Design & Component System Architecture',
          amount: 500,
          status: 'RELEASED',
          submittedAt: '2026-07-30T16:00:00Z',
          approvedAt: '2026-07-30T18:30:00Z',
          deliverableUrl: 'https://github.com/example/trustlock-ui-components'
        },
        {
          id: 'ms-2',
          title: 'Web3 Wallet Hook Integration & Contract Binding',
          amount: 700,
          status: 'SUBMITTED',
          submittedAt: '2026-08-03T20:15:00Z',
          deliverableUrl: 'https://github.com/example/trustlock-web3-hooks'
        },
        {
          id: 'ms-3',
          title: 'Sepolia Testnet Deployment & E2E Testing',
          amount: 600,
          status: 'PENDING'
        }
      ]
    }
  },
  {
    id: 'tl-rent-104',
    title: 'Sony FX3 Cinema Camera Kit Rental',
    description: 'Camera body, 24-70mm GM lens, wireless audio receiver, and 3 batteries for 2-day video shoot.',
    type: 'saferent',
    status: 'COMPLETED',
    createdAt: '2026-07-20T09:00:00Z',
    updatedAt: '2026-07-23T17:00:00Z',
    totalAmount: 600,
    currency: 'USDT',
    contractAddress: '0x1111222233334444555566667777888899990000',
    txHash: '0x8899aabbccddeeff00112233445566778899aabbccddeeff0011223344556677',
    creatorAddress: '0x71C4A51f28bB020436d40c6A4C2E4aF7E8159E42',
    counterpartyAddress: '0x3333444455556666777788889999000011112222',
    userRole: 'renter',
    rentalDetails: {
      itemName: 'Sony FX3 Cinema Camera Package',
      rentalFee: 200,
      securityDeposit: 400,
      durationDays: 2,
      pickupImageUrl: 'https://images.unsplash.com/photo-1512790182412-b19e6d614397?auto=format&fit=crop&w=800&q=80',
      returnImageUrl: 'https://images.unsplash.com/photo-1512790182412-b19e6d614397?auto=format&fit=crop&w=800&q=80',
      isPickedUp: true,
      isReturned: true
    }
  },
  {
    id: 'tl-rent-105',
    title: 'Electric Scooter (Segway Ninebot G30)',
    description: '1 week commuter scooter rental. Dispute filed due to rear tire puncture upon return.',
    type: 'saferent',
    status: 'DISPUTED',
    createdAt: '2026-07-15T12:00:00Z',
    updatedAt: '2026-07-22T14:30:00Z',
    totalAmount: 180,
    currency: 'USDT',
    contractAddress: '0x9999888877776666555544443333222211110000',
    txHash: '0xffee00112233445566778899aabbccddeeff00112233445566778899aabbccdd',
    creatorAddress: '0x71C4A51f28bB020436d40c6A4C2E4aF7E8159E42',
    counterpartyAddress: '0x7777888899990000111122223333444455556666',
    userRole: 'renter',
    rentalDetails: {
      itemName: 'Segway Ninebot Max G30',
      rentalFee: 80,
      securityDeposit: 100,
      durationDays: 7,
      pickupImageUrl: 'https://images.unsplash.com/photo-1597043731179-c5c72199b1a5?auto=format&fit=crop&w=800&q=80',
      returnImageUrl: 'https://images.unsplash.com/photo-1597043731179-c5c72199b1a5?auto=format&fit=crop&w=800&q=80',
      isPickedUp: true,
      isReturned: true
    },
    dispute: {
      beforeImageUrl: 'https://images.unsplash.com/photo-1597043731179-c5c72199b1a5?auto=format&fit=crop&w=800&q=80',
      afterImageUrl: 'https://images.unsplash.com/photo-1597043731179-c5c72199b1a5?auto=format&fit=crop&w=800&q=80',
      damagePercentage: 35,
      reason: 'Rear tire puncture caused by nail on road. Owner requesting partial security deposit deduction for replacement tire.',
      filedBy: '0x7777888899990000111122223333444455556666',
      createdAt: '2026-07-22T14:30:00Z',
      status: 'AWAITING_ARBITER'
    }
  }
];

export const INITIAL_USER_REPUTATION: UserReputation = {
  address: '0x71C4A51f28bB020436d40c6A4C2E4aF7E8159E42',
  trustScore: 87,
  completedRentals: 12,
  successfulTransactions: 18,
  totalVolumeUSDT: 14850,
  disputeWinRate: 100,
  memberSince: 'Oct 2024',
  badges: ['Early Adopter', 'Verified Identity', 'Zero Default', 'Top Freelancer']
};
