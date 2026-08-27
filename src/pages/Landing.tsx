import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { useWeb3 } from '../context/Web3Context';
import { Footer } from '../components/layout/Footer';
import { ScrollToTop } from '../components/shared/ScrollToTop';
import { Reveal } from '../components/shared/Reveal';
import { EscrowFlow } from '../components/shared/EscrowFlow';
import ResponsiveHeroBanner from '../components/shared/ResponsiveHeroBanner';
import { PRODUCTS } from '../config/products';
import {
  SplitText,
  TiltCard,
  StaggerContainer,
  StaggerItem,
  MagneticButton,
  FloatingOrb,
  BlurText,
} from '../components/animations';
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  FileText,
  Shield,
  Scale,
  ArrowUpRight,
  Wallet,
  X,
  ChevronDown,
  Globe,
  Heart,
  Users,
  Zap,
} from 'lucide-react';

const MARQUEE_WORDS = [
  'Non-custodial',
  'Sepolia testnet',
  'QR-verified handoffs',
  'Milestone releases',
  'On-chain evidence',
  'Automatic payouts',
];

const HOW_STEPS = [
  { num: '01', title: 'Connect your wallet', desc: 'Sign in with MetaMask on Sepolia. A free signature request — no gas, no password, no account to create.', accent: '#b08aff' },
  { num: '02', title: 'Create an agreement', desc: 'Choose SafeRent, Verified Delivery, or Freelance Escrow. Set the terms, lock the funds.', accent: '#f0a94e' },
  { num: '03', title: 'Do the work', desc: 'Confirm pickup, scan delivery QR codes, approve milestones — every action recorded on-chain.', accent: '#34d399' },
  { num: '04', title: 'Funds release automatically', desc: 'The contract pays out when conditions are met. No middleman, no delays, no trust required.', accent: '#60a5fa' },
];

const COMPARE = [
  { label: 'Where the money sits', oldWay: 'Someone\'s bank account', tlWay: 'A smart contract, sealed in code' },
  { label: 'When it releases', oldWay: 'When they get around to it', tlWay: 'The moment conditions are met' },
  { label: 'If things go wrong', oldWay: 'Lawyers, court dates, months', tlWay: 'On-chain evidence, arbiter split' },
  { label: 'The proof', oldWay: 'A promise', tlWay: 'A public ledger both sides can see' },
];

const ARB_STEPS = [
  { title: 'Dispute is flagged on-chain', desc: 'Either party raises it — funds stay locked and both sides see the evidence.' },
  { title: 'Evidence is compared', desc: 'Pickup and return photos, delivery scans, and milestone history are reviewed.' },
  { title: 'Arbiter sets the split', desc: 'The designated arbiter decides how the locked funds are distributed.' },
  { title: 'Resolution executes on-chain', desc: 'The split is executed by the contract itself — transparent and final.' },
];

const WHY_ETH = [
  { icon: FileText, title: 'Transparent', desc: 'Every agreement, payment, and release is public on Sepolia. Both sides see the same truth.' },
  { icon: CodeIcon, title: 'Programmable', desc: 'Release conditions are code, not promises — the escrow logic runs identically every time.' },
  { icon: Shield, title: 'Non-custodial', desc: 'TrustLock never holds your funds. Money sits in the escrow contract until conditions are met.' },
];

const TRUST_METRICS = [
  { icon: Zap, value: '3', label: 'Product lines', sub: 'SafeRent · Delivery · Freelance' },
  { icon: Lock, value: '1', label: 'Escrow contract', sub: 'One primitive, three products' },
  { icon: CheckCircle2, value: '0', label: 'Custody taken', sub: 'TrustLock never holds funds' },
  { icon: ShieldCheck, value: '100%', label: 'On-chain', sub: 'Every step publicly verifiable' },
];

const INTEGRATIONS = [
  {
    name: 'MetaMask',
    role: 'Wallet',
    desc: 'Sign transactions and manage your wallet directly from TrustLock. No extra apps needed.',
    accent: '#f6851b',
  },
  {
    name: 'Ethereum',
    role: 'Network',
    desc: 'All escrow contracts run on Ethereum Sepolia — a production-grade testnet with real contract behavior.',
    accent: '#627eea',
  },
  {
    name: 'Alchemy',
    role: 'Infrastructure',
    desc: 'Reliable node access ensures fast transaction confirmations and real-time blockchain data.',
    accent: '#7b61ff',
  },
  {
    name: 'IPFS',
    role: 'Storage',
    desc: 'Delivery photos, pickup evidence, and milestone files stored on decentralized, tamper-proof infrastructure.',
    accent: '#65c3c8',
  },
  {
    name: 'ENS',
    role: 'Identity',
    desc: 'Resolve human-readable names for wallet addresses — making counterparties easy to find and verify.',
    accent: '#5298ff',
  },
  {
    name: 'The Graph',
    role: 'Indexing',
    desc: 'Query on-chain agreement data fast — power dashboards, history views, and analytics without running your own node.',
    accent: '#3ddc84',
  },
];

const MISSION_PILLARS = [
  { icon: Globe, title: 'Global access', desc: 'Anyone with a wallet can create an escrow agreement — no bank account, no ID verification, no geographic restrictions.' },
  { icon: Heart, title: 'Built for trust', desc: "We started TrustLock because we saw people getting burned by broken promises. Code doesn't forget, doesn't lie, and doesn't take sides." },
  { icon: Users, title: 'Community-driven', desc: 'The protocol is open. The contracts are public. The future of escrow is shaped by the people who use it, not by a company behind a curtain.' },
];

const FAQS = [
  {
    q: 'Is my money safe?',
    a: 'Your funds are never held by TrustLock or by the other person — they sit in an escrow smart contract that only releases when the agreed conditions are met on-chain. No password, no custodian, no "trust me".',
  },
  {
    q: 'What happens if the other side doesn\'t keep their word?',
    a: 'Either party can flag a dispute. Funds stay locked, both sides see the same evidence — pickup photos, delivery scans, milestone history — and a designated arbiter splits the funds on-chain. No court filings.',
  },
  {
    q: 'How much does it cost?',
    a: 'Creating an agreement costs only the Ethereum gas for the transaction on Sepolia, plus whatever amount you lock into escrow. Signing in and viewing agreements are free.',
  },
  {
    q: 'Which network does TrustLock run on?',
    a: 'Currently Sepolia testnet — a real Ethereum contract with test funds, so it\'s safe to explore end to end before anything moves to a production chain.',
  },
  {
    q: 'Do I need a password or an account?',
    a: 'No. Your wallet address is your identity. You sign a free verification message to prove you own it — a signature request that moves no funds and spends no gas.',
  },
  {
    q: 'Can I use it for anything besides the three products?',
    a: 'SafeRent, Verified Delivery, and Freelance Escrow are ready to use today. Because the engine is one shared contract, new conditional-payment templates can be added on top.',
  },
];

function CodeIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}

/** Integration card — animated with framer-motion. */
const IntegrationCard: React.FC<{
  integration: { name: string; role: string; desc: string; accent: string };
  index: number;
}> = ({ integration, index }) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });

  return (
    <motion.div
      ref={ref}
      className="landing-integration-card"
      initial={{ opacity: 0, y: 30, scale: 0.97 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{
        duration: 0.5,
        delay: index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -4, scale: 1.02 }}
    >
      <div className="landing-integration-card__accent" style={{ background: integration.accent }} />
      <div className="landing-integration-card__role" style={{ color: integration.accent }}>{integration.role}</div>
      <h3 className="landing-integration-card__name">{integration.name}</h3>
      <p className="landing-integration-card__desc">{integration.desc}</p>
    </motion.div>
  );
};

