"use client";

import React, { useState } from "react";
import { RotateCcw, CheckCircle2 } from "lucide-react";

export default function ReturnsWizardPage() {
  const [form, setForm] = useState({
    orderNumber: "",
    email: "",
    reasonCode: "DAMAGED",
    description: "",
    skuCode: "RNJ-GUL-500",
    quantity: 1,
  });
  const [rmaCode, setRmaCode] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/returns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const d = (await res.json()) as { rma?: { rmaCode: string } };
    if (res.ok && d.rma) setRmaCode(d.rma.rmaCode);
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <div className="eyebrow">ORD-02 · Post-Purchase Self-Serve</div>
      <h1 className="font-editorial mt-2 text-5xl text-[var(--wine)]">Returns &amp; RMA Wizard</h1>
      <p className="mt-2 text-xs leading-6 text-[var(--ink-secondary)]">
        Consumable food items are eligible for replacement or refund for transit damage, leaking tamper seals, wrong item, or verified quality issues.
      </p>

      {rmaCode ? (
        <div className="mewar-card mt-8 p-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[var(--leaf)]" />
          <h2 className="font-editorial mt-3 text-3xl text-[var(--wine)]">Return Request Logged</h2>
          <p className="mt-2 font-mono text-sm font-bold">{rmaCode}</p>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">Our care team will review and issue refund or replacement updates.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="mewar-card mt-8 space-y-4 p-7 text-xs">
          <div className="grid gap-3 sm:grid-cols-2">
            <input required placeholder="Order Number (e.g. RNJ-...)" value={form.orderNumber} onChange={(e) => setForm({ ...form, orderNumber: e.target.value })} className="field-input !py-2.5" />
            <input type="email" required placeholder="Order Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="field-input !py-2.5" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <select value={form.reasonCode} onChange={(e) => setForm({ ...form, reasonCode: e.target.value })} className="field-input !py-2.5">
              <option value="DAMAGED">Damaged in Transit</option>
              <option value="LEAK">Broken Seal / Leaking</option>
              <option value="WRONG_ITEM">Wrong Item Received</option>
              <option value="QUALITY">Quality / Taste Concern</option>
            </select>
            <input type="number" min={1} max={10} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} className="field-input !py-2.5" />
          </div>
          <textarea required rows={3} placeholder="Describe the issue clearly (include batch code if visible)…" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="field-input" />
          <button type="submit" className="btn-wine w-full">
            <RotateCcw className="h-4 w-4" /> Submit Return Request (RMA)
          </button>
        </form>
      )}
    </div>
  );
}
