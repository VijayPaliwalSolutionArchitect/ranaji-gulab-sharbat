"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Gift, CheckCircle2 } from "lucide-react";

interface GiftInfo {
  token: string;
  senderName: string;
  recipientName: string;
  giftMessage: string;
  ribbonStyle: string;
  bottleCount: number;
  status: string;
}

export default function GiftRecipientPage() {
  const { token } = useParams<{ token: string }>();
  const [gift, setGift] = useState<GiftInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [addr, setAddr] = useState({ line1: "", city: "", state: "Rajasthan", postalCode: "", phone: "", preferredDate: "2026-12-28" });
  const [done, setDone] = useState(false);

  useEffect(() => {
    fetch(`/api/gift/${token}`)
      .then(async (r) => {
        if (!r.ok) { setError("This gift link is invalid or expired."); return; }
        const d = (await r.json()) as { gift: GiftInfo };
        setGift(d.gift);
      });
  }, [token]);

  async function accept(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/gift/${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addr),
    });
    if (res.ok) setDone(true);
  }

  if (error) return <div className="mx-auto max-w-xl px-6 py-24 text-center text-sm text-[var(--wine)]">{error}</div>;
  if (!gift) return <div className="mx-auto max-w-xl px-6 py-24 text-center text-sm">Unwrapping your gift…</div>;

  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <div className="mewar-card p-8 text-center">
        <Gift className="mx-auto h-10 w-10 text-[var(--rose)]" />
        <div className="eyebrow mt-3">A Gift From {gift.senderName}</div>
        <h1 className="font-editorial mt-2 text-4xl text-[var(--wine)]">For {gift.recipientName}</h1>
        <p className="font-editorial mt-4 rounded-sm bg-[var(--bg-cream)] p-4 text-xl italic">
          &ldquo;{gift.giftMessage}&rdquo;
        </p>
        <p className="mt-3 text-[11px] text-[var(--ink-secondary)]">
          {gift.bottleCount}× Chaitri Gulab Keepsake Box · {gift.ribbonStyle}
        </p>

        {done || gift.status === "SCHEDULED" ? (
          <div className="mt-6 rounded-sm border border-[var(--leaf)]/40 bg-[#eef6f1] p-5 text-xs text-[#234d34]">
            <CheckCircle2 className="mx-auto h-6 w-6" />
            <p className="mt-2 font-semibold">Delivery scheduled! Your gift box is queued for dispatch.</p>
          </div>
        ) : (
          <form onSubmit={accept} className="mt-6 space-y-3 text-left text-xs">
            <input required placeholder="Delivery Address *" value={addr.line1} onChange={(e) => setAddr({ ...addr, line1: e.target.value })} className="field-input !py-2" />
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="City *" value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} className="field-input !py-2" />
              <input required placeholder="PIN Code *" value={addr.postalCode} onChange={(e) => setAddr({ ...addr, postalCode: e.target.value })} className="field-input !py-2" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Phone *" value={addr.phone} onChange={(e) => setAddr({ ...addr, phone: e.target.value })} className="field-input !py-2" />
              <input type="date" required value={addr.preferredDate} onChange={(e) => setAddr({ ...addr, preferredDate: e.target.value })} className="field-input !py-2" />
            </div>
            <button type="submit" className="btn-gold w-full">Confirm Gift Delivery</button>
          </form>
        )}
      </div>
    </div>
  );
}
