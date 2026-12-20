import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { sha256Hex, getClientIpHash } from "@/server/security";
import { checkRateLimit } from "@/server/rate-limit";

const schema = z.object({
  destination: z.string().min(5).max(160),
});

export async function POST(req: NextRequest) {
  const rl = checkRateLimit(`otp:${getClientIpHash(req)}`, 8, 60 * 1000);
  if (!rl.allowed) return NextResponse.json({ error: "Please wait before requesting another OTP." }, { status: 429 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid email or phone." }, { status: 400 });

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const challenge = await prisma.otpChallenge.create({
    data: {
      destination: parsed.data.destination.trim().toLowerCase(),
      codeHash: sha256Hex(code),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    },
  });

  if (process.env.NODE_ENV !== "production") {
    console.log(`[DEV OTP] ${challenge.destination} -> ${code}`);
  }

  return NextResponse.json({
    ok: true,
    challengeId: challenge.id,
    expiresInSeconds: 300,
    message: "If valid, a 6-digit verification code has been queued (DLT SMS/Email in prod).",
    ...(process.env.NODE_ENV !== "production" ? { devPreviewCode: code } : {}),
  });
}
