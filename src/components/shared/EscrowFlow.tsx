import React from 'react';
import { Lock, CheckCircle2, Scale } from 'lucide-react';
import { Reveal } from './Reveal';
import { TiltCard } from '../animations';

const STEPS = [
  { label: 'Funds locked in code', sub: 'Never in a person\'s pocket', icon: Lock, color: '#b08aff' },
  { label: 'Every step recorded', sub: 'On-chain, visible to both sides', icon: CheckCircle2, color: '#34d399' },
  { label: 'Disputes decided', sub: 'By evidence, not arguments', icon: Scale, color: '#60a5fa' },
];

/**
 * Escrow flow visualization — card-based flow layout matching the Why Ethereum section.
 * Each step is a card connected by arrow dividers.
 */
export const EscrowFlow: React.FC = () => {
  return (
    <div className="escrow-flow" aria-label="Escrow flow visualization">
      {STEPS.map((step, i) => {
        const Icon = step.icon;
        return (
          <React.Fragment key={step.label}>
            <Reveal delay={i * 120} className="escrow-flow__card">
              <TiltCard tiltMax={3} className="escrow-flow-card">
                <div className="escrow-flow-card__icon-wrap" style={{ background: `${step.color}18`, borderColor: `${step.color}40` }}>
                  <span className="escrow-flow-card__icon" style={{ color: step.color }}>
                    <Icon size={20} />
                  </span>
                </div>
                <h3>{step.label}</h3>
                <p>{step.sub}</p>
              </TiltCard>
            </Reveal>
            {i < STEPS.length - 1 && (
              <div className="escrow-flow__arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
