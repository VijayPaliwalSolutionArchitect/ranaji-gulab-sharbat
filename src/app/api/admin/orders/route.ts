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
  status: z.enum(ORDER_STATUSES).optional(),
  note: z.string().max(240).optional(),
  batchCodeAssigned: z.string().max(40).optional().nullable(),
  trackingCarrier: z.string().max(60).optional().nullable(),
  trackingNumber: z.string().max(80).optional().nullable(),
  trackingUrl: z
    .string()
    .max(240)
    .refine((v) => v === "" || /^https?:\/\//i.test(v), "Tracking URL must use http:// or https://")
    .optional()
    .nullable(),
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
    if (
      parsed.data.batchCodeAssigned !== undefined ||
      parsed.data.trackingCarrier !== undefined ||
      parsed.data.trackingNumber !== undefined ||
      parsed.data.trackingUrl !== undefined
    ) {
      await prisma.order.update({
        where: { id: parsed.data.orderId },
        data: {
          ...(parsed.data.batchCodeAssigned !== undefined
            ? { batchCodeAssigned: parsed.data.batchCodeAssigned?.trim().toUpperCase() || null }
            : {}),
          ...(parsed.data.trackingCarrier !== undefined
            ? { trackingCarrier: parsed.data.trackingCarrier?.trim() || null }
            : {}),
          ...(parsed.data.trackingNumber !== undefined
            ? { trackingNumber: parsed.data.trackingNumber?.trim() || null }
            : {}),
          ...(parsed.data.trackingUrl !== undefined
            ? { trackingUrl: parsed.data.trackingUrl?.trim() || null }
            : {}),
        },
      });
    }

    const order = parsed.data.status
      ? await transitionOrderStatus(
          parsed.data.orderId,
          parsed.data.status as OrderStatus,
          {
            note: parsed.data.note,
            actorUserId: auth.session.sub,
            actorEmail: auth.session.email,
          }
        )
      : await prisma.order.findUnique({
          where: { id: parsed.data.orderId },
          include: { items: true, statusEvents: { orderBy: { createdAt: "desc" }, take: 5 } },
        });
    return NextResponse.json({ order });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not transition order" },
      { status: 400 }
    );
  }
}
