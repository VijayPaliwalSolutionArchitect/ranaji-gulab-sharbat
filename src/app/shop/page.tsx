import React from "react";
import { prisma } from "@/server/db";
import { ShopClient } from "@/components/ShopClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shop Collection",
  description: "Explore Chaitri Gulab rose sharbat pilot formats and gifting options.",
};

export default async function ShopPage() {
  const products = await prisma.product.findMany({
    where: { status: { in: ["ACTIVE", "COMING_SOON"] } },
    orderBy: { sortOrder: "asc" },
    include: { skus: { orderBy: { sortOrder: "asc" }, include: { inventory: true } } },
  });

  const serialized = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    subtitle: p.subtitle,
    category: p.category,
    status: p.status,
    skus: p.skus.map((s) => ({
      id: s.id,
      sku: s.sku,
      label: s.label,
      volumeMl: s.volumeMl,
      pricePaise: s.pricePaise,
      mrpPaise: s.mrpPaise,
      maxPerOrder: s.maxPerOrder,
      isPurchasable: s.isPurchasable,
      status: s.status,
      available: s.inventory?.available ?? 0,
    })),
  }));

  return <ShopClient products={serialized} />;
}
