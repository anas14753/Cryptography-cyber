import type { ReactNode } from "react";

type M3CardVariant = "elevated" | "filled" | "outlined";

interface M3CardProps {
  variant?: M3CardVariant;
  className?: string;
  children: ReactNode;
}

const variantClasses: Record<M3CardVariant, string> = {
  elevated:
    "rounded-[28px] bg-[var(--md-sys-color-surface-container-low)] text-[var(--md-sys-color-on-surface)] shadow-[0px_1px_3px_1px_rgba(0,0,0,0.15),0px_1px_2px_rgba(0,0,0,0.3)]",
  filled:
    "rounded-[24px] bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)]",
  outlined:
    "rounded-[24px] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface)]",
};

export default function M3Card({
  variant = "elevated",
  className = "",
  children,
}: M3CardProps) {
  return (
    <div
      className={`${variantClasses[variant]} p-5 transition-colors duration-200 sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}
