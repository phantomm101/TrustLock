import React from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  ArrowRight,
  Zap,
  Lock,
  Globe,
  ChevronRight,
  Home,
  Package,
  Briefcase,
  Star,
  Check,
  ExternalLink,
} from "lucide-react";

const STATS = [
  {
    label: "Total Locked",
    value: "$4.2M",
    sub: "In escrow contracts",
    color: "#10b981",
  },
  {
    label: "Agreements",
    value: "1,840+",
    sub: "Completed this month",
    color: "#06b6d4",
  },
  {
    label: "Disputes Won",
    value: "98.7%",
    sub: "Resolution rate",
    color: "#8b5cf6",
  },
  {
    label: "Avg. Release",
    value: "< 2min",
    sub: "After confirmation",
    color: "#f59e0b",
  },
];

const ESCROW_TYPES = [
  {
    icon: Home,
    title: "SafeRent",
    tag: "Rental",
    description:
      "Security deposits and rental agreements protected on-chain. Both parties sign, funds release automatically on move-out.",
    features: [
      "Auto-release on conditions",
      "Dispute mediation",
      "Document hash anchoring",
    ],
    color: "#10b981",
    bg: "rgba(16,185,129,0.08)",
    border: "rgba(16,185,129,0.2)",
    delay: "0ms",
  },
  {
    icon: Package,
    title: "Verified Delivery",
    tag: "E-Commerce",
    description:
      "Hold purchase funds in escrow until delivery is confirmed. Buyer protection meets seller certainty.",
    features: [
      "Delivery verification",
      "Photo proof system",
      "Partial release support",
    ],
    color: "#06b6d4",
    bg: "rgba(6,182,212,0.08)",
    border: "rgba(6,182,212,0.2)",
    delay: "100ms",
  },
  {
    icon: Briefcase,
    title: "Freelance Escrow",
    tag: "Freelance",
    description:
      "Milestone-based payments for contractors. Clients fund upfront; payment releases on milestone approval.",
    features: [
      "Milestone stages",
      "Work-in-progress view",
      "Arbitration protocol",
    ],
    color: "#8b5cf6",
    bg: "rgba(139,92,246,0.08)",
    border: "rgba(139,92,246,0.2)",
    delay: "200ms",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Create Agreement",
    desc: "Define terms, parties, and deposit amount in plain language. Smart contract compiles your terms.",
  },
  {
    step: "02",
    title: "Fund Escrow",
    desc: "Buyer/client deposits ETH or USDT into the trustless contract. Funds leave your wallet, not the network.",
  },
  {
    step: "03",
    title: "Fulfill Conditions",
    desc: "Both parties complete their obligations. Real-world actions are verified and anchored on-chain.",
  },
  {
    step: "04",
    title: "Automatic Release",
    desc: "When conditions are met, the contract executes automatically — no middlemen, no delays.",
  },
];

const TESTIMONIALS = [
  {
    name: "Sarah K.",
    role: "Landlord, Dubai",
    avatar: "SK",
    quote:
      "No more chasing tenants for deposits. The contract releases automatically and the whole thing is verifiable on Etherscan.",
    stars: 5,
  },
  {
    name: "Marco D.",
    role: "Freelance Designer",
    avatar: "MD",
    quote:
      "I've gotten burned by clients before. TrustLock milestones changed everything — I actually feel safe starting work now.",
    stars: 5,
  },
  {
    name: "Jenny L.",
    role: "Online Seller",
    avatar: "JL",
    quote:
      "Buyers trust me more knowing funds are in escrow. My conversion rate went up 40% after I started using Verified Delivery.",
    stars: 5,
  },
];

const TRUST_BADGES = [
  { icon: ShieldCheck, label: "Audited Smart Contracts" },
  { icon: Lock, label: "Non-Custodial" },
  { icon: Globe, label: "Open Source" },
  { icon: Zap, label: "Gas Optimized" },
];

