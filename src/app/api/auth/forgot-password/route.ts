import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import {
  generateOpaqueToken,
  getClientIpHash,
  sha256Hex,
  verifySameOrigin,
} from "@/server/security";
import { checkRateLimit } from "@/server/rate-limit";

const schema = z.object({
  email: z.string().email().max(160),
});

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ipHash = getClientIpHash(req);
  const rl = checkRateLimit(`auth:forgot:${ipHash}`, 5, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many reset requests. Please try again later." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  // Always return a generic message to avoid user enumeration
  const emailNormalized = parsed.data.email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { emailNormalized } });
  if (user) {
    const rawToken = generateOpaqueToken(24);
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: sha256Hex(rawToken),
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      },
    });
    // In production, send via configured transactional email provider (never return token in prod)
    if (process.env.NODE_ENV !== "production") {
      console.log(`[DEV PASSWORD RESET] ${emailNormalized} -> token: ${rawToken}`);
    }
  }

  return NextResponse.json({
    ok: true,
    message:
      "If an account exists for that email, password reset instructions have been queued.",
  });
}
