import React, { useState } from 'react';
import { useWallet } from '../../hooks/useWallet';
import { Wallet, LogOut, ChevronDown, CheckCircle2, ExternalLink, Copy, Check } from 'lucide-react';
import { shortenAddress, SUPPORTED_NETWORKS } from '../../lib/ethers';

export const WalletConnectButton: React.FC = () => {
  const { wallet, connectWallet, disconnectWallet, switchNetwork } = useWallet();
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyAddress = () => {
    if (wallet.address) {
      navigator.clipboard.writeText(wallet.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!wallet.isConnected) {
    return (
      <button
        onClick={connectWallet}
        disabled={wallet.isConnecting}
        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-95"
        style={{
          background: 'linear-gradient(135deg, #10b981, #059669)',
          color: '#000',
          boxShadow: '0 0 20px rgba(16,185,129,0.25)',
        }}
      >
        <Wallet className="w-4 h-4" />
        {wallet.isConnecting ? 'Connecting...' : 'Connect Wallet'}
      </button>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200"
        style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          color: '#e2e8f0',
        }}
      >
        <div className="dot-live" />
        <span className="font-mono text-[13px]" style={{ color: '#10b981' }}>
          {wallet.ensName || shortenAddress(wallet.address)}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} style={{ color: 'rgba(255,255,255,0.4)' }} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-72 rounded-2xl shadow-2xl z-50 overflow-hidden" style={{
            background: '#0d1117',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 25px 80px rgba(0,0,0,0.6)',
          }}>
            {/* Header */}
            <div className="p-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="dot-live" />
                  <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#10b981' }}>Connected</span>
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full" style={{
                  background: 'rgba(16,185,129,0.1)',
                  border: '1px solid rgba(16,185,129,0.2)',
                  color: '#10b981',
                }}>
                  {wallet.networkName}
                </span>
              </div>

              {/* Address row */}
              <div className="flex items-center justify-between p-2.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <span className="font-mono text-[12px]" style={{ color: '#e2e8f0' }}>
                  {shortenAddress(wallet.address)}
                </span>
                <div className="flex items-center gap-1">
                  <button onClick={copyAddress} className="p-1.5 rounded-lg transition-colors hover:bg-white/5">
                    {copied ? <Check className="w-3.5 h-3.5" style={{ color: '#10b981' }} /> : <Copy className="w-3.5 h-3.5" style={{ color: 'rgba(255,255,255,0.4)' }} />}
                  </button>
                  <a href={`https://sepolia.etherscan.io/address/${wallet.address}`} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg transition-colors hover:bg-white/5">
                    <ExternalLink className="w-3.5 h-3.5" style={{ color: 'rgba(255,255,255,0.4)' }} />
                  </a>
                </div>
              </div>
            </div>

            {/* Balances */}
            <div className="p-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <div className="text-[10px] uppercase tracking-wider mb-1" style={{ color: 'rgba(255,255,255,0.35)' }}>ETH</div>
                  <div className="font-mono font-bold text-sm text-white">{wallet.balanceETH}</div>
                </div>
                <div className="p-2.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <div className="text-[10px] uppercase tracking-wider mb-1" style={{ color: 'rgba(255,255,255,0.35)' }}>USDT</div>
                  <div className="font-mono font-bold text-sm" style={{ color: '#10b981' }}>${wallet.balanceUSDT}</div>
                </div>
              </div>
            </div>

            {/* Network selector */}
            <div className="p-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <div className="text-[10px] uppercase tracking-wider mb-2" style={{ color: 'rgba(255,255,255,0.3)' }}>Switch Network</div>
              <div className="space-y-1">
                {SUPPORTED_NETWORKS.map(net => (
                  <button
                    key={net.id}
                    onClick={() => { switchNetwork(net.id); setIsOpen(false); }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all text-left"
                    style={{
                      background: wallet.chainId === net.id ? 'rgba(16,185,129,0.1)' : 'transparent',
                      border: wallet.chainId === net.id ? '1px solid rgba(16,185,129,0.2)' : '1px solid transparent',
                      color: wallet.chainId === net.id ? '#10b981' : 'rgba(255,255,255,0.5)',
                    }}
                  >
                    <span>{net.name}</span>
                    {wallet.chainId === net.id && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Disconnect */}
            <div className="p-4">
              <button
                onClick={() => { disconnectWallet(); setIsOpen(false); }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all"
                style={{
                  background: 'rgba(244,63,94,0.08)',
                  border: '1px solid rgba(244,63,94,0.15)',
                  color: '#f43f5e',
                }}
              >
                <LogOut className="w-3.5 h-3.5" />
                Disconnect
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
