import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { verifyTotp } from "@/server/modules/mfa";
import { recordAudit } from "@/server/audit";

const schema = z.object({ code: z.string().regex(/^\d{6}$/) });

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a 6-digit authenticator code." }, { status: 400 });

  const enrollment = await prisma.mfaEnrollment.findUnique({ where: { userId: auth.session.sub } });
  if (!enrollment) return NextResponse.json({ error: "Enroll MFA first." }, { status: 404 });

  if (!verifyTotp(enrollment.totpSecret, parsed.data.code)) {
    return NextResponse.json({ error: "Invalid TOTP code." }, { status: 401 });
  }

  await prisma.mfaEnrollment.update({
    where: { userId: auth.session.sub },
    data: { enabled: true },
  });

  await recordAudit({
    actorUserId: auth.session.sub,
    actorEmail: auth.session.email,
    action: "MFA_ENABLED",
    entityType: "MfaEnrollment",
    entityId: enrollment.id,
  });

  return NextResponse.json({ ok: true, mfaEnabled: true });
}
