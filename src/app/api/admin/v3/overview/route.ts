import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { ADMIN_ROLES } from "@/lib/constants";

export async function GET() {
  const auth = await requireAuth(ADMIN_ROLES);
  if (!auth.ok) return auth.response;

  const [specs, packs, suppliers, lots, runs, qcs, stability, allocations, drills, epr, zeroQueries, rmas, counterfeits] =
    await Promise.all([
      prisma.productSpec.findMany(),
      prisma.packLevel.findMany(),
      prisma.supplier.findMany(),
      prisma.supplierLot.findMany(),
      prisma.productionRun.findMany(),
      prisma.qcResult.findMany({ orderBy: { checkedAt: "desc" }, take: 10 }),
      prisma.stabilityStudy.findMany({ orderBy: { timepointMonth: "asc" } }),
      prisma.capacityAllocation.findMany({ orderBy: { channel: "asc" } }),
      prisma.recallDrill.findMany({ orderBy: { conductedAt: "desc" }, take: 10 }),
      prisma.packagingEprRecord.findMany(),
      prisma.searchQueryLog.findMany({ where: { zeroResult: true }, orderBy: { createdAt: "desc" }, take: 15 }),
      prisma.returnAuthorization.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
      prisma.counterfeitReport.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
    ]);

  return NextResponse.json({
    specs, packs, suppliers, lots, runs, qcs, stability, allocations, drills, epr, zeroQueries, rmas, counterfeits,
  });
}
