import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { recordAudit } from "@/server/audit";
import { verifySameOrigin } from "@/server/security";

export async function GET() {
  const auth = await requireAuth(["ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ coupons });
}

const createSchema = z.object({
  code: z.string().min(3).max(24).regex(/^[A-Za-z0-9_-]+$/),
  description: z.string().min(4).max(200),
  discountType: z.enum(["PERCENT", "FLAT"]),
  value: z.number().int().min(1).max(500000),
  minOrderPaise: z.number().int().min(0).max(5000000),
  maxDiscountPaise: z.number().int().min(100).max(5000000).optional().nullable(),
  usageLimit: z.number().int().min(1).max(100000).optional().nullable(),
});

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const auth = await requireAuth(["ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid coupon details" }, { status: 400 });
  }

  const code = parsed.data.code.toUpperCase();
  const coupon = await prisma.coupon.upsert({
    where: { code },
    update: {
      description: parsed.data.description.trim(),
      discountType: parsed.data.discountType,
      value: parsed.data.discountType === "PERCENT" ? Math.min(90, parsed.data.value) : parsed.data.value,
      minOrderPaise: parsed.data.minOrderPaise,
      maxDiscountPaise: parsed.data.maxDiscountPaise ?? null,
      usageLimit: parsed.data.usageLimit ?? null,
      isActive: true,
    },
    create: {
      code,
      description: parsed.data.description.trim(),
      discountType: parsed.data.discountType,
      value: parsed.data.discountType === "PERCENT" ? Math.min(90, parsed.data.value) : parsed.data.value,
      minOrderPaise: parsed.data.minOrderPaise,
      maxDiscountPaise: parsed.data.maxDiscountPaise ?? null,
      usageLimit: parsed.data.usageLimit ?? null,
      isActive: true,
    },
  });

  await recordAudit({
    actorUserId: auth.session.sub,
    actorEmail: auth.session.email,
    action: "COUPON_SAVED",
    entityType: "Coupon",
    entityId: coupon.id,
    details: { code: coupon.code, type: coupon.discountType, value: coupon.value },
  });

  return NextResponse.json({ coupon }, { status: 201 });
}

const patchSchema = z.object({
  id: z.string().min(1),
  isActive: z.boolean(),
});

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const auth = await requireAuth(["ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const coupon = await prisma.coupon.update({
    where: { id: parsed.data.id },
    data: { isActive: parsed.data.isActive },
  });

  await recordAudit({
    actorUserId: auth.session.sub,
    actorEmail: auth.session.email,
    action: "COUPON_TOGGLED",
    entityType: "Coupon",
    entityId: coupon.id,
    details: { code: coupon.code, isActive: coupon.isActive },
  });

  return NextResponse.json({ coupon });
}
