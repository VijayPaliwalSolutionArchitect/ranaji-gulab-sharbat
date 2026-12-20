import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { getTrialBalance } from "@/server/modules/ledger";

export const dynamic = "force-dynamic";

export async function GET() {
  const [ledger, outboxPending, jobs, stability, latestEval, zeroSearches] = await Promise.all([
    getTrialBalance(),
    prisma.eventOutbox.count({ where: { status: "PENDING" } }),
    prisma.jobRun.findMany({ orderBy: { ranAt: "desc" }, take: 5 }),
    prisma.stabilityStudy.findMany({ where: { batchCode: "DEMO-GULAB-001" }, orderBy: { timepointMonth: "asc" } }),
    prisma.evalRun.findFirst({ orderBy: { createdAt: "desc" } }),
    prisma.searchQueryLog.count({ where: { zeroResult: true } }),
  ]);

  return NextResponse.json({
    status: ledger.balanced ? "HEALTHY" : "DEGRADED",
    ledger,
    outboxPending,
    jobs,
    stabilityComplete: stability.some((s) => s.timepointMonth >= 6 && s.result === "PASS"),
    latestEval,
    zeroSearches,
    timestamp: new Date().toISOString(),
  });
}
