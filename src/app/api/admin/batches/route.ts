import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { issueTraceToken } from "@/server/modules/traceability";
import { recordAudit } from "@/server/audit";
import { BATCH_STATUSES } from "@/lib/constants";
import { verifySameOrigin } from "@/server/security";

export async function GET() {
  const auth = await requireAuth(["ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const batches = await prisma.batch.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      product: { select: { name: true, slug: true } },
      sku: { select: { sku: true, label: true } },
      traceTokens: {
        select: { id: true, publicHint: true, status: true, scanCount: true, issuedAt: true },
      },
    },
  });
  return NextResponse.json({ batches });
}

const createSchema = z.object({
  batchCode: z.string().min(4).max(40),
  productSlug: z.string().min(1),
  skuCode: z.string().optional(),
  manufacturerName: z.string().min(2).max(120),
  originLocation: z.string().min(2).max(120),
  manufacturedAt: z.string().min(4),
  bestBeforeAt: z.string().optional().nullable(),
  unitsProduced: z.number().int().min(1).max(10000),
  batchVolumeMl: z.number().int().min(100).max(500000),
  qaSummary: z.string().min(4).max(400),
  issueQrToken: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const auth = await requireAuth(["ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid batch fields" }, { status: 400 });
  }

  const product = await prisma.product.findUnique({ where: { slug: parsed.data.productSlug } });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const sku = parsed.data.skuCode
    ? await prisma.productSku.findUnique({ where: { sku: parsed.data.skuCode } })
    : null;

  const batchCode = parsed.data.batchCode.trim().toUpperCase();
  const exists = await prisma.batch.findUnique({ where: { batchCode } });
  if (exists) {
    return NextResponse.json({ error: "Batch code already exists" }, { status: 409 });
  }

  const batch = await prisma.batch.create({
    data: {
      batchCode,
      productId: product.id,
      skuId: sku?.id ?? null,
      manufacturerName: parsed.data.manufacturerName.trim(),
      manufacturerLicenceNote: "Pending FSSAI/licence verification before release.",
      originLocation: parsed.data.originLocation.trim(),
      manufacturedAt: new Date(parsed.data.manufacturedAt),
      packedAt: new Date(parsed.data.manufacturedAt),
      bestBeforeAt: parsed.data.bestBeforeAt ? new Date(parsed.data.bestBeforeAt) : null,
      shelfLifeVerified: false,
      unitsProduced: parsed.data.unitsProduced,
      batchVolumeMl: parsed.data.batchVolumeMl,
      publicQaStatus: "PENDING_VERIFICATION",
      qaSummary: parsed.data.qaSummary.trim(),
      status: "DRAFT",
    },
  });

  let issuedToken: { rawToken: string; publicHint: string } | null = null;
  if (parsed.data.issueQrToken === true) {
    const t = await issueTraceToken({ batchId: batch.id, skuId: sku?.id ?? null });
    issuedToken = { rawToken: t.rawToken, publicHint: t.publicHint };
  }

  await recordAudit({
    actorUserId: auth.session.sub,
    actorEmail: auth.session.email,
    action: "BATCH_CREATED",
    entityType: "Batch",
    entityId: batch.id,
    details: { batchCode, unitsProduced: batch.unitsProduced, tokenIssued: Boolean(issuedToken) },
  });

  return NextResponse.json({ batch, issuedToken }, { status: 201 });
}

const patchSchema = z.object({
  batchId: z.string().min(1),
  status: z.enum(BATCH_STATUSES),
});

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const auth = await requireAuth(["ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid batch status" }, { status: 400 });
  }

  const batch = await prisma.batch.update({
    where: { id: parsed.data.batchId },
    data: {
      status: parsed.data.status,
      publicQaStatus:
        parsed.data.status === "RECALLED"
          ? "RECALLED"
          : parsed.data.status === "QUARANTINED"
            ? "QUARANTINED"
            : parsed.data.status === "RELEASED"
              ? "RELEASED_DEMO"
              : "PENDING_VERIFICATION",
    },
  });

  if (parsed.data.status === "RECALLED" || parsed.data.status === "QUARANTINED") {
    await prisma.traceToken.updateMany({
      where: { batchId: batch.id, status: { not: "REVOKED" } },
      data: { status: "RECALLED" },
    });
  } else if (parsed.data.status === "RELEASED") {
    // Safety invariant: never restore permanently REVOKED trace tokens back to ACTIVE.
    await prisma.traceToken.updateMany({
      where: { batchId: batch.id, status: "RECALLED" },
      data: { status: "ACTIVE" },
    });
  }

  await recordAudit({
    actorUserId: auth.session.sub,
    actorEmail: auth.session.email,
    action: "BATCH_STATUS_CHANGED",
    entityType: "Batch",
    entityId: batch.id,
    details: { batchCode: batch.batchCode, status: parsed.data.status },
  });

  return NextResponse.json({ batch });
}
