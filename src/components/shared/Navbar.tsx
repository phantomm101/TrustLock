import React from "react";
import { Link, useLocation } from "react-router-dom";
import { WalletConnectButton } from "./WalletConnectButton";

export const Navbar: React.FC = () => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  return (
    <nav
      className="sticky top-0 z-50 w-full"
      style={{
        background: "rgba(6,8,16,0.8)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[68px] flex items-center justify-between gap-6">
        <Link to="/" className="flex items-center gap-3 group flex-shrink-0">
          <div
            className="relative w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #34d399, #0f766e)",
              boxShadow: "0 0 20px rgba(52,211,153,0.2)",
            }}
          >
            <i className="ri-shield-check-fill text-lg text-slate-950" />
          </div>
          <div>
            <div className="font-display font-bold text-[17px] text-white tracking-tight leading-none">
              Trust<span style={{ color: "#10b981" }}>Lock</span>
            </div>
            <div
              className="text-[10px] font-mono tracking-[0.12em] uppercase mt-0.5"
              style={{ color: "rgba(255,255,255,0.3)" }}
            >
              Ethereum Escrow
            </div>
          </div>
        </Link>

        <div
          className="hidden md:flex items-center gap-1 p-1 rounded-2xl"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          {[
            { path: "/", icon: "ri-home-4-line", label: "Home" },
            {
              path: "/dashboard",
              icon: "ri-layout-grid-line",
              label: "Dashboard",
            },
            { path: "/connect", icon: "ri-wallet-3-line", label: "Wallet" },
          ].map(({ path, icon, label }) => (
            <Link
              key={path}
              to={path}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200"
              style={{
                background: isActive(path)
                  ? "rgba(255,255,255,0.07)"
                  : "transparent",
                color: isActive(path) ? "#fff" : "rgba(255,255,255,0.45)",
                borderRadius: "10px",
              }}
            >
              <i className={`${icon} text-sm`} />
              {label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/create"
            className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200"
            style={{
              background: "rgba(16,185,129,0.12)",
              border: "1px solid rgba(16,185,129,0.25)",
              color: "#10b981",
            }}
          >
            <i className="ri-add-line text-sm" />
            <span>Create</span>
          </Link>
          <WalletConnectButton />
        </div>
      </div>
    </nav>
  );
};
