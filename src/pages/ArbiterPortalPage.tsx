import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { DealType, DEAL_TYPE_LABELS, Status } from '../config/contract';
import { Agreement } from '../types/trustlock';
import { shortenAddress, formatEth } from '../utils/crypto';
import { StatusBadge } from '../components/shared/StatusBadge';
import { EmptyState } from '../components/shared/EmptyState';
import {
  Gavel,
  Scale,
  Shield,
  Truck,
  Briefcase,
  AlertOctagon,
  CheckCircle2,
  ArrowUpRight,
  RefreshCw,
  User,
  ShieldCheck,
  Vault,
  Activity,
} from 'lucide-react';

const DEAL_ICON: Record<DealType, React.ReactNode> = {
  [DealType.RENTAL]: <Shield size={14} />,
  [DealType.PURCHASE]: <Truck size={14} />,
  [DealType.FREELANCE]: <Briefcase size={14} />,
};

/** Statuses whose funds are still held in the contract (not yet released/resolved/cancelled). */
const LOCKED_STATUSES = new Set([
  Status.CREATED,
  Status.ACTIVE,
  Status.IN_TRANSIT,
  Status.RETURNED,
  Status.DISPUTED,
]);

/** One-line evidence summary shown on each dispute card. */
const disputeContext = (a: Agreement): string => {
  if (a.dealType === DealType.RENTAL && a.rentalDetails) {
    const hasReturnHash =
      a.rentalDetails.returnImageHash && a.rentalDetails.returnImageHash !== '0x' + '0'.repeat(64);
    return hasReturnHash
      ? 'Damage claim on return — pickup & return condition hashes recorded'
      : 'Condition evidence recorded for pickup & return';
  }
  if (a.dealType === DealType.PURCHASE && a.purchaseDetails) {
    return `Pickup ${a.purchaseDetails.pickedUp ? 'verified' : 'unverified'} · Drop-off ${
      a.purchaseDetails.delivered ? 'verified' : 'unverified'
    }`;
  }
  if (a.dealType === DealType.FREELANCE && a.milestones) {
    const released = a.milestones.filter((m) => m.released).length;
    return `Milestones released: ${released} / ${a.milestones.length}`;
  }
  return a.description || 'Review the on-chain state in the settlement view.';
};

/** Compact card linking into the full settlement view at /dispute/:id. */
const DisputeCard: React.FC<{ agreement: Agreement }> = ({ agreement }) => (
  <Link
    to={`/dispute/${agreement.id}`}
    className="acard"
    aria-label={`Open settlement for agreement ${agreement.accountSeq ?? agreement.id}`}
  >
    <div className="acard__top">
      <span className="acard__type">
        <span className="acard__type-icon" style={{ color: 'var(--danger)' }}>
          {DEAL_ICON[agreement.dealType]}
        </span>
        {DEAL_TYPE_LABELS[agreement.dealType]}
      </span>
      <StatusBadge status={agreement.status} disputed={agreement.status === Status.DISPUTED} />
    </div>
    <h3 className="acard__title">{agreement.title || `Agreement #${agreement.accountSeq ?? agreement.id}`}</h3>
    <div className="acard__amount">
      <span className="acard__amount-label">Locked value</span>
      <span className="acard__amount-value">{agreement.formattedAmount}</span>
      <span className="acard__amount-unit">ETH</span>
    </div>
    <div className="acard__roles">
      <div className="acard__role">
        <span className="acard__role-label">Payer</span>
        <span className="acard__role-addr">{shortenAddress(agreement.payer)}</span>
      </div>
      <div className="acard__role">
        <span className="acard__role-label">Payee</span>
        <span className="acard__role-addr">{shortenAddress(agreement.payee)}</span>
      </div>
    </div>
    <p className="acard__desc">{disputeContext(agreement)}</p>
    <div className="acard__meta">
      <span>{agreement.status === Status.DISPUTED ? 'Awaiting arbiter decision' : 'Settlement recorded on-chain'}</span>
      <span className="acard__action">
        Open settlement <ArrowUpRight size={13} />
      </span>
    </div>
  </Link>
);

