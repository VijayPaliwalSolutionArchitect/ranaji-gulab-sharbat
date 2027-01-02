import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import {
  getClientIpHash,
  hashPassword,
  sha256Hex,
  verifySameOrigin,
} from "@/server/security";
import { checkRateLimit } from "@/server/rate-limit";

const schema = z.object({
  token: z.string().min(16, "Reset token is required.").max(256),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128),
});

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ipHash = getClientIpHash(req);
  const rl = checkRateLimit(`auth:reset:${ipHash}`, 5, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many password reset attempts. Please try again later." },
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
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid reset payload." },
      { status: 400 }
    );
  }

  const tokenHash = sha256Hex(parsed.data.token.trim());
  const now = new Date();

  const result = await prisma.$transaction(async (tx) => {
    const record = await tx.passwordResetToken.findUnique({
      where: { tokenHash },
    });
    if (!record || record.consumedAt || record.expiresAt <= now) {
      return { ok: false as const };
    }

    const updated = await tx.passwordResetToken.updateMany({
      where: { id: record.id, consumedAt: null },
      data: { consumedAt: now },
    });
    if (updated.count === 0) {
      return { ok: false as const };
    }

    await tx.user.update({
      where: { id: record.userId },
      data: { passwordHash: hashPassword(parsed.data.newPassword) },
    });

    // Revoke every active refresh session so stolen tokens cannot persist
    await tx.refreshToken.updateMany({
      where: { userId: record.userId, revokedAt: null },
      data: { revokedAt: now },
    });

    return { ok: true as const };
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: "Reset link is invalid or has expired. Please request a new one." },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    message: "Your password has been updated. Please sign in with your new password.",
  });
}
