import crypto from "crypto";
import { NextRequest } from "next/server";

/**
 * Password hashing using Node's built-in crypto.scrypt (memory-hard KDF, zero native deps).
 * Format: scrypt$<saltHex>$<derivedKeyHex>
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
  });
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
  });
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

/**
 * SHA-256 hex digest for storing opaque tokens (refresh tokens, QR tokens, IP hashes)
 * safely at rest without storing plaintext secrets.
 */
export function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

/**
 * Generate a URL-safe cryptographically random opaque token.
 */
export function generateOpaqueToken(bytes = 24): string {
  return crypto.randomBytes(bytes).toString("base64url");
}

/**
 * HMAC-SHA256 verification helper (for payment gateway webhooks).
 */
export function verifyHmacSha256(
  rawBody: string,
  signatureHex: string,
  secret: string
): boolean {
  if (!signatureHex || !secret) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(signatureHex.trim().toLowerCase(), "hex");
  if (a.length === 0 || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function computeHmacSha256(rawBody: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
}

export function getClientIpHash(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const realIp = req.headers.get("x-real-ip");
  const ip = (forwarded?.split(",")[0] ?? realIp ?? "local").trim();
  return sha256Hex(`ip:${ip}`).slice(0, 16);
}

export function getUserAgentHash(req: NextRequest): string {
  const ua = req.headers.get("user-agent") ?? "unknown";
  return sha256Hex(`ua:${ua}`).slice(0, 16);
}

/**
 * CSRF protection for cookie-authenticated state-changing requests.
 * Checks Origin (or Referer fallback) matches request Host or NEXT_PUBLIC_SITE_URL.
 */
export function verifySameOrigin(req: NextRequest): boolean {
  const method = req.method.toUpperCase();
  if (["GET", "HEAD", "OPTIONS"].includes(method)) return true;

  const origin = req.headers.get("origin");
  const referer = req.headers.get("referer");
  const host = req.headers.get("host");
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;

  const source = origin ?? referer;
  if (!source) {
    // Allow non-browser API clients (curl/smoke tests) only when explicit header absent AND not cross-site fetch
    const secFetchSite = req.headers.get("sec-fetch-site");
    if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
      return false;
    }
    return true;
  }

  try {
    const sourceUrl = new URL(source);
    if (host && sourceUrl.host === host) return true;
    if (configuredUrl && sourceUrl.host === new URL(configuredUrl).host) return true;
    // Allow localhost <-> 127.0.0.1 in development
    if (
      process.env.NODE_ENV !== "production" &&
      ["localhost", "127.0.0.1"].includes(sourceUrl.hostname)
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function sanitizeText(value: string, maxLen = 1000): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, maxLen);
}
