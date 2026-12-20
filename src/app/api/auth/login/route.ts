import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import {
  getClientIpHash,
  getUserAgentHash,
  verifyPassword,
  verifySameOrigin,
} from "@/server/security";
import { checkRateLimit } from "@/server/rate-limit";
import {
  attachAuthCookies,
  issueSessionTokens,
  toPublicUser,
} from "@/server/modules/identity";
import { mergeGuestCartIntoUser } from "@/server/modules/cart";
import { COOKIE_CART_SESSION } from "@/lib/constants";

const loginSchema = z.object({
  email: z.string().email().max(160),
  password: z.string().min(1).max(128),
});

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ipHash = getClientIpHash(req);
  const rl = checkRateLimit(`auth:login:${ipHash}`, 20, 60 * 1000);
  if (!rl.allowed) {
    await prisma.loginEvent.create({
      data: {
        emailAttempted: "rate-limited",
        outcome: "RATE_LIMITED",
        ipHash,
        userAgentHash: getUserAgentHash(req),
      },
    });
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a minute and try again." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email and password." }, { status: 400 });
  }

  const emailNormalized = parsed.data.email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { emailNormalized } });

  if (!user || user.status !== "ACTIVE" || !verifyPassword(parsed.data.password, user.passwordHash)) {
    await prisma.loginEvent.create({
      data: {
        userId: user?.id ?? null,
        emailAttempted: emailNormalized,
        outcome: "INVALID_CREDENTIALS",
        ipHash,
        userAgentHash: getUserAgentHash(req),
      },
    });
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  await prisma.loginEvent.create({
    data: {
      userId: user.id,
      emailAttempted: emailNormalized,
      outcome: "SUCCESS",
      ipHash,
      userAgentHash: getUserAgentHash(req),
    },
  });

  // Merge guest cart safely on sign in
  const guestCartKey = req.cookies.get(COOKIE_CART_SESSION)?.value;
  await mergeGuestCartIntoUser(guestCartKey, user.id);

  const { accessToken, rawRefresh } = await issueSessionTokens(user, {
    deviceLabel: req.headers.get("user-agent")?.slice(0, 80) ?? "Web browser",
    ipHash,
  });

  const res = NextResponse.json({ user: toPublicUser(user) });
  attachAuthCookies(res, accessToken, rawRefresh);
  return res;
}
