"use client";

import React from "react";

/**
 * Floating SVG Rose Petals & Botanical Damask Rose Leaves overlay (Claude-fable mode).
 * Zero layout impact (pointer-events-none), disabled automatically by prefers-reduced-motion.
 */
export function RoseBotanicalDrift({ className = "" }: { className?: string }) {
  const petals = [
    { left: "6%", delay: "0s", cls: "animate-petal-a", size: 22, color: "#ff9ab3" },
    { left: "19%", delay: "-5s", cls: "animate-petal-b", size: 18, color: "#f26d8d" },
    { left: "34%", delay: "-9s", cls: "animate-petal-a", size: 16, color: "#ffb8c9" },
    { left: "58%", delay: "-3s", cls: "animate-petal-b", size: 24, color: "#ee5d82" },
    { left: "76%", delay: "-11s", cls: "animate-petal-a", size: 20, color: "#ff9cb5" },
    { left: "91%", delay: "-7s", cls: "animate-petal-b", size: 19, color: "#e85077" },
  ];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Drifting Rose Petals */}
      {petals.map((p, idx) => (
        <svg
          key={idx}
          viewBox="0 0 32 32"
          style={{ left: p.left, top: "-24px", width: p.size, height: p.size, animationDelay: p.delay }}
          className={`absolute ${p.cls} drop-shadow-[0_4px_8px_rgba(94,19,45,0.25)]`}
        >
          <path
            d="M16 3 C25 7 29 16 23 25 C19 30 13 30 9 25 C3 16 7 7 16 3 Z"
            fill={p.color}
            opacity="0.88"
          />
          <path d="M16 6 C18 14 17 22 15 27" stroke="rgba(255,255,255,0.45)" strokeWidth="1" fill="none" />
        </svg>
      ))}

      {/* Sculpted Corner Botanical Rose Leaf Sprigs */}
      <svg
        viewBox="0 0 180 140"
        className="animate-leaf-sway absolute -bottom-3 -left-4 h-28 w-36 opacity-55 sm:h-36 sm:w-44"
      >
        <path d="M10 130 C45 92 92 60 155 40" stroke="#316446" strokeWidth="3" fill="none" />
        <path d="M40 105 C28 72 48 45 78 52 C72 80 55 98 40 105 Z" fill="#3a7551" />
        <path d="M84 74 C98 42 132 32 150 48 C130 70 106 80 84 74 Z" fill="#4f9268" />
        <path d="M62 88 C82 96 112 96 130 78 C108 66 80 72 62 88 Z" fill="#2d5b3f" />
        {/* Corner Chaitri Rose Blossom */}
        <g transform="translate(56 88)">
          <circle r="17" fill="#d9426b" />
          <circle r="12" fill="#f06e90" />
          <circle r="7" fill="#ff9fb8" />
          <circle r="3" fill="#e5bf72" />
        </g>
      </svg>

      <svg
        viewBox="0 0 180 140"
        className="animate-leaf-sway absolute -top-2 -right-4 h-28 w-36 rotate-180 opacity-45 sm:h-36 sm:w-44"
        style={{ animationDelay: "-3.5s" }}
      >
        <path d="M10 130 C45 92 92 60 155 40" stroke="#316446" strokeWidth="3" fill="none" />
        <path d="M42 104 C28 72 52 46 80 54 C74 82 55 98 42 104 Z" fill="#3a7551" />
        <path d="M88 74 C102 42 134 34 152 50 C132 70 108 80 88 74 Z" fill="#4f9268" />
        <g transform="translate(64 84)">
          <circle r="15" fill="#e8587e" />
          <circle r="10" fill="#ff8ca9" />
          <circle r="5" fill="#ffc4d3" />
          <circle r="2.5" fill="#e8c37a" />
        </g>
      </svg>
    </div>
  );
}
