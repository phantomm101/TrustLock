import React from 'react';
import { useWeb3 } from '../context/Web3Context';
import { Status } from '../config/contract';
import { formatEth } from '../utils/crypto';
import { Vault, Activity, CheckCircle, AlertOctagon } from 'lucide-react';

export const DashboardStats: React.FC = () => {
  const { agreements } = useWeb3();

  // Compute stats
  const activeAgreements = agreements.filter(
    (a) => a.status === Status.CREATED || a.status === Status.ACTIVE || a.status === Status.IN_TRANSIT || a.status === Status.RETURNED
  );

  const totalValueLockedWei = activeAgreements.reduce((sum, a) => sum + a.amount, 0n);

  const completedDeals = agreements.filter((a) => a.status === Status.RELEASED || a.status === Status.DELIVERED);
  const disputedDeals = agreements.filter((a) => a.disputed || a.status === Status.DISPUTED);

  return (
    <div className="stats-grid">
      <div className="stat-card stat-tvl">
        <div className="stat-icon-wrapper tvl-icon">
          <Vault size={22} />
        </div>
        <div className="stat-content">
          <span className="stat-label">Total Value Locked (TVL)</span>
          <div className="stat-value-row">
            <span className="stat-value">{formatEth(totalValueLockedWei)}</span>
            <span className="stat-unit">ETH</span>
          </div>
        </div>
      </div>

      <div className="stat-card stat-active">
        <div className="stat-icon-wrapper active-icon">
          <Activity size={22} />
        </div>
        <div className="stat-content">
          <span className="stat-label">Active Escrows</span>
          <span className="stat-value">{activeAgreements.length}</span>
        </div>
      </div>

      <div className="stat-card stat-completed">
        <div className="stat-icon-wrapper completed-icon">
          <CheckCircle size={22} />
        </div>
        <div className="stat-content">
          <span className="stat-label">Completed & Released</span>
          <span className="stat-value">{completedDeals.length}</span>
        </div>
      </div>

      <div className="stat-card stat-disputed">
        <div className="stat-icon-wrapper disputed-icon">
          <AlertOctagon size={22} />
        </div>
        <div className="stat-content">
          <span className="stat-label">Active Disputes</span>
          <span className="stat-value">{disputedDeals.length}</span>
        </div>
      </div>
    </div>
  );
};
