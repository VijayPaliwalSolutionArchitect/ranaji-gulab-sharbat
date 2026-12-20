"use client";

import React, { useState } from "react";
import { ShieldAlert, CheckCircle2 } from "lucide-react";

export default function CounterfeitReportPage() {
  const [form, setForm] = useState({ codeEntered: "", city: "", reporterEmail: "", notes: "" });
  const [ref, setRef] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/counterfeit/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const d = (await res.json()) as { referenceCode?: string };
    if (res.ok && d.referenceCode) setRef(d.referenceCode);
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <div className="eyebrow">TRC-10 · Brand Protection</div>
      <h1 className="font-editorial mt-2 text-5xl text-[var(--wine)]">Report a Suspicious Bottle</h1>
      <p className="mt-2 text-xs text-[var(--ink-secondary)]">
        If a QR code failed verification, showed an unexpected batch, or the tamper seal appeared altered, submit details here for immediate QA investigation.
      </p>

      {ref ? (
        <div className="mewar-card mt-8 p-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[var(--leaf)]" />
          <h2 className="font-editorial mt-3 text-3xl text-[var(--wine)]">Report Filed</h2>
          <p className="mt-2 font-mono text-sm font-bold">{ref}</p>
        </div>
      ) : (
        <form onSubmit={submit} className="mewar-card mt-8 space-y-4 p-7 text-xs">
          <input required placeholder="Batch or QR code on bottle *" value={form.codeEntered} onChange={(e) => setForm({ ...form, codeEntered: e.target.value })} className="field-input !py-2.5" />
          <div className="grid gap-3 sm:grid-cols-2">
            <input placeholder="City purchased (optional)" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="field-input !py-2.5" />
            <input type="email" placeholder="Your email (optional follow-up)" value={form.reporterEmail} onChange={(e) => setForm({ ...form, reporterEmail: e.target.value })} className="field-input !py-2.5" />
          </div>
          <textarea required rows={3} placeholder="Describe what looked unusual (label, seal, QR scan warning, store name)…" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="field-input" />
          <button type="submit" className="btn-wine w-full">
            <ShieldAlert className="h-4 w-4" /> Submit Brand-Protection Report
          </button>
        </form>
      )}
    </div>
  );
}
