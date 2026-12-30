import React from "react";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { prisma } from "@/server/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Serving Rituals & Recipes" };

export default async function RecipesPage() {
  const recipes = await prisma.recipe.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <>
      <PageHero
        tier="major"
        eyebrow="Water · Milk · Spritz"
        title="Serving rituals & recipes."
        subtitle="Simple, memorable ways to enjoy Chaitri Gulab concentrate. Exact dilution ratios will be locked to the approved bottle label after final tasting validation."
      />

      <section className="sym-container-major">
        <div className="grid gap-6 md:grid-cols-3">
          {recipes.map((r) => (
            <Link key={r.slug} href={`/recipes/${r.slug}`} className="mewar-card flex flex-col p-7">
              <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.18em] text-[var(--gold)] uppercase">
                <span>{r.serveType}</span>
                <span className="flex items-center gap-1 text-[var(--ink-secondary)]">
                  <Clock className="h-3 w-3" /> {r.prepTimeMinutes} min
                </span>
              </div>
              <h2 className="font-editorial mt-4 text-3xl text-[var(--wine)]">{r.title}</h2>
              <p className="mt-2 flex-1 text-xs leading-6 text-[var(--ink-secondary)]">{r.summary}</p>
              <span className="mt-6 inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-[var(--wine)] uppercase">
                View serve <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
