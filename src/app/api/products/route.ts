import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category")?.toUpperCase();
  const statusFilter = req.nextUrl.searchParams.get("status")?.toUpperCase();

  const products = await prisma.product.findMany({
    where: {
      status: statusFilter ? statusFilter : { in: ["ACTIVE", "COMING_SOON"] },
      ...(category ? { category } : {}),
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: {
      skus: {
        orderBy: { sortOrder: "asc" },
        include: { inventory: true },
      },
    },
  });

  return NextResponse.json({ products });
}
