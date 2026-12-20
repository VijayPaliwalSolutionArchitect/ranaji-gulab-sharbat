"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, Copy, Check } from "lucide-react";
import { useApp } from "@/components/AppProviders";
import { formatDate } from "@/lib/format";

interface LoyaltyPayload {
  account: {
    points: number;
    lifetimePts: number;
    tier: string;
    referralCode: string;
    txns: Array<{ id: string; deltaPoints: number; reason: string; createdAt: string }>;
  };
  tierThresholds: Array<{ tier: string; minPts: number; perk: string }>;
}

export default function LoyaltyPage() {
  const { user, authLoading } = useApp();
  const [data, setData] = useState<LoyaltyPayload | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetch("/api/account/loyalty")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: LoyaltyPayload | null) => {
        if (d) setData(d);
      });
  }, [user]);

  if (authLoading) return <div className="mx-auto max-w-4xl px-6 py-20 text-sm">Loading Mewar Circle…</div>;
  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="font-editorial text-4xl text-[var(--wine)]">Mewar Circle Loyalty</h1>
        <p className="mt-2 text-xs text-[var(--ink-secondary)]">Sign in to view points, tiers, and your referral link.</p>
        <Link href="/login" className="btn-wine mt-6">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <div className="eyebrow">MKT-01 &amp; MKT-02 · Loyalty &amp; Referrals</div>
      <h1 className="font-editorial mt-2 text-5xl text-[var(--wine)]">Mewar Circle</h1>

      {data && (
        <div className="mt-8 space-y-8">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="mewar-card p-6">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--gold)]">Current Balance</div>
              <div className="font-editorial mt-2 text-5xl text-[var(--wine)]">{data.account.points} pts</div>
            </div>
            <div className="mewar-card p-6">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--gold)]">Active Tier</div>
              <div className="font-editorial mt-2 text-4xl text-[var(--wine)] flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[var(--gold)]" /> {data.account.tier.replace("_", " ")}
              </div>
            </div>
            <div className="mewar-card p-6">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--gold)]">Referral Code</div>
              <div className="mt-2 flex items-center gap-2">
                <code className="rounded bg-[var(--bg-cream)] px-3 py-1.5 font-mono text-sm font-bold text-[var(--wine)]">
                  {data.account.referralCode}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(data.account.referralCode);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  }}
                  className="btn-outline !py-1.5 !px-2.5"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
              <p className="mt-2 text-[10px] text-[var(--ink-secondary)]">Earn 150 pts after referee&apos;s first delivered order.</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {data.tierThresholds.map((t) => (
              <div key={t.tier} className={`mewar-card p-5 text-xs ${data.account.tier === t.tier ? "border-[var(--wine)]" : ""}`}>
                <div className="font-semibold uppercase tracking-wider text-[var(--gold)]">{t.tier.replace("_", " ")}</div>
                <div className="mt-1 font-editorial text-2xl text-[var(--wine)]">{t.minPts}+ pts</div>
                <p className="mt-2 text-[var(--ink-secondary)]">{t.perk}</p>
              </div>
            ))}
          </div>

          <div className="mewar-card p-6">
            <h2 className="font-editorial text-2xl text-[var(--wine)]">Points Ledger</h2>
            <table className="mt-3 w-full text-left text-xs">
              <tbody className="divide-y divide-[var(--line)]">
                {data.account.txns.map((txn) => (
                  <tr key={txn.id}>
                    <td className="py-2.5 font-semibold text-[var(--leaf)]">+{txn.deltaPoints} pts</td>
                    <td className="py-2.5">{txn.reason}</td>
                    <td className="py-2.5 text-right text-[var(--ink-secondary)]">{formatDate(txn.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
