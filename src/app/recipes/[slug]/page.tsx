import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { prisma } from "@/server/db";
import { safeJsonParse } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const recipe = await prisma.recipe.findUnique({ where: { slug } });
  if (!recipe || recipe.status !== "PUBLISHED") notFound();

  const ingredients = safeJsonParse<string[]>(recipe.ingredientsJson, []);
  const steps = safeJsonParse<string[]>(recipe.stepsJson, []);

  const recipeJsonLd = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    description: recipe.summary,
    prepTime: `PT${recipe.prepTimeMinutes}M`,
    recipeIngredient: ingredients,
    recipeInstructions: steps.map((s) => ({ "@type": "HowToStep", text: s })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(recipeJsonLd) }}
      />
      <div className="bg-[#7a1836] py-14 text-[#f8eee3]">
        <div className="mx-auto max-w-4xl px-6">
          <Link href="/recipes" className="inline-flex items-center gap-1.5 text-[11px] tracking-widest text-[#d9b574] uppercase hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> All Recipes
          </Link>
          <div className="eyebrow mt-5 text-[#d9b574]">{recipe.serveType}</div>
          <h1 className="font-editorial mt-2 text-5xl">{recipe.title}</h1>
          <p className="mt-3 text-sm text-[#dac5b5]">{recipe.summary}</p>
          <div className="mt-5 flex items-center gap-4 text-xs text-[#cbb4a3]">
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {recipe.prepTimeMinutes} mins</span>
            <span>{recipe.servingsNote}</span>
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-4xl px-6 py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 className="font-editorial text-2xl text-[var(--wine)]">Ingredients</h2>
            <ul className="mt-4 space-y-2.5 border-t border-[var(--line)] pt-4 text-sm text-[var(--ink-secondary)]">
              {ingredients.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-[var(--gold)]">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-7">
            <h2 className="font-editorial text-2xl text-[var(--wine)]">Preparation</h2>
            <ol className="mt-4 space-y-4 border-t border-[var(--line)] pt-4">
              {steps.map((step, i) => (
                <li key={i} className="flex gap-4">
                  <span className="font-editorial text-2xl text-[var(--gold)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="pt-1 text-sm leading-6 text-[var(--ink-secondary)]">{step}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <p className="mt-10 rounded-sm border border-[var(--line)] bg-[var(--bg-cream)] p-4 text-xs text-[var(--ink-secondary)]">
          <strong>Note:</strong> {recipe.disclaimer}
        </p>

        <div className="mt-8">
          <Link href="/product/chaitri-gulab" className="btn-wine">
            Shop Chaitri Gulab
          </Link>
        </div>
      </section>
    </>
  );
}
