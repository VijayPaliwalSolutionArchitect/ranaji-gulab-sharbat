"use client";

import React, { useState } from "react";
import { CheckCircle2, Hotel } from "lucide-react";

export default function HospitalityPage() {
  const [form, setForm] = useState({
    propertyName: "",
    contactName: "",
    email: "",
    phone: "",
    city: "Udaipur",
    propertyType: "HOTEL",
    estimatedMonthlyLitres: "10–25 L/month",
    packInterest: "100 ml tasting kit + 500 ml bottle",
    message: "",
    consentGiven: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refCode, setRefCode] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/hospitality/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { referenceCode?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Please check your submission.");
        return;
      }
      setRefCode(data.referenceCode ?? "HSP");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="bg-[#2b0f18] py-16 text-[#f8eee3]">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="eyebrow text-[#d9b574]">B2B · Hotels · Heritage Stays · Cafes</div>
          <h1 className="font-editorial mt-2 text-[clamp(2.8rem,5vw,4.5rem)] leading-none">
            Bring a taste of Mewar to your table.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#d9c4b4]">
            Request a Chaitri Gulab tasting kit for your property. Current pilot production is below
            100 L/month, so we confirm tasting dates and allocations personally.
          </p>
        </div>
      </div>

      <section className="mx-auto max-w-5xl px-6 py-16 lg:px-8">
        {refCode ? (
          <div className="mewar-card mx-auto max-w-xl p-10 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#326b3f]" />
            <h2 className="font-editorial mt-4 text-3xl text-[var(--wine)]">Enquiry received.</h2>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
              Reference code: <strong className="font-mono text-[var(--ink-primary)]">{refCode}</strong>.
              Our hospitality desk will confirm sample availability shortly.
            </p>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-5">
              <Hotel className="h-8 w-8 text-[var(--gold)]" strokeWidth={1.3} />
              <h2 className="font-editorial text-3xl text-[var(--wine)]">Pilot Sampling Funnel</h2>
              <ol className="space-y-3 text-xs leading-6 text-[var(--ink-secondary)]">
                <li><strong>1. Enquiry</strong> — Share your property, city and monthly volume estimate.</li>
                <li><strong>2. Sample Kit</strong> — Sealed tasting sample dispatched for your beverage team.</li>
                <li><strong>3. Tasting &amp; Feedback</strong> — Test chilled water, rose milk and welcome-drink ratios.</li>
                <li><strong>4. Commercial Trial</strong> — Controlled supply agreement aligned to batch capacity.</li>
              </ol>
            </div>

            <form onSubmit={onSubmit} className="mewar-card space-y-4 p-7 lg:col-span-7">
              {error && (
                <div className="rounded-sm border border-[#c45b68] bg-[#fceced] p-3 text-xs text-[#7c1d2a]">
                  {error}
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">Property / Company *</label>
                  <input required value={form.propertyName} onChange={(e) => setForm({ ...form, propertyName: e.target.value })} className="field-input mt-1" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">Contact Name *</label>
                  <input required value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} className="field-input mt-1" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">Email *</label>
                  <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="field-input mt-1" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">Phone *</label>
                  <input type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="field-input mt-1" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">City *</label>
                  <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="field-input mt-1" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">Property Type</label>
                  <select value={form.propertyType} onChange={(e) => setForm({ ...form, propertyType: e.target.value })} className="field-input mt-1">
                    <option value="HOTEL">Hotel / Heritage Stay</option>
                    <option value="RESTAURANT">Restaurant</option>
                    <option value="CAFE">Cafe</option>
                    <option value="EVENT">Wedding / Event</option>
                    <option value="CORPORATE_GIFT">Corporate Gifting</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">Estimated Monthly Volume</label>
                  <select value={form.estimatedMonthlyLitres} onChange={(e) => setForm({ ...form, estimatedMonthlyLitres: e.target.value })} className="field-input mt-1">
                    <option>Under 10 L/month</option>
                    <option>10–25 L/month</option>
                    <option>25–50 L/month</option>
                    <option>Above 50 L/month (waitlist)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">Pack Interest</label>
                  <input value={form.packInterest} onChange={(e) => setForm({ ...form, packInterest: e.target.value })} className="field-input mt-1" />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">Message / Serving Use Case</label>
                <textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="field-input mt-1" />
              </div>
              <label className="flex items-start gap-2 text-xs text-[var(--ink-secondary)]">
                <input type="checkbox" required checked={form.consentGiven} onChange={(e) => setForm({ ...form, consentGiven: e.target.checked })} className="mt-1" />
                <span>I consent to RANAJI contacting me regarding this hospitality sample enquiry.</span>
              </label>
              <button type="submit" disabled={loading} className="btn-gold w-full">
                {loading ? "Submitting…" : "Submit Tasting Kit Enquiry"}
              </button>
            </form>
          </div>
        )}
      </section>
    </>
  );
}
