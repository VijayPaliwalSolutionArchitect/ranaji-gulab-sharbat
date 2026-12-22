import React from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "gold" | "wine" | "outline" | "outlineLight" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  gold: "bg-gradient-to-br from-[#d7ab5e] to-[#b48238] text-[#291612] font-bold hover:brightness-105",
  wine: "bg-gradient-to-br from-[#be2d57] to-[#961e41] text-[#fff9f7] font-semibold hover:brightness-110",
  outline:
    "border border-[var(--line)] bg-transparent text-[var(--ink-primary)] font-semibold hover:border-[var(--rose)] hover:text-[var(--wine)]",
  outlineLight:
    "border border-[#ffe0e8]/65 bg-transparent text-[#fff8f7] font-semibold hover:bg-[#ffe0e8]/15",
  ghost:
    "bg-transparent text-[var(--ink-primary)] font-medium hover:bg-[var(--bg-cream)] hover:text-[var(--wine)]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3.5 py-2 text-[10px] tracking-[0.12em]",
  md: "px-5 py-3 text-[11px] tracking-[0.14em]",
  lg: "px-7 py-4 text-xs tracking-[0.15em]",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "wine", size = "md", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[2px] uppercase cursor-pointer select-none",
        "transition-[transform,opacity,filter,border-color,color,background-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]",
        "active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50",
        "focus-visible:outline-2 focus-visible:outline-[var(--rose)] focus-visible:outline-offset-2",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    />
  )
);

Button.displayName = "Button";
