import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useWeb3 } from '../../context/Web3Context';
import { UserMenu } from './UserMenu';
import { TrustLockLogo } from '../shared/Logo';
import { Menu, X, ChevronDown, ArrowUpRight } from 'lucide-react';
import { PRODUCTS } from '../../config/products';

interface MarketingNavProps {
  /** 'dark' on the landing page, 'light' elsewhere. */
  variant?: 'dark' | 'light';
  /** Compact sizing for the connect page. */
  compact?: boolean;
}

/** The three product pages surfaced in the desktop "Products" dropdown. */
const PRODUCT_PAGES = PRODUCTS.map(({ name, use, icon, createTo }) => ({ name, use, icon, to: createTo }));

export const MarketingNav: React.FC<MarketingNavProps> = ({ variant = 'light', compact = false }) => {
  const { pathname } = useLocation();
  const { authStatus } = useWeb3();
  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  // Grace period before the dropdown closes on mouse-leave, so a slight wander
  // toward the panel (or back to the trigger) never slams it shut.
  const closeTimerRef = useRef<number | null>(null);

  const openProducts = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setProductsOpen(true);
  };

  const scheduleCloseProducts = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setProductsOpen(false), 180);
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  // Same-page anchors on the landing page, cross-page (" /#...") everywhere else.
  const anchor = (id: string) => (pathname === '/' ? `#${id}` : `/#${id}`);

  // Close the products dropdown when navigating.
  useEffect(() => {
    setProductsOpen(false);
  }, [pathname]);

  // Close the mobile menu with Escape; Escape also closes + refocuses the dropdown.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenuOpen(false);
      setMobileProductsOpen(false);
      if (productsOpen) {
        setProductsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [productsOpen]);

  // Close the dropdown when clicking/tapping outside it.
  useEffect(() => {
    if (!productsOpen) return;
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProductsOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
    };
  }, [productsOpen]);

  const classes = [
    'landing-nav',
    variant === 'dark' ? 'landing-nav--dark' : '',
    compact ? 'landing-nav--compact' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const ctaClass = variant === 'dark' ? 'landing-cta-primary' : 'btn--primary';

  const closeMenu = () => {
    setMenuOpen(false);
    setMobileProductsOpen(false);
  };

  return (
    <header className={classes}>
      <div className="tl-container landing-nav__inner">
        <Link to="/" className="landing-nav__brand" aria-label="TrustLock home">
          <span className="landing-nav__logo">
            <TrustLockLogo size={compact ? 20 : 24} />
          </span>
          TrustLock
        </Link>

        <nav className="landing-nav__links" aria-label="Sections">
          {/* Desktop-only Products dropdown — the whole links row is hidden below 768px. */}
          <div
            className="landing-nav__dropdown"
            ref={dropdownRef}
            // Hover opens only for a real mouse — taps on touch screens open via click instead.
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') openProducts();
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') scheduleCloseProducts();
            }}
          >
            <button
              type="button"
              ref={triggerRef}
              className="landing-nav__link landing-nav__drop-trigger"
              aria-expanded={productsOpen}
              aria-haspopup="true"
              onClick={openProducts}
            >
              Products
              <ChevronDown size={14} className="landing-nav__chevron" />
            </button>

            {productsOpen && (
              <div className="landing-nav__drop-panel" aria-label="TrustLock products">
                <div className="landing-nav__drop-head" aria-hidden="true">
                  TrustLock products
                </div>
                {PRODUCT_PAGES.map((p) => (
                  <Link
                    key={p.to}
                    to={p.to}
                    state={{ from: 'landing' }}
                    className="landing-nav__drop-item"
                    onClick={() => setProductsOpen(false)}
                  >
                    <span className="landing-nav__drop-icon">
                      <p.icon size={16} />
                    </span>
                    <span className="landing-nav__drop-body">
                      <span className="landing-nav__drop-name">{p.name}</span>
                      <span className="landing-nav__drop-use">{p.use}</span>
                    </span>
                    <ArrowUpRight size={14} className="landing-nav__drop-arrow" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <a className="landing-nav__link" href={anchor('how')}>
            How it works
          </a>
          <a className="landing-nav__link" href={anchor('arbitration')}>
            Arbitration
          </a>
          <a className="landing-nav__link" href={anchor('why')}>
            Why Ethereum
          </a>
        </nav>

        <div className="landing-nav__actions">
          {authStatus === 'verified' && <UserMenu />}
          <button
            className="landing-nav__toggle"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="marketing-mobile-menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="landing-nav__menu" id="marketing-mobile-menu" aria-label="Mobile sections">
          {/* Collapsible Products accordion — surfaces the three product flows */}
          <button
            type="button"
            className="landing-nav__menu-toggle"
            aria-expanded={mobileProductsOpen}
            aria-controls="marketing-mobile-products"
            onClick={() => setMobileProductsOpen((v) => !v)}
          >
            Products
            <ChevronDown size={14} className="landing-nav__menu-chevron" />
          </button>

          {mobileProductsOpen && (
            <div className="landing-nav__menu-sub" id="marketing-mobile-products">
              {PRODUCT_PAGES.map((p) => (
                <Link
                  key={p.to}
                  to={p.to}
                  state={{ from: 'landing' }}
                  className="landing-nav__menu-sub-item"
                  onClick={closeMenu}
                >
                  <span className="landing-nav__menu-sub-icon">
                    <p.icon size={15} />
                  </span>
                  <span className="landing-nav__menu-sub-body">
                    <span className="landing-nav__menu-sub-name">{p.name}</span>
                    <span className="landing-nav__menu-sub-use">{p.use}</span>
                  </span>
                </Link>
              ))}
            </div>
          )}

          <a href={anchor('how')} onClick={closeMenu}>
            How it works
          </a>
          <a href={anchor('arbitration')} onClick={closeMenu}>
            Arbitration
          </a>
          <a href={anchor('why')} onClick={closeMenu}>
            Why Ethereum
          </a>

          <div className="landing-nav__menu-cta">
            {authStatus === 'verified' ? (
              <Link to="/dashboard" className={`btn ${ctaClass}`} onClick={closeMenu}>
                Dashboard
              </Link>
            ) : (
              <Link to="/connect" className={`btn ${ctaClass}`} onClick={closeMenu}>
                Connect wallet
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};
