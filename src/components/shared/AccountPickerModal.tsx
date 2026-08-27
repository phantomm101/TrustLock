import React, { useEffect, useState } from 'react';
import { BrowserProvider } from 'ethers';
import { Modal } from './Modal';
import { useWeb3 } from '../../context/Web3Context';
import { shortenAddress, formatEth } from '../../utils/crypto';
import { ShieldCheck, Wallet, ChevronRight } from 'lucide-react';

interface AccountPickerModalProps {
  /** Accounts the wallet granted access to; null hides the modal. */
  accounts: string[] | null;
  onSelect: (address: string) => void;
  onCancel: () => void;
}

/**
 * Shown after MetaMask grants several accounts at once. The user picks which
 * one TrustLock uses as the identity — numbered (1, 2, 3…) with balances, and
 * a badge on the account that happens to be the designated arbiter.
 */
export const AccountPickerModal: React.FC<AccountPickerModalProps> = ({ accounts, onSelect, onCancel }) => {
  const { arbiterAddress } = useWeb3();
  const [balances, setBalances] = useState<Record<string, string>>({});
  const [picking, setPicking] = useState<string | null>(null);

  // Load a balance per granted account so the rows read as a real account list.
  useEffect(() => {
    if (!accounts || accounts.length === 0) return;
    setBalances({});
    let cancelled = false;
    const provider = typeof window !== 'undefined' && window.ethereum ? new BrowserProvider(window.ethereum) : null;
    accounts.forEach(async (addr) => {
      if (!provider) return;
      try {
        const bal = await provider.getBalance(addr);
        if (!cancelled) setBalances((prev) => ({ ...prev, [addr]: formatEth(bal) }));
      } catch {
        /* balance unavailable — ignore */
      }
    });
    return () => {
      cancelled = true;
    };
  }, [accounts]);

  const handleSelect = (addr: string) => {
    setPicking(addr);
    onSelect(addr);
  };

  return (
    <Modal
      open={!!accounts && accounts.length > 0}
      onClose={onCancel}
      title="Choose an account"
      subtitle="Several accounts were granted access — pick which one TrustLock should use."
      size="md"
      sheetOnMobile
    >
      <div className="account-picker">
        {(accounts || []).map((addr, idx) => {
          const isArbiterAccount = !!arbiterAddress && addr.toLowerCase() === arbiterAddress.toLowerCase();
          return (
            <button
              type="button"
              className="account-picker__row"
              key={addr}
              onClick={() => handleSelect(addr)}
              disabled={picking !== null}
            >
              <span className="account-picker__num">{idx + 1}</span>
              <span className="account-picker__info">
                <code className="account-picker__addr">{shortenAddress(addr, 8)}</code>
                <span className="account-picker__meta">
                  {isArbiterAccount && (
                    <span className="badge badge--success">
                      <ShieldCheck size={12} /> Arbiter
                    </span>
                  )}
                  <span className="account-picker__bal">{balances[addr] ?? '…'} ETH</span>
                </span>
              </span>
              <span className="account-picker__cta" aria-hidden="true">
                {picking === addr ? 'Connecting…' : 'Use this account'}
                <ChevronRight size={15} />
              </span>
            </button>
          );
        })}
      </div>
      <p className="account-picker__note">
        <Wallet size={13} /> You can switch to a different account later from the account menu in MetaMask.
      </p>
    </Modal>
  );
};
