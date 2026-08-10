import React from 'react';

interface LogoProps {
  /** sm = compact (navbar), lg = standard (hero / footer) */
  size?: 'sm' | 'lg';
  /** Optional tagline rendered under the wordmark (navbar only) */
  subtitle?: string;
}

const SIZES = {
  sm: {
    ring: 'h-9 w-9 rounded-xl',
    inner: 'rounded-[10px]',
    icon: 'text-[15px]',
    wordmark: 'text-[15px]',
    shadow: 'shadow-[0_0_16px_rgba(59,130,246,0.25)]',
  },
  lg: {
    ring: 'h-10 w-10 rounded-2xl',
    inner: 'rounded-[14px]',
    icon: 'text-lg',
    wordmark: 'text-lg',
    shadow: 'shadow-[0_0_30px_rgba(59,130,246,0.25)]',
  },
} as const;

export const Logo: React.FC<LogoProps> = ({ size = 'lg', subtitle }) => {
  const s = SIZES[size];

  return (
    <span className="inline-flex items-center gap-2.5">
      {/* Gradient ring with dark shield mark */}
      <span
        className={`flex ${s.ring} ${s.shadow} items-center justify-center bg-gradient-to-br from-blue-500 to-cyan-400 p-[1px]`}
      >
        <span
          className={`flex h-full w-full items-center justify-center bg-slate-950 ${s.inner}`}
        >
          <i className={`ri-shield-check-fill ${s.icon} text-blue-400`} />
        </span>
      </span>
      {/* Wordmark + optional tagline */}
      <span className="inline-flex flex-col">
        <span
          className={`${s.wordmark} font-bold leading-none tracking-tight text-white`}
        >
          Trust<span className="text-blue-400">Lock</span>
        </span>
        {subtitle && (
          <span
            className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em]"
            style={{ color: 'rgba(255,255,255,0.28)' }}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
};