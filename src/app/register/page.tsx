"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppProviders";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser, showToast } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password, marketingOptIn }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not create account.");
        return;
      }
      await refreshUser();
      showToast("Account created!");
      router.push("/account");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-6 py-20">
      <div className="eyebrow">Join RANAJI</div>
      <h1 className="font-editorial mt-2 text-5xl text-[var(--wine)]">Create account.</h1>
      <form onSubmit={onSubmit} className="mewar-card mt-8 space-y-4 p-7">
        {error && (
          <div className="rounded-sm border border-[#c45b68] bg-[#fceced] p-3 text-xs text-[#7c1d2a]">
            {error}
          </div>
        )}
        <div>
          <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">Full Name *</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="field-input mt-1" />
        </div>
        <div>
          <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">Email *</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field-input mt-1" />
        </div>
        <div>
          <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">Phone</label>
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="field-input mt-1" />
        </div>
        <div>
          <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">Password (min 8 chars) *</label>
          <input type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} className="field-input mt-1" />
        </div>
        <label className="flex items-start gap-2 text-xs text-[var(--ink-secondary)]">
          <input type="checkbox" checked={marketingOptIn} onChange={(e) => setMarketingOptIn(e.target.checked)} className="mt-1" />
          <span>Optional: email me when new small-batch releases open.</span>
        </label>
        <button type="submit" disabled={loading} className="btn-wine w-full">
          {loading ? "Creating…" : "Create Account"}
        </button>
        <p className="text-center text-xs text-[var(--ink-secondary)]">
          Already have an account? <Link href="/login" className="underline">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
