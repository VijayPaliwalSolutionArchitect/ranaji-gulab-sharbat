"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Globe, ArrowLeft, ShieldAlert, TrendingUp, Tag } from "lucide-react";
import { useApp } from "@/components/AppProviders";

interface FxRow {
  marketCode: string;
  marketName: string;
  flag: string;
  currency: string;
  priceLocal: string;
  priceInrEquiv: number;
  cogsInr: number;
  marginInr: number;
  marginPct: number;
  status: string;
}

interface LabelPreview {
  labelCode: string;
  marketName: string;
  regulationRef: string;
  productTitle: string;
  originStatement: string;
  languages: string[];
  netQuantity: string;
  nutritionFormat: string;
  allergenRule: string;
  sugarWarningLabel: string | null;
  warningSeals: string[];
  activeBadges: string[];
  hiddenOrPendingBadges: string[];
  operatorAddressNote: string;
}

export default function AdminInternationalPage() {
  const { user, authLoading } = useApp();
  const [shockPct, setShockPct] = useState(0);
  const [fxRows, setFxRows] = useState<FxRow[]>([]);
  const [labelCode, setLabelCode] = useState("MX");
  const [copyToLint, setCopyToLint] = useState("Luminous rose sharbat concentrate crafted in Nathdwara.");
  const [labelPreview, setLabelPreview] = useState<LabelPreview | null>(null);
  const [claimsCheck, setClaimsCheck] = useState<{ passed: boolean; violations: string[] } | null>(null);
  const [intl, setIntl] = useState<{
    warehouses: Array<{ code: string; name: string; city: string; role: string }>;
    docs: Array<{ id: string; marketCode: string; title: string; authority: string; status: string }>;
    experiments: Array<{ key: string; name: string; status: string; guardrail: string }>;
  } | null>(null);

  useEffect(() => {
    if (!user || !["ADMIN", "OPERATOR", "COMPLIANCE", "MARKETER"].includes(user.role)) return;
    fetch(`/api/admin/fx/margin-simulator?shock=${shockPct}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { rows?: FxRow[] } | null) => {
        if (d?.rows) setFxRows(d.rows);
      });
  }, [user, shockPct]);

  useEffect(() => {
    if (!user || !["ADMIN", "OPERATOR", "COMPLIANCE", "MARKETER"].includes(user.role)) return;
    fetch("/api/admin/intl").then((r) => (r.ok ? r.json() : null)).then(setIntl);
  }, [user]);

  async function runLabelPreview() {
    const res = await fetch("/api/admin/labels/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ labelCode, copyToLint }),
    });
    if (res.ok) {
      const d = (await res.json()) as { label: LabelPreview; claimsCheck: { passed: boolean; violations: string[] } | null };
      setLabelPreview(d.label);
      setClaimsCheck(d.claimsCheck);
    }
  }

  useEffect(() => {
    if (user && ["ADMIN", "OPERATOR", "COMPLIANCE", "MARKETER"].includes(user.role)) {
      void runLabelPreview();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, labelCode]);

  if (authLoading) return <div className="mx-auto max-w-6xl px-6 py-20 text-sm">Loading international hub…</div>;
  if (!user || !["ADMIN", "OPERATOR", "COMPLIANCE", "MARKETER"].includes(user.role)) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <p className="text-sm">Admin/Compliance role required.</p>
        <Link href="/login" className="btn-wine mt-4">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-xs text-[var(--gold)] uppercase tracking-wider">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Admin Console
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">v2.0 Global Command Hub</div>
          <h1 className="font-editorial text-5xl text-[var(--wine)] flex items-center gap-2">
            <Globe className="h-9 w-9 text-[var(--rose)]" /> International Ops &amp; Compliance
          </h1>
        </div>
      </div>

      {/* 1. FX & Margin Simulator */}
      <section className="mewar-card mt-8 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="flex items-center gap-2 font-editorial text-3xl text-[var(--wine)]">
            <TrendingUp className="h-5 w-5 text-[var(--gold)]" /> FX &amp; Margin Simulator (ADM-03)
          </h2>
          <div className="flex items-center gap-3 text-xs">
            <label>FX Shock: <strong>{shockPct > 0 ? `+${shockPct}%` : `${shockPct}%`}</strong></label>
            <input type="range" min={-30} max={30} value={shockPct} onChange={(e) => setShockPct(Number(e.target.value))} />
          </div>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--line)] text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
              <tr>
                <th className="py-2">Market</th>
                <th className="py-2">Human-Set Price</th>
                <th className="py-2">INR Equiv</th>
                <th className="py-2">Est. COGS</th>
                <th className="py-2">Margin</th>
                <th className="py-2">Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {fxRows.map((r) => (
                <tr key={r.marketCode}>
                  <td className="py-2.5 font-semibold">{r.flag} {r.marketName}</td>
                  <td className="py-2.5 font-mono">{r.priceLocal}</td>
                  <td className="py-2.5">₹{r.priceInrEquiv}</td>
                  <td className="py-2.5">₹{r.cogsInr}</td>
                  <td className="py-2.5 font-semibold">₹{r.marginInr} ({r.marginPct}%)</td>
                  <td className="py-2.5">
                    <span className={`rounded-xs px-2 py-0.5 text-[10px] font-semibold uppercase ${r.status === "HEALTHY" ? "bg-[#e7f3eb] text-[#235436]" : "bg-[#fceced] text-[#8d1f30]"}`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Per-Market Food Label Generator + Claims Linter */}
      <section className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="mewar-card p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-editorial text-3xl text-[var(--wine)]">
              <Tag className="h-5 w-5 text-[var(--gold)]" /> Label Profile Generator (INT-10..16)
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {["IN", "GCC", "SG", "EU", "AU", "US", "MX"].map((c) => (
                <button key={c} type="button" onClick={() => setLabelCode(c)} className={`rounded-xs border px-2.5 py-1 text-[10px] font-bold uppercase cursor-pointer ${labelCode === c ? "border-[var(--wine)] bg-[var(--wine)] text-white" : "border-[var(--line)]"}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>

          {labelPreview && (
            <div className="mt-5 rounded-sm border-2 border-[var(--ink-primary)] bg-white p-6 text-xs text-[#1f1719]">
              <div className="flex items-start justify-between border-b border-black pb-2">
                <div>
                  <div className="font-editorial text-2xl">{labelPreview.productTitle}</div>
                  <div className="text-[10px] uppercase">{labelPreview.regulationRef} · Net Qty: <strong>{labelPreview.netQuantity}</strong></div>
                </div>
                <span className="rounded bg-[#a8244b] px-2 py-0.5 text-[10px] font-bold text-white">{labelPreview.labelCode}</span>
              </div>

              {labelPreview.warningSeals.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {labelPreview.warningSeals.map((seal) => (
                    <span key={seal} className="rounded-sm bg-black px-3 py-1.5 text-[11px] font-black tracking-wide text-white uppercase">
                      ⚠ {seal}
                    </span>
                  ))}
                </div>
              )}

              <dl className="mt-4 space-y-1.5 text-[11px]">
                <div><dt className="inline font-bold">Languages: </dt><dd className="inline">{labelPreview.languages.join(", ")}</dd></div>
                <div><dt className="inline font-bold">Nutrition Panel: </dt><dd className="inline">{labelPreview.nutritionFormat}</dd></div>
                <div><dt className="inline font-bold">Allergens: </dt><dd className="inline">{labelPreview.allergenRule}</dd></div>
                <div><dt className="inline font-bold">Origin: </dt><dd className="inline">{labelPreview.originStatement}</dd></div>
                <div><dt className="inline font-bold">Operator Note: </dt><dd className="inline">{labelPreview.operatorAddressNote}</dd></div>
                <div><dt className="inline font-bold">Auto-Hidden Pending Badges: </dt><dd className="inline text-[#8a3548]">{labelPreview.hiddenOrPendingBadges.join(" · ") || "None"}</dd></div>
              </dl>
            </div>
          )}
        </div>

        <div className="mewar-card p-6 lg:col-span-5">
          <h2 className="flex items-center gap-2 font-editorial text-2xl text-[var(--wine)]">
            <ShieldAlert className="h-5 w-5 text-[var(--wine)]" /> Claims Linter (INT-18)
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            Blocks forbidden health/medical language (cure, treat, diabetes, immunity, detox, miracle…).
          </p>
          <textarea rows={4} value={copyToLint} onChange={(e) => setCopyToLint(e.target.value)} className="field-input mt-3 text-xs" />
          <button type="button" onClick={() => void runLabelPreview()} className="btn-wine mt-3 w-full !py-2">
            Run Claims Lint Check
          </button>
          {claimsCheck && (
            <div className={`mt-3 rounded-sm border p-3 text-xs ${claimsCheck.passed ? "border-[var(--leaf)]/50 bg-[#eef6f1] text-[#234d34]" : "border-[#c44558] bg-[#fceced] text-[#8d1f30]"}`}>
              {claimsCheck.passed
                ? "PASSED — Zero forbidden health or therapeutic claims detected."
                : `BLOCKED — Forbidden terms found: ${claimsCheck.violations.join(", ")}`}
            </div>
          )}
        </div>
      </section>

      {/* 3. Warehouses, Compliance Vault & Experiments */}
      {intl && (
        <section className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="mewar-card p-5 text-xs">
            <h3 className="font-editorial text-2xl text-[var(--wine)]">Warehouses (FUL-01)</h3>
            <ul className="mt-3 space-y-2">
              {intl.warehouses.map((w) => (
                <li key={w.code} className="border-b border-[var(--line)] pb-1.5">
                  <strong>{w.code}</strong> — {w.name} ({w.role})
                </li>
              ))}
            </ul>
          </div>
          <div className="mewar-card p-5 text-xs">
            <h3 className="font-editorial text-2xl text-[var(--wine)]">Compliance Vault</h3>
            <ul className="mt-3 space-y-2">
              {intl.docs.map((d) => (
                <li key={d.id} className="border-b border-[var(--line)] pb-1.5">
                  <strong>{d.marketCode}</strong> · {d.title} <span className="text-[10px] text-[var(--gold)]">({d.status})</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mewar-card p-5 text-xs">
            <h3 className="font-editorial text-2xl text-[var(--wine)]">Experiments (MKT-09)</h3>
            <ul className="mt-3 space-y-2">
              {intl.experiments.map((ex) => (
                <li key={ex.key} className="border-b border-[var(--line)] pb-1.5">
                  <strong>{ex.name}</strong> <span className="text-[10px] text-[var(--leaf)]">({ex.status})</span>
                  <div className="text-[10px] text-[var(--ink-secondary)]">Guardrail: {ex.guardrail}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
