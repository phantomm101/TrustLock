import React from 'react';
import { Link } from 'react-router-dom';
import ResponsiveHeroBanner from '../components/ui/responsive-hero-banner';
import { Card } from '../components/shared/Card';
import { Badge } from '../components/shared/Badge';
import { StatCard } from '../components/shared/StatCard';
import { ShieldCheck, Check, Star, ChevronRight, Zap, ArrowRight, Home, Package, Briefcase } from 'lucide-react';

/* ─── Data ─────────────────────────────────────────────────────── */

const NAV_LINKS = [
  { label: 'Home',      href: '/',          isActive: true },
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'SafeRent',  href: '/create?type=saferent' },
  { label: 'Delivery',  href: '/create?type=delivery' },
  { label: 'Freelance', href: '/create?type=freelance' },
];

const PARTNERS = [
  { name: 'Ethereum', symbol: 'ETH', logoUrl: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png', href: '#', color: '#627EEA' },
  { name: 'Chainlink', symbol: 'LINK', logoUrl: 'https://assets.coingecko.com/coins/images/877/large/chainlink-new-logo.png', href: '#', color: '#375BD2' },
  { name: 'USD Coin', symbol: 'USDC', logoUrl: 'https://assets.coingecko.com/coins/images/6319/large/USD_Coin_icon.png', href: '#', color: '#2775CA' },
  { name: 'Tether', symbol: 'USDT', logoUrl: 'https://assets.coingecko.com/coins/images/325/large/Tether.png', href: '#', color: '#26A17B' },
  { name: 'Arbitrum', symbol: 'ARB', logoUrl: 'https://assets.coingecko.com/coins/images/16547/large/polygon_token_badge.png', href: '#', color: '#28A0F0' },
];

const STATS = [
  { label: 'Total Locked',  value: '$4.2M',  sub: 'In active escrows',       color: '#3b82f6' },
  { label: 'Agreements',    value: '1,840+', sub: 'Completed this month',     color: '#06b6d4' },
  { label: 'Resolution Rate', value: '98.7%', sub: 'Dispute outcomes',        color: '#8b5cf6' },
  { label: 'Avg. Release',  value: '< 2min', sub: 'After both sides confirm', color: '#f59e0b' },
];

const ESCROW_TYPES = [
  {
    icon: Home, title: 'SafeRent', tag: 'Rental',
    description: 'Security deposits for houses, vehicles, and equipment. Funds held on-chain, released automatically on move-out.',
    features: ['Auto-release on conditions', 'Dispute mediation', 'Proof-of-condition hashing'],
    color: '#3b82f6', bg: 'rgba(59,130,246,0.07)', border: 'rgba(59,130,246,0.2)',
    href: '/create?type=saferent',
  },
  {
    icon: Package, title: 'Verified Delivery', tag: 'E-Commerce',
    description: 'Purchase escrow with cryptographic QR confirmation. Buyer protection meets seller certainty on every order.',
    features: ['QR delivery verification', 'Partial release support', 'Fraud-proof flow'],
    color: '#06b6d4', bg: 'rgba(6,182,212,0.07)', border: 'rgba(6,182,212,0.2)',
    href: '/create?type=delivery',
  },
  {
    icon: Briefcase, title: 'Freelance Escrow', tag: 'Freelance',
    description: 'Milestone-based payments for developers and creators. Clients fund upfront; release happens on milestone approval.',
    features: ['Milestone payout stages', 'Work-in-progress tracking', 'On-chain arbitration'],
    color: '#8b5cf6', bg: 'rgba(139,92,246,0.07)', border: 'rgba(139,92,246,0.2)',
    href: '/create?type=freelance',
  },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Create Agreement', desc: 'Define terms, parties, and amount. A self-executing smart contract is compiled from your inputs.' },
  { step: '02', title: 'Fund Escrow', desc: 'Deposit ETH or USDT into the trustless contract vault — no bank, no intermediary.' },
  { step: '03', title: 'Fulfill Conditions', desc: 'Both parties complete obligations. Real-world actions are verified and anchored on-chain.' },
  { step: '04', title: 'Auto Release', desc: 'Smart contract executes the payout automatically when all conditions are met.' },
];

const TESTIMONIALS = [
  {
    name: 'Sarah K.', role: 'Landlord, Dubai', avatar: 'SK',
    quote: 'No more chasing tenants for deposits. The contract releases automatically and everything is verifiable on Etherscan.',
    stars: 5,
  },
  {
    name: 'Marco D.', role: 'Freelance Designer', avatar: 'MD',
    quote: "I've been burned by clients before. TrustLock milestones changed everything — I actually feel safe starting work now.",
    stars: 5,
  },
  {
    name: 'Jenny L.', role: 'Online Seller', avatar: 'JL',
    quote: 'My conversion rate went up 40% after Verified Delivery. Buyers trust me more knowing funds are protected.',
    stars: 5,
  },
];

/* ─── Section wrapper ───────────────────────────────────────────── */
const Section: React.FC<{ children: React.ReactNode; className?: string; id?: string }> = ({ children, className = '', id }) => (
  <section id={id} className={`py-20 px-6 max-w-6xl mx-auto ${className}`}>{children}</section>
);

const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Badge bg="rgba(59,130,246,0.08)" border="rgba(59,130,246,0.2)" color="#60a5fa"
    className="px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] mb-5">
    {children}
  </Badge>
);

