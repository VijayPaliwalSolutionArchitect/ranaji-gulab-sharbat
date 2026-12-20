import { NextRequest, NextResponse } from "next/server";
import { processPaymentWebhook } from "@/server/modules/payments";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature =
    req.headers.get("x-ranaji-signature") ??
    req.headers.get("x-razorpay-signature") ??
    "";
  const provider = req.headers.get("x-razorpay-signature") ? "razorpay" : undefined;

  const result = await processPaymentWebhook(rawBody, signature, provider);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json(result, { status: 200 });
}
