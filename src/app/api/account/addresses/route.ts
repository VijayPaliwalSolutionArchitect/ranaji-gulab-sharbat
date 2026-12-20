import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { verifySameOrigin } from "@/server/security";

const addressSchema = z.object({
  recipientName: z.string().min(2).max(80),
  phone: z.string().min(8).max(20),
  line1: z.string().min(4).max(160),
  line2: z.string().max(160).optional().or(z.literal("")),
  city: z.string().min(2).max(80),
  state: z.string().min(2).max(80),
  postalCode: z.string().min(4).max(12),
  isDefault: z.boolean().optional(),
});

export async function GET() {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const addresses = await prisma.address.findMany({
    where: { userId: auth.session.sub },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ addresses });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const parsed = addressSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please complete all required address fields." },
      { status: 400 }
    );
  }

  if (parsed.data.isDefault) {
    await prisma.address.updateMany({
      where: { userId: auth.session.sub },
      data: { isDefault: false },
    });
  }

  const address = await prisma.address.create({
    data: {
      userId: auth.session.sub,
      recipientName: parsed.data.recipientName.trim(),
      phone: parsed.data.phone.trim(),
      line1: parsed.data.line1.trim(),
      line2: parsed.data.line2?.trim() || null,
      city: parsed.data.city.trim(),
      state: parsed.data.state.trim(),
      postalCode: parsed.data.postalCode.trim(),
      isDefault: Boolean(parsed.data.isDefault),
    },
  });

  return NextResponse.json({ address }, { status: 201 });
}
