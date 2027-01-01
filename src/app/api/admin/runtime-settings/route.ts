import { NextRequest, NextResponse } from "next/server";
import { getRnjMaskedSettings, RNJ_SECRET_KEYS, updateRnjSettings, type RnjSecretKey } from "@/server/settings-vault";
import { recordAudit } from "@/server/audit";
import { requireAuth } from "@/server/modules/identity";

/**
 * RANAJI — Admin Runtime Settings & Encrypted Secrets API.
 * Strictly requires a verified JWT session with ADMIN role.
 * Never returns plaintext keys; audits only changed key names.
 */
export async function GET() {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.ok) return auth.response;
  return NextResponse.json(getRnjMaskedSettings());
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid payload." }, { status: 400 });

  const secrets: Partial<Record<RnjSecretKey, string>> = {};
  const changedKeys: string[] = [];
  if (body.secrets && typeof body.secrets === "object") {
    for (const k of RNJ_SECRET_KEYS) {
      const val = (body.secrets as Record<string, unknown>)[k];
      if (typeof val === "string" && val.trim().length > 0) {
        secrets[k] = val.trim();
        changedKeys.push(`secret.${k}`);
      }
    }
  }
  if (body.fixed && typeof body.fixed === "object") {
    changedKeys.push(...Object.keys(body.fixed).map((k) => `fixed.${k}`));
  }

  const view = updateRnjSettings(body.fixed, secrets);
  if (changedKeys.length > 0) {
    await recordAudit({
      actorUserId: auth.session.sub,
      actorEmail: auth.session.email,
      action: "RUNTIME_SETTINGS_UPDATED",
      entityType: "SETTINGS_VAULT",
      details: { changedKeys },
    });
  }
  return NextResponse.json(view);
}
