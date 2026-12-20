import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { ADMIN_ROLES } from "@/lib/constants";

export async function GET() {
  const auth = await requireAuth(ADMIN_ROLES);
  if (!auth.ok) return auth.response;

  const [markets, fxRates, warehouses, labels, docs, experiments, subscriptions, wholesaleAccounts, rfqs] =
    await Promise.all([
      prisma.marketProfile.findMany({ orderBy: [{ rolloutPhase: "asc" }, { code: "asc" }] }),
      prisma.fxRate.findMany({ orderBy: { quoteCurrency: "asc" } }),
      prisma.warehouse.findMany({ orderBy: { code: "asc" } }),
      prisma.labelProfile.findMany({ orderBy: { code: "asc" } }),
      prisma.complianceDocument.findMany({ orderBy: { marketCode: "asc" } }),
      prisma.experiment.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.subscription.findMany({ include: { items: true }, orderBy: { createdAt: "desc" } }),
      prisma.wholesaleAccount.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.rfq.findMany({ include: { lines: true }, orderBy: { createdAt: "desc" } }),
    ]);

  return NextResponse.json({
    markets,
    fxRates,
    warehouses,
    labels,
    docs,
    experiments,
    subscriptions,
    wholesaleAccounts,
    rfqs,
  });
}
