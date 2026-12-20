import { NextRequest, NextResponse } from "next/server";
import { COOKIE_REFRESH_TOKEN } from "@/lib/constants";
import { prisma } from "@/server/db";
import { sha256Hex, verifySameOrigin } from "@/server/security";
import { clearAuthCookies } from "@/server/modules/identity";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const rawRefresh = req.cookies.get(COOKIE_REFRESH_TOKEN)?.value;
  if (rawRefresh) {
    const tokenHash = sha256Hex(rawRefresh);
    await prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  const res = NextResponse.json({ ok: true });
  clearAuthCookies(res);
  return res;
}
