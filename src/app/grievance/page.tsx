import React from "react";
import Link from "next/link";
import { ShieldAlert, Clock } from "lucide-react";

export const metadata = { title: "Grievance Officer" };

export default function GrievancePage() {
  return (
    <>
      <div className="mewar-hero-bg py-14 text-[#fff6f8]">
        <div className="mx-auto max-w-4xl px-6">
          <div className="eyebrow text-[#f4d491]">LGL-04 · Consumer Protection (E-Commerce) Rules</div>
          <h1 className="font-editorial mt-2 text-5xl">Grievance Redressal Officer</h1>
          <p className="mt-2 text-sm text-[#fae2e8]">
            Statutory escalation path with 48-hour acknowledgement and 1-month resolution SLA.
          </p>
        </div>
      </div>

      <section className="mx-auto max-w-4xl space-y-6 px-6 py-16 text-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="mewar-card p-6">
            <ShieldAlert className="h-5 w-5 text-[var(--wine)]" />
            <h2 className="font-editorial mt-3 text-2xl text-[var(--wine)]">Designated Officer</h2>
            <p className="mt-2 text-xs leading-6 text-[var(--ink-secondary)]">
              Name: <strong>Grievance Officer (to be formally named pre-launch)</strong><br />
              Email: <strong>grievance@ranaji.example</strong><br />
              Location: Nathdwara, Rajsamand District, Rajasthan, India
            </p>
          </div>
          <div className="mewar-card p-6">
            <Clock className="h-5 w-5 text-[var(--gold)]" />
            <h2 className="font-editorial mt-3 text-2xl text-[var(--wine)]">Statutory SLAs</h2>
            <ul className="mt-2 space-y-1.5 text-xs text-[var(--ink-secondary)]">
              <li>• <strong>Acknowledgement:</strong> within 48 hours of receipt</li>
              <li>• <strong>Resolution:</strong> within 1 month from ticket date</li>
              <li>• <strong>Food Safety / Recall:</strong> immediate high-priority escalation</li>
            </ul>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/contact" className="btn-wine">Open Support Ticket</Link>
          <Link href="/returns" className="btn-outline">Start Return (RMA)</Link>
        </div>
      </section>
    </>
  );
}
