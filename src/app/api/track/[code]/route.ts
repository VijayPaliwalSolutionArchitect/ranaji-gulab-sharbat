import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { safeJsonParse } from "@/lib/format";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const shipment = await prisma.shipment.findUnique({
    where: { trackingCode: code.trim().toUpperCase() },
  });
  if (!shipment) {
    return NextResponse.json({ error: "Tracking code not found" }, { status: 404 });
  }
  return NextResponse.json({
    shipment: {
      ...shipment,
      milestones: safeJsonParse<Array<{ status: string; location: string; note: string }>>(
        shipment.milestonesJson,
        []
      ),
    },
  });
}