export const ArbiterPortalPage: React.FC = () => {
  const { agreements, account, arbiterAddress, isArbiter, loadingAgreements, refreshAgreements } = useWeb3();

  const { pending, resolved } = useMemo(() => {
    const pendingList: Agreement[] = [];
    const resolvedList: Agreement[] = [];
    for (const a of agreements) {
      if (a.disputed || a.status === Status.DISPUTED) pendingList.push(a);
      else if (a.status === Status.RESOLVED) resolvedList.push(a);
    }
    return { pending: pendingList, resolved: resolvedList };
  }, [agreements]);

  const hasDisputes = pending.length > 0 || resolved.length > 0;

  // System-wide admin overview (the arbiter is the overall admin).
  const totalLockedWei = agreements
    .filter((a) => LOCKED_STATUSES.has(a.status))
    .reduce((sum, a) => sum + a.amount, 0n);

  // Arbiter-only route: once the contract's arbiter is known, everyone else gets
  // an access-denied state instead of the portal (they can still switch accounts).
  if (arbiterAddress !== null && !isArbiter) {
    return (
      <main className="tl-container tl-page">
        <EmptyState
          icon={<ShieldCheck size={22} />}
          title="Arbiter access only"
          description="This portal is reserved for the designated arbiter of the TrustLock contract. Switch to the arbiter account in MetaMask to review and settle disputes."
          action={
            <Link to="/dashboard" className="btn btn--primary">
              Back to dashboard
            </Link>
          }
        />
      </main>
    );
  }

  return (
    <main className="tl-container tl-page">
      <div className="detail-head">
        <div>
          <div className="detail-head__meta">
            <span className="badge badge--danger">
              <Scale size={12} /> Arbitration
            </span>
            <span className="font-mono">Arbiter portal</span>
          </div>
          <h1>Settle disputes</h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', marginTop: 4 }}>
            Every disputed agreement on this contract, in one place. Open one to review evidence and execute the
            on-chain split.
          </p>
        </div>
        <div className="arbiter-portal-head-count" aria-label={`${pending.length} open disputes`}>
          <span className="arbiter-portal-head-count__num">{pending.length}</span>
          <span className="arbiter-portal-head-count__label">open dispute{pending.length === 1 ? '' : 's'}</span>
        </div>
      </div>

      {/* System-wide admin overview */}
      <div className="stats-grid" style={{ marginTop: 20 }}>
        <div className="stat-card">
          <span className="stat-card__icon stat-card__icon--info">
            <Activity size={19} />
          </span>
          <div>
            <div className="stat-card__label">Total agreements</div>
            <div className="stat-card__value">{agreements.length}</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-card__icon stat-card__icon--accent">
            <Vault size={19} />
          </span>
          <div>
            <div className="stat-card__label">Total escrowed</div>
            <div className="stat-card__value">
              {formatEth(totalLockedWei)}
              <span className="stat-card__unit">ETH</span>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-card__icon stat-card__icon--danger">
            <Scale size={19} />
          </span>
          <div>
            <div className="stat-card__label">Open disputes</div>
            <div className="stat-card__value">{pending.length}</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-card__icon stat-card__icon--success">
            <CheckCircle2 size={19} />
          </span>
          <div>
            <div className="stat-card__label">Resolved</div>
            <div className="stat-card__value">{resolved.length}</div>
          </div>
        </div>
      </div>

      {/* Arbiter status */}
      <div className="card card--pad" style={{ marginTop: 20 }}>
        <div className="section-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <Gavel size={14} /> Arbiter status
          </span>
        </div>
        <div className="kv-list">
          <div className="kv-row">
            <span className="kv-label">
              <User size={13} /> Designated arbiter
            </span>
            <span className="kv-value font-mono">
              {arbiterAddress ? shortenAddress(arbiterAddress, 8) : 'Reading from chain…'}
            </span>
          </div>
          <div className="kv-row">
            <span className="kv-label">Connected wallet</span>
            <span className="kv-value font-mono">{account ? shortenAddress(account, 8) : 'Not connected'}</span>
          </div>
        </div>

        {isArbiter ? (
          <div
            className="arbiter-note"
            style={{
              marginTop: 14,
              background: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent-on-soft)',
            }}
          >
            <CheckCircle2 size={15} style={{ flex: 'none' }} />
            <span>Connected as the designated arbiter — resolution is unlocked on every dispute.</span>
          </div>
        ) : (
          <div className="arbiter-note" style={{ marginTop: 14 }}>
            <AlertOctagon size={15} style={{ flex: 'none' }} />
            <span>Only the designated arbiter wallet can open the portal and execute resolutions.</span>
          </div>
        )}
      </div>

      {loadingAgreements ? (
        <div className="loading-state" role="status" style={{ marginTop: 28 }}>
          <span className="loading-state__spinner" aria-hidden="true" />
          <span>Loading disputes from Ethereum…</span>
        </div>
      ) : !hasDisputes ? (
        <EmptyState
          icon={<Scale size={22} />}
          title="No disputes on this contract"
          description="Agreements that get flagged will appear here with their evidence. The arbiter then sets the split and executes it on-chain."
        />
      ) : (
        <>
          <section aria-labelledby="open-disputes-heading" style={{ marginTop: 24 }}>
            <h2 id="open-disputes-heading" className="section-title">
              Open disputes ({pending.length})
            </h2>
            {pending.length === 0 ? (
              <p style={{ fontSize: 13.5, color: 'var(--text-muted)', marginTop: 8 }}>
                Nothing awaiting a decision right now.
              </p>
            ) : (
              <div className="agreements-grid" style={{ marginTop: 12 }}>
                {pending.map((a) => (
                  <DisputeCard key={a.id} agreement={a} />
                ))}
              </div>
            )}
          </section>

          <section aria-labelledby="resolved-disputes-heading" style={{ marginTop: 28 }}>
            <h2 id="resolved-disputes-heading" className="section-title">
              Resolved history ({resolved.length})
            </h2>
            {resolved.length === 0 ? (
              <p style={{ fontSize: 13.5, color: 'var(--text-muted)', marginTop: 8 }}>
                No resolutions recorded yet — the split is written on-chain the moment you execute it.
              </p>
            ) : (
              <div className="agreements-grid" style={{ marginTop: 12 }}>
                {resolved.map((a) => (
                  <DisputeCard key={a.id} agreement={a} />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
        <button className="btn btn--ghost btn--sm" onClick={refreshAgreements} disabled={loadingAgreements}>
          {loadingAgreements ? <span className="btn__spinner" aria-hidden="true" /> : <RefreshCw size={13} />}
          Refresh from chain
        </button>
      </div>
    </main>
  );
};
