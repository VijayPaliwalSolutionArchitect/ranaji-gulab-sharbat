"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      setMessage(data.message ?? data.error ?? "Request submitted.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-6 py-20">
      <div className="eyebrow">Account Recovery</div>
      <h1 className="font-editorial mt-2 text-4xl text-[var(--wine)]">Reset password.</h1>
      <form onSubmit={onSubmit} className="mewar-card mt-8 space-y-4 p-7">
        {message && (
          <div className="rounded-sm border border-[var(--line)] bg-[var(--bg-cream)] p-3 text-xs">
            {message}
          </div>
        )}
        <div>
          <label className="text-[10px] font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
            Email Address
          </label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field-input mt-1" />
        </div>
        <button type="submit" disabled={loading} className="btn-wine w-full">
          {loading ? "Sending…" : "Send Reset Link"}
        </button>
        <p className="text-center text-xs">
          <Link href="/login" className="underline text-[var(--ink-secondary)]">Back to sign in</Link>
        </p>
      </form>
    </div>
  );
}
