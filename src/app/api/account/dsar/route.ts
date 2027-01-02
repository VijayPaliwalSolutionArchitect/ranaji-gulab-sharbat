import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { recordAudit } from "@/server/audit";
import { verifySameOrigin } from "@/server/security";

export async function GET() {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const requests = await prisma.dsarRequest.findMany({
    where: { userId: auth.session.sub },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ requests });
}

const schema = z.object({
  requestType: z.enum(["EXPORT", "DELETE", "RECTIFY"]),
  notes: z.string().max(400).optional(),
});

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid DSAR request" }, { status: 400 });

  const ref = `DSAR-${new Date().getFullYear()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const slaDueAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30-day GDPR SLA

  const created = await prisma.dsarRequest.create({
    data: {
      referenceCode: ref,
      userId: auth.session.sub,
      email: auth.session.email,
      requestType: parsed.data.requestType,
      slaDueAt,
      notes: parsed.data.notes?.trim() || null,
      status: "RECEIVED",
    },
  });

  // For EXPORT requests, also return immediate JSON data bundle preview
  let exportBundle: Record<string, unknown> | null = null;
  if (parsed.data.requestType === "EXPORT") {
    const [profile, addresses, orders, consents] = await Promise.all([
      prisma.user.findUnique({
        where: { id: auth.session.sub },
        select: { emailNormalized: true, name: true, phone: true, preferredLocale: true, createdAt: true },
      }),
      prisma.address.findMany({ where: { userId: auth.session.sub } }),
      prisma.order.findMany({ where: { userId: auth.session.sub }, include: { items: true } }),
      prisma.consentRecord.findMany({ where: { userId: auth.session.sub } }),
    ]);
    exportBundle = { generatedAt: new Date().toISOString(), profile, addresses, orders, consents };
  }

  await recordAudit({
    actorUserId: auth.session.sub,
    actorEmail: auth.session.email,
    action: "DSAR_REQUEST_CREATED",
    entityType: "DsarRequest",
    entityId: created.id,
    details: { requestType: created.requestType, referenceCode: ref },
  });

  return NextResponse.json({ ok: true, request: created, exportBundle }, { status: 201 });
}
