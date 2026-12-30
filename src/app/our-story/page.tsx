import React from "react";
import Link from "next/link";
import { Flower2, ArrowRight } from "lucide-react";
import { PageHero } from "@/components/PageHero";

export const metadata = { title: "Our Story" };

export default function OurStoryPage() {
  return (
    <>
      <PageHero
        tier="major"
        eyebrow="Nathdwara · Mewar, Rajasthan"
        title="Rooted in place. Honest in craft."
        subtitle="A locally loved Chaitri Gulab rose sharbat, thoughtfully presented for a wider audience — without inventing royal mythology or unverified heritage claims."
      />

      <section className="sym-container-major">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <div className="eyebrow">The Origin Partner</div>
            <h2 className="font-editorial mt-2 text-4xl text-[var(--wine)]">
              Kishorebhai Mukutwala
            </h2>
            <p className="mt-4 text-sm leading-7 text-[var(--ink-secondary)]">
              RANAJI is built around preserving the distinctive taste profile of Kishorebhai
              Mukutwala&apos;s Chaitri Gulab sharbat made in Nathdwara, Rajasthan. Rather than
              replacing the maker&apos;s craft, the platform documents quality checks, batch codes,
              clear labelling and disciplined fulfilment around a real family-scale operation
              (currently below 100 litres/month).
            </p>
            <p className="mt-4 text-sm leading-7 text-[var(--ink-secondary)]">
              Every commercial step — private-label agreement, FSSAI endorsements, validated
              shelf-life evidence and trademark clearance for the working name <strong>RANAJI</strong>{" "}
              — is tracked openly prior to scale.
            </p>
            <div className="mt-7 flex gap-3">
              <Link href="/making" className="btn-wine">
                See Our Making Process <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link href="/hospitality" className="btn-outline">
                Hospitality Enquiries
              </Link>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-sm border border-[var(--line)] bg-gradient-to-br from-[#efe0cb] to-[#d9baa0] p-12 text-center">
            <Flower2 className="h-14 w-14 text-[#a8244b]" strokeWidth={1.2} />
            <h3 className="font-editorial mt-5 text-3xl text-[#981e43]">Maker Portrait</h3>
            <p className="mt-2 max-w-xs text-xs leading-6 text-[#5f3e33]">
              Approved photography and a verified maker interview from Nathdwara will be placed here
              once released by Kishorebhai and the brand team.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
