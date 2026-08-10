import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { Card } from './Card';
import { PanelLabel } from './PanelLabel';

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  sub: string;
  color: string;
  /** Optional icon shown in a header chip (dashboard style) */
  icon?: LucideIcon;
  /** Background color for the icon chip */
  iconBg?: string;
  /** Border color for the icon chip */
  iconBorder?: string;
  /** Font size class for the value, e.g. 'text-2xl' or 'text-3xl' */
  valueClassName?: string;
  padding?: string;
  hoverEffect?: boolean;
  shine?: boolean;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  sub,
  color,
  icon: Icon,
  iconBg,
  iconBorder,
  valueClassName = 'text-2xl',
  padding,
  hoverEffect,
  shine,
  className = '',
}) => {
  const valueEl = (
    <div className={`font-mono font-black mb-1 ${valueClassName}`} style={{ color }}>
      {value}
    </div>
  );

  return (
    <Card hoverEffect={hoverEffect} shine={shine} padding={padding} className={className}>
      {Icon ? (
        <>
          {/* Header: label + icon chip */}
          <div className="flex items-center justify-between mb-4">
            <PanelLabel color="rgba(255,255,255,0.5)">{label}</PanelLabel>
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: iconBg, border: `1px solid ${iconBorder}` }}
            >
              <Icon className="w-4 h-4" style={{ color }} />
            </div>
          </div>
          {valueEl}
        </>
      ) : (
        <>
          {/* Value-first layout */}
          {valueEl}
          <div className="text-sm font-semibold text-white mb-0.5">{label}</div>
        </>
      )}    <div className="text-xs" style={{ color: 'rgba(255,255,255,0.55)' }}>{sub}</div>
    </Card>
  );
};
