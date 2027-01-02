import { prisma } from "@/server/db";
import { generateOrderNumber } from "@/lib/format";
import { ORDER_TRANSITIONS, OrderStatus } from "@/lib/constants";
import { computeCartQuote, QuoteItemInput } from "@/server/modules/cart";
import { recordAudit } from "@/server/audit";

export interface ShippingAddressInput {
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  countryCode?: string;
}

export interface CreateOrderInput {
  userId?: string | null;
  email: string;
  phone: string;
  shippingAddress: ShippingAddressInput;
  items: QuoteItemInput[];
  couponCode?: string | null;
  gstBusinessName?: string | null;
  gstin?: string | null;
  giftMessage?: string | null;
  notes?: string | null;
}

/**
 * Create an order with atomic inventory reservation inside a single DB transaction.
 * Prevents overselling under concurrent pilot checkouts!
 */
export async function createOrderWithReservation(input: CreateOrderInput) {
  const quote = await computeCartQuote(input.items, input.couponCode);
  if (quote.items.length === 0) {
    throw new Error(quote.warnings[0] ?? "Cart has no purchasable items.");
  }

  const orderNumber = generateOrderNumber();

  const order = await prisma.$transaction(async (tx) => {
    // Re-check and atomically reserve inventory per SKU
    for (const line of quote.items) {
      const updated = await tx.inventoryLevel.updateMany({
        where: {
          skuId: line.skuId,
          available: { gte: line.quantity },
        },
        data: {
          available: { decrement: line.quantity },
          reserved: { increment: line.quantity },
        },
      });
      if (updated.count === 0) {
        throw new Error(
          `Insufficient stock for ${line.productName} (${line.variantLabel}). Please refresh your bag.`
        );
      }

      await tx.inventoryMovement.create({
        data: {
          skuId: line.skuId,
          movementType: "RESERVE",
          quantityDelta: -line.quantity,
          reason: `Reserved for order ${orderNumber}`,
          referenceType: "Order",
          referenceId: orderNumber,
          createdByUserId: input.userId ?? null,
        },
      });
    }

    const created = await tx.order.create({
      data: {
        orderNumber,
        userId: input.userId ?? null,
        guestEmail: input.email.trim().toLowerCase(),
        guestPhone: input.phone.trim(),
        status: "PendingPayment",
        paymentStatus: "PENDING",
        currency: "INR",
        subtotalPaise: quote.subtotalPaise,
        discountPaise: quote.discountPaise,
        taxPaise: quote.taxPaise,
        shippingPaise: quote.shippingPaise,
        grandTotalPaise: quote.grandTotalPaise,
        couponCode: quote.couponApplied,
        gstBusinessName: input.gstBusinessName?.trim() || null,
        gstin: input.gstin?.trim().toUpperCase() || null,
        giftMessage: input.giftMessage?.trim() || null,
        expiresAt: new Date(Date.now() + 20 * 60 * 1000), // 20-minute stock hold
        shippingAddressJson: JSON.stringify({
          ...input.shippingAddress,
          countryCode: input.shippingAddress.countryCode ?? "IN",
        }),
        notes: input.notes ?? null,
        items: {
          create: quote.items.map((line) => ({
            skuId: line.skuId,
            skuSnapshot: line.sku,
            productNameSnapshot: line.productName,
            variantLabelSnapshot: line.variantLabel,
            quantity: line.quantity,
            unitPricePaise: line.unitPricePaise,
            gstRateBps: line.gstRateBps,
            taxPaise: line.taxPaise,
            lineTotalPaise: line.lineTotalPaise,
          })),
        },
        statusEvents: {
          create: {
            fromStatus: null,
            toStatus: "PendingPayment",
            note: "Order created and stock reserved pending payment confirmation.",
            actorUserId: input.userId ?? null,
          },
        },
      },
      include: { items: true, statusEvents: true },
    });

    if (quote.couponApplied) {
      const couponRow = await tx.coupon.findUnique({ where: { code: quote.couponApplied } });
      if (!couponRow || !couponRow.isActive) {
        throw new Error(`Coupon "${quote.couponApplied}" is no longer active.`);
      }
      if (couponRow.expiresAt && couponRow.expiresAt.getTime() < Date.now()) {
        throw new Error(`Coupon "${quote.couponApplied}" has expired.`);
      }
      const inc = await tx.coupon.updateMany({
        where:
          couponRow.usageLimit != null
            ? {
                code: quote.couponApplied,
                isActive: true,
                usedCount: { lt: couponRow.usageLimit },
              }
            : {
                code: quote.couponApplied,
                isActive: true,
              },
        data: { usedCount: { increment: 1 } },
      });
      if (inc.count === 0) {
        throw new Error(`Coupon "${quote.couponApplied}" has reached its usage limit.`);
      }
    }

    return created;
  });

  await recordAudit({
    actorUserId: input.userId ?? null,
    actorEmail: input.email,
    action: "ORDER_CREATED",
    entityType: "Order",
    entityId: order.id,
    details: { orderNumber: order.orderNumber, grandTotalPaise: order.grandTotalPaise },
  });

  return { order, quote };
}

