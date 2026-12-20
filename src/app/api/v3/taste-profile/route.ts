import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { generateOpaqueToken } from "@/server/security";

const schema = z.object({
  sweetness: z.enum(["LIGHT", "BALANCED", "RICH"]),
  serveStyle: z.enum(["WATER", "MILK", "SPRITZ"]),
  occasion: z.enum(["DAILY", "HOSTING", "GIFTING"]),
});

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Select all 3 taste preferences." }, { status: 400 });

  const recommendedSku = parsed.data.occasion === "GIFTING" ? "mewar-gift-box" : "chaitri-gulab";
  const recipeSlug =
    parsed.data.serveStyle === "MILK"
      ? "royal-chilled-rose-milk"
      : parsed.data.serveStyle === "SPRITZ"
        ? "evening-rose-spritz"
        : "classic-mewar-rose-water";

  const ratioHint =
    parsed.data.sweetness === "LIGHT"
      ? "20 ml concentrate per 180 ml base"
      : parsed.data.sweetness === "RICH"
        ? "35 ml concentrate per 165 ml base"
        : "25–30 ml concentrate per 170 ml base";

  await prisma.tasteProfile.create({
    data: {
      sessionKey: `tp_${generateOpaqueToken(8)}`,
      sweetness: parsed.data.sweetness,
      serveStyle: parsed.data.serveStyle,
      occasion: parsed.data.occasion,
      recommended: recommendedSku,
    },
  });

  return NextResponse.json({
    ok: true,
    recommendedProductSlug: recommendedSku,
    recommendedRecipeSlug: recipeSlug,
    ratioHint,
    disclaimer: "Indicative tasting match — follow the tested ratio printed on the final physical label.",
  });
}
