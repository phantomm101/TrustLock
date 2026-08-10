import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glass?: boolean;
  hoverEffect?: boolean;
  /** Adds the card-shine hover sweep effect */
  shine?: boolean;
  glowColor?: 'cyan' | 'purple' | 'amber' | 'rose';
  onClick?: () => void;
  padding?: string;
  style?: React.CSSProperties;
}

const GLOW_MAP = {
  cyan:    { border: 'rgba(6,182,212,0.2)',   shadow: '0 0 30px rgba(6,182,212,0.06)'   },
  purple:  { border: 'rgba(139,92,246,0.2)',  shadow: '0 0 30px rgba(139,92,246,0.06)'  },
  amber:   { border: 'rgba(245,158,11,0.2)',  shadow: '0 0 30px rgba(245,158,11,0.06)'  },
  rose:    { border: 'rgba(244,63,94,0.2)',   shadow: '0 0 30px rgba(244,63,94,0.06)'   },
};

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  glass,
  hoverEffect,
  shine,
  glowColor,
  onClick,
  padding = 'p-5',
  style,
}) => {
  const glow = glowColor ? GLOW_MAP[glowColor] : null;

  return (
    <div
      onClick={onClick}
      className={`rounded-2xl transition-all duration-300 ${padding} ${hoverEffect ? 'hover:-translate-y-0.5' : ''} ${shine ? 'card-shine' : ''} ${onClick ? 'cursor-pointer' : ''} ${className}`}
      style={{
        background: 'linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)',
        border: glow ? `1px solid ${glow.border}` : '1px solid rgba(255,255,255,0.07)',
        boxShadow: glow ? glow.shadow : 'none',
        backdropFilter: glass ? 'blur(12px)' : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
