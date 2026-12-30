"use client";

import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Droplets,
  QrCode,
  Sparkles,
  GlassWater,
  Wine,
  Hotel,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/components/AppProviders";
import { getDictionary } from "@/lib/i18n";
import { BottleFallback } from "@/components/BottleFallback";
import { RoseBotanicalDrift } from "@/components/RoseBotanicalDrift";
import { ScrollProgressBar, RevealSection, StaggerGroup, StaggerItem } from "@/components/motion/MotionPrimitives";
import { formatINR } from "@/lib/format";

const Bottle3DHero = dynamic(
  () => import("@/components/Bottle3D").then((mod) => mod.Bottle3DHero),
  {
    ssr: false,
    loading: () => <BottleFallback variant="gulab" size="lg" />,
  }
);

interface HomeProductCard {
  slug: string;
  name: string;
  subtitle: string;
  status: string;
  pricePaise: number | null;
  volumeLabel: string;
  skuId: string | null;
  sku: string | null;
  isPurchasable: boolean;
  maxPerOrder: number;
  variant: "gulab" | "khas" | "gift";
}

interface HomeClientProps {
  products: HomeProductCard[];
  recipes: Array<{ slug: string; title: string; serveType: string; summary: string }>;
  testimonials: Array<{ id: string; authorDisplay: string; location: string; quote: string; roleLabel: string }>;
}

