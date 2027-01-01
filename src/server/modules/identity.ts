import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import {
  ACCESS_TOKEN_TTL_SECONDS,
  COOKIE_ACCESS_TOKEN,
  COOKIE_REFRESH_TOKEN,
  REFRESH_TOKEN_TTL_DAYS,
  UserRole,
} from "@/lib/constants";
import { generateOpaqueToken, sha256Hex } from "@/server/security";
import { recordAudit } from "@/server/audit";

const JWT_ISSUER = process.env.JWT_ISSUER || "ranaji-platform";
const JWT_AUDIENCE = process.env.JWT_AUDIENCE || "ranaji-web";

const globalForJwt = globalThis as unknown as { __rnjEphemeralJwtSecret?: string };

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_ACCESS_SECRET;
  if (secret && secret.length >= 32) {
    return new TextEncoder().encode(secret);
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("CRITICAL: JWT_ACCESS_SECRET (>= 32 chars) must be set in production.");
  }
  if (!globalForJwt.__rnjEphemeralJwtSecret) {
    globalForJwt.__rnjEphemeralJwtSecret = generateOpaqueToken(32);
  }
  return new TextEncoder().encode(globalForJwt.__rnjEphemeralJwtSecret);
}

export interface AccessTokenClaims {
  sub: string;
  email: string;
  role: UserRole;
  name: string;
  jti: string;
}

export async function signAccessToken(user: {
  id: string;
  emailNormalized: string;
  role: string;
  name: string;
}): Promise<string> {
  const jti = generateOpaqueToken(12);
  return new SignJWT({
    email: user.emailNormalized,
    role: user.role,
    name: user.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setJti(jti)
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TOKEN_TTL_SECONDS}s`)
    .sign(getJwtSecret());
}

export async function verifyAccessToken(
  token: string
): Promise<AccessTokenClaims | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      algorithms: ["HS256"],
    });
    if (!payload.sub || typeof payload.email !== "string" || typeof payload.role !== "string") {
      return null;
    }
    return {
      sub: payload.sub,
      email: payload.email,
      role: payload.role as UserRole,
      name: typeof payload.name === "string" ? payload.name : "",
      jti: typeof payload.jti === "string" ? payload.jti : "",
    };
  } catch {
    return null;
  }
}

export async function issueSessionTokens(
  user: { id: string; emailNormalized: string; role: string; name: string },
  meta: { familyId?: string; deviceLabel?: string; ipHash?: string } = {}
) {
  const accessToken = await signAccessToken(user);
  const rawRefresh = generateOpaqueToken(32);
  const tokenHash = sha256Hex(rawRefresh);
  const familyId = meta.familyId ?? generateOpaqueToken(16);
  const expiresAt = new Date(
    Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000
  );

  const createdRefresh = await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash,
      familyId,
      expiresAt,
      deviceLabel: meta.deviceLabel?.slice(0, 80) ?? "Web browser",
      ipHash: meta.ipHash ?? null,
    },
  });

  return { accessToken, rawRefresh, refreshRecord: createdRefresh };
}

/**
 * Rotate a refresh token with reuse detection.
 * If a revoked token is presented again, the ENTIRE token family is revoked immediately!
 */
export async function rotateRefreshToken(
  rawRefresh: string,
  meta: { deviceLabel?: string; ipHash?: string } = {}
) {
  const tokenHash = sha256Hex(rawRefresh);
  const record = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!record) {
    return { ok: false as const, reason: "INVALID" as const };
  }

  if (record.revokedAt) {
    // REUSE DETECTED — revoke the whole token family!
    await prisma.refreshToken.updateMany({
      where: { familyId: record.familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    await prisma.loginEvent.create({
      data: {
        userId: record.userId,
        emailAttempted: record.user.emailNormalized,
        outcome: "REUSE_DETECTED",
        ipHash: meta.ipHash ?? null,
      },
    });
    await recordAudit({
      actorUserId: record.userId,
      actorEmail: record.user.emailNormalized,
      action: "REFRESH_TOKEN_REUSE_DETECTED",
      entityType: "RefreshTokenFamily",
      entityId: record.familyId,
      details: { revokedFamily: true },
      ipHash: meta.ipHash,
    });
    return { ok: false as const, reason: "REUSE_DETECTED" as const };
  }

  if (record.expiresAt.getTime() < Date.now()) {
    await prisma.refreshToken.update({
      where: { id: record.id },
      data: { revokedAt: new Date() },
    });
    return { ok: false as const, reason: "EXPIRED" as const };
  }

  if (record.user.status !== "ACTIVE") {
    return { ok: false as const, reason: "SUSPENDED" as const };
  }

  const next = await issueSessionTokens(record.user, {
    familyId: record.familyId,
    deviceLabel: meta.deviceLabel ?? record.deviceLabel ?? undefined,
    ipHash: meta.ipHash,
  });

  await prisma.refreshToken.update({
    where: { id: record.id },
    data: {
      revokedAt: new Date(),
      replacedById: next.refreshRecord.id,
    },
  });

  return {
    ok: true as const,
    user: record.user,
    accessToken: next.accessToken,
    rawRefresh: next.rawRefresh,
  };
}

export function attachAuthCookies(
  res: NextResponse,
  accessToken: string,
  rawRefresh: string
) {
  const isProd = process.env.NODE_ENV === "production";
  res.cookies.set(COOKIE_ACCESS_TOKEN, accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: ACCESS_TOKEN_TTL_SECONDS,
  });
  res.cookies.set(COOKIE_REFRESH_TOKEN, rawRefresh, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60,
  });
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.set(COOKIE_ACCESS_TOKEN, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  res.cookies.set(COOKIE_REFRESH_TOKEN, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getSessionUser() {
  const store = await cookies();
  const token = store.get(COOKIE_ACCESS_TOKEN)?.value;
  if (!token) return null;
  const claims = await verifyAccessToken(token);
  if (!claims) return null;
  return claims;
}

export async function requireAuth(roles?: UserRole[]) {
  const session = await getSessionUser();
  if (!session) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      ),
    };
  }
  if (roles && !roles.includes(session.role)) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "Forbidden — insufficient permissions" },
        { status: 403 }
      ),
    };
  }
  return { ok: true as const, session };
}

export function toPublicUser(user: {
  id: string;
  emailNormalized: string;
  name: string;
  phone: string | null;
  role: string;
  preferredLocale: string;
  marketingOptIn: boolean;
  emailVerifiedAt: Date | null;
  createdAt: Date;
}) {
  return {
    id: user.id,
    email: user.emailNormalized,
    name: user.name,
    phone: user.phone,
    role: user.role as UserRole,
    preferredLocale: user.preferredLocale,
    marketingOptIn: user.marketingOptIn,
    emailVerified: Boolean(user.emailVerifiedAt),
    createdAt: user.createdAt.toISOString(),
  };
}
