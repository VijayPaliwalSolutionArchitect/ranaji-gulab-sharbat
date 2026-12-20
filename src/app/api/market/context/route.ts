import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { COOKIE_MARKET } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const queryMarket = req.nextUrl.searchParams.get("market")?.toUpperCase();
  const cookieMarket = req.cookies.get(COOKIE_MARKET)?.value?.toUpperCase();
  const cfCountry = req.headers.get("cf-ipcountry")?.toUpperCase();

  const markets = await prisma.marketProfile.findMany({
    where: { isActive: true },
    orderBy: [{ rolloutPhase: "asc" }, { code: "asc" }],
  });

  const preferred = queryMarket || cookieMarket || (markets.some((m) => m.code === cfCountry) ? cfCountry : "IN");
  const current = markets.find((m) => m.code === preferred) ?? markets[0];

  const priceBook = current
    ? await prisma.priceBook.findFirst({
        where: { marketCode: current.code, channel: "D2C", isActive: true },
        include: { entries: true },
      })
    : null;

  return NextResponse.json({
    current,
    suggestedCountry: cfCountry ?? null,
    markets,
    prices: priceBook?.entries ?? [],
  });
}
