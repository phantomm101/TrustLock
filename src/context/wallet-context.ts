import { createContext } from 'react';
import type { WalletState } from '../types';

export interface WalletContextType {
  wallet: WalletState;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  switchNetwork: (chainId: number) => Promise<void>;
  simulateMockWallet: (customAddress?: string) => void;
  confirmModalAddress: string | null;
  closeConfirmationModal: () => void;
}

export const WalletContext = createContext<WalletContextType | undefined>(undefined);
