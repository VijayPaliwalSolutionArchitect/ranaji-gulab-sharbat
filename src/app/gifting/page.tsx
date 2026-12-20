import React from "react";
import Link from "next/link";
import { Gift, ArrowRight } from "lucide-react";
import { BottleFallback } from "@/components/BottleFallback";

export const metadata = { title: "Mewar Gifting" };

export default function GiftingPage() {
  return (
    <>
      <div className="bg-[#7a1836] py-16 text-[#f8eee3]">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="eyebrow text-[#d9b574]">Festive · Wedding · Corporate</div>
          <h1 className="font-editorial mt-2 text-[clamp(2.8rem,5vw,4.5rem)] leading-none">
            Mewar Hospitality Gift Box.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#d9c4b4]">
            A keepsake presentation pairing one 500 ml bottle of Chaitri Gulab with a printed
            serving-ritual card. Available in limited pilot quantities.
          </p>
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-6 py-20 lg:px-8">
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