const FloatingOrb: React.FC<{
  color: string;
  size: number;
  top: string;
  left: string;
  opacity?: number;
  animDelay?: string;
}> = ({ color, size, top, left, opacity = 0.15, animDelay = "0s" }) => (
  <div
    className="orb"
    style={{
      width: size,
      height: size,
      top,
      left,
      background: color,
      opacity,
      animationDelay: animDelay,
    }}
  />
);

export const Landing: React.FC = () => {
  return (
    <div
      className="min-h-screen overflow-x-hidden"
      style={{ background: "#060810" }}
    >
      {/* ─── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-5 pt-32 pb-24 text-center overflow-hidden">
        {/* Background orbs */}
        <FloatingOrb
          color="#10b981"
          size={600}
          top="-10%"
          left="-15%"
          opacity={0.08}
        />
        <FloatingOrb
          color="#8b5cf6"
          size={500}
          top="20%"
          left="70%"
          opacity={0.07}
          animDelay="3s"
        />
        <FloatingOrb
          color="#06b6d4"
          size={400}
          top="60%"
          left="30%"
          opacity={0.06}
          animDelay="5s"
        />

        {/* Grid overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)`,
            backgroundSize: "60px 60px",
            maskImage:
              "radial-gradient(ellipse at center, black 20%, transparent 80%)",
          }}
        />

        {/* Badge */}
        <div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-widest mb-8 relative"
          style={{
            background: "rgba(16,185,129,0.08)",
            border: "1px solid rgba(16,185,129,0.2)",
            color: "#10b981",
          }}
        >
          <i className="ri-flashlight-line text-sm" />
          Powered by Ethereum
          <i className="ri-flashlight-line text-sm" />
        </div>

        {/* Headline */}
        <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-[84px] font-black tracking-tighter mb-6 max-w-5xl leading-[0.95]">
          <span className="text-white">Trust the code,</span>
          <br />
          <span
            style={{
              background: "linear-gradient(135deg, #34d399 0%, #2dd4bf 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            not the person.
          </span>
        </h1>

        {/* Subheadline */}
        <p
          className="text-lg sm:text-xl max-w-2xl mb-12 leading-relaxed"
          style={{ color: "rgba(255,255,255,0.45)" }}
        >
          TrustLock is an Ethereum-powered escrow platform that protects
          real-world transactions using smart contracts. No middlemen, no banks,
          no trust required.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-20">
          <Link
            to="/connect"
            className="group flex items-center gap-3 px-8 py-4 rounded-2xl text-base font-bold transition-all duration-300 active:scale-95"
            style={{
              background: "linear-gradient(135deg, #34d399, #047857)",
              color: "#052e16",
              boxShadow:
                "0 0 24px rgba(52,211,153,0.2), 0 8px 24px rgba(0,0,0,0.3)",
            }}
          >
            <i className="ri-rocket-line text-xl" />
            Launch App
            <i className="ri-arrow-right-line text-xl group-hover:translate-x-1 transition-transform duration-200" />
          </Link>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold transition-all duration-200"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.7)",
            }}
          >
            <ExternalLink className="w-5 h-5" />
            View on GitHub
          </a>
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6">
          {TRUST_BADGES.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs sm:text-sm font-medium"
              style={{ color: "rgba(255,255,255,0.35)" }}
            >
              <Icon className="w-4 h-4" style={{ color: "#10b981" }} />
              {label}
            </div>
          ))}
        </div>

        {/* Bottom gradient fade */}
        <div
          className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
          style={{
            background: "linear-gradient(to top, #060810, transparent)",
          }}
        />
      </section>

      {/* ─── STATS ────────────────────────────────────────────────────────── */}
      <section className="py-16 px-5 relative">
        <div className="max-w-6xl mx-auto">
          <div className="rounded-[32px] border border-white/10 bg-slate-900/60 p-4 shadow-[0_20px_80px_rgba(0,0,0,0.3)] backdrop-blur-xl">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {STATS.map(({ label, value, sub, color }) => (
                <div key={label} className="glass-card p-6 card-shine">
                  <div className="text-3xl font-black mb-1" style={{ color }}>
                    {value}
                  </div>
                  <div className="text-sm font-semibold text-white mb-0.5">
                    {label}
                  </div>
                  <div
                    className="text-xs"
                    style={{ color: "rgba(255,255,255,0.35)" }}
                  >
                    {sub}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── ESCROW TYPES ─────────────────────────────────────────────────── */}
      <section className="py-24 px-5 relative overflow-hidden">
        <FloatingOrb
          color="#10b981"
          size={400}
          top="50%"
          left="-5%"
          opacity={0.04}
        />
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div
              className="inline-block text-xs font-semibold uppercase tracking-[0.2em] px-4 py-2 rounded-full mb-5"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "rgba(255,255,255,0.4)",
              }}
            >
              Escrow Types
            </div>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white mb-4">
              One platform,
              <br />
              <span style={{ color: "#10b981" }}>every use case.</span>
            </h2>
            <p
              className="text-lg max-w-xl mx-auto"
              style={{ color: "rgba(255,255,255,0.4)" }}
            >
              From rental deposits to freelance contracts — TrustLock covers
              real-world transactions with programmable money.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {ESCROW_TYPES.map(
              ({
                icon: Icon,
                title,
                tag,
                description,
                features,
                color,
                bg,
                border,
              }) => (
                <div
                  key={title}
                  className="card-shine group relative rounded-2xl p-6 cursor-pointer transition-all duration-300 hover:-translate-y-1"
                  style={{
                    background:
                      "linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)",
                    border: `1px solid rgba(255,255,255,0.06)`,
                  }}
                >
                  {/* Icon */}
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5 transition-all duration-300 group-hover:scale-110"
                    style={{ background: bg, border: `1px solid ${border}` }}
                  >
                    <Icon className="w-6 h-6" style={{ color }} />
                  </div>

                  {/* Tag */}
                  <div
                    className="inline-block text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full mb-3"
                    style={{
                      background: bg,
                      border: `1px solid ${border}`,
                      color,
                    }}
                  >
                    {tag}
                  </div>

                  <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
                  <p
                    className="text-sm mb-5 leading-relaxed"
                    style={{ color: "rgba(255,255,255,0.45)" }}
                  >
                    {description}
                  </p>

                  {/* Features */}
                  <ul className="space-y-2 mb-6">
                    {features.map((f) => (
                      <li
                        key={f}
                        className="flex items-center gap-2.5 text-xs font-medium"
                        style={{ color: "rgba(255,255,255,0.6)" }}
                      >
                        <Check
                          className="w-3.5 h-3.5 flex-shrink-0"
                          style={{ color }}
                        />
                        {f}
                      </li>
                    ))}
                  </ul>

                  <Link
                    to="/create"
                    className="inline-flex items-center gap-2 text-sm font-semibold transition-all duration-200 group-hover:gap-3"
                    style={{ color }}
                  >
                    Get started
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              ),
            )}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─────────────────────────────────────────────────── */}
      <section className="py-24 px-5 relative overflow-hidden">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div
              className="inline-block text-xs font-semibold uppercase tracking-[0.2em] px-4 py-2 rounded-full mb-5"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "rgba(255,255,255,0.4)",
              }}
            >
              How It Works
            </div>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
              Four steps to
              <br />
              <span style={{ color: "#06b6d4" }}>trustless transactions.</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {HOW_IT_WORKS.map(({ step, title, desc }, i) => (
              <div key={step} className="relative glass-card p-6">
                {/* Step number */}
                <div
                  className="font-mono text-4xl font-black mb-4"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  {step}
                </div>
                <div
                  className="w-8 h-0.5 mb-4 rounded-full"
                  style={{
                    background: "linear-gradient(90deg, #10b981, #06b6d4)",
                  }}
                />
                <h3 className="text-base font-bold text-white mb-2">{title}</h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  {desc}
                </p>

                {/* Connector */}
                {i < HOW_IT_WORKS.length - 1 && (
                  <div
                    className="hidden lg:flex absolute top-8 right-0 translate-x-1/2 w-4 h-4 items-center justify-center z-10"
                    style={{ color: "rgba(255,255,255,0.15)" }}
                  >
                    →
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIALS ─────────────────────────────────────────────────── */}
      <section className="py-24 px-5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white mb-4">
              Trusted by <span style={{ color: "#8b5cf6" }}>real users.</span>
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {TESTIMONIALS.map(({ name, role, avatar, quote, stars }) => (
              <div key={name} className="glass-card p-6">
                {/* Stars */}
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: stars }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-current"
                      style={{ color: "#f59e0b" }}
                    />
                  ))}
                </div>
                <p
                  className="text-sm leading-relaxed mb-5"
                  style={{ color: "rgba(255,255,255,0.6)" }}
                >
                  "{quote}"
                </p>
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{
                      background: "linear-gradient(135deg, #10b981, #06b6d4)",
                      color: "#000",
                    }}
                  >
                    {avatar}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {name}
                    </div>
                    <div
                      className="text-xs"
                      style={{ color: "rgba(255,255,255,0.35)" }}
                    >
                      {role}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA BANNER ───────────────────────────────────────────────────── */}
      <section className="py-24 px-5">
        <div className="max-w-4xl mx-auto">
          <div
            className="relative rounded-3xl p-12 text-center overflow-hidden"
            style={{
              background:
                "linear-gradient(135deg, rgba(52,211,153,0.1) 0%, rgba(15,118,110,0.06) 100%)",
              border: "1px solid rgba(52,211,153,0.16)",
            }}
          >
            {/* Bg orbs inside */}
            <FloatingOrb
              color="#10b981"
              size={200}
              top="-30%"
              left="-10%"
              opacity={0.12}
            />
            <FloatingOrb
              color="#8b5cf6"
              size={200}
              top="-30%"
              left="80%"
              opacity={0.1}
              animDelay="2s"
            />

            <div className="relative z-10">
              <div className="text-5xl sm:text-6xl font-black text-white tracking-tight mb-4">
                Start in minutes.
                <br />
                <span style={{ color: "#10b981" }}>Ship with confidence.</span>
              </div>
              <p
                className="text-lg mb-8 max-w-xl mx-auto"
                style={{ color: "rgba(255,255,255,0.45)" }}
              >
                Connect your wallet and create your first escrow agreement in
                under 60 seconds.
              </p>
              <Link
                to="/connect"
                className="inline-flex items-center gap-3 px-10 py-4 rounded-2xl text-base font-bold transition-all duration-200 active:scale-95"
                style={{
                  background: "linear-gradient(135deg, #10b981, #059669)",
                  color: "#000",
                  boxShadow: "0 0 40px rgba(16,185,129,0.3)",
                }}
              >
                <Zap className="w-5 h-5" />
                Launch App Now
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ───────────────────────────────────────────────────────── */}
      <footer
        className="py-12 px-5 border-t"
        style={{ borderColor: "rgba(255,255,255,0.06)" }}
      >
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #10b981, #06b6d4)",
              }}
            >
              <ShieldCheck className="w-4 h-4 text-black" />
            </div>
            <span className="font-bold text-white">TrustLock</span>
          </div>
          <div
            className="text-xs font-mono"
            style={{ color: "rgba(255,255,255,0.2)" }}
          >
            © 2024 TrustLock · Built for ETH Global Hackathon · Ethereum Mainnet
            & Sepolia Testnet
          </div>
          <div
            className="flex items-center gap-4 text-sm"
            style={{ color: "rgba(255,255,255,0.35)" }}
          >
            <a href="#" className="hover:text-white transition-colors">
              Docs
            </a>
            <a href="#" className="hover:text-white transition-colors">
              GitHub
            </a>
            <a href="#" className="hover:text-white transition-colors">
              Audit
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
