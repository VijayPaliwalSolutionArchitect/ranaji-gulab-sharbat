import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";

export async function GET() {
  const auth = await requireAuth(["WHOLESALER", "ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const rfqs = await prisma.rfq.findMany({
    where: ["ADMIN", "OPERATOR"].includes(auth.session.role)
      ? {}
      : { accountEmail: auth.session.email },
    include: { lines: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ rfqs });
}

const schema = z.object({
  companyName: z.string().min(2).max(120),
  marketCode: z.string().min(2).max(4).default("AE"),
  currency: z.string().min(3).max(3).default("AED"),
  skuCode: z.string().min(3).max(40),
  quantity: z.number().int().min(12).max(10000),
  notes: z.string().max(500).optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["WHOLESALER", "ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Minimum RFQ quantity is 12 units (case MOQ)." }, { status: 400 });
  }

  const ref = `RFQ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const rfq = await prisma.rfq.create({
    data: {
      referenceCode: ref,
      accountEmail: auth.session.email,
      companyName: parsed.data.companyName.trim(),
      marketCode: parsed.data.marketCode.toUpperCase(),
      currency: parsed.data.currency.toUpperCase(),
      notes: parsed.data.notes?.trim() || null,
      status: "ENQUIRY",
      lines: { create: { skuCode: parsed.data.skuCode, quantity: parsed.data.quantity } },
    },
    include: { lines: true },
  });

  return NextResponse.json({ ok: true, rfq }, { status: 201 });
}
