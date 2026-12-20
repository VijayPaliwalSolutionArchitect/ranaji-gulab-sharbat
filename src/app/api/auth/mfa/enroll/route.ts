import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { computeTotp, generateTotpSecret } from "@/server/modules/mfa";
import { generateOpaqueToken, sha256Hex } from "@/server/security";

export async function POST() {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const secret = generateTotpSecret();
  const recoveryPlain = Array.from({ length: 4 }).map(() =>
    generateOpaqueToken(4).replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 8)
  );

  await prisma.mfaEnrollment.upsert({
    where: { userId: auth.session.sub },
    update: {
      totpSecret: secret,
      recoveryCodes: JSON.stringify(recoveryPlain.map(sha256Hex)),
      enabled: false,
    },
    create: {
      userId: auth.session.sub,
      totpSecret: secret,
      recoveryCodes: JSON.stringify(recoveryPlain.map(sha256Hex)),
      enabled: false,
    },
  });

  const issuer = "RANAJI";
  const otpauthUri = `otpauth://totp/${issuer}:${encodeURIComponent(auth.session.email)}?secret=${secret}&issuer=${issuer}`;

  return NextResponse.json({
    ok: true,
    secret,
    otpauthUri,
    recoveryCodes: recoveryPlain,
    ...(process.env.NODE_ENV !== "production" ? { devCurrentCode: computeTotp(secret) } : {}),
  });
}