/** Product picker — segmented slider that jumps to each product's create flow. */
const ProductSlider: React.FC = () => {
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [thumb, setThumb] = useState({ left: 0, width: 0 });

  useEffect(() => {
    const track = trackRef.current;
    const btn = btnRefs.current[active];
    if (!track || !btn) return;
    const place = () => {
      const b = btnRefs.current[active];
      if (b) setThumb({ left: b.offsetLeft, width: b.offsetWidth });
    };
    place();
    window.addEventListener('resize', place);
    let fontTimer: ReturnType<typeof setTimeout> | undefined = setTimeout(place, 800);
    document.fonts?.ready
      .then(() => {
        clearTimeout(fontTimer);
        place();
      })
      .catch(() => {});
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) place();
      },
      { threshold: 0.01 }
    );
    io.observe(track);
    return () => {
      window.removeEventListener('resize', place);
      clearTimeout(fontTimer);
      io.disconnect();
    };
  }, [active]);

  return (
    <div className="landing-cta__slider" ref={trackRef} role="group" aria-label="Pick a product to start">
      <span
        className="landing-cta__slider-thumb"
        aria-hidden="true"
        style={{ transform: `translateX(${thumb.left}px)`, width: thumb.width }}
      />
      {PRODUCTS.map((p, i) => (
        <Link
          key={p.name}
          ref={(el) => {
            btnRefs.current[i] = el;
          }}
          to={p.createTo}
          state={{ from: 'landing' }}
          aria-label={p.name}
          className={`landing-cta__slider-btn${active === i ? ' is-active' : ''}`}
          onMouseEnter={() => setActive(i)}
          onFocus={() => setActive(i)}
          onClick={() => setActive(i)}
        >
          <p.icon size={15} />
          <span className="landing-cta__slider-long">{p.name}</span>
          <span className="landing-cta__slider-short">{p.short}</span>
        </Link>
      ))}
    </div>
  );
};

