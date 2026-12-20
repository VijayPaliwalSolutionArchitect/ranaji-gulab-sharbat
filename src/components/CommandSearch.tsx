"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, X, ArrowRight } from "lucide-react";

interface SearchResults {
  products: Array<{ slug: string; name: string; subtitle: string; status: string }>;
  recipes: Array<{ slug: string; title: string; summary: string; serveType: string }>;
  journal: Array<{ slug: string; title: string; excerpt: string; category: string }>;
  faqs: Array<{ slug: string; title: string; content: string; sourcePath: string }>;
}

export function CommandSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        if (res.ok) setResults((await res.json()) as SearchResults);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search (Ctrl+K)"
        className="hidden h-9 items-center gap-1.5 rounded-sm border border-[var(--line)] px-2.5 text-[10px] font-medium text-[var(--ink-secondary)] hover:border-[var(--gold)] hover:text-[var(--ink-primary)] sm:flex cursor-pointer"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="hidden xl:inline">Search</span>
        <kbd className="hidden rounded border border-[var(--line)] px-1 font-mono text-[9px] xl:inline">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-20 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Quick Search"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-sm border border-[var(--gold)]/60 bg-[var(--bg-surface)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[var(--line)] px-4 py-3">
              <Search className="h-4 w-4 text-[var(--gold)]" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Chaitri Gulab, milk, sugar, shelf life, hospitality…"
                className="min-w-0 flex-1 bg-transparent text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close search"
                className="rounded p-1 hover:bg-[var(--bg-cream)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[420px] overflow-y-auto p-4 text-xs">
              {!results && query.trim().length < 2 && (
                <div className="space-y-2">
                  <p className="eyebrow">Quick links</p>
                  {[
                    { href: "/product/chaitri-gulab", label: "Chaitri Gulab · 500 ml" },
                    { href: "/trace", label: "Trace Your Bottle (QR / Batch)" },
                    { href: "/recipes", label: "Serving Rituals & Recipes" },
                    { href: "/hospitality", label: "Hospitality Tasting Kits" },
                    { href: "/food-information", label: "Ingredients & Sugar Disclosure" },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between rounded-sm px-3 py-2 hover:bg-[var(--bg-cream)]"
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--gold)]" />
                    </Link>
                  ))}
                </div>
              )}

              {loading && <p className="py-4 text-center text-[var(--ink-secondary)]">Searching…</p>}

              {results && (
                <div className="space-y-4">
                  {results.products.map((p) => (
                    <Link
                      key={p.slug}
                      href={`/product/${p.slug}`}
                      onClick={() => setOpen(false)}
                      className="block rounded-sm border border-[var(--line)] p-3 hover:border-[var(--gold)]"
                    >
                      <span className="text-[9px] font-semibold tracking-widest text-[var(--gold)] uppercase">Product</span>
                      <div className="font-editorial text-xl text-[var(--wine)]">{p.name}</div>
                      <p className="text-[11px] text-[var(--ink-secondary)]">{p.subtitle}</p>
                    </Link>
                  ))}
                  {results.recipes.map((r) => (
                    <Link
                      key={r.slug}
                      href={`/recipes/${r.slug}`}
                      onClick={() => setOpen(false)}
                      className="block rounded-sm border border-[var(--line)] p-3 hover:border-[var(--gold)]"
                    >
                      <span className="text-[9px] font-semibold tracking-widest text-[var(--gold)] uppercase">Recipe · {r.serveType}</span>
                      <div className="font-editorial text-xl text-[var(--wine)]">{r.title}</div>
                    </Link>
                  ))}
                  {results.journal.map((j) => (
                    <Link
                      key={j.slug}
                      href={`/journal/${j.slug}`}
                      onClick={() => setOpen(false)}
                      className="block rounded-sm border border-[var(--line)] p-3 hover:border-[var(--gold)]"
                    >
                      <span className="text-[9px] font-semibold tracking-widest text-[var(--gold)] uppercase">Journal</span>
                      <div className="font-editorial text-xl text-[var(--wine)]">{j.title}</div>
                    </Link>
                  ))}
                  {results.faqs.slice(0, 3).map((f) => (
                    <Link
                      key={f.slug}
                      href={f.sourcePath}
                      onClick={() => setOpen(false)}
                      className="block rounded-sm border border-[var(--line)] p-3 hover:border-[var(--gold)]"
                    >
                      <span className="text-[9px] font-semibold tracking-widest text-[var(--gold)] uppercase">FAQ</span>
                      <div className="font-semibold">{f.title}</div>
                      <p className="mt-1 line-clamp-2 text-[11px] text-[var(--ink-secondary)]">{f.content}</p>
                    </Link>
                  ))}
                  {results.products.length === 0 &&
                    results.recipes.length === 0 &&
                    results.journal.length === 0 &&
                    results.faqs.length === 0 && (
                      <p className="py-4 text-center text-[var(--ink-secondary)]">No results found for &ldquo;{query}&rdquo;.</p>
                    )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
