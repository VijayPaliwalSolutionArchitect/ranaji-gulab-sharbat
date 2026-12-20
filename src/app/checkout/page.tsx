"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Lock, CheckCircle2, XCircle } from "lucide-react";
import { useApp } from "@/components/AppProviders";
import { formatINR } from "@/lib/format";

interface QuoteSummary {
  subtotalPaise: number;
  discountPaise: number;
  taxPaise: number;
  shippingPaise: number;
  grandTotalPaise: number;
  couponApplied: string | null;
  warnings: string[];
}

interface PendingPayment {
  orderNumber: string;
  orderId: string;
  provider: string;
  providerOrderId: string;
  amountPaise: number;
}

function CheckoutInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { cart, user, clearCart, showToast } = useApp();
  const initialCoupon = params.get("coupon") ?? "";

  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [recipientName, setRecipientName] = useState(user?.name ?? "");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("Udaipur");
  const [stateName, setStateName] = useState("Rajasthan");
  const [postalCode, setPostalCode] = useState("313001");
  const [notes, setNotes] = useState("");
  const [couponCode, setCouponCode] = useState(initialCoupon);
  const [needGstInvoice, setNeedGstInvoice] = useState(false);
  const [gstBusinessName, setGstBusinessName] = useState("");
  const [gstin, setGstin] = useState("");
  const [giftMessage, setGiftMessage] = useState("");
  const [savedAddresses, setSavedAddresses] = useState<
    Array<{ id: string; recipientName: string; phone: string; line1: string; line2?: string | null; city: string; state: string; postalCode: string }>
  >([]);
  const [quote, setQuote] = useState<QuoteSummary | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingPayment, setPendingPayment] = useState<PendingPayment | null>(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (user) {
      if (!email) setEmail(user.email);
      if (!phone && user.phone) setPhone(user.phone);
      if (!recipientName) setRecipientName(user.name);
      fetch("/api/account/addresses")
        .then((r) => (r.ok ? r.json() : { addresses: [] }))
        .then((d: { addresses: typeof savedAddresses }) => setSavedAddresses(d.addresses ?? []))
        .catch(() => null);
    }
  }, [user, email, phone, recipientName]);

  useEffect(() => {
    if (cart.length === 0) return;
    fetch("/api/cart/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: cart.map((i) => ({ skuId: i.skuId, quantity: i.quantity })),
        couponCode: couponCode || null,
      }),
    })
      .then((r) => r.json())
      .then((d: { quote?: QuoteSummary }) => {
        if (d.quote) setQuote(d.quote);
      })
      .catch(() => null);
  }, [cart, couponCode]);

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          phone,
          shippingAddress: {
            recipientName,
            phone,
            line1,
            line2: line2 || undefined,
            city,
            state: stateName,
            postalCode,
          },
          items: cart.map((i) => ({ skuId: i.skuId, quantity: i.quantity })),
          couponCode: couponCode || null,
          gstBusinessName: needGstInvoice ? gstBusinessName : null,
          gstin: needGstInvoice ? gstin : null,
          giftMessage: giftMessage || null,
          notes: notes || null,
        }),
      });
      const data = (await res.json()) as {
        order?: { id: string; orderNumber: string; grandTotalPaise: number };
        payment?: { provider: string; providerOrderId: string; amountPaise: number };
        error?: string;
      };
      if (!res.ok || !data.order || !data.payment) {
        setError(data.error ?? "Could not reserve order.");
        return;
      }
      setPendingPayment({
        orderId: data.order.id,
        orderNumber: data.order.orderNumber,
        provider: data.payment.provider,
        providerOrderId: data.payment.providerOrderId,
        amountPaise: data.payment.amountPaise,
      });
      showToast(`Order ${data.order.orderNumber} reserved pending payment.`);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleMockPayment(outcome: "captured" | "failed") {
    if (!pendingPayment) return;
    setPaying(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/mock-complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerOrderId: pendingPayment.providerOrderId,
          outcome,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; orderNumber?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Payment webhook verification failed.");
        return;
      }
      if (outcome === "captured") {
        clearCart();
        router.push(
          `/order-confirmation?order=${encodeURIComponent(pendingPayment.orderNumber)}&status=paid`
        );
      } else {
        router.push(
          `/order-confirmation?order=${encodeURIComponent(pendingPayment.orderNumber)}&status=failed`
        );
      }
    } finally {
      setPaying(false);
    }
  }

  if (cart.length === 0 && !pendingPayment) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="font-editorial text-4xl text-[var(--wine)]">No items to check out</h1>
        <Link href="/shop" className="btn-wine mt-6">Browse Collection</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-16 lg:px-8">
      <div className="eyebrow">Guest or account checkout</div>
      <h1 className="font-editorial mt-2 text-5xl text-[var(--wine)]">Checkout</h1>
      <p className="mt-2 text-xs text-[var(--ink-secondary)]">
        Stock is reserved atomically on the server (20-minute hold). Browser totals are never trusted.
      </p>

      {/* 3-Step Visual Progress Indicator */}
      <div className="mt-6 flex items-center gap-3 text-[10px] font-semibold tracking-[0.16em] uppercase">
        <span className={`rounded-sm px-3 py-1.5 ${!pendingPayment ? "bg-[#541c2a] text-white" : "bg-[var(--bg-cream)] text-[var(--ink-secondary)]"}`}>
          1 · Address &amp; GST
        </span>
        <span className="h-px w-6 bg-[var(--line)]" />
        <span className={`rounded-sm px-3 py-1.5 ${pendingPayment ? "bg-[#541c2a] text-white" : "bg-[var(--bg-cream)] text-[var(--ink-secondary)]"}`}>
          2 · Verified Payment
        </span>
        <span className="h-px w-6 bg-[var(--line)]" />
        <span className="rounded-sm bg-[var(--bg-cream)] px-3 py-1.5 text-[var(--ink-secondary)]">
          3 · Confirmation
        </span>
      </div>

      {error && (
        <div className="mt-6 rounded-sm border border-[#c45b68] bg-[#fceced] p-4 text-xs text-[#7c1d2a]">
          {error}
        </div>
      )}

      {pendingPayment ? (
        <div className="mx-auto mt-10 max-w-xl rounded-sm border border-[var(--gold)] bg-[var(--bg-surface)] p-8 shadow-lg">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--gold)] uppercase">
            <Lock className="h-4 w-4" /> Step 2 · Payment Gateway ({pendingPayment.provider})
          </div>
          <h2 className="font-editorial mt-3 text-3xl text-[var(--wine)]">
            Order {pendingPayment.orderNumber} reserved
          </h2>
          <p className="mt-2 text-xs leading-6 text-[var(--ink-secondary)]">
            Amount due: <strong>{formatINR(pendingPayment.amountPaise)}</strong> · Reference:{" "}
            <code className="font-mono">{pendingPayment.providerOrderId}</code>
          </p>
          <div className="mt-5 rounded-sm border border-[var(--line)] bg-[var(--bg-cream)] p-4 text-xs text-[var(--ink-secondary)]">
            Local review mode uses a <strong>mock gateway</strong> that signs and sends a real
            HMAC-SHA256 webhook through <code>/api/payments/webhook</code> with idempotent event
            deduplication. Switch <code>PAYMENT_PROVIDER=razorpay</code> in production.
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={paying}
              onClick={() => void handleMockPayment("captured")}
              className="btn-gold w-full"
            >
              <CheckCircle2 className="h-4 w-4" /> Simulate Paid Webhook
            </button>
            <button
              type="button"
              disabled={paying}
              onClick={() => void handleMockPayment("failed")}
              className="btn-outline w-full"
            >
              <XCircle className="h-4 w-4" /> Simulate Failed Payment
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleCreateOrder} className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="mewar-card space-y-4 p-6">
              <h2 className="font-editorial text-2xl text-[var(--wine)]">Contact Details</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
                    Email *
                  </label>
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field-input mt-1" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
                    Phone *
                  </label>
                  <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98290 00000" className="field-input mt-1" />
                </div>
              </div>
              {!user && (
                <p className="text-[11px] text-[var(--ink-secondary)]">
                  Checking out as guest. <Link href="/login" className="underline text-[var(--wine)]">Sign in</Link> to save orders to your account.
                </p>
              )}
            </div>

            <div className="mewar-card space-y-4 p-6">
              <h2 className="font-editorial text-2xl text-[var(--wine)]">Shipping Address</h2>
              {savedAddresses.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold tracking-wider text-[var(--gold)] uppercase">
                    Use Saved Address
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {savedAddresses.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setRecipientName(a.recipientName);
                          setPhone(a.phone);
                          setLine1(a.line1);
                          setLine2(a.line2 ?? "");
                          setCity(a.city);
                          setStateName(a.state);
                          setPostalCode(a.postalCode);
                        }}
                        className="rounded-sm border border-[var(--line)] bg-[var(--bg-cream)] px-3 py-1.5 text-left text-[11px] hover:border-[var(--gold)] cursor-pointer"
                      >
                        <strong>{a.recipientName}</strong> · {a.city} ({a.postalCode})
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
                  Recipient Full Name *
                </label>
                <input required value={recipientName} onChange={(e) => setRecipientName(e.target.value)} className="field-input mt-1" />
              </div>
              <div>
                <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
                  Address Line 1 *
                </label>
                <input required value={line1} onChange={(e) => setLine1(e.target.value)} placeholder="House / Street / Haveli" className="field-input mt-1" />
              </div>
              <div>
                <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
                  Landmark / Line 2
                </label>
                <input value={line2} onChange={(e) => setLine2(e.target.value)} className="field-input mt-1" />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">City *</label>
                  <input required value={city} onChange={(e) => setCity(e.target.value)} className="field-input mt-1" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">State *</label>
                  <input required value={stateName} onChange={(e) => setStateName(e.target.value)} className="field-input mt-1" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">PIN Code *</label>
                  <input required value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className="field-input mt-1" />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">Coupon Code</label>
                <input value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())} placeholder="Try MEWAR10 or FESTIVE150" className="field-input mt-1" />
              </div>

              <div className="border-t border-[var(--line)] pt-4">
                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={needGstInvoice}
                    onChange={(e) => setNeedGstInvoice(e.target.checked)}
                  />
                  <span>Need a GST Tax Invoice? (optional business details)</span>
                </label>
                {needGstInvoice && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <input
                      placeholder="Registered Business Name"
                      value={gstBusinessName}
                      onChange={(e) => setGstBusinessName(e.target.value)}
                      className="field-input !py-2 text-xs"
                    />
                    <input
                      placeholder="GSTIN (e.g. 08ABCDE1234F1Z5)"
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value.toUpperCase())}
                      className="field-input !py-2 text-xs"
                    />
                  </div>
                )}
              </div>

              {cart.some((i) => i.productSlug.includes("gift")) && (
                <div>
                  <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
                    Complimentary Gift Card Message
                  </label>
                  <textarea
                    rows={2}
                    maxLength={240}
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="Write a warm note for the keepsake box…"
                    className="field-input mt-1 text-xs"
                  />
                </div>
              )}

              <div>
                <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">Delivery Note</label>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="field-input mt-1" />
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="mewar-card sticky top-28 p-6">
              <h2 className="font-editorial text-2xl text-[var(--wine)]">Order Summary</h2>
              <ul className="mt-4 space-y-3 border-b border-[var(--line)] pb-4 text-xs">
                {cart.map((i) => (
                  <li key={i.skuId} className="flex justify-between gap-2">
                    <span>{i.quantity}× {i.productName} <span className="text-[var(--ink-secondary)]">({i.variantLabel})</span></span>
                    <span className="font-medium">{formatINR(i.unitPricePaise * i.quantity)}</span>
                  </li>
                ))}
              </ul>
              {quote && (
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-secondary)]">Subtotal</dt>
                    <dd>{formatINR(quote.subtotalPaise)}</dd>
                  </div>
                  {quote.discountPaise > 0 && (
                    <div className="flex justify-between text-[#2f683a]">
                      <dt>Discount ({quote.couponApplied})</dt>
                      <dd>−{formatINR(quote.discountPaise)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between text-xs text-[var(--ink-secondary)]">
                    <dt>Included GST (est.)</dt>
                    <dd>{formatINR(quote.taxPaise)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-secondary)]">Shipping</dt>
                    <dd>{quote.shippingPaise === 0 ? "Free" : formatINR(quote.shippingPaise)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-[var(--line)] pt-3 text-base font-semibold">
                    <dt>Total Payable</dt>
                    <dd>{formatINR(quote.grandTotalPaise)}</dd>
                  </div>
                </dl>
              )}
              <button type="submit" disabled={submitting} className="btn-gold mt-6 w-full">
                {submitting ? "Reserving stock…" : "Reserve Order & Pay"}
              </button>
              <p className="mt-3 flex items-center gap-1.5 text-[10px] text-[var(--ink-secondary)]">
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--gold)]" />
                Zero card data stored. Verified webhook confirms payment.
              </p>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-6 py-20 text-sm">Loading checkout…</div>}>
      <CheckoutInner />
    </Suspense>
  );
}
