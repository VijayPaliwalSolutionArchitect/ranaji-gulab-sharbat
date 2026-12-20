import React from "react";
import { LegalPageLayout } from "@/components/LegalPageLayout";

export const metadata = { title: "Food & Label Disclosures" };

export default function FoodInformationPage() {
  return (
    <LegalPageLayout
      eyebrow="Mandatory Transparency"
      title="Food & Label Disclosures"
      summary="Known product constraints from PRD v0.9 — pending final physical packaging sign-off."
      sections={[
        {
          heading: "Formulation & Added Sugar",
          body: "The current Chaitri Gulab formulation contains added sugar. It is a sweetened rose sharbat concentrate. No health, medicinal, or therapeutic claims are made or implied.",
        },
        {
          heading: "Shelf Life & Best-Before",
          body: "Supplier-stated shelf life ranges between 6 and 12 months. The final printed best-before declaration will only be locked after validated stability evidence.",
        },
        {
          heading: "Regulatory Roles (FSSAI)",
          body: "Private-label rights are agreed in principle with family manufacturer Kishorebhai Mukutwala. Definitive supplier agreement, manufacturer/relabeller/marketer FSSAI licences and label endorsements must be executed before commercial sales.",
        },
        {
          heading: "Allergens & Nutrition",
          body: "The verified nutrition declaration and allergen review will match the physical bottle label. For allergen assurances prior to launch, please contact care@ranaji.example.",
        },
      ]}
    />
  );
}
