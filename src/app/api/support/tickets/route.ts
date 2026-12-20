import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { getSessionUser } from "@/server/modules/identity";
import { checkRateLimit } from "@/server/rate-limit";
import { getClientIpHash, sanitizeText } from "@/server/security";

const schema = z.object({
  email: z.string().email().max(160),
  subject: z.string().min(3).max(120),
  message: z.string().min(6).max(1500),
  source: z.enum(["CONTACT", "ASSISTANT_ESCALATION"]).optional(),
  relatedOrderRef: z.string().max(40).optional().nullable(),
  priority: z.enum(["NORMAL", "HIGH"]).optional(),
});

export async function POST(req: NextRequest) {
  const rl = checkRateLimit(`ticket:${getClientIpHash(req)}`, 10, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Please wait before submitting another ticket." }, { status: 429 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please provide valid email, subject, and message." }, { status: 400 });
  }

  const session = await getSessionUser();
  const ref = `TKT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const ticket = await prisma.supportTicket.create({
    data: {
      referenceCode: ref,
      userId: session?.sub ?? null,
      email: parsed.data.email.trim().toLowerCase(),
      subject: sanitizeText(parsed.data.subject, 120),
      message: sanitizeText(parsed.data.message, 1500),
      source: parsed.data.source ?? "CONTACT",
      relatedOrderRef: parsed.data.relatedOrderRef?.trim().toUpperCase() || null,
      priority: parsed.data.priority ?? "NORMAL",
      status: "OPEN",
    },
  });

  return NextResponse.json(
    {
      ok: true,
      referenceCode: ticket.referenceCode,
      message: `Support ticket ${ticket.referenceCode} created. Our team will respond directly.`,
    },
    { status: 201 }
  );
}
