import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";

export async function GET() {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const sessions = await prisma.refreshToken.findMany({
    where: {
      userId: auth.session.sub,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      deviceLabel: true,
      createdAt: true,
      expiresAt: true,
      familyId: true,
    },
  });

  return NextResponse.json({ sessions });
}
