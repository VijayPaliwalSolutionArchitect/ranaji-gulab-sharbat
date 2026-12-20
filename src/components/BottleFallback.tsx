"use client";

import React from "react";

export function BottleFallback({
  variant = "gulab",
  size = "md",
  className = "",
}: {
  variant?: "gulab" | "khas" | "gift";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const heightClass =
    size === "lg" ? "h-[380px] sm:h-[430px]" : size === "sm" ? "h-[200px]" : "h-[280px]";

  const liquidA =
    variant === "khas" ? "#284d3d" : variant === "gift" ? "#7b2638" : "#9c3648";
  const liquidB =
    variant === "khas" ? "#162f24" : variant === "gift" ? "#42111d" : "#441220";
  const labelSubtitle =
    variant === "khas" ? "KHAS SHARBAT" : variant === "gift" ? "GIFT EDITION" : "CHAITRI GULAB";

  return (
    <div className={`relative flex items-center justify-center ${heightClass} ${className}`}>
      <div
        className="pointer-events-none absolute h-[78%] w-[78%] rounded-full border border-[#d9b574]/30"
        style={{
          boxShadow: "0 0 0 28px rgba(217,181,116,0.04), 0 0 0 60px rgba(217,181,116,0.025)",
        }}
      />
      <svg
        viewBox="0 0 220 420"
        className="relative z-10 h-full w-auto drop-shadow-[0_28px_36px_rgba(18,5,10,0.55)]"
        role="img"
        aria-label={`RANAJI ${labelSubtitle} bottle illustration`}
      >
        <defs>
          <linearGradient id={`cap-${variant}`} x1="0" x2="1">
            <stop offset="0%" stopColor="#7a572c" />
            <stop offset="40%" stopColor="#e6c88a" />
            <stop offset="70%" stopColor="#b98e4c" />
            <stop offset="100%" stopColor="#6c4d27" />
          </linearGradient>
          <linearGradient id={`glass-${variant}`} x1="0" x2="1">
            <stop offset="0%" stopColor={liquidB} />
            <stop offset="28%" stopColor={liquidA} />
            <stop offset="50%" stopColor={variant === "khas" ? "#5a8e72" : "#cf8287"} />
            <stop offset="76%" stopColor={liquidB} />
            <stop offset="100%" stopColor="#1e070e" />
          </linearGradient>
          <linearGradient id={`label-${variant}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fbf4e6" />
            <stop offset="100%" stopColor="#e7d0ae" />
          </linearGradient>
          <linearGradient id="shine" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>

        {/* Gold cap */}
        <rect x="82" y="14" width="56" height="36" rx="5" fill={`url(#cap-${variant})`} stroke="#f0d59c" strokeWidth="1" />
        <rect x="78" y="48" width="64" height="8" rx="2" fill={`url(#cap-${variant})`} />

        {/* Neck */}
        <path
          d="M84 56 L136 56 L139 112 C148 128 176 142 178 176 L178 362 C178 386 164 398 142 398 L78 398 C56 398 42 386 42 362 L42 176 C44 142 72 128 81 112 Z"
          fill={`url(#glass-${variant})`}
          stroke="rgba(233,190,150,0.65)"
          strokeWidth="1.2"
        />

        {/* Specular highlight */}
        <rect x="57" y="168" width="14" height="205" rx="7" fill="url(#shine)" opacity="0.7" />
        <rect x="155" y="176" width="5" height="190" rx="2.5" fill="url(#shine)" opacity="0.3" />

        {/* Thick glass base reflection */}
        <ellipse cx="110" cy="382" rx="56" ry="9" fill="rgba(255,215,190,0.22)" />

        {/* Label */}
        <rect x="52" y="198" width="116" height="136" rx="3" fill={`url(#label-${variant})`} stroke="#a77d42" strokeWidth="1.5" />
        <rect x="58" y="204" width="104" height="124" rx="2" fill="none" stroke="#b58a4a" strokeWidth="0.8" />

        <text x="110" y="222" textAnchor="middle" fontSize="6.5" letterSpacing="2.4" fill="#6b3e30" fontFamily="Georgia, serif">
          NATHDWARA · MEWAR
        </text>
        <text x="110" y="246" textAnchor="middle" fontSize="18" fill="#b58a4a">
          ✿
        </text>
        <text x="110" y="274" textAnchor="middle" fontSize="22" letterSpacing="2.5" fill="#4a1624" fontFamily="Georgia, serif">
          RANAJI
        </text>
        <line x1="76" y1="284" x2="144" y2="284" stroke="#b58a4a" strokeWidth="0.7" />
        <text x="110" y="301" textAnchor="middle" fontSize="8" letterSpacing="1.6" fill="#541c2a" fontFamily="Georgia, serif">
          {labelSubtitle}
        </text>
        <text x="110" y="317" textAnchor="middle" fontSize="6" letterSpacing="1.2" fill="#7a5e48" fontFamily="Georgia, serif">
          CONCENTRATE · 500 ML
        </text>
      </svg>
    </div>
  );
}
