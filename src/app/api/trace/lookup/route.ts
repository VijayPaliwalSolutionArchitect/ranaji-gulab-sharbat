import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { lookupBottleTrace } from "@/server/modules/traceability";
import { checkRateLimit } from "@/server/rate-limit";
import { getClientIpHash } from "@/server/security";

const schema = z.object({
  code: z.string().min(1).max(200),
  mode: z.enum(["QR_URL", "CAMERA", "UPLOAD", "MANUAL"]).optional(),
});

export async function POST(req: NextRequest) {
  const rl = checkRateLimit(`trace:${getClientIpHash(req)}`, 40, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many trace lookups. Please wait a moment." }, { status: 429 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid product or batch code." }, { status: 400 });
  }

  const result = await lookupBottleTrace(parsed.data.code, parsed.data.mode ?? "MANUAL", "web");
  return NextResponse.json(result, { status: 200 });
}
