import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  /** Background color (e.g. 'rgba(59,130,246,0.08)') */
  bg: string;
  /** Border color (e.g. 'rgba(59,130,246,0.2)') */
  border: string;
  /** Text / accent color */
  color: string;
  icon?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  bg,
  border,
  color,
  icon,
  className = '',
  style,
}) => (
  <span
    className={`inline-flex items-center rounded-full ${className}`}
    style={{ background: bg, border: `1px solid ${border}`, color, ...style }}
  >
    {icon}
    {children}
  </span>
);
