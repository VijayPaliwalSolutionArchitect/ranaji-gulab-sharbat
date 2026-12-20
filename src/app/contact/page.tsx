"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, MapPin, Hotel, QrCode, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [form, setForm] = useState({
    email: "",
    subject: "",
    message: "",
    relatedOrderRef: "",
  });
  const [sending, setSending] = useState(false);
  const [refCode, setRefCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          source: "CONTACT",
          priority: /allerg|recall|leak|broken|mold/i.test(form.message + form.subject) ? "HIGH" : "NORMAL",
        }),
      });
      const d = (await res.json()) as { referenceCode?: string; error?: string };
      if (res.ok && d.referenceCode) {
        setRefCode(d.referenceCode);
        setForm({ email: "", subject: "", message: "", relatedOrderRef: "" });
      } else {
        setError(d.error ?? "Could not submit ticket.");
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <div className="bg-[#2b0f18] py-14 text-[#f8eee3]">
        <div className="mx-auto max-w-5xl px-6">
          <div className="eyebrow text-[#d9b574]">Support</div>
          <h1 className="font-editorial mt-2 text-5xl">Contact RANAJI</h1>
          <p className="mt-3 text-sm text-[#d9c4b4]">
            Direct human support for orders, bottle advisories, allergen queries and hospitality enquiries.
          </p>
        </div>
      </div>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            <div className="mewar-card p-6">
              <Mail className="h-5 w-5 text-[var(--gold)]" />
              <h2 className="font-editorial mt-3 text-2xl text-[var(--wine)]">Customer Care</h2>
              <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                Email: <strong>care@ranaji.example</strong>
              </p>
              <p className="mt-2 text-[11px] text-[var(--ink-secondary)]">
                Allergen, contamination, or broken-seal reports are marked high priority.
              </p>
            </div>
            <div className="mewar-card p-6">
              <MapPin className="h-5 w-5 text-[var(--gold)]" />
              <h2 className="font-editorial mt-3 text-2xl text-[var(--wine)]">Origin Location</h2>
              <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                Nathdwara, Rajsamand District, Mewar, Rajasthan, India
              </p>
            </div>
            <Link href="/hospitality" className="mewar-card p-6">
              <Hotel className="h-5 w-5 text-[var(--gold)]" />
              <h2 className="font-editorial mt-3 text-2xl text-[var(--wine)]">Hospitality &amp; B2B</h2>
              <p className="mt-2 text-[11px] text-[var(--ink-secondary)]">
                Request tasting kits &amp; pilot allocations →
              </p>
            </Link>
            <Link href="/trace" className="mewar-card p-6">
              <QrCode className="h-5 w-5 text-[var(--gold)]" />
              <h2 className="font-editorial mt-3 text-2xl text-[var(--wine)]">Verify a Bottle</h2>
              <p className="mt-2 text-[11px] text-[var(--ink-secondary)]">
                Inspect batch records &amp; recalls →
              </p>
            </Link>
          </div>

          <div className="mewar-card p-7 lg:col-span-6">
            <h2 className="font-editorial text-3xl text-[var(--wine)]">Create Support Ticket</h2>
            {refCode ? (
              <div className="mt-5 rounded-sm border border-[#5e8a64] bg-[#eef5ef] p-5 text-xs text-[#234d2a]">
                <CheckCircle2 className="h-5 w-5" />
                <p className="mt-2 font-semibold">Ticket {refCode} received!</p>
                <p className="mt-1">Our support team will follow up directly at your email.</p>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mt-4 space-y-3 text-xs">
                {error && <p className="text-[#9c2b3b]">{error}</p>}
                <input type="email" required placeholder="Your email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="field-input !py-2" />
                <input required placeholder="Subject *" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="field-input !py-2" />
                <input placeholder="Order or Batch reference (optional)" value={form.relatedOrderRef} onChange={(e) => setForm({ ...form, relatedOrderRef: e.target.value })} className="field-input !py-2" />
                <textarea required rows={4} placeholder="How can we help? *" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="field-input" />
                <button type="submit" disabled={sending} className="btn-gold w-full">
                  {sending ? "Sending…" : "Submit Ticket"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
