"use client";

import React, { useEffect, useState } from "react";
import { Truck, Droplets, Bell, Star, CheckCircle2, Scale, X } from "lucide-react";
import { useApp } from "@/components/AppProviders";
import { formatINR } from "@/lib/format";

/* 1. Interactive Dilution & Serving Ratio Calculator */
export function DilutionCalculator() {
  const [mode, setMode] = useState<"water" | "milk" | "spritz">("water");
  const [glasses, setGlasses] = useState(4);

  // Illustrative planning ratio (explicitly labeled pending formal label tasting sign-off!)
  const ratioPerGlass = mode === "milk" ? { concMl: 25, baseMl: 180, label: "chilled milk" } : mode === "spritz" ? { concMl: 20, baseMl: 160, label: "sparkling water" } : { concMl: 30, baseMl: 170, label: "chilled water" };

  return (
    <div className="mewar-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="eyebrow flex items-center gap-1.5">
            <Droplets className="h-3.5 w-3.5" /> Interactive Ritual Guide
          </div>
          <h3 className="font-editorial mt-1 text-2xl text-[var(--wine)]">Serving Estimator</h3>
        </div>
        <div className="flex gap-1.5">
          {(["water", "milk", "spritz"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-sm border px-3 py-1.5 text-[10px] font-semibold tracking-wider uppercase cursor-pointer ${
                mode === m
                  ? "border-[#541c2a] bg-[#541c2a] text-white"
                  : "border-[var(--line)] hover:border-[var(--gold)]"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--ink-secondary)]">Guests / Glasses:</span>
          {[2, 4, 8, 12].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setGlasses(n)}
              className={`h-8 w-8 rounded-full border text-xs font-semibold cursor-pointer ${
                glasses === n
                  ? "border-[var(--gold)] bg-[var(--gold)] text-[#241510]"
                  : "border-[var(--line)] hover:border-[var(--gold)]"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
        <div className="flex gap-6 text-right">
          <div>
            <div className="font-editorial text-2xl text-[var(--wine)]">{ratioPerGlass.concMl * glasses} ml</div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">Chaitri Gulab</div>
          </div>
          <div>
            <div className="font-editorial text-2xl text-[var(--wine)]">{ratioPerGlass.baseMl * glasses} ml</div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">{ratioPerGlass.label}</div>
          </div>
        </div>
      </div>
      <p className="mt-3 text-[10px] text-[var(--ink-secondary)]">
        Indicative tasting estimate (~{Math.floor(500 / ratioPerGlass.concMl)} servings per 500 ml bottle). Always follow the tested dilution ratio printed on the final approved bottle label.
      </p>
    </div>
  );
}

/* 2. Pincode Serviceability Checker */
export function PincodeChecker() {
  const [pin, setPin] = useState("313001");
  const [info, setInfo] = useState<{
    serviceable: boolean;
    zone?: string;
    etaDays?: string;
    note?: string;
    error?: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  async function check(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/shipping/check?pin=${encodeURIComponent(pin)}`);
      setInfo(await res.json());
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-5 rounded-sm border border-[var(--line)] bg-[var(--bg-surface)] p-4">
      <form onSubmit={check} className="flex flex-wrap items-center gap-2">
        <Truck className="h-4 w-4 text-[var(--gold)]" />
        <input
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
          placeholder="6-digit PIN code"
          className="w-36 rounded-sm border border-[var(--line)] bg-[var(--bg-page)] px-3 py-1.5 text-xs focus:border-[var(--gold)] focus:outline-none"
        />
        <button type="submit" disabled={loading} className="btn-outline !py-1.5 !px-3 !text-[10px]">
          {loading ? "Checking…" : "Check Delivery"}
        </button>
      </form>
      {info && (
        <div className="mt-2.5 text-[11px] leading-5">
          {info.serviceable ? (
            <p className="text-[var(--ink-secondary)]">
              <strong className="text-[#2f683a]">Estimated {info.etaDays}</strong> · {info.zone}. {info.note}
            </p>
          ) : (
            <p className="text-[#9c2b3b]">{info.error}</p>
          )}
        </div>
      )}
    </div>
  );
}

/* 3. Notify-Me Waitlist Form for Coming Soon / Out of Stock */
export function WaitlistForm({ productSlug, skuCode }: { productSlug: string; skuCode?: string }) {
  const { showToast } = useApp();
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productSlug, skuCode, email, city }),
    });
    const d = (await res.json()) as { message?: string; error?: string };
    if (res.ok) {
      setDone(true);
      showToast(d.message ?? "Added to waitlist!");
    } else {
      showToast(d.error ?? "Please enter a valid email.");
    }
  }

  if (done) {
    return (
      <div className="mt-4 flex items-center gap-2 rounded-sm border border-[#5e8a64] bg-[#eef5ef] p-3 text-xs text-[#234d2a]">
        <CheckCircle2 className="h-4 w-4" /> You are on the release waitlist!
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-2 rounded-sm border border-[var(--line)] bg-[var(--bg-cream)] p-4">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[var(--gold)] uppercase">
        <Bell className="h-3.5 w-3.5" /> Notify me when batch opens
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="min-w-0 flex-1 rounded-sm border border-[var(--line)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
        />
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="City (optional)"
          className="w-28 rounded-sm border border-[var(--line)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
        />
        <button type="submit" className="btn-wine !py-2 !px-4">
          Notify Me
        </button>
      </div>
    </form>
  );
}

