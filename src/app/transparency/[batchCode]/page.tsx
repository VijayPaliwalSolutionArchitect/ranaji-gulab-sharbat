import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, ShieldCheck } from "lucide-react";
import { prisma } from "@/server/db";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function TransparencyPage({
  params,
}: {
  params: Promise<{ batchCode: string }>;
}) {
  const { batchCode } = await params;
  const code = batchCode.trim().toUpperCase();

  const [batch, events] = await Promise.all([
    prisma.batch.findUnique({
      where: { batchCode: code },
      include: { product: true },
    }),
    prisma.supplyChainEvent.findMany({
      where: { batchCode: code },
      orderBy: { eventTime: "asc" },
    }),
  ]);

  if (!batch) notFound();

  return (
    <>
      <div className="mewar-hero-bg py-16 text-[#fff6f8]">
        <div className="mx-auto max-w-4xl px-6">
          <Link href="/trace" className="inline-flex items-center gap-1.5 text-[11px] tracking-widest text-[#ffe2ea] uppercase hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Trace
          </Link>
          <div className="eyebrow mt-5 text-[#f4d491]">EPCIS-Lite Public Batch Journey</div>
          <h1 className="font-editorial mt-2 text-5xl">{batch.batchCode}</h1>
          <p className="mt-2 text-sm text-[#fae2e8]">
            {batch.product.name} · {batch.originLocation} · Maker: {batch.manufacturerName}
          </p>
        </div>
      </div>

      <section className="mx-auto max-w-4xl px-6 py-16">
        <div className="mb-8 flex items-center gap-3 rounded-sm border border-[var(--leaf)]/40 bg-[#eef6f1] p-4 text-xs text-[#234d34]">
          <ShieldCheck className="h-5 w-5 shrink-0" />
          <span>
            Status: <strong>{batch.status}</strong> · Manufactured {formatDate(batch.manufacturedAt)} ·
            Every supply-chain handoff below is logged for international GS1 Digital Link transparency.
          </span>
        </div>

        <ol className="relative space-y-6 border-l-2 border-[var(--rose)]/50 pl-6">
          {events.map((ev, idx) => (
            <li key={ev.id} className="mewar-card relative p-6">
              <span className="absolute -left-[35px] top-6 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--wine)] text-[9px] font-bold text-white">
                {idx + 1}
              </span>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold tracking-wider text-[var(--gold)] uppercase">
                <span>{ev.eventType.replace("_", " ")}</span>
                <span>{ev.marketCode} {ev.warehouseCode ? `· ${ev.warehouseCode}` : ""}</span>
              </div>
              <h2 className="font-editorial mt-1 text-2xl text-[var(--wine)] flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[var(--leaf)]" /> {ev.location}
              </h2>
              <p className="mt-2 text-xs leading-6 text-[var(--ink-secondary)]">{ev.summary}</p>
              <p className="mt-2 text-[10px] text-[var(--ink-secondary)]">
                Recorded by: {ev.actor} · {formatDate(ev.eventTime)}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
