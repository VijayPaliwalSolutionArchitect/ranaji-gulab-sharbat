"use client";

import React, { useState } from "react";
import { Gift, Search } from "lucide-react";
import { formatINR } from "@/lib/format";

export default function GiftCardsPage() {
  const [checkCode, setCheckCode] = useState("RNJ-GIFT-MEWAR-1000");
  const [balance, setBalance] = useState<{ code: string; currency: string; balanceMinor: number; status: string; message?: string } | null>(null);
  const [amountRupees, setAmountRupees] = useState(1000);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [message, setMessage] = useState("");
  const [issuedCode, setIssuedCode] = useState<string | null>(null);

  async function checkBalance(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/gift-cards?code=${encodeURIComponent(checkCode)}`);
    if (res.ok) setBalance(await res.json());
    else setBalance(null);
  }

  async function issueCard(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/gift-cards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amountMinor: amountRupees * 100,
        currency: "INR",
        recipientEmail,
        message,
      }),
    });
    const d = (await res.json()) as { card?: { code: string } };
    if (res.ok && d.card) {
      setIssuedCode(d.card.code);
      setRecipientEmail("");
      setMessage("");
    }
  }

  return (
    <>
      <div className="mewar-hero-bg py-16 text-[#fff6f8]">
        <div className="mx-auto max-w-5xl px-6">
          <div className="eyebrow text-[#f4d491]">Diwali · Eid · Weddings · Global Gifting</div>
          <h1 className="font-editorial mt-2 text-5xl">Digital Gift Cards</h1>
          <p className="mt-2 max-w-xl text-sm text-[#fae2e8]">
            Share Chaitri Gulab across India and upcoming international markets with dual-entry balance tracking.
          </p>
        </div>
      </div>

      <section className="mx-auto grid max-w-5xl gap-8 px-6 py-16 md:grid-cols-2">
        <div className="mewar-card p-7">
          <Gift className="h-6 w-6 text-[var(--gold)]" />
          <h2 className="font-editorial mt-3 text-3xl text-[var(--wine)]">Issue Demo Gift Card</h2>
          <form onSubmit={issueCard} className="mt-4 space-y-3 text-xs">
            <select value={amountRupees} onChange={(e) => setAmountRupees(Number(e.target.value))} className="field-input !py-2">
              {[500, 1000, 2000, 5000].map((v) => (
                <option key={v} value={v}>₹{v}</option>
              ))}
            </select>
            <input type="email" required placeholder="Recipient email" value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} className="field-input !py-2" />
            <textarea rows={2} placeholder="Personal note…" value={message} onChange={(e) => setMessage(e.target.value)} className="field-input" />
            <button type="submit" className="btn-gold w-full">Issue Gift Card</button>
          </form>
          {issuedCode && (
            <p className="mt-4 rounded-sm border border-[var(--leaf)]/40 bg-[#eef6f1] p-3 font-mono text-xs text-[#234d34]">
              Issued: <strong>{issuedCode}</strong>
            </p>
          )}
        </div>

        <div className="mewar-card p-7">
          <Search className="h-6 w-6 text-[var(--gold)]" />
          <h2 className="font-editorial mt-3 text-3xl text-[var(--wine)]">Check Balance</h2>
          <form onSubmit={checkBalance} className="mt-4 flex gap-2">
            <input value={checkCode} onChange={(e) => setCheckCode(e.target.value.toUpperCase())} className="field-input !py-2 flex-1 text-xs" />
            <button type="submit" className="btn-wine !py-2">Check</button>
          </form>
          {balance && (
            <div className="mt-5 rounded-sm border border-[var(--line)] bg-[var(--bg-cream)] p-4 text-xs">
              <div className="font-mono font-semibold">{balance.code}</div>
              <div className="font-editorial mt-1 text-3xl text-[var(--wine)]">
                {balance.currency === "INR" ? formatINR(balance.balanceMinor) : `${balance.currency} ${(balance.balanceMinor / 100).toFixed(2)}`}
              </div>
              <div className="mt-1 text-[var(--ink-secondary)]">Status: {balance.status}</div>
              {balance.message && <p className="mt-2 italic">&ldquo;{balance.message}&rdquo;</p>}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
