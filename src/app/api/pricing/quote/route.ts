import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { computeLandedCostQuote } from "@/server/modules/markets";

const schema = z.object({
  marketCode: z.string().min(2).max(4),
  items: z.array(z.object({ skuCode: z.string().min(1), quantity: z.number().int().min(1).max(20) })).min(1),
});

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid quote payload" }, { status: 400 });
  }
  try {
    const quote = await computeLandedCostQuote(parsed.data);
    return NextResponse.json({ quote });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Quote error" }, { status: 400 });
  }
}
