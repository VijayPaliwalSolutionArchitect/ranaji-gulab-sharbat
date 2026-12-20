"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calculator, ArrowLeft } from "lucide-react";
import { formatINR } from "@/lib/format";

export default function PourCostPage() {
  const [bottleCostRupees, setBottleCostRupees] = useState(779); // T2 approx
  const [bottleMl, setBottleMl] = useState(500);
  const [pourMl, setPourMl] = useState(30);
  const [menuPriceRupees, setMenuPriceRupees] = useState(240);

  const serves = Math.floor(bottleMl / Math.max(1, pourMl));
  const costPerServe = bottleCostRupees / Math.max(1, serves);
  const revenuePerBottle = serves * menuPriceRupees;
  const grossMarginPct = menuPriceRupees > 0 ? ((menuPriceRupees - costPerServe) / menuPriceRupees) * 100 : 0;

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <Link href="/wholesale" className="inline-flex items-center gap-1.5 text-xs text-[var(--gold)] uppercase tracking-wider">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Wholesale Portal
      </Link>
      <div className="eyebrow mt-4">HOS-01 · Hospitality B2B Value Tool</div>
      <h1 className="font-editorial mt-2 text-5xl text-[var(--wine)] flex items-center gap-2">
        <Calculator className="h-8 w-8 text-[var(--rose)]" /> Pour-Cost &amp; Margin Calculator
      </h1>
      <p className="mt-2 text-xs text-[var(--ink-secondary)]">
        Plan mocktail or welcome-drink economics per 500 ml bottle. Numbers are planning estimates excluding ice/garnish/milk/staff overhead.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="mewar-card space-y-4 p-6 text-xs">
          <div>
            <label className="font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">Wholesale Bottle Cost (₹)</label>
            <input type="number" value={bottleCostRupees} onChange={(e) => setBottleCostRupees(Number(e.target.value))} className="field-input mt-1" />
          </div>
          <div>
            <label className="font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">Bottle Size (ml)</label>
            <input type="number" value={bottleMl} onChange={(e) => setBottleMl(Number(e.target.value))} className="field-input mt-1" />
          </div>
          <div>
            <label className="font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">Pour Per Glass (ml)</label>
            <input type="number" value={pourMl} onChange={(e) => setPourMl(Number(e.target.value))} className="field-input mt-1" />
          </div>
          <div>
            <label className="font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">Menu Selling Price (₹ / glass)</label>
            <input type="number" value={menuPriceRupees} onChange={(e) => setMenuPriceRupees(Number(e.target.value))} className="field-input mt-1" />
          </div>
        </div>

        <div className="mewar-card flex flex-col justify-center space-y-5 bg-[var(--bg-cream)] p-7">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--gold)]">Servings Per Bottle</div>
            <div className="font-editorial text-4xl text-[var(--wine)]">{serves} glasses</div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--gold)]">Concentrate Pour Cost</div>
            <div className="font-editorial text-4xl text-[var(--wine)]">{formatINR(Math.round(costPerServe * 100))} / serve</div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--gold)]">Gross Revenue Per Bottle</div>
            <div className="font-editorial text-4xl text-[var(--leaf)]">{formatINR(revenuePerBottle * 100)}</div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--gold)]">Est. Pour Margin</div>
            <div className="font-editorial text-4xl text-[var(--wine)]">{grossMarginPct.toFixed(1)}%</div>
          </div>
        </div>
      </div>
    </div>
  );
}
