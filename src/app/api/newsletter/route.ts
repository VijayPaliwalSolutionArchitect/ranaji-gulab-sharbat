import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { checkRateLimit } from "@/server/rate-limit";
import { getClientIpHash } from "@/server/security";

const schema = z.object({
  email: z.string().email().max(160),
  locale: z.enum(["en", "hi"]).optional(),
});

export async function POST(req: NextRequest) {
  const rl = checkRateLimit(`newsletter:${getClientIpHash(req)}`, 10, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Please try again shortly." }, { status: 429 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const emailNormalized = parsed.data.email.trim().toLowerCase();
  await prisma.newsletterSubscriber.upsert({
    where: { emailNormalized },
    update: { unsubscribedAt: null, locale: parsed.data.locale ?? "en" },
    create: { emailNormalized, locale: parsed.data.locale ?? "en" },
  });

  return NextResponse.json({ ok: true, message: "Thank you for joining the RANAJI pilot list." });
}
