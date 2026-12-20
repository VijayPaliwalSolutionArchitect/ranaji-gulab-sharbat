import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { computeCartQuote } from "@/server/modules/cart";

const quoteSchema = z.object({
  items: z
    .array(
      z.object({
        skuId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .max(20),
  couponCode: z.string().max(32).optional().nullable(),
});

export async function POST(req: NextRequest) {
  const parsed = quoteSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cart items" }, { status: 400 });
  }

  const quote = await computeCartQuote(parsed.data.items, parsed.data.couponCode);
  return NextResponse.json({ quote });
}