/* ─── Component ─────────────────────────────────────────────────── */

export const Landing: React.FC = () => {
  return (
    <div style={{ background: '#09090b', minHeight: '100vh', overflowX: 'hidden' }}>

      {/* ─── HERO ─────────────────────────────────────────────────── */}
      <ResponsiveHeroBanner
        backgroundImageUrl="https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1920&q=70"
        navLinks={NAV_LINKS}
        ctaButtonText="Connect Wallet"
        ctaButtonHref="/connect"
        badgeLabel="Live"
        badgeText="Ethereum Mainnet · Sepolia Testnet Active"
        title="Trust the Code,"
        titleLine2="Not the Person."
        description="TrustLock is an Ethereum-powered escrow platform that protects real-world transactions using smart contracts. No middlemen, no banks, no blind trust required."
        primaryButtonText="Launch App"
        primaryButtonHref="/connect"
        secondaryButtonText="See How It Works"
        secondaryButtonHref="#how-it-works"
        partnersTitle="Supported Tokens & Smart Contract Ecosystem"
        partners={PARTNERS}
      />

      {/* ─── STATS ───────────────────────────────────────────────── */}
      <Section>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map(({ label, value, sub, color }) => (
            <StatCard
              key={label}
              label={label}
              value={value}
              sub={sub}
              color={color}
              valueClassName="text-3xl"
              shine
              padding="p-6"
            />
          ))}
        </div>
      </Section>

      {/* ─── ESCROW TYPES ────────────────────────────────────────── */}
      <Section>
        <div className="text-center mb-14">
          <SectionLabel>Escrow Types</SectionLabel>
          <h2 className="font-instrument-serif text-4xl sm:text-5xl text-white mb-4 leading-tight">
            One platform,<br />
            <span style={{ color: '#3b82f6' }}>every use case.</span>
          </h2>
          <p className="text-base max-w-xl mx-auto" style={{ color: 'rgba(255,255,255,0.6)', lineHeight: 1.7 }}>
            From rental deposits to freelance contracts — TrustLock covers real-world transactions with programmable money.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {ESCROW_TYPES.map(({ icon: Icon, title, tag, description, features, color, bg, border, href }) => (
            <Card key={title} shine padding="p-6" className="group cursor-pointer hover:-translate-y-1">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110"
                style={{ background: bg, border: `1px solid ${border}` }}>
                <Icon style={{ width: 22, height: 22, color }} />
              </div>
              <Badge bg={bg} border={border} color={color} className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest mb-3">
                {tag}
              </Badge>
              <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
              <p className="text-sm mb-5" style={{ color: 'rgba(255,255,255,0.6)', lineHeight: 1.7 }}>{description}</p>
              <ul className="space-y-2 mb-6">
                {features.map(f => (
                  <li key={f} className="flex items-center gap-2.5 text-xs font-medium" style={{ color: 'rgba(255,255,255,0.65)' }}>
                    <Check style={{ width: 13, height: 13, flexShrink: 0, color }} />
                    {f}
                  </li>
                ))}
              </ul>
              <Link to={href} className="inline-flex items-center gap-2 text-sm font-semibold transition-all duration-200 group-hover:gap-3"
                style={{ color, textDecoration: 'none' }}>
                Get started <ChevronRight style={{ width: 16, height: 16 }} />
              </Link>
            </Card>
          ))}
        </div>
      </Section>

      {/* ─── HOW IT WORKS ────────────────────────────────────────── */}
      <Section id="how-it-works">
        <div className="text-center mb-14">
          <SectionLabel>How It Works</SectionLabel>
          <h2 className="font-instrument-serif text-4xl sm:text-5xl text-white leading-tight">
            Four steps to<br />
            <span style={{ color: '#06b6d4' }}>trustless transactions.</span>
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {HOW_IT_WORKS.map(({ step, title, desc }) => (
            <Card key={step} padding="p-6">
              <div className="font-mono text-4xl font-black mb-4" style={{ color: 'rgba(255,255,255,0.12)' }}>{step}</div>
              <div className="w-8 h-0.5 rounded-full mb-4" style={{ background: 'linear-gradient(90deg, #3b82f6, #06b6d4)' }} />
              <h3 className="text-base font-bold text-white mb-2">{title}</h3>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.6)', lineHeight: 1.65 }}>{desc}</p>
            </Card>
          ))}
        </div>
      </Section>

      {/* ─── TESTIMONIALS ────────────────────────────────────────── */}
      <Section>
        <div className="text-center mb-14">
          <h2 className="font-instrument-serif text-4xl sm:text-5xl text-white">
            Trusted by <span style={{ color: '#8b5cf6' }}>real users.</span>
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {TESTIMONIALS.map(({ name, role, avatar, quote, stars }) => (
            <Card key={name} padding="p-6">
              <div className="flex gap-1 mb-4">
                {Array.from({ length: stars }).map((_, i) => (
                  <Star key={i} style={{ width: 14, height: 14, fill: '#f59e0b', color: '#f59e0b' }} />
                ))}
              </div>
              <p className="text-sm mb-5" style={{ color: 'rgba(255,255,255,0.72)', lineHeight: 1.7 }}>"{quote}"</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, #3b82f6, #06b6d4)', color: '#fff' }}>
                  {avatar}
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{name}</div>
                  <div className="text-xs" style={{ color: 'rgba(255,255,255,0.55)' }}>{role}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      {/* ─── CTA BANNER ──────────────────────────────────────────── */}
      <section className="px-6 pb-24">
        <div className="max-w-4xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl p-16 text-center"
            style={{
              background: 'linear-gradient(135deg, rgba(59,130,246,0.12) 0%, rgba(6,182,212,0.08) 50%, rgba(139,92,246,0.12) 100%)',
              border: '1px solid rgba(59,130,246,0.25)',
            }}>
            <div style={{
              position: 'absolute', inset: 0, pointerEvents: 'none',
              background: 'radial-gradient(ellipse 60% 50% at 15% 30%, rgba(59,130,246,0.15) 0%, transparent 65%), radial-gradient(ellipse 50% 40% at 85% 70%, rgba(139,92,246,0.12) 0%, transparent 65%)',
            }} />
            <div style={{ position: 'relative', zIndex: 1 }}>
              <h2 className="font-instrument-serif text-4xl sm:text-5xl text-white mb-4 leading-tight">
                Start in minutes.<br />
                <span style={{ color: '#3b82f6' }}>Ship with confidence.</span>
              </h2>
              <p className="text-base mb-8 max-w-md mx-auto" style={{ color: 'rgba(255,255,255,0.6)', lineHeight: 1.7 }}>
                Connect your wallet and create your first escrow agreement in under 60 seconds.
              </p>
              <Link to="/connect"
                className="inline-flex items-center gap-3 px-8 py-4 rounded-full text-sm font-bold transition-all hover:bg-blue-600/90 shadow-lg shadow-blue-500/25"
                style={{ background: '#3b82f6', color: '#fff', textDecoration: 'none' }}>
                <Zap style={{ width: 18, height: 18 }} />
                Launch App Now
                <ArrowRight style={{ width: 18, height: 18 }} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ──────────────────────────────────────────────── */}
      <footer className="px-6 py-10" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #06b6d4)' }}>
              <ShieldCheck style={{ width: 16, height: 16, color: '#fff' }} />
            </div>
            <span className="font-bold text-white text-[15px]">TrustLock</span>
          </div>
          <div className="font-mono text-[11px]" style={{ color: 'rgba(255,255,255,0.45)' }}>
            © 2024 TrustLock · ETH Global Hackathon · Ethereum Mainnet & Sepolia
          </div>
          <div className="flex gap-5">
            {['Docs', 'GitHub', 'Audit', 'Security'].map(link => (
              <a key={link} href="#" style={{ fontSize: '13px', color: 'rgba(255,255,255,0.55)', textDecoration: 'none' }}>{link}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};
