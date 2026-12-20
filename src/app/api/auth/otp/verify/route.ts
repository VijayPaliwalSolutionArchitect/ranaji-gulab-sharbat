import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { sha256Hex } from "@/server/security";

const schema = z.object({
  challengeId: z.string().min(1),
  code: z.string().regex(/^\d{6}$/),
});

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid 6-digit code." }, { status: 400 });

  const ch = await prisma.otpChallenge.findUnique({ where: { id: parsed.data.challengeId } });
  if (!ch || ch.verifiedAt || ch.expiresAt.getTime() < Date.now() || ch.attempts >= 5) {
    return NextResponse.json({ error: "Code expired or max attempts exceeded." }, { status: 400 });
  }

  if (ch.codeHash !== sha256Hex(parsed.data.code)) {
    await prisma.otpChallenge.update({ where: { id: ch.id }, data: { attempts: { increment: 1 } } });
    return NextResponse.json({ error: "Incorrect verification code." }, { status: 401 });
  }

  await prisma.otpChallenge.update({ where: { id: ch.id }, data: { verifiedAt: new Date() } });
  return NextResponse.json({ ok: true, verified: true, destination: ch.destination });
}
