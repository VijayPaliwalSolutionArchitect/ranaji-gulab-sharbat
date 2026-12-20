import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";

const schema = z.object({
  action: z.enum(["SKIP", "PAUSE", "RESUME", "CANCEL"]),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid action" }, { status: 400 });

  const { id } = await context.params;
  const sub = await prisma.subscription.findUnique({ where: { id } });
  if (!sub || sub.userId !== auth.session.sub) {
    return NextResponse.json({ error: "Subscription not found" }, { status: 404 });
  }

  let data: { status?: string; nextChargeAt?: Date } = {};
  if (parsed.data.action === "PAUSE") data = { status: "PAUSED" };
  if (parsed.data.action === "RESUME") data = { status: "ACTIVE" };
  if (parsed.data.action === "CANCEL") data = { status: "CANCELLED" };
  if (parsed.data.action === "SKIP") {
    data = {
      nextChargeAt: new Date(sub.nextChargeAt.getTime() + sub.intervalDays * 24 * 60 * 60 * 1000),
    };
  }

  const updated = await prisma.subscription.update({
    where: { id },
    data,
    include: { items: true },
  });

  return NextResponse.json({ subscription: updated });
}
