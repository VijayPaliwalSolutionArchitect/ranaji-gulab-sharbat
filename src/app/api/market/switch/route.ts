import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { COOKIE_LOCALE, COOKIE_MARKET } from "@/lib/constants";

const schema = z.object({
  marketCode: z.string().min(2).max(4),
  locale: z.enum(["en", "hi", "ar", "de", "fr", "ms"]).optional(),
});

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid market selection" }, { status: 400 });
  }

  const market = await prisma.marketProfile.findUnique({
    where: { code: parsed.data.marketCode.toUpperCase() },
  });
  if (!market || !market.isActive) {
    return NextResponse.json({ error: "Market not active" }, { status: 404 });
  }

  const nextLocale = parsed.data.locale ?? market.defaultLocale;
  const res = NextResponse.json({ ok: true, market, locale: nextLocale });
  res.cookies.set(COOKIE_MARKET, market.code, { sameSite: "lax", path: "/", maxAge: 365 * 24 * 60 * 60 });
  res.cookies.set(COOKIE_LOCALE, nextLocale, { sameSite: "lax", path: "/", maxAge: 365 * 24 * 60 * 60 });
  return res;
}
