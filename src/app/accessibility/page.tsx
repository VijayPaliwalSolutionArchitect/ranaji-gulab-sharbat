import React from "react";
import { LegalPageLayout } from "@/components/LegalPageLayout";

export const metadata = { title: "Accessibility Statement" };

export default function AccessibilityPage() {
  return (
    <LegalPageLayout
      eyebrow="DSN-08 · WCAG 2.2 AA Commitment"
      title="Accessibility Statement & ACR"
      summary="Committed to inclusive access across assistive technologies, keyboard navigation, and reduced-motion preferences."
      sections={[
        { heading: "Conformance Target", body: "RANAJI targets WCAG 2.2 Level AA across storefront, checkout, traceability, and support workflows, including visible focus indicators (2.4.11), minimum target sizes (2.5.8), and accessible authentication without cognitive puzzles (3.3.8)." },
        { heading: "3D & Motion Alternatives", body: "The 3D Chaitri Gulab bottle hero provides keyboard-accessible rotation buttons, a static SVG botanical fallback when WebGL is unavailable, and respects prefers-reduced-motion automatically. A zero-WebGL Lite Mode is available at /lite." },
        { heading: "Feedback & Assistance", body: "If you encounter any accessibility barrier, email care@ranaji.example or open a ticket via /contact." },
      ]}
    />
  );
}
