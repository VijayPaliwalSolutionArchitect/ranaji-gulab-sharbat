import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { emitOutboxEvent } from "@/server/modules/idempotency";

export async function GET(req: NextRequest) {
  // Fail-closed PII guard: requires verified JWT session; non-admins can only view their own email's RMAs.
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const requestedEmail = req.nextUrl.searchParams.get("email")?.toLowerCase();
  const isAdmin = auth.session.role === "ADMIN";
  if (!isAdmin) {
    const targetEmail = auth.session.email.toLowerCase();
    if (requestedEmail && requestedEmail !== targetEmail) {
      return NextResponse.json({ error: "Forbidden — you may only view your own returns." }, { status: 403 });
    }
    const rmas = await prisma.returnAuthorization.findMany({
      where: { email: targetEmail },
      include: { lines: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return NextResponse.json({ returns: rmas });
  }

  const rmas = await prisma.returnAuthorization.findMany({
    where: requestedEmail ? { email: requestedEmail } : undefined,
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

  const rmaCode = `RMA-${new Date().getFullYear()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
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