/** FAQ accordion — chevron rotates, answer height animates via grid rows. */
const FaqSection: React.FC = () => {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="tl-container landing-section" aria-labelledby="faq-title">
      <div className="landing-section__head landing-section__head--center">
        <Reveal>
          <div className="landing-eyebrow-line">06 · FAQ</div>
          <h2 id="faq-title">Questions, answered</h2>
          <p>The short version: code holds the money, conditions release it, evidence settles disputes.</p>
        </Reveal>
      </div>
      <Reveal className="tl-faq">
        {FAQS.map((f, i) => {
          const isOpen = open === i;
          return (
            <div className={`tl-faq__item ${isOpen ? 'tl-faq__item--open' : ''}`} key={f.q}>
              <button
                type="button"
                className="tl-faq__q"
                id={`faq-q-${i}`}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                <span>{f.q}</span>
                <ChevronDown size={16} className="tl-faq__chev" />
              </button>
              <div className="tl-faq__answer" id={`faq-panel-${i}`} role="region" aria-labelledby={`faq-q-${i}`}>
                <div className="tl-faq__answer-inner">
                  <p className="tl-faq__a">{f.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </Reveal>
    </section>
  );
};

export const Landing: React.FC = () => {
  const { authStatus } = useWeb3();
  const signedIn = authStatus === 'verified';
  const cta = signedIn ? 'Launch TrustLock' : 'Connect wallet';
  const ctaIcon = signedIn ? <ArrowUpRight size={17} /> : <Wallet size={17} />;

  return (
    <main className="landing-dark">
      <ScrollToTop />

      {/* ─── Hero ─── */}
      <ResponsiveHeroBanner
        backgroundImageUrl="https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&q=75&auto=format&fit=crop"
        badgeLabel="New"
        badgeText="Live on Sepolia — Non-custodial escrow"
        title="Create, escrow,"
        titleLine2="release, enjoy."
        description="Lock funds in Ethereum code that only releases when both sides keep their word. Rent, deliver, or freelance — trust handled by contract, not by people."
        primaryButtonText={cta}
        primaryButtonHref="/connect"
        secondaryButtonText="How it works"
        secondaryButtonHref="#how"
        secondaryButtonIcon="chevron"
        secondaryButtonCircular={true}
        ctaButtonText="Launch App"
        ctaButtonHref="/connect"
        navLinks={[
          { label: 'Home', href: '/', isActive: true },
          { label: 'How it works', href: '#how' },
          { label: 'Products', href: '#products' },
          { label: 'Why Ethereum', href: '#why' },
          { label: 'FAQ', href: '#faq' },
        ]}
        partnersTitle="Powered by Ethereum smart contracts"
        partners={[]}
      />

      {/* ─── Escrow Flow ─── */}
      <section id="escrow" className="tl-container landing-section" aria-label="How escrow works" style={{ position: 'relative', overflow: 'hidden' }}>
        <FloatingOrb size={500} color="rgba(91, 26, 225, 0.08)" left="15%" top="30%" blur={80} duration={24} zIndex={0} />
        <FloatingOrb size={350} color="rgba(155, 106, 255, 0.06)" left="80%" top="70%" blur={60} duration={20} zIndex={0} />
        <div className="landing-section__head landing-section__head--center" style={{ position: 'relative', zIndex: 1 }}>
          <Reveal>
            <div className="landing-eyebrow-line">Escrow flow</div>
            <h2>From handshake to payout — every step on-chain</h2>
            <p>Funds move through a transparent pipeline. No middleman, no guesswork.</p>
          </Reveal>
        </div>
        <Reveal style={{ position: 'relative', zIndex: 1 }}>
          <EscrowFlow />
        </Reveal>
      </section>

      {/* ─── Trust marquee ─── */}
      <div className="tl-marquee" aria-hidden="true">
        <div className="tl-marquee__track">
          {[...MARQUEE_WORDS, ...MARQUEE_WORDS].map((w, i) => (
            <span className="tl-marquee__word" key={`${w}-${i}`}>
              <span className="tl-marquee__dot" /> {w}
            </span>
          ))}
        </div>
      </div>

      {/* ═══════════════ TRUST BY THE NUMBERS ═══════════════ */}
      <section className="tl-container landing-section" aria-labelledby="trust-numbers-title">
        <div className="landing-section__head landing-section__head--center" style={{ position: 'relative', zIndex: 1 }}>
          <Reveal>
            <div className="landing-eyebrow-line">Trust by the numbers</div>
            <h2 id="trust-numbers-title">The math speaks louder than promises</h2>
            <p>Every metric is verifiable on-chain. No cherry-picked stats, no rounding errors.</p>
          </Reveal>
        </div>
        <StaggerContainer className="landing-trust-grid" direction="up" stagger={0.12}>
          {TRUST_METRICS.map((m) => (
            <StaggerItem key={m.label}>
              <div className="landing-trust-card">
                <span className="landing-trust-card__icon"><m.icon size={20} /></span>
                <div className="landing-trust-card__value">{m.value}</div>
                <div className="landing-trust-card__label">{m.label}</div>
                <div className="landing-trust-card__sub">{m.sub}</div>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* ═══════════════ HOW IT STARTED ═══════════════ */}
      <section id="mission" className="tl-container landing-section" aria-labelledby="mission-title">
        <div className="landing-section__head landing-section__head--center" style={{ position: 'relative', zIndex: 1 }}>
          <Reveal>
            <div className="landing-eyebrow-line">Our mission</div>
            <h2 id="mission-title">Why we built TrustLock</h2>
            <p>We believe trust shouldn't require permission. Here's what drives us.</p>
          </Reveal>
        </div>
        <StaggerContainer className="landing-mission-grid" direction="up" stagger={0.14}>
          {MISSION_PILLARS.map((m) => (
            <StaggerItem key={m.title}>
              <div className="landing-mission-card">
                <span className="landing-mission-card__icon"><m.icon size={22} /></span>
                <h3>{m.title}</h3>
                <p>{m.desc}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* ═══════════════ PRODUCTS ═══════════════ */}
      <section id="products" className="landing-section landing-section--muted" aria-labelledby="products-title">
        <div className="tl-container" style={{ position: 'relative', overflow: 'hidden' }}>
          <FloatingOrb size={400} color="rgba(91, 26, 225, 0.07)" left="85%" top="20%" blur={70} duration={22} zIndex={0} />
          <div className="landing-section__head landing-section__head--center" style={{ position: 'relative', zIndex: 1 }}>
            <Reveal>
              <div className="landing-eyebrow-line">01 · Products</div>
              <SplitText text="One escrow engine, three ways to transact" as="h2" id="products-title" delay={0.1} wordDelay={0.06} />
              <p style={{ marginTop: 12 }}>SafeRent, Verified Delivery, and Freelance Escrow are variations of the same primitive: funds locked in a contract, released when the terms are met.</p>
            </Reveal>
          </div>
          <StaggerContainer className="landing-products" direction="up" stagger={0.14}>
            {PRODUCTS.map((p) => (
              <StaggerItem key={p.name}>
                <TiltCard tiltMax={4} className="landing-product">
                  <span className="landing-product__icon"><p.icon size={20} /></span>
                  <span className="landing-product__use">{p.use}</span>
                  <h3>{p.name}</h3>
                  <p>{p.desc}</p>
                  <div className="landing-product__flow">
                    {p.flow.map((f, j) => (
                      <React.Fragment key={f}>
                        {j > 0 && <span aria-hidden="true" style={{ color: 'var(--landing-text-muted)' }}>→</span>}
                        <span className="landing-chip">{f}</span>
                      </React.Fragment>
                    ))}
                  </div>
                  <Link to={p.createTo} state={{ from: 'landing' }} className="landing-product__link">
                    Start a deal <ArrowUpRight size={14} />
                  </Link>
                </TiltCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ═══════════════ HOW IT WORKS ═══════════════ */}
      <section id="how" className="tl-container landing-section" aria-labelledby="how-title" style={{ position: 'relative', overflow: 'hidden' }}>
        <FloatingOrb size={300} color="rgba(52, 211, 153, 0.06)" left="10%" top="50%" blur={60} duration={18} zIndex={0} />
        <div className="landing-section__head landing-section__head--center" style={{ position: 'relative', zIndex: 1 }}>
          <Reveal>
            <div className="landing-eyebrow-line">02 · How it works</div>
            <SplitText text="Simple. Secure. On-chain." as="h2" id="how-title" delay={0.1} wordDelay={0.08} />
            <p style={{ marginTop: 12 }}>From handshake to payout — every step recorded, nothing left to memory.</p>
          </Reveal>
        </div>
        <div className="how-steps" style={{ position: 'relative', zIndex: 1 }}>
          <div className="how-steps__line" aria-hidden="true" />
          <StaggerContainer direction="left" stagger={0.18} delay={0.15}>
            {HOW_STEPS.map((s, i) => (
              <StaggerItem key={s.title} direction="left">
                <div className="how-step" style={{ '--step-accent': s.accent } as React.CSSProperties}>
                  <div className="how-step__num-wrap">
                    <div className="how-step__num">{s.num}</div>
                    {i < HOW_STEPS.length - 1 && <div className="how-step__line" aria-hidden="true" />}
                  </div>
                  <div className="how-step__content">
                    <h3>{s.title}</h3>
                    <p>{s.desc}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ─── Trust vs code ─── */}
      <section id="compare" className="landing-section landing-section--muted" aria-labelledby="compare-title">
        <div className="tl-container">
          <div className="landing-section__head landing-section__head--center">
            <Reveal>
              <div className="landing-eyebrow-line">03 · Trust vs code</div>
              <h2 id="compare-title">Escrow, minus the escrow agent</h2>
              <p>Traditional escrow works — until the person holding the money doesn't. Code can't be late, bribed, or "too busy".</p>
            </Reveal>
          </div>
          <div className="tl-compare">
            <Reveal className="tl-compare__col tl-compare__col--old" variant="fadeLeft">
              <div className="tl-compare__head">
                <span className="tl-compare__badge">
                  <X size={16} />
                </span>
                <h3>The old way</h3>
              </div>
              <StaggerContainer direction="up" stagger={0.08} delay={0.2}>
                {COMPARE.map((row) => (
                  <StaggerItem key={row.label} direction="up">
                    <div className="tl-compare__row">
                      <span className="tl-compare__label">{row.label}</span>
                      <span className="tl-compare__value">{row.oldWay}</span>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </Reveal>
            <Reveal className="tl-compare__col tl-compare__col--tl" variant="fadeLeft" delay={150}>
              <div className="tl-compare__head">
                <span className="tl-compare__badge">
                  <CheckCircle2 size={16} />
                </span>
                <h3>The TrustLock way</h3>
              </div>
              <StaggerContainer direction="up" stagger={0.08} delay={0.3}>
                {COMPARE.map((row) => (
                  <StaggerItem key={row.label} direction="up">
                    <div className="tl-compare__row">
                      <span className="tl-compare__label">{row.label}</span>
                      <span className="tl-compare__value">{row.tlWay}</span>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ─── Arbitration ─── */}
      <section id="arbitration" className="landing-section" aria-labelledby="arb-title" style={{ position: 'relative', overflow: 'hidden' }}>
        <FloatingOrb size={350} color="rgba(240, 68, 56, 0.05)" left="90%" top="40%" blur={60} duration={20} zIndex={0} />
        <div className="tl-container landing-arb" style={{ position: 'relative', zIndex: 1 }}>
          <Reveal>
            <span className="landing-arb__icon">
              <Scale size={22} />
            </span>
            <h2 id="arb-title">When things go wrong, there's a process.</h2>
            <p>
              Disputes are part of real transactions. TrustLock's arbitration portal keeps funds locked, shows both sides
              the evidence — pickup and return photos, delivery scans, milestone history — and lets a designated arbiter
              split the locked funds. The split executes on-chain: no chasing, no court filings.
            </p>
          </Reveal>
          <StaggerContainer className="landing-arb__steps" direction="down" stagger={0.15} delay={0.2}>
            {ARB_STEPS.map((s, i) => (
              <StaggerItem key={s.title} direction="down">
                <div className="arb-step">
                  <span className="arb-step__num">{i + 1}</span>
                  <div>
                    <div className="arb-step__title">{s.title}</div>
                    <div className="arb-step__desc">{s.desc}</div>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ═══════════════ WHY ETHEREUM ═══════════════ */}
      <section id="why" className="landing-section landing-section--muted" aria-labelledby="why-title">
        <div className="tl-container" style={{ position: 'relative', overflow: 'hidden' }}>
          <FloatingOrb size={450} color="rgba(91, 26, 225, 0.07)" left="50%" top="60%" blur={70} duration={22} zIndex={0} />
          <div className="landing-section__head landing-section__head--center" style={{ position: 'relative', zIndex: 1 }}>
            <Reveal>
              <div className="landing-eyebrow-line">05 · Why Ethereum</div>
              <SplitText text="Powered by Ethereum. Secured by code." as="h2" id="why-title" delay={0.1} wordDelay={0.06} />
              <p style={{ marginTop: 12 }}>If the escrow agent can be bribed or hacked, the money isn't safe. Code can't be either.</p>
            </Reveal>
          </div>
          <div className="landing-why-flow">
            {WHY_ETH.map((w, i) => (
              <React.Fragment key={w.title}>
                <Reveal delay={i * 120} className="landing-why-flow__card">
                  <TiltCard tiltMax={3} className="landing-why__item">
                    <div className="landing-why__icon-wrap">
                      <span className="landing-why__icon"><w.icon size={20} /></span>
                    </div>
                    <h3>{w.title}</h3>
                    <p>{w.desc}</p>
                  </TiltCard>
                </Reveal>
                {i < WHY_ETH.length - 1 && (
                  <div className="landing-why-flow__arrow" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ INTEGRATIONS ═══════════════ */}
      <section className="landing-section landing-section--muted" aria-labelledby="integrations-title">
        <div className="tl-container">
          <div className="landing-section__head landing-section__head--center">
            <Reveal>
              <div className="landing-eyebrow-line">Integrations</div>
              <h2 id="integrations-title">Built on Ethereum. Powered by the ecosystem.</h2>
              <p>TrustLock plugs into the tools you already trust — no new apps, no vendor lock-in.</p>
            </Reveal>
          </div>
          <div className="landing-integrations-grid">
            {INTEGRATIONS.map((intg, i) => (
              <IntegrationCard key={intg.name} integration={intg} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <FaqSection />

      {/* ═══════════════ CTA ═══════════════ */}
      <section className="tl-container landing-section" style={{ paddingTop: 0, position: 'relative', overflow: 'hidden' }} aria-labelledby="cta-title">
        <FloatingOrb size={600} color="rgba(91, 26, 225, 0.1)" left="50%" top="50%" blur={90} duration={26} zIndex={0} />
        <Reveal className="landing-cta" style={{ position: 'relative', zIndex: 1 }}>
          <div className="landing-cta__glow" aria-hidden="true" />
          <BlurText text="Ready to transact with confidence?" as="h2" id="cta-title" delay={0.1} charDelay={0.02} />
          <p style={{ marginTop: 16, marginBottom: 28 }}>Connect your wallet and lock your first deal on Sepolia — in under a minute.</p>
          <MagneticButton as="a" href="/connect" className="btn landing-cta-primary btn--lg">
            <span style={{ display: 'contents', color: 'inherit' }}>{cta} {ctaIcon}</span>
          </MagneticButton>
          <ProductSlider />
        </Reveal>
      </section>

      <Footer variant="dark" />
    </main>
  );
};