import { NextRequest, NextResponse } from "next/server";
import { lookupBottleTrace } from "@/server/modules/traceability";
import { checkRateLimit } from "@/server/rate-limit";
import { getClientIpHash } from "@/server/security";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const rl = checkRateLimit(`trace:${getClientIpHash(req)}`, 40, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many trace lookups. Please wait a moment." }, { status: 429 });
  }

  const { token } = await context.params;
  const result = await lookupBottleTrace(token, "QR_URL", "web");
  const status = result.state === "UNKNOWN" ? 404 : 200;
  return NextResponse.json(result, { status });
}
