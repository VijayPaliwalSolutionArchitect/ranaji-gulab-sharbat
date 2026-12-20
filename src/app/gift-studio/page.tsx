"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Gift, CheckCircle2 } from "lucide-react";
import { BottleFallback } from "@/components/BottleFallback";
import { formatINR } from "@/lib/format";

export default function GiftStudioPage() {
  const [form, setForm] = useState({
    senderName: "",
    recipientName: "",
    recipientEmail: "",
    giftMessage: "Warm rose wishes from Nathdwara!",
    ribbonStyle: "Chaitri Rose Silk",
    bottleCount: 1,
  });
  const [result, setResult] = useState<{ token: string; recipientUrl: string } | null>(null);

  const unitPrice = 129900;
  const total = unitPrice * form.bottleCount;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/gift/create-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const d = (await res.json()) as { token?: string; recipientUrl?: string };
    if (res.ok && d.token && d.recipientUrl) {
      setResult({ token: d.token, recipientUrl: d.recipientUrl });
    }
  }

  return (
    <>
      <div className="mewar-hero-bg py-16 text-[#fff6f8]">
        <div className="mx-auto max-w-6xl px-6">
          <div className="eyebrow text-[#f4d491]">UX-10 &amp; CHK-06 · Recipient Chooses Address &amp; Date</div>
          <h1 className="font-editorial mt-2 text-5xl">Gift Studio</h1>
          <p className="mt-2 max-w-xl text-sm text-[#fae2e8]">
            Design a Chaitri Gulab keepsake box. Generate a private recipient link where they enter their own delivery address and preferred date — zero prices ever shown!
          </p>
        </div>
      </div>

      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-12">
        <div className="flex flex-col items-center justify-center rounded-sm border border-[var(--line)] bg-gradient-to-br from-[#fdeef2] to-[#f4d8df] p-10 lg:col-span-5">
          <BottleFallback variant="gift" size="md" />
          <div className="mt-4 text-center">
            <span className="rounded-full bg-[var(--wine)] px-3 py-1 text-[10px] font-semibold tracking-wider text-white uppercase">
              {form.ribbonStyle} · {form.bottleCount}× Box
            </span>
            <p className="font-editorial mt-3 max-w-xs text-lg italic text-[var(--wine)]">
              &ldquo;{form.giftMessage}&rdquo;
            </p>
            <p className="mt-2 text-sm font-semibold">{formatINR(total)} <span className="text-[10px] text-[var(--ink-secondary)]">(indicative)</span></p>
          </div>
        </div>

        <div className="mewar-card p-7 lg:col-span-7">
          {result ? (
            <div className="space-y-4 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[var(--leaf)]" />
              <h2 className="font-editorial text-3xl text-[var(--wine)]">Gift Recipient Link Ready!</h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Share this private link with <strong>{form.recipientName}</strong>. No price or payment info is exposed.
              </p>
              <code className="block rounded bg-[var(--bg-cream)] p-3 font-mono text-xs">{result.recipientUrl}</code>
              <Link href={result.recipientUrl} className="btn-gold">Preview Recipient Page →</Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4 text-xs">
              <h2 className="flex items-center gap-2 font-editorial text-3xl text-[var(--wine)]">
                <Gift className="h-6 w-6 text-[var(--gold)]" /> Configure Keepsake Gift
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <input required placeholder="Your Name (Sender) *" value={form.senderName} onChange={(e) => setForm({ ...form, senderName: e.target.value })} className="field-input !py-2.5" />
                <input required placeholder="Recipient Name *" value={form.recipientName} onChange={(e) => setForm({ ...form, recipientName: e.target.value })} className="field-input !py-2.5" />
              </div>
              <input type="email" required placeholder="Recipient Email *" value={form.recipientEmail} onChange={(e) => setForm({ ...form, recipientEmail: e.target.value })} className="field-input !py-2.5" />
              <div className="grid gap-3 sm:grid-cols-2">
                <select value={form.ribbonStyle} onChange={(e) => setForm({ ...form, ribbonStyle: e.target.value })} className="field-input !py-2.5">
                  <option>Chaitri Rose Silk</option>
                  <option>Antique Gold Brocade</option>
                  <option>Botanical Emerald Ribbon</option>
                </select>
                <select value={form.bottleCount} onChange={(e) => setForm({ ...form, bottleCount: Number(e.target.value) })} className="field-input !py-2.5">
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>{n}× Gift Box</option>
                  ))}
                </select>
              </div>
              <textarea rows={3} required maxLength={300} value={form.giftMessage} onChange={(e) => setForm({ ...form, giftMessage: e.target.value })} className="field-input" />
              <button type="submit" className="btn-gold w-full">Create Recipient Gift Link</button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
