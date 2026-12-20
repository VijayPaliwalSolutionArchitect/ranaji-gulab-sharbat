import React from "react";
import { LegalPageLayout } from "@/components/LegalPageLayout";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPageLayout
      eyebrow="Data Protection"
      title="Privacy Policy"
      summary="Data minimisation, secure session cookies and clear customer consent."
      sections={[
        {
          heading: "Information We Collect",
          body: "When you place an order, create an account, submit a hospitality enquiry or subscribe to batch alerts, we store only the information needed to fulfil your request.",
        },
        {
          heading: "Authentication & Payment Safety",
          body: "Sessions use short-lived signed JWTs and rotating opaque refresh tokens stored as SHA-256 hashes inside HttpOnly cookies. We never store payment card numbers.",
        },
        {
          heading: "Traceability & Assistant Privacy",
          body: "QR trace tokens contain zero personal information. Product assistant conversations are logged minimally for quality review and safety escalation.",
        },
      ]}
    />
  );
}
