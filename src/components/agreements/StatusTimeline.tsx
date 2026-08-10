import React from 'react';
import type { AgreementStatus } from '../../types';
import { CheckCircle2, Lock, ShieldCheck, Play, Award, AlertTriangle } from 'lucide-react';
import { Card } from '../shared/Card';
import { Badge } from '../shared/Badge';
import { PanelLabel } from '../shared/PanelLabel';

interface StatusTimelineProps {
  status: AgreementStatus;
}

const STEPS = [
  { key: 'CREATED',        label: 'Agreement Created', desc: 'Smart contract parameters deployed on-chain', icon: ShieldCheck },
  { key: 'FUNDS_LOCKED',   label: 'Funds Locked',      desc: 'USDT locked in trustless escrow vault',      icon: Lock },
  { key: 'WORK_STARTED',   label: 'In Progress',        desc: 'Work started / item picked up / in transit',  icon: Play },
  { key: 'COMPLETED',      label: 'Conditions Met',     desc: 'Delivery / return confirmed by both parties', icon: CheckCircle2 },
  { key: 'FUNDS_RELEASED', label: 'Funds Released',   desc: 'Contract auto-executed payout to recipient',  icon: Award },
];

const getActiveIndex = (status: AgreementStatus): number => {
  switch (status) {
    case 'CREATED':      return 0;
    case 'FUNDS_LOCKED': return 1;
    case 'WORK_STARTED': return 2;
    case 'DELIVERED':    return 3;
    case 'COMPLETED':    return 4;
    case 'DISPUTED':     return 2;
    case 'REFUNDED':     return 4;
    default:             return 0;
  }
};

export const StatusTimeline: React.FC<StatusTimelineProps> = ({ status }) => {
  const activeIndex = getActiveIndex(status);
  const isDisputed = status === 'DISPUTED';

  return (
    <Card>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <PanelLabel>Contract Lifecycle</PanelLabel>
        <Badge
          bg={isDisputed ? 'rgba(244,63,94,0.1)' : 'rgba(59,130,246,0.1)'}
          border={isDisputed ? 'rgba(244,63,94,0.2)' : 'rgba(59,130,246,0.2)'}
          color={isDisputed ? '#f43f5e' : '#3b82f6'}
          className="px-2.5 py-1 text-[11px] font-mono"
        >
          {status.replace('_', ' ')}
        </Badge>
      </div>

      {/* Dispute banner */}
      {isDisputed && (
        <div className="flex items-start gap-2.5 p-3 rounded-xl mb-4" style={{
          background: 'rgba(244,63,94,0.08)',
          border: '1px solid rgba(244,63,94,0.2)',
        }}>
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#f43f5e' }} />
          <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.6)' }}>
            This contract is under dispute. Arbitration is in progress. Funds remain locked until resolved.
          </p>
        </div>
      )}

      {/* Desktop horizontal timeline */}
      <div className="hidden md:block relative">
        {/* Background connector */}
        <div className="absolute top-5 left-5 right-5 h-px" style={{ background: 'rgba(255,255,255,0.05)' }} />
        {/* Active connector */}
        <div
          className="absolute top-5 left-5 h-px transition-all duration-700"
          style={{
            background: 'linear-gradient(90deg, #3b82f6, #06b6d4)',
            width: activeIndex === 0 ? '0%' : `${(activeIndex / (STEPS.length - 1)) * 90}%`,
            boxShadow: '0 0 8px rgba(59,130,246,0.4)',
          }}
        />

        <div className="grid grid-cols-5 gap-2 relative z-10">
          {STEPS.map((step, idx) => {
            const isCompleted = idx <= activeIndex && !isDisputed;
            const isCurrent   = idx === activeIndex && !isDisputed;
            const isDisputedStep = isDisputed && idx === activeIndex;
            const Icon = step.icon;

            return (
              <div key={step.key} className="flex flex-col items-center text-center">
                {/* Node */}
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300"
                  style={
                    isDisputedStep ? {
                      background: 'rgba(244,63,94,0.15)',
                      border: '1px solid rgba(244,63,94,0.4)',
                      boxShadow: '0 0 15px rgba(244,63,94,0.2)',
                    } : isCurrent ? {
                      background: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
                      boxShadow: '0 0 20px rgba(59,130,246,0.3)',
                    } : isCompleted ? {
                      background: 'rgba(59,130,246,0.12)',
                      border: '1px solid rgba(59,130,246,0.25)',
                    } : {
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.07)',
                    }
                  }
                >
                  {isDisputedStep ? (
                    <AlertTriangle className="w-5 h-5" style={{ color: '#f43f5e' }} />
                  ) : isCompleted && !isCurrent ? (
                    <CheckCircle2 className="w-5 h-5" style={{ color: '#3b82f6' }} />
                  ) : (
                    <Icon className="w-5 h-5" style={{
                      color: isCurrent ? '#fff' : isCompleted ? '#3b82f6' : 'rgba(255,255,255,0.35)',
                    }} />
                  )}
                </div>

                {/* Label */}
                <div className="mt-3 px-1">
                  <div className="text-[11px] font-semibold mb-0.5" style={{
                    color: isCurrent ? '#60a5fa' : isCompleted ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.35)',
                  }}>
                    {step.label}
                  </div>
                  <div className="text-[10px] leading-snug hidden lg:block" style={{ color: 'rgba(255,255,255,0.35)' }}>
                    {step.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile vertical timeline */}
      <div className="md:hidden space-y-4">
        {STEPS.map((step, idx) => {
          const isCompleted = idx <= activeIndex && !isDisputed;
          const isCurrent   = idx === activeIndex;
          const Icon = step.icon;

          return (
            <div key={step.key} className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={
                  isCurrent ? {
                    background: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
                  } : isCompleted ? {
                    background: 'rgba(59,130,246,0.12)',
                    border: '1px solid rgba(59,130,246,0.25)',
                  } : {
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.07)',
                  }
                }>
                  <Icon className="w-4 h-4" style={{
                    color: isCurrent ? '#fff' : isCompleted ? '#3b82f6' : 'rgba(255,255,255,0.35)',
                  }} />
                </div>
                {idx < STEPS.length - 1 && (
                  <div className="w-px flex-1 mt-1" style={{
                    background: isCompleted ? 'rgba(59,130,246,0.3)' : 'rgba(255,255,255,0.05)',
                    minHeight: '16px',
                  }} />
                )}
              </div>
              <div className="pb-2">
                <div className="text-sm font-semibold" style={{
                  color: isCurrent ? '#60a5fa' : isCompleted ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.35)',
                }}>
                  {step.label}
                </div>
                <div className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>{step.desc}</div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
