import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { issueTraceToken } from "@/server/modules/traceability";
import { recordAudit } from "@/server/audit";
import { verifySameOrigin } from "@/server/security";

const schema = z.object({
  count: z.number().int().min(1).max(50).default(10),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const auth = await requireAuth(["ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const parsed = schema.safeParse(await req.json().catch(() => ({ count: 10 })));
  if (!parsed.success) {
    return NextResponse.json({ error: "Count must be between 1 and 50." }, { status: 400 });
  }

  const { id } = await context.params;
  const batch = await prisma.batch.findUnique({ where: { id } });
  if (!batch) {
    return NextResponse.json({ error: "Batch not found" }, { status: 404 });
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const tokens: Array<{ publicHint: string; rawToken: string; traceUrl: string }> = [];

  for (let i = 0; i < parsed.data.count; i++) {
    const t = await issueTraceToken({ batchId: batch.id, skuId: batch.skuId });
    tokens.push({
      publicHint: t.publicHint,
      rawToken: t.rawToken,
      traceUrl: `${origin}/trace?code=${encodeURIComponent(t.rawToken)}`,
    });
  }

  await recordAudit({
    actorUserId: auth.session.sub,
    actorEmail: auth.session.email,
    action: "BULK_QR_TOKENS_ISSUED",
    entityType: "Batch",
    entityId: batch.id,
    details: { batchCode: batch.batchCode, count: tokens.length },
  });

  return NextResponse.json({ ok: true, batchCode: batch.batchCode, count: tokens.length, tokens }, { status: 201 });
}
