import React from "react";
import Link from "next/link";
import { Building2, ArrowRight } from "lucide-react";

export const metadata = { title: "Corporate & Event Gifting" };

export default function CorporateGiftingPage() {
  return (
    <>
      <div className="mewar-hero-bg py-16 text-[#fff6f8]">
        <div className="mx-auto max-w-5xl px-6">
          <div className="eyebrow text-[#f4d491]">Bulk · Branded · International</div>
          <h1 className="font-editorial mt-2 text-5xl">Corporate &amp; Wedding Gifting</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#fae2e8]">
            Curated keepsake rose-sharbat boxes with custom cards, tiered B2B pricing and batch-linked traceability.
          </p>
        </div>
      </div>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { qty: "12–35 Boxes", tier: "T1 Boutique", disc: "15% off D2C indicative" },
            { qty: "36–95 Boxes", tier: "T2 Regional Group", disc: "22% off + custom message cards" },
            { qty: "96+ Boxes", tier: "T3/T4 Scheduled Batch", disc: "30–38% off + export docs pack" },
          ].map((t) => (
            <div key={t.tier} className="mewar-card p-6">
              <Building2 className="h-5 w-5 text-[var(--gold)]" />
              <div className="eyebrow mt-3">{t.tier}</div>
              <h2 className="font-editorial mt-1 text-3xl text-[var(--wine)]">{t.qty}</h2>
              <p className="mt-2 text-xs text-[var(--ink-secondary)]">{t.disc}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/wholesale" className="btn-wine">
            Open Wholesale Portal <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link href="/hospitality" className="btn-outline">
            Submit Event Enquiry
          </Link>
        </div>
      </section>
    </>
  );
}
