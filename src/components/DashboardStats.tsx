import React from 'react';
import { useWeb3 } from '../context/Web3Context';
import { Status } from '../config/contract';
import { formatEth } from '../utils/crypto';
import { Vault, Activity, CheckCircle2, ShieldCheck } from 'lucide-react';

export const DashboardStats: React.FC = () => {
  const { userAgreements, profile } = useWeb3();

  const activeAgreements = userAgreements.filter(
    (a) =>
      a.status === Status.CREATED ||
      a.status === Status.ACTIVE ||
      a.status === Status.IN_TRANSIT ||
      a.status === Status.RETURNED
  );

  const totalValueLockedWei = activeAgreements.reduce((sum, a) => sum + a.amount, 0n);

  const completedDeals = userAgreements.filter(
    (a) => a.status === Status.RELEASED || a.status === Status.DELIVERED
  );

  return (
    <div className="stats-grid">
      <div className="stat-card">
        <span className="stat-card__icon stat-card__icon--accent">
          <Vault size={19} />
        </span>
        <div>
          <div className="stat-card__label">Locked funds</div>
          <div className="stat-card__value">
            {formatEth(totalValueLockedWei)}
            <span className="stat-card__unit">ETH</span>
          </div>
        </div>
      </div>

      <div className="stat-card">
        <span className="stat-card__icon stat-card__icon--info">
          <Activity size={19} />
        </span>
        <div>
          <div className="stat-card__label">Active agreements</div>
          <div className="stat-card__value">{activeAgreements.length}</div>
        </div>
      </div>

      <div className="stat-card">
        <span className="stat-card__icon stat-card__icon--success">
          <CheckCircle2 size={19} />
        </span>
        <div>
          <div className="stat-card__label">Completed deals</div>
          <div className="stat-card__value">{completedDeals.length}</div>
        </div>
      </div>

      <div className="stat-card">
        <span className="stat-card__icon stat-card__icon--danger">
          <ShieldCheck size={19} />
        </span>
        <div>
          <div className="stat-card__label">Your trust score</div>
          <div className="stat-card__value">
            {profile?.trustScore ?? 0}
            <span className="stat-card__unit">/100</span>
          </div>
        </div>
      </div>
    </div>
  );
};
