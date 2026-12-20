import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { getSessionUser } from "@/server/modules/identity";
import { COOKIE_CONSENT, COOKIE_MARKET } from "@/lib/constants";
import { generateOpaqueToken, getClientIpHash } from "@/server/security";

export async function GET(req: NextRequest) {
  const sessionKey = req.cookies.get(COOKIE_CONSENT)?.value;
  if (!sessionKey) return NextResponse.json({ consent: null });
  const consent = await prisma.consentRecord.findFirst({
    where: { sessionKey },
    orderBy: { capturedAt: "desc" },
  });
  return NextResponse.json({ consent });
}

const schema = z.object({
  functional: z.boolean(),
  analytics: z.boolean(),
  marketing: z.boolean(),
  marketCode: z.string().min(2).max(4).optional(),
});

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid consent payload" }, { status: 400 });

  const user = await getSessionUser();
  const sessionKey = req.cookies.get(COOKIE_CONSENT)?.value || `cmp_${generateOpaqueToken(12)}`;
  const marketCode = parsed.data.marketCode?.toUpperCase() || req.cookies.get(COOKIE_MARKET)?.value || "IN";

  const record = await prisma.consentRecord.create({
    data: {
      sessionKey,
      userId: user?.sub ?? null,
      marketCode,
      policyVersion: "v2.0",
      necessary: true,
      functional: parsed.data.functional,
      analytics: parsed.data.analytics,
      marketing: parsed.data.marketing,
      ipHash: getClientIpHash(req),
    },
  });

  const res = NextResponse.json({ ok: true, consent: record }, { status: 201 });
  res.cookies.set(COOKIE_CONSENT, sessionKey, { sameSite: "lax", path: "/", maxAge: 365 * 24 * 60 * 60 });
  return res;
}
