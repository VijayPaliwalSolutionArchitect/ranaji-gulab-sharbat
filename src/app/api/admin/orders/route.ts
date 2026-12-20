import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { transitionOrderStatus } from "@/server/modules/orders";
import { ORDER_STATUSES, OrderStatus } from "@/lib/constants";
import { verifySameOrigin } from "@/server/security";

export async function GET() {
  const auth = await requireAuth(["ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const orders = await prisma.order.findMany({
    orderBy: { placedAt: "desc" },
    take: 100,
    include: {
      items: true,
      statusEvents: { orderBy: { createdAt: "desc" }, take: 3 },
      payments: { select: { provider: true, status: true, providerPaymentId: true } },
    },
  });
  return NextResponse.json({ orders });
}

const patchSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(ORDER_STATUSES),
  note: z.string().max(240).optional(),
});

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const auth = await requireAuth(["ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid order status update" }, { status: 400 });
  }

  try {
    const order = await transitionOrderStatus(
      parsed.data.orderId,
      parsed.data.status as OrderStatus,
      {
        note: parsed.data.note,
        actorUserId: auth.session.sub,
        actorEmail: auth.session.email,
      }
    );
    return NextResponse.json({ order });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not transition order" },
      { status: 400 }
    );
  }
}
