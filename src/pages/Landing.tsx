import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { Footer } from '../components/layout/Footer';
import { MarketingNav } from '../components/layout/MarketingNav';
import { Reveal } from '../components/shared/Reveal';
import { PRODUCTS } from '../config/products';
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  FileText,
  Shield,
  Truck,
  Briefcase,
  Scale,
  ArrowUpRight,
  Wallet,
  X,
  ChevronDown,
  Signal,
  Wifi,
  BatteryMedium,
  House,
  ScanLine,
  User,
} from 'lucide-react';

const PILLS = [
  { icon: Lock, title: 'Funds locked in code — never in a person\'s pocket' },
  { icon: FileText, title: 'Every step recorded on-chain, visible to both sides' },
  { icon: ShieldCheck, title: 'Disputes decided by evidence, not arguments' },
];

const STATS = [
  { value: '3', label: 'Product lines', sub: 'SafeRent · Delivery · Freelance' },
  { value: '1', label: 'Escrow contract', sub: 'One primitive, three products' },
  { value: '0', label: 'Custody taken', sub: 'TrustLock never holds funds' },
  { value: '100%', label: 'On-chain', sub: 'Every step publicly verifiable' },
];

const MARQUEE_WORDS = [
  'Non-custodial',
  'Sepolia testnet',
  'QR-verified handoffs',
  'Milestone releases',
  'On-chain evidence',
  'Automatic payouts',
];

