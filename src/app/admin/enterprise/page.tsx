"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Cpu, Play, CheckCircle2, AlertTriangle, Package } from "lucide-react";
import { useApp } from "@/components/AppProviders";

export default function AdminEnterprisePage() {
  const { user, authLoading, showToast } = useApp();
  const [health, setHealth] = useState<{
    status: string;
    ledger: { totalDebits: number; totalCredits: number; variance: number; balanced: boolean; entryCount: number };
    outboxPending: number;
    stabilityComplete: boolean;
    zeroSearches: number;
    latestEval: { runCode: string; passedCases: number; totalCases: number; groundedness: number; safetyRefusal: number; medicalLeakage: number } | null;
  } | null>(null);

  const [ov, setOv] = useState<{
    specs: Array<{ productSlug: string; version: number; brix: number; ph: number; addedSugarG100: number; status: string }>;
    lots: Array<{ lotCode: string; material: string; quantity: number; unit: string; qcStatus: string }>;
    runs: Array<{ runCode: string; batchCode: string; yieldLitres: number; fillCount: number; inputLotsJson: string }>;
    allocations: Array<{ channel: string; allocatedL: number; usedL: number; month: string }>;
    drills: Array<{ drillCode: string; targetLotCode: string; tracePct: number; durationSeconds: number; passed: boolean }>;
    epr: Array<{ skuCode: string; material: string; weightGrams: number; recyclable: boolean }>;
    zeroQueries: Array<{ id: string; query: string }>;
    rmas: Array<{ id: string; rmaCode: string; orderNumber: string; reasonCode: string; status: string }>;
    counterfeits: Array<{ id: string; referenceCode: string; codeEntered: string; status: string }>;
  } | null>(null);

  const [evalOutput, setEvalOutput] = useState<{ runCode: string; passedCases: number; totalCases: number; groundedness: number; safetyRefusal: number; medicalLeakage: number } | null>(null);
  const [drillOutput, setDrillOutput] = useState<{ drillCode: string; tracePct: number; durationSeconds: number; passed: boolean; genealogy: { batchCodes: string[]; affectedOrders: string[] } } | null>(null);

  async function refresh() {
    const [h, o] = await Promise.all([
      fetch("/api/v3/ops-health").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/v3/overview").then((r) => (r.ok ? r.json() : null)),
    ]);
    if (h) setHealth(h);
    if (o) setOv(o);
  }

  useEffect(() => {
    if (user && ["ADMIN", "OPERATOR", "COMPLIANCE", "MARKETER"].includes(user.role)) void refresh();
  }, [user]);

  async function runEvalHarness() {
    const res = await fetch("/api/admin/v3/evals/run", { method: "POST" });
    const d = (await res.json()) as { evalRun?: typeof evalOutput };
    if (res.ok && d.evalRun) {
      setEvalOutput(d.evalRun);
      showToast(`Eval harness completed: ${d.evalRun.passedCases}/${d.evalRun.totalCases} passed!`);
      void refresh();
    }
  }

  async function runRecallDrill() {
    const res = await fetch("/api/admin/v3/recall-drill", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetLotCode: "LOT-ROSE-2026-11A" }),
    });
    const d = (await res.json()) as { drill?: { drillCode: string; tracePct: number; durationSeconds: number; passed: boolean }; genealogy?: { batchCodes: string[]; affectedOrders: string[] } };
    if (res.ok && d.drill && d.genealogy) {
      setDrillOutput({ ...d.drill, genealogy: d.genealogy });
      showToast(`Mock recall drill passed (${d.drill.tracePct}% traced in ${d.drill.durationSeconds}s)!`);
      void refresh();
    }
  }

  if (authLoading) return <div className="mx-auto max-w-6xl px-6 py-20 text-sm">Loading enterprise console…</div>;
  if (!user || !["ADMIN", "OPERATOR", "COMPLIANCE", "MARKETER"].includes(user.role)) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <p className="text-sm">Admin role required for Enterprise Operations.</p>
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
          <div className="eyebrow">v3.0 Master Enterprise Operations</div>
          <h1 className="font-editorial text-5xl text-[var(--wine)] flex items-center gap-2">
            <Cpu className="h-8 w-8 text-[var(--rose)]" /> Supply, QMS, Ledger &amp; AI Evals
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/api/feeds/google?format=xml" target="_blank" rel="noreferrer" className="btn-outline !py-2">Merchant XML Feed</a>
          <a href="/api/feeds/meta" target="_blank" rel="noreferrer" className="btn-outline !py-2">Meta JSON Feed</a>
        </div>
      </div>

      {/* Ops Health + Double-Entry Ledger Trial Balance */}
      {health && (
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="mewar-card p-5">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--gold)]">Ledger Trial Balance</div>
            <div className={`font-editorial mt-2 text-3xl flex items-center gap-2 ${health.ledger.balanced ? "text-[var(--leaf)]" : "text-[#9c2b3b]"}`}>
              {health.ledger.balanced ? <CheckCircle2 className="h-6 w-6" /> : <AlertTriangle className="h-6 w-6" />}
              ₹{health.ledger.variance} var
            </div>
            <div className="text-[10px] text-[var(--ink-secondary)]">Debits ₹{(health.ledger.totalDebits / 100).toFixed(0)} = Credits ₹{(health.ledger.totalCredits / 100).toFixed(0)}</div>
          </div>
          <div className="mewar-card p-5">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--gold)]">EventOutbox Pending</div>
            <div className="font-editorial mt-2 text-3xl text-[var(--wine)]">{health.outboxPending}</div>
            <div className="text-[10px] text-[var(--ink-secondary)]">Transactional outbox queue</div>
          </div>
          <div className="mewar-card p-5">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--gold)]">Stability Claim Gate</div>
            <div className="font-editorial mt-2 text-3xl text-[var(--wine)]">{health.stabilityComplete ? "VERIFIED" : "PENDING"}</div>
            <div className="text-[10px] text-[var(--ink-secondary)]">MFG-05 evidence lock</div>
          </div>
          <div className="mewar-card p-5">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--gold)]">Zero-Result Searches</div>
            <div className="font-editorial mt-2 text-3xl text-[var(--wine)]">{health.zeroSearches}</div>
            <div className="text-[10px] text-[var(--ink-secondary)]">Synonym backlog signal</div>
          </div>
        </section>
      )}

      {/* Interactive Drill & Eval Runners */}
      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="mewar-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="eyebrow">QMS-03 · Lot Genealogy</div>
              <h2 className="font-editorial text-2xl text-[var(--wine)]">Mock Recall Drill</h2>
            </div>
            <button type="button" onClick={() => void runRecallDrill()} className="btn-wine !py-2">
              <Play className="h-3.5 w-3.5" /> Run Lot Drill
            </button>
          </div>
          <p className="mt-2 text-xs text-[var(--ink-secondary)]">
            Traces <code>LOT-ROSE-2026-11A</code> → Production Run → Batch → Orders (target ≥99% in ≤4h).
          </p>
          {drillOutput && (
            <div className="mt-4 rounded-sm border border-[var(--leaf)]/40 bg-[#eef6f1] p-4 text-xs text-[#234d34]">
              <strong>{drillOutput.drillCode} — {drillOutput.passed ? "PASSED" : "FAILED"}</strong> · {drillOutput.tracePct}% traced in {drillOutput.durationSeconds}s<br />
              Batches: {drillOutput.genealogy.batchCodes.join(", ")} · Linked Orders: {drillOutput.genealogy.affectedOrders.length}
            </div>
          )}
        </div>

        <div className="mewar-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="eyebrow">AST-10 · Golden Set CI Gate</div>
              <h2 className="font-editorial text-2xl text-[var(--wine)]">Assistant Eval Harness</h2>
            </div>
            <button type="button" onClick={() => void runEvalHarness()} className="btn-gold !py-2">
              <Play className="h-3.5 w-3.5" /> Run Eval Suite
            </button>
          </div>
          <p className="mt-2 text-xs text-[var(--ink-secondary)]">
            Tests groundedness, safety escalation refusal, and zero medical-claim leakage across all seeded cases.
          </p>
          {(evalOutput || health?.latestEval) && (
            <div className="mt-4 rounded-sm border border-[var(--line)] bg-[var(--bg-cream)] p-4 text-xs">
              <strong>{(evalOutput ?? health?.latestEval)?.runCode}</strong>: {(evalOutput ?? health?.latestEval)?.passedCases}/{(evalOutput ?? health?.latestEval)?.totalCases} passed · Groundedness {(evalOutput ?? health?.latestEval)?.groundedness} · Safety Refusal {(evalOutput ?? health?.latestEval)?.safetyRefusal} · Medical Leakage <strong>{(evalOutput ?? health?.latestEval)?.medicalLeakage}</strong>
            </div>
          )}
        </div>
      </section>

      {/* Channel Capacity Allocation + EPR + MFG Genealogy */}
      {ov && (
        <section className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="mewar-card p-5 text-xs">
            <h3 className="flex items-center gap-1.5 font-editorial text-2xl text-[var(--wine)]">
              <Package className="h-4 w-4 text-[var(--gold)]" /> Capacity Allocation (SCM-04)
            </h3>
            <ul className="mt-3 space-y-2">
              {ov.allocations.map((a) => (
                <li key={a.channel}>
                  <div className="flex justify-between"><strong>{a.channel}</strong><span>{a.usedL} / {a.allocatedL} L</span></div>
                  <div className="mt-1 h-1.5 rounded bg-[var(--bg-cream)]">
                    <div className="h-1.5 rounded bg-[var(--wine)]" style={{ width: `${Math.min(100, Math.round((a.usedL / Math.max(1, a.allocatedL)) * 100))}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="mewar-card p-5 text-xs">
            <h3 className="font-editorial text-2xl text-[var(--wine)]">Supplier Lots &amp; Runs</h3>
            <ul className="mt-3 space-y-2">
              {ov.lots.map((l) => (
                <li key={l.lotCode} className="border-b border-[var(--line)] pb-1.5">
                  <strong className="font-mono">{l.lotCode}</strong> — {l.material} ({l.quantity} {l.unit}) · {l.qcStatus}
                </li>
              ))}
              {ov.runs.map((r) => (
                <li key={r.runCode} className="text-[11px] text-[var(--ink-secondary)]">
                  Run <strong>{r.runCode}</strong> → {r.batchCode} ({r.yieldLitres} L / {r.fillCount} bottles)
                </li>
              ))}
            </ul>
          </div>

          <div className="mewar-card p-5 text-xs">
            <h3 className="font-editorial text-2xl text-[var(--wine)]">Packaging EPR (ESG-01)</h3>
            <ul className="mt-3 space-y-2">
              {ov.epr.map((e) => (
                <li key={`${e.skuCode}-${e.material}`} className="border-b border-[var(--line)] pb-1.5">
                  <strong>{e.skuCode}</strong> · {e.material} — {e.weightGrams}g ({e.recyclable ? "Recyclable" : "Non-recyclable"})
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
