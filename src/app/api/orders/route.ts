import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/server/modules/identity";
import { createOrderWithReservation } from "@/server/modules/orders";
import { createPaymentIntent } from "@/server/modules/payments";
import { getClientIpHash, verifySameOrigin } from "@/server/security";
import { checkRateLimit } from "@/server/rate-limit";

const orderSchema = z.object({
  email: z.string().email().max(160),
  phone: z.string().min(8).max(20),
  shippingAddress: z.object({
    recipientName: z.string().min(2).max(80),
    phone: z.string().min(8).max(20),
    line1: z.string().min(4).max(160),
    line2: z.string().max(160).optional(),
    city: z.string().min(2).max(80),
    state: z.string().min(2).max(80),
    postalCode: z.string().min(4).max(12),
  }),
  items: z
    .array(
      z.object({
        skuId: z.string().min(1),
        quantity: z.number().int().min(1).max(10),
      })
    )
    .min(1)
    .max(10),
  couponCode: z.string().max(32).optional().nullable(),
  gstBusinessName: z.string().max(120).optional().nullable(),
  gstin: z.string().max(20).optional().nullable(),
  giftMessage: z.string().max(240).optional().nullable(),
  notes: z.string().max(400).optional().nullable(),
});

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const rl = checkRateLimit(`order:create:${getClientIpHash(req)}`, 15, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many checkout requests. Please wait a moment." },
      { status: 429 }
    );
  }

  const parsed = orderSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please complete all required checkout fields.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const session = await getSessionUser();

  try {
    const { order, quote } = await createOrderWithReservation({
      userId: session?.sub ?? null,
      email: parsed.data.email,
      phone: parsed.data.phone,
      shippingAddress: parsed.data.shippingAddress,
      items: parsed.data.items,
      couponCode: parsed.data.couponCode,
      gstBusinessName: parsed.data.gstBusinessName,
      gstin: parsed.data.gstin,
      giftMessage: parsed.data.giftMessage,
      notes: parsed.data.notes,
    });

    const payment = await createPaymentIntent(order.id);

    return NextResponse.json(
      {
        order: {
          id: order.id,
          orderNumber: order.orderNumber,
          status: order.status,
          paymentStatus: order.paymentStatus,
          subtotalPaise: order.subtotalPaise,
          discountPaise: order.discountPaise,
          taxPaise: order.taxPaise,
          shippingPaise: order.shippingPaise,
          grandTotalPaise: order.grandTotalPaise,
          items: order.items,
        },
        quoteWarnings: quote.warnings,
        payment,
      },
      { status: 201 }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Could not place order.";
    return NextResponse.json({ error: msg }, { status: 409 });
  }
}
