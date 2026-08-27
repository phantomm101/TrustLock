import React from 'react';

interface TrustLockLogoProps {
  size?: number;
  className?: string;
}

/**
 * TrustLock mark — a padlock: funds locked, released only by code.
 * Uses currentColor so it adapts to light and dark contexts.
 */
export const TrustLockLogo: React.FC<TrustLockLogoProps> = ({ size = 28, className }) => (
  <svg
    className={className}
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    aria-hidden="true"
  >
    {/* shackle */}
    <path
      d="M16 22v-4.5a8 8 0 0 1 16 0V22"
      stroke="currentColor"
      strokeWidth="3.4"
      strokeLinecap="round"
    />
    {/* body */}
    <rect x="11.5" y="20.5" width="25" height="22" rx="6.5" stroke="currentColor" strokeWidth="3.4" />
    {/* keyhole */}
    <circle cx="24" cy="30.5" r="3" stroke="currentColor" strokeWidth="2.6" />
    <path d="M24 33.5v4.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);
