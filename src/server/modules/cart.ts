import { prisma } from "@/server/db";
import {
  FREE_SHIPPING_THRESHOLD_PAISE,
  STANDARD_SHIPPING_FEE_PAISE,
} from "@/lib/constants";

export interface QuoteItemInput {
  skuId: string;
  quantity: number;
}

export interface QuotedLine {
  skuId: string;
  sku: string;
  productSlug: string;
  productName: string;
  variantLabel: string;
  volumeMl: number;
  quantity: number;
  unitPricePaise: number;
  mrpPaise: number;
  gstRateBps: number;
  taxPaise: number;
  lineTotalPaise: number;
  available: number;
  maxPerOrder: number;
}

export interface CartQuote {
  items: QuotedLine[];
  itemCount: number;
  subtotalPaise: number;
  discountPaise: number;
  taxPaise: number;
  shippingPaise: number;
  grandTotalPaise: number;
  freeShippingThresholdPaise: number;
  currency: "INR";
  warnings: string[];
  couponApplied: string | null;
}

/**
 * Authoritative server-side cart quote calculator.
 * Never trusts browser-supplied prices, taxes or totals.
 * Prices are treated as GST-inclusive for retail Indian e-commerce clarity,
 * with tax component extracted explicitly for invoice breakdown.
 */
export async function computeCartQuote(
  rawItems: QuoteItemInput[],
  couponCode?: string | null
): Promise<CartQuote> {
  const warnings: string[] = [];
  const merged = new Map<string, number>();

  for (const item of rawItems) {
    const qty = Math.floor(Number(item.quantity));
    if (!item.skuId || !Number.isFinite(qty) || qty <= 0) continue;
    merged.set(item.skuId, (merged.get(item.skuId) ?? 0) + qty);
  }

  if (merged.size === 0) {
    return {
      items: [],
      itemCount: 0,
      subtotalPaise: 0,
      discountPaise: 0,
      taxPaise: 0,
      shippingPaise: 0,
      grandTotalPaise: 0,
      freeShippingThresholdPaise: FREE_SHIPPING_THRESHOLD_PAISE,
      currency: "INR",
      warnings,
      couponApplied: null,
    };
  }

  const skuRecords = await prisma.productSku.findMany({
    where: { id: { in: Array.from(merged.keys()) } },
    include: { product: true, inventory: true },
  });

  const quoted: QuotedLine[] = [];
  let subtotalPaise = 0;
  let taxPaise = 0;
  let itemCount = 0;

  for (const [skuId, requestedQty] of merged.entries()) {
    const sku = skuRecords.find((s) => s.id === skuId);
    if (!sku) {
      warnings.push(`One item is no longer available and was excluded.`);
      continue;
    }
    if (!sku.isPurchasable || sku.status !== "ACTIVE" || sku.product.status !== "ACTIVE") {
      warnings.push(`${sku.product.name} (${sku.label}) is not currently open for orders.`);
      continue;
    }

    const available = Math.max(0, sku.inventory?.available ?? 0);
    if (available <= 0) {
      warnings.push(`${sku.product.name} (${sku.label}) is currently out of stock.`);
      continue;
    }

    const cappedQty = Math.min(requestedQty, sku.maxPerOrder, available);
    if (cappedQty < requestedQty) {
      warnings.push(
        `Adjusted ${sku.label} quantity to ${cappedQty} (pilot limit: max ${sku.maxPerOrder}/order, ${available} in stock).`
      );
    }

    const lineTotalPaise = sku.pricePaise * cappedQty;
    // Extract included GST component: tax = total * rate / (10000 + rate)
    const lineTaxPaise = Math.round(
      (lineTotalPaise * sku.gstRateBps) / (10000 + sku.gstRateBps)
    );

    quoted.push({
      skuId: sku.id,
      sku: sku.sku,
      productSlug: sku.product.slug,
      productName: sku.product.name,
      variantLabel: sku.label,
      volumeMl: sku.volumeMl,
      quantity: cappedQty,
      unitPricePaise: sku.pricePaise,
      mrpPaise: sku.mrpPaise,
      gstRateBps: sku.gstRateBps,
      taxPaise: lineTaxPaise,
      lineTotalPaise,
      available,
      maxPerOrder: sku.maxPerOrder,
    });

    subtotalPaise += lineTotalPaise;
    taxPaise += lineTaxPaise;
    itemCount += cappedQty;
  }

  let discountPaise = 0;
  let couponApplied: string | null = null;
  const normalizedCoupon = couponCode?.trim().toUpperCase();
  if (normalizedCoupon && subtotalPaise > 0) {
    const dbCoupon = await prisma.coupon.findUnique({ where: { code: normalizedCoupon } });
    const now = Date.now();
    const expired = dbCoupon?.expiresAt ? dbCoupon.expiresAt.getTime() < now : false;
    const exhausted =
      dbCoupon?.usageLimit != null ? dbCoupon.usedCount >= dbCoupon.usageLimit : false;

    if (!dbCoupon || !dbCoupon.isActive || expired || exhausted) {
      warnings.push(`Coupon "${normalizedCoupon}" is invalid, expired, or no longer active.`);
    } else if (subtotalPaise < dbCoupon.minOrderPaise) {
      warnings.push(
        `Coupon "${normalizedCoupon}" requires a minimum order of ₹${(dbCoupon.minOrderPaise / 100).toFixed(0)}.`
      );
    } else {
      if (dbCoupon.discountType === "PERCENT") {
        const raw = Math.round((subtotalPaise * dbCoupon.value) / 100);
        discountPaise =
          dbCoupon.maxDiscountPaise != null ? Math.min(raw, dbCoupon.maxDiscountPaise) : raw;
      } else {
        discountPaise = Math.min(dbCoupon.value, subtotalPaise);
      }
      couponApplied = dbCoupon.code;
    }
  }

  const afterDiscount = Math.max(0, subtotalPaise - discountPaise);
  const shippingPaise =
    afterDiscount === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD_PAISE
      ? 0
      : STANDARD_SHIPPING_FEE_PAISE;
  const grandTotalPaise = afterDiscount + shippingPaise;

  return {
    items: quoted,
    itemCount,
    subtotalPaise,
    discountPaise,
    taxPaise,
    shippingPaise,
    grandTotalPaise,
    freeShippingThresholdPaise: FREE_SHIPPING_THRESHOLD_PAISE,
    currency: "INR",
    warnings,
    couponApplied,
  };
}

/**
 * Safely merge a guest session cart into an authenticated user's cart on login.
 */
export async function mergeGuestCartIntoUser(
  guestSessionKey: string | undefined,
  userId: string
) {
  if (!guestSessionKey) return;
  const guestCart = await prisma.cart.findUnique({
    where: { sessionKey: guestSessionKey },
    include: { items: true },
  });
  if (!guestCart || guestCart.items.length === 0) return;

  const userSessionKey = `user:${userId}`;
  const userCart = await prisma.cart.upsert({
    where: { sessionKey: userSessionKey },
    update: { userId },
    create: { sessionKey: userSessionKey, userId },
  });

  for (const item of guestCart.items) {
    const existing = await prisma.cartItem.findUnique({
      where: { cartId_skuId: { cartId: userCart.id, skuId: item.skuId } },
    });
    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: Math.min(4, existing.quantity + item.quantity) },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: userCart.id,
          skuId: item.skuId,
          quantity: Math.min(4, item.quantity),
        },
      });
    }
  }

  await prisma.cartItem.deleteMany({ where: { cartId: guestCart.id } });
}
