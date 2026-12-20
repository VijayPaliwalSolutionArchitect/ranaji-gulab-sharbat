"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShoppingBag, CheckCircle2, Clock } from "lucide-react";
import { useApp } from "@/components/AppProviders";
import { formatINR } from "@/lib/format";

interface SkuOption {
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
}

export function ProductPurchasePanel({
  productSlug,
  productName,
  skus,
}: {
  productSlug: string;
  productName: string;
  skus: SkuOption[];
}) {
  const { addToCart } = useApp();
  const [selectedId, setSelectedId] = useState(skus[0]?.id ?? "");
  const [qty, setQty] = useState(1);

  const selected = skus.find((s) => s.id === selectedId) ?? skus[0];
  if (!selected) return null;

  const canBuy = selected.isPurchasable && selected.status === "ACTIVE" && selected.available > 0;

  return (
    <div className="mt-6 rounded-sm border border-[var(--line)] bg-[var(--bg-surface)] p-6">
      <div className="text-[10px] font-semibold tracking-[0.2em] text-[var(--gold)] uppercase">
        Select Format
      </div>
      <div className="mt-3 space-y-2.5">
        {skus.map((s) => {
          const active = s.id === selected.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSelectedId(s.id);
                setQty(1);
              }}
              className={`flex w-full items-center justify-between rounded-sm border px-4 py-3 text-left transition-colors cursor-pointer ${
                active
                  ? "border-[var(--gold)] bg-[var(--bg-cream)]"
                  : "border-[var(--line)] hover:border-[var(--gold)]/60"
              }`}
            >
              <div>
                <div className="text-sm font-semibold">{s.label}</div>
                <div className="text-[11px] text-[var(--ink-secondary)]">
                  SKU: {s.sku} · {s.status === "ACTIVE" && s.available > 0 ? `${s.available} pilot units left` : "Not open for sale"}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold">
                  {s.isPurchasable ? formatINR(s.pricePaise) : "Coming soon"}
                </div>
                {s.isPurchasable && s.mrpPaise > s.pricePaise && (
                  <div className="text-[10px] text-[var(--ink-secondary)] line-through">
                    MRP {formatINR(s.mrpPaise)}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {canBuy ? (
        <>
          <div className="mt-5 flex items-center justify-between gap-4">
            <div className="flex items-center border border-[var(--line)]">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3.5 py-2 text-sm hover:bg-[var(--bg-cream)] cursor-pointer"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="w-10 text-center text-sm font-semibold">{qty}</span>
              <button
                type="button"
                onClick={() =>
                  setQty((q) => Math.min(selected.maxPerOrder, selected.available, q + 1))
                }
                className="px-3.5 py-2 text-sm hover:bg-[var(--bg-cream)] cursor-pointer"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={() =>
                addToCart(
                  {
                    skuId: selected.id,
                    sku: selected.sku,
                    productSlug,
                    productName,
                    variantLabel: selected.label,
                    unitPricePaise: selected.pricePaise,
                    maxPerOrder: Math.min(selected.maxPerOrder, selected.available),
                  },
                  qty
                )
              }
              className="btn-wine flex-1"
            >
              <ShoppingBag className="h-4 w-4" /> Add to Bag ·{" "}
              {formatINR(selected.pricePaise * qty)}
            </button>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[var(--ink-secondary)]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#3f7248]" />
            Pilot limit: max {selected.maxPerOrder} per order · ₹999/500 ml is an indicative test hypothesis.
          </p>
        </>
      ) : (
        <div className="mt-5 rounded-sm border border-[var(--line)] bg-[var(--bg-cream)] p-4 text-xs text-[var(--ink-secondary)]">
          <div className="flex items-center gap-2 font-semibold text-[var(--ink-primary)]">
            <Clock className="h-4 w-4 text-[var(--gold)]" /> Planned Format — Coming Soon
          </div>
          <p className="mt-1.5">
            This variant is shown for collection preview and is not open for orders until formulation,
            packaging and compliance checks are complete.
          </p>
          <Link href="/hospitality" className="btn-outline mt-3 !py-2">
            Enquire for Hospitality Sampling
          </Link>
        </div>
      )}
    </div>
  );
}