/**
 * Validated order state-machine transition with inventory commit/release.
 */
export async function transitionOrderStatus(
  orderId: string,
  nextStatus: OrderStatus,
  options: { note?: string; actorUserId?: string | null; actorEmail?: string | null; skipPaymentCheck?: boolean } = {}
) {
  const existing = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!existing) throw new Error("Order not found");

  const current = existing.status as OrderStatus;
  if (current === nextStatus) return existing;

  const allowed = ORDER_TRANSITIONS[current] ?? [];
  if (!allowed.includes(nextStatus)) {
    throw new Error(`Invalid order transition from ${current} to ${nextStatus}`);
  }

  const updated = await prisma.$transaction(async (tx) => {
    // Handle inventory commitment or release on key transitions
    if (current === "PendingPayment" && nextStatus === "Paid") {
      for (const item of existing.items) {
        await tx.inventoryLevel.updateMany({
          where: { skuId: item.skuId, reserved: { gte: item.quantity } },
          data: { reserved: { decrement: item.quantity } },
        });
        await tx.inventoryMovement.create({
          data: {
            skuId: item.skuId,
            movementType: "COMMIT",
            quantityDelta: 0,
            reason: `Payment confirmed for ${existing.orderNumber}`,
            referenceType: "Order",
            referenceId: existing.orderNumber,
            createdByUserId: options.actorUserId ?? null,
          },
        });
      }
    }

    if (
      current === "PendingPayment" &&
      (nextStatus === "PaymentFailed" || nextStatus === "Cancelled")
    ) {
      for (const item of existing.items) {
        await tx.inventoryLevel.updateMany({
          where: { skuId: item.skuId, reserved: { gte: item.quantity } },
          data: {
            reserved: { decrement: item.quantity },
            available: { increment: item.quantity },
          },
        });
        await tx.inventoryMovement.create({
          data: {
            skuId: item.skuId,
            movementType: "RELEASE",
            quantityDelta: item.quantity,
            reason: `Released stock (${nextStatus}) for ${existing.orderNumber}`,
            referenceType: "Order",
            referenceId: existing.orderNumber,
            createdByUserId: options.actorUserId ?? null,
          },
        });
      }
    }

    const paymentStatus =
      nextStatus === "Paid"
        ? "PAID"
        : nextStatus === "PaymentFailed"
          ? "FAILED"
          : nextStatus === "Refunded"
            ? "REFUNDED"
            : existing.paymentStatus;

    const order = await tx.order.update({
      where: { id: orderId },
      data: { status: nextStatus, paymentStatus },
      include: { items: true, statusEvents: { orderBy: { createdAt: "desc" } } },
    });

    await tx.orderStatusEvent.create({
      data: {
        orderId,
        fromStatus: current,
        toStatus: nextStatus,
        note: options.note ?? `Transitioned to ${nextStatus}`,
        actorUserId: options.actorUserId ?? null,
      },
    });

    return order;
  });

  await recordAudit({
    actorUserId: options.actorUserId ?? null,
    actorEmail: options.actorEmail ?? null,
    action: "ORDER_STATUS_CHANGED",
    entityType: "Order",
    entityId: orderId,
    details: { orderNumber: existing.orderNumber, from: current, to: nextStatus, note: options.note },
  });

  return updated;
}
