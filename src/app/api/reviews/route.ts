import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { getSessionUser } from "@/server/modules/identity";
import { checkRateLimit } from "@/server/rate-limit";
import { getClientIpHash, sanitizeText, verifySameOrigin } from "@/server/security";

export async function GET(req: NextRequest) {
  const productSlug = req.nextUrl.searchParams.get("productSlug")?.trim().toLowerCase();
  const reviews = await prisma.productReview.findMany({
    where: {
      status: "APPROVED",
      ...(productSlug ? { productSlug } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  const avgRating =
    reviews.length > 0
      ? Number((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1))
      : null;

  return NextResponse.json({ reviews, count: reviews.length, avgRating });
}

const createSchema = z.object({
  productSlug: z.string().min(2).max(80),
  authorDisplay: z.string().min(2).max(60),
  location: z.string().max(80).optional().or(z.literal("")),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(3).max(100),
  quote: z.string().min(10).max(800),
  orderNumber: z.string().max(40).optional().or(z.literal("")),
});

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const rl = checkRateLimit(`review:${getClientIpHash(req)}`, 8, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Please wait before submitting another review." }, { status: 429 });
  }

  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please fill all review fields (minimum 10 characters for your feedback)." },
      { status: 400 }
    );
  }

  const session = await getSessionUser();
  let verifiedPurchase = false;
  const orderRef = parsed.data.orderNumber?.trim().toUpperCase() || null;

  if (orderRef) {
    const matchedOrder = await prisma.order.findUnique({
      where: { orderNumber: orderRef },
    });
    // Only mark verifiedPurchase when caller owns the paid order (never trust orderNumber alone on guest orders)
    if (
      matchedOrder &&
      matchedOrder.paymentStatus === "PAID" &&
      session?.sub &&
      matchedOrder.userId === session.sub
    ) {
      verifiedPurchase = true;
    }
  }

  // Reviews ALWAYS enter PENDING moderation queue — never auto-published (PRD integrity rule!)
  const review = await prisma.productReview.create({
    data: {
      productSlug: parsed.data.productSlug.trim().toLowerCase(),
      authorDisplay: sanitizeText(parsed.data.authorDisplay, 60),
      location: parsed.data.location ? sanitizeText(parsed.data.location, 80) : null,
      rating: parsed.data.rating,
      title: sanitizeText(parsed.data.title, 100),
      quote: sanitizeText(parsed.data.quote, 800),
      orderNumber: orderRef,
      verifiedPurchase,
      status: "PENDING",
    },
  });

  return NextResponse.json(
    {
      ok: true,
      id: review.id,
      verifiedPurchase,
      message: "Thank you! Your review has been submitted for moderation before publishing.",
    },
    { status: 201 }
  );
}
