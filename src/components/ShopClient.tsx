"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { BottleFallback } from "@/components/BottleFallback";
import { useApp } from "@/components/AppProviders";
import { formatINR } from "@/lib/format";

interface ShopProduct {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: string;
  status: string;
  skus: Array<{
    id: string;
    sku: string;
    label: string;
    volumeMl: number;
    pricePaise: number;
    mrpPaise: number;
    maxPerOrder: number;
    isPurchasable: boolean;
    status: string;
    available: number;
  }>;
}

export function ShopClient({ products }: { products: ShopProduct[] }) {
  const { addToCart } = useApp();
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "COMING_SOON">("ALL");
  const prefersReducedMotion = useReducedMotion();

  const visible = products.filter((p) => {
    if (filter === "ALL") return true;
    return p.status === filter;
  });

  return (
    <>
      <div className="bg-[#7a1836] py-16 text-[#f8eee3]">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="eyebrow text-[#d9b574]">The Collection</div>
          <h1 className="font-editorial mt-2 text-[clamp(2.8rem,5vw,4.5rem)] leading-none">
            Bring Mewar home.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#d9c4b4]">
            Pilot release from Nathdwara. Availability, monthly caps and per-order limits reflect
            confirmed small-batch production capacity (&lt;100 L/month).
          </p>
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-6">
          <div className="flex flex-wrap gap-2">
            {(["ALL", "ACTIVE", "COMING_SOON"] as const).map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`relative rounded-sm border px-4 py-2 text-[10px] font-semibold tracking-[0.16em] uppercase cursor-pointer transition-colors ${
                    active
                      ? "border-[#a8244b] text-white"
                      : "border-[var(--line)] hover:border-[var(--rose)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="shop-filter-pill"
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 -z-0 rounded-[1px] bg-[#a8244b]"
                    />
                  )}
                  <span className="relative z-10">
                    {tab === "ALL" ? "All Items" : tab === "ACTIVE" ? "Open for Pilot" : "Coming Soon"}
                  </span>
                </button>
              );
            })}
          </div>
          <span className="text-xs text-[var(--ink-secondary)]">
            Use coupon <code className="rounded bg-[var(--bg-cream)] px-1.5 py-0.5 font-mono">MEWAR10</code> for 10% off pilot test orders ≥ ₹999
          </span>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {visible.map((p) => {
            const sku = p.skus[0];
            const canBuy = Boolean(sku?.isPurchasable && sku.status === "ACTIVE" && sku.available > 0);
            const variant =
              p.slug === "khas" ? "khas" : p.slug === "mewar-gift-box" ? "gift" : "gulab";

            return (
              <motion.article
                key={p.id}
                layout={!prefersReducedMotion}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                className="mewar-card flex flex-col p-5"
              >
                <Link
                  href={`/product/${p.slug}`}
                  className="flex h-64 items-center justify-center rounded-xs bg-gradient-to-br from-[#f2e5d3] to-[#e4ceba] p-4"
                >
                  <BottleFallback variant={variant} size="sm" />
                </Link>
                <div className="mt-5 flex flex-1 flex-col">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider">
                    <span className="font-semibold text-[var(--gold)]">
                      {sku ? `${sku.volumeMl} ml` : "Planned"}
                    </span>
                    <span className="text-[var(--ink-secondary)]">
                      {canBuy ? `${sku.available} left` : "Preview"}
                    </span>
                  </div>
                  <Link href={`/product/${p.slug}`}>
                    <h2 className="font-editorial mt-2 text-2xl text-[var(--wine)] hover:underline">
                      {p.name}
                    </h2>
                  </Link>
                  <p className="mt-1.5 text-xs leading-5 text-[var(--ink-secondary)]">{p.subtitle}</p>
                  <div className="mt-auto flex items-center justify-between pt-5">
                    <div>
                      <div className="text-base font-semibold">
                        {canBuy ? formatINR(sku.pricePaise) : "Coming soon"}
                      </div>
                      {canBuy && (
                        <div className="text-[10px] text-[var(--ink-secondary)]">
                          Indicative · max {sku.maxPerOrder}/order
                        </div>
                      )}
                    </div>
                    {canBuy ? (
                      <button
                        type="button"
                        onClick={() =>
                          addToCart({
                            skuId: sku.id,
                            sku: sku.sku,
                            productSlug: p.slug,
                            productName: p.name,
                            variantLabel: sku.label,
                            unitPricePaise: sku.pricePaise,
                            maxPerOrder: Math.min(sku.maxPerOrder, sku.available),
                          })
                        }
                        className="rounded-sm bg-[#a8244b] px-4 py-2.5 text-[10px] font-semibold tracking-widest text-white uppercase hover:bg-[#c2315b] cursor-pointer"
                      >
                        Add to bag
                      </button>
                    ) : (
                      <Link href={`/product/${p.slug}`} className="btn-outline !py-2 !px-3 !text-[10px]">
                        Details
                      </Link>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        <p className="mt-8 text-[11px] leading-6 text-[var(--ink-secondary)]">
          Concept prices and pilot availability are illustrative for platform review. Final retail
          pricing, GST/HSN classification, shipping zones and validated shelf-life declarations must
          be signed off prior to live commercial orders.
        </p>
      </section>
    </>
  );
}
