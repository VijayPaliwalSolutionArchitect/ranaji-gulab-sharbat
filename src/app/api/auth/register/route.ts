import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import {
  getClientIpHash,
  hashPassword,
  verifySameOrigin,
} from "@/server/security";
import { checkRateLimit } from "@/server/rate-limit";
import {
  attachAuthCookies,
  issueSessionTokens,
  toPublicUser,
} from "@/server/modules/identity";
import { mergeGuestCartIntoUser } from "@/server/modules/cart";
import { recordAudit } from "@/server/audit";
import { COOKIE_CART_SESSION } from "@/lib/constants";

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email().max(160),
  phone: z.string().min(8).max(20).optional().or(z.literal("")),
  password: z.string().min(8).max(128),
  marketingOptIn: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ipHash = getClientIpHash(req);
  const rl = checkRateLimit(`auth:register:${ipHash}`, 10, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your details.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const emailNormalized = parsed.data.email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { emailNormalized } });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const user = await prisma.user.create({
    data: {
      emailNormalized,
      name: parsed.data.name.trim(),
      phone: parsed.data.phone?.trim() || null,
      passwordHash: hashPassword(parsed.data.password),
      role: "CUSTOMER",
      status: "ACTIVE",
      marketingOptIn: Boolean(parsed.data.marketingOptIn),
    },
  });

  // Merge guest cart safely if present
  const guestCartKey = req.cookies.get(COOKIE_CART_SESSION)?.value;
  await mergeGuestCartIntoUser(guestCartKey, user.id);

  const { accessToken, rawRefresh } = await issueSessionTokens(user, {
    deviceLabel: req.headers.get("user-agent")?.slice(0, 80) ?? "Web browser",
    ipHash,
  });

  await recordAudit({
    actorUserId: user.id,
    actorEmail: user.emailNormalized,
    action: "USER_REGISTERED",
    entityType: "User",
    entityId: user.id,
    ipHash,
  });

  const res = NextResponse.json({ user: toPublicUser(user) }, { status: 201 });
  attachAuthCookies(res, accessToken, rawRefresh);
  return res;
}
