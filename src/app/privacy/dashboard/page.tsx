"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, Download, Trash2 } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { useApp } from "@/components/AppProviders";
import { formatDate } from "@/lib/format";

interface DsarRow {
  id: string;
  referenceCode: string;
  requestType: string;
  status: string;
  slaDueAt: string;
  createdAt: string;
}

export default function PrivacyDashboardPage() {
  const { user, showToast } = useApp();
  const [requests, setRequests] = useState<DsarRow[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetch("/api/account/dsar")
      .then((r) => (r.ok ? r.json() : { requests: [] }))
      .then((d: { requests: DsarRow[] }) => setRequests(d.requests));
  }, [user]);

  async function submitDsar(requestType: "EXPORT" | "DELETE") {
    setLoading(true);
    try {
      const res = await fetch("/api/account/dsar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestType }),
      });
      const d = (await res.json()) as {
        request?: DsarRow;
        exportBundle?: Record<string, unknown>;
        error?: string;
      };
      if (res.ok && d.request) {
        setRequests((prev) => [d.request!, ...prev]);
        showToast(`DSAR ${d.request.referenceCode} logged (30-day SLA).`);
        if (d.exportBundle) {
          const blob = new Blob([JSON.stringify(d.exportBundle, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `ranaji-my-data-${d.request.referenceCode}.json`;
          a.click();
          URL.revokeObjectURL(url);
        }
      } else {
        showToast(d.error ?? "Please sign in first.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <PageHero
        tier="internal"
        eyebrow="GDPR · India DPDP 2023 · CCPA/CPRA"
        title="Privacy & Data Rights Center"
        subtitle="Exercise your right to access, export, rectify, or delete personal data."
      />
      <div className="sym-container-internal">
      <p className="text-sm leading-7 text-[var(--ink-secondary)]">
        View our <Link href="/privacy/vendors" className="underline text-[var(--wine)]">subprocessor register</Link> or submit a request below.
      </p>

      {!user ? (
        <div className="mewar-card mt-8 p-8 text-center text-xs">
          <p>Sign in to export your account data or submit a verified DSAR request.</p>
          <Link href="/login" className="btn-wine mt-4">Sign In</Link>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="mewar-card p-6">
              <Download className="h-5 w-5 text-[var(--gold)]" />
              <h2 className="font-editorial mt-3 text-2xl text-[var(--wine)]">Export My Data (JSON)</h2>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                Downloads profile, saved addresses, orders, and consent records immediately.
              </p>
              <button type="button" disabled={loading} onClick={() => void submitDsar("EXPORT")} className="btn-wine mt-4 w-full !py-2.5">
                Request &amp; Download Export
              </button>
            </div>
            <div className="mewar-card p-6">
              <Trash2 className="h-5 w-5 text-[var(--wine)]" />
              <h2 className="font-editorial mt-3 text-2xl text-[var(--wine)]">Right to Erasure</h2>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                Submits a deletion request (two-person approved; tax-invoice ledger records retained per law).
              </p>
              <button type="button" disabled={loading} onClick={() => void submitDsar("DELETE")} className="btn-outline mt-4 w-full !py-2.5">
                Submit Deletion Request
              </button>
            </div>
          </div>

          <div className="mewar-card p-6">
            <h2 className="flex items-center gap-2 font-editorial text-2xl text-[var(--wine)]">
              <ShieldCheck className="h-5 w-5 text-[var(--leaf)]" /> Your DSAR History
            </h2>
            {requests.length === 0 ? (
              <p className="mt-3 text-xs text-[var(--ink-secondary)]">No requests submitted yet.</p>
            ) : (
              <table className="mt-3 w-full text-left text-xs">
                <tbody className="divide-y divide-[var(--line)]">
                  {requests.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2 font-mono font-semibold">{r.referenceCode}</td>
                      <td className="py-2">{r.requestType}</td>
                      <td className="py-2"><span className="rounded-xs bg-[var(--bg-cream)] px-2 py-0.5 text-[10px]">{r.status}</span></td>
                      <td className="py-2 text-right text-[var(--ink-secondary)]">SLA: {formatDate(r.slaDueAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
      </div>
    </>
  );
}
