import React from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { prisma } from "@/server/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Stockists & Hospitality Partners" };

export default async function StockistsPage() {
  const stockists = await prisma.stockist.findMany({ where: { isActive: true } });

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <div className="eyebrow">CHN-04 · Verified Locations Only</div>
      <h1 className="font-editorial mt-2 text-5xl text-[var(--wine)]">Stockists &amp; Pouring Partners</h1>
      <p className="mt-2 text-sm text-[var(--ink-secondary)]">
        We never list unconfirmed venues. Consented hotel, cafe, and boutique retail stockists appear here as pilot agreements finalize.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {stockists.map((s) => (
          <div key={s.id} className="mewar-card p-6">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--gold)]">
              <MapPin className="h-3.5 w-3.5" /> {s.category} {s.isPilotDemo ? "· Demo Placeholder" : ""}
            </div>
            <h2 className="font-editorial mt-2 text-2xl text-[var(--wine)]">{s.name}</h2>
            <p className="text-xs text-[var(--ink-secondary)]">{s.city}, {s.state}, {s.country}</p>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <Link href="/hospitality" className="btn-gold">Carry RANAJI at Your Venue →</Link>
      </div>
    </div>
  );
}
