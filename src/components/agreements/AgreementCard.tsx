import React from 'react';
import { Link } from 'react-router-dom';
import { Agreement } from '../../types/trustlock';
import { DEAL_TYPE_LABELS, DealType } from '../../config/contract';
import { shortenAddress, formatDate } from '../../utils/crypto';
import { StatusBadge } from '../shared/StatusBadge';
import { Shield, Truck, Briefcase, ArrowRight, Clock, CalendarDays } from 'lucide-react';

interface AgreementCardProps {
  agreement: Agreement;
  currentUserAddress: string | null;
}

const DEAL_ICON: Record<DealType, { icon: React.ReactNode; tint: string }> = {
  [DealType.RENTAL]: { icon: <Shield size={14} />, tint: 'var(--accent)' },
  [DealType.PURCHASE]: { icon: <Truck size={14} />, tint: 'var(--amber-fg)' },
  [DealType.FREELANCE]: { icon: <Briefcase size={14} />, tint: 'var(--violet-fg)' },
};

export const AgreementCard: React.FC<AgreementCardProps> = ({ agreement, currentUserAddress }) => {
  const iconMeta = DEAL_ICON[agreement.dealType];
  // Per-account agreement number; falls back to the on-chain ID when the
  // agreement isn't tied to the viewing account.
  const agreementNumber = agreement.accountSeq ?? agreement.id;

  const isUserPayer =
    currentUserAddress && agreement.payer.toLowerCase() === currentUserAddress.toLowerCase();
  const isUserPayee =
    currentUserAddress && agreement.payee.toLowerCase() === currentUserAddress.toLowerCase();

  const releasedCount = agreement.milestones
    ? agreement.milestones.filter((m) => m.released).length
    : 0;

  return (
    <Link to={`/agreement/${agreement.id}`} className="acard" aria-label={`View agreement ${agreement.title || `#${agreementNumber}`}`}>
      <div className="acard__top">
        <span className="acard__type">
          <span className="acard__type-icon" style={{ color: iconMeta.tint }}>
            {iconMeta.icon}
          </span>
          {DEAL_TYPE_LABELS[agreement.dealType]}
        </span>
        <StatusBadge status={agreement.status} disputed={agreement.disputed} />
      </div>

      <h3 className="acard__title">{agreement.title || `${DEAL_TYPE_LABELS[agreement.dealType]} #${agreementNumber}`}</h3>

      {agreement.description && <p className="acard__desc">{agreement.description}</p>}

      <div className="acard__amount">
        <span className="acard__amount-label">Locked value</span>
        <span className="acard__amount-value">{agreement.formattedAmount}</span>
        <span className="acard__amount-unit">ETH</span>
      </div>

      <div className="acard__roles">
        <div className="acard__role">
          <span className="acard__role-label">Payer</span>
          <span className={`acard__role-addr ${isUserPayer ? 'acard__role-addr--you' : ''}`}>
            {shortenAddress(agreement.payer)}
            {isUserPayer ? ' (you)' : ''}
          </span>
        </div>
        <div className="acard__role">
          <span className="acard__role-label">Payee</span>
          <span className={`acard__role-addr ${isUserPayee ? 'acard__role-addr--you' : ''}`}>
            {shortenAddress(agreement.payee)}
            {isUserPayee ? ' (you)' : ''}
          </span>
        </div>
      </div>

      {agreement.dealType === DealType.RENTAL && agreement.rentalDetails && (
        <div className="acard__extra">
          <span>
            Fee <b>{agreement.rentalDetails.formattedFee}</b>
          </span>
          <span>
            Deposit <b>{agreement.rentalDetails.formattedDeposit}</b>
          </span>
        </div>
      )}

      {agreement.dealType === DealType.FREELANCE && agreement.milestones && (
        <div className="acard__progress">
          <div className="acard__progress-text">
            <span>Milestones</span>
            <span>
              {releasedCount} / {agreement.milestones.length} released
            </span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${(releasedCount / (agreement.milestones.length || 1)) * 100}%` }}
            />
          </div>
        </div>
      )}

      <div className="acard__meta">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Clock size={12} /> {formatDate(agreement.createdAt)}
          </span>
          {agreement.deadline > 0 && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <CalendarDays size={12} /> Due {formatDate(agreement.deadline)}
            </span>
          )}
        </span>
        <span className="acard__action">
          View agreement <ArrowRight size={13} />
        </span>
      </div>
    </Link>
  );
};
