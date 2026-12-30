import React from "react";
import Link from "next/link";
import { Gift, ArrowRight } from "lucide-react";
import { BottleFallback } from "@/components/BottleFallback";
import { PageHero } from "@/components/PageHero";

export const metadata = { title: "Mewar Gifting" };

export default function GiftingPage() {
  return (
    <>
      <PageHero
        tier="major"
        eyebrow="Festive · Wedding · Corporate"
        title="Mewar Hospitality Gift Box."
        subtitle="A keepsake presentation pairing one 500 ml bottle of Chaitri Gulab with a printed serving-ritual card. Available in limited pilot quantities."
      />

      <section className="sym-container-major">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div className="flex items-center justify-center rounded-sm border border-[var(--line)] bg-gradient-to-br from-[#efe0cb] to-[#d9baa0] p-10">
            <BottleFallback variant="gift" size="md" />
          </div>
          <div>
            <Gift className="h-7 w-7 text-[var(--gold)]" />
            <h2 className="font-editorial mt-3 text-4xl text-[var(--wine)]">
              Thoughtful gifting from Nathdwara.
            </h2>
            <p className="mt-4 text-sm leading-7 text-[var(--ink-secondary)]">
              Ideal for family celebrations, boutique hotel room welcomes and curated festive
              hampers. Because monthly manufacturing capacity is below 100 litres, bulk gift orders
              (above 10 boxes) are scheduled via our hospitality enquiry pipeline.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/product/mewar-gift-box" className="btn-wine">
                Order Pilot Box <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link href="/hospitality" className="btn-outline">
                Corporate / Wedding Enquiry
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
