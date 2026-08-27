import { DealType, Status } from '../config/contract';

export interface Agreement {
  id: number;
  /**
   * Per-account agreement number (1-based) for the wallet currently viewing.
   * Each account numbers its own agreements independently (1, 2, 3…), unlike the
   * global on-chain `id`. Absent when no account is active or the agreement
   * doesn't involve the active account — fall back to `id` in that case.
   */
  accountSeq?: number;
  dealType: DealType;
  payer: string;
  payee: string;
  amount: bigint; // wei
  formattedAmount: string; // ETH
  status: Status;
  createdAt: number;
  deadline: number;
  disputed: boolean;
  rentalDetails?: RentalDetails;
  purchaseDetails?: PurchaseDetails;
  milestones?: Milestone[];
  // Off-chain metadata
  title?: string;
  description?: string;
  pickupImageUrl?: string;
  returnImageUrl?: string;
  senderSecret?: string;
  receiverSecret?: string;
}

export interface RentalDetails {
  rentalFee: bigint;
  securityDeposit: bigint;
  formattedFee: string;
  formattedDeposit: string;
  pickupImageHash: string;
  returnImageHash: string;
  damagePercent: number;
}

export interface PurchaseDetails {
  senderQRHash: string;
  receiverQRHash: string;
  pickedUp: boolean;
  delivered: boolean;
}

export interface Milestone {
  index: number;
  description: string;
  amount: bigint;
  formattedAmount: string;
  submitted: boolean;
  submittedAt: number;
  approved: boolean;
  released: boolean;
}

export type UserRole = 'all' | 'payer' | 'payee' | 'arbiter' | 'agent';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
  txHash?: string;
}
