"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, X } from "lucide-react";

/**
 * GDPR / India DPDP / CCPA Consent Management Platform Banner (CMP-01).
 * Strict mode: no pre-ticked non-essential toggles; Reject-All parity with Accept-All.
 */
export function ConsentBanner() {
  const [open, setOpen] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [prefs, setPrefs] = useState({ functional: false, analytics: false, marketing: false });

  useEffect(() => {
    const saved = localStorage.getItem("ranaji_cmp_v2");
    if (!saved) {
      setOpen(true);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function save(next: { functional: boolean; analytics: boolean; marketing: boolean }) {
    localStorage.setItem("ranaji_cmp_v2", JSON.stringify({ ...next, savedAt: Date.now() }));
    setOpen(false);
    await fetch("/api/account/consents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    }).catch(() => null);
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Privacy & Cookie Preferences"
      className="animate-panel-enter fixed inset-x-3 bottom-3 z-50 rounded-sm border border-[var(--rose)]/50 bg-[var(--bg-surface)] p-4 shadow-2xl sm:inset-x-auto sm:bottom-4 sm:left-4 sm:max-w-lg sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--wine)] uppercase tracking-wider">
          <ShieldCheck className="h-4 w-4 text-[var(--gold)]" /> Privacy &amp; Consent (GDPR / DPDP / CCPA)
        </div>
        <button type="button" onClick={() => setOpen(false)} aria-label="Dismiss" className="cursor-pointer p-0.5 text-[var(--ink-secondary)]">
          <X className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-2 text-[11px] leading-5 text-[var(--ink-secondary)]">
        We use strictly necessary cookies for sign-in and bag state. Analytics and marketing stay off until you consent. Read our{" "}
        <Link href="/privacy/dashboard" className="underline text-[var(--wine)]">Privacy Center</Link>.
      </p>

      {showCustomize && (
        <div className="mt-3 space-y-2 border-t border-[var(--line)] pt-3 text-xs">
          <label className="flex items-center justify-between">
            <span>Strictly Necessary (Auth &amp; Bag)</span>
            <span className="text-[10px] font-semibold uppercase text-[var(--leaf)]">Always On</span>
          </label>
          {(["functional", "analytics", "marketing"] as const).map((key) => (
            <label key={key} className="flex items-center justify-between cursor-pointer">
              <span className="capitalize">{key}</span>
              <input
                type="checkbox"
                checked={prefs[key]}
                onChange={(e) => setPrefs((p) => ({ ...p, [key]: e.target.checked }))}
              />
            </label>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => void save({ functional: false, analytics: false, marketing: false })} className="btn-outline !py-2 !px-3.5 !text-[10px]">
          Reject All
        </button>
        <button type="button" onClick={() => (showCustomize ? void save(prefs) : setShowCustomize(true))} className="btn-outline !py-2 !px-3.5 !text-[10px]">
          {showCustomize ? "Save Choices" : "Customize"}
        </button>
        <button type="button" onClick={() => void save({ functional: true, analytics: true, marketing: true })} className="btn-wine !py-2 !px-4 !text-[10px]">
          Accept All
        </button>
      </div>
    </div>
  );
}
