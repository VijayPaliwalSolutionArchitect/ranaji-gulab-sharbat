import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      statusEvents: { orderBy: { createdAt: "asc" } },
      payments: {
        select: {
          id: true,
          provider: true,
          providerOrderId: true,
          providerPaymentId: true,
          status: true,
          amountPaise: true,
          createdAt: true,
        },
      },
    },
  });

  // Strict server-side owner check (Admin/Operator may also inspect)
  if (
    !order ||
    (order.userId !== auth.session.sub &&
      !["ADMIN", "OPERATOR"].includes(auth.session.role))
  ) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({ order });
}
