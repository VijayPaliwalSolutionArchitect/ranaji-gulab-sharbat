import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { MONTHLY_CAPACITY_LITRES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET() {
  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

  const orders = await prisma.order.findMany({
    where: {
      placedAt: { gte: monthStart },
      status: { in: ["PendingPayment", "Paid", "Processing", "Dispatched", "Delivered"] },
    },
    include: {
      items: {
        include: {
          sku: { select: { volumeMl: true } },
        },
      },
    },
  });

  let usedMl = 0;
  for (const order of orders) {
    for (const item of order.items) {
      usedMl += (item.sku?.volumeMl ?? 500) * item.quantity;
    }
  }

  const usedLitres = Number((usedMl / 1000).toFixed(2));
  const capLitres = MONTHLY_CAPACITY_LITRES;
  const remainingLitres = Number(Math.max(0, capLitres - usedLitres).toFixed(2));
  const percentUsed = Math.min(100, Math.round((usedLitres / capLitres) * 100));

  return NextResponse.json({
    month: monthStart.toISOString().slice(0, 7),
    capLitres,
    usedLitres,
    remainingLitres,
    percentUsed,
    orderCount: orders.length,
    isAtCapacity: remainingLitres <= 0,
  });
}
