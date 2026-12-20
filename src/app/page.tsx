import React from "react";
import { prisma } from "@/server/db";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, recipes, testimonials] = await Promise.all([
    prisma.product.findMany({
      where: { status: { in: ["ACTIVE", "COMING_SOON"] } },
      orderBy: { sortOrder: "asc" },
      include: { skus: { orderBy: { sortOrder: "asc" }, include: { inventory: true } } },
    }),
    prisma.recipe.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { sortOrder: "asc" },
      take: 3,
    }),
    prisma.testimonial.findMany({
      where: { status: "APPROVED" },
      take: 2,
    }),
  ]);

  const cards = products.map((p) => {
    const primarySku = p.skus[0];
    return {
      slug: p.slug,
      name: p.name,
      subtitle: p.subtitle,
      status: p.status,
      pricePaise: primarySku?.pricePaise ?? null,
      volumeLabel: primarySku ? `${primarySku.volumeMl} ml` : "Planned",
      skuId: primarySku?.id ?? null,
      sku: primarySku?.sku ?? null,
      isPurchasable: Boolean(primarySku?.isPurchasable && (primarySku.inventory?.available ?? 0) > 0),
      maxPerOrder: primarySku?.maxPerOrder ?? 2,
      variant:
        p.slug === "khas"
          ? ("khas" as const)
          : p.slug === "mewar-gift-box"
            ? ("gift" as const)
            : ("gulab" as const),
    };
  });

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "RANAJI (Working concept)",
    description:
      "Chaitri Gulab rose sharbat concentrate from Nathdwara, Mewar, Rajasthan.",
    areaServed: "IN",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <HomeClient products={cards} recipes={recipes} testimonials={testimonials} />
    </>
  );
}
