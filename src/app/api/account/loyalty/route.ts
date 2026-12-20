import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { generateOpaqueToken } from "@/server/security";

export async function GET() {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  let account = await prisma.loyaltyAccount.findUnique({
    where: { userId: auth.session.sub },
    include: { txns: { orderBy: { createdAt: "desc" }, take: 20 } },
  });

  if (!account) {
    const code = `MEWAR-${generateOpaqueToken(4).replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 5)}`;
    account = await prisma.loyaltyAccount.create({
      data: {
        userId: auth.session.sub,
        points: 100,
        lifetimePts: 100,
        tier: "SILVER",
        referralCode: code,
        txns: { create: { deltaPoints: 100, reason: "Welcome to Mewar Circle" } },
      },
      include: { txns: { orderBy: { createdAt: "desc" } } },
    });
  }

  const referrals = await prisma.referral.findMany({
    where: { referrerCode: account.referralCode },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    account,
    referrals,
    tierThresholds: [
      { tier: "SILVER", minPts: 0, perk: "1 pt / ₹10 spent · Early batch alerts" },
      { tier: "GOLD", minPts: 1000, perk: "Free domestic shipping · Birthday gift" },
      { tier: "KHAS_RESERVE", minPts: 2500, perk: "Priority <100 L micro-batch allocation" },
    ],
  });
}
