"use client";

import React, { useEffect, useState } from "react";
import { Globe, X } from "lucide-react";
import { useApp } from "@/components/AppProviders";
import type { Locale } from "@/lib/i18n";

interface MarketOption {
  code: string;
  name: string;
  flag: string;
  currency: string;
  currencySymbol: string;
  defaultLocale: string;
  taxModel: string;
  taxLabel: string;
  incotermDefault: string;
  rolloutPhase: string;
}

const LOCALES: Array<{ code: Locale; label: string }> = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "ar", label: "العربية (RTL)" },
  { code: "de", label: "Deutsch" },
  { code: "fr", label: "Français" },
  { code: "ms", label: "Melayu" },
];

export function MarketSwitcher() {
  const { locale, setLocale, showToast } = useApp();
  const [open, setOpen] = useState(false);
  const [markets, setMarkets] = useState<MarketOption[]>([]);
  const [current, setCurrent] = useState<string>("IN");

  useEffect(() => {
    fetch("/api/market/context")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { current?: MarketOption; markets?: MarketOption[] } | null) => {
        if (d?.markets) setMarkets(d.markets);
        if (d?.current) setCurrent(d.current.code);
      })
      .catch(() => null);
  }, []);

  useEffect(() => {
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = locale;
  }, [locale]);

  async function selectMarket(m: MarketOption) {
    setCurrent(m.code);
    await fetch("/api/market/switch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ marketCode: m.code }),
    });
    showToast(`Market switched to ${m.flag} ${m.name} (${m.currency} · ${m.incotermDefault})`);
    setOpen(false);
  }

  const active = markets.find((m) => m.code === current);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden h-9 items-center gap-1 rounded-sm border border-[var(--line)] px-2 text-[10px] font-semibold tracking-wider text-[var(--ink-primary)] uppercase hover:border-[var(--rose)] md:flex cursor-pointer"
        aria-label="Select international market and language"
      >
        <Globe className="h-3.5 w-3.5 text-[var(--wine)]" />
        <span>{active ? `${active.flag} ${active.currency}` : "IN INR"}</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-2xl rounded-sm border border-[var(--rose)]/50 bg-[var(--bg-surface)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="eyebrow">Global Storefront · Config-Driven</div>
                <h2 className="font-editorial text-3xl text-[var(--wine)]">Select Market &amp; Language</h2>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="cursor-pointer p-1">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {markets.map((m) => (
                <button
                  key={m.code}
                  type="button"
                  onClick={() => void selectMarket(m)}
                  className={`flex items-center justify-between rounded-sm border px-3.5 py-2.5 text-left text-xs cursor-pointer ${
                    m.code === current
                      ? "border-[var(--wine)] bg-[var(--bg-cream)]"
                      : "border-[var(--line)] hover:border-[var(--rose)]"
                  }`}
                >
                  <div>
                    <div className="font-semibold">{m.flag} {m.name}</div>
                    <div className="text-[10px] text-[var(--ink-secondary)]">
                      {m.currency} · {m.taxLabel} ({m.taxModel}) · {m.incotermDefault}
                    </div>
                  </div>
                  <span className="rounded-xs bg-[var(--bg-page)] px-1.5 py-0.5 text-[9px] font-bold text-[var(--gold)] uppercase">
                    {m.rolloutPhase}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-5 border-t border-[var(--line)] pt-4">
              <div className="text-[10px] font-semibold tracking-wider text-[var(--gold)] uppercase">
                Interface Language (RTL ready for Arabic)
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {LOCALES.map((loc) => (
                  <button
                    key={loc.code}
                    type="button"
                    onClick={() => {
                      setLocale(loc.code);
                      showToast(`Language switched to ${loc.label}`);
                    }}
                    className={`rounded-sm border px-3 py-1.5 text-xs cursor-pointer ${
                      locale === loc.code
                        ? "border-[var(--wine)] bg-[var(--wine)] text-white"
                        : "border-[var(--line)] hover:border-[var(--rose)]"
                    }`}
                  >
                    {loc.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
