"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";

interface SearchResults {
  products: Array<{ slug: string; name: string; subtitle: string; status: string }>;
  recipes: Array<{ slug: string; title: string; summary: string; serveType: string }>;
  journal: Array<{ slug: string; title: string; excerpt: string; category: string }>;
  faqs: Array<{ slug: string; title: string; content: string; sourcePath: string }>;
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim().length < 2) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
      if (res.ok) setResults((await res.json()) as SearchResults);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <div className="eyebrow">Discovery</div>
      <h1 className="font-editorial mt-2 text-5xl text-[var(--wine)]">Search RANAJI</h1>
      <form onSubmit={onSearch} className="mt-6 flex gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search gulab, milk, sugar, shelf life, hospitality…"
          className="field-input flex-1"
        />
        <button type="submit" disabled={loading} className="btn-wine">
          <Search className="h-4 w-4" /> Search
        </button>
      </form>

      {results && (
        <div className="mt-10 space-y-8">
          {results.products.length > 0 && (
            <div>
              <h2 className="eyebrow mb-3">Products</h2>
              <div className="space-y-2">
                {results.products.map((p) => (
                  <Link key={p.slug} href={`/product/${p.slug}`} className="mewar-card block p-4">
                    <div className="font-editorial text-2xl text-[var(--wine)]">{p.name}</div>
                    <p className="text-xs text-[var(--ink-secondary)]">{p.subtitle}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {results.recipes.length > 0 && (
            <div>
              <h2 className="eyebrow mb-3">Recipes</h2>
              <div className="space-y-2">
                {results.recipes.map((r) => (
                  <Link key={r.slug} href={`/recipes/${r.slug}`} className="mewar-card block p-4">
                    <div className="font-editorial text-2xl text-[var(--wine)]">{r.title}</div>
                    <p className="text-xs text-[var(--ink-secondary)]">{r.summary}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {results.journal.length > 0 && (
            <div>
              <h2 className="eyebrow mb-3">Journal</h2>
              <div className="space-y-2">
                {results.journal.map((j) => (
                  <Link key={j.slug} href={`/journal/${j.slug}`} className="mewar-card block p-4">
                    <div className="font-editorial text-2xl text-[var(--wine)]">{j.title}</div>
                    <p className="text-xs text-[var(--ink-secondary)]">{j.excerpt}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {results.faqs.length > 0 && (
            <div>
              <h2 className="eyebrow mb-3">Approved FAQs</h2>
              <div className="space-y-2">
                {results.faqs.map((f) => (
                  <Link key={f.slug} href={f.sourcePath} className="mewar-card block p-4">
                    <div className="font-semibold text-sm">{f.title}</div>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">{f.content}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {results.products.length === 0 &&
            results.recipes.length === 0 &&
            results.journal.length === 0 &&
            results.faqs.length === 0 && (
              <p className="text-sm text-[var(--ink-secondary)]">No matching records found.</p>
            )}
        </div>
      )}
    </div>
  );
}
