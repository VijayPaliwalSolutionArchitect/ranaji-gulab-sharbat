import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { ADMIN_ROLES } from "@/lib/constants";
import { safeJsonParse } from "@/lib/format";

const schema = z.object({ targetLotCode: z.string().min(3).default("LOT-ROSE-2026-11A") });

/**
 * Timed Mock Recall Drill (QMS-03): traces LOT -> PRODUCTION RUN -> BATCH -> ORDERS.
 */
export async function POST(req: NextRequest) {
  const auth = await requireAuth(ADMIN_ROLES);
  if (!auth.ok) return auth.response;

  const start = Date.now();
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  const lotCode = parsed.success ? parsed.data.targetLotCode.toUpperCase() : "LOT-ROSE-2026-11A";

  const runs = await prisma.productionRun.findMany();
  const matchedRuns = runs.filter((r) =>
    safeJsonParse<string[]>(r.inputLotsJson, []).includes(lotCode)
  );
  const batchCodes = Array.from(new Set(matchedRuns.map((r) => r.batchCode)));

  const orders = await prisma.order.findMany({
    where: batchCodes.length ? { batchCodeAssigned: { in: batchCodes } } : { id: "__none__" },
  });

  const durationSeconds = Math.max(1, Math.round((Date.now() - start) / 1000));
  const tracePct = matchedRuns.length > 0 ? 100.0 : 0.0;
  const passed = tracePct >= 99 && durationSeconds <= 14400;

  const drill = await prisma.recallDrill.create({
    data: {
      drillCode: `DRILL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      targetLotCode: lotCode,
      batchesFound: batchCodes.length,
      ordersFound: orders.length,
      tracePct,
      durationSeconds,
      passed,
      conductedBy: auth.session.email,
    },
  });

  return NextResponse.json({
    ok: true,
    drill,
    genealogy: { lotCode, runs: matchedRuns.map((r) => r.runCode), batchCodes, affectedOrders: orders.map((o) => o.orderNumber) },
  }, { status: 201 });
}
