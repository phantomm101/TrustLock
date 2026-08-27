import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ExternalLink, Award, CheckCircle2 } from 'lucide-react';
import { TrustLockLogo } from '../shared/Logo';
import { CONTRACT_ADDRESS } from '../../config/contract';
import { shortenAddress } from '../../utils/crypto';

interface FooterProps {
  variant?: 'light' | 'dark';
}

const PRODUCT_LINKS = [
  { to: '/create?type=rental', label: 'SafeRent', marketing: true },
  { to: '/create?type=purchase', label: 'Verified Delivery', marketing: true },
  { to: '/create?type=freelance', label: 'Freelance Escrow', marketing: true },
  { to: '/dashboard', label: 'Arbitration', marketing: false },
];

const START_LINKS = [
  { to: '/connect', label: 'Launch TrustLock' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/profile', label: 'Profile' },
];

export const Footer: React.FC<FooterProps> = ({ variant = 'light' }) => {
  const year = new Date().getFullYear();
  const className = variant === 'dark' ? 'footer footer--dark' : 'footer';
  // Only the marketing footers (landing / connect) count as "from the landing page" —
  // clicking a product link there makes the nav back button say "Back to home".
  const { pathname } = useLocation();
  const isMarketing = pathname === '/' || pathname === '/connect';

  return (
    <footer className={className}>
      <div className="tl-container">
        <div className="footer__grid">
          {/* Brand */}
          <div>
            <div className="footer__brand">
              <span className="brand-logo">
                <TrustLockLogo size={17} />
              </span>
              TrustLock
            </div>
            <p className="footer__tagline">
              Don't send money to a person — send it to code that only lets go when both sides keep their word.
            </p>
            <a
              className="footer__contract"
              href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
              target="_blank"
              rel="noreferrer"
            >
              <span>Contract</span>
              <span className="font-mono">{shortenAddress(CONTRACT_ADDRESS, 8)}</span>
              <ExternalLink size={12} />
            </a>
          </div>

          {/* Product */}
          <nav className="footer__col" aria-label="Product">
            <h3>Product</h3>
            <ul>
              {PRODUCT_LINKS.map((l) => (
                <li key={l.label}>
                  {/* Arriving from a marketing surface — the nav back link returns home. */}
                  <Link to={l.to} state={l.marketing && isMarketing ? { from: 'landing' } : undefined}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Get started */}
          <nav className="footer__col" aria-label="Get started">
            <h3>Get started</h3>
            <ul>
              {START_LINKS.map((l) => (
                <li key={l.label}>
                  <Link to={l.to}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Network */}
          <nav className="footer__col" aria-label="Network">
            <h3>Network</h3>
            <ul>
              <li>
                <span className="footer__net">
                  <CheckCircle2 size={13} style={{ color: 'var(--success)' }} /> Sepolia · testnet
                </span>
              </li>
              <li>
                <a
                  href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  View contract on Etherscan
                </a>
              </li>
              <li>
                <Link to="/#how">How escrow works</Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="footer__watermark" aria-hidden="true">
          TrustLock
        </div>

        <div className="footer__bottom">
          <span>© {year} TrustLock</span>
          <span className="footer__credit">
            <Award size={13} /> 2nd place, EAG Hackathon 2026
          </span>
        </div>
      </div>
    </footer>
  );
};
