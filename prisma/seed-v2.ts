import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

async function main() {
  console.log("Seeding RANAJI v2.0 International Edition data...");

  // 1. MarketProfiles (config-driven — zero hardcoded market rules!)
  const markets = [
    { code: "IN", name: "India", flag: "🇮🇳", defaultLocale: "en", supportedLocalesJson: '["en","hi"]', direction: "ltr", currency: "INR", currencySymbol: "₹", minorUnits: 2, taxModel: "INCLUSIVE", taxLabel: "GST", unitSystem: "METRIC", dateFormat: "DD/MM/YYYY", incotermDefault: "DOMESTIC", paymentMethodsJson: '["razorpay","upi","card"]', labelProfileCode: "IN", warehouseCode: "IN-NTD", isActive: true, softLaunch: false, rolloutPhase: "P0" },
    { code: "AE", name: "United Arab Emirates", flag: "🇦🇪", defaultLocale: "en", supportedLocalesJson: '["en","ar"]', direction: "ltr", currency: "AED", currencySymbol: "AED ", minorUnits: 2, taxModel: "INCLUSIVE", taxLabel: "VAT", unitSystem: "METRIC", dateFormat: "DD/MM/YYYY", incotermDefault: "DDP", paymentMethodsJson: '["stripe","apple_pay","mada"]', labelProfileCode: "GCC", warehouseCode: "AE-DXB", isActive: true, softLaunch: true, rolloutPhase: "P1" },
    { code: "SG", name: "Singapore", flag: "🇸🇬", defaultLocale: "en", supportedLocalesJson: '["en","ms"]', direction: "ltr", currency: "SGD", currencySymbol: "S$", minorUnits: 2, taxModel: "INCLUSIVE", taxLabel: "GST", unitSystem: "METRIC", dateFormat: "DD/MM/YYYY", incotermDefault: "DDP", paymentMethodsJson: '["stripe","apple_pay","paypal"]', labelProfileCode: "SG", warehouseCode: "IN-NTD", isActive: true, softLaunch: true, rolloutPhase: "P1" },
    { code: "GB", name: "United Kingdom", flag: "🇬🇧", defaultLocale: "en", supportedLocalesJson: '["en"]', direction: "ltr", currency: "GBP", currencySymbol: "£", minorUnits: 2, taxModel: "INCLUSIVE", taxLabel: "VAT", unitSystem: "METRIC", dateFormat: "DD/MM/YYYY", incotermDefault: "DDP", paymentMethodsJson: '["stripe","apple_pay","paypal"]', labelProfileCode: "EU", warehouseCode: "NL-AMS", isActive: true, softLaunch: true, rolloutPhase: "P2" },
    { code: "DE", name: "Germany (EU)", flag: "🇩🇪", defaultLocale: "de", supportedLocalesJson: '["de","en","fr","nl"]', direction: "ltr", currency: "EUR", currencySymbol: "€", minorUnits: 2, taxModel: "INCLUSIVE", taxLabel: "VAT (IOSS)", unitSystem: "METRIC", dateFormat: "DD.MM.YYYY", incotermDefault: "DDP", paymentMethodsJson: '["stripe","ideal","sepa","paypal"]', labelProfileCode: "EU", warehouseCode: "NL-AMS", isActive: true, softLaunch: true, rolloutPhase: "P2" },
    { code: "AU", name: "Australia", flag: "🇦🇺", defaultLocale: "en", supportedLocalesJson: '["en"]', direction: "ltr", currency: "AUD", currencySymbol: "A$", minorUnits: 2, taxModel: "INCLUSIVE", taxLabel: "GST", unitSystem: "METRIC", dateFormat: "DD/MM/YYYY", incotermDefault: "DDP", paymentMethodsJson: '["stripe","apple_pay","paypal"]', labelProfileCode: "AU", warehouseCode: "IN-NTD", isActive: true, softLaunch: true, rolloutPhase: "P2" },
    { code: "US", name: "United States", flag: "🇺🇸", defaultLocale: "en", supportedLocalesJson: '["en"]', direction: "ltr", currency: "USD", currencySymbol: "$", minorUnits: 2, taxModel: "EXCLUSIVE", taxLabel: "Sales Tax", unitSystem: "DUAL_US", dateFormat: "MM/DD/YYYY", incotermDefault: "DDP", paymentMethodsJson: '["stripe","apple_pay","google_pay","paypal"]', labelProfileCode: "US", warehouseCode: "US-NJ", isActive: true, softLaunch: true, rolloutPhase: "P3" },
    { code: "MX", name: "Mexico", flag: "🇲🇽", defaultLocale: "en", supportedLocalesJson: '["en"]', direction: "ltr", currency: "MXN", currencySymbol: "MX$", minorUnits: 2, taxModel: "INCLUSIVE", taxLabel: "IVA", unitSystem: "METRIC", dateFormat: "DD/MM/YYYY", incotermDefault: "DDU", paymentMethodsJson: '["stripe","paypal"]', labelProfileCode: "MX", warehouseCode: "US-NJ", importRestricted: false, restrictionNote: "NOM-051 EXCESO AZÚCARES black warning seal mandatory before commercial dispatch.", isActive: true, softLaunch: true, rolloutPhase: "P4" },
  ];
  for (const m of markets) {
    await prisma.marketProfile.upsert({ where: { code: m.code }, update: m, create: m });
  }

  // 2. Reference FX Rates (INR base — used ONLY for reference & margin simulation!)
  const fx = [
    { quoteCurrency: "INR", rate: 1.0 },
    { quoteCurrency: "AED", rate: 0.044 },
    { quoteCurrency: "SGD", rate: 0.016 },
    { quoteCurrency: "GBP", rate: 0.0094 },
    { quoteCurrency: "EUR", rate: 0.011 },
    { quoteCurrency: "AUD", rate: 0.0185 },
    { quoteCurrency: "USD", rate: 0.0119 },
    { quoteCurrency: "MXN", rate: 0.24 },
  ];
  for (const r of fx) {
    await prisma.fxRate.upsert({ where: { quoteCurrency: r.quoteCurrency }, update: r, create: { baseCurrency: "INR", ...r } });
  }

  // 3. Human-Set Price Books per Market (NEVER auto-FX-converted!)
  const priceBooks: Array<{ code: string; marketCode: string; currency: string; desc: string; gul500: number; gft500: number }> = [
    { code: "IN-D2C", marketCode: "IN", currency: "INR", desc: "India pilot D2C (test hypothesis)", gul500: 99900, gft500: 129900 },
    { code: "AE-D2C", marketCode: "AE", currency: "AED", desc: "UAE D2C gross of 5% VAT", gul500: 7900, gft500: 10900 },
    { code: "SG-D2C", marketCode: "SG", currency: "SGD", desc: "Singapore D2C gross of 9% GST", gul500: 2900, gft500: 3900 },
    { code: "GB-D2C", marketCode: "GB", currency: "GBP", desc: "UK D2C gross of 20% VAT", gul500: 1899, gft500: 2499 },
    { code: "DE-D2C", marketCode: "DE", currency: "EUR", desc: "EU D2C gross of VAT (IOSS eligible)", gul500: 2199, gft500: 2899 },
    { code: "AU-D2C", marketCode: "AU", currency: "AUD", desc: "Australia D2C gross of 10% GST", gul500: 3400, gft500: 4500 },
    { code: "US-D2C", marketCode: "US", currency: "USD", desc: "USA D2C net of state sales tax", gul500: 2200, gft500: 2900 },
    { code: "MX-D2C", marketCode: "MX", currency: "MXN", desc: "Mexico partner D2C preview", gul500: 44900, gft500: 59900 },
  ];
  for (const pb of priceBooks) {
    const book = await prisma.priceBook.upsert({
      where: { code: pb.code },
      update: { description: pb.desc },
      create: { code: pb.code, marketCode: pb.marketCode, currency: pb.currency, channel: "D2C", description: pb.desc },
    });
    await prisma.priceBookEntry.upsert({
      where: { priceBookId_skuCode: { priceBookId: book.id, skuCode: "RNJ-GUL-500" } },
      update: { amountMinor: pb.gul500 },
      create: { priceBookId: book.id, skuCode: "RNJ-GUL-500", amountMinor: pb.gul500 },
    });
    await prisma.priceBookEntry.upsert({
      where: { priceBookId_skuCode: { priceBookId: book.id, skuCode: "RNJ-GFT-500" } },
      update: { amountMinor: pb.gft500 },
      create: { priceBookId: book.id, skuCode: "RNJ-GFT-500", amountMinor: pb.gft500 },
    });
  }

  // 4. Tax & Duty Rules + Shipping Zones
  const taxes = [
    { marketCode: "IN", taxName: "GST", rateBps: 1200, iossEligible: false, nexusNote: "CA HSN/GST confirmation required" },
    { marketCode: "AE", taxName: "VAT", rateBps: 500, iossEligible: false, nexusNote: "UAE VAT registration required pre-P1" },
    { marketCode: "SG", taxName: "GST", rateBps: 900, iossEligible: false, nexusNote: "Singapore OVR threshold monitored" },
    { marketCode: "GB", taxName: "VAT", rateBps: 2000, iossEligible: false, nexusNote: "UK VAT importer reg required pre-P2" },
    { marketCode: "DE", taxName: "VAT", rateBps: 1900, iossEligible: true, iossThresholdMinor: 15000, nexusNote: "EU IOSS ≤ €150" },
    { marketCode: "AU", taxName: "GST", rateBps: 1000, iossEligible: false, nexusNote: "Low-value goods AUD 75k threshold" },
    { marketCode: "US", taxName: "Sales Tax", rateBps: 800, iossEligible: false, nexusNote: "Stripe Tax state nexus ($100k alert)" },
    { marketCode: "MX", taxName: "IVA", rateBps: 1600, iossEligible: false, nexusNote: "Partner-led DDU preview" },
  ];
  for (const t of taxes) await prisma.taxRule.upsert({ where: { marketCode: t.marketCode }, update: t, create: t });

  const duties = [
    { marketCode: "IN", rateBps: 0, deMinimisMinor: 0, notes: "Domestic" },
    { marketCode: "AE", rateBps: 500, deMinimisMinor: 30000, notes: "GCC standard food concentrate tariff" },
    { marketCode: "SG", rateBps: 0, deMinimisMinor: 40000, notes: "Zero duty; GST applies" },
    { marketCode: "GB", rateBps: 800, deMinimisMinor: 13500, notes: "Illustrative UK tariff — lock HS pre-P2" },
    { marketCode: "DE", rateBps: 900, deMinimisMinor: 15000, notes: "EU IOSS parcels ≤ €150 duty-exempt" },
    { marketCode: "AU", rateBps: 500, deMinimisMinor: 100000, notes: "AU de minimis A$1,000" },
    { marketCode: "US", rateBps: 600, deMinimisMinor: 80000, notes: "US FDA Prior Notice required" },
    { marketCode: "MX", rateBps: 1500, deMinimisMinor: 5000, notes: "NOM-051 label enforcement" },
  ];
  for (const d of duties) {
    await prisma.dutyRate.upsert({
      where: { marketCode_hsCode: { marketCode: d.marketCode, hsCode: "2106" } },
      update: d,
      create: { hsCode: "2106", ...d },
    });
  }

  const zones = [
    { marketCode: "IN", carrierName: "Shiprocket / Local", baseFeeMinor: 9900, freeAboveMinor: 150000, etaLabel: "1–7 business days", warehouseCode: "IN-NTD", importRuleState: "ALLOWED" },
    { marketCode: "AE", carrierName: "Aramex / Dubai 3PL", baseFeeMinor: 2500, freeAboveMinor: 20000, etaLabel: "2–4 business days (hub)", warehouseCode: "AE-DXB", importRuleState: "CONDITIONAL" },
    { marketCode: "SG", carrierName: "DHL Express", baseFeeMinor: 1400, freeAboveMinor: 7500, etaLabel: "4–6 business days", warehouseCode: "IN-NTD", importRuleState: "CONDITIONAL" },
    { marketCode: "GB", carrierName: "DHL Express / EU 3PL", baseFeeMinor: 999, freeAboveMinor: 4500, etaLabel: "3–6 business days", warehouseCode: "NL-AMS", importRuleState: "CONDITIONAL" },
    { marketCode: "DE", carrierName: "DHL Paket (NL Hub)", baseFeeMinor: 799, freeAboveMinor: 5500, etaLabel: "2–5 business days", warehouseCode: "NL-AMS", importRuleState: "CONDITIONAL" },
    { marketCode: "AU", carrierName: "DHL Express", baseFeeMinor: 1800, freeAboveMinor: 9000, etaLabel: "5–8 business days", warehouseCode: "IN-NTD", importRuleState: "CONDITIONAL" },
    { marketCode: "US", carrierName: "FedEx / US 3PL", baseFeeMinor: 1200, freeAboveMinor: 6000, etaLabel: "3–6 business days", warehouseCode: "US-NJ", importRuleState: "CONDITIONAL" },
    { marketCode: "MX", carrierName: "FedEx Cross Border", baseFeeMinor: 19900, freeAboveMinor: 150000, etaLabel: "7–12 business days", warehouseCode: "US-NJ", importRuleState: "CONDITIONAL" },
  ];
  for (const z of zones) await prisma.shippingZone.upsert({ where: { marketCode: z.marketCode }, update: z, create: z });

  // 5. Warehouses
  const warehouses = [
    { code: "IN-NTD", name: "Nathdwara Origin Facility", country: "IN", city: "Nathdwara", role: "ORIGIN", capacityL: 100 },
    { code: "AE-DXB", name: "Dubai Forward 3PL (P1 Planned)", country: "AE", city: "Dubai", role: "3PL_HUB", capacityL: 60 },
    { code: "NL-AMS", name: "Amsterdam EU 3PL (P2 Planned)", country: "NL", city: "Amsterdam", role: "3PL_HUB", capacityL: 60 },
    { code: "US-NJ", name: "New Jersey US 3PL (P3 Planned)", country: "US", city: "Newark", role: "3PL_HUB", capacityL: 60 },
  ];
  for (const w of warehouses) await prisma.warehouse.upsert({ where: { code: w.code }, update: w, create: w });

  // 6. Per-Market Food Labeling Profiles (INT-10..16)
  const labels = [
    { code: "IN", marketName: "India", regulationRef: "FSSAI Labelling & Display 2020", languagesJson: '["en","hi"]', nutritionFormat: "Per 100 ml + Per Serve (veg mark, added sugar)", allergenRule: "Standard FSSAI allergen statement", sugarWarningLabel: null, certBadgesJson: '["VEG_MARK_PENDING"]', operatorAddressNote: "Nathdwara manufacturer & marketer licence nos. pending" },
    { code: "GCC", marketName: "UAE / Saudi Arabia / Qatar", regulationRef: "GSO / SFDA / ESMA", languagesJson: '["en","ar"]', nutritionFormat: "Dual EN/AR Nutrition Table per 100 ml", allergenRule: "Arabic mandatory allergen notice", sugarWarningLabel: null, certBadgesJson: '["HALAL_PENDING"]', operatorAddressNote: "Local GCC importer name & address mandatory" },
    { code: "SG", marketName: "Singapore & Malaysia", regulationRef: "SFA Nutri-Grade / JAKIM", languagesJson: '["en","ms"]', nutritionFormat: "Per 100 ml ready-to-drink equivalent", allergenRule: "SFA allergen declaration", sugarWarningLabel: "Nutri-Grade D (indicative full-sugar — verify ready-to-drink sugar %)", certBadgesJson: '["HALAL_OPTIONAL"]', operatorAddressNote: "Local SG/MY distributor address on pack" },
    { code: "EU", marketName: "EU & UK", regulationRef: "EU FIR 1169/2011 & UK FSA", languagesJson: '["en","de","fr","nl"]', nutritionFormat: "Per 100 ml EU Energy kJ/kcal table + QUID rose %", allergenRule: "14 EU allergens bolded inside ingredient list", sugarWarningLabel: null, certBadgesJson: '["VEGAN_PENDING"]', operatorAddressNote: "EU/UK FBO address + Triman recycling mark (FR)" },
    { code: "AU", marketName: "Australia & NZ", regulationRef: "FSANZ Food Standards Code", languagesJson: '["en"]', nutritionFormat: "Per 100 ml + Per Serve FSANZ NIP", allergenRule: "PEAL plain-English allergen declaration", sugarWarningLabel: null, certBadgesJson: '[]', operatorAddressNote: "AU importer address + Country of Origin" },
    { code: "US", marketName: "United States & Canada", regulationRef: "US FDA 21 CFR 101 / CFIA", languagesJson: '["en","fr"]', nutritionFormat: "FDA Nutrition Facts Panel (fl oz + ml, Added Sugars g / %DV)", allergenRule: "Contains: statement + facility advisory", sugarWarningLabel: "Includes Added Sugars line (FDA mandatory)", certBadgesJson: '["FDA_REG_PENDING"]', operatorAddressNote: "US agent & foreign food facility reg # required" },
    { code: "MX", marketName: "Mexico", regulationRef: "NOM-051-SCFI/SSA1-2010", languagesJson: '["es"]', nutritionFormat: "NOM-051 per 100 ml Spanish table", allergenRule: "Spanish allergen disclosure", sugarWarningLabel: "EXCESO AZÚCARES · EXCESO CALORÍAS (black octagon front-of-pack seals)", certBadgesJson: '[]', operatorAddressNote: "Spanish-only pack + Mexican importer tax ID" },
  ];
  for (const l of labels) await prisma.labelProfile.upsert({ where: { code: l.code }, update: l, create: l });

  // 7. Compliance Vault sample docs
  const compCount = await prisma.complianceDocument.count();
  if (compCount === 0) {
    await prisma.complianceDocument.createMany({
      data: [
        { marketCode: "IN", docType: "LICENCE", title: "FSSAI Manufacturer / Relabeller Licence", authority: "FSSAI India", status: "PENDING", publicBadge: false },
        { marketCode: "IN", docType: "LAB_REPORT", title: "NABL Nutrition & Added Sugar Verification", authority: "Accredited Lab", status: "PENDING", publicBadge: false },
        { marketCode: "AE", docType: "HALAL", title: "Halal Compliance Certificate (P1 GCC)", authority: "SFDA/JAKIM-recognized body", status: "PENDING", publicBadge: true, badgeLabel: "Halal (Pending)" },
        { marketCode: "EU", docType: "VEGAN", title: "Sugar-Refining Vegan Verification", authority: "Internal Spec Review", status: "PENDING", publicBadge: true, badgeLabel: "Plant-Based (Pending)" },
        { marketCode: "US", docType: "FDA_REG", title: "FDA Foreign Food Facility Registration", authority: "US FDA", status: "PENDING", publicBadge: false },
      ],
    });
  }

  // 8. Retention Policies (CMP-04)
  const retention = [
    { entityName: "LoginEvent", retentionDays: 730, action: "DELETE", legalBasis: "Security audit (hashed IP)" },
    { entityName: "AuditLog", retentionDays: 1095, action: "ARCHIVE", legalBasis: "Compliance & financial governance" },
    { entityName: "TraceScan", retentionDays: 1095, action: "ANONYMIZE", legalBasis: "Batch safety & counterfeit monitoring" },
    { entityName: "ChatMessage", retentionDays: 730, action: "DELETE", legalBasis: "Assistant quality review" },
    { entityName: "AbandonedCart", retentionDays: 90, action: "DELETE", legalBasis: "Data minimisation" },
  ];
  for (const r of retention) await prisma.retentionPolicy.upsert({ where: { entityName: r.entityName }, update: r, create: r });

  // 9. EPCIS-lite Supply Chain Events + Sample Cross-Border Shipment
  const evCount = await prisma.supplyChainEvent.count();
  if (evCount === 0) {
    await prisma.supplyChainEvent.createMany({
      data: [
        { batchCode: "DEMO-GULAB-001", eventType: "COMMISSION", location: "Nathdwara, Mewar, India", warehouseCode: "IN-NTD", marketCode: "IN", actor: "Kishorebhai Mukutwala", summary: "Batch prepared and logged under pilot production cap (<100 L/month)." },
        { batchCode: "DEMO-GULAB-001", eventType: "QUALITY_CHECK", location: "Nathdwara, Mewar, India", warehouseCode: "IN-NTD", marketCode: "IN", actor: "QA Lead", summary: "Visual rose-red clarity, aroma profile and added-sugar record checked (demo)." },
        { batchCode: "DEMO-GULAB-001", eventType: "PACK", location: "Nathdwara, Mewar, India", warehouseCode: "IN-NTD", marketCode: "IN", actor: "Packing Line", summary: "Filled into heavy glass bottles, sealed & issued opaque QR / GS1 Digital Link tokens." },
        { batchCode: "DEMO-GULAB-001", eventType: "EXPORT_SHIP", location: "Jaipur → Dubai Export Lane (Simulated)", warehouseCode: "AE-DXB", marketCode: "AE", actor: "Carrier Adapter", summary: "Illustrative P1 forward-stock movement showing commercial invoice & CoO readiness." },
      ],
    });
  }

  await prisma.shipment.upsert({
    where: { trackingCode: "TRK-RNJ-UAE-001" },
    update: {},
    create: {
      trackingCode: "TRK-RNJ-UAE-001",
      orderNumber: "RNJ-DEMO-INTL",
      marketCode: "AE",
      warehouseCode: "AE-DXB",
      carrier: "Aramex Express (Demo)",
      incoterm: "DDP",
      currentStatus: "Cleared",
      etaLabel: "Est. 1–2 days",
      milestonesJson: JSON.stringify([
        { status: "LabelCreated", location: "Nathdwara, IN", note: "Commercial Invoice & CoO generated (HS 2106)." },
        { status: "PickedUp", location: "Udaipur Hub, IN", note: "Glass-safe parcel collected." },
        { status: "ExportHub", location: "Mumbai Air Cargo, IN", note: "Export customs cleared." },
        { status: "Customs(Import)", location: "Dubai DXB, AE", note: "DDP duty & 5% VAT prepaid." },
        { status: "Cleared", location: "Dubai Hub, AE", note: "Released for local courier handoff." },
      ]),
    },
  });

  // 10. Wholesale B2B Tiers + Demo WHOLESALER User + RFQ
  const tiers = [
    { tierCode: "T1", label: "Boutique Hotel / Cafe", discountBps: 1500, moqUnits: 12 },
    { tierCode: "T2", label: "Regional Hospitality Group", discountBps: 2200, moqUnits: 36 },
    { tierCode: "T3", label: "National Specialty Retailer", discountBps: 3000, moqUnits: 96 },
    { tierCode: "T4", label: "International Distributor", discountBps: 3800, moqUnits: 240 },
  ];
  for (const t of tiers) await prisma.b2bPriceTier.upsert({ where: { tierCode: t.tierCode }, update: t, create: t });

  const b2bUser = await prisma.user.upsert({
    where: { emailNormalized: "wholesale@ranaji.example" },
    update: {},
    create: {
      emailNormalized: "wholesale@ranaji.example",
      name: "Meera Hospitality Procurement",
      phone: "+971500000000",
      passwordHash: hashPassword("RanajiB2B#2026"),
      role: "WHOLESALER",
      status: "ACTIVE",
      preferredLocale: "en",
      emailVerifiedAt: new Date(),
    },
  });

  await prisma.wholesaleAccount.upsert({
    where: { contactEmail: "wholesale@ranaji.example" },
    update: {},
    create: {
      userId: b2bUser.id,
      companyName: "Palm Heritage Hospitality LLC (Demo)",
      contactEmail: "wholesale@ranaji.example",
      country: "AE",
      taxId: "TRN-DEMO-100234",
      tierCode: "T2",
      netTermsDays: 30,
      creditLimitMinor: 2500000,
      currency: "AED",
      status: "APPROVED",
    },
  });

  // 11. Demo Customer Loyalty Wallet ("Mewar Circle") + Gift Card + Experiment
  const guest = await prisma.user.findUnique({ where: { emailNormalized: "guest@ranaji.example" } });
  if (guest) {
    const loy = await prisma.loyaltyAccount.upsert({
      where: { userId: guest.id },
      update: {},
      create: {
        userId: guest.id,
        points: 350,
        lifetimePts: 350,
        tier: "SILVER",
        referralCode: "MEWAR-AARAV",
      },
    });
    const txnCount = await prisma.loyaltyTransaction.count({ where: { accountId: loy.id } });
    if (txnCount === 0) {
      await prisma.loyaltyTransaction.create({
        data: { accountId: loy.id, deltaPoints: 350, reason: "Welcome bonus — Mewar Circle pilot member" },
      });
    }
  }

  await prisma.giftCard.upsert({
    where: { code: "RNJ-GIFT-MEWAR-1000" },
    update: {},
    create: {
      code: "RNJ-GIFT-MEWAR-1000",
      currency: "INR",
      initialMinor: 100000,
      balanceMinor: 100000,
      recipientEmail: "guest@ranaji.example",
      message: "A taste of Chaitri Gulab from Nathdwara!",
      status: "ACTIVE",
    },
  });

  await prisma.experiment.upsert({
    where: { key: "hero_cta_rose_fable" },
    update: {},
    create: {
      key: "hero_cta_rose_fable",
      name: "Rose-Red Hero Primary CTA Copy",
      variantsJson: '["Explore the collection","Taste Chaitri Gulab"]',
      status: "RUNNING",
      guardrail: "CWV LCP < 2.5s & Add-to-Bag CVR",
    },
  });

  console.log("v2.0 International seed complete!");
  console.log("  Markets:     IN, AE, SG, GB, DE, AU, US, MX");
  console.log("  B2B Login:   wholesale@ranaji.example / RanajiB2B#2026");
  console.log("  Gift Card:   RNJ-GIFT-MEWAR-1000 (₹1,000)");
  console.log("  Tracking:    TRK-RNJ-UAE-001");
}

main()
  .catch((e) => {
    console.error("v2.0 seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
