import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useWeb3 } from '../../context/Web3Context';
import { UserMenu } from './UserMenu';
import { Button } from '../shared/Button';
import { ArrowLeft, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { TrustLockLogo } from '../shared/Logo';

export const Navbar: React.FC = () => {
  const { account, networkName, isSepolia, ensureSepolia, authStatus } = useWeb3();
  const { pathname, state } = useLocation();
  const navigate = useNavigate();

  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    const onScroll = () => {
      if (!ticking.current) {
        window.requestAnimationFrame(() => {
          const y = window.scrollY;
          // Show shadow once past the top
          setScrolled(y > 10);
          // Hide when scrolling down past the header height, show when scrolling up
          if (y > lastScrollY.current && y > 80) {
            setHidden(true);
          } else {
            setHidden(false);
          }
          lastScrollY.current = y;
          ticking.current = false;
        });
        ticking.current = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Arrived from a marketing surface (the landing dropdown or product cards)?
  // The back link then returns to the homepage instead of the dashboard.
  const fromLanding = (state as { from?: string } | null)?.from === 'landing';

  // On the dashboard the nav links are redundant (page has its own "New agreement"
  // button and the user menu offers navigation) — keep the bar minimal there.
  const hideNavLinks = pathname === '/dashboard';
  // On app subpages (create, profile/settings, agreement, dispute) the logo is
  // replaced by a back-to-dashboard link so users always have a way back mid-flow
  // at every viewport — the old center nav link was hidden on mobile, leaving
  // settings and detail pages without any way back.
  const showBackLink = authStatus === 'verified' && !hideNavLinks;

  const handleSwitch = async () => {
    const ok = await ensureSepolia();
    if (!ok) navigate('/connect');
  };

  return (
    <div className="navbar-wrap">
    <header className={`navbar${hidden ? ' navbar--hidden' : ''}${scrolled ? ' navbar--scrolled' : ''}`}>
      <div className="tl-container navbar__inner">
        {showBackLink ? (
          <Link
            to={fromLanding ? '/' : '/dashboard'}
            className="nav-link nav-link--back"
            aria-label={fromLanding ? 'Back to home' : 'Back to dashboard'}
          >
            <ArrowLeft size={15} /> {fromLanding ? 'Back to home' : 'Back to dashboard'}
          </Link>
        ) : (
          <Link to="/" className="navbar__brand" aria-label="TrustLock home">
            <span className="brand-logo">
              <TrustLockLogo size={18} />
            </span>
            TrustLock
          </Link>
        )}

        <div className="navbar__right">
          {account && isSepolia && (
            <span className="network-pill">
              <CheckCircle2 size={13} /> {networkName}
            </span>
          )}
          {account && !isSepolia && (
            <button className="network-pill network-pill--warn" onClick={handleSwitch} title="Switch to Sepolia">
              <AlertTriangle size={13} /> {networkName} — switch
            </button>
          )}

          {authStatus === 'verified' ? (
            <UserMenu />
          ) : (
            <Button size="sm" onClick={() => navigate('/connect')}>
              {account ? 'Verify identity' : 'Connect wallet'}
            </Button>
          )}
        </div>
      </div>
    </header>
    </div>
  );
};