const STEPS = [
  { title: 'Connect your wallet', desc: 'Connect with MetaMask on Sepolia. A signature request — no gas, no password.' },
  { title: 'Create an agreement', desc: 'Choose SafeRent, Verified Delivery, or Freelance Escrow and set the terms.' },
  { title: 'Do the work, meet the terms', desc: 'Confirm pickup, scan delivery QR codes, approve milestones — recorded on-chain.' },
  { title: 'Funds release automatically', desc: 'The contract pays out when conditions are met — or the dispute process starts.' },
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

/** Faint line chart drawn on the phone screen. */
const PhoneChart: React.FC = () => (
  <div className="tl-phone__chart" aria-hidden="true">
    <svg viewBox="0 0 292 190" preserveAspectRatio="none" fill="none">
      <defs>
        <linearGradient id="tl-chart-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5b7cff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#5b7cff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M0 150 C 30 140, 45 110, 70 112 S 110 150, 135 128 S 175 70, 200 84 S 250 40, 292 34 L 292 190 L 0 190 Z"
        fill="url(#tl-chart-fill)"
      />
      <path
        d="M0 150 C 30 140, 45 110, 70 112 S 110 150, 135 128 S 175 70, 200 84 S 250 40, 292 34"
        stroke="#8ea6ff"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  </div>
);

const PhoneMockup: React.FC = () => (
  <div className="landing-hero__phone" aria-hidden="true">
    <div className="tl-phone-wrap">
      <div className="tl-phone">
        {/* Metal frame side buttons */}
        <span className="tl-phone__btn tl-phone__btn--vol" />
        <span className="tl-phone__btn tl-phone__btn--power" />

        <div className="tl-phone__screen">
          <span className="tl-phone__cam" />

          <div className="tl-phone__status">
            <span>9:41</span>
            <span className="tl-phone__status-icons">
              <Signal size={12} />
              <Wifi size={12} />
              <BatteryMedium size={15} />
            </span>
          </div>

          <div className="tl-phone__apphead">
            <span className="tl-phone__apphead-logo">
              <Shield size={12} />
            </span>
            <span className="tl-phone__apphead-name">TrustLock</span>
            <span className="tl-phone__apphead-avatar">TL</span>
          </div>

          <div className="tl-phone__balance">
            <span className="tl-phone__balance-label">Portfolio</span>
            <span className="tl-phone__balance-value">
              1.65 <em>ETH</em>
            </span>
            <span className="tl-phone__balance-sub">≈ $2,472.00</span>
            <span className="tl-phone__balance-chip">+12.4%</span>
          </div>

          <div className="tl-phone__chart">
            <PhoneChart />
            <div className="tl-phone__chart-range">
              <span>1D</span>
              <span className="is-on">1W</span>
              <span>1M</span>
              <span>1Y</span>
            </div>
          </div>

          <div className="tl-phone__assets">
            <div className="tl-phone__asset">
              <span className="tl-phone__asset-icon tl-phone__asset-icon--rental">
                <Shield size={13} />
              </span>
              <span className="tl-phone__asset-meta">
                <span className="tl-phone__asset-name">SafeRent</span>
                <span className="tl-phone__asset-tag">Deposit in escrow</span>
              </span>
              <span className="tl-phone__asset-right">
                <span className="tl-phone__asset-amt">0.40 ETH</span>
                <span className="tl-phone__asset-pct tl-phone__asset-pct--up">+100%</span>
              </span>
            </div>

            <div className="tl-phone__asset">
              <span className="tl-phone__asset-icon tl-phone__asset-icon--delivery">
                <Truck size={13} />
              </span>
              <span className="tl-phone__asset-meta">
                <span className="tl-phone__asset-name">Verified Delivery</span>
                <span className="tl-phone__asset-tag">In transit</span>
              </span>
              <span className="tl-phone__asset-right">
                <span className="tl-phone__asset-amt">1.25 ETH</span>
                <span className="tl-phone__asset-pct">—</span>
              </span>
            </div>

            <div className="tl-phone__asset">
              <span className="tl-phone__asset-icon tl-phone__asset-icon--freelance">
                <Briefcase size={13} />
              </span>
              <span className="tl-phone__asset-meta">
                <span className="tl-phone__asset-name">Freelance Escrow</span>
                <span className="tl-phone__asset-tag">Milestone 2/3</span>
              </span>
              <span className="tl-phone__asset-right">
                <span className="tl-phone__asset-amt">0.75 ETH</span>
                <span className="tl-phone__asset-pct tl-phone__asset-pct--up">+50%</span>
              </span>
            </div>
          </div>

          <div className="tl-phone__nav">
            <span className="is-on">
              <House size={15} />
            </span>
            <span>
              <ScanLine size={15} />
            </span>
            <span>
              <User size={15} />
            </span>
          </div>

          <span className="tl-phone__home" />
        </div>

        {/* Glass reflection over the whole device */}
        <span className="tl-phone__glare" />
      </div>
    </div>
  </div>
);

/** Product picker — segmented slider that jumps to each product's create flow. */
const ProductSlider: React.FC = () => {
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [thumb, setThumb] = useState({ left: 0, width: 0 });

  // Slide the highlight onto the active button (measured — exact alignment).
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
    // Fonts swap in after first paint — re-measure once they settle so the
    // highlight matches the real button width, not the fallback-font one.
    let fontTimer: ReturnType<typeof setTimeout> | undefined = setTimeout(place, 800);
    document.fonts?.ready
      .then(() => {
        clearTimeout(fontTimer);
        place();
      })
      .catch(() => {});
    // The CTA section uses content-visibility, so offscreen buttons are laid
    // out with placeholder sizes — re-measure the moment the slider is visible.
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
      <MarketingNav variant="dark" />

      {/* Hero — pitch copy on the left, phone mockup on the right */}
      <section className="landing-hero--dark" aria-labelledby="hero-title">
        <div className="landing-hero__grid tl-container">
          <div className="landing-hero__text">
            <div className="landing-eyebrow">
              <span className="live-dot" aria-hidden="true" />
              <ShieldCheck size={14} /> Live on Sepolia testnet
            </div>
            <h1 id="hero-title">
              Create, escrow, <span className="accent">release, enjoy.</span>
            </h1>
            <p className="lead">
              TrustLock is a comprehensive escrow platform that lets users securely rent, buy, and pay for
              work — funds locked in Ethereum code that only releases when both sides keep their word.
            </p>
            <div className="landing-hero__ctas">
              <Link to="/connect" className="btn landing-cta-primary btn--lg">
                {cta} {ctaIcon}
              </Link>
              <a href="#how" className="landing-hero__arrow" aria-label="See how it works">
                <ArrowUpRight size={20} />
              </a>
            </div>
            <div className="landing-hero__trust">
              <span>
                <Lock size={13} /> Non-custodial
              </span>
              <span>
                <CheckCircle2 size={13} /> No passwords
              </span>
              <span>
                <FileText size={13} /> On-chain records
              </span>
            </div>
          </div>

          <div className="landing-hero__visual">
            {/* Ethereum diamond motif — clean, geometric, behind the phone */}
            <svg
              className="landing-hero__diamond"
              viewBox="0 0 200 200"
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <linearGradient id="tl-eth-diamond" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#8ea6ff" />
                  <stop offset="55%" stopColor="#7b5bff" />
                  <stop offset="100%" stopColor="#4c3fd6" />
                </linearGradient>
              </defs>
              <path d="M100 14 L186 100 L100 186 L14 100 Z" fill="url(#tl-eth-diamond)" opacity="0.14" />
              <path d="M100 14 L186 100 L100 186 L14 100 Z" stroke="url(#tl-eth-diamond)" strokeWidth="1.4" fill="none" />
              <line x1="14" y1="100" x2="186" y2="100" stroke="url(#tl-eth-diamond)" strokeWidth="1.4" />
              <path d="M100 52 L148 100 L100 148 L52 100 Z" stroke="rgba(255, 255, 255, 0.4)" strokeWidth="1" fill="none" opacity="0.55" />
            </svg>
            <span className="landing-hero__diamond-spark landing-hero__diamond-spark--a" aria-hidden="true" />
            <span className="landing-hero__diamond-spark landing-hero__diamond-spark--b" aria-hidden="true" />
            <PhoneMockup />
          </div>
        </div>
      </section>

      {/* Feature pills */}
      <section className="tl-container" aria-label="Key assurances">
        <Reveal className="landing-pills">
          {PILLS.map((p) => (
            <div className="landing-pill" key={p.title}>
              <p.icon size={17} />
              <span>{p.title}</span>
            </div>
          ))}
        </Reveal>
      </section>

      {/* At-a-glance stats */}
      <section className="tl-container" aria-label="TrustLock at a glance">
        <Reveal className="tl-stats">
          {STATS.map((s) => (
            <div className="tl-stat" key={s.label}>
              <div className="tl-stat__value">{s.value}</div>
              <div className="tl-stat__label">{s.label}</div>
              <div className="tl-stat__sub">{s.sub}</div>
            </div>
          ))}
        </Reveal>
      </section>

      {/* Trust marquee */}
      <div className="tl-marquee" aria-hidden="true">
        <div className="tl-marquee__track">
          {[...MARQUEE_WORDS, ...MARQUEE_WORDS].map((w, i) => (
            <span className="tl-marquee__word" key={`${w}-${i}`}>
              <span className="tl-marquee__dot" /> {w}
            </span>
          ))}
        </div>
      </div>

      {/* Products */}
      <section id="products" className="landing-section landing-section--muted" aria-labelledby="products-title">
        <div className="tl-container">
          <div className="landing-section__head landing-section__head--center">
            <Reveal>
              <div className="landing-eyebrow-line">01 · Products</div>
              <h2 id="products-title">One escrow engine, three ways to transact</h2>
              <p>SafeRent, Verified Delivery, and Freelance Escrow are variations of the same primitive: funds locked in a
                contract, released when the terms are met.</p>
            </Reveal>
          </div>
          <div className="landing-products">
            {PRODUCTS.map((p, i) => (
              <Reveal key={p.name} delay={i * 90} className="landing-product">
                <span className="landing-product__icon">
                  <p.icon size={20} />
                </span>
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
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="tl-container landing-section" aria-labelledby="how-title">
        <div className="landing-section__head landing-section__head--center">
          <Reveal>
            <div className="landing-eyebrow-line">02 · How it works</div>
            <h2 id="how-title">Four steps, all on-chain</h2>
            <p>From handshake to payout — every step recorded, nothing left to memory.</p>
          </Reveal>
        </div>
        <div className="landing-steps">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 90} className="landing-step">
              <span className="landing-step__num">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Trust vs code */}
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
            <Reveal className="tl-compare__col tl-compare__col--old">
              <div className="tl-compare__head">
                <span className="tl-compare__badge">
                  <X size={16} />
                </span>
                <h3>The old way</h3>
              </div>
              {COMPARE.map((row) => (
                <div className="tl-compare__row" key={row.label}>
                  <span className="tl-compare__label">{row.label}</span>
                  <span className="tl-compare__value">{row.oldWay}</span>
                </div>
              ))}
            </Reveal>
            <Reveal className="tl-compare__col tl-compare__col--tl" delay={110}>
              <div className="tl-compare__head">
                <span className="tl-compare__badge">
                  <CheckCircle2 size={16} />
                </span>
                <h3>The TrustLock way</h3>
              </div>
              {COMPARE.map((row) => (
                <div className="tl-compare__row" key={row.label}>
                  <span className="tl-compare__label">{row.label}</span>
                  <span className="tl-compare__value">{row.tlWay}</span>
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Arbitration */}
      <section id="arbitration" className="landing-section" aria-labelledby="arb-title">
        <div className="tl-container landing-arb">
          <Reveal>
            <span className="landing-arb__icon">
              <Scale size={22} />
            </span>
            <h2 id="arb-title">When things go wrong, the code still decides.</h2>
            <p>
              Disputes are part of real transactions. TrustLock's arbitration portal keeps funds locked, shows both sides
              the evidence — pickup and return photos, delivery scans, milestone history — and lets a designated arbiter
              split the locked funds. The split executes on-chain: no chasing, no court filings.
            </p>
          </Reveal>
          <div className="landing-arb__steps">
            {ARB_STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 80} className="arb-step">
                <span className="arb-step__num">{i + 1}</span>
                <div>
                  <div className="arb-step__title">{s.title}</div>
                  <div className="arb-step__desc">{s.desc}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why Ethereum */}
      <section id="why" className="landing-section landing-section--muted" aria-labelledby="why-title">
        <div className="tl-container">
          <div className="landing-section__head landing-section__head--center">
            <Reveal>
              <div className="landing-eyebrow-line">05 · Why Ethereum</div>
              <h2 id="why-title">Escrow is only as safe as its agent</h2>
              <p>If the escrow agent can be bribed or hacked, the money isn't safe. Code can't be either.</p>
            </Reveal>
          </div>
          <div className="landing-why">
            {WHY_ETH.map((w, i) => (
              <Reveal key={w.title} delay={i * 90} className="landing-why__item">
                <span className="landing-why__icon">
                  <w.icon size={18} />
                </span>
                <h3>{w.title}</h3>
                <p>{w.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <FaqSection />

      {/* CTA */}
      <section className="tl-container landing-section" style={{ paddingTop: 0 }} aria-labelledby="cta-title">
        <Reveal className="landing-cta">
          <h2 id="cta-title">Ready to transact without blind trust?</h2>
          <p>Connect your wallet and lock your first deal on Sepolia — in under a minute.</p>
          <Link to="/connect" className="btn landing-cta-primary btn--lg">
            {cta} {ctaIcon}
          </Link>
          <ProductSlider />
        </Reveal>
      </section>

      <Footer variant="dark" />
    </main>
  );
};
