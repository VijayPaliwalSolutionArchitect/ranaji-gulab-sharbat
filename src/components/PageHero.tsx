import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export interface PageHeroProps {
  tier?: "major" | "internal";
  eyebrow: string;
  title: string;
  subtitle?: string;
  backHref?: string;
  backLabel?: string;
  rightSlot?: React.ReactNode;
  wide?: boolean;
}

/**
 * Symmetrical Page Hero for Tier 2 (Major Pages) and Tier 3 (Internal Subpages).
 * Automatically adapts between Amber (daylight) and Azure (midnight) themes.
 */
export function PageHero({
  tier = "major",
  eyebrow,
  title,
  subtitle,
  backHref,
  backLabel,
  rightSlot,
  wide,
}: PageHeroProps) {
  const isMajor = tier === "major";
  const maxW = wide || isMajor ? "max-w-7xl" : "max-w-5xl";

  return (
    <section
      className={`band-hero border-b border-[var(--line-dark)] ${
        isMajor ? "py-14 sm:py-16" : "py-10 sm:py-12"
      }`}
    >
      <div className={`mx-auto ${maxW} px-4 sm:px-6 lg:px-8`}>
        {backHref && backLabel && (
          <Link
            href={backHref}
            className="mb-4 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] text-[#f0cf8f] uppercase transition-opacity hover:opacity-85"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {backLabel}
          </Link>
        )}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="min-w-0 max-w-2xl">
            <div className="eyebrow text-[#f0cf8f]">{eyebrow}</div>
            <h1
              className={`font-editorial mt-2 leading-[1.04] text-[var(--ink-on-dark)] ${
                isMajor
                  ? "text-[clamp(2.4rem,4.6vw,4.1rem)]"
                  : "text-[clamp(2rem,3.6vw,3rem)]"
              }`}
            >
              {title}
            </h1>
            {subtitle && (
              <p className="mt-3 text-sm leading-7 text-[var(--ink-muted-dark)]">{subtitle}</p>
            )}
          </div>
          {rightSlot && <div className="shrink-0">{rightSlot}</div>}
        </div>
      </div>
    </section>
  );
}
