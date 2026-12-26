"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProviders";

export function SiteFooter() {
  const { setChatOpen, locale, showToast } = useApp();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (res.ok) {
        showToast(data.message ?? "Subscribed!");
        setEmail("");
      } else {
        showToast(data.error ?? "Could not subscribe.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer className="bg-[#581129] text-[#e8d8c8]">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <img
                src="/brand/logo.png"
                alt="RANAJI Mewar Crest"
                width={40}
                height={40}
                className="h-10 w-10 shrink-0 rounded-sm object-cover ring-1 ring-[#d5ab66]/45"
              />
              <span className="font-editorial text-2xl tracking-[0.14em] text-[#f4e4ce]">
                RANAJI
              </span>
            </div>
            <p className="mt-4 text-xs leading-6 text-[#c9b4a4]">
              Working brand concept for Chaitri Gulab rose sharbat concentrate from Nathdwara,
              Mewar, Rajasthan — crafted with family maker Kishorebhai Mukutwala.
            </p>
            <p className="mt-3 text-[11px] leading-5 text-[#b59c8b]">
              Trademark clearance, final FSSAI label declarations, nutrition testing and retail
              pricing remain pending before commercial launch.
            </p>
          </div>

          <div>
            <h3 className="text-[10px] font-semibold tracking-[0.22em] text-[#d5ab66] uppercase">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#d6c2b2]">
              <li><Link href="/product/chaitri-gulab" className="hover:text-white">Chaitri Gulab</Link></li>
              <li><Link href="/our-story" className="hover:text-white">Our Story</Link></li>
              <li><Link href="/making" className="hover:text-white">Our Making</Link></li>
              <li><Link href="/shop" className="hover:text-white">Shop Collection</Link></li>
              <li><Link href="/recipes" className="hover:text-white">Serving Rituals & Recipes</Link></li>
              <li><Link href="/gifting" className="hover:text-white">Mewar Gifting</Link></li>
              <li><Link href="/gifting/corporate" className="hover:text-white">Corporate Gifting</Link></li>
              <li><Link href="/gift-studio" className="hover:text-white">Gift Studio Configurator</Link></li>
              <li><Link href="/taste-finder" className="hover:text-white">Taste Finder Quiz</Link></li>
              <li><Link href="/stockists" className="hover:text-white">Stockists</Link></li>
              <li><Link href="/wholesale/pour-cost" className="hover:text-white">B2B Pour-Cost Calculator</Link></li>
              <li><Link href="/lite" className="hover:text-white">Lite Mode (Fast)</Link></li>
              <li><Link href="/gift-cards" className="hover:text-white">Digital Gift Cards</Link></li>
              <li><Link href="/wholesale" className="hover:text-white">Wholesale Portal (B2B)</Link></li>
              <li><Link href="/journal" className="hover:text-white">Journal</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[10px] font-semibold tracking-[0.22em] text-[#d5ab66] uppercase">
              Support & Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#d6c2b2]">
              <li><Link href="/trace" className="hover:text-white">Trace Your Bottle</Link></li>
              <li><Link href="/transparency/DEMO-GULAB-001" className="hover:text-white">Batch Journey (EPCIS)</Link></li>
              <li><Link href="/track/TRK-RNJ-UAE-001" className="hover:text-white">Global Customs Tracker</Link></li>
              <li><Link href="/privacy/dashboard" className="hover:text-white">Privacy &amp; DSAR Center</Link></li>
              <li><Link href="/privacy/vendors" className="hover:text-white">Vendor Register</Link></li>
              <li><Link href="/hospitality" className="hover:text-white">Hospitality Enquiries</Link></li>
              <li>
                <button
                  type="button"
                  onClick={() => setChatOpen(true)}
                  className="hover:text-white cursor-pointer"
                >
                  Product Assistant
                </button>
              </li>
              <li><Link href="/faq" className="hover:text-white">FAQ</Link></li>
              <li><Link href="/food-information" className="hover:text-white">Food & Label Disclosures</Link></li>
              <li><Link href="/shipping" className="hover:text-white">Shipping Policy</Link></li>
              <li><Link href="/returns-refunds" className="hover:text-white">Returns & Refunds</Link></li>
              <li><Link href="/returns" className="hover:text-white">Start Return (RMA)</Link></li>
              <li><Link href="/grievance" className="hover:text-white">Grievance Officer</Link></li>
              <li><Link href="/accessibility" className="hover:text-white">Accessibility</Link></li>
              <li><Link href="/counterfeit-report" className="hover:text-white">Report Suspicious Bottle</Link></li>
              <li><Link href="/privacy" className="hover:text-white">Privacy</Link> · <Link href="/terms" className="hover:text-white">Terms</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[10px] font-semibold tracking-[0.22em] text-[#d5ab66] uppercase">
              Small-batch alerts
            </h3>
            <p className="mt-4 text-xs leading-6 text-[#c9b4a4]">
              Pilot production is under 100 L/month. Leave your email to hear when new batches open.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-w-0 flex-1 rounded-sm border border-[#4a2632] bg-[#6d1735] px-3 py-2.5 text-xs text-white placeholder-[#9f8679] focus:border-[#d5ab66] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="rounded-sm bg-[#c99d58] px-4 py-2.5 text-[10px] font-bold tracking-wider text-[#241510] uppercase hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                Join
              </button>
            </form>
            <p className="mt-3 text-[10px] text-[#9b8375]">
              Opt-in only. No spam; unsubscribe anytime.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#7d2040] pt-6 text-[11px] text-[#a99284] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} RANAJI (Working concept · Nathdwara, Mewar, Rajasthan).</p>
          <p>Built with Next.js, React Three Fiber &amp; Prisma (SQLite local / PostgreSQL prod).</p>
        </div>
      </div>
    </footer>
  );
}
