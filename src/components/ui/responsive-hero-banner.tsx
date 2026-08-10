"use client";

import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../shared/Logo';

interface NavLink {
    label: string;
    href: string;
    isActive?: boolean;
}

interface Partner {
    name: string;
    symbol: string;
    logoUrl?: string;
    href: string;
    color: string;
}

interface HeroLinkProps {
    href: string;
    className?: string;
    onClick?: () => void;
    children: React.ReactNode;
}

/** Renders a client-side router Link for internal routes, plain <a> otherwise (anchors, external). */
const HeroLink: React.FC<HeroLinkProps> = ({ href, className, onClick, children }) => {
    if (href.startsWith('/') && !href.startsWith('//')) {
        return (
            <Link to={href} className={className} onClick={onClick}>
                {children}
            </Link>
        );
    }
    return (
        <a href={href} className={className} onClick={onClick}>
            {children}
        </a>
    );
};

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
    partnersTitle?: string;
    partners?: Partner[];
}

const ResponsiveHeroBanner: React.FC<ResponsiveHeroBannerProps> = ({
    backgroundImageUrl = "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1920&q=70",
    navLinks = [
        { label: "Home", href: "#", isActive: true },
        { label: "Missions", href: "#" },
        { label: "Destinations", href: "#" }
    ],
    ctaButtonText = "Connect Wallet",
    ctaButtonHref = "/connect",
    badgeLabel = "Live",
    badgeText = "Ethereum Mainnet & Sepolia",
    title = "Trust the Code,",
    titleLine2 = "Not the Person.",
    description = "TrustLock is an Ethereum-powered escrow platform that protects real-world transactions using smart contracts.",
    primaryButtonText = "Launch App",
    primaryButtonHref = "/connect",
    secondaryButtonText = "See How It Works",
    secondaryButtonHref = "#how-it-works",
    partnersTitle = "Supported Cryptocurrencies & Ecosystem Tokens",
    partners = []
}) => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close the mobile menu on outside click or Escape
    useEffect(() => {
        if (!mobileMenuOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMobileMenuOpen(false);
        };
        const onPointerDown = (e: PointerEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setMobileMenuOpen(false);
            }
        };
        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('pointerdown', onPointerDown);
        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('pointerdown', onPointerDown);
        };
    }, [mobileMenuOpen]);

    return (
        <section className="w-full isolate min-h-screen overflow-hidden relative bg-[#09090b]">
            {/* Background Image with heavy dark overlay */}
            <div className="absolute inset-0 z-0">
                <img
                    src={backgroundImageUrl}
                    alt=""
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-full object-cover opacity-25 brightness-50 contrast-125"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#09090b]/90 via-[#09090b]/80 to-[#09090b]" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(59,130,246,0.15),rgba(255,255,255,0))]" />
            </div>

            <header className="relative z-20 xl:top-4">
                <div className="mx-6" ref={menuRef}>
                    <div className="flex items-center justify-between pt-4">
                        <HeroLink href="/">
                            <Logo />
                        </HeroLink>

                        <nav className="hidden md:flex items-center gap-2">
                            <div className="flex items-center gap-1 rounded-full bg-white/5 px-1 py-1 ring-1 ring-white/10 backdrop-blur-md">
                                {navLinks.map((link, index) => (
                                    <HeroLink key={index} href={link.href}
                                        className={`px-4 py-2 text-xs font-medium hover:text-white font-sans transition-colors rounded-full ${link.isActive ? 'text-white bg-white/10' : 'text-white/80'}`}>
                                        {link.label}
                                    </HeroLink>
                                ))}
                                <HeroLink href={ctaButtonHref}
                                    className="ml-1 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 px-4 py-2 text-xs font-bold text-black hover:opacity-90 font-sans transition-all shadow-md shadow-blue-500/20">
                                    {ctaButtonText}
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
                                        <path d="M7 7h10v10" /><path d="M7 17 17 7" />
                                    </svg>
                                </HeroLink>
                            </div>
                        </nav>

                        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15 backdrop-blur transition-colors hover:bg-white/15 active:scale-95"
                            aria-expanded={mobileMenuOpen} aria-label="Toggle menu">
                            {mobileMenuOpen ? (
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-white/90">
                                    <path d="M18 6 6 18" /><path d="m6 6 12 12" />
                                </svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-white/90">
                                    <path d="M4 5h16" /><path d="M4 12h16" /><path d="M4 19h16" />
                                </svg>
                            )}
                        </button>
                    </div>

                    {/* Mobile dropdown menu */}
                    {mobileMenuOpen && (
                        <div className="md:hidden absolute left-4 right-4 top-full z-30 mt-3 overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0e]/95 shadow-2xl shadow-black/60 backdrop-blur-xl animate-fade-slide-in-1">
                            <nav className="p-2">
                                {navLinks.map((link, index) => (
                                    <HeroLink key={index} href={link.href} onClick={() => setMobileMenuOpen(false)}
                                        className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors ${link.isActive ? 'text-white bg-white/10' : 'text-white/80 hover:bg-white/5 hover:text-white'}`}>
                                        {link.label}
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={`h-3.5 w-3.5 ${link.isActive ? 'text-blue-400' : 'text-white/40'}`}>
                                            <path d="m9 18 6-6-6-6" />
                                        </svg>
                                    </HeroLink>
                                ))}
                            </nav>
                            <div className="p-2 pt-0">
                                <HeroLink href={ctaButtonHref} onClick={() => setMobileMenuOpen(false)}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-400 px-4 py-3 text-sm font-bold text-black transition-all hover:opacity-90 active:scale-[0.98] shadow-lg shadow-blue-500/25">
                                    {ctaButtonText}
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
                                        <path d="M7 7h10v10" /><path d="M7 17 17 7" />
                                    </svg>
                                </HeroLink>
                            </div>
                        </div>
                    )}
                </div>
            </header>

            <div className="z-10 relative">
                <div className="sm:pt-28 md:pt-32 lg:pt-36 max-w-7xl mx-auto pt-24 px-6 pb-16">
                    <div className="mx-auto max-w-3xl text-center">
                        <div className="mb-6 inline-flex items-center gap-3 rounded-full bg-blue-500/10 px-3 py-1.5 ring-1 ring-blue-500/25 backdrop-blur-md animate-fade-slide-in-1">
                            <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-wider text-black bg-blue-400 rounded-full py-0.5 px-2 font-sans">{badgeLabel}</span>
                            <span className="text-xs font-medium text-blue-200 font-sans">{badgeText}</span>
                        </div>

                        <h1 className="sm:text-6xl md:text-7xl lg:text-8xl leading-none text-5xl text-white tracking-tight font-instrument-serif font-normal animate-fade-slide-in-2 drop-shadow-md">
                            {title}<br className="hidden sm:block" />
                            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-sky-400 bg-clip-text text-transparent">{titleLine2}</span>
                        </h1>

                        <p className="sm:text-lg animate-fade-slide-in-3 text-base text-zinc-200 max-w-2xl mt-6 mx-auto leading-relaxed font-sans font-normal drop-shadow-sm">
                            {description}
                        </p>

                        <div className="flex flex-col sm:flex-row sm:gap-4 mt-10 gap-3 items-center justify-center animate-fade-slide-in-4">
                            <HeroLink href={primaryButtonHref}
                                className="inline-flex items-center gap-2 hover:brightness-110 text-sm font-bold text-black bg-gradient-to-r from-blue-500 via-cyan-400 to-sky-400 rounded-full py-3.5 px-7 font-sans transition-all shadow-lg shadow-blue-500/25">
                                {primaryButtonText}
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                                    <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
                                </svg>
                            </HeroLink>
                            <HeroLink href={secondaryButtonHref}
                                className="inline-flex items-center gap-2 rounded-full bg-white/5 ring-1 ring-white/10 hover:bg-white/10 px-6 py-3.5 text-sm font-medium text-white font-sans transition-all backdrop-blur-md">
                                {secondaryButtonText}
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                                    <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />
                                </svg>
                            </HeroLink>
                        </div>
                    </div>

                    {/* Cryptocurrency Cards Display */}
                    <div className="mx-auto mt-20 max-w-4xl">
                        <p className="animate-fade-slide-in-1 text-xs font-semibold uppercase tracking-widest text-zinc-300 text-center mb-6">
                            {partnersTitle}
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 animate-fade-slide-in-2">
                            {partners.map((partner, index) => (
                                <div key={index} className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md hover:border-blue-500/40 hover:bg-white/[0.07] transition-all group">
                                    {partner.logoUrl ? (
                                        <img src={partner.logoUrl} alt={partner.name} width={28} height={28} decoding="async" className="w-7 h-7 rounded-full object-contain filter drop-shadow-md group-hover:scale-110 transition-transform" />
                                    ) : (
                                        <div className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs" style={{ background: partner.color, color: '#000' }}>
                                            {partner.symbol[0]}
                                        </div>
                                    )}
                                    <div className="text-left">
                                        <div className="text-xs font-bold text-white group-hover:text-blue-300 transition-colors font-sans">{partner.name}</div>
                                        <div className="text-[10px] font-mono text-zinc-300">{partner.symbol}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ResponsiveHeroBanner;
