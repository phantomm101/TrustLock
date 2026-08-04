import React from 'react';
import { Agreement } from '../types/trustlock';
import { DEAL_TYPE_LABELS, STATUS_LABELS, STATUS_COLORS, DealType, Status } from '../config/contract';
import { shortenAddress, formatDate } from '../utils/crypto';
import { Shield, Truck, Briefcase, ArrowRight, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface AgreementCardProps {
  agreement: Agreement;
  onSelect: (agreement: Agreement) => void;
  currentUserAddress: string | null;
}

export const AgreementCard: React.FC<AgreementCardProps> = ({
  agreement,
  onSelect,
  currentUserAddress,
}) => {
  const getDealIcon = () => {
    switch (agreement.dealType) {
      case DealType.RENTAL:
        return <Shield size={18} className="text-emerald" />;
      case DealType.PURCHASE:
        return <Truck size={18} className="text-amber" />;
      case DealType.FREELANCE:
        return <Briefcase size={18} className="text-purple" />;
    }
  };

  const statusStyle = STATUS_COLORS[agreement.status] || STATUS_COLORS[Status.CREATED];

  const isUserPayer = currentUserAddress && agreement.payer.toLowerCase() === currentUserAddress.toLowerCase();
  const isUserPayee = currentUserAddress && agreement.payee.toLowerCase() === currentUserAddress.toLowerCase();

  return (
    <div
      className={`agreement-card ${agreement.disputed ? 'disputed-glow' : ''}`}
      onClick={() => onSelect(agreement)}
    >
      <div className="card-header">
        <div className="card-type-tag">
          {getDealIcon()}
          <span>{DEAL_TYPE_LABELS[agreement.dealType]}</span>
        </div>

        <div
          className="status-badge"
          style={{
            backgroundColor: statusStyle.bg,
            color: statusStyle.text,
            borderColor: statusStyle.border,
          }}
        >
          {agreement.disputed && <AlertTriangle size={12} className="mr-1" />}
          <span>{STATUS_LABELS[agreement.status]}</span>
        </div>
      </div>

      <div className="card-body">
        <h3 className="card-title">
          {agreement.title || `${DEAL_TYPE_LABELS[agreement.dealType]} #${agreement.id}`}
        </h3>

        {agreement.description && (
          <p className="card-description">{agreement.description}</p>
        )}

        <div className="card-amount-box">
          <span className="amount-label">Locked Value</span>
          <div className="amount-value">
            <span className="eth-num">{agreement.formattedAmount}</span>
            <span className="eth-label">ETH</span>
          </div>
        </div>

        {/* Roles Indicator */}
        <div className="roles-row">
          <div className="role-item">
            <span className="role-title">Payer:</span>
            <span className={`role-addr font-mono ${isUserPayer ? 'highlight-user' : ''}`}>
              {shortenAddress(agreement.payer)} {isUserPayer ? '(You)' : ''}
            </span>
          </div>
          <div className="role-item">
            <span className="role-title">Payee:</span>
            <span className={`role-addr font-mono ${isUserPayee ? 'highlight-user' : ''}`}>
              {shortenAddress(agreement.payee)} {isUserPayee ? '(You)' : ''}
            </span>
          </div>
        </div>

        {/* SafeRent Details */}
        {agreement.dealType === DealType.RENTAL && agreement.rentalDetails && (
          <div className="card-extra-info">
            <div className="extra-stat">
              <span className="extra-label">Fee:</span>
              <span className="extra-val">{agreement.rentalDetails.formattedFee} ETH</span>
            </div>
            <div className="extra-stat">
              <span className="extra-label">Deposit:</span>
              <span className="extra-val">{agreement.rentalDetails.formattedDeposit} ETH</span>
            </div>
          </div>
        )}

        {/* Freelance Progress Bar */}
        {agreement.dealType === DealType.FREELANCE && agreement.milestones && (
          <div className="milestones-progress-section">
            <div className="milestone-progress-text">
              <span>Milestones:</span>
              <span>
                {agreement.milestones.filter((m) => m.released).length} / {agreement.milestones.length} Completed
              </span>
            </div>
            <div className="progress-bar-bg">
              <div
                className="progress-bar-fill"
                style={{
                  width: `${
                    (agreement.milestones.filter((m) => m.released).length /
                      (agreement.milestones.length || 1)) *
                    100
                  }%`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="card-footer">
        <span className="card-date">
          <Clock size={12} /> {formatDate(agreement.createdAt)}
        </span>
        <button className="btn-card-action">
          <span>Manage</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
};
