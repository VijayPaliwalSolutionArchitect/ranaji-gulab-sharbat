"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";

export default function TasteFinderPage() {
  const [sweetness, setSweetness] = useState<"LIGHT" | "BALANCED" | "RICH">("BALANCED");
  const [serveStyle, setServeStyle] = useState<"WATER" | "MILK" | "SPRITZ">("WATER");
  const [occasion, setOccasion] = useState<"DAILY" | "HOSTING" | "GIFTING">("HOSTING");
  const [match, setMatch] = useState<{ recommendedProductSlug: string; recommendedRecipeSlug: string; ratioHint: string; disclaimer: string } | null>(null);

  async function find() {
    const res = await fetch("/api/v3/taste-profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sweetness, serveStyle, occasion }),
    });
    if (res.ok) setMatch(await res.json());
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <div className="eyebrow">UX-13 · Zero Email Gate</div>
      <h1 className="font-editorial mt-2 text-5xl text-[var(--wine)]">Taste Finder Quiz</h1>
      <p className="mt-2 text-sm text-[var(--ink-secondary)]">
        Three quick choices to match your ideal Chaitri Gulab serve and format.
      </p>

      <div className="mewar-card mt-8 space-y-6 p-7 text-xs">
        <div>
          <div className="font-semibold uppercase tracking-wider text-[var(--gold)]">1. Sweetness Preference</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {(["LIGHT", "BALANCED", "RICH"] as const).map((v) => (
              <button key={v} type="button" onClick={() => setSweetness(v)} className={`rounded-sm border px-4 py-2 font-semibold uppercase cursor-pointer ${sweetness === v ? "border-[var(--wine)] bg-[var(--wine)] text-white" : "border-[var(--line)]"}`}>
                {v}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="font-semibold uppercase tracking-wider text-[var(--gold)]">2. Favourite Pour</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {(["WATER", "MILK", "SPRITZ"] as const).map((v) => (
              <button key={v} type="button" onClick={() => setServeStyle(v)} className={`rounded-sm border px-4 py-2 font-semibold uppercase cursor-pointer ${serveStyle === v ? "border-[var(--wine)] bg-[var(--wine)] text-white" : "border-[var(--line)]"}`}>
                {v}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="font-semibold uppercase tracking-wider text-[var(--gold)]">3. Occasion</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {(["DAILY", "HOSTING", "GIFTING"] as const).map((v) => (
              <button key={v} type="button" onClick={() => setOccasion(v)} className={`rounded-sm border px-4 py-2 font-semibold uppercase cursor-pointer ${occasion === v ? "border-[var(--wine)] bg-[var(--wine)] text-white" : "border-[var(--line)]"}`}>
                {v}
              </button>
            ))}
          </div>
        </div>
        <button type="button" onClick={() => void find()} className="btn-gold w-full">
          <Sparkles className="h-4 w-4" /> Match My Pour
        </button>
      </div>

      {match && (
        <div className="mewar-card mt-6 border-[var(--rose)] p-6">
          <div className="eyebrow">Your Match</div>
          <p className="mt-2 text-sm font-semibold">{match.ratioHint}</p>
          <p className="mt-1 text-[11px] text-[var(--ink-secondary)]">{match.disclaimer}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href={`/product/${match.recommendedProductSlug}`} className="btn-wine">
              View Recommended Pack <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href={`/recipes/${match.recommendedRecipeSlug}`} className="btn-outline">
              Open Matched Recipe
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
