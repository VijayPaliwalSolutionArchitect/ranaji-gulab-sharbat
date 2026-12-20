import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";

export async function GET() {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const orders = await prisma.order.findMany({
    where: { userId: auth.session.sub },
    orderBy: { placedAt: "desc" },
    include: {
      items: true,
      statusEvents: { orderBy: { createdAt: "desc" }, take: 5 },
    },
  });

  return NextResponse.json({ orders });
}
