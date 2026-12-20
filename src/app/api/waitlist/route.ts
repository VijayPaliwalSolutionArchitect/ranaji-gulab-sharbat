import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { checkRateLimit } from "@/server/rate-limit";
import { getClientIpHash, sanitizeText } from "@/server/security";

const schema = z.object({
  productSlug: z.string().min(2).max(80),
  skuCode: z.string().max(40).optional().nullable(),
  email: z.string().email().max(160),
  phone: z.string().max(20).optional().or(z.literal("")),
  city: z.string().max(80).optional().or(z.literal("")),
});

export async function POST(req: NextRequest) {
  const rl = checkRateLimit(`waitlist:${getClientIpHash(req)}`, 15, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Please wait a moment and try again." }, { status: 429 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const email = parsed.data.email.trim().toLowerCase();
  const productSlug = parsed.data.productSlug.trim().toLowerCase();

  await prisma.waitlistEntry.upsert({
    where: { productSlug_email: { productSlug, email } },
    update: {
      skuCode: parsed.data.skuCode ?? null,
      phone: parsed.data.phone?.trim() || null,
      city: parsed.data.city ? sanitizeText(parsed.data.city, 80) : null,
      notified: false,
    },
    create: {
      productSlug,
      skuCode: parsed.data.skuCode ?? null,
      email,
      phone: parsed.data.phone?.trim() || null,
      city: parsed.data.city ? sanitizeText(parsed.data.city, 80) : null,
    },
  });

  return NextResponse.json(
    { ok: true, message: "You are on the batch release waitlist. We will notify you first." },
    { status: 201 }
  );
}
