import React from "react";
import { LegalPageLayout } from "@/components/LegalPageLayout";

export const metadata = { title: "Subprocessor & Vendor Register" };

export default function VendorsPage() {
  return (
    <LegalPageLayout
      eyebrow="Transparency · CMP-05"
      title="Subprocessor & Vendor Register"
      summary="Infrastructure and integration providers planned or active for RANAJI International."
      sections={[
        { heading: "Hosting & Edge CDN", body: "Vercel / equivalent cloud container hosting with EU regional residency option before P2 EU activation." },
        { heading: "Database", body: "Local SQLite (development only). Managed PostgreSQL with daily encrypted backups & PITR in production." },
        { heading: "Payments", body: "Razorpay (India P0), Stripe & PayPal (International P1–P3) — zero card numbers touch RANAJI servers." },
        { heading: "Logistics & Customs", body: "Shiprocket (India domestic), Aramex / DHL Express / FedEx Cross Border & forward 3PL hubs (Dubai, Amsterdam, Newark)." },
        { heading: "Communications & AI", body: "Transactional email provider (SPF/DKIM/DMARC), opt-in WhatsApp Business, and optional server-side OpenAI API grounded strictly in approved KB docs." },
      ]}
    />
  );
}
