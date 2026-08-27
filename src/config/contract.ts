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

/** Theme/query key per deal type — drives product identity on create + detail pages. */
export const DEAL_TYPE_THEME: Record<DealType, string> = {
  [DealType.RENTAL]: 'rental',
  [DealType.PURCHASE]: 'purchase',
  [DealType.FREELANCE]: 'freelance',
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

export const STATUS_COLORS: Record<Status, { bg: string; text: string; border: string; dot: string }> = {
  [Status.CREATED]: { bg: '#EFF8FF', text: '#175CD3', border: '#B2DDFF', dot: '#2E90FA' },
  [Status.ACTIVE]: { bg: '#ECFDF3', text: '#067647', border: '#ABEFC6', dot: '#12B76A' },
  [Status.IN_TRANSIT]: { bg: '#FFFAEB', text: '#B54708', border: '#FEDF89', dot: '#F79009' },
  [Status.DELIVERED]: { bg: '#F9F5FF', text: '#6941C6', border: '#E9D7FE', dot: '#9E77ED' },
  [Status.RETURNED]: { bg: '#F0F9FF', text: '#026AA2', border: '#BAE6FD', dot: '#0BA5EC' },
  [Status.DISPUTED]: { bg: '#FEF3F2', text: '#B42318', border: '#FECDCA', dot: '#F04438' },
  [Status.RESOLVED]: { bg: '#FDF2FA', text: '#C11574', border: '#FCCEEE', dot: '#EE46BC' },
  [Status.RELEASED]: { bg: '#ECFDF3', text: '#067647', border: '#ABEFC6', dot: '#12B76A' },
  [Status.CANCELLED]: { bg: '#F2F4F7', text: '#475467', border: '#EAECF0', dot: '#98A2B3' },
};
