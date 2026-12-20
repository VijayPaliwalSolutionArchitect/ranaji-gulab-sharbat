import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";

export async function GET() {
  const auth = await requireAuth(["ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const [
    orderCount,
    paidOrders,
    lowStockSkus,
    pendingEnquiries,
    escalatedMessages,
    activeBatches,
    traceScans,
    recentAudit,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.findMany({
      where: { paymentStatus: "PAID" },
      select: { grandTotalPaise: true },
    }),
    prisma.inventoryLevel.findMany({
      where: { available: { lte: 12 } },
      include: { sku: { include: { product: true } } },
    }),
    prisma.hospitalityEnquiry.count({ where: { status: { in: ["NEW", "CONTACTED"] } } }),
    prisma.chatMessage.count({ where: { escalated: true } }),
    prisma.batch.count({ where: { status: "RELEASED" } }),
    prisma.traceScan.count(),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 15 }),
  ]);

  const paidRevenuePaise = paidOrders.reduce((acc, o) => acc + o.grandTotalPaise, 0);

  return NextResponse.json({
    kpis: {
      orderCount,
      paidOrders: paidOrders.length,
      paidRevenuePaise,
      lowStockCount: lowStockSkus.length,
      pendingEnquiries,
      escalatedMessages,
      activeBatches,
      traceScans,
    },
    lowStockSkus,
    recentAudit,
  });
}
