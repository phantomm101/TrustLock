export type AgreementType = 'saferent' | 'delivery' | 'freelance';

export type AgreementStatus = 
  | 'CREATED'
  | 'FUNDS_LOCKED'
  | 'WORK_STARTED'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'DISPUTED'
  | 'REFUNDED';

export type UserRole = 'renter' | 'owner' | 'buyer' | 'seller' | 'client' | 'freelancer';

export interface Milestone {
  id: string;
  title: string;
  amount: number; // in USDT / ETH
  status: 'PENDING' | 'SUBMITTED' | 'APPROVED' | 'RELEASED';
  submittedAt?: string;
  approvedAt?: string;
  deliverableUrl?: string;
}

export interface DisputeEvidence {
  beforeImageUrl?: string;
  afterImageUrl?: string;
  damagePercentage?: number;
  reason: string;
  filedBy: string;
  createdAt: string;
  status: 'AWAITING_ARBITER' | 'RESOLVED_REFUND' | 'RESOLVED_RELEASE';
  arbiterDecision?: string;
}

export interface Agreement {
  id: string;
  title: string;
  description: string;
  type: AgreementType;
  status: AgreementStatus;
  createdAt: string;
  updatedAt: string;
  totalAmount: number; // in USDT
  currency: 'USDT' | 'ETH';
  contractAddress: string;
  txHash: string;
  
  // Parties
  creatorAddress: string;
  counterpartyAddress: string;
  userRole: UserRole; // relative to logged in demo user
  
  // SafeRent specific
  rentalDetails?: {
    itemName: string;
    rentalFee: number;
    securityDeposit: number;
    durationDays: number;
    pickupImageUrl?: string;
    returnImageUrl?: string;
    isPickedUp?: boolean;
    isReturned?: boolean;
  };

  // Verified Delivery specific
  deliveryDetails?: {
    productName: string;
    deliveryAddress: string;
    trackingCode?: string;
    senderQrCode: string;
    receiverQrCode: string;
    senderQrDataUrl?: string;
    receiverQrDataUrl?: string;
    backendAgreementId?: string;
    backendTxHash?: string;
    isQrScanned?: boolean;
  };

  // Freelance Escrow specific
  freelanceDetails?: {
    projectTitle: string;
    milestones: Milestone[];
  };

  // Dispute record if any
  dispute?: DisputeEvidence;
}

export interface WalletState {
  address: string | null;
  chainId: number | null;
  networkName: string;
  balanceETH: string;
  balanceUSDT: string;
  isConnected: boolean;
  isConnecting: boolean;
  ensName?: string | null;
}

export interface UserReputation {
  address: string;
  trustScore: number; // 0 - 100
  completedRentals: number;
  successfulTransactions: number;
  totalVolumeUSDT: number;
  disputeWinRate: number; // percentage
  memberSince: string;
  badges: string[];
}
