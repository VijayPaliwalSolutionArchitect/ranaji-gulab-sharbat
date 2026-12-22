import React from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant = "neutral" | "rose" | "leaf" | "gold" | "valid" | "warn" | "danger";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral: "border-[var(--line)] bg-[var(--bg-cream)] text-[var(--ink-secondary)]",
  rose: "border-[var(--rose)]/35 bg-[var(--rose-soft)]/30 text-[var(--wine)]",
  leaf: "border-[var(--leaf)]/35 bg-[var(--leaf)]/10 text-[var(--leaf)]",
  gold: "border-[var(--gold)]/45 bg-[var(--gold)]/12 text-[var(--gold-text)]",
  valid: "border-[#1f6b45]/35 bg-[#1f6b45]/10 text-[#1f6b45] dark:text-[#6fd39e]",
  warn: "border-[#8a5a12]/35 bg-[#8a5a12]/10 text-[#8a5a12] dark:text-[#f2c265]",
  danger: "border-[#9b1c2e]/35 bg-[#9b1c2e]/10 text-[#9b1c2e] dark:text-[#f88a9a]",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.14em] uppercase",
        BADGE_CLASSES[variant],
        className
      )}
      {...props}
    />
  );
}
