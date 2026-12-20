import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Plane, CheckCircle2, ArrowLeft } from "lucide-react";
import { prisma } from "@/server/db";
import { safeJsonParse } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function TrackShipmentPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const shipment = await prisma.shipment.findUnique({
    where: { trackingCode: code.trim().toUpperCase() },
  });

  if (!shipment) notFound();

  const milestones = safeJsonParse<Array<{ status: string; location: string; note: string }>>(
    shipment.milestonesJson,
    []
  );

  return (
    <>
      <div className="mewar-hero-bg py-14 text-[#fff6f8]">
        <div className="mx-auto max-w-4xl px-6">
          <Link href="/" className="inline-flex items-center gap-1.5 text-[11px] tracking-widest text-[#ffe2ea] uppercase hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
          <div className="eyebrow mt-5 text-[#f4d491]">Cross-Border Customs Tracker</div>
          <h1 className="font-editorial mt-2 text-5xl">{shipment.trackingCode}</h1>
          <p className="mt-2 text-sm text-[#fae2e8]">
            {shipment.carrier} · Market: {shipment.marketCode} · Incoterm: {shipment.incoterm} · Hub: {shipment.warehouseCode}
          </p>
        </div>
      </div>

      <section className="mx-auto max-w-4xl px-6 py-16">
        <div className="mewar-card mb-8 flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="flex items-center gap-3">
            <Plane className="h-6 w-6 text-[var(--wine)]" />
            <div>
              <div className="text-[10px] uppercase tracking-wider text-[var(--gold)] font-semibold">Current Status</div>
              <div className="font-editorial text-3xl text-[var(--wine)]">{shipment.currentStatus}</div>
            </div>
          </div>
          <div className="text-xs text-[var(--ink-secondary)]">
            {shipment.etaLabel ?? "ETA updating"}
          </div>
        </div>

        <ol className="space-y-4">
          {milestones.map((m, i) => (
            <li key={i} className="mewar-card flex gap-4 p-5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--leaf)]" />
              <div>
                <div className="font-semibold text-sm">{m.status} — <span className="text-[var(--wine)]">{m.location}</span></div>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">{m.note}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
