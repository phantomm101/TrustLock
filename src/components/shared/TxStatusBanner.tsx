import React from 'react';
import { useWeb3, TxPhase } from '../../context/Web3Context';
import { ExternalLink } from 'lucide-react';

const PHASE_META: Record<TxPhase, { label: string; desc: string }> = {
  preparing: { label: 'Preparing transaction', desc: 'Building the contract call…' },
  confirm: { label: 'Check your wallet', desc: 'Review and confirm the transaction in MetaMask. This may spend gas.' },
  pending: { label: 'Pending on-chain', desc: 'Waiting for confirmation on Sepolia…' },
  confirmed: { label: 'Confirmed', desc: 'Transaction confirmed on-chain.' },
  error: { label: 'Transaction failed', desc: '' },
};

/** Global banner showing the explicit status of the current on-chain action. */
export const TxStatusBanner: React.FC = () => {
  const { tx, clearTx } = useWeb3();
  if (!tx.phase) return null;

  const meta = PHASE_META[tx.phase];
  const isBusy = tx.phase === 'preparing' || tx.phase === 'confirm' || tx.phase === 'pending';

  return (
    <div className={`tx-banner tx-banner--${tx.phase}`} role="status" aria-live="polite">
      {isBusy && <span className="tx-banner__spinner" aria-hidden="true" />}
      <div className="tx-banner__body">
        <p className="tx-banner__title">
          {meta.label}
          {tx.title && <span style={{ fontWeight: 400, opacity: 0.8 }}>— {tx.title}</span>}
        </p>
        <p className="tx-banner__desc">{tx.error || meta.desc}</p>
        {tx.txHash && (
          <a
            className="tx-banner__link"
            href={`https://sepolia.etherscan.io/tx/${tx.txHash}`}
            target="_blank"
            rel="noreferrer"
          >
            View on Etherscan <ExternalLink size={12} />
          </a>
        )}
      </div>
      <button className="toast__close" onClick={clearTx} aria-label="Dismiss status">
        <span aria-hidden="true">✕</span>
      </button>
    </div>
  );
};
