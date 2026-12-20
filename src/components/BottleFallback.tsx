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

  // Vibrant Chaitri Rose Red (replacing harsh blood maroon!)
  const liquidA =
    variant === "khas" ? "#3b7d5b" : variant === "gift" ? "#c92f5b" : "#dd3564";
  const liquidB =
    variant === "khas" ? "#1e4b35" : variant === "gift" ? "#7a1837" : "#8f1d40";
  const labelSubtitle =
    variant === "khas" ? "KHAS SHARBAT" : variant === "gift" ? "GIFT EDITION" : "CHAITRI GULAB";

  return (
    <div className={`relative flex items-center justify-center ${heightClass} ${className}`}>
      <div
        className="pointer-events-none absolute h-[78%] w-[78%] rounded-full border border-[#f5c8d4]/40"
        style={{
          boxShadow: "0 0 0 28px rgba(255,180,200,0.06), 0 0 0 60px rgba(88,148,110,0.04)",
        }}
      />
      <svg
        viewBox="0 0 260 420"
        className="relative z-10 h-full w-auto drop-shadow-[0_26px_34px_rgba(110,20,48,0.38)]"
        role="img"
        aria-label={`RANAJI ${labelSubtitle} bottle with rose flowers and leaves`}
      >
        <defs>
          <linearGradient id={`cap-${variant}`} x1="0" x2="1">
            <stop offset="0%" stopColor="#8d6229" />
            <stop offset="42%" stopColor="#efd193" />
            <stop offset="72%" stopColor="#c89a4d" />
            <stop offset="100%" stopColor="#775221" />
          </linearGradient>
          <linearGradient id={`glass-${variant}`} x1="0" x2="1">
            <stop offset="0%" stopColor={liquidB} />
            <stop offset="28%" stopColor={liquidA} />
            <stop offset="52%" stopColor={variant === "khas" ? "#76bd92" : "#ff87a6"} />
            <stop offset="78%" stopColor={liquidB} />
            <stop offset="100%" stopColor={variant === "khas" ? "#113022" : "#511026"} />
          </linearGradient>
          <linearGradient id={`label-${variant}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff9f7" />
            <stop offset="100%" stopColor="#f4dfe2" />
          </linearGradient>
          <linearGradient id="shine" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.68)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>

        {/* Botanical Rose Leaves behind Bottle Base */}
        <path d="M52 380 C16 355 12 315 44 316 C64 332 68 360 52 380 Z" fill="#3a7552" />
        <path d="M208 380 C244 355 248 315 216 316 C196 332 192 360 208 380 Z" fill="#2f6243" />
        <path d="M62 388 C22 392 8 362 32 346 C52 356 62 372 62 388 Z" fill="#519169" />
        <path d="M198 388 C238 392 252 362 228 346 C208 356 198 372 198 388 Z" fill="#46855d" />

        {/* Gold cap */}
        <rect x="102" y="14" width="56" height="36" rx="5" fill={`url(#cap-${variant})`} stroke="#f4daa0" strokeWidth="1" />
        <rect x="98" y="48" width="64" height="8" rx="2" fill={`url(#cap-${variant})`} />

        {/* Luminous Rose-Glass Bottle */}
        <path
          d="M104 56 L156 56 L159 112 C168 128 196 142 198 176 L198 362 C198 386 184 398 162 398 L98 398 C76 398 62 386 62 362 L62 176 C64 142 92 128 101 112 Z"
          fill={`url(#glass-${variant})`}
          stroke="rgba(255,212,224,0.8)"
          strokeWidth="1.2"
        />

        {/* Specular highlight */}
        <rect x="77" y="168" width="14" height="205" rx="7" fill="url(#shine)" opacity="0.78" />
        <rect x="175" y="176" width="5" height="190" rx="2.5" fill="url(#shine)" opacity="0.35" />

        {/* Label */}
        <rect x="72" y="198" width="116" height="136" rx="3" fill={`url(#label-${variant})`} stroke="#c49347" strokeWidth="1.5" />
        <rect x="78" y="204" width="104" height="124" rx="2" fill="none" stroke="#d49aa9" strokeWidth="0.9" />

        <text x="130" y="222" textAnchor="middle" fontSize="6.5" letterSpacing="2.4" fill="#8e2849" fontFamily="Georgia, serif">
          NATHDWARA · MEWAR
        </text>
        <g transform="translate(130 242)">
          <circle r="10" fill="#d93864" />
          <circle r="6.5" fill="#f57898" />
          <circle r="3" fill="#e5be6d" />
        </g>
        <text x="130" y="274" textAnchor="middle" fontSize="22" letterSpacing="2.5" fill="#9c1f44" fontFamily="Georgia, serif">
          RANAJI
        </text>
        <line x1="96" y1="284" x2="164" y2="284" stroke="#c49347" strokeWidth="0.7" />
        <text x="130" y="301" textAnchor="middle" fontSize="8" letterSpacing="1.6" fill="#a8244b" fontFamily="Georgia, serif">
          {labelSubtitle}
        </text>
        <text x="130" y="317" textAnchor="middle" fontSize="6" letterSpacing="1.2" fill="#6f4e56" fontFamily="Georgia, serif">
          CONCENTRATE · 500 ML
        </text>

        {/* Blooming Rose Flowers flanking the bottle base */}
        <g transform="translate(66 376)">
          <circle r="18" fill="#c92d59" />
          <circle r="12" fill="#ee5a82" />
          <circle r="7" fill="#ff9ab3" />
          <circle r="3" fill="#f0ca75" />
        </g>
        <g transform="translate(194 372)">
          <circle r="15" fill="#d93967" />
          <circle r="10" fill="#f67295" />
          <circle r="5.5" fill="#ffb3c6" />
          <circle r="2.5" fill="#f0ca75" />
        </g>
        {/* Flying loose petal */}
        <path d="M40 165 C52 162 56 175 46 184 C36 180 34 170 40 165 Z" fill="#ff8ca9" opacity="0.9" />
        <path d="M214 118 C224 116 228 128 218 136 C210 132 208 122 214 118 Z" fill="#f26689" opacity="0.9" />
      </svg>
    </div>
  );
}