export function HomeClient({ products, recipes, testimonials }: HomeClientProps) {
  const { locale, setChatOpen, addToCart } = useApp();
  const t = getDictionary(locale);
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      <ScrollProgressBar />
      {/* HERO BAND — Luminous Chaitri Rose Red + 3D Flying Roses & Leaves (Claude-Fable Mode) */}
      <section className="mewar-hero-bg relative overflow-hidden text-[#fff7f5]">
        <RoseBotanicalDrift />
        <div className="mx-auto grid min-h-[560px] max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 lg:min-h-[640px] lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-20">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 min-w-0 lg:col-span-6"
          >
            <div className="eyebrow text-[#f0cf8f]">{t.hero.eyebrow}</div>
            <h1 className="font-editorial mt-4 text-[clamp(2.65rem,6.2vw,5.6rem)] leading-[0.96] font-normal tracking-tight text-[#fbf3e8] sm:mt-5">
              {t.hero.titleLine1}
              <br />
              <em className="italic text-[#e8b8a8]">{t.hero.titleAccent}</em>
            </h1>
            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-[#ecdccf]">
              {t.hero.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-gold">
                {t.hero.ctaPrimary} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link href="/making" className="btn-outline-light">
                {t.hero.ctaSecondary}
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-6 text-[10px] tracking-[0.22em] text-[#dec5b1] uppercase">
              <span>{t.hero.note}</span>
              <span className="hidden h-3 w-px bg-[#d5ab66]/40 sm:inline-block" />
              <span>Pilot Cap: &lt;100 L/month</span>
            </div>
          </motion.div>

          <div className="relative z-10 lg:col-span-6">
            <Bottle3DHero />
          </div>
        </div>
      </section>

      {/* SIGNATURE POUR STORY */}
      <RevealSection>
        <section className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <div className="eyebrow">The signature pour</div>
            <h2 className="font-editorial mt-3 text-[clamp(2.3rem,4.2vw,3.6rem)] leading-[1.06] text-[var(--wine)]">
              Not just a drink.
              <br />
              <em className="italic text-[var(--rose)]">A remembered taste.</em>
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-[var(--ink-secondary)]">
              Chaitri Gulab brings a beloved Nathdwara rose sharbat into a considered modern
              presentation — keeping the original product and its family maker, Kishorebhai
              Mukutwala, at the heart of the story.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[var(--line)] pt-6 text-xs">
              <div>
                <div className="font-editorial text-2xl text-[var(--gold)]">&lt;100 L</div>
                <p className="mt-1 text-[var(--ink-secondary)]">Monthly pilot capacity cap</p>
              </div>
              <div>
                <div className="font-editorial text-2xl text-[var(--gold)]">Batch QR</div>
                <p className="mt-1 text-[var(--ink-secondary)]">Opaque token traceability</p>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/product/chaitri-gulab" className="btn-wine">
                Meet Chaitri Gulab
              </Link>
              <Link href="/our-story" className="btn-outline">
                Our Story
              </Link>
            </div>
          </div>
          <div className="flex items-center justify-center rounded-sm border border-[var(--line)] bg-gradient-to-br from-[#efe1cc] to-[#d6b29a] p-10">
            <BottleFallback variant="gulab" size="md" />
          </div>
        </div>
      </section>
      </RevealSection>

      {/* SERVING RITUALS (Dark Mewar / Azure Band) */}
      <section className="band-dark py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <RevealSection className="max-w-2xl">
            <div className="eyebrow text-[#d9b574]">A simple ritual</div>
            <h2 className="font-editorial mt-3 text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.08]">
              Two classic ways to make it yours.
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#d5c0b0]">
              Serve chilled with water for a crisp welcome sharbat, or stir into chilled milk for
              a rich rose milk. Follow the tested serving ratio printed on the final bottle label.
            </p>
          </RevealSection>

          <StaggerGroup className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                num: "01",
                icon: Droplets,
                title: "With chilled water",
                desc: "A refreshing rose sharbat crafted for warm afternoons and unhurried welcomes.",
              },
              {
                num: "02",
                icon: GlassWater,
                title: "With chilled milk",
                desc: "A fragrant, silky rose milk — the familiar family ritual elevated for modern tables.",
              },
              {
                num: "03",
                icon: Wine,
                title: "Zero-proof spritz",
                desc: "Top gently with sparkling water and a twist of citrus peel for hospitality service.",
              },
            ].map((item) => (
              <StaggerItem
                key={item.num}
                className="rounded-sm border border-[var(--line-dark)] bg-white/6 p-7 backdrop-blur-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-editorial text-3xl text-[#d9b574]">{item.num}</span>
                  <item.icon className="h-5 w-5 text-[#e6b7aa]" strokeWidth={1.4} />
                </div>
                <h3 className="font-editorial mt-4 text-2xl">{item.title}</h3>
                <p className="mt-2 text-xs leading-6 text-[#d6c2b4]">{item.desc}</p>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <div className="mt-10">
            <Link href="/recipes" className="btn-outline-light">
              Explore serving recipes <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURED COLLECTION */}
      <section className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="eyebrow">First pilot release</div>
            <h2 className="font-editorial mt-2 text-[clamp(2.2rem,3.8vw,3.3rem)] text-[var(--wine)]">
              Bring Mewar home.
            </h2>
          </div>
          <Link href="/shop" className="btn-outline">
            View full collection <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {products.map((p) => (
            <article key={p.slug} className="mewar-card flex flex-col p-5">
              <Link
                href={`/product/${p.slug}`}
                className="flex h-64 items-center justify-center rounded-xs bg-gradient-to-br from-[#f2e6d5] to-[#e4cfba] p-4"
              >
                <BottleFallback variant={p.variant} size="sm" />
              </Link>
              <div className="mt-5 flex flex-1 flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold tracking-[0.18em] text-[var(--gold)] uppercase">
                    {p.volumeLabel}
                  </span>
                  <span
                    className={`rounded-xs px-2 py-0.5 text-[9px] font-semibold tracking-wider uppercase ${
                      p.isPurchasable
                        ? "bg-[#e7f0e8] text-[#2f5d38]"
                        : "bg-[var(--bg-cream)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    {p.isPurchasable ? "Pilot Open" : "Coming Soon"}
                  </span>
                </div>
                <Link href={`/product/${p.slug}`}>
                  <h3 className="font-editorial mt-2 text-2xl text-[var(--wine)] hover:underline">
                    {p.name}
                  </h3>
                </Link>
                <p className="mt-1.5 text-xs leading-5 text-[var(--ink-secondary)]">{p.subtitle}</p>
                <div className="mt-auto flex items-center justify-between pt-5">
                  <div>
                    <div className="text-base font-semibold">
                      {p.isPurchasable && p.pricePaise ? formatINR(p.pricePaise) : "Coming soon"}
                    </div>
                    {p.isPurchasable && (
                      <div className="text-[10px] text-[var(--ink-secondary)]">
                        Indicative · incl. GST
                      </div>
                    )}
                  </div>
                  {p.isPurchasable && p.skuId && p.sku && p.pricePaise ? (
                    <button
                      type="button"
                      onClick={() =>
                        addToCart({
                          skuId: p.skuId!,
                          sku: p.sku!,
                          productSlug: p.slug,
                          productName: p.name,
                          variantLabel: p.volumeLabel,
                          unitPricePaise: p.pricePaise!,
                          maxPerOrder: p.maxPerOrder,
                        })
                      }
                      className="rounded-sm bg-[#a8244b] px-4 py-2.5 text-[10px] font-semibold tracking-widest text-white uppercase hover:bg-[#c2315b] cursor-pointer"
                    >
                      {t.common.addToBag}
                    </button>
                  ) : (
                    <Link href={`/product/${p.slug}`} className="btn-outline !py-2 !px-3 !text-[10px]">
                      Preview
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-6 text-[11px] text-[var(--ink-secondary)]">{t.common.provisionalNote}</p>
      </section>

      {/* DISCOVERY CARDS: STORY / TRACE / ASSISTANT */}
      <section className="border-y border-[var(--line)] bg-[var(--bg-cream)] py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="eyebrow">Built on transparency</div>
          <h2 className="font-editorial mt-2 text-[clamp(2rem,3.6vw,3rem)] text-[var(--wine)]">
            Made to be verified &amp; discovered.
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="mewar-card p-7">
              <ShieldCheck className="h-6 w-6 text-[var(--gold)]" strokeWidth={1.5} />
              <h3 className="font-editorial mt-4 text-2xl">Real process. Real maker.</h3>
              <p className="mt-2 text-xs leading-6 text-[var(--ink-secondary)]">
                Explore the honest four-stage making flow verified with our family manufacturer —
                no fictional heritage claims.
              </p>
              <Link href="/making" className="mt-5 inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-[var(--wine)] uppercase hover:text-[var(--gold)]">
                Discover making <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mewar-card p-7">
              <QrCode className="h-6 w-6 text-[var(--gold)]" strokeWidth={1.5} />
              <h3 className="font-editorial mt-4 text-2xl">Know your bottle.</h3>
              <p className="mt-2 text-xs leading-6 text-[var(--ink-secondary)]">
                Scan the first-party QR token or enter a batch code (try{" "}
                <code className="rounded bg-[var(--bg-cream)] px-1 font-mono text-[11px]">
                  DEMO-GULAB-001
                </code>
                ) to inspect public batch records.
              </p>
              <Link href="/trace" className="mt-5 inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-[var(--wine)] uppercase hover:text-[var(--gold)]">
                Trace a bottle <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mewar-card p-7">
              <Sparkles className="h-6 w-6 text-[var(--gold)]" strokeWidth={1.5} />
              <h3 className="font-editorial mt-4 text-2xl">Ask the assistant.</h3>
              <p className="mt-2 text-xs leading-6 text-[var(--ink-secondary)]">
                Instant answers about ingredients, added sugar, serving ideas, storage and your
                orders — grounded strictly in approved docs.
              </p>
              <button
                type="button"
                onClick={() => setChatOpen(true)}
                className="mt-5 inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-[var(--wine)] uppercase hover:text-[var(--gold)] cursor-pointer"
              >
                Ask a question <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* RECIPES PREVIEW + HOSPITALITY CTA */}
      <section className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="eyebrow">Serving inspiration</div>
            <h2 className="font-editorial mt-2 text-4xl text-[var(--wine)]">From glass to gathering.</h2>
            <div className="mt-6 space-y-4">
              {recipes.map((r) => (
                <Link
                  key={r.slug}
                  href={`/recipes/${r.slug}`}
                  className="mewar-card flex items-center justify-between gap-4 p-5"
                >
                  <div>
                    <span className="text-[10px] font-semibold tracking-[0.18em] text-[var(--gold)] uppercase">
                      {r.serveType}
                    </span>
                    <h3 className="font-editorial mt-1 text-2xl">{r.title}</h3>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">{r.summary}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--gold)]" />
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="band-hero flex h-full flex-col justify-between rounded-sm border border-[var(--line-dark)] p-8">
              <div>
                <Hotel className="h-7 w-7 text-[#d9b574]" strokeWidth={1.4} />
                <div className="eyebrow mt-4 text-[#d9b574]">Hotels · Cafes · Events</div>
                <h2 className="font-editorial mt-3 text-4xl leading-tight">
                  Bring a taste of Mewar to your table.
                </h2>
                <p className="mt-4 text-xs leading-6 text-[#d6c2b4]">
                  Request a tasting kit for your heritage hotel, boutique stay or restaurant in
                  Nathdwara, Udaipur and beyond. We confirm sample dates and pilot allocations
                  personally.
                </p>
              </div>
              <Link href="/hospitality" className="btn-gold mt-8 w-full">
                Request a tasting kit <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Honest pilot proof placeholder */}
        {testimonials[0] && (
          <div className="mt-16 rounded-sm border border-dashed border-[var(--line)] bg-[var(--bg-surface)] p-7 text-center">
            <div className="eyebrow">Customer Proof Policy</div>
            <p className="font-editorial mx-auto mt-3 max-w-2xl text-xl italic text-[var(--ink-primary)]">
              &ldquo;{testimonials[0].quote}&rdquo;
            </p>
            <p className="mt-3 text-[11px] text-[var(--ink-secondary)]">
              {testimonials[0].authorDisplay} · {testimonials[0].location}
            </p>
          </div>
        )}
      </section>
    </>
  );
}
