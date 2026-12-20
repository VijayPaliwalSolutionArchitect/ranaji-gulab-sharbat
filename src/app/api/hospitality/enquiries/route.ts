import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { generateEnquiryRef } from "@/lib/format";
import { checkRateLimit } from "@/server/rate-limit";
import { getClientIpHash, sanitizeText } from "@/server/security";
import { recordAudit } from "@/server/audit";

const schema = z.object({
  propertyName: z.string().min(2).max(120),
  contactName: z.string().min(2).max(80),
  email: z.string().email().max(160),
  phone: z.string().min(8).max(20),
  city: z.string().min(2).max(80),
  propertyType: z.enum(["HOTEL", "RESTAURANT", "CAFE", "EVENT", "CORPORATE_GIFT", "OTHER"]),
  estimatedMonthlyLitres: z.string().min(1).max(60),
  packInterest: z.string().min(2).max(120),
  message: z.string().max(1000).optional().or(z.literal("")),
  consentGiven: z.literal(true),
});

export async function POST(req: NextRequest) {
  const ipHash = getClientIpHash(req);
  const rl = checkRateLimit(`hospitality:${ipHash}`, 10, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many submissions. Please try again shortly." }, { status: 429 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please complete all required fields and confirm consent.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const enquiry = await prisma.hospitalityEnquiry.create({
    data: {
      referenceCode: generateEnquiryRef(),
      propertyName: sanitizeText(parsed.data.propertyName, 120),
      contactName: sanitizeText(parsed.data.contactName, 80),
      email: parsed.data.email.trim().toLowerCase(),
      phone: parsed.data.phone.trim(),
      city: sanitizeText(parsed.data.city, 80),
      propertyType: parsed.data.propertyType,
      estimatedMonthlyLitres: sanitizeText(parsed.data.estimatedMonthlyLitres, 60),
      packInterest: sanitizeText(parsed.data.packInterest, 120),
      message: parsed.data.message ? sanitizeText(parsed.data.message, 1000) : null,
      status: "NEW",
      consentGiven: true,
    },
  });

  await recordAudit({
    actorEmail: enquiry.email,
    action: "HOSPITALITY_ENQUIRY_CREATED",
    entityType: "HospitalityEnquiry",
    entityId: enquiry.id,
    details: { referenceCode: enquiry.referenceCode, city: enquiry.city },
    ipHash,
  });

  return NextResponse.json(
    {
      ok: true,
      referenceCode: enquiry.referenceCode,
      message: "Thank you. Our team will confirm tasting-kit availability and pilot capacity with you.",
    },
    { status: 201 }
  );
}
