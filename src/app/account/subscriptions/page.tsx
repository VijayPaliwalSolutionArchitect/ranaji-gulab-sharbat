"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Repeat } from "lucide-react";
import { useApp } from "@/components/AppProviders";
import { formatDate, formatINR } from "@/lib/format";

interface SubRow {
  id: string;
  referenceCode: string;
  intervalDays: number;
  status: string;
  nextChargeAt: string;
  items: Array<{ productName: string; skuCode: string; quantity: number; unitPriceMinor: number }>;
}

export default function SubscriptionsPage() {
  const { user, authLoading, showToast } = useApp();
  const [subs, setSubs] = useState<SubRow[]>([]);
  const [intervalDays, setIntervalDays] = useState("30");

  async function load() {
    const r = await fetch("/api/account/subscriptions");
    if (r.ok) {
      const d = (await r.json()) as { subscriptions: SubRow[] };
      setSubs(d.subscriptions);
    }
  }

  useEffect(() => {
    if (user) void load();
  }, [user]);

  async function createSub() {
    const res = await fetch("/api/account/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skuCode: "RNJ-GUL-500", intervalDays, quantity: 1 }),
    });
    const d = (await res.json()) as { error?: string };
    if (res.ok) {
      showToast("Subscribe & Save activated (10% off)!");
      void load();
    } else {
      showToast(d.error ?? "Could not start subscription.");
    }
  }

  async function act(id: string, action: "SKIP" | "PAUSE" | "RESUME" | "CANCEL") {
    const res = await fetch(`/api/account/subscriptions/${id}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      showToast(`Subscription updated (${action}).`);
      void load();
    }
  }

  if (authLoading) return <div className="mx-auto max-w-4xl px-6 py-20 text-sm">Loading subscriptions…</div>;
  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="font-editorial text-4xl text-[var(--wine)]">Subscribe &amp; Save</h1>
        <p className="mt-2 text-xs text-[var(--ink-secondary)]">Sign in to manage recurring deliveries.</p>
        <Link href="/login" className="btn-wine mt-6">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <div className="eyebrow">SUB-01..05 · Capacity-Gated Recurring Orders</div>
      <h1 className="font-editorial mt-2 text-5xl text-[var(--wine)]">Subscribe &amp; Save (10% Off)</h1>
      <p className="mt-2 text-xs text-[var(--ink-secondary)]">
        Never run out of Chaitri Gulab. Subscription slots are gated against our &lt;100 L/month pilot capacity so we never oversell.
      </p>

      <div className="mewar-card mt-8 flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="flex items-center gap-3">
          <Repeat className="h-6 w-6 text-[var(--wine)]" />
          <div>
            <div className="font-editorial text-2xl text-[var(--wine)]">Chaitri Gulab · 500 ml</div>
            <div className="text-xs text-[var(--ink-secondary)]">₹899 / delivery (10% Subscribe &amp; Save on ₹999 hypothesis)</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select value={intervalDays} onChange={(e) => setIntervalDays(e.target.value)} className="field-input !py-2 text-xs w-36">
            <option value="30">Every 30 days</option>
            <option value="45">Every 45 days</option>
            <option value="60">Every 60 days</option>
          </select>
          <button type="button" onClick={() => void createSub()} className="btn-gold !py-2.5">
            Subscribe
          </button>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        {subs.length === 0 ? (
          <p className="text-xs text-[var(--ink-secondary)]">No active subscriptions yet.</p>
        ) : (
          subs.map((s) => (
            <div key={s.id} className="mewar-card flex flex-wrap items-center justify-between gap-4 p-5 text-xs">
              <div>
                <div className="font-mono font-semibold">{s.referenceCode} · <span className="text-[var(--wine)]">{s.status}</span></div>
                <div className="mt-1">
                  {s.items.map((i) => `${i.quantity}× ${i.productName} (${formatINR(i.unitPriceMinor)})`).join(", ")} · Every {s.intervalDays} days
                </div>
                <div className="text-[10px] text-[var(--ink-secondary)]">Next dispatch: {formatDate(s.nextChargeAt)}</div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => void act(s.id, "SKIP")} className="btn-outline !py-1.5 !px-3 !text-[10px]">Skip</button>
                {s.status === "ACTIVE" ? (
                  <button type="button" onClick={() => void act(s.id, "PAUSE")} className="btn-outline !py-1.5 !px-3 !text-[10px]">Pause</button>
                ) : s.status === "PAUSED" ? (
                  <button type="button" onClick={() => void act(s.id, "RESUME")} className="btn-wine !py-1.5 !px-3 !text-[10px]">Resume</button>
                ) : null}
                {s.status !== "CANCELLED" && (
                  <button type="button" onClick={() => void act(s.id, "CANCEL")} className="btn-outline !py-1.5 !px-3 !text-[10px]">Cancel</button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
