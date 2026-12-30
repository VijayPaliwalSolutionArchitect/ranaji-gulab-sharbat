"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, FileText } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { useApp } from "@/components/AppProviders";
import { formatINR } from "@/lib/format";

interface WholesalePayload {
  account: { companyName: string; country: string; tierCode: string; netTermsDays: number; currency: string; creditLimitMinor: number } | null;
  activeTier: { tierCode: string; label: string; discountBps: number; moqUnits: number };
  catalog: Array<{ sku: string; productName: string; label: string; d2cPricePaise: number; wholesalePricePaise: number; moqUnits: number; hsnCode: string }>;
}

interface RfqRow {
  id: string;
  referenceCode: string;
  companyName: string;
  marketCode: string;
  status: string;
  lines: Array<{ skuCode: string; quantity: number }>;
}

export default function WholesalePortalPage() {
  const { user, authLoading, showToast } = useApp();
  const [data, setData] = useState<WholesalePayload | null>(null);
  const [rfqs, setRfqs] = useState<RfqRow[]>([]);
  const [skuCode, setSkuCode] = useState("RNJ-GUL-500");
  const [quantity, setQuantity] = useState(36);
  const [marketCode, setMarketCode] = useState("AE");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!user || !["WHOLESALER", "ADMIN", "OPERATOR"].includes(user.role)) return;
    fetch("/api/wholesale/catalog").then((r) => (r.ok ? r.json() : null)).then(setData);
    fetch("/api/wholesale/rfq").then((r) => (r.ok ? r.json() : { rfqs: [] })).then((d: { rfqs: RfqRow[] }) => setRfqs(d.rfqs));
  }, [user]);

  async function submitRfq(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/wholesale/rfq", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        companyName: data?.account?.companyName || user?.name || "Wholesale Partner",
        marketCode,
        currency: data?.account?.currency || "AED",
        skuCode,
        quantity,
        notes,
      }),
    });
    const d = (await res.json()) as { rfq?: RfqRow; error?: string };
    if (res.ok && d.rfq) {
      setRfqs((prev) => [d.rfq!, ...prev]);
      showToast(`RFQ ${d.rfq.referenceCode} submitted!`);
      setNotes("");
    } else {
      showToast(d.error ?? "Check RFQ quantity (MOQ 12).");
    }
  }

  if (authLoading) return <div className="mx-auto max-w-5xl px-6 py-20 text-sm">Checking partner access…</div>;
  if (!user || !["WHOLESALER", "ADMIN", "OPERATOR"].includes(user.role)) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <Building2 className="mx-auto h-12 w-12 text-[var(--gold)]" />
        <h1 className="font-editorial mt-4 text-4xl text-[var(--wine)]">Wholesale &amp; Distributor Portal</h1>
        <p className="mt-2 text-xs text-[var(--ink-secondary)]">
          Sign in with the seeded B2B partner account (<code>wholesale@ranaji.example</code> / <code>RanajiB2B#2026</code>) or Admin to explore tiered pricing, MOQs, net-30 terms, and RFQs.
        </p>
        <Link href="/login" className="btn-wine mt-6">Partner Sign In</Link>
      </div>
    );
  }

  return (
    <>
      <PageHero
        tier="major"
        eyebrow="B2B-01..06 · Tier Pricing · MOQ · Net-30 Terms"
        title="Wholesale Portal"
        subtitle="Verified B2B partner pricing, MOQ allocations, net-30 terms, and export RFQ workflow."
      />
      <div className="sym-container-major">

      {data && (
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="mewar-card p-6 text-xs">
              <div className="font-semibold text-[var(--wine)]">{data.account?.companyName ?? user.name}</div>
              <p className="mt-1 text-[var(--ink-secondary)]">
                Tier: <strong>{data.activeTier.tierCode} — {data.activeTier.label}</strong> ({(data.activeTier.discountBps / 100).toFixed(0)}% off D2C) · MOQ: {data.activeTier.moqUnits} units · Net-{data.account?.netTermsDays ?? 30} Terms
              </p>
            </div>

            <div className="mewar-card overflow-x-auto p-6">
              <h2 className="font-editorial text-2xl text-[var(--wine)]">Tiered B2B Catalog</h2>
              <table className="mt-4 w-full text-left text-xs">
                <thead className="border-b border-[var(--line)] text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                  <tr>
                    <th className="py-2">SKU</th>
                    <th className="py-2">Product</th>
                    <th className="py-2">D2C Ref</th>
                    <th className="py-2">Your Tier Price</th>
                    <th className="py-2">MOQ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {data.catalog.map((c) => (
                    <tr key={c.sku}>
                      <td className="py-3 font-mono font-semibold">{c.sku}</td>
                      <td className="py-3">{c.productName} ({c.label})</td>
                      <td className="py-3 text-[var(--ink-secondary)] line-through">{formatINR(c.d2cPricePaise)}</td>
                      <td className="py-3 font-bold text-[var(--wine)]">{formatINR(c.wholesalePricePaise)}</td>
                      <td className="py-3">{c.moqUnits}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mewar-card p-6">
              <h2 className="flex items-center gap-2 font-editorial text-2xl text-[var(--wine)]">
                <FileText className="h-5 w-5 text-[var(--gold)]" /> Your RFQs
              </h2>
              {rfqs.length === 0 ? (
                <p className="mt-3 text-xs text-[var(--ink-secondary)]">No RFQs yet.</p>
              ) : (
                <div className="mt-3 space-y-2 text-xs">
                  {rfqs.map((r) => (
                    <div key={r.id} className="flex items-center justify-between border border-[var(--line)] p-3">
                      <div>
                        <span className="font-mono font-semibold">{r.referenceCode}</span> · {r.marketCode} · {r.lines.map((l) => `${l.quantity}× ${l.skuCode}`).join(", ")}
                      </div>
                      <span className="rounded-xs bg-[var(--bg-cream)] px-2 py-0.5 text-[10px] uppercase">{r.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <form onSubmit={submitRfq} className="mewar-card h-fit space-y-3 p-6 text-xs lg:col-span-5">
            <h2 className="font-editorial text-2xl text-[var(--wine)]">Request Export Quote (RFQ)</h2>
            <select value={skuCode} onChange={(e) => setSkuCode(e.target.value)} className="field-input !py-2">
              {data.catalog.map((c) => (
                <option key={c.sku} value={c.sku}>{c.sku} — {c.productName}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min={12} required value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} placeholder="Qty (min 12)" className="field-input !py-2" />
              <select value={marketCode} onChange={(e) => setMarketCode(e.target.value)} className="field-input !py-2">
                {["AE", "SG", "GB", "DE", "AU", "US", "MX", "IN"].map((m) => (
                  <option key={m} value={m}>Market: {m}</option>
                ))}
              </select>
            </div>
            <textarea rows={3} placeholder="Destination port, private label notes, CoO needs…" value={notes} onChange={(e) => setNotes(e.target.value)} className="field-input" />
            <button type="submit" className="btn-gold w-full">Submit RFQ</button>
          </form>
        </div>
      )}
      </div>
    </>
  );
}
