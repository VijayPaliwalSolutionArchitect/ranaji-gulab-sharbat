import { prisma } from "@/server/db";

/**
 * Compute authoritative cross-border landed-cost quote using human-set PriceBooks (INT-03),
 * TaxRules, DutyRates (HS 2106), ShippingZones, IOSS checks (PAY-05), and fail-closed
 * import restrictions (FUL-05).
 */
export async function computeLandedCostQuote(params: {
  marketCode: string;
  items: Array<{ skuCode: string; quantity: number }>;
}) {
  const code = params.marketCode.trim().toUpperCase();
  const [market, taxRule, dutyRule, zone, priceBook] = await Promise.all([
    prisma.marketProfile.findUnique({ where: { code } }),
    prisma.taxRule.findUnique({ where: { marketCode: code } }),
    prisma.dutyRate.findUnique({ where: { marketCode_hsCode: { marketCode: code, hsCode: "2106" } } }),
    prisma.shippingZone.findUnique({ where: { marketCode: code } }),
    prisma.priceBook.findFirst({
      where: { marketCode: code, channel: "D2C", isActive: true },
      include: { entries: true },
    }),
  ]);

  if (!market || !market.isActive) {
    throw new Error(`Market "${code}" is not active.`);
  }

  // Fail-closed import restriction check (FUL-05)
  if (market.importRestricted || zone?.importRuleState === "BLOCKED") {
    return {
      blocked: true as const,
      marketCode: market.code,
      reason:
        market.restrictionNote ??
        `Cross-border food shipments to ${market.name} are paused pending import clearance.`,
    };
  }

  let subtotalMinor = 0;
  const lines: Array<{ skuCode: string; quantity: number; unitMinor: number; lineTotalMinor: number }> = [];

  for (const item of params.items) {
    const qty = Math.max(1, Math.min(10, Math.floor(item.quantity)));
    const entry = priceBook?.entries.find((e) => e.skuCode === item.skuCode);
    if (!entry) {
      throw new Error(`SKU "${item.skuCode}" has no approved price book entry in ${market.code}.`);
    }
    const lineTotal = entry.amountMinor * qty;
    subtotalMinor += lineTotal;
    lines.push({ skuCode: item.skuCode, quantity: qty, unitMinor: entry.amountMinor, lineTotalMinor: lineTotal });
  }

  const shippingMinor =
    !zone || subtotalMinor >= zone.freeAboveMinor ? 0 : zone.baseFeeMinor;

  // Duty computation respecting de minimis & EU IOSS
  const dutyRateBps = dutyRule?.rateBps ?? 0;
  const deMinimis = dutyRule?.deMinimisMinor ?? 0;
  const dutyExempt = subtotalMinor <= deMinimis && deMinimis > 0;
  const dutyMinor = dutyExempt ? 0 : Math.round((subtotalMinor * dutyRateBps) / 10000);

  const iossApplied = Boolean(
    taxRule?.iossEligible &&
      taxRule.iossThresholdMinor != null &&
      subtotalMinor <= taxRule.iossThresholdMinor
  );

  // Tax extraction (INCLUSIVE) or addition (EXCLUSIVE)
  const taxRateBps = taxRule?.rateBps ?? 0;
  let taxMinor = 0;
  let grandTotalMinor = 0;

  if (market.taxModel === "INCLUSIVE") {
    taxMinor = Math.round((subtotalMinor * taxRateBps) / (10000 + taxRateBps));
    grandTotalMinor = subtotalMinor + shippingMinor + dutyMinor;
  } else {
    taxMinor = Math.round(((subtotalMinor + shippingMinor) * taxRateBps) / 10000);
    grandTotalMinor = subtotalMinor + shippingMinor + dutyMinor + taxMinor;
  }

  return {
    blocked: false as const,
    marketCode: market.code,
    marketName: market.name,
    currency: market.currency,
    taxModel: market.taxModel,
    taxName: taxRule?.taxName ?? market.taxLabel,
    incoterm: market.incotermDefault,
    warehouseCode: zone?.warehouseCode ?? market.warehouseCode,
    carrierName: zone?.carrierName ?? "Cross-Border Courier",
    etaLabel: zone?.etaLabel ?? "5–8 business days",
    iossApplied,
    dutyExempt,
    lines,
    subtotalMinor,
    shippingMinor,
    dutyMinor,
    taxMinor,
    grandTotalMinor,
    restrictionNote: market.restrictionNote,
  };
}
