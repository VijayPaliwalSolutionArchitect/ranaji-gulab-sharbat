import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { ADMIN_ROLES } from "@/lib/constants";

/**
 * Admin FX & Margin Simulator (ADM-03): computes indicative contribution margin
 * per market/SKU under a configurable FX shock % and COGS midpoint (₹475/500 ml).
 */
export async function GET(req: NextRequest) {
  const auth = await requireAuth(ADMIN_ROLES);
  if (!auth.ok) return auth.response;

  const fxShockPct = Number(req.nextUrl.searchParams.get("shock") ?? "0");
  const safeShock = Number.isFinite(fxShockPct) ? Math.max(-40, Math.min(40, fxShockPct)) : 0;
  const cogs500mlInr = 550; // Provisioned midpoint (sharbat ₹475 + bottle/cap/label ₹75)

  const [markets, fxRates, books] = await Promise.all([
    prisma.marketProfile.findMany({ orderBy: [{ rolloutPhase: "asc" }, { code: "asc" }] }),
    prisma.fxRate.findMany(),
    prisma.priceBook.findMany({ where: { channel: "D2C" }, include: { entries: true } }),
  ]);

  const rows = markets.map((m) => {
    const fx = fxRates.find((f) => f.quoteCurrency === m.currency)?.rate ?? 1;
    const adjustedFx = m.currency === "INR" ? 1 : fx * (1 + safeShock / 100);
    const pb = books.find((b) => b.marketCode === m.code);
    const entry = pb?.entries.find((e) => e.skuCode === "RNJ-GUL-500");
    const priceLocalMajor = (entry?.amountMinor ?? 0) / 100;
    const priceInrEquiv = adjustedFx > 0 ? priceLocalMajor / adjustedFx : 0;
    const marginInr = priceInrEquiv - cogs500mlInr;
    const marginPct = priceInrEquiv > 0 ? (marginInr / priceInrEquiv) * 100 : 0;

    return {
      marketCode: m.code,
      marketName: m.name,
      flag: m.flag,
      currency: m.currency,
      priceLocal: `${m.currencySymbol}${priceLocalMajor.toFixed(m.currency === "INR" ? 0 : 2)}`,
      priceInrEquiv: Math.round(priceInrEquiv),
      cogsInr: cogs500mlInr,
      marginInr: Math.round(marginInr),
      marginPct: Number(marginPct.toFixed(1)),
      status: marginPct < 25 ? "LOW_MARGIN" : "HEALTHY",
    };
  });

  return NextResponse.json({ shockPct: safeShock, rows });
}
