import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createPaymentIntent } from "@/server/modules/payments";
import { verifySameOrigin } from "@/server/security";

const schema = z.object({
  orderId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid orderId" }, { status: 400 });
  }

  try {
    const payment = await createPaymentIntent(parsed.data.orderId);
    return NextResponse.json({ payment }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to initialize payment" },
      { status: 400 }
    );
  }
}
