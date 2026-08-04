import React, { type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_STYLES: Record<
  NonNullable<ButtonProps["variant"]>,
  React.CSSProperties
> = {
  primary: {
    background: "linear-gradient(135deg, #34d399, #047857)",
    color: "#052e16",
    fontWeight: 700,
    boxShadow: "0 0 18px rgba(52,211,153,0.16)",
  },
  secondary: {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.09)",
    color: "#e2e8f0",
    fontWeight: 600,
  },
  outline: {
    background: "rgba(16,185,129,0.06)",
    border: "1px solid rgba(16,185,129,0.25)",
    color: "#10b981",
    fontWeight: 600,
  },
  danger: {
    background: "rgba(244,63,94,0.1)",
    border: "1px solid rgba(244,63,94,0.2)",
    color: "#f43f5e",
    fontWeight: 600,
  },
  ghost: {
    background: "transparent",
    color: "rgba(255,255,255,0.45)",
    fontWeight: 500,
  },
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "px-3 py-1.5 text-xs gap-1.5",
  md: "px-5 py-2.5 text-sm gap-2",
  lg: "px-7 py-3.5 text-base gap-2.5",
};

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  leftIcon,
  rightIcon,
  className = "",
  disabled,
  style,
  ...props
}) => {
  return (
    <button
      className={`inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none rounded-xl disabled:opacity-50 disabled:cursor-not-allowed select-none cursor-pointer active:scale-[0.98] ${SIZE_CLASSES[size]} ${className}`}
      disabled={disabled || isLoading}
      style={{ ...VARIANT_STYLES[variant], ...style }}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : (
        leftIcon
      )}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </button>
  );
};
