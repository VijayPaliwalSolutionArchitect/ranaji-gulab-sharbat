import { prisma } from "@/server/db";
import { computeHmacSha256, generateOpaqueToken, verifyHmacSha256 } from "@/server/security";
import { transitionOrderStatus } from "@/server/modules/orders";
import { recordAudit } from "@/server/audit";

export function getPaymentProvider(): "mock" | "razorpay" {
  const configured = process.env.PAYMENT_PROVIDER?.trim().toLowerCase();
  if (configured === "razorpay") return "razorpay";
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_MOCK_PAYMENTS !== "true") {
    throw new Error(
      "CRITICAL: PAYMENT_PROVIDER=razorpay must be configured in production (mock payments disabled)."
    );
  }
  return "mock";
}

export function getWebhookSecret(): string {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("CRITICAL: PAYMENT_WEBHOOK_SECRET (>= 16 chars) must be configured in production.");
  }
  return "whsec_ranaji_dev_local_only_not_for_prod";
}

export async function createPaymentIntent(orderId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new Error("Order not found");
  if (order.status !== "PendingPayment") {
    throw new Error(`Order ${order.orderNumber} is already in status ${order.status}`);
  }

  const provider = getPaymentProvider();
  const providerOrderId =
    provider === "razorpay"
      ? `order_${generateOpaqueToken(10).replace(/[^a-zA-Z0-9]/g, "").slice(0, 14)}`
      : `mock_ord_${generateOpaqueToken(9).replace(/[^a-zA-Z0-9]/g, "").slice(0, 12)}`;

  const payment = await prisma.payment.create({
    data: {
      orderId: order.id,
      provider,
      providerOrderId,
      amountPaise: order.grandTotalPaise,
      currency: order.currency,
      status: "CREATED",
      metadataJson: JSON.stringify({ orderNumber: order.orderNumber }),
    },
  });

  return {
    paymentId: payment.id,
    provider,
    providerOrderId: payment.providerOrderId,
    amountPaise: payment.amountPaise,
    currency: payment.currency,
    orderNumber: order.orderNumber,
    razorpayKeyId: provider === "razorpay" ? process.env.RAZORPAY_KEY_ID ?? "" : null,
  };
}

export interface WebhookPayload {
  eventId: string;
  eventType: "payment.captured" | "payment.failed";
  providerOrderId: string;
  providerPaymentId: string;
  amountPaise: number;
}

/**
 * Helper to sign a webhook payload (used by mock checkout completion API and tests).
 */
export function signMockWebhookPayload(payload: WebhookPayload): {
  rawBody: string;
  signature: string;
} {
  const rawBody = JSON.stringify(payload);
  const signature = computeHmacSha256(rawBody, getWebhookSecret());
  return { rawBody, signature };
}

/**
 * Signature-verified, idempotent webhook processor.
 * Duplicate delivery of the same eventId will NOT duplicate order transitions or stock movements!
 */
export async function processPaymentWebhook(
  rawBody: string,
  signatureHeader: string,
  provider = getPaymentProvider()
) {
  const secret =
    provider === "razorpay"
      ? process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET || ""
      : getWebhookSecret();

  if (!secret) {
    return {
      ok: false as const,
      status: 503,
      error: `Webhook secret is not configured for provider ${provider}.`,
    };
  }

  const signatureValid = verifyHmacSha256(rawBody, signatureHeader, secret);
  if (!signatureValid) {
    await recordAudit({
      action: "PAYMENT_WEBHOOK_INVALID_SIGNATURE",
      entityType: "WebhookInboxEvent",
      details: { provider },
    });
    return { ok: false as const, status: 401, error: "Invalid webhook signature" };
  }

  let payload: WebhookPayload;
  try {
    payload = JSON.parse(rawBody) as WebhookPayload;
  } catch {
    return { ok: false as const, status: 400, error: "Malformed JSON payload" };
  }

  if (!payload.eventId || !payload.providerOrderId || !payload.eventType) {
    return { ok: false as const, status: 400, error: "Missing required webhook fields" };
  }

  // Idempotency check via unique eventId in WebhookInboxEvent
  const existingEvent = await prisma.webhookInboxEvent.findUnique({
    where: { eventId: payload.eventId },
  });
  if (existingEvent) {
    return {
      ok: true as const,
      status: 200,
      idempotentReplay: true,
      eventId: payload.eventId,
    };
  }

  const inbox = await prisma.webhookInboxEvent.create({
    data: {
      provider,
      eventId: payload.eventId,
      signatureValid: true,
      payloadJson: rawBody,
      status: "RECEIVED",
    },
  });

  const payment = await prisma.payment.findUnique({
    where: { providerOrderId: payload.providerOrderId },
    include: { order: true },
  });

  if (!payment) {
    await prisma.webhookInboxEvent.update({
      where: { id: inbox.id },
      data: { status: "IGNORED", processedAt: new Date() },
    });
    return { ok: true as const, status: 200, ignored: true };
  }

  if (payload.amountPaise !== payment.amountPaise) {
    await prisma.webhookInboxEvent.update({
      where: { id: inbox.id },
      data: { status: "FAILED", processedAt: new Date() },
    });
    await recordAudit({
      action: "PAYMENT_AMOUNT_MISMATCH",
      entityType: "Payment",
      entityId: payment.id,
      details: { expected: payment.amountPaise, received: payload.amountPaise },
    });
    return { ok: false as const, status: 400, error: "Payment amount mismatch" };
  }

  if (payload.eventType === "payment.captured") {
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "CAPTURED",
        providerPaymentId: payload.providerPaymentId,
        webhookEventId: payload.eventId,
      },
    });
    if (payment.order.status === "PendingPayment") {
      await transitionOrderStatus(payment.orderId, "Paid", {
        note: `Verified ${provider} webhook (${payload.providerPaymentId}).`,
      });
    }
  } else if (payload.eventType === "payment.failed") {
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "FAILED",
        providerPaymentId: payload.providerPaymentId,
        webhookEventId: payload.eventId,
      },
    });
    if (payment.order.status === "PendingPayment") {
      await transitionOrderStatus(payment.orderId, "PaymentFailed", {
        note: `Payment failed webhook (${payload.providerPaymentId}).`,
      });
    }
  }

  await prisma.webhookInboxEvent.update({
    where: { id: inbox.id },
    data: { status: "PROCESSED", processedAt: new Date() },
  });

  return {
    ok: true as const,
    status: 200,
    idempotentReplay: false,
    eventId: payload.eventId,
    orderId: payment.orderId,
    orderNumber: payment.order.orderNumber,
  };
}
