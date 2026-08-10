import React from 'react';
import { useWallet } from '../hooks/useWallet';
import { shortenAddress, SUPPORTED_NETWORKS } from '../lib/ethers';
import {
  Wallet, ExternalLink, RefreshCw, UserCheck, ArrowRight,
  Shield, Zap, Lock, CheckCircle2, LogOut, Network
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '../components/shared/Card';
import { PanelLabel } from '../components/shared/PanelLabel';
import { Button } from '../components/shared/Button';

const FEATURES = [
  { icon: Shield, label: 'Non-custodial escrow', desc: 'You control your keys at all times' },
  { icon: Lock, label: 'Audited contracts', desc: 'Verified by leading security firms' },
  { icon: Zap, label: 'Gas optimized', desc: 'Minimal fees, maximum efficiency' },
  { icon: CheckCircle2, label: 'Multi-network', desc: 'Mainnet, Sepolia & Goerli support' },
];

export const ConnectWallet: React.FC = () => {
  const { wallet, connectWallet, disconnectWallet, switchNetwork, simulateMockWallet } = useWallet();

  return (
    <div className="min-h-screen px-5 py-16 max-w-5xl mx-auto" style={{ background: '#09090b' }}>

      {/* Top badge */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-widest mb-6" style={{
          background: 'rgba(59,130,246,0.08)',
          border: '1px solid rgba(59,130,246,0.2)',
          color: '#3b82f6',
        }}>
          <Shield className="w-3 h-3" />
          Secure Web3 Connection
        </div>
        <h1 className="font-instrument-serif text-5xl sm:text-6xl text-white mb-3">
          Connect your wallet
        </h1>
        <p className="text-base max-w-md mx-auto" style={{ color: 'rgba(255,255,255,0.4)' }}>
          Use MetaMask, Coinbase Wallet, or try the demo mode — no real ETH needed.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">

        {/* Left: Connect Card */}
        <Card padding="p-8">
          {!wallet.isConnected ? (
            <div className="space-y-5">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6" style={{
                background: 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(6,182,212,0.1))',
                border: '1px solid rgba(59,130,246,0.25)',
              }}>
                <Wallet className="w-7 h-7" style={{ color: '#3b82f6' }} />
              </div>

              <h2 className="text-xl font-bold text-white mb-1">Connect a wallet</h2>
              <p className="text-sm mb-6" style={{ color: 'rgba(255,255,255,0.4)' }}>
                Securely sign into TrustLock using your Web3 wallet provider.
              </p>

              <Button
                variant="primary"
                onClick={connectWallet}
                disabled={wallet.isConnecting}
                className="w-full py-3.5"
                leftIcon={<Wallet className="w-5 h-5" />}
              >
                {wallet.isConnecting ? 'Connecting...' : 'Connect MetaMask'}
              </Button>

              {/* Divider */}
              <div className="flex items-center gap-3 my-2">
                <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
                <span className="text-xs font-mono uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.2)' }}>
                  or try demo
                </span>
                <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
              </div>

              <button
                onClick={() => simulateMockWallet()}
                className="w-full py-3 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2.5"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'rgba(255,255,255,0.6)',
                }}
              >
                <RefreshCw className="w-4 h-4" />
                Simulate Demo Wallet
              </button>

              <p className="text-center text-xs" style={{ color: 'rgba(255,255,255,0.2)' }}>
                TrustLock never requests private keys or seed phrases.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Connected banner */}
              <div className="flex items-center gap-3 p-4 rounded-xl" style={{
                background: 'rgba(59,130,246,0.08)',
                border: '1px solid rgba(59,130,246,0.2)',
              }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(59,130,246,0.15)' }}>
                  <UserCheck className="w-5 h-5" style={{ color: '#3b82f6' }} />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">
                    {wallet.ensName || shortenAddress(wallet.address)}
                  </div>
                  <div className="text-xs" style={{ color: '#3b82f6' }}>
                    Active on {wallet.networkName}
                  </div>
                </div>
                <div className="ml-auto dot-live" />
              </div>

              {/* Balances */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="text-[10px] uppercase tracking-wider mb-2" style={{ color: 'rgba(255,255,255,0.3)' }}>ETH Balance</div>
                  <div className="font-mono font-bold text-lg text-white">{wallet.balanceETH}</div>
                </div>
                <div className="p-3.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="text-[10px] uppercase tracking-wider mb-2" style={{ color: 'rgba(255,255,255,0.3)' }}>USDT Pool</div>
                  <div className="font-mono font-bold text-lg" style={{ color: '#3b82f6' }}>${wallet.balanceUSDT}</div>
                </div>
              </div>

              {/* Address */}
              <div className="p-3.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="text-[10px] uppercase tracking-wider mb-2" style={{ color: 'rgba(255,255,255,0.3)' }}>Wallet Address</div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-white truncate">{wallet.address}</span>
                  <a href={`https://sepolia.etherscan.io/address/${wallet.address}`} target="_blank" rel="noreferrer">
                    <ExternalLink className="w-4 h-4 flex-shrink-0" style={{ color: '#3b82f6' }} />
                  </a>
                </div>
              </div>

              {/* CTA */}
              <Link
                to="/dashboard"
                className="w-full py-3.5 rounded-xl text-sm font-bold transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2.5"
                style={{
                  background: 'linear-gradient(135deg, #3b82f6, #0284c7)',
                  color: '#fff',
                }}
              >
                Go to Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>

              {/* Disconnect */}
              <button
                onClick={disconnectWallet}
                className="w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all"
                style={{
                  background: 'rgba(244,63,94,0.07)',
                  border: '1px solid rgba(244,63,94,0.15)',
                  color: '#f43f5e',
                }}
              >
                <LogOut className="w-4 h-4" />
                Disconnect Wallet
              </button>
            </div>
          )}
        </Card>

        {/* Right: Info column */}
        <div className="space-y-4">
          {/* Network Selector (only when connected) */}
          {wallet.isConnected && (
            <Card padding="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Network className="w-4 h-4" style={{ color: '#06b6d4' }} />
                <PanelLabel>Network</PanelLabel>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {SUPPORTED_NETWORKS.map(net => (
                  <button
                    key={net.id}
                    onClick={() => switchNetwork(net.id)}
                    className="p-3 rounded-xl text-left text-xs font-medium transition-all"
                    style={{
                      background: wallet.chainId === net.id ? 'rgba(59,130,246,0.1)' : 'rgba(255,255,255,0.03)',
                      border: wallet.chainId === net.id ? '1px solid rgba(59,130,246,0.3)' : '1px solid rgba(255,255,255,0.06)',
                      color: wallet.chainId === net.id ? '#3b82f6' : 'rgba(255,255,255,0.45)',
                    }}
                  >
                    <span className="block font-semibold mb-0.5">{net.name}</span>
                    <span className="font-mono text-[10px] opacity-60">ID: {net.id}</span>
                  </button>
                ))}
              </div>
            </Card>
          )}

          {/* Features */}
          <Card padding="p-6">
            <h3 className="text-sm font-bold text-white mb-4">Why TrustLock?</h3>
            <div className="space-y-4">
              {FEATURES.map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{
                    background: 'rgba(59,130,246,0.08)',
                    border: '1px solid rgba(59,130,246,0.15)',
                  }}>
                    <Icon className="w-4 h-4" style={{ color: '#3b82f6' }} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{label}</div>
                    <div className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
