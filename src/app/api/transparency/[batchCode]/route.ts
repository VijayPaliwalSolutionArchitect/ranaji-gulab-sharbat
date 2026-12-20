import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ batchCode: string }> }
) {
  const { batchCode } = await context.params;
  const normalized = batchCode.trim().toUpperCase();

  const [batch, events] = await Promise.all([
    prisma.batch.findUnique({
      where: { batchCode: normalized },
      include: { product: { select: { name: true, originStatement: true } } },
    }),
    prisma.supplyChainEvent.findMany({
      where: { batchCode: normalized },
      orderBy: { eventTime: "asc" },
    }),
  ]);

  if (!batch) {
    return NextResponse.json({ error: "Batch journey not found" }, { status: 404 });
  }

  return NextResponse.json({
    batch: {
      batchCode: batch.batchCode,
      productName: batch.product.name,
      originLocation: batch.originLocation,
      manufacturerName: batch.manufacturerName,
      status: batch.status,
      manufacturedAt: batch.manufacturedAt,
    },
    events,
  });
}
