import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { Avatar } from '../components/shared/Avatar';
import { Button } from '../components/shared/Button';
import { StatusBadge } from '../components/shared/StatusBadge';
import { EmptyState } from '../components/shared/EmptyState';
import { DealType, DEAL_TYPE_LABELS } from '../config/contract';
import { shortenAddress, formatDate, formatDateShort, getInitials } from '../utils/crypto';
import { ConfirmModal } from '../components/shared/ConfirmModal';
import { useConfirm } from '../components/shared/useConfirm';
import { profileService, storageService } from '../services/storage';
import {
  Copy,
  Check,
  ShieldCheck,
  FileText,
  Wallet,
  CalendarDays,
  LogOut,
  Info,
  Scale,
  Landmark,
  Trash2,
} from 'lucide-react';

const DEAL_ICON_LABEL: Record<DealType, string> = {
  [DealType.RENTAL]: 'SafeRent',
  [DealType.PURCHASE]: 'Delivery',
  [DealType.FREELANCE]: 'Freelance',
};

export const ProfilePage: React.FC = () => {
  const { account, profile, agreements, disconnectWallet } = useWeb3();
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { action: confirmAction, confirming, confirm, cancel, handleConfirm } = useConfirm();

  // Deep-link to the settings or receipts section
  useEffect(() => {
    if (location.hash === '#settings' || location.hash === '#receipts') {
      const targetId = location.hash.replace('#', '');
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [location.hash]);

  if (!account || !profile) {
    return (
      <main className="tl-container tl-page">
        <EmptyState
          icon={<Wallet size={22} />}
          title="Not signed in"
          description="Connect your wallet and verify your identity to view your profile."
          action={
            <Link to="/connect" className="btn btn--primary">
              Go to sign in
            </Link>
          }
        />
      </main>
    );
  }

  const copyAddress = () => {
    navigator.clipboard.writeText(account);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const requestDeleteWallet = () => {
    if (!account || !profile) return;
    confirm({
      title: 'Delete wallet data?',
      subtitle: 'Remove this wallet from this browser',
      description: (
        <>
          This permanently removes <strong>@{profile.username}</strong> and this wallet's locally stored details
          (username, trust score, agreement photos and QR secrets) from this browser. Your on-chain agreements and any
          locked funds are <strong>not</strong> affected — they live on the Sepolia contract and reappear if you
          reconnect this wallet later.
        </>
      ),
      confirmLabel: 'Delete wallet data',
      danger: true,
      dangerNote: 'This clears local data only. On-chain records are immutable and cannot be deleted.',
      run: async () => {
        profileService.deleteProfile(account);
        storageService.clearWalletMeta(account);
        disconnectWallet();
        navigate('/connect');
      },
    });
  };

  // Trust history: agreements this wallet participated in
  const lower = account.toLowerCase();
  const history = agreements
    .filter((a) => a.payer.toLowerCase() === lower || a.payee.toLowerCase() === lower)
    .sort((a, b) => b.createdAt - a.createdAt);

  return (
    <main className="tl-container tl-page">
      <div className="page-head">
        <div className="page-head__eyebrow">Profile</div>
        <h1>Your wallet identity</h1>
        <p>Reputation is tied to your wallet address and travels with it — it is not gamified.</p>
      </div>

      <div className="profile-layout">
        {/* Left column */}
        <div className="profile-col">
          <div className="profile-card">
            <Avatar seed={account} name={profile.username} size="lg" />
            <h2>@{profile.username}</h2>
            <div className="profile-card__username">{getInitials(account)} · on-chain identity</div>
            <div className="profile-card__wallet">
              <span>{shortenAddress(account, 8)}</span>
              <button className="profile-card__copy" onClick={copyAddress} aria-label="Copy wallet address">
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
            <div className="profile-card__meta">
              <CalendarDays size={13} />
              <span>Member since {formatDateShort(profile.memberSince)}</span>
            </div>
          </div>

          <div className="card card--pad" id="settings">
            <div className="section-title">Account settings</div>
            <div className="kv-list">
              <div className="kv-row">
                <span className="kv-label">
                  <Landmark size={13} /> Network
                </span>
                <span className="kv-value">Sepolia testnet</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">Username</span>
                <span className="kv-value">@{profile.username}</span>
              </div>
            </div>
            <Button
              variant="danger-ghost"
              block
              style={{ marginTop: 14 }}
              onClick={() => {
                disconnectWallet();
                navigate('/connect');
              }}
            >
              <LogOut size={15} /> Disconnect wallet
            </Button>
          </div>

          <div className="card card--pad" style={{ borderColor: 'var(--danger-border)' }}>
            <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--danger)' }}>
              <Trash2 size={15} /> Danger zone
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.55 }}>
              Permanently remove this wallet's profile and locally stored details (photos, QR secrets) from this
              browser. On-chain agreements and funds are untouched and can always be restored by reconnecting.
            </p>
            <Button variant="danger" block onClick={requestDeleteWallet}>
              <Trash2 size={15} /> Delete wallet data
            </Button>
          </div>

          <div className="terms-banner">
            <Info size={16} aria-hidden="true" style={{ flex: 'none', marginTop: 1 }} />
            <span>
              No seed phrases, private keys, or passwords are ever requested or stored. Your identity is the wallet
              signature — nothing else.
            </span>
          </div>
        </div>

        {/* Right column */}
        <div>
          <div className="reputation-grid" style={{ marginBottom: 24 }}>
            <div className="rep-card">
              <div className="rep-card__value" style={{ color: 'var(--accent)' }}>
                {profile.trustScore}
              </div>
              <div className="rep-card__label">Trust score /100</div>
            </div>
            <div className="rep-card">
              <div className="rep-card__value">{profile.completedAgreements}</div>
              <div className="rep-card__label">Completed agreements</div>
            </div>
            <div className="rep-card">
              <div className="rep-card__value">{agreements.filter((a) => a.payer.toLowerCase() === lower || a.payee.toLowerCase() === lower).length}</div>
              <div className="rep-card__label">Total on-chain deals</div>
            </div>
          </div>

          <div className="card card--pad">
            <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={15} /> Trust history
            </div>

            {history.length === 0 ? (
              <p style={{ fontSize: 13.5, color: 'var(--text-muted)', padding: '8px 0' }}>
                No agreements yet. Your trust history builds from real, released deals on this contract — nothing is
                simulated.
              </p>
            ) : (
              <div className="history-list">
                {history.map((a) => (
                  <Link to={`/agreement/${a.id}`} className="history-item" key={a.id}>
                    <span className="history-item__icon">
                      <FileText size={15} />
                    </span>
                    <div className="history-item__body">
                      <div className="history-item__title">
                        {a.title || `${DEAL_TYPE_LABELS[a.dealType]} #${a.accountSeq ?? a.id}`}
                      </div>
                      <div className="history-item__meta">
                        {DEAL_ICON_LABEL[a.dealType]} · {a.formattedAmount} ETH · {formatDate(a.createdAt)}
                      </div>
                    </div>
                    <StatusBadge status={a.status} disputed={a.disputed} />
                  </Link>
                ))}
              </div>
            )}

            <p style={{ fontSize: 12.5, color: 'var(--text-faint)', marginTop: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Scale size={12} /> Scores derive from on-chain outcomes — released and completed agreements. They follow
              the wallet, not a profile on this site.
            </p>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={!!confirmAction}
        action={confirmAction}
        loading={confirming}
        onCancel={cancel}
        onConfirm={handleConfirm}
      />
    </main>
  );
};
