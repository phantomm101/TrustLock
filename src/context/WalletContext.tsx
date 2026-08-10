import React, { useState, useEffect, type ReactNode } from 'react';
import type { WalletState } from '../types';
import { WalletContext } from './wallet-context';
import { getEthersBrowserProvider, shortenAddress, SUPPORTED_NETWORKS } from '../lib/ethers';
import { CheckCircle2, X } from 'lucide-react';

const DEFAULT_CONNECTED_ADDRESS = '0x71C4A51f28bB020436d40c6A4C2E4aF7E8159E42';

export const WalletProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [confirmModalAddress, setConfirmModalAddress] = useState<string | null>(null);

  const [wallet, setWallet] = useState<WalletState>(() => {
    const savedAddress = localStorage.getItem('trustlock_wallet_address');
    const savedConnected = localStorage.getItem('trustlock_wallet_connected');
    
    // Only connect automatically if explicitly connected previously
    if (savedAddress && savedConnected === 'true') {
      return {
        address: savedAddress,
        chainId: 11155111,
        networkName: 'Sepolia Testnet',
        balanceETH: '1.842',
        balanceUSDT: '4,250.00',
        isConnected: true,
        isConnecting: false,
        ensName: shortenAddress(savedAddress),
      };
    }

    return {
      address: null,
      chainId: null,
      networkName: 'Disconnected',
      balanceETH: '0.00',
      balanceUSDT: '0.00',
      isConnected: false,
      isConnecting: false,
      ensName: null,
    };
  });

  useEffect(() => {
    if (wallet.isConnected && wallet.address) {
      localStorage.setItem('trustlock_wallet_address', wallet.address);
      localStorage.setItem('trustlock_wallet_connected', 'true');
    } else {
      localStorage.removeItem('trustlock_wallet_address');
      localStorage.setItem('trustlock_wallet_connected', 'false');
    }
  }, [wallet.isConnected, wallet.address]);

  useEffect(() => {
    if (typeof window !== 'undefined' && (window as unknown as { ethereum?: { on: (event: string, cb: (...args: unknown[]) => void) => void } }).ethereum) {
      const eth = (window as unknown as { ethereum: { on: (event: string, cb: (...args: unknown[]) => void) => void } }).ethereum;
      
      eth.on('accountsChanged', (accounts: unknown) => {
        const accs = accounts as string[];
        if (accs.length > 0) {
          setWallet(prev => ({
            ...prev,
            address: accs[0],
            isConnected: true,
            ensName: shortenAddress(accs[0])
          }));
        } else {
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
        }
      });

      eth.on('chainChanged', () => {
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
        setConfirmModalAddress(address);
      } else {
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
          setConfirmModalAddress(DEFAULT_CONNECTED_ADDRESS);
        }, 600);
      }
    } catch (err) {
      console.error('Wallet connection failed', err);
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
    localStorage.removeItem('trustlock_wallet_address');
    localStorage.setItem('trustlock_wallet_connected', 'false');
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
    setConfirmModalAddress(addr);
  };

  const closeConfirmationModal = () => {
    setConfirmModalAddress(null);
  };

  return (
    <WalletContext.Provider
      value={{
        wallet,
        connectWallet,
        disconnectWallet,
        switchNetwork,
        simulateMockWallet,
        confirmModalAddress,
        closeConfirmationModal,
      }}
    >
      {children}

      {/* Confirmation Modal when Wallet Connects */}
      {confirmModalAddress && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(9,9,11,0.85)', backdropFilter: 'blur(16px)' }}>
          <div className="rounded-3xl max-w-sm w-full p-6 shadow-2xl relative text-center border border-blue-500/30" style={{ background: '#121215' }}>
            <button onClick={closeConfirmationModal} className="absolute top-4 right-4 p-1.5 rounded-xl hover:bg-white/10 text-zinc-400 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
            <div className="w-14 h-14 rounded-2xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-white font-sans mb-1">Wallet Connected!</h3>
            <p className="text-xs text-zinc-400 mb-4">Your Web3 wallet has been authenticated and linked for escrow smart contracts.</p>
            <div className="p-3 bg-white/5 rounded-xl border border-white/10 font-mono text-xs text-blue-300 mb-5 break-all">
              {confirmModalAddress}
            </div>
            <button
              onClick={closeConfirmationModal}
              className="w-full py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-blue-500 to-cyan-400 text-black hover:opacity-90 transition-all shadow-md shadow-blue-500/20"
            >
              Continue to Application
            </button>
          </div>
        </div>
      )}
    </WalletContext.Provider>
  );
};
