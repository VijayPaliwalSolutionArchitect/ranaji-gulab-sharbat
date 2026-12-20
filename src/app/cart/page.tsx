"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, Trash2, Tag } from "lucide-react";
import { useApp } from "@/components/AppProviders";
import { formatINR } from "@/lib/format";

interface QuoteResponse {
  items: Array<{
    skuId: string;
    productName: string;
    variantLabel: string;
    quantity: number;
    unitPricePaise: number;
    lineTotalPaise: number;
    taxPaise: number;
    maxPerOrder: number;
    available: number;
  }>;
  subtotalPaise: number;
  discountPaise: number;
  taxPaise: number;
  shippingPaise: number;
  grandTotalPaise: number;
  warnings: string[];
  couponApplied: string | null;
}

export default function CartPage() {
  const { cart, updateCartQty, removeFromCart } = useApp();
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (cart.length === 0) {
      setQuote(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch("/api/cart/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: cart.map((i) => ({ skuId: i.skuId, quantity: i.quantity })),
        couponCode: appliedCoupon,
      }),
    })
      .then((r) => r.json())
      .then((d: { quote?: QuoteResponse }) => {
        if (!cancelled && d.quote) setQuote(d.quote);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cart, appliedCoupon]);

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="font-editorial text-5xl text-[var(--wine)]">Your bag is empty</h1>
        <p className="mt-3 text-sm text-[var(--ink-secondary)]">
          Explore our small-batch Chaitri Gulab release from Nathdwara.
        </p>
        <Link href="/shop" className="btn-wine mt-7">
          Explore Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-16 lg:px-8">
      <div className="eyebrow">Server-quoted bag</div>
      <h1 className="font-editorial mt-2 text-5xl text-[var(--wine)]">Shopping Bag</h1>

      {quote && quote.warnings.length > 0 && (
        <div className="mt-6 rounded-sm border border-[#d5ab66] bg-[#fbf3e4] p-4 text-xs text-[#5d4324]">
          {quote.warnings.map((w, i) => (
            <p key={i}>{w}</p>
          ))}
        </div>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {cart.map((item) => (
            <div key={item.skuId} className="mewar-card flex items-center justify-between gap-4 p-5">
              <div>
                <Link href={`/product/${item.productSlug}`} className="font-editorial text-2xl text-[var(--wine)] hover:underline">
                  {item.productName}
                </Link>
                <p className="text-xs text-[var(--ink-secondary)]">{item.variantLabel} · {formatINR(item.unitPricePaise)} each</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-[var(--line)]">
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.skuId, item.quantity - 1)}
                    className="p-2 hover:bg-[var(--bg-cream)] cursor-pointer"
                    aria-label="Decrease"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.skuId, item.quantity + 1)}
                    disabled={item.quantity >= item.maxPerOrder}
                    className="p-2 hover:bg-[var(--bg-cream)] disabled:opacity-40 cursor-pointer"
                    aria-label="Increase"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="w-20 text-right text-sm font-semibold">
                  {formatINR(item.unitPricePaise * item.quantity)}
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.skuId)}
                  className="text-[var(--ink-secondary)] hover:text-[#9c2b3b] cursor-pointer"
                  aria-label="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-5">
          <div className="mewar-card p-6">
            <h2 className="font-editorial text-2xl text-[var(--wine)]">Order Summary</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAppliedCoupon(coupon.trim().toUpperCase() || null);
              }}
              className="mt-4 flex gap-2"
            >
              <input
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                placeholder="Coupon (try MEWAR10)"
                className="field-input !py-2 flex-1 text-xs"
              />
              <button type="submit" className="btn-outline !py-2">
                <Tag className="h-3.5 w-3.5" /> Apply
              </button>
            </form>

            {quote ? (
              <dl className="mt-6 space-y-2.5 border-t border-[var(--line)] pt-5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[var(--ink-secondary)]">Subtotal (incl. GST)</dt>
                  <dd>{formatINR(quote.subtotalPaise)}</dd>
                </div>
                {quote.discountPaise > 0 && (
                  <div className="flex justify-between text-[#2f683a]">
                    <dt>Discount ({quote.couponApplied})</dt>
                    <dd>−{formatINR(quote.discountPaise)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-xs text-[var(--ink-secondary)]">
                  <dt>Estimated included GST</dt>
                  <dd>{formatINR(quote.taxPaise)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--ink-secondary)]">Pilot Shipping</dt>
                  <dd>{quote.shippingPaise === 0 ? "Free" : formatINR(quote.shippingPaise)}</dd>
                </div>
                <div className="flex justify-between border-t border-[var(--line)] pt-3 text-base font-semibold">
                  <dt>Total</dt>
                  <dd>{formatINR(quote.grandTotalPaise)}</dd>
                </div>
              </dl>
            ) : (
              <p className="mt-6 text-xs text-[var(--ink-secondary)]">
                {loading ? "Calculating server quote…" : ""}
              </p>
            )}

            <Link
              href={`/checkout${appliedCoupon ? `?coupon=${encodeURIComponent(appliedCoupon)}` : ""}`}
              className="btn-gold mt-6 w-full"
            >
              Proceed to Checkout <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <p className="mt-3 text-[10px] text-[var(--ink-secondary)]">
              Prices and taxes are recalculated on our server before reservation.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
