import React, { createContext, useState, useEffect, type ReactNode } from 'react';
import type { WalletState } from '../types';
import { getEthersBrowserProvider, shortenAddress, SUPPORTED_NETWORKS } from '../lib/ethers';

interface WalletContextType {
  wallet: WalletState;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  switchNetwork: (chainId: number) => Promise<void>;
  simulateMockWallet: (customAddress?: string) => void;
}

const DEFAULT_CONNECTED_ADDRESS = '0x71C4A51f28bB020436d40c6A4C2E4aF7E8159E42';

export const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [wallet, setWallet] = useState<WalletState>({
    address: DEFAULT_CONNECTED_ADDRESS,
    chainId: 11155111, // Sepolia
    networkName: 'Sepolia Testnet',
    balanceETH: '1.842',
    balanceUSDT: '4,250.00',
    isConnected: true,
    isConnecting: false,
    ensName: 'trustlock.eth',
  });

  useEffect(() => {
    // Check if window.ethereum exists and listen to account/chain changes
    if (typeof window !== 'undefined' && (window as unknown as { ethereum?: { on: (event: string, cb: (...args: unknown[]) => void) => void } }).ethereum) {
      const eth = (window as unknown as { ethereum: { on: (event: string, cb: (...args: unknown[]) => void) => void } }).ethereum;
      
      eth.on('accountsChanged', (accounts: unknown) => {
        const accs = accounts as string[];
        if (accs.length > 0) {
          setWallet(prev => ({
            ...prev,
            address: accs[0],
            isConnected: true
          }));
        } else {
          setWallet(prev => ({
            ...prev,
            address: null,
            isConnected: false
          }));
        }
      });

      eth.on('chainChanged', (_chainIdHex: unknown) => {
        window.location.reload();
      });
    }
  }, []);

  const connectWallet = async () => {
    setWallet(prev => ({ ...prev, isConnecting: true }));
    try {
      const provider = await getEthersBrowserProvider();
      if (provider) {
        const accounts = await provider.send('eth_requestAccounts', []);
        const network = await provider.getNetwork();
        const address = accounts[0];
        const balance = await provider.getBalance(address);
        
        const matchingNet = SUPPORTED_NETWORKS.find(n => n.id === Number(network.chainId));

        setWallet({
          address,
          chainId: Number(network.chainId),
          networkName: matchingNet ? matchingNet.name : 'Unknown Network',
          balanceETH: (Number(balance) / 1e18).toFixed(3),
          balanceUSDT: '4,250.00',
          isConnected: true,
          isConnecting: false,
          ensName: shortenAddress(address),
        });
      } else {
        // Fallback to demo simulated wallet if MetaMask is not detected
        setTimeout(() => {
          setWallet({
            address: DEFAULT_CONNECTED_ADDRESS,
            chainId: 11155111,
            networkName: 'Sepolia Testnet',
            balanceETH: '1.842',
            balanceUSDT: '4,250.00',
            isConnected: true,
            isConnecting: false,
            ensName: 'trustlock.eth',
          });
        }, 600);
      }
    } catch (err) {
      console.error('Wallet connection failed', err);
      // Fallback
      setWallet(prev => ({ ...prev, isConnecting: false }));
    }
  };

  const disconnectWallet = () => {
    setWallet({
      address: null,
      chainId: null,
      networkName: 'Disconnected',
      balanceETH: '0.00',
      balanceUSDT: '0.00',
      isConnected: false,
      isConnecting: false,
      ensName: null,
    });
  };

  const switchNetwork = async (chainId: number) => {
    const targetNet = SUPPORTED_NETWORKS.find(n => n.id === chainId);
    if (!targetNet) return;

    if (typeof window !== 'undefined' && (window as unknown as { ethereum?: { request: (args: unknown) => Promise<unknown> } }).ethereum) {
      try {
        await (window as unknown as { ethereum: { request: (args: unknown) => Promise<unknown> } }).ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: `0x${chainId.toString(16)}` }],
        });
      } catch (err) {
        console.warn('Network switch error:', err);
      }
    }

    setWallet(prev => ({
      ...prev,
      chainId,
      networkName: targetNet.name,
    }));
  };

  const simulateMockWallet = (customAddress?: string) => {
    const addr = customAddress || DEFAULT_CONNECTED_ADDRESS;
    setWallet({
      address: addr,
      chainId: 11155111,
      networkName: 'Sepolia Testnet',
      balanceETH: '2.500',
      balanceUSDT: '5,000.00',
      isConnected: true,
      isConnecting: false,
      ensName: shortenAddress(addr),
    });
  };

  return (
    <WalletContext.Provider
      value={{
        wallet,
        connectWallet,
        disconnectWallet,
        switchNetwork,
        simulateMockWallet,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};
