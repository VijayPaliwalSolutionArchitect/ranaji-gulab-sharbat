import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ batchCode: string }> }
) {
  const { batchCode } = await context.params;
  const code = batchCode.trim().toUpperCase();

  const [coa, qc, stability, spec] = await Promise.all([
    prisma.coaDocument.findUnique({ where: { batchCode: code } }),
    prisma.qcResult.findMany({ where: { batchCode: code }, orderBy: { checkedAt: "desc" } }),
    prisma.stabilityStudy.findMany({ where: { batchCode: code }, orderBy: { timepointMonth: "asc" } }),
    prisma.productSpec.findUnique({ where: { productSlug: "chaitri-gulab" } }),
  ]);

  if (!coa) return NextResponse.json({ error: "CoA not found" }, { status: 404 });

  return NextResponse.json({ coa, qc, stability, spec });
}
