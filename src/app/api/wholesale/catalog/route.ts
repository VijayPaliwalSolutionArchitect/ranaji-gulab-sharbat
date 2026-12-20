import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";

export async function GET() {
  const auth = await requireAuth(["WHOLESALER", "ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const [account, tiers, skus] = await Promise.all([
    prisma.wholesaleAccount.findFirst({
      where: {
        OR: [{ userId: auth.session.sub }, { contactEmail: auth.session.email }],
      },
    }),
    prisma.b2bPriceTier.findMany({ orderBy: { discountBps: "asc" } }),
    prisma.productSku.findMany({
      where: { status: "ACTIVE" },
      include: { product: { select: { name: true, slug: true } }, inventory: true },
    }),
  ]);

  const activeTier = tiers.find((t) => t.tierCode === (account?.tierCode ?? "T1")) ?? tiers[0];
  const discountBps = activeTier?.discountBps ?? 1500;

  return NextResponse.json({
    account,
    activeTier,
    tiers,
    catalog: skus.map((s) => ({
      sku: s.sku,
      productName: s.product.name,
      label: s.label,
      d2cPricePaise: s.pricePaise,
      wholesalePricePaise: Math.round(s.pricePaise * (1 - discountBps / 10000)),
      moqUnits: activeTier?.moqUnits ?? 12,
      hsnCode: s.hsnCode,
      available: s.inventory?.available ?? 0,
    })),
  });
}
