import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FileCheck, ArrowLeft } from "lucide-react";
import { prisma } from "@/server/db";

export const dynamic = "force-dynamic";

export default async function PublicCoaPage({
  params,
}: {
  params: Promise<{ batchCode: string }>;
}) {
  const { batchCode } = await params;
  const code = batchCode.trim().toUpperCase();

  const [coa, qc, stability] = await Promise.all([
    prisma.coaDocument.findUnique({ where: { batchCode: code } }),
    prisma.qcResult.findMany({ where: { batchCode: code }, orderBy: { checkedAt: "desc" } }),
    prisma.stabilityStudy.findMany({ where: { batchCode: code }, orderBy: { timepointMonth: "asc" } }),
  ]);

  if (!coa) notFound();

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <Link href={`/transparency/${code}`} className="inline-flex items-center gap-1.5 text-xs text-[var(--gold)] uppercase tracking-wider">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Batch Journey
      </Link>
      <div className="mt-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--leaf)]">
        <FileCheck className="h-4 w-4" /> MFG-04 &amp; MFG-05 · Public Redacted CoA &amp; Stability
      </div>
      <h1 className="font-editorial mt-2 text-5xl text-[var(--wine)]">CoA — {coa.batchCode}</h1>
      <p className="mt-3 text-sm leading-7 text-[var(--ink-secondary)]">{coa.summary}</p>
      <p className="mt-2 font-mono text-[10px] text-[var(--ink-secondary)] break-all">
        Anchor Hash: {coa.anchorHash} · Signed By: {coa.signedBy}
      </p>

      {qc[0] && (
        <div className="mewar-card mt-8 grid gap-4 p-6 text-xs sm:grid-cols-4">
          <div><div className="opacity-70">Brix</div><div className="font-editorial text-2xl text-[var(--wine)]">{qc[0].brix}°</div></div>
          <div><div className="opacity-70">pH</div><div className="font-editorial text-2xl text-[var(--wine)]">{qc[0].ph}</div></div>
          <div><div className="opacity-70">Fill Volume</div><div className="font-editorial text-2xl text-[var(--wine)]">{qc[0].fillVolumeMl} ml</div></div>
          <div><div className="opacity-70">Overall QA</div><div className="font-editorial text-2xl text-[var(--leaf)]">{qc[0].overallStatus}</div></div>
        </div>
      )}

      <div className="mewar-card mt-8 p-6">
        <h2 className="font-editorial text-2xl text-[var(--wine)]">Shelf-Life Stability Protocol</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-4 text-xs">
          {stability.map((st) => (
            <div key={st.id} className="rounded-sm border border-[var(--line)] p-4">
              <div className="font-mono font-bold">Month {st.timepointMonth}</div>
              <div className={`mt-1 text-[10px] font-semibold uppercase ${st.result === "PASS" ? "text-[var(--leaf)]" : "text-[var(--gold)]"}`}>
                {st.result}
              </div>
              <p className="mt-1 text-[11px] text-[var(--ink-secondary)]">{st.notes}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