/* 4. Format Size Comparison Drawer Button */
export function FormatCompareButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--wine)] underline hover:text-[var(--gold)] cursor-pointer"
      >
        <Scale className="h-3.5 w-3.5" /> Compare bottle formats (100 ml vs 500 ml vs Gift Box)
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-2xl rounded-sm border border-[var(--gold)] bg-[var(--bg-surface)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-3xl text-[var(--wine)]">Format Comparison</h3>
              <button type="button" onClick={() => setOpen(false)} className="cursor-pointer p-1">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--line)] text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                  <tr>
                    <th className="py-2">Format</th>
                    <th className="py-2">Indicative Price</th>
                    <th className="py-2">Est. Water Serves*</th>
                    <th className="py-2">Best For</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  <tr>
                    <td className="py-3 font-semibold">100 ml Discovery</td>
                    <td className="py-3">₹249 (Coming soon)</td>
                    <td className="py-3">~3 glasses</td>
                    <td className="py-3">Tasting &amp; hotel sampling</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold">500 ml Flagship</td>
                    <td className="py-3">₹999 (Hypothesis)</td>
                    <td className="py-3">~16 glasses</td>
                    <td className="py-3">Home ritual &amp; small gatherings</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold">Mewar Gift Box</td>
                    <td className="py-3">₹1,299 (Pilot)</td>
                    <td className="py-3">~16 glasses</td>
                    <td className="py-3">Festive, wedding &amp; corporate gifting</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[10px] text-[var(--ink-secondary)]">
              *Based on illustrative 30 ml/glass serve pending final validated dilution ratio on physical packaging.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

