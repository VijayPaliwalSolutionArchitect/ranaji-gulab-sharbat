import React from "react";
import { LegalPageLayout } from "@/components/LegalPageLayout";

export const metadata = { title: "Returns & Refunds" };

export default function ReturnsPage() {
  return (
    <LegalPageLayout
      eyebrow="After-Sales Care"
      title="Returns & Refunds"
      summary="Food-safe return and transit-damage guidance."
      sections={[
        {
          heading: "Damaged or Leaking Deliveries",
          body: "Because Chaitri Gulab is a consumable food product, opened bottles cannot be returned for change of mind. If your bottle arrives broken, leaking or with a broken tamper-evident seal, share photos with care@ranaji.example within 48 hours for a replacement or refund.",
        },
        {
          heading: "Batch Advisories",
          body: "If a batch is quarantined or recalled, affected customers are notified and offered a full refund or replacement.",
        },
      ]}
    />
  );
}
