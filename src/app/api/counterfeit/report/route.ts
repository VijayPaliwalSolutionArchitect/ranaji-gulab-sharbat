import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { emitOutboxEvent } from "@/server/modules/idempotency";

const schema = z.object({
  codeEntered: z.string().min(3).max(120),
  city: z.string().max(80).optional(),
  reporterEmail: z.string().email().max(160).optional().or(z.literal("")),
  notes: z.string().min(6).max(800),
});

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please provide the bottle code and brief notes." }, { status: 400 });

  const ref = `CF-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const report = await prisma.counterfeitReport.create({
    data: {
      referenceCode: ref,
      codeEntered: parsed.data.codeEntered.trim().toUpperCase(),
      city: parsed.data.city?.trim() || null,
      reporterEmail: parsed.data.reporterEmail?.toLowerCase() || null,
      notes: parsed.data.notes.trim(),
      status: "OPEN",
    },
  });

  await emitOutboxEvent("COUNTERFEIT_REPORTED", { ref, codeEntered: report.codeEntered, city: report.city });
  return NextResponse.json({ ok: true, referenceCode: ref, report }, { status: 201 });
}
