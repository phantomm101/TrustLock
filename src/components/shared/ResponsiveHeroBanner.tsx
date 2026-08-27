import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { X, ArrowRight, Play, ChevronDown } from 'lucide-react';
import { TrustLockLogo } from './Logo';
import './ResponsiveHeroBanner.css';

interface NavLink {
  label: string;
  href: string;
  isActive?: boolean;
}

interface Partner {
  logoUrl: string;
  href: string;
}

interface ResponsiveHeroBannerProps {
  backgroundImageUrl?: string;
  navLinks?: NavLink[];
  ctaButtonText?: string;
  ctaButtonHref?: string;
  badgeText?: string;
  badgeLabel?: string;
  title?: string;
  titleLine2?: string;
  description?: string;
  primaryButtonText?: string;
  primaryButtonHref?: string;
  secondaryButtonText?: string;
  secondaryButtonHref?: string;
  secondaryButtonIcon?: 'arrow' | 'play' | 'chevron';
  secondaryButtonCircular?: boolean;
  partnersTitle?: string;
  partners?: Partner[];
}

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
});

const ResponsiveHeroBanner: React.FC<ResponsiveHeroBannerProps> = ({
  backgroundImageUrl = '',
  navLinks = [
    { label: 'Home', href: '#', isActive: true },
    { label: 'Missions', href: '#missions' },
    { label: 'Destinations', href: '#destinations' },
    { label: 'Technology', href: '#technology' },
    { label: 'Book Flight', href: '#book' },
  ],
  ctaButtonText = 'Reserve Seat',
  ctaButtonHref = '#book',
  badgeLabel = 'New',
  badgeText = 'First Commercial Flight to Mars 2026',
  title = 'Journey Beyond Earth',
  titleLine2 = 'Into the Cosmos',
  description = 'Experience the cosmos like never before. Our advanced spacecraft and cutting-edge technology make interplanetary travel accessible, safe, and unforgettable.',
  primaryButtonText = 'Book Your Journey',
  primaryButtonHref = '#book',
  secondaryButtonText = 'Watch Launch',
  secondaryButtonHref = '#launch',
  secondaryButtonIcon = 'chevron',
  secondaryButtonCircular = false,
  partnersTitle = 'Partnering with leading space agencies worldwide',
  partners = [],
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <section className="rhb">
      {/* Background */}
      {backgroundImageUrl && (
        <img
          src={backgroundImageUrl}
          alt=""
          className="rhb__bg"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      )}
      <div className="rhb__bg-overlay" />
      <div className="rhb__ring" />

      {/* Header */}
      <header className="rhb__header">
        <Link to="/" className="rhb__logo">
          <span className="rhb__logo-icon">
            <TrustLockLogo size={28} />
          </span>
          <span>TrustLock</span>
        </Link>

        <nav className="rhb__nav" aria-label="Main navigation">
          {navLinks.map((link, i) => (
            <a
              key={i}
              href={link.href}
              className={`rhb__nav-link ${link.isActive ? 'rhb__nav-link--active' : ''}`}
            >
              {link.label}
            </a>
          ))}
          <a href={ctaButtonHref} className="rhb__nav-cta">
            {ctaButtonText}
            <ArrowRight size={14} />
          </a>
        </nav>

        <button
          className={`rhb__menu-btn ${mobileMenuOpen ? 'rhb__menu-btn--open' : ''}`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
        >
          <span className="rhb__menu-line rhb__menu-line--1" />
          <span className="rhb__menu-line rhb__menu-line--2" />
          <span className="rhb__menu-line rhb__menu-line--3" />
        </button>

        {mobileMenuOpen && createPortal(
          <nav className="rhb__mobile-menu" aria-label="Mobile navigation">
            <div className="rhb__mobile-menu-header">
              <Link to="/" className="rhb__mobile-menu-logo" onClick={() => setMobileMenuOpen(false)}>
                <span className="rhb__logo-icon">
                  <TrustLockLogo size={22} />
                </span>
                <span>TrustLock</span>
              </Link>
              <button
                className="rhb__mobile-menu-close"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>
            {navLinks.map((link, i) => (
              <Link
                key={i}
                to={link.href}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="rhb__mobile-cta">
              <Link to={ctaButtonHref} className="btn btn--primary" onClick={() => setMobileMenuOpen(false)}>
                {ctaButtonText}
              </Link>
            </div>
          </nav>,
          document.body
        )}
      </header>

      {/* Hero Content */}
      <div className="rhb__content">
        <motion.div {...fadeUp(0.1)}>
          <div className="rhb__badge">
            <span className="rhb__badge-label">{badgeLabel}</span>
            <span className="rhb__badge-text">{badgeText}</span>
          </div>
        </motion.div>

        <motion.h1 className="rhb__title" {...fadeUp(0.2)}>
          {title}
          <br />
          <span className="rhb__title-accent">{titleLine2}</span>
        </motion.h1>

        <motion.p className="rhb__desc" {...fadeUp(0.35)}>
          {description}
        </motion.p>

        <motion.div className="rhb__actions" {...fadeUp(0.5)}>
          <Link to={primaryButtonHref} className="rhb__btn rhb__btn--primary">
            {primaryButtonText}
            <ArrowRight size={16} />
          </Link>
          {secondaryButtonCircular ? (
            <Link to={secondaryButtonHref} className="rhb__btn rhb__btn--circular" title={secondaryButtonText}>
              {secondaryButtonIcon === 'play' ? <Play size={18} /> : secondaryButtonIcon === 'chevron' ? <ChevronDown size={18} /> : <ArrowRight size={18} />}
            </Link>
          ) : (
            <Link to={secondaryButtonHref} className="rhb__btn rhb__btn--secondary">
              {secondaryButtonText}
            </Link>
          )}
        </motion.div>

        {partners.length > 0 && (
          <motion.div className="rhb__partners" {...fadeUp(0.65)}>
            <p className="rhb__partners-title">{partnersTitle}</p>
            <div className="rhb__partners-grid">
              {partners.map((partner, i) => (
                <a
                  key={i}
                  href={partner.href}
                  className="rhb__partner"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img src={partner.logoUrl} alt={`Partner ${i + 1}`} loading="lazy" />
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="rhb__scroll"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.6 }}
      >
        <ArrowRight size={16} style={{ transform: 'rotate(90deg)' }} />
      </motion.div>
    </section>
  );
};

export default ResponsiveHeroBanner;
