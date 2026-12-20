import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { recordAudit } from "@/server/audit";
import { verifySameOrigin } from "@/server/security";

export async function GET() {
  const auth = await requireAuth(["ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const skus = await prisma.productSku.findMany({
    orderBy: [{ product: { sortOrder: "asc" } }, { sortOrder: "asc" }],
    include: { product: true, inventory: true },
  });
  return NextResponse.json({ skus });
}

const patchSchema = z.object({
  skuId: z.string().min(1),
  pricePaise: z.number().int().min(100).max(5000000).optional(),
  available: z.number().int().min(0).max(10000).optional(),
  monthlyCapUnits: z.number().int().min(0).max(10000).optional(),
  maxPerOrder: z.number().int().min(1).max(50).optional(),
  isPurchasable: z.boolean().optional(),
  status: z.enum(["ACTIVE", "COMING_SOON", "OUT_OF_STOCK", "ARCHIVED"]).optional(),
  reason: z.string().min(2).max(200).optional(),
});

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const auth = await requireAuth(["ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid SKU update payload" }, { status: 400 });
  }

  const existing = await prisma.productSku.findUnique({
    where: { id: parsed.data.skuId },
    include: { inventory: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "SKU not found" }, { status: 404 });
  }

  const updatedSku = await prisma.productSku.update({
    where: { id: existing.id },
    data: {
      ...(parsed.data.pricePaise !== undefined ? { pricePaise: parsed.data.pricePaise } : {}),
      ...(parsed.data.monthlyCapUnits !== undefined ? { monthlyCapUnits: parsed.data.monthlyCapUnits } : {}),
      ...(parsed.data.maxPerOrder !== undefined ? { maxPerOrder: parsed.data.maxPerOrder } : {}),
      ...(parsed.data.isPurchasable !== undefined ? { isPurchasable: parsed.data.isPurchasable } : {}),
      ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
    },
  });

  if (parsed.data.available !== undefined) {
    const prevAvail = existing.inventory?.available ?? 0;
    const delta = parsed.data.available - prevAvail;
    await prisma.inventoryLevel.upsert({
      where: { skuId: existing.id },
      update: { available: parsed.data.available },
      create: { skuId: existing.id, available: parsed.data.available },
    });
    if (delta !== 0) {
      await prisma.inventoryMovement.create({
        data: {
          skuId: existing.id,
          movementType: "ADJUST",
          quantityDelta: delta,
          reason: parsed.data.reason ?? "Admin stock adjustment",
          referenceType: "Admin",
          referenceId: auth.session.sub,
          createdByUserId: auth.session.sub,
        },
      });
    }
  }

  await recordAudit({
    actorUserId: auth.session.sub,
    actorEmail: auth.session.email,
    action: "SKU_UPDATED",
    entityType: "ProductSku",
    entityId: existing.id,
    details: { sku: existing.sku, changes: parsed.data },
  });

  const fresh = await prisma.productSku.findUnique({
    where: { id: updatedSku.id },
    include: { product: true, inventory: true },
  });
  return NextResponse.json({ sku: fresh });
}
