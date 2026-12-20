import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  postalCode: z.string().min(6).max(6),
  orderTotalPaise: z.number().int().min(0),
  phoneVerified: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid COD check payload" }, { status: 400 });

  let riskScore = 20;
  const reasons: string[] = [];

  if (parsed.data.orderTotalPaise > 250000) {
    riskScore += 35;
    reasons.push("High-value glass order (> ₹2,500) favors prepaid.");
  }
  if (!parsed.data.phoneVerified) {
    riskScore += 25;
    reasons.push("Phone OTP verification recommended for COD.");
  }
  if (parsed.data.postalCode.startsWith("313")) {
    riskScore -= 15;
    reasons.push("Low-RTO Mewar local zone.");
  }

  const eligible = riskScore < 55 && parsed.data.orderTotalPaise <= 250000;

  return NextResponse.json({
    codEligible: eligible,
    riskScore: Math.max(0, Math.min(100, riskScore)),
    prepaidIncentive: "Save ₹50 or earn bonus Mewar Circle points by choosing UPI prepaid.",
    reasons,
  });
}