/* 5. Verified Reviews & Moderation Submission */
interface ReviewItem {
  id: string;
  authorDisplay: string;
  location: string | null;
  rating: number;
  title: string;
  quote: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export function ProductReviewsSection({ productSlug }: { productSlug: string }) {
  const { showToast } = useApp();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [avgRating, setAvgRating] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    authorDisplay: "",
    location: "",
    rating: 5,
    title: "",
    quote: "",
    orderNumber: "",
  });

  useEffect(() => {
    fetch(`/api/reviews?productSlug=${encodeURIComponent(productSlug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { reviews?: ReviewItem[]; avgRating?: number | null } | null) => {
        if (d?.reviews) setReviews(d.reviews);
        if (d?.avgRating !== undefined) setAvgRating(d.avgRating);
      })
      .catch(() => null);
  }, [productSlug]);

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, productSlug }),
    });
    const d = (await res.json()) as { message?: string; error?: string };
    if (res.ok) {
      showToast(d.message ?? "Review submitted for moderation.");
      setShowForm(false);
      setForm({ authorDisplay: "", location: "", rating: 5, title: "", quote: "", orderNumber: "" });
    } else {
      showToast(d.error ?? "Please check your review.");
    }
  }

  return (
    <section className="mt-16 border-t border-[var(--line)] pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">Moderated Customer Feedback</div>
          <h2 className="font-editorial mt-1 text-3xl text-[var(--wine)]">
            Reviews {avgRating ? `· ${avgRating} / 5` : ""}
          </h2>
        </div>
        <button type="button" onClick={() => setShowForm((s) => !s)} className="btn-outline">
          Write a Review
        </button>
      </div>

      {showForm && (
        <form onSubmit={submitReview} className="mewar-card mt-6 grid gap-3 p-6 sm:grid-cols-2">
          <input required placeholder="Display name (e.g. Meera S.)" value={form.authorDisplay} onChange={(e) => setForm({ ...form, authorDisplay: e.target.value })} className="field-input !py-2 text-xs" />
          <input placeholder="City (optional)" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="field-input !py-2 text-xs" />
          <input required placeholder="Review headline" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="field-input !py-2 text-xs" />
          <div className="flex items-center gap-2">
            <select value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} className="field-input !py-2 text-xs">
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} Stars</option>
              ))}
            </select>
            <input placeholder="Order # (optional for Verified badge)" value={form.orderNumber} onChange={(e) => setForm({ ...form, orderNumber: e.target.value })} className="field-input !py-2 text-xs" />
          </div>
          <textarea required rows={3} placeholder="Share your honest tasting or gifting experience (reviewed before publishing)…" value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} className="field-input sm:col-span-2 text-xs" />
          <button type="submit" className="btn-wine sm:col-span-2">Submit for Moderation</button>
        </form>
      )}

      {reviews.length === 0 ? (
        <p className="mt-5 rounded-sm border border-dashed border-[var(--line)] p-6 text-center text-xs text-[var(--ink-secondary)]">
          No published reviews yet. We never fabricate ratings — genuine reviews appear here only after moderation and explicit permission.
        </p>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {reviews.map((r) => (
            <article key={r.id} className="mewar-card p-5 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-0.5 text-[var(--gold)]">
                  {Array.from({ length: r.rating }).map((_, idx) => (
                    <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                {r.verifiedPurchase && (
                  <span className="rounded-xs bg-[#e7f0e8] px-2 py-0.5 text-[9px] font-semibold uppercase text-[#2f5d38]">
                    Verified Purchase
                  </span>
                )}
              </div>
              <h3 className="mt-2 font-editorial text-xl text-[var(--wine)]">{r.title}</h3>
              <p className="mt-1.5 leading-6 text-[var(--ink-secondary)]">{r.quote}</p>
              <p className="mt-3 text-[10px] text-[var(--ink-secondary)]">
                — {r.authorDisplay} {r.location ? `· ${r.location}` : ""}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

/* 6. Sticky Mobile Add-to-Bag Bar */
export function StickyMobileBar({
  productSlug,
  productName,
  sku,
}: {
  productSlug: string;
  productName: string;
  sku?: {
    id: string;
    sku: string;
    label: string;
    pricePaise: number;
    maxPerOrder: number;
    available: number;
    isPurchasable: boolean;
  };
}) {
  const { addToCart } = useApp();
  if (!sku || !sku.isPurchasable || sku.available <= 0) return null;

  return (
    <div className="fixed right-0 bottom-0 left-0 z-30 flex items-center justify-between gap-3 border-t border-[var(--line)] bg-[var(--bg-surface)]/95 px-4 py-3 shadow-2xl backdrop-blur-md md:hidden">
      <div>
        <div className="text-[11px] font-semibold leading-tight">{productName}</div>
        <div className="text-xs font-bold text-[var(--wine)]">{formatINR(sku.pricePaise)}</div>
      </div>
      <button
        type="button"
        onClick={() =>
          addToCart({
            skuId: sku.id,
            sku: sku.sku,
            productSlug,
            productName,
            variantLabel: sku.label,
            unitPricePaise: sku.pricePaise,
            maxPerOrder: Math.min(sku.maxPerOrder, sku.available),
          })
        }
        className="btn-gold !py-2.5 !px-5"
      >
        Add to Bag
      </button>
    </div>
  );
}
