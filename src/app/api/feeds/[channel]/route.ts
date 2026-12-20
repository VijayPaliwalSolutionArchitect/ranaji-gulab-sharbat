import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/db";

/**
 * Product Feed Engine (CHN-01): Google Merchant Center / Meta Catalog / Bing.
 * Enforces price, MRP, added-sugar disclosure & availability parity with PDPs.
 */
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ channel: string }> }
) {
  const { channel } = await context.params;
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const skus = await prisma.productSku.findMany({
    where: { status: "ACTIVE", isPurchasable: true },
    include: { product: true, inventory: true },
  });

  const items = skus.map((s) => ({
    id: s.sku,
    title: `${s.product.name} — ${s.label} (Contains Added Sugar)`,
    description: s.product.shortDescription,
    link: `${baseUrl}/product/${s.product.slug}`,
    availability: (s.inventory?.available ?? 0) > 0 ? "in_stock" : "out_of_stock",
    price: `${(s.pricePaise / 100).toFixed(2)} INR`,
    mrp: `${(s.mrpPaise / 100).toFixed(2)} INR`,
    brand: "RANAJI (Working concept)",
    condition: "new",
    gtin: s.gtin ?? "PENDING_GS1",
    hsn: s.hsnCode,
    country_of_origin: "IN",
  }));

  if (req.nextUrl.searchParams.get("format") === "xml" || channel === "google") {
    const xmlItems = items
      .map(
        (i) => `<item>
  <g:id>${i.id}</g:id>
  <g:title><![CDATA[${i.title}]]></g:title>
  <g:description><![CDATA[${i.description}]]></g:description>
  <g:link>${i.link}</g:link>
  <g:availability>${i.availability}</g:availability>
  <g:price>${i.price}</g:price>
  <g:brand>${i.brand}</g:brand>
  <g:condition>new</g:condition>
  <g:country_of_origin>IN</g:country_of_origin>
</item>`
      )
      .join("\n");
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>RANAJI Catalog Feed (${channel})</title>${xmlItems}</channel></rss>`;
    return new NextResponse(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
  }

  return NextResponse.json({ channel, count: items.length, items });
}
