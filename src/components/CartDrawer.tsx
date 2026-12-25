"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useApp } from "@/components/AppProviders";
import { formatINR } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD_PAISE } from "@/lib/constants";

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateCartQty, removeFromCart } = useApp();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cartOpen, setCartOpen]);

  const subtotal = cart.reduce((sum, i) => sum + i.unitPricePaise * i.quantity, 0);
  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD_PAISE - subtotal);
  const shipProgress = Math.min(1, subtotal / Math.max(1, FREE_SHIPPING_THRESHOLD_PAISE));

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setCartOpen(false)}
          />
          <motion.aside
            initial={prefersReducedMotion ? false : { x: "100%" }}
            animate={{ x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--line)] bg-[var(--bg-page)] shadow-2xl"
          >
        <div className="flex items-center justify-between border-b border-[var(--line)] px-6 py-5">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[var(--gold)]" />
            <h2 className="font-editorial text-2xl tracking-wide text-[var(--wine)]">
              Your Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="rounded-sm p-1.5 hover:bg-[var(--bg-cream)] cursor-pointer"
            aria-label="Close bag"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {cart.length > 0 && (
          <div className="border-b border-[var(--line)] bg-[var(--bg-cream)] px-6 py-3 text-[11px] text-[var(--ink-secondary)]">
            {remainingForFreeShip === 0 ? (
              <span className="font-medium text-[#426b4a]">
                Complimentary pilot shipping unlocked.
              </span>
            ) : (
              <span>
                Add <strong>{formatINR(remainingForFreeShip)}</strong> more for complimentary pilot shipping.
              </span>
            )}
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[var(--line)]">
              <motion.div
                className="h-full origin-left bg-gradient-to-r from-[var(--wine)] to-[var(--gold)]"
                initial={false}
                animate={{ scaleX: shipProgress }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-[var(--line)]" />
              <p className="mt-4 font-editorial text-xl">Your bag is currently empty</p>
              <p className="mt-2 max-w-xs text-xs text-[var(--ink-secondary)]">
                Explore Chaitri Gulab from Nathdwara — pilot quantities are released in small batches.
              </p>
              <Link
                href="/shop"
                onClick={() => setCartOpen(false)}
                className="btn-wine mt-6"
              >
                Explore the collection
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.map((item) => (
                <li
                  key={item.skuId}
                  className="flex gap-4 border border-[var(--line)] bg-[var(--bg-surface)] p-4"
                >
                  <div className="flex h-20 w-16 shrink-0 items-center justify-center bg-gradient-to-br from-[#a8244b] to-[#7a1836] text-[9px] font-semibold tracking-widest text-[#e7cda9] uppercase">
                    RNJ
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-editorial text-lg leading-tight">{item.productName}</p>
                        <p className="text-[11px] text-[var(--ink-secondary)]">{item.variantLabel}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.skuId)}
                        className="text-[var(--ink-secondary)] hover:text-[#9c2b3b] cursor-pointer"
                        aria-label={`Remove ${item.productName}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center border border-[var(--line)]">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.skuId, item.quantity - 1)}
                          className="p-1.5 hover:bg-[var(--bg-cream)] cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.skuId, item.quantity + 1)}
                          disabled={item.quantity >= item.maxPerOrder}
                          className="p-1.5 hover:bg-[var(--bg-cream)] disabled:opacity-40 cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold">
                        {formatINR(item.unitPricePaise * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-[var(--line)] bg-[var(--bg-surface)] px-6 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--ink-secondary)]">Estimated subtotal (incl. GST)</span>
              <span className="font-semibold">{formatINR(subtotal)}</span>
            </div>
            <p className="mt-1.5 text-[10px] text-[var(--ink-secondary)]">
              Final totals, taxes and shipping are recalculated authoritatively on our server at checkout.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="btn-gold w-full"
              >
                Proceed to Checkout <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/cart"
                onClick={() => setCartOpen(false)}
                className="btn-outline w-full"
              >
                View full bag &amp; coupon
              </Link>
            </div>
          </div>
        )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
