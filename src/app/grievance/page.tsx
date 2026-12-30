import React from "react";
import Link from "next/link";
import { ShieldAlert, Clock } from "lucide-react";
import { PageHero } from "@/components/PageHero";

export const metadata = { title: "Grievance Officer" };

export default function GrievancePage() {
  return (
    <>
      <PageHero
        tier="internal"
        eyebrow="LGL-04 · Consumer Protection (E-Commerce) Rules"
        title="Grievance Redressal Officer"
        subtitle="Statutory escalation path with 48-hour acknowledgement and 1-month resolution SLA."
      />

      <section className="sym-container-internal space-y-6 text-sm">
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
