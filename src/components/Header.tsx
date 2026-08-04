import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { CONTRACT_ADDRESS } from '../config/contract';
import { shortenAddress } from '../utils/crypto';
import { UserRole } from '../types/trustlock';
import {
  ShieldCheck,
  Wallet,
  PlusCircle,
  Copy,
  Check,
  ExternalLink,
  RefreshCw,
  Award,
  Filter
} from 'lucide-react';

interface HeaderProps {
  onOpenCreateModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenCreateModal }) => {
  const {
    account,
    networkName,
    balance,
    isArbiter,
    connectWallet,
    disconnectWallet,
    refreshAgreements,
    loadingAgreements,
    activeRole,
    setActiveRole
  } = useWeb3();

  const [copied, setCopied] = useState(false);

  const copyContractAddress = () => {
    navigator.clipboard.writeText(CONTRACT_ADDRESS);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="app-header">
      <div className="header-container">
        {/* Brand */}
        <div className="header-brand">
          <div className="brand-logo-wrapper">
            <ShieldCheck className="brand-icon" size={28} />
          </div>
          <div>
            <div className="brand-title-row">
              <h1 className="brand-title">TrustLock</h1>
              <span className="badge-v6">ethers.js v6</span>
            </div>
            <p className="brand-subtitle">Smart Contract Escrow Engine</p>
          </div>
        </div>

        {/* Contract Badge & Network info */}
        <div className="contract-badge-container">
          <div className="contract-badge" title="Deployed Smart Contract">
            <span className="contract-label">Contract:</span>
            <span className="contract-address">{shortenAddress(CONTRACT_ADDRESS, 4)}</span>
            <button className="icon-btn-sm" onClick={copyContractAddress} title="Copy Address">
              {copied ? <Check size={14} className="text-emerald" /> : <Copy size={14} />}
            </button>
            <a
              href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
              target="_blank"
              rel="noreferrer"
              className="icon-btn-sm"
              title="View on Etherscan"
            >
              <ExternalLink size={14} />
            </a>
          </div>

          <div className="network-pill">
            <span className="status-dot online"></span>
            <span>{networkName}</span>
          </div>
        </div>

        {/* Role Selector & Actions */}
        <div className="header-right">
          {/* Role Filter */}
          <div className="role-filter">
            <Filter size={14} className="text-muted" />
            <select
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value as UserRole)}
              className="role-select"
            >
              <option value="all">View: All Roles</option>
              <option value="payer">View: As Payer</option>
              <option value="payee">View: As Payee</option>
              <option value="arbiter">View: Arbiter Only</option>
              <option value="agent">View: Delivery Agent</option>
            </select>
          </div>

          {/* Refresh button */}
          <button
            className={`btn-secondary btn-icon-only ${loadingAgreements ? 'spin' : ''}`}
            onClick={refreshAgreements}
            title="Refresh Agreements"
            disabled={loadingAgreements}
          >
            <RefreshCw size={16} />
          </button>

          {/* Create Agreement Button */}
          <button className="btn-primary" onClick={onOpenCreateModal}>
            <PlusCircle size={18} />
            <span>New Agreement</span>
          </button>

          {/* Wallet Button */}
          {account ? (
            <div className="wallet-pill-connected">
              {isArbiter && (
                <span className="arbiter-badge" title="You are the designated Contract Arbiter">
                  <Award size={14} /> Arbiter
                </span>
              )}
              <div className="wallet-balance">
                <span className="balance-value">{balance}</span>
                <span className="balance-unit">ETH</span>
              </div>
              <button
                className="btn-address"
                onClick={disconnectWallet}
                title="Click to disconnect wallet"
              >
                <Wallet size={14} />
                <span>{shortenAddress(account, 3)}</span>
              </button>
            </div>
          ) : (
            <button className="btn-connect" onClick={connectWallet}>
              <Wallet size={18} />
              <span>Connect Wallet</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
