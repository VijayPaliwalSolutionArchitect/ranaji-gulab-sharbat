import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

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
      <div className="bg-[#7a1836] py-16 text-[#f8eee3]">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="eyebrow text-[#d9b574]">From maker to moment</div>
          <h1 className="font-editorial mt-2 text-[clamp(2.8rem,5vw,4.5rem)] leading-none">
            Our making story.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#d9c4b4]">
            A transparent look at the people, ingredients, preparation and quality checks behind
            every bottle — publishing only steps the manufacturer can verify.
          </p>
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stages.map((s) => (
            <div key={s.n} className="border-t-2 border-[var(--gold)] bg-[var(--bg-surface)] p-6 shadow-xs">
              <div className="font-editorial text-4xl text-[var(--gold)]">{s.n}</div>
              <h2 className="font-editorial mt-3 text-2xl text-[var(--wine)]">{s.title}</h2>
              <p className="mt-2 text-xs leading-6 text-[var(--ink-secondary)]">{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-sm bg-[#7a1836] p-8 text-[#f7ede1] sm:p-12">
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
