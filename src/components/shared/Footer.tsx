import React from "react";
import { Link } from "react-router-dom";
import { CONTRACT_ADDRESSES } from "../../lib/contractABI";
import { Logo } from "./Logo";

export const Footer: React.FC = () => {
  return (
    <footer className="relative border-t border-white/10 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.16),_transparent_60%)] px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-10">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr]">
          <div className="space-y-4">
            <Logo />
            <p className="max-w-md text-sm leading-7 text-slate-400">
              TrustLock makes real-world transactions safer by letting code hold
              funds until both parties honor the agreement.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.2em] text-blue-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-400" />
              Sepolia testnet live
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-200">
              Escrow Protocols
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link
                  to="/create?type=saferent"
                  className="flex items-center gap-2 transition-colors hover:text-blue-300"
                >
                  <i className="ri-lock-2-line text-blue-400" /> SafeRent
                </Link>
              </li>
              <li>
                <Link
                  to="/create?type=delivery"
                  className="flex items-center gap-2 transition-colors hover:text-cyan-300"
                >
                  <i className="ri-cpu-line text-cyan-400" /> Verified Delivery
                </Link>
              </li>
              <li>
                <Link
                  to="/create?type=freelance"
                  className="flex items-center gap-2 transition-colors hover:text-indigo-300"
                >
                  <i className="ri-code-s-slash-line text-indigo-400" />{" "}
                  Freelance Escrow
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-200">
              Sepolia Contracts
            </h4>
            <ul className="space-y-2 text-sm font-mono text-slate-400">
              <li>
                <a
                  href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.SEPOLIA.FACTORY}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 transition-colors hover:text-blue-300"
                >
                  Factory: {CONTRACT_ADDRESSES.SEPOLIA.FACTORY.substring(0, 10)}
                  ...
                  <i className="ri-external-link-line text-slate-500" />
                </a>
              </li>
              <li>
                <a
                  href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.SEPOLIA.SAFE_RENT_IMPL}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 transition-colors hover:text-blue-300"
                >
                  SafeRent:{" "}
                  {CONTRACT_ADDRESSES.SEPOLIA.SAFE_RENT_IMPL.substring(0, 10)}
                  ...
                  <i className="ri-external-link-line text-slate-500" />
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-200">
              Web3 MVP
            </h4>
            <p className="text-sm leading-7 text-slate-400">
              Built for Ethereum-native escrow flows with a clean, composable
              smart contract architecture.
            </p>
            <div className="flex items-center gap-2 text-sm font-mono text-blue-300">
              <i className="ri-global-line" /> Decentralized & immutable
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 TrustLock Protocol · Open source smart contracts</p>
          <div className="flex flex-wrap items-center gap-4">
            <span className="cursor-pointer transition-colors hover:text-slate-300">
              Terms of Code
            </span>
            <span className="cursor-pointer transition-colors hover:text-slate-300">
              Dispute Policy
            </span>
            <span className="cursor-pointer transition-colors hover:text-slate-300">
              Security Audit
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
