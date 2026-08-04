import abiData from '../../ABI.json';

export const CONTRACT_ADDRESS = '0x92B5c4bE63697b0b2b66023f05ef1DfF1eAca489';

export const TRUST_LOCK_ABI = abiData;

export enum DealType {
  RENTAL = 0,
  PURCHASE = 1,
  FREELANCE = 2,
}

export enum Status {
  CREATED = 0,
  ACTIVE = 1,
  IN_TRANSIT = 2,
  DELIVERED = 3,
  RETURNED = 4,
  DISPUTED = 5,
  RESOLVED = 6,
  RELEASED = 7,
  CANCELLED = 8,
}

export const DEAL_TYPE_LABELS: Record<DealType, string> = {
  [DealType.RENTAL]: 'SafeRent',
  [DealType.PURCHASE]: 'Verified Delivery',
  [DealType.FREELANCE]: 'Freelance Escrow',
};

export const DEAL_TYPE_DESCRIPTIONS: Record<DealType, string> = {
  [DealType.RENTAL]: 'Rentals & purchases with security deposits & condition photo hashing.',
  [DealType.PURCHASE]: 'E-Commerce purchases with dual QR verification and live tracking.',
  [DealType.FREELANCE]: 'Milestone-based freelance contract with client release approval.',
};

export const STATUS_LABELS: Record<Status, string> = {
  [Status.CREATED]: 'Created',
  [Status.ACTIVE]: 'Active',
  [Status.IN_TRANSIT]: 'In Transit',
  [Status.DELIVERED]: 'Delivered',
  [Status.RETURNED]: 'Item Returned',
  [Status.DISPUTED]: 'Disputed',
  [Status.RESOLVED]: 'Dispute Resolved',
  [Status.RELEASED]: 'Funds Released',
  [Status.CANCELLED]: 'Cancelled',
};

export const STATUS_COLORS: Record<Status, { bg: string; text: string; border: string }> = {
  [Status.CREATED]: { bg: 'rgba(59, 130, 246, 0.1)', text: '#60A5FA', border: 'rgba(59, 130, 246, 0.3)' },
  [Status.ACTIVE]: { bg: 'rgba(16, 185, 129, 0.1)', text: '#34D399', border: 'rgba(16, 185, 129, 0.3)' },
  [Status.IN_TRANSIT]: { bg: 'rgba(245, 158, 11, 0.1)', text: '#FBBF24', border: 'rgba(245, 158, 11, 0.3)' },
  [Status.DELIVERED]: { bg: 'rgba(168, 85, 247, 0.1)', text: '#C084FC', border: 'rgba(168, 85, 247, 0.3)' },
  [Status.RETURNED]: { bg: 'rgba(14, 165, 233, 0.1)', text: '#38BDF8', border: 'rgba(14, 165, 233, 0.3)' },
  [Status.DISPUTED]: { bg: 'rgba(239, 68, 68, 0.15)', text: '#F87171', border: 'rgba(239, 68, 68, 0.4)' },
  [Status.RESOLVED]: { bg: 'rgba(236, 72, 153, 0.1)', text: '#F472B6', border: 'rgba(236, 72, 153, 0.3)' },
  [Status.RELEASED]: { bg: 'rgba(34, 197, 94, 0.15)', text: '#4ADE80', border: 'rgba(34, 197, 94, 0.4)' },
  [Status.CANCELLED]: { bg: 'rgba(107, 114, 128, 0.1)', text: '#9CA3AF', border: 'rgba(107, 114, 128, 0.3)' },
};
