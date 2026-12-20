import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { emitOutboxEvent } from "@/server/modules/idempotency";

export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email")?.toLowerCase();
  const rmas = await prisma.returnAuthorization.findMany({
    where: email ? { email } : undefined,
    include: { lines: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return NextResponse.json({ returns: rmas });
}

const schema = z.object({
  orderNumber: z.string().min(4).max(40),
  email: z.string().email().max(160),
  reasonCode: z.enum(["DAMAGED", "LEAK", "WRONG_ITEM", "QUALITY"]),
  description: z.string().min(8).max(800),
  skuCode: z.string().default("RNJ-GUL-500"),
  quantity: z.number().int().min(1).max(10).default(1),
});

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Complete all RMA fields." }, { status: 400 });

  const rmaCode = `RMA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const rma = await prisma.returnAuthorization.create({
    data: {
      rmaCode,
      orderNumber: parsed.data.orderNumber.toUpperCase(),
      email: parsed.data.email.toLowerCase(),
      reasonCode: parsed.data.reasonCode,
      description: parsed.data.description.trim(),
      status: "REQUESTED",
      lines: { create: { skuCode: parsed.data.skuCode, quantity: parsed.data.quantity } },
    },
    include: { lines: true },
  });

  await emitOutboxEvent("RETURN_REQUESTED", { rmaCode, orderNumber: rma.orderNumber, reasonCode: rma.reasonCode });
  return NextResponse.json({ ok: true, rma }, { status: 201 });
}
