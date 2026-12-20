import React from "react";
import Link from "next/link";
import { Zap } from "lucide-react";

export const metadata = { title: "Lite Mode — Ultra-Fast Storefront" };

export default function LiteModePage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <div className="eyebrow flex items-center gap-1.5"><Zap className="h-3.5 w-3.5" /> UX-15 · Low-Bandwidth Mode</div>
      <h1 className="font-editorial mt-2 text-5xl text-[var(--wine)]">RANAJI Lite</h1>
      <p className="mt-3 text-sm leading-7 text-[var(--ink-secondary)]">
        Designed for slow 2G/3G networks, older phones, and data-saver browsing: zero WebGL 3D, zero heavy animations, instant access to core ordering and bottle verification.
      </p>
      <div className="mt-8 grid gap-3">
        {[
          { href: "/product/chaitri-gulab", label: "Chaitri Gulab · 500 ml (₹999 Indicative)" },
          { href: "/shop", label: "Shop All Formats" },
          { href: "/trace", label: "Verify a Bottle (Manual Batch Code)" },
          { href: "/returns", label: "Start Return / RMA" },
          { href: "/grievance", label: "Grievance Officer & Support" },
        ].map((item) => (
          <Link key={item.href} href={item.href} className="mewar-card flex items-center justify-between p-4 text-sm font-semibold text-[var(--wine)]">
            <span>{item.label}</span>
            <span>→</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
