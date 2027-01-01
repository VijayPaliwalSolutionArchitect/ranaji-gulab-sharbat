import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { generateOpaqueToken } from "@/server/security";

export async function GET(req: NextRequest) {
  const code = (req.nextUrl.searchParams.get("code") ?? "").trim().toUpperCase();
  if (!code) return NextResponse.json({ error: "Provide gift card code" }, { status: 400 });

  const card = await prisma.giftCard.findUnique({ where: { code } });
  if (!card) return NextResponse.json({ error: "Gift card not found" }, { status: 404 });

  return NextResponse.json({
    code: card.code,
    currency: card.currency,
    balanceMinor: card.balanceMinor,
    initialMinor: card.initialMinor,
    status: card.status,
    message: card.message,
  });
}

const createSchema = z.object({
  amountMinor: z.number().int().min(50000).max(2000000),
  currency: z.string().min(3).max(3).default("INR"),
  recipientEmail: z.string().email().max(160),
  message: z.string().max(240).optional(),
});

export async function POST(req: NextRequest) {
  // Fail-closed: complimentary gift card issuance requires a cryptographically verified ADMIN session.
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.ok) return auth.response;
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_MOCK_PAYMENTS !== "true") {
    return NextResponse.json(
      { error: "Live payment gateway is required to issue gift cards in production." },
      { status: 503 }
    );
  }

  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid gift card details (min ₹500)." }, { status: 400 });
  }

  const suffix = generateOpaqueToken(6).replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 6);
  const code = `RNJ-GIFT-${suffix}`;

  const card = await prisma.giftCard.create({
    data: {
      code,
      currency: parsed.data.currency.toUpperCase(),
      initialMinor: parsed.data.amountMinor,
      balanceMinor: parsed.data.amountMinor,
      recipientEmail: parsed.data.recipientEmail.toLowerCase(),
      message: parsed.data.message?.trim() || null,
      status: "ACTIVE",
      txns: {
        create: { deltaMinor: parsed.data.amountMinor, reason: "Gift card issued (pilot demo)" },
      },
    },
  });

  return NextResponse.json({ card }, { status: 201 });
}
