import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import type { AgreementType } from "../types";
import { RentalForm } from "../components/agreements/RentalForm";
import { PurchaseForm } from "../components/agreements/PurchaseForm";
import { FreelanceForm } from "../components/agreements/FreelanceForm";
import {
  ArrowLeft,
  ChevronRight,
  Home,
  Package,
  Briefcase,
  Check,
} from "lucide-react";

const TYPES = [
  {
    key: "saferent" as AgreementType,
    icon: Home,
    label: "SafeRent",
    sublabel: "Rental Escrow",
    description:
      "Rental agreements with security deposits for houses, vehicles, cameras, and equipment. Funds release automatically on move-out.",
    features: [
      "Auto-release on conditions",
      "Security deposit management",
      "Document hash anchoring",
    ],
    color: "#10b981",
    bg: "rgba(16,185,129,0.08)",
    border: "rgba(16,185,129,0.2)",
    borderHover: "rgba(16,185,129,0.4)",
  },
  {
    key: "delivery" as AgreementType,
    icon: Package,
    label: "Verified Delivery",
    sublabel: "Purchase Escrow",
    description:
      "Purchase escrow with cryptographic QR delivery confirmation for physical goods. Buyer protection meets seller certainty.",
    features: [
      "Delivery verification",
      "QR confirmation system",
      "Partial release support",
    ],
    color: "#06b6d4",
    bg: "rgba(6,182,212,0.08)",
    border: "rgba(6,182,212,0.2)",
    borderHover: "rgba(6,182,212,0.4)",
  },
  {
    key: "freelance" as AgreementType,
    icon: Briefcase,
    label: "Freelance Escrow",
    sublabel: "Milestone Payments",
    description:
      "Milestone-based payouts for software developers, designers, and creators. Clients fund upfront; payment releases on approval.",
    features: [
      "Milestone stages",
      "Work-in-progress tracking",
      "Arbitration protocol",
    ],
    color: "#8b5cf6",
    bg: "rgba(139,92,246,0.08)",
    border: "rgba(139,92,246,0.2)",
    borderHover: "rgba(139,92,246,0.4)",
  },
];

export const CreateAgreement: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialType = (searchParams.get("type") as AgreementType) || null;
  const [selectedType, setSelectedType] = useState<AgreementType | null>(
    initialType,
  );

  useEffect(() => {
    const queryType = searchParams.get("type") as AgreementType;
    if (
      queryType &&
      ["saferent", "delivery", "freelance"].includes(queryType)
    ) {
      setSelectedType(queryType);
    }
  }, [searchParams]);

  return (
    <div
      className="min-h-screen px-5 sm:px-8 py-12 max-w-6xl mx-auto"
      style={{ background: "#060810" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div>
          {selectedType ? (
            <button
              onClick={() => setSelectedType(null)}
              className="flex items-center gap-2 text-sm font-medium mb-3 transition-all hover:opacity-70"
              style={{ color: "rgba(255,255,255,0.4)" }}
            >
              <ArrowLeft className="w-4 h-4" />
              Change type
            </button>
          ) : (
            <div
              className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest mb-3"
              style={{ color: "#10b981" }}
            >
              <span>Step 1 of 2</span>
              <span style={{ color: "rgba(255,255,255,0.2)" }}>·</span>
              <span style={{ color: "rgba(255,255,255,0.3)" }}>
                Choose Agreement Type
              </span>
            </div>
          )}
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            {selectedType
              ? `Configure ${TYPES.find((t) => t.key === selectedType)?.label}`
              : "Create Smart Escrow"}
          </h1>
          <p
            className="text-sm mt-2"
            style={{ color: "rgba(255,255,255,0.35)" }}
          >
            {selectedType
              ? "Fill in the agreement details to deploy your self-executing smart contract on Ethereum."
              : "Choose your deal structure to deploy a trustless smart contract on Ethereum."}
          </p>
        </div>
      </div>

      {/* Step 1: Type selection */}
      {!selectedType && (
        <div className="grid md:grid-cols-3 gap-5">
          {TYPES.map(
            ({
              key,
              icon: Icon,
              label,
              sublabel,
              description,
              features,
              color,
              bg,
              border,
              borderHover,
            }) => (
              <button
                key={key}
                onClick={() => setSelectedType(key)}
                className="group text-left rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 cursor-pointer relative overflow-hidden"
                style={{
                  background:
                    "linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)",
                  border: `1px solid rgba(255,255,255,0.07)`,
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.borderColor = borderHover)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)")
                }
              >
                {/* Glow top line */}
                <div
                  className="absolute top-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    background: `linear-gradient(90deg, ${color}80, transparent)`,
                  }}
                />

                {/* Icon */}
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5 transition-all duration-300 group-hover:scale-110"
                  style={{
                    background: bg,
                    border: `1px solid ${border}`,
                  }}
                >
                  <Icon className="w-6 h-6" style={{ color }} />
                </div>

                {/* Tag */}
                <div
                  className="text-[10px] font-bold uppercase tracking-widest mb-2 px-2 py-0.5 rounded-full inline-block"
                  style={{
                    background: bg,
                    border: `1px solid ${border}`,
                    color,
                  }}
                >
                  {sublabel}
                </div>

                <h3 className="text-xl font-bold text-white mb-3 transition-colors duration-200 group-hover:opacity-90">
                  {label}
                </h3>
                <p
                  className="text-sm leading-relaxed mb-5"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  {description}
                </p>

                <ul className="space-y-2 mb-6">
                  {features.map((f) => (
                    <li
                      key={f}
                      className="flex items-center gap-2.5 text-xs font-medium"
                      style={{ color: "rgba(255,255,255,0.55)" }}
                    >
                      <Check
                        className="w-3.5 h-3.5 flex-shrink-0"
                        style={{ color }}
                      />
                      {f}
                    </li>
                  ))}
                </ul>

                <div
                  className="flex items-center gap-2 text-sm font-semibold transition-all duration-200 group-hover:gap-3"
                  style={{ color }}
                >
                  Configure {label}
                  <ChevronRight className="w-4 h-4" />
                </div>
              </button>
            ),
          )}
        </div>
      )}

      {/* Step 2: Form */}
      {selectedType && (
        <div>
          {selectedType === "saferent" && <RentalForm />}
          {selectedType === "delivery" && <PurchaseForm />}
          {selectedType === "freelance" && <FreelanceForm />}
        </div>
      )}
    </div>
  );
};
