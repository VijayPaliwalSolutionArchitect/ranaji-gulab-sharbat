import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";

/**
 * Enhanced Search (SRCH-01..04): synonym + Hinglish expansion + zero-result query logging.
 */
export async function GET(req: NextRequest) {
  const raw = (req.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();
  if (raw.length < 2) return NextResponse.json({ query: raw, expandedTerms: [], products: [], recipes: [], faqs: [] });

  const syns = await prisma.searchSynonym.findMany();
  const expanded = new Set<string>([raw]);
  for (const s of syns) {
    if (raw.includes(s.term)) {
      s.mapsTo.split(",").forEach((t) => expanded.add(t.trim().toLowerCase()));
    }
  }
  const terms = Array.from(expanded);

  const [products, recipes, faqs] = await Promise.all([
    prisma.product.findMany({
      where: {
        status: { in: ["ACTIVE", "COMING_SOON"] },
        OR: terms.flatMap((t) => [
          { name: { contains: t } },
          { subtitle: { contains: t } },
          { shortDescription: { contains: t } },
          { ingredientsText: { contains: t } },
        ]),
      },
      select: { slug: true, name: true, subtitle: true, status: true },
    }),
    prisma.recipe.findMany({
      where: {
        status: "PUBLISHED",
        OR: terms.flatMap((t) => [{ title: { contains: t } }, { summary: { contains: t } }, { serveType: { contains: t } }]),
      },
      select: { slug: true, title: true, serveType: true, summary: true },
    }),
    prisma.knowledgeDocument.findMany({
      where: {
        status: "APPROVED",
        OR: terms.flatMap((t) => [{ title: { contains: t } }, { content: { contains: t } }]),
      },
      select: { slug: true, title: true, sourcePath: true, content: true },
    }),
  ]);

  const total = products.length + recipes.length + faqs.length;
  await prisma.searchQueryLog.create({
    data: { query: raw, locale: "en", resultCount: total, zeroResult: total === 0 },
  });

  return NextResponse.json({ query: raw, expandedTerms: terms, products, recipes, faqs });
}
