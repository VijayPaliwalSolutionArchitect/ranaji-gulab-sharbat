import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      skus: {
        orderBy: { sortOrder: "asc" },
        include: { inventory: true },
      },
      batches: {
        where: { status: "RELEASED" },
        orderBy: { manufacturedAt: "desc" },
        take: 1,
        select: {
          batchCode: true,
          manufacturedAt: true,
          bestBeforeAt: true,
          publicQaStatus: true,
          originLocation: true,
        },
      },
    },
  });

  if (!product || product.status === "DRAFT") {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ product });
}
