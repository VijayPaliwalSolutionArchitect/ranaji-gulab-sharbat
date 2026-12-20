import React from "react";
import { LegalPageLayout } from "@/components/LegalPageLayout";

export const metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <LegalPageLayout
      eyebrow="Legal"
      title="Terms of Use"
      summary="Working pilot terms for the RANAJI platform concept."
      sections={[
        {
          heading: "Working Brand Concept",
          body: "RANAJI is a provisional brand name pending trademark clearance. Pilot prices (such as ₹999/500 ml) are test hypotheses and do not represent finalized retail offers until commercial launch.",
        },
        {
          heading: "Small-Batch Availability",
          body: "Monthly capacity is below 100 litres. We enforce stock caps and per-order quantity limits and reserve the right to adjust dispatch windows based on verified batch availability.",
        },
        {
          heading: "Intellectual Property",
          body: "All product photography, 3D visual previews and approved copy remain the property of the brand owner once formalized.",
        },
      ]}
    />
  );
}
