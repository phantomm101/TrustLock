import React from 'react';

interface PanelLabelProps {
  children: React.ReactNode;
  color?: string;
  className?: string;
}

export const PanelLabel: React.FC<PanelLabelProps> = ({
  children,
  color = 'rgba(255,255,255,0.4)',
  className = '',
}) => (
  <div className={`text-xs font-semibold uppercase tracking-widest ${className}`} style={{ color }}>
    {children}
  </div>
);
