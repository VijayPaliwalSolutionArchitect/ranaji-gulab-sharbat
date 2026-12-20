import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { clearAuthCookies, requireAuth } from "@/server/modules/identity";
import { recordAudit } from "@/server/audit";
import { verifySameOrigin } from "@/server/security";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const result = await prisma.refreshToken.updateMany({
    where: { userId: auth.session.sub, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  await recordAudit({
    actorUserId: auth.session.sub,
    actorEmail: auth.session.email,
    action: "LOGOUT_ALL_SESSIONS",
    entityType: "User",
    entityId: auth.session.sub,
    details: { revokedCount: result.count },
  });

  const res = NextResponse.json({ ok: true, revokedCount: result.count });
  clearAuthCookies(res);
  return res;
}
