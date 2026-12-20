import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { HOSPITALITY_STATUSES } from "@/lib/constants";
import { recordAudit } from "@/server/audit";
import { verifySameOrigin } from "@/server/security";

export async function GET() {
  const auth = await requireAuth(["ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const enquiries = await prisma.hospitalityEnquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ enquiries });
}

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(HOSPITALITY_STATUSES),
  notes: z.string().max(500).optional(),
});

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const auth = await requireAuth(["ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid enquiry update" }, { status: 400 });
  }

  const enquiry = await prisma.hospitalityEnquiry.update({
    where: { id: parsed.data.id },
    data: {
      status: parsed.data.status,
      ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
    },
  });

  await recordAudit({
    actorUserId: auth.session.sub,
    actorEmail: auth.session.email,
    action: "HOSPITALITY_STATUS_CHANGED",
    entityType: "HospitalityEnquiry",
    entityId: enquiry.id,
    details: { referenceCode: enquiry.referenceCode, status: enquiry.status },
  });

  return NextResponse.json({ enquiry });
}
