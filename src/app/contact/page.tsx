import React from "react";
import Link from "next/link";
import { Mail, MapPin, Hotel, QrCode } from "lucide-react";

export const metadata = { title: "Contact & Support" };

export default function ContactPage() {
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
        <div className="grid gap-6 md:grid-cols-2">
          <div className="mewar-card p-7">
            <Mail className="h-5 w-5 text-[var(--gold)]" />
            <h2 className="font-editorial mt-3 text-2xl text-[var(--wine)]">Customer Care</h2>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
              Email: <strong>care@ranaji.example</strong> (placeholder — configure live domain before launch)
            </p>
            <p className="mt-2 text-xs text-[var(--ink-secondary)]">
              For food-safety, contamination or allergy questions, please contact us directly and
              include your batch code.
            </p>
          </div>
          <div className="mewar-card p-7">
            <MapPin className="h-5 w-5 text-[var(--gold)]" />
            <h2 className="font-editorial mt-3 text-2xl text-[var(--wine)]">Origin Location</h2>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
              Nathdwara, Rajsamand District, Mewar, Rajasthan, India
            </p>
            <p className="mt-2 text-xs text-[var(--ink-secondary)]">
              Exact dispatch address and legal seller details will be published once the entity and
              supplier agreement are executed.
            </p>
          </div>
          <Link href="/hospitality" className="mewar-card p-7">
            <Hotel className="h-5 w-5 text-[var(--gold)]" />
            <h2 className="font-editorial mt-3 text-2xl text-[var(--wine)]">Hospitality &amp; B2B</h2>
            <p className="mt-2 text-xs text-[var(--ink-secondary)]">
              Request tasting kits, bulk availability and event pricing via our enquiry form →
            </p>
          </Link>
          <Link href="/trace" className="mewar-card p-7">
            <QrCode className="h-5 w-5 text-[var(--gold)]" />
            <h2 className="font-editorial mt-3 text-2xl text-[var(--wine)]">Verify a Bottle</h2>
            <p className="mt-2 text-xs text-[var(--ink-secondary)]">
              Scan or enter a batch code to view public batch status and advisory notices →
            </p>
          </Link>
        </div>
      </section>
    </>
  );
}
