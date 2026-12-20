import { NextRequest, NextResponse } from "next/server";
import { COOKIE_REFRESH_TOKEN } from "@/lib/constants";
import {
  attachAuthCookies,
  clearAuthCookies,
  rotateRefreshToken,
  toPublicUser,
} from "@/server/modules/identity";
import { getClientIpHash, verifySameOrigin } from "@/server/security";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const rawRefresh = req.cookies.get(COOKIE_REFRESH_TOKEN)?.value;
  if (!rawRefresh) {
    return NextResponse.json({ error: "No refresh session present" }, { status: 401 });
  }

  const result = await rotateRefreshToken(rawRefresh, {
    deviceLabel: req.headers.get("user-agent")?.slice(0, 80) ?? "Web browser",
    ipHash: getClientIpHash(req),
  });

  if (!result.ok) {
    const res = NextResponse.json(
      {
        error:
          result.reason === "REUSE_DETECTED"
            ? "Security event detected: session family revoked. Please sign in again."
            : "Session expired. Please sign in again.",
        reason: result.reason,
      },
      { status: 401 }
    );
    clearAuthCookies(res);
    return res;
  }

  const res = NextResponse.json({ user: toPublicUser(result.user) });
  attachAuthCookies(res, result.accessToken, result.rawRefresh);
  return res;
}
