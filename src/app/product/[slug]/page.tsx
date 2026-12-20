import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, QrCode, ShieldAlert } from "lucide-react";
import { prisma } from "@/server/db";
import { BottleFallback } from "@/components/BottleFallback";
import { ProductPurchasePanel } from "@/components/ProductPurchasePanel";
import {
  DilutionCalculator,
  FormatCompareButton,
  PincodeChecker,
  ProductReviewsSection,
  StickyMobileBar,
  WaitlistForm,
} from "@/components/ProductEnhancements";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      skus: { orderBy: { sortOrder: "asc" }, include: { inventory: true } },
      batches: { where: { status: "RELEASED" }, orderBy: { manufacturedAt: "desc" }, take: 1 },
    },
  });

  if (!product || product.status === "DRAFT") notFound();

  const variant =
    product.slug === "khas" ? "khas" : product.slug === "mewar-gift-box" ? "gift" : "gulab";

  const skuOptions = product.skus.map((s) => ({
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
  }));

  const activeSku = skuOptions.find((s) => s.isPurchasable && s.available > 0);
  const productJsonLd = activeSku
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.shortDescription,
        brand: { "@type": "Brand", name: "RANAJI" },
        sku: activeSku.sku,
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          price: (activeSku.pricePaise / 100).toFixed(2),
          availability: "https://schema.org/LimitedAvailability",
        },
      }
    : null;

  return (
    <>
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      )}

      <div className="bg-[#7a1836] py-12 text-[#f8eee3]">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-[11px] tracking-widest text-[#d9b574] uppercase hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Collection
          </Link>
          <div className="eyebrow mt-6 text-[#d9b574]">{product.originStatement}</div>
          <h1 className="font-editorial mt-2 text-[clamp(2.8rem,5vw,4.6rem)] leading-none">
            {product.name}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#d8c4b4]">{product.subtitle}</p>
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="sticky top-28 flex items-center justify-center rounded-sm border border-[var(--line)] bg-gradient-to-br from-[#f2e5d3] to-[#dec3ab] p-10">
              <BottleFallback variant={variant} size="lg" />
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-sm leading-7 text-[var(--ink-secondary)]">{product.description}</p>

            <ProductPurchasePanel
              productSlug={product.slug}
              productName={product.name}
              skus={skuOptions}
            />
            <FormatCompareButton />
            <PincodeChecker />
            {!activeSku && (
              <WaitlistForm productSlug={product.slug} skuCode={skuOptions[0]?.sku} />
            )}

            <div className="mt-8">
              <DilutionCalculator />
            </div>

            {/* Mandatory Honest Product Disclosures */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="mewar-card p-5">
                <div className="text-[10px] font-semibold tracking-[0.18em] text-[var(--gold)] uppercase">
                  Ingredients &amp; Sugar
                </div>
                <p className="mt-2 text-xs leading-6 text-[var(--ink-secondary)]">
                  {product.ingredientsText}
                </p>
              </div>
              <div className="mewar-card p-5">
                <div className="text-[10px] font-semibold tracking-[0.18em] text-[var(--gold)] uppercase">
                  Serving Ritual
                </div>
                <p className="mt-2 text-xs leading-6 text-[var(--ink-secondary)]">
                  {product.servingGuidance}
                </p>
              </div>
              <div className="mewar-card p-5">
                <div className="text-[10px] font-semibold tracking-[0.18em] text-[var(--gold)] uppercase">
                  Shelf Life
                </div>
                <p className="mt-2 text-xs leading-6 text-[var(--ink-secondary)]">
                  {product.shelfLifeNote}
                </p>
              </div>
              <div className="mewar-card p-5">
                <div className="text-[10px] font-semibold tracking-[0.18em] text-[var(--gold)] uppercase">
                  Storage Guidance
                </div>
                <p className="mt-2 text-xs leading-6 text-[var(--ink-secondary)]">
                  {product.storageGuidance}
                </p>
              </div>
            </div>

            {product.batches[0] && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-sm border border-[var(--line)] bg-[var(--bg-cream)] p-5">
                <div className="flex items-start gap-3">
                  <QrCode className="mt-0.5 h-5 w-5 text-[var(--gold)]" />
                  <div className="text-xs">
                    <div className="font-semibold">
                      Latest pilot batch: {product.batches[0].batchCode}
                    </div>
                    <p className="text-[var(--ink-secondary)]">
                      Manufactured {formatDate(product.batches[0].manufacturedAt)} ·{" "}
                      {product.batches[0].originLocation}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/trace?code=${encodeURIComponent(product.batches[0].batchCode)}`}
                  className="btn-outline !py-2"
                >
                  Inspect Batch
                </Link>
              </div>
            )}

            <div className="mt-6 rounded-sm border border-[var(--line)] bg-[var(--bg-surface)] p-5 text-[11px] leading-6">
              <div className="text-[10px] font-semibold tracking-[0.18em] text-[var(--gold)] uppercase">
                India Legal Metrology &amp; E-Commerce Listing (LGL-01..03)
              </div>
              <dl className="mt-2.5 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                <div><dt className="inline font-semibold">MRP (incl. all taxes): </dt><dd className="inline">{activeSku ? `₹${(activeSku.mrpPaise / 100).toFixed(0)} (hypothesis)` : "Coming soon"}</dd></div>
                <div><dt className="inline font-semibold">Unit Price: </dt><dd className="inline">{activeSku ? `₹${((activeSku.pricePaise / 100) / (activeSku.volumeMl / 100)).toFixed(0)} / 100 ml` : "TBC"}</dd></div>
                <div><dt className="inline font-semibold">Net Quantity: </dt><dd className="inline">{activeSku ? `${activeSku.volumeMl} ml` : "Planned"}</dd></div>
                <div><dt className="inline font-semibold">Country of Origin: </dt><dd className="inline">India (Nathdwara, Rajasthan)</dd></div>
                <div><dt className="inline font-semibold">Consumer Care: </dt><dd className="inline">care@ranaji.example · <Link href="/grievance" className="underline">Grievance Officer</Link></dd></div>
                <div><dt className="inline font-semibold">FSSAI / Shelf Life: </dt><dd className="inline">Pending final label &amp; stability study</dd></div>
              </dl>
            </div>

            <div className="mt-4 flex items-start gap-3 rounded-sm border border-[#d5ab66]/40 bg-[#fbf3e4]/60 p-4 text-[11px] leading-5 text-[#5d4324] dark:bg-[#2a1911] dark:text-[#e5cfa8]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                <strong>Compliance notice:</strong> {product.allergenNote} No health or therapeutic
                claims are implied. All final retail details must match the approved physical label.
              </p>
            </div>
          </div>
        </div>

        <ProductReviewsSection productSlug={product.slug} />
      </section>
      <StickyMobileBar
        productSlug={product.slug}
        productName={product.name}
        sku={activeSku}
      />
    </>
  );
}
