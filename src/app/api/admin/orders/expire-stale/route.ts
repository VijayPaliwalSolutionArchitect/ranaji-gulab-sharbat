import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { transitionOrderStatus } from "@/server/modules/orders";
import { verifySameOrigin } from "@/server/security";

/**
 * Releases abandoned PendingPayment stock reservations whose expiresAt has passed.
 * Protects scarce <100 L/month pilot inventory from being locked indefinitely.
 */
export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const auth = await requireAuth(["ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const staleOrders = await prisma.order.findMany({
    where: {
      status: "PendingPayment",
      expiresAt: { lt: new Date() },
    },
    select: { id: true, orderNumber: true },
  });

  const released: string[] = [];
  for (const ord of staleOrders) {
    try {
      await transitionOrderStatus(ord.id, "Cancelled", {
        note: "Auto-cancelled: 20-minute payment reservation window expired.",
        actorUserId: auth.session.sub,
        actorEmail: auth.session.email,
      });
      released.push(ord.orderNumber);
    } catch {
      // continue processing remaining stale orders
    }
  }

  return NextResponse.json({
    ok: true,
    checked: staleOrders.length,
    releasedCount: released.length,
    releasedOrders: released,
  });
}
