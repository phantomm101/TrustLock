import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useWeb3 } from '../../context/Web3Context';
import { Avatar } from '../shared/Avatar';
import { ConfirmModal } from '../shared/ConfirmModal';
import { useConfirm } from '../shared/useConfirm';
import { shortenAddress } from '../../utils/crypto';
import { ChevronDown, User, FileText, Settings, LogOut, ShieldCheck, Scale } from 'lucide-react';

export const UserMenu: React.FC = () => {
  const { account, profile, disconnectWallet, isArbiter } = useWeb3();
  const { action: confirmAction, confirming, confirm, cancel, handleConfirm } = useConfirm();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  if (!account) return null;

  const username = profile?.username || shortenAddress(account, 3);

  const requestDisconnect = () => {
    setOpen(false);
    confirm({
      title: 'Disconnect wallet?',
      subtitle: 'Sign out of TrustLock on this device',
      description:
        'Your wallet will be disconnected from this browser. Your agreements and profile stay safe on-chain — reconnect anytime to pick up where you left off.',
      confirmLabel: 'Disconnect',
      danger: true,
      dangerNote: 'You can reconnect your wallet at any time.',
      run: async () => {
        disconnectWallet();
        navigate('/');
      },
    });
  };

  return (
    <>
    <div className="user-menu" ref={ref}>
      <button
        className="user-menu__trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Avatar seed={account} name={profile?.username} size="xs" />
        <span className="user-menu__name">@{username}</span>
        <ChevronDown size={14} className="user-menu__chevron" />
      </button>

      {open && (
        <div className="user-menu__panel" role="menu">
          <div className="user-menu__header">
            <Avatar seed={account} name={profile?.username} size="sm" />
            <div style={{ minWidth: 0 }}>
              <div className="user-menu__header-name">
                {profile ? `@${profile.username}` : shortenAddress(account, 5)}
              </div>
              <div className="user-menu__header-wallet">{shortenAddress(account, 6)}</div>
              <div className="user-menu__trust">
                <ShieldCheck size={13} />
                Trust score {profile?.trustScore ?? 0}/100
              </div>
            </div>
          </div>

          <Link to="/profile" className="user-menu__item" role="menuitem" onClick={() => setOpen(false)}>
            <User size={15} /> Profile
          </Link>
          <Link to="/dashboard" className="user-menu__item" role="menuitem" onClick={() => setOpen(false)}>
            <FileText size={15} /> My agreements
          </Link>
          {isArbiter && (
            <Link to="/arbiter" className="user-menu__item" role="menuitem" onClick={() => setOpen(false)}>
              <Scale size={15} /> Arbiter portal
            </Link>
          )}
          <Link to="/profile#settings" className="user-menu__item" role="menuitem" onClick={() => setOpen(false)}>
            <Settings size={15} /> Settings
          </Link>

          <div className="user-menu__separator" />
          <button className="user-menu__item user-menu__item--danger" role="menuitem" onClick={requestDisconnect}>
            <LogOut size={15} /> Disconnect wallet
          </button>
        </div>
      )}
    </div>

    <ConfirmModal
      open={!!confirmAction}
      action={confirmAction}
      loading={confirming}
      onCancel={cancel}
      onConfirm={handleConfirm}
    />
    </>
  );
};
