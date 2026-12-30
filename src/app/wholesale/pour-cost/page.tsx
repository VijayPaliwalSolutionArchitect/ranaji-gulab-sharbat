"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calculator } from "lucide-react";
import { PageHero } from "@/components/PageHero";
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
    <>
      <PageHero
        tier="internal"
        backHref="/wholesale"
        backLabel="Back to Wholesale Portal"
        eyebrow="HOS-01 · Hospitality B2B Value Tool"
        title="Pour-Cost & Margin Calculator"
        subtitle="Plan mocktail or welcome-drink economics per 500 ml bottle. Numbers are planning estimates excluding ice/garnish/milk/staff overhead."
      />
      <div className="sym-container-internal">
      <div className="grid gap-6 md:grid-cols-2">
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
    </>
  );
}
