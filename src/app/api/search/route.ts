import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();
  if (q.length < 2) {
    return NextResponse.json({ products: [], recipes: [], journal: [], faqs: [] });
  }

  const [products, recipes, journal, faqs] = await Promise.all([
    prisma.product.findMany({
      where: {
        status: { in: ["ACTIVE", "COMING_SOON"] },
        OR: [
          { name: { contains: q } },
          { shortDescription: { contains: q } },
          { subtitle: { contains: q } },
        ],
      },
      select: { slug: true, name: true, subtitle: true, status: true },
    }),
    prisma.recipe.findMany({
      where: {
        status: "PUBLISHED",
        OR: [{ title: { contains: q } }, { summary: { contains: q } }],
      },
      select: { slug: true, title: true, summary: true, serveType: true },
    }),
    prisma.journalPost.findMany({
      where: {
        status: "PUBLISHED",
        OR: [{ title: { contains: q } }, { excerpt: { contains: q } }],
      },
      select: { slug: true, title: true, excerpt: true, category: true },
    }),
    prisma.knowledgeDocument.findMany({
      where: {
        status: "APPROVED",
        OR: [{ title: { contains: q } }, { content: { contains: q } }],
      },
      select: { slug: true, title: true, content: true, sourcePath: true, category: true },
    }),
  ]);

  return NextResponse.json({ products, recipes, journal, faqs });
}
