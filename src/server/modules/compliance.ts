import { prisma } from "@/server/db";
import { safeJsonParse } from "@/lib/format";

/**
 * Claims Linter (INT-18): blocks forbidden health/medical/therapeutic claims
 * across labels, marketing copy, reviews, and KB documents.
 */
const FORBIDDEN_CLAIMS = [
  "cure",
  "cures",
  "treat",
  "treats",
  "heal",
  "heals",
  "diabetes",
  "diabetic",
  "immunity",
  "immune booster",
  "blood pressure",
  "miracle",
  "medicinal",
  "therapeutic",
  "disease",
  "weight loss",
  "anti-aging",
  "detox",
  // v3.0 extended green / natural / organic claims (require ComplianceDocument certificate!)
  "organic",
  "eco-friendly",
  "carbon neutral",
  "100% natural",
  "chemical-free",
  "zero sugar",
  "sugar free",
];

export function lintMarketingClaims(text: string): {
  passed: boolean;
  violations: string[];
} {
  const lower = text.toLowerCase();
  const violations = FORBIDDEN_CLAIMS.filter((word) =>
    new RegExp(`\\b${word.replace(/\s+/g, "\\s+")}\\b`, "i").test(lower)
  );
  return { passed: violations.length === 0, violations };
}

/**
 * Render structured print-ready label preview data from master product spec
 * + per-market LabelProfile (IN / GCC / SG / EU / AU / US / MX).
 */
export async function generateLabelPreview(labelCode: string, batchCode = "DEMO-GULAB-001") {
  const [profile, product, docs] = await Promise.all([
    prisma.labelProfile.findUnique({ where: { code: labelCode.toUpperCase() } }),
    prisma.product.findUnique({ where: { slug: "chaitri-gulab" } }),
    prisma.complianceDocument.findMany({ where: { publicBadge: true } }),
  ]);

  if (!profile) {
    throw new Error(`Label profile "${labelCode}" not found.`);
  }

  // Only show certification badges whose ComplianceDocument is ACTIVE and NOT expired!
  const now = Date.now();
  const activeBadges = docs
    .filter((d) => d.status === "ACTIVE" && (!d.expiresAt || d.expiresAt.getTime() > now))
    .map((d) => d.badgeLabel || d.docType);

  const pendingBadges = docs
    .filter((d) => d.status !== "ACTIVE" || (d.expiresAt && d.expiresAt.getTime() <= now))
    .map((d) => `${d.badgeLabel || d.docType} (HIDDEN — unverified/expired)`);

  return {
    labelCode: profile.code,
    marketName: profile.marketName,
    regulationRef: profile.regulationRef,
    languages: safeJsonParse<string[]>(profile.languagesJson, ["en"]),
    productTitle: product?.name ?? "Chaitri Gulab Rose Sharbat Concentrate",
    netQuantity: profile.code === "US" ? "500 ml / 16.9 fl oz" : "500 ml",
    nutritionFormat: profile.nutritionFormat,
    allergenRule: profile.allergenRule,
    sugarWarningLabel: profile.sugarWarningLabel,
    operatorAddressNote: profile.operatorAddressNote,
    batchCode,
    ingredientsSummary: product?.ingredientsText ?? "Sweetened rose sharbat concentrate (contains added sugar).",
    originStatement: "Product of India · Nathdwara, Mewar, Rajasthan",
    activeBadges,
    hiddenOrPendingBadges: pendingBadges,
    warningSeals:
      profile.code === "MX"
        ? ["EXCESO AZÚCARES", "EXCESO CALORÍAS"]
        : profile.code === "SG"
          ? ["Nutri-Grade D (verify ready-to-drink %)"]
          : [],
  };
}
