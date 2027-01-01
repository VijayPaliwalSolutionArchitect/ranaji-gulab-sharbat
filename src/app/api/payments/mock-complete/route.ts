import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import {
  getPaymentProvider,
  processPaymentWebhook,
  signMockWebhookPayload,
} from "@/server/modules/payments";
import { generateOpaqueToken, verifySameOrigin } from "@/server/security";

const schema = z.object({
  providerOrderId: z.string().min(1),
  outcome: z.enum(["captured", "failed"]).default("captured"),
});

/**
 * Local pilot review endpoint that simulates a payment gateway callback by
 * cryptographically signing and routing through the EXACT same verified,
 * idempotent webhook processor used in production.
 * Disabled automatically when PAYMENT_PROVIDER !== "mock".
 */
export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_MOCK_PAYMENTS !== "true") {
    return NextResponse.json(
      { error: "Mock payment completion is disabled in production." },
      { status: 403 }
    );
  }
  if (getPaymentProvider() !== "mock") {
    return NextResponse.json(
      { error: "Mock payment completion is disabled in live gateway mode." },
      { status: 403 }
    );
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const payment = await prisma.payment.findUnique({
    where: { providerOrderId: parsed.data.providerOrderId },
  });
  if (!payment) {
    return NextResponse.json({ error: "Payment intent not found" }, { status: 404 });
  }

  const eventId = `evt_mock_${payment.providerOrderId}_${parsed.data.outcome}`;
  const { rawBody, signature } = signMockWebhookPayload({
    eventId,
    eventType: parsed.data.outcome === "captured" ? "payment.captured" : "payment.failed",
    providerOrderId: payment.providerOrderId,
    providerPaymentId: `pay_mock_${generateOpaqueToken(8).replace(/[^a-zA-Z0-9]/g, "").slice(0, 12)}`,
    amountPaise: payment.amountPaise,
  });

  const result = await processPaymentWebhook(rawBody, signature, "mock");
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({
    ok: true,
    orderNumber: result.orderNumber,
    orderId: result.orderId,
    outcome: parsed.data.outcome,
    idempotentReplay: result.idempotentReplay,
  });
}
