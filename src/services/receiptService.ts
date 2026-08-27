import { DealType, Status } from '../config/contract';

export interface TransactionReceipt {
  /** Unique receipt ID (e.g. 'rcpt_<agreementId>_<timestamp>') */
  id: string;
  agreementId: number;
  dealType: DealType;
  title: string;
  payer: string;
  payee: string;
  /** Amount in ETH (formatted) */
  amount: string;
  /** On-chain transaction hash */
  txHash: string;
  /** Timestamp (ms) when the receipt was created */
  completedAt: number;
  network: string;
  contractAddress: string;
  status: Status;
  /** Human-readable action that triggered the receipt */
  action: string;
}

const RECEIPTS_KEY = 'trustlock_receipts_v1';

function getStorageKey(walletAddress: string): string {
  return `${RECEIPTS_KEY}_${walletAddress.toLowerCase()}`;
}

export const receiptService = {
  getReceipts(walletAddress: string): TransactionReceipt[] {
    try {
      const key = getStorageKey(walletAddress);
      const data = localStorage.getItem(key);
      if (!data) return [];
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  getReceipt(walletAddress: string, receiptId: string): TransactionReceipt | null {
    const receipts = this.getReceipts(walletAddress);
    return receipts.find((r) => r.id === receiptId) || null;
  },

  saveReceipt(walletAddress: string, receipt: TransactionReceipt): TransactionReceipt {
    const receipts = this.getReceipts(walletAddress);
    // Avoid duplicates — a receipt for the same agreement + txHash should not be saved twice
    const exists = receipts.some(
      (r) => r.agreementId === receipt.agreementId && r.txHash === receipt.txHash
    );
    if (!exists) {
      receipts.unshift(receipt); // newest first
      localStorage.setItem(getStorageKey(walletAddress), JSON.stringify(receipts));
    }
    return receipt;
  },

  createReceipt(params: {
    agreementId: number;
    dealType: DealType;
    title: string;
    payer: string;
    payee: string;
    amount: string;
    txHash: string;
    network: string;
    contractAddress: string;
    status: Status;
    action: string;
  }): TransactionReceipt {
    return {
      ...params,
      id: `rcpt_${params.agreementId}_${Date.now()}`,
      completedAt: Date.now(),
    };
  },
};
