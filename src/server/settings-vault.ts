import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

/**
 * RANAJI Gulab Sharbat — Encrypted Runtime Settings & Secrets Vault.
 * Uses AES-256-GCM and persists encrypted state to `data/settings-vault.enc.json` (gitignored).
 * Never returns plaintext keys to browser clients.
 */

const VAULT_FILE = path.join(process.cwd(), "data", "settings-vault.enc.json");

export const RNJ_SECRET_KEYS = [
  "GEMINI_API_KEY",
  "OPENAI_API_KEY",
  "RAZORPAY_KEY_SECRET",
  "PAYMENT_WEBHOOK_SECRET",
] as const;

export type RnjSecretKey = (typeof RNJ_SECRET_KEYS)[number];

interface EncryptedBlob {
  iv: string;
  tag: string;
  data: string;
  last4: string;
  updatedAt: string;
}

const g = globalThis as unknown as {
  __rnjVault?: { fixed: Record<string, string | boolean | number>; secrets: Partial<Record<RnjSecretKey, EncryptedBlob>> };
  __rnjVaultKey?: Buffer;
};

function getKey(): Buffer {
  const raw = process.env.SETTINGS_MASTER_KEY || process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
  if (raw && raw.length >= 32) return createHash("sha256").update(raw).digest();
  if (process.env.NODE_ENV === "production") {
    throw new Error("CRITICAL: SETTINGS_MASTER_KEY (>= 32 chars) must be set in production.");
  }
  if (!g.__rnjVaultKey) g.__rnjVaultKey = randomBytes(32);
  return g.__rnjVaultKey;
}

function encrypt(plaintext: string): EncryptedBlob {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getKey(), iv);
  const data = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  return {
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
    data: data.toString("base64"),
    last4: plaintext.length >= 4 ? plaintext.slice(-4) : "****",
    updatedAt: new Date().toISOString(),
  };
}

function defaultVault() {
  return {
    fixed: {
      siteName: process.env.SITE_NAME ?? "RANAJI Gulab Sharbat",
      supportEmail: process.env.SUPPORT_EMAIL ?? "support@ranaji.example",
      defaultLlmProvider: process.env.DEFAULT_LLM_PROVIDER ?? "none",
      pilotCapacityLitres: Number(process.env.PILOT_CAPACITY_LITRES ?? 100),
    },
    secrets: {} as Partial<Record<RnjSecretKey, EncryptedBlob>>,
  };
}

interface VaultData {
  fixed: Record<string, string | boolean | number>;
  secrets: Partial<Record<RnjSecretKey, EncryptedBlob>>;
}

function persistVault(vault: VaultData) {
  try {
    const dir = path.dirname(VAULT_FILE);
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(VAULT_FILE, JSON.stringify(vault, null, 2), { encoding: "utf8", mode: 0o600 });
  } catch (err) {
    console.error("Failed to persist RANAJI settings vault:", err);
  }
}

function getVault() {
  if (!g.__rnjVault) {
    if (existsSync(VAULT_FILE)) {
      try {
        const parsed = JSON.parse(readFileSync(VAULT_FILE, "utf8"));
        const defaults = defaultVault();
        g.__rnjVault = {
          fixed: { ...defaults.fixed, ...(parsed.fixed ?? {}) },
          secrets: parsed.secrets ?? {},
        };
      } catch {
        g.__rnjVault = defaultVault();
      }
    } else {
      g.__rnjVault = defaultVault();
    }
  }
  return g.__rnjVault;
}

export function getRnjRuntimeSecret(key: RnjSecretKey): string | undefined {
  const blob = getVault().secrets[key];
  if (blob) {
    try {
      const dec = createDecipheriv("aes-256-gcm", getKey(), Buffer.from(blob.iv, "base64"));
      dec.setAuthTag(Buffer.from(blob.tag, "base64"));
      return Buffer.concat([dec.update(Buffer.from(blob.data, "base64")), dec.final()]).toString("utf8");
    } catch {
      return undefined;
    }
  }
  return process.env[key]?.trim() || undefined;
}

export function getRnjMaskedSettings() {
  const vault = getVault();
  return {
    fixed: { ...vault.fixed },
    secrets: RNJ_SECRET_KEYS.map((key) => {
      const blob = vault.secrets[key];
      const envVal = process.env[key];
      if (blob) return { key, configured: true, source: "admin_vault", maskedValue: `••••••••${blob.last4}`, updatedAt: blob.updatedAt };
      if (envVal) return { key, configured: true, source: "env", maskedValue: `••••••••${envVal.slice(-4)}`, updatedAt: null };
      return { key, configured: false, source: "unset", maskedValue: "", updatedAt: null };
    }),
  };
}

export function updateRnjSettings(fixed?: Record<string, string | boolean | number>, secrets?: Partial<Record<RnjSecretKey, string>>) {
  const vault = getVault();
  if (fixed) Object.assign(vault.fixed, fixed);
  if (secrets) {
    for (const k of RNJ_SECRET_KEYS) {
      const val = secrets[k];
      if (typeof val === "string" && val.trim().length > 0) {
        vault.secrets[k] = encrypt(val.trim());
      }
    }
  }
  persistVault(vault);
  return getRnjMaskedSettings();
}

export function deleteRnjSecret(key: RnjSecretKey) {
  const vault = getVault();
  delete vault.secrets[key];
  persistVault(vault);
  return getRnjMaskedSettings();
}
