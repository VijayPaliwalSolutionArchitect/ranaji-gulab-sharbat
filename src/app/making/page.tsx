import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { PageHero } from "@/components/PageHero";

export const metadata = { title: "Our Making" };

const stages = [
  {
    n: "01",
    title: "Ingredient Selection",
    desc: "Document rose inputs, sugar and all other approved ingredients. Record supplier receipts and incoming quality checks. (No unverified farm or hand-picking claims.)",
  },
  {
    n: "02",
    title: "Preparation & Blending",
    desc: "Follow the actual preparation process verified with Kishorebhai Mukutwala in Nathdwara — preserving the signature Chaitri Gulab taste profile.",
  },
  {
    n: "03",
    title: "Batch Quality Checks",
    desc: "Log batch identity, colour/aroma verification, shelf-life stability evidence and release sign-off prior to retail dispatch.",
  },
  {
    n: "04",
    title: "Sealed & Traceable",
    desc: "Filling, tamper-evident sealing, batch coding, opaque QR token issuance and dispatch with controlled small-batch stock caps.",
  },
];

export default function MakingPage() {
  return (
    <>
      <PageHero
        tier="major"
        eyebrow="From maker to moment"
        title="Our making story."
        subtitle="A transparent look at the people, ingredients, preparation and quality checks behind every bottle — publishing only steps the manufacturer can verify."
      />

      <section className="sym-container-major">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stages.map((s) => (
            <div key={s.n} className="mewar-card border-t-2 border-t-[var(--gold)] p-6">
              <div className="font-editorial text-4xl text-[var(--gold)]">{s.n}</div>
              <h2 className="font-editorial mt-3 text-2xl text-[var(--wine)]">{s.title}</h2>
              <p className="mt-2 text-xs leading-6 text-[var(--ink-secondary)]">{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="band-hero mt-16 rounded-sm border border-[var(--line-dark)] p-8 sm:p-12">
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <div className="eyebrow text-[#d9b574]">Launch Gate Discipline</div>
              <h2 className="font-editorial mt-2 text-3xl sm:text-4xl">
                Verification before claims.
              </h2>
              <ul className="mt-5 space-y-2.5 text-xs text-[#e0cbb9]">
                {[
                  "Supplier private-label agreement executed",
                  "Verified ingredient statement & nutrition table",
                  "Stability evidence locking final best-before date",
                  "Physical tamper-evident seal & printed QR scan QA",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#d9b574]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-3 sm:items-end">
              <Link href="/trace" className="btn-gold">
                Try Bottle Traceability <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link href="/food-information" className="btn-outline-light">
                Read Food Label Disclosures
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
