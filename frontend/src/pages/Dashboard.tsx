import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useContract } from "../hooks/useContract";
import { AgreementCard } from "../components/agreements/AgreementCard";
import { ReputationCard } from "../components/reputation/ReputationCard";
import type { AgreementType } from "../types";
import {
  Plus,
  Search,
  Lock,
  CheckCircle2,
  Award,
  Layers,
  Clock,
  Home,
  Package,
  Briefcase,
  AlertTriangle,
} from "lucide-react";

const TAB_CONFIG = [
  { key: "all", label: "All Deals", color: "#10b981" },
  { key: "saferent", label: "SafeRent", icon: Home, color: "#10b981" },
  { key: "delivery", label: "Delivery", icon: Package, color: "#06b6d4" },
  { key: "freelance", label: "Freelance", icon: Briefcase, color: "#8b5cf6" },
  { key: "disputed", label: "Disputed", icon: AlertTriangle, color: "#f43f5e" },
];

export const Dashboard: React.FC = () => {
  const { agreements } = useContract();
  const [activeTab, setActiveTab] = useState<
    "all" | AgreementType | "disputed"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");

  const activeCount = agreements.filter(
    (ag) => ag.status === "FUNDS_LOCKED" || ag.status === "WORK_STARTED",
  ).length;
  const lockedFundsUSDT = agreements
    .filter(
      (ag) => ag.status === "FUNDS_LOCKED" || ag.status === "WORK_STARTED",
    )
    .reduce((sum, ag) => sum + ag.totalAmount, 0);
  const completedCount = agreements.filter(
    (ag) => ag.status === "COMPLETED",
  ).length;

  const filteredAgreements = agreements.filter((ag) => {
    if (activeTab === "disputed") {
      if (ag.status !== "DISPUTED") return false;
    } else if (activeTab !== "all") {
      if (ag.type !== activeTab) return false;
    }
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      return (
        ag.title.toLowerCase().includes(q) ||
        ag.description.toLowerCase().includes(q) ||
        ag.counterpartyAddress.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div
      className="min-h-screen px-5 sm:px-8 py-10 max-w-7xl mx-auto space-y-8"
      style={{ background: "#060810" }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Dashboard
          </h1>
          <p
            className="text-sm mt-1"
            style={{ color: "rgba(255,255,255,0.35)" }}
          >
            Manage your active smart contract escrows
          </p>
        </div>
        <Link
          to="/create"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 active:scale-95 self-start"
          style={{
            background: "linear-gradient(135deg, #10b981, #059669)",
            color: "#000",
            boxShadow: "0 0 20px rgba(16,185,129,0.2)",
          }}
        >
          <Plus className="w-4 h-4" />
          New Escrow
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Active Deals",
            value: activeCount,
            sub: "In progress",
            icon: Clock,
            color: "#10b981",
            bg: "rgba(16,185,129,0.08)",
            border: "rgba(16,185,129,0.15)",
          },
          {
            label: "Locked Funds",
            value: `$${lockedFundsUSDT.toLocaleString()}`,
            sub: "USDT in escrow",
            icon: Lock,
            color: "#06b6d4",
            bg: "rgba(6,182,212,0.08)",
            border: "rgba(6,182,212,0.15)",
          },
          {
            label: "Completed",
            value: completedCount,
            sub: "Successfully settled",
            icon: CheckCircle2,
            color: "#8b5cf6",
            bg: "rgba(139,92,246,0.08)",
            border: "rgba(139,92,246,0.15)",
          },
          {
            label: "Reputation",
            value: "87",
            sub: "Top 5% trust score",
            icon: Award,
            color: "#f59e0b",
            bg: "rgba(245,158,11,0.08)",
            border: "rgba(245,158,11,0.15)",
          },
        ].map(({ label, value, sub, icon: Icon, color, bg, border }) => (
          <div
            key={label}
            className="rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5"
            style={{
              background:
                "linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)",
              border: `1px solid rgba(255,255,255,0.06)`,
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <span
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: "rgba(255,255,255,0.35)" }}
              >
                {label}
              </span>
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: bg, border: `1px solid ${border}` }}
              >
                <Icon className="w-4 h-4" style={{ color }} />
              </div>
            </div>
            <div className="font-mono text-2xl font-black" style={{ color }}>
              {value}
            </div>
            <div
              className="text-xs mt-1"
              style={{ color: "rgba(255,255,255,0.35)" }}
            >
              {sub}
            </div>
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Agreements List */}
        <div className="lg:col-span-2 space-y-5">
          {/* Filter Bar */}
          <div
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-3 rounded-2xl"
            style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div className="flex items-center gap-1 flex-wrap">
              {TAB_CONFIG.map(({ key, label, color }) => {
                const isActive = activeTab === key;
                return (
                  <button
                    key={key}
                    onClick={() =>
                      setActiveTab(key as "all" | AgreementType | "disputed")
                    }
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 whitespace-nowrap"
                    style={{
                      background: isActive ? `${color}18` : "transparent",
                      border: isActive
                        ? `1px solid ${color}40`
                        : "1px solid transparent",
                      color: isActive ? color : "rgba(255,255,255,0.4)",
                    }}
                  >
                    {label}
                    {key === "all" && (
                      <span className="ml-1.5 opacity-60">
                        ({agreements.length})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="relative ml-auto">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5"
                style={{ color: "rgba(255,255,255,0.25)" }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search deals..."
                className="input-field pl-8 text-xs w-full sm:w-44"
                style={{ padding: "7px 12px 7px 32px", borderRadius: "10px" }}
              />
            </div>
          </div>

          {/* List */}
          {filteredAgreements.length === 0 ? (
            <div
              className="p-12 text-center rounded-2xl"
              style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <Layers
                className="w-10 h-10 mx-auto mb-4"
                style={{ color: "rgba(255,255,255,0.15)" }}
              />
              <h3 className="text-base font-semibold text-white mb-1">
                No agreements found
              </h3>
              <p
                className="text-xs mb-4"
                style={{ color: "rgba(255,255,255,0.3)" }}
              >
                No escrow agreements match your current filters.
              </p>
              <Link
                to="/create"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold"
                style={{
                  background: "rgba(16,185,129,0.1)",
                  border: "1px solid rgba(16,185,129,0.2)",
                  color: "#10b981",
                }}
              >
                <Plus className="w-3.5 h-3.5" />
                Create First Agreement
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredAgreements.map((ag) => (
                <AgreementCard key={ag.id} agreement={ag} />
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          <ReputationCard />
        </div>
      </div>
    </div>
  );
};
