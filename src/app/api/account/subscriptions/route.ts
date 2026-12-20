import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { MONTHLY_CAPACITY_LITRES } from "@/lib/constants";

export async function GET() {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const subscriptions = await prisma.subscription.findMany({
    where: { userId: auth.session.sub },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ subscriptions });
}

const createSchema = z.object({
  skuCode: z.string().min(3).max(40),
  intervalDays: z.enum(["30", "45", "60"]).transform(Number),
  quantity: z.number().int().min(1).max(2).default(1),
  marketCode: z.string().min(2).max(4).default("IN"),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid subscription options" }, { status: 400 });

  // Gate subscriptions against pilot monthly capacity (<100 L/month, SUB-05!)
  const activeSubs = await prisma.subscription.findMany({
    where: { status: "ACTIVE" },
    include: { items: true },
  });
  const committedLitres = activeSubs.reduce(
    (sum, s) => sum + s.items.reduce((a, i) => a + i.quantity * 0.5, 0),
    0
  );
  if (committedLitres + parsed.data.quantity * 0.5 > MONTHLY_CAPACITY_LITRES * 0.6) {
    return NextResponse.json(
      { error: "Subscription allocation is temporarily capped to protect <100 L/month pilot capacity." },
      { status: 409 }
    );
  }

  const sku = await prisma.productSku.findUnique({
    where: { sku: parsed.data.skuCode },
    include: { product: true },
  });
  if (!sku || !sku.isPurchasable) {
    return NextResponse.json({ error: "SKU is not open for subscriptions." }, { status: 400 });
  }

  const discountBps = 1000; // 10% Subscribe & Save
  const discountedUnit = Math.round(sku.pricePaise * (1 - discountBps / 10000));
  const ref = `SUB-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const subscription = await prisma.subscription.create({
    data: {
      referenceCode: ref,
      userId: auth.session.sub,
      marketCode: parsed.data.marketCode.toUpperCase(),
      currency: "INR",
      intervalDays: parsed.data.intervalDays,
      discountBps,
      status: "ACTIVE",
      nextChargeAt: new Date(Date.now() + parsed.data.intervalDays * 24 * 60 * 60 * 1000),
      items: {
        create: {
          skuCode: sku.sku,
          productName: sku.product.name,
          quantity: parsed.data.quantity,
          unitPriceMinor: discountedUnit,
        },
      },
    },
    include: { items: true },
  });

  return NextResponse.json({ subscription }, { status: 201 });
}
