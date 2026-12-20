import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { generateOpaqueToken } from "@/server/security";

const schema = z.object({
  senderName: z.string().min(2).max(80),
  recipientName: z.string().min(2).max(80),
  recipientEmail: z.string().email().max(160),
  giftMessage: z.string().min(2).max(300),
  ribbonStyle: z.string().max(60).default("Chaitri Rose Silk"),
  bottleCount: z.number().int().min(1).max(6).default(1),
});

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Complete all gift details." }, { status: 400 });

  const token = `GIFT-${generateOpaqueToken(8).replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 10)}`;
  const orderNumber = `RNJ-GIFT-${Math.floor(1000 + Math.random() * 9000)}`;

  const gift = await prisma.giftDelivery.create({
    data: {
      token,
      orderNumber,
      senderName: parsed.data.senderName.trim(),
      recipientName: parsed.data.recipientName.trim(),
      recipientEmail: parsed.data.recipientEmail.toLowerCase(),
      giftMessage: parsed.data.giftMessage.trim(),
      ribbonStyle: parsed.data.ribbonStyle,
      bottleCount: parsed.data.bottleCount,
      status: "PENDING_RECIPIENT",
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });

  return NextResponse.json({
    ok: true,
    token: gift.token,
    recipientUrl: `/gift/${gift.token}`,
    gift,
  }, { status: 201 });
}
