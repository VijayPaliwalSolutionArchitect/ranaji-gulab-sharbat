import React from "react";
import { LegalPageLayout } from "@/components/LegalPageLayout";

export const metadata = { title: "Shipping Policy" };

export default function ShippingPage() {
  return (
    <LegalPageLayout
      eyebrow="Fulfilment"
      title="Shipping Policy"
      summary="Indicative pilot shipping rules — final zones and dispatch SLAs confirmed prior to launch."
      sections={[
        {
          heading: "Pilot Shipping Fees",
          body: "Orders of ₹1,500 or above qualify for complimentary pilot shipping; orders below ₹1,500 carry a flat ₹99 fee. Final amounts are always calculated server-side at checkout.",
        },
        {
          heading: "Packaging & Dispatch",
          body: "Glass bottles are cushioned for transit protection. Dispatch timelines depend on confirmed batch release and monthly capacity (<100 L/month).",
        },
      ]}
    />
  );
}
