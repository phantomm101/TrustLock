import React from 'react';
import type { UserReputation } from '../../types';
import { Award, ShieldCheck, Sparkles, TrendingUp, Info } from 'lucide-react';
import { INITIAL_USER_REPUTATION } from '../../services/mockData';

interface ReputationCardProps { reputation?: UserReputation; }

export const ReputationCard: React.FC<ReputationCardProps> = ({
  reputation = INITIAL_USER_REPUTATION,
}) => {
  const circumference = 2 * Math.PI * 28;
  const dashOffset = circumference * (1 - reputation.trustScore / 100);

  return (
    <div className="rounded-2xl p-5 transition-all duration-200" style={{
      background: 'linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)',
      border: '1px solid rgba(16,185,129,0.15)',
    }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{
            background: 'rgba(16,185,129,0.1)',
            border: '1px solid rgba(16,185,129,0.2)',
          }}>
            <Award className="w-5 h-5" style={{ color: '#10b981' }} />
          </div>
          <div>
            <div className="text-sm font-bold text-white">On-Chain Reputation</div>
            <div className="text-[10px] font-mono" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Trust Verification Score
            </div>
          </div>
        </div>
        <span className="text-[10px] px-2.5 py-1 rounded-full font-semibold uppercase tracking-wider" style={{
          background: 'rgba(16,185,129,0.1)',
          border: '1px solid rgba(16,185,129,0.2)',
          color: '#10b981',
        }}>
          Verified
        </span>
      </div>

      {/* Score Display */}
      <div className="flex items-center gap-5 p-4 rounded-2xl mb-4" style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.05)',
      }}>
        {/* Circular progress */}
        <div className="relative w-20 h-20 flex-shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="5" />
            <circle
              cx="32" cy="32" r="28" fill="none"
              stroke="url(#scoreGrad)" strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 1s ease' }}
            />
            <defs>
              <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" style={{ color: '#10b981' }} />
          </div>
        </div>

        <div>
          <div className="text-[11px] uppercase tracking-widest mb-1" style={{ color: 'rgba(255,255,255,0.35)' }}>
            Trust Score
          </div>
          <div className="font-mono text-4xl font-black" style={{
            background: 'linear-gradient(135deg, #10b981, #06b6d4)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            {reputation.trustScore}
          </div>
          <div className="text-xs font-mono mt-0.5" style={{ color: 'rgba(255,255,255,0.3)' }}>/100</div>
          <div className="flex items-center gap-1 mt-2">
            <TrendingUp className="w-3 h-3" style={{ color: '#10b981' }} />
            <span className="text-xs font-semibold" style={{ color: '#10b981' }}>Top 5%</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {[
          { label: 'Rentals', value: reputation.completedRentals, suffix: 'deals' },
          { label: 'Transactions', value: reputation.successfulTransactions, suffix: 'total', highlight: true },
        ].map(({ label, value, suffix, highlight }) => (
          <div key={label} className="p-3 rounded-xl" style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.05)',
          }}>
            <div className="text-[10px] uppercase tracking-wider mb-1" style={{ color: 'rgba(255,255,255,0.3)' }}>
              {label}
            </div>
            <div className="font-mono font-bold text-lg" style={{ color: highlight ? '#10b981' : 'white' }}>
              {value}
              <span className="text-xs font-normal ml-1" style={{ color: 'rgba(255,255,255,0.3)' }}>
                {suffix}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Badges */}
      <div className="mb-4">
        <div className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: 'rgba(255,255,255,0.3)' }}>
          Protocol Badges
        </div>
        <div className="flex flex-wrap gap-1.5">
          {reputation.badges.map(b => (
            <span key={b} className="flex items-center gap-1 text-[10px] px-2.5 py-1 rounded-full font-medium" style={{
              background: 'rgba(245,158,11,0.08)',
              border: '1px solid rgba(245,158,11,0.15)',
              color: '#f59e0b',
            }}>
              <Sparkles className="w-2.5 h-2.5" />
              {b}
            </span>
          ))}
        </div>
      </div>

      {/* Info note */}
      <div className="flex items-start gap-2.5 p-3 rounded-xl text-xs leading-relaxed" style={{
        background: 'rgba(16,185,129,0.06)',
        border: '1px solid rgba(16,185,129,0.12)',
      }}>
        <Info className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#10b981' }} />
        <span style={{ color: 'rgba(255,255,255,0.45)' }}>
          High trust scores reduce required collateral and unlock instant milestone payouts.
        </span>
      </div>
    </div>
  );
};
