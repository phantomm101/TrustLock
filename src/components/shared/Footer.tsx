import React from "react";
import { Link } from "react-router-dom";
import { CONTRACT_ADDRESSES } from "../../lib/contractABI";

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-slate-950 border-t border-slate-900 text-slate-400 py-12 px-4 sm:px-6 lg:px-8 mt-20">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        {/* Brand */}
        <div className="space-y-4 md:col-span-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 p-0.5">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <i className="ri-shield-check-fill text-lg text-emerald-400" />
              </div>
            </div>
            <span className="font-display font-bold text-lg text-white">
              TrustLock
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            "Don't send money to a person, send it to code that only lets go
            when both sides keep their word."
          </p>
          <div className="flex items-center gap-3 text-slate-500">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[11px] font-mono border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Sepolia Testnet Active
            </span>
          </div>
        </div>

        {/* Products / Solutions */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">
            Escrow Protocols
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link
                to="/create?type=saferent"
                className="hover:text-emerald-400 transition-colors flex items-center gap-1.5"
              >
                <i className="ri-lock-2-line text-emerald-400" /> SafeRent
                (Rentals)
              </Link>
            </li>
            <li>
              <Link
                to="/create?type=delivery"
                className="hover:text-cyan-400 transition-colors flex items-center gap-1.5"
              >
                <i className="ri-cpu-line text-cyan-400" /> Verified Delivery
                (E-Commerce)
              </Link>
            </li>
            <li>
              <Link
                to="/create?type=freelance"
                className="hover:text-purple-400 transition-colors flex items-center gap-1.5"
              >
                <i className="ri-code-s-slash-line text-purple-400" /> Freelance
                Escrow (Milestones)
              </Link>
            </li>
          </ul>
        </div>

        {/* Smart Contracts */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">
            Sepolia Contracts
          </h4>
          <ul className="space-y-2 text-xs font-mono">
            <li>
              <a
                href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.SEPOLIA.FACTORY}`}
                target="_blank"
                rel="noreferrer"
                className="hover:text-emerald-400 flex items-center gap-1"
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
                className="hover:text-emerald-400 flex items-center gap-1"
              >
                SafeRent:{" "}
                {CONTRACT_ADDRESSES.SEPOLIA.SAFE_RENT_IMPL.substring(0, 10)}...
                <i className="ri-external-link-line text-slate-500" />
              </a>
            </li>
          </ul>
        </div>

        {/* Hackathon Info */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">
            TrustLock Web3 MVP
          </h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Built for Ethereum Hackathon 2026. Designed with ethers.js v6 ready
            smart contract architecture.
          </p>
          <div className="flex items-center gap-2 pt-1 text-xs text-emerald-400 font-mono">
            <i className="ri-global-line text-emerald-400" /> Decentralized &
            Immutable
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-slate-900 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
        <p>
          © 2026 TrustLock Protocol. All smart contract code open source under
          MIT License.
        </p>
        <div className="flex items-center gap-4">
          <span className="hover:text-slate-400 cursor-pointer">
            Terms of Code
          </span>
          <span className="hover:text-slate-400 cursor-pointer">
            Dispute Policy
          </span>
          <span className="hover:text-slate-400 cursor-pointer">
            Security Audit
          </span>
        </div>
      </div>
    </footer>
  );
};
