"use client";

import Link from "next/link";
import type { ReactNode } from "react";

type M3ButtonVariant = "filled" | "tonal" | "outlined" | "text";
type M3ButtonSize = "md" | "lg";

interface M3ButtonProps {
  variant?: M3ButtonVariant;
  size?: M3ButtonSize;
  href?: string;
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
}

const variantClasses: Record<M3ButtonVariant, string> = {
  filled:
    "bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] hover:brightness-110 active:brightness-95",
  tonal:
    "bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)] hover:brightness-110 active:brightness-95",
  outlined:
    "border border-[var(--md-sys-color-outline)] bg-transparent text-[var(--md-sys-color-primary)] hover:bg-[var(--md-sys-color-primary)]/10",
  text:
    "bg-transparent text-[var(--md-sys-color-primary)] hover:bg-[var(--md-sys-color-primary)]/10",
};

const sizeClasses: Record<M3ButtonSize, string> = {
  md: "min-h-[44px] px-6 text-sm",
  lg: "min-h-[48px] px-7 text-base",
};

export default function M3Button({
  variant = "filled",
  size = "md",
  href,
  className = "",
  type = "button",
  disabled = false,
  onClick,
  children,
}: M3ButtonProps) {
  const classes = [
    "inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-wide select-none",
    "transition-[transform,background-color,color,border-color,filter] duration-200 ease-out",
    "active:scale-[0.98]",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--md-sys-color-primary)]",
    "disabled:pointer-events-none disabled:opacity-[0.38]",
    sizeClasses[size],
    variantClasses[variant],
    disabled ? "pointer-events-none opacity-[0.38]" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (href) {
    return (
      <Link
        href={href}
        className={classes}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={disabled ? undefined : onClick}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
