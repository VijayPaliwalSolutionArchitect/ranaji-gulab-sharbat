"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { useApp } from "@/components/AppProviders";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser, showToast } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { user?: { role: string; name: string }; error?: string };
      if (!res.ok || !data.user) {
        setError(data.error ?? "Sign in failed.");
        return;
      }
      await refreshUser();
      showToast(`Welcome back, ${data.user.name}`);
      router.push(data.user.role === "ADMIN" || data.user.role === "OPERATOR" ? "/admin" : "/account");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-6 py-20">
      <div className="eyebrow">Customer Portal</div>
      <h1 className="font-editorial mt-2 text-5xl text-[var(--wine)]">Welcome back.</h1>
      <p className="mt-2 text-xs text-[var(--ink-secondary)]">
        Short-lived JWT access token + rotating HttpOnly refresh cookie with reuse detection.
      </p>

      <form onSubmit={onSubmit} className="mewar-card mt-8 space-y-4 p-7">
        {error && (
          <div className="rounded-sm border border-[#c45b68] bg-[#fceced] p-3 text-xs text-[#7c1d2a]">
            {error}
          </div>
        )}
        <div>
          <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
            Email Address
          </label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field-input mt-1" />
        </div>
        <div>
          <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
            Password
          </label>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="field-input mt-1" />
        </div>
        <button type="submit" disabled={loading} className="btn-wine w-full">
          {loading ? "Signing in…" : "Sign In"}
        </button>

        <div className="flex justify-between pt-2 text-xs text-[var(--ink-secondary)]">
          <Link href="/register" className="underline hover:text-[var(--wine)]">Create account</Link>
          <Link href="/forgot-password" className="underline hover:text-[var(--wine)]">Forgot password?</Link>
        </div>
      </form>

      <div className="mt-6 rounded-sm border border-[var(--line)] bg-[var(--bg-cream)] p-4 text-[11px] leading-5 text-[var(--ink-secondary)]">
        <div className="flex items-center gap-1.5 font-semibold text-[var(--ink-primary)]">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--gold)]" /> Seeded Review Accounts
        </div>
        <p className="mt-1">Customer: <code>guest@ranaji.example</code> / <code>RanajiGuest#2026</code></p>
        <p>Owner Admin: <code>admin@ranaji.example</code> / <code>RanajiAdmin#2026</code></p>
      </div>
    </div>
  );
}
