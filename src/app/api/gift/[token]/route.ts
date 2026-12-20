import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";

/**
 * Recipient-facing gift link API (CHK-06 / UX-19).
 * Intentionally NEVER returns any price or payment details!
 */
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const gift = await prisma.giftDelivery.findUnique({ where: { token: token.toUpperCase() } });
  if (!gift || gift.expiresAt.getTime() < Date.now()) {
    return NextResponse.json({ error: "Gift link not found or expired." }, { status: 404 });
  }
  return NextResponse.json({
    gift: {
      token: gift.token,
      senderName: gift.senderName,
      recipientName: gift.recipientName,
      giftMessage: gift.giftMessage,
      ribbonStyle: gift.ribbonStyle,
      bottleCount: gift.bottleCount,
      status: gift.status,
      preferredDate: gift.preferredDate,
    },
  });
}

const acceptSchema = z.object({
  line1: z.string().min(4).max(160),
  city: z.string().min(2).max(80),
  state: z.string().min(2).max(80),
  postalCode: z.string().min(4).max(12),
  phone: z.string().min(8).max(20),
  preferredDate: z.string().min(4),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const parsed = acceptSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please provide valid delivery details." }, { status: 400 });

  const gift = await prisma.giftDelivery.findUnique({ where: { token: token.toUpperCase() } });
  if (!gift || gift.expiresAt.getTime() < Date.now()) {
    return NextResponse.json({ error: "Gift link not found or expired." }, { status: 404 });
  }

  const updated = await prisma.giftDelivery.update({
    where: { id: gift.id },
    data: {
      addressJson: JSON.stringify({
        line1: parsed.data.line1,
        city: parsed.data.city,
        state: parsed.data.state,
        postalCode: parsed.data.postalCode,
        phone: parsed.data.phone,
      }),
      preferredDate: new Date(parsed.data.preferredDate),
      status: "SCHEDULED",
    },
  });

  return NextResponse.json({ ok: true, status: updated.status, preferredDate: updated.preferredDate });
}
