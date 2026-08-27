import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { DealType, DEAL_TYPE_LABELS, Status } from '../config/contract';
import { shortenAddress, formatEth } from '../utils/crypto';
import { StatusBadge } from '../components/shared/StatusBadge';
import { Button } from '../components/shared/Button';
import { ConfirmModal } from '../components/shared/ConfirmModal';
import { useConfirm } from '../components/shared/useConfirm';
import { EmptyState } from '../components/shared/EmptyState';
import {
  ArrowLeft,
  Scale,
  Award,
  AlertOctagon,
  User,
  Lock,
  CheckCircle2,
  FileText,
} from 'lucide-react';

export const DisputePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { agreements, isArbiter, runTx } = useWeb3();

  const [payerSplitPercent, setPayerSplitPercent] = useState(50);
  const [resolving, setResolving] = useState(false);
  const { action: confirmAction, confirming, confirm, cancel, handleConfirm } = useConfirm();

  const agreement = agreements.find((a) => a.id === Number(id));
  // Per-account agreement number; falls back to the on-chain ID when the
  // agreement isn't tied to the viewing account.
  const agreementNumber = agreement ? (agreement.accountSeq ?? agreement.id) : Number(id);

  if (!agreement) {
    return (
      <main className="tl-container tl-page">
        <EmptyState
          icon={<Scale size={22} />}
          title="Dispute not found"
          description={
            agreements.length === 0
              ? 'Agreements are still loading, or none exist yet on this contract.'
              : `No agreement with ID #${id} exists on this contract.`
          }
          action={
            <Link to="/dashboard" className="btn btn--primary">
              Back to dashboard
            </Link>
          }
        />
      </main>
    );
  }

  const locked = agreement.amount;
  const payerRefundWei = (locked * BigInt(payerSplitPercent)) / 100n;
  const payeePayoutWei = locked - payerRefundWei;

  const handleResolve = () => {
    confirm({
      title: 'Execute resolution on-chain',
      description: (
        <>
          Distributes the locked <strong>{agreement.formattedAmount}</strong>: <strong>{formatEth(payerRefundWei)}</strong>{' '}
          to the payer and <strong>{formatEth(payeePayoutWei)}</strong> to the payee. The split is recorded on-chain
          and cannot be reversed.
        </>
      ),
      confirmLabel: 'Execute resolution',
      danger: true,
      run: async () => {
        setResolving(true);
        await runTx(
          'Resolve dispute',
          (c) => c.resolveDispute(agreement.id, payerRefundWei, payeePayoutWei),
          {
            successTitle: `Dispute #${agreementNumber} resolved`,
            successDesc: `${formatEth(payerRefundWei)} ETH to payer · ${formatEth(payeePayoutWei)} ETH to payee.`,
          }
        );
        setResolving(false);
      },
    });
  };

  return (
    <main className="tl-container tl-page">
      <div className="detail-head">
        <div>
          <div className="detail-head__meta">
            <span className="badge badge--danger">
              <AlertOctagon size={12} /> Dispute
            </span>
            <span className="font-mono">Agreement #{agreementNumber}</span>
            <span>{DEAL_TYPE_LABELS[agreement.dealType]}</span>
          </div>
          <h1>{agreement.title || `Agreement #${agreementNumber}`}</h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', marginTop: 4 }}>
            Funds stay locked in the contract until this dispute is resolved.
          </p>
        </div>
        <StatusBadge status={agreement.status} disputed={agreement.disputed} />
      </div>

      <div className="detail-layout" style={{ marginTop: 24 }}>
        <div className="detail-main">
          {/* Arbitration status */}
          <div className="card card--pad">
            <div className="section-title">Arbitration status</div>
            <div className="kv-list">
              <div className="kv-row">
                <span className="kv-label">
                  <Lock size={13} /> Locked funds
                </span>
                <span className="kv-value">{agreement.formattedAmount} ETH</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">Dispute raised</span>
                <span className="kv-value">
                  {agreement.status === Status.DISPUTED ? 'Awaiting arbiter decision' : 'Resolved'}
                </span>
              </div>
              <div className="kv-row">
                <span className="kv-label">
                  <User size={13} /> Payer
                </span>
                <span className="kv-value font-mono">{shortenAddress(agreement.payer, 6)}</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">
                  <User size={13} /> Payee
                </span>
                <span className="kv-value font-mono">{shortenAddress(agreement.payee, 6)}</span>
              </div>
            </div>
          </div>

          {/* Evidence */}
          {agreement.dealType === DealType.RENTAL && agreement.rentalDetails && (
            <div className="card card--pad">
              <div className="section-title">Condition evidence</div>
              <div className="dispute-grid">
                <div className="evidence-box">
                  <div className="evidence-box__label">
                    <span>Pickup condition (before)</span>
                    <span className="badge badge--success">No damage claim</span>
                  </div>
                  {agreement.pickupImageUrl ? (
                    <img src={agreement.pickupImageUrl} alt="Pickup condition evidence" loading="lazy" decoding="async" />
                  ) : (
                    <div className="evidence-box__empty">No pickup image uploaded</div>
                  )}
                  <span className="evidence-box__hash">
                    Hash: {agreement.rentalDetails.pickupImageHash.slice(0, 20)}…
                  </span>
                </div>
                <div className="evidence-box">
                  <div className="evidence-box__label">
                    <span>Return condition (disputed)</span>
                    <span className="badge badge--danger">Damage claim</span>
                  </div>
                  {agreement.returnImageUrl ? (
                    <img src={agreement.returnImageUrl} alt="Return condition evidence" loading="lazy" decoding="async" />
                  ) : (
                    <div className="evidence-box__empty">No return image uploaded</div>
                  )}
                  <span className="evidence-box__hash">
                    Hash: {agreement.rentalDetails.returnImageHash.slice(0, 20)}…
                  </span>
                </div>
              </div>
            </div>
          )}

          {agreement.dealType !== DealType.RENTAL && (
            <div className="card card--pad">
              <div className="section-title">Dispute context</div>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                {agreement.description ||
                  'No additional dispute reason was recorded. Review the agreement terms and on-chain state below.'}
              </p>
              <div className="kv-list" style={{ marginTop: 12 }}>
                <div className="kv-row">
                  <span className="kv-label">Deal type</span>
                  <span className="kv-value">{DEAL_TYPE_LABELS[agreement.dealType]}</span>
                </div>
                {agreement.dealType === DealType.PURCHASE && agreement.purchaseDetails && (
                  <>
                    <div className="kv-row">
                      <span className="kv-label">Pickup verified</span>
                      <span className="kv-value">{agreement.purchaseDetails.pickedUp ? 'Yes' : 'No'}</span>
                    </div>
                    <div className="kv-row">
                      <span className="kv-label">Drop-off verified</span>
                      <span className="kv-value">{agreement.purchaseDetails.delivered ? 'Yes' : 'No'}</span>
                    </div>
                  </>
                )}
                {agreement.dealType === DealType.FREELANCE && agreement.milestones && (
                  <div className="kv-row">
                    <span className="kv-label">Milestones released</span>
                    <span className="kv-value">
                      {agreement.milestones.filter((m) => m.released).length} / {agreement.milestones.length}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Side: resolution */}
        <aside className="detail-side" aria-label="Dispute resolution">
          <div className="resolution-card">
            <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Scale size={15} /> Arbiter decision
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
              {isArbiter
                ? 'Set how the locked funds are split between the parties, then execute on-chain.'
                : 'Only the designated arbiter wallet can execute the resolution.'}
            </p>

            <div className="resolution-splits">
              <div className="split-stat">
                <div className="split-stat__label">Payer refund</div>
                <div className="split-stat__pct">{payerSplitPercent}%</div>
                <div className="split-stat__eth">{formatEth(payerRefundWei)} ETH</div>
              </div>
              <div className="split-stat">
                <div className="split-stat__label">Payee payout</div>
                <div className="split-stat__pct">{100 - payerSplitPercent}%</div>
                <div className="split-stat__eth">{formatEth(payeePayoutWei)} ETH</div>
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={payerSplitPercent}
              onChange={(e) => setPayerSplitPercent(parseInt(e.target.value))}
              className="range-slider"
              disabled={!isArbiter}
              aria-label="Payer refund percentage"
            />

            <div className="preset-row">
              <button className="preset-btn" onClick={() => setPayerSplitPercent(100)} disabled={!isArbiter}>
                100% to payer
              </button>
              <button className="preset-btn" onClick={() => setPayerSplitPercent(50)} disabled={!isArbiter}>
                50 / 50
              </button>
              <button className="preset-btn" onClick={() => setPayerSplitPercent(0)} disabled={!isArbiter}>
                100% to payee
              </button>
            </div>

            <Button block size="lg" onClick={handleResolve} disabled={!isArbiter || resolving} loading={resolving}>
              <Award size={16} /> Execute resolution on-chain
            </Button>

            <ConfirmModal
              open={!!confirmAction}
              action={confirmAction}
              loading={confirming}
              onCancel={cancel}
              onConfirm={handleConfirm}
            />

            {isArbiter ? (
              <div className="arbiter-note" style={{ marginTop: 14, background: 'var(--accent-soft)', borderColor: 'var(--accent-border)', color: 'var(--accent-on-soft)' }}>
                <CheckCircle2 size={15} style={{ flex: 'none' }} />
                <span>Connected as the designated arbiter.</span>
              </div>
            ) : (
              <div className="arbiter-note" style={{ marginTop: 14 }}>
                <AlertOctagon size={15} style={{ flex: 'none' }} />
                <span>Only the designated arbiter wallet can execute the resolution.</span>
              </div>
            )}
          </div>

          <div className="card card--pad">
            <div className="section-title">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <FileText size={14} /> What happens next
              </span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              The executed split is recorded on-chain. Both parties can verify the payout on Etherscan — the result is
              final and automatic.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
};
