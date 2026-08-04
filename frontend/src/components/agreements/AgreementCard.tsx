import React from 'react';
import { Link } from 'react-router-dom';
import type { Agreement } from '../../types';
import { shortenAddress } from '../../lib/ethers';
import {
  ShieldCheck, Truck, Code2, Clock, UserCheck, ArrowRight,
  AlertTriangle, CheckCircle2, Lock
} from 'lucide-react';

const TYPE_CONFIG = {
  saferent:  { label: 'SafeRent',          icon: ShieldCheck, color: '#10b981', bg: 'rgba(16,185,129,0.08)',  border: 'rgba(16,185,129,0.2)'  },
  delivery:  { label: 'Verified Delivery', icon: Truck,       color: '#06b6d4', bg: 'rgba(6,182,212,0.08)',   border: 'rgba(6,182,212,0.2)'   },
  freelance: { label: 'Freelance Escrow',  icon: Code2,       color: '#8b5cf6', bg: 'rgba(139,92,246,0.08)', border: 'rgba(139,92,246,0.2)'  },
} as const;

const STATUS_CONFIG = {
  CREATED:      { label: 'Awaiting Deposit', icon: Clock,         color: '#f59e0b', bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.2)'  },
  FUNDS_LOCKED: { label: 'Funds Locked',     icon: Lock,          color: '#10b981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.2)'  },
  WORK_STARTED: { label: 'In Progress',      icon: Clock,         color: '#06b6d4', bg: 'rgba(6,182,212,0.08)',  border: 'rgba(6,182,212,0.2)'   },
  COMPLETED:    { label: 'Settled',          icon: CheckCircle2,  color: '#10b981', bg: 'rgba(16,185,129,0.06)', border: 'rgba(16,185,129,0.15)' },
  DISPUTED:     { label: 'Disputed',         icon: AlertTriangle, color: '#f43f5e', bg: 'rgba(244,63,94,0.08)',  border: 'rgba(244,63,94,0.2)'   },
} as const;

interface AgreementCardProps { agreement: Agreement; }

export const AgreementCard: React.FC<AgreementCardProps> = ({ agreement }) => {
  const type = TYPE_CONFIG[agreement.type];
  const status = STATUS_CONFIG[agreement.status as keyof typeof STATUS_CONFIG];
  const TypeIcon = type.icon;
  const StatusIcon = status?.icon ?? Clock;

  return (
    <Link to={`/agreement/${agreement.id}`} className="block group">
      <div
        className="rounded-2xl p-5 transition-all duration-300 group-hover:-translate-y-0.5 card-shine relative overflow-hidden"
        style={{
          background: 'linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)',
          border: '1px solid rgba(255,255,255,0.06)',
          boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
        }}
      >
        {/* Top gradient bar */}
        <div className="absolute top-0 left-0 right-0 h-0.5" style={{
          background: `linear-gradient(90deg, ${type.color}60, transparent)`,
        }} />

        {/* Header row */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-full text-[11px] font-semibold" style={{
            background: type.bg,
            border: `1px solid ${type.border}`,
            color: type.color,
          }}>
            <TypeIcon className="w-3 h-3" />
            {type.label}
          </div>

          {status && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold" style={{
              background: status.bg,
              border: `1px solid ${status.border}`,
              color: status.color,
            }}>
              <StatusIcon className="w-3 h-3" />
              {status.label}
            </div>
          )}
        </div>

        {/* Title & description */}
        <h3 className="text-sm font-bold text-white mb-1 line-clamp-1 group-hover:opacity-90 transition-opacity">
          {agreement.title}
        </h3>
        <p className="text-xs line-clamp-2 leading-relaxed mb-4" style={{ color: 'rgba(255,255,255,0.35)' }}>
          {agreement.description}
        </p>

        {/* Amount & role row */}
        <div className="flex items-center justify-between p-3 rounded-xl mb-4" style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.05)',
        }}>
          <div>
            <div className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Escrow Amount
            </div>
            <div className="font-mono font-bold text-base" style={{ color: type.color }}>
              ${agreement.totalAmount.toLocaleString()}
              <span className="text-xs font-normal ml-1" style={{ color: 'rgba(255,255,255,0.35)' }}>
                {agreement.currency}
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Your Role
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
              <UserCheck className="w-3.5 h-3.5" style={{ color: '#06b6d4' }} />
              <span className="capitalize">{agreement.userRole}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px]" style={{ color: 'rgba(255,255,255,0.25)' }}>
            {shortenAddress(agreement.counterpartyAddress)}
          </span>
          <div className="flex items-center gap-1 text-xs font-semibold transition-all duration-200 group-hover:gap-2" style={{ color: type.color }}>
            View Details
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>
    </Link>
  );
};
