import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

async function main() {
  console.log("Seeding RANAJI database...");

  // 1. Seed Users (passwords read from .env or generated ephemerally; never hardcoded)
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || crypto.randomBytes(16).toString("base64url");
  const guestPassword = process.env.SEED_GUEST_PASSWORD || crypto.randomBytes(16).toString("base64url");
  const admin = await prisma.user.upsert({
    where: { emailNormalized: "admin@ranaji.example" },
    update: {},
    create: {
      emailNormalized: "admin@ranaji.example",
      name: "Vijay Paliwal (Owner)",
      phone: "+919000000001",
      passwordHash: hashPassword(adminPassword),
      role: "ADMIN",
      status: "ACTIVE",
      preferredLocale: "en",
      emailVerifiedAt: new Date(),
    },
  });

  const customer = await prisma.user.upsert({
    where: { emailNormalized: "guest@ranaji.example" },
    update: {},
    create: {
      emailNormalized: "guest@ranaji.example",
      name: "Aarav Mehta",
      phone: "+919829000000",
      passwordHash: hashPassword(guestPassword),
      role: "CUSTOMER",
      status: "ACTIVE",
      preferredLocale: "en",
      emailVerifiedAt: new Date(),
    },
  });

  const existingAddr = await prisma.address.findFirst({ where: { userId: customer.id } });
  if (!existingAddr) {
    await prisma.address.create({
      data: {
        userId: customer.id,
        recipientName: "Aarav Mehta",
        phone: "+919829000000",
        line1: "14 Fateh Sagar Road",
        line2: "Near Panchwati",
        city: "Udaipur",
        state: "Rajasthan",
        postalCode: "313001",
        countryCode: "IN",
        isDefault: true,
      },
    });
  }

  // 2. Seed Products & SKUs
  const gulab = await prisma.product.upsert({
    where: { slug: "chaitri-gulab" },
    update: {},
    create: {
      slug: "chaitri-gulab",
      name: "Chaitri Gulab",
      nameHi: "चैत्री गुलाब",
      subtitle: "Signature rose sharbat concentrate from Nathdwara, Mewar.",
      subtitleHi: "नाथद्वारा, मेवाड़ का विशिष्ट गुलाब शरबत कॉन्संट्रेट।",
      category: "SHARBAT",
      productType: "CONCENTRATE",
      shortDescription:
        "A sweetened rose sharbat concentrate crafted with family maker Kishorebhai Mukutwala, presented for modern Mewar hospitality.",
      description:
        "Chaitri Gulab is a distinctive rose sharbat concentrate originating in Nathdwara, Rajasthan. Designed to be poured with chilled water for a refreshing welcome drink or blended with chilled milk for a classic rose milk ritual. This pilot release respects the maker's original formulation while adding structured batch coding, transparent ingredients and controlled small-batch fulfilment (current capacity below 100 L/month).",
      originStatement: "Nathdwara · Mewar, Rajasthan (Maker partner: Kishorebhai Mukutwala)",
      brandLabel: "RANAJI (Working name · Trademark pending)",
      ingredientsText:
        "Sweetened rose sharbat concentrate containing added sugar. Complete verified ingredient percentage declaration, rose extract specification and preservatives (if any) will match the final approved physical bottle label before retail release.",
      nutritionJson: JSON.stringify({
        status: "Pending lab verification before label printing",
        containsAddedSugar: true,
        servingBasis: "Follow tested ratio on final approved bottle label",
      }),
      allergenNote:
        "Allergen declaration is pending final manufacturer specification review. Always inspect the physical bottle label before consumption.",
      storageGuidance:
        "Store in a cool, dry place away from direct sunlight. Keep cap tightly sealed after opening. Final refrigeration/after-opening window will be published once validated.",
      servingGuidance:
        "Serve chilled with water or chilled milk. Adjust gently to taste; follow the tested dilution ratio printed on the final bottle label.",
      shelfLifeNote:
        "Supplier-stated range is 6–12 months. Final printed best-before duration will only be locked after validated stability evidence.",
      complianceVerified: false,
      status: "ACTIVE",
      sortOrder: 1,
    },
  });

  const khas = await prisma.product.upsert({
    where: { slug: "khas" },
    update: {},
    create: {
      slug: "khas",
      name: "Khas",
      nameHi: "खस",
      subtitle: "Planned future collection item — design exploration only.",
      subtitleHi: "भविष्य के कलेक्शन के लिए प्रस्तावित स्वाद।",
      category: "SHARBAT",
      productType: "CONCENTRATE",
      shortDescription:
        "A planned companion sharbat variant under exploration. Not part of the first pilot release.",
      description:
        "Khas is shown for collection planning and flavour exploration only. It will not open for retail orders until formulation, supplier agreement, pricing and compliance label checks are completed.",
      originStatement: "Nathdwara · Mewar, Rajasthan",
      brandLabel: "RANAJI (Working name · Trademark pending)",
      ingredientsText: "Pending formulation lock.",
      nutritionJson: JSON.stringify({ status: "Not yet in production" }),
      allergenNote: "Pending final formulation.",
      storageGuidance: "Pending final packaging validation.",
      servingGuidance: "Pending tasting validation.",
      shelfLifeNote: "Pending stability testing.",
      complianceVerified: false,
      status: "COMING_SOON",
      sortOrder: 2,
    },
  });

  const giftSet = await prisma.product.upsert({
    where: { slug: "mewar-gift-box" },
    update: {},
    create: {
      slug: "mewar-gift-box",
      name: "Mewar Hospitality Gift Box",
      nameHi: "मेवाड़ हॉस्पिटैलिटी गिफ्ट बॉक्स",
      subtitle: "Curated gifting presentation pairing Chaitri Gulab with tasting notes.",
      subtitleHi: "चैत्री गुलाब और सर्विंग कार्ड के साथ प्रस्तुत गिफ्ट बॉक्स।",
      category: "GIFT_SET",
      productType: "GIFT_SET",
      shortDescription:
        "Limited curated gift box concept for weddings, boutique hotels and festive gifting in Udaipur and Nathdwara.",
      description:
        "Designed around a single 500 ml bottle of Chaitri Gulab inside a rigid keepsake box with a printed serving-ritual card. Available in small pilot quantities upon confirmation.",
      originStatement: "Nathdwara · Mewar, Rajasthan",
      brandLabel: "RANAJI (Working name · Trademark pending)",
      ingredientsText:
        "Contains 1× Chaitri Gulab 500 ml (contains added sugar). Final declarations match the enclosed bottle label.",
      nutritionJson: JSON.stringify({
        status: "Matches enclosed Chaitri Gulab 500 ml bottle (lab verification pending)",
        containsAddedSugar: true,
      }),
      allergenNote: "Refer to enclosed bottle label after final specification sign-off.",
      storageGuidance: "Store cool and dry, away from direct sunlight.",
      servingGuidance: "Follow serving card and physical bottle label.",
      shelfLifeNote: "Supplier range 6–12 months (pending validation).",
      complianceVerified: false,
      status: "ACTIVE",
      sortOrder: 3,
    },
  });

  // SKUs (₹999 for 500 ml = test hypothesis from PRD)
  const sku500 = await prisma.productSku.upsert({
    where: { sku: "RNJ-GUL-500" },
    update: {},
    create: {
      productId: gulab.id,
      sku: "RNJ-GUL-500",
      label: "500 ml Glass Bottle (Pilot Hypothesis)",
      volumeMl: 500,
      pricePaise: 99900, // ₹999 test hypothesis
      mrpPaise: 119900,
      gstRateBps: 1200, // CA confirmation required pre-launch
      hsnCode: "2106",
      weightGrams: 920,
      monthlyCapUnits: 120,
      maxPerOrder: 4,
      isPurchasable: true,
      status: "ACTIVE",
      sortOrder: 1,
    },
  });

  const sku100 = await prisma.productSku.upsert({
    where: { sku: "RNJ-GUL-100" },
    update: {},
    create: {
      productId: gulab.id,
      sku: "RNJ-GUL-100",
      label: "100 ml Discovery Format",
      volumeMl: 100,
      pricePaise: 24900,
      mrpPaise: 29900,
      gstRateBps: 1200,
      hsnCode: "2106",
      weightGrams: 240,
      monthlyCapUnits: 100,
      maxPerOrder: 4,
      isPurchasable: false,
      status: "COMING_SOON",
      sortOrder: 2,
    },
  });

  const skuGift = await prisma.productSku.upsert({
    where: { sku: "RNJ-GFT-500" },
    update: {},
    create: {
      productId: giftSet.id,
      sku: "RNJ-GFT-500",
      label: "Keepsake Box · 1× 500 ml",
      volumeMl: 500,
      pricePaise: 129900,
      mrpPaise: 149900,
      gstRateBps: 1200,
      hsnCode: "2106",
      weightGrams: 1250,
      monthlyCapUnits: 40,
      maxPerOrder: 2,
      isPurchasable: true,
      status: "ACTIVE",
      sortOrder: 1,
    },
  });

  await prisma.productSku.upsert({
    where: { sku: "RNJ-KHS-500" },
    update: {},
    create: {
      productId: khas.id,
      sku: "RNJ-KHS-500",
      label: "500 ml (Coming Soon)",
      volumeMl: 500,
      pricePaise: 99900,
      mrpPaise: 119900,
      gstRateBps: 1200,
      hsnCode: "2106",
      weightGrams: 920,
      monthlyCapUnits: 0,
      maxPerOrder: 2,
      isPurchasable: false,
      status: "COMING_SOON",
      sortOrder: 1,
    },
  });

  // Inventory levels (aligned with <100 L/month pilot constraint!)
  await prisma.inventoryLevel.upsert({
    where: { skuId: sku500.id },
    update: {},
    create: { skuId: sku500.id, available: 48, reserved: 0, damaged: 0, lowStockThreshold: 12 },
  });
  await prisma.inventoryLevel.upsert({
    where: { skuId: sku100.id },
    update: {},
    create: { skuId: sku100.id, available: 0, reserved: 0, damaged: 0, lowStockThreshold: 10 },
  });
  await prisma.inventoryLevel.upsert({
    where: { skuId: skuGift.id },
    update: {},
    create: { skuId: skuGift.id, available: 18, reserved: 0, damaged: 0, lowStockThreshold: 5 },
  });

  // 3. Seed Batches & Opaque QR Trace Tokens
  const batchDemo = await prisma.batch.upsert({
    where: { batchCode: "DEMO-GULAB-001" },
    update: {},
    create: {
      batchCode: "DEMO-GULAB-001",
      productId: gulab.id,
      skuId: sku500.id,
      manufacturerName: "Kishorebhai Mukutwala (Origin Maker Partner)",
      manufacturerLicenceNote: "FSSAI manufacturer / relabeller licence numbers pending final agreement & label verification.",
      originLocation: "Nathdwara, Rajsamand District, Rajasthan",
      manufacturedAt: new Date("2026-12-01T00:00:00Z"),
      packedAt: new Date("2026-12-03T00:00:00Z"),
      bestBeforeAt: new Date("2027-06-01T00:00:00Z"),
      shelfLifeVerified: false,
      batchVolumeMl: 25000,
      unitsProduced: 50,
      publicQaStatus: "RELEASED_DEMO",
      qaSummary:
        "Illustrative pilot batch record for platform review. Actual lab testing, shelf-life stability evidence and tamper-seal sign-off will replace this record before commercial dispatch.",
      status: "RELEASED",
    },
  });

  const batchRecalled = await prisma.batch.upsert({
    where: { batchCode: "DEMO-RECALL-999" },
    update: {},
    create: {
      batchCode: "DEMO-RECALL-999",
      productId: gulab.id,
      skuId: sku500.id,
      manufacturerName: "Kishorebhai Mukutwala (Origin Maker Partner)",
      manufacturerLicenceNote: "Demo quarantine example for QA testing.",
      originLocation: "Nathdwara, Rajsamand District, Rajasthan",
      manufacturedAt: new Date("2026-10-15T00:00:00Z"),
      packedAt: new Date("2026-10-16T00:00:00Z"),
      bestBeforeAt: new Date("2027-04-15T00:00:00Z"),
      shelfLifeVerified: false,
      batchVolumeMl: 5000,
      unitsProduced: 10,
      publicQaStatus: "QUARANTINED",
      qaSummary: "Illustrative recalled/quarantined batch state so stakeholders can verify warning UX.",
      status: "RECALLED",
    },
  });

  // Fixed predictable demo opaque token for documentation & QR preview
  const demoTokenRaw = "RNJ-QR-DEMO-GULAB-001";
  await prisma.traceToken.upsert({
    where: { tokenHash: sha256Hex(demoTokenRaw) },
    update: {},
    create: {
      tokenHash: sha256Hex(demoTokenRaw),
      publicHint: "RNJ-001",
      batchId: batchDemo.id,
      skuId: sku500.id,
      status: "ACTIVE",
    },
  });

  await prisma.traceToken.upsert({
    where: { tokenHash: sha256Hex("RNJ-QR-DEMO-RECALL-999") },
    update: {},
    create: {
      tokenHash: sha256Hex("RNJ-QR-DEMO-RECALL-999"),
      publicHint: "RNJ-999",
      batchId: batchRecalled.id,
      skuId: sku500.id,
      status: "RECALLED",
    },
  });

  // 4. Seed Knowledge Base Documents for Grounded Product Assistant
  const kbDocs = [
    {
      slug: "serving-water-milk",
      title: "Serving with chilled water or milk",
      category: "SERVING",
      sourcePath: "/recipes",
      content:
        "Chaitri Gulab concentrate can be enjoyed two classic ways: pour into chilled water for a refreshing rose sharbat, or stir into chilled milk for a rich rose milk. Adjust gently to your taste, and follow the final tested dilution ratio printed on the approved bottle label.",
    },
    {
      slug: "ingredients-added-sugar",
      title: "Ingredients and added sugar",
      category: "INGREDIENTS",
      sourcePath: "/product/chaitri-gulab",
      content:
        "The current Chaitri Gulab formulation contains added sugar. It is a sweetened rose sharbat concentrate with no health or therapeutic claims. The complete verified ingredient statement and nutrition table will appear on the approved physical bottle label before launch.",
    },
    {
      slug: "shelf-life-storage",
      title: "Shelf life and storage guidance",
      category: "SHELF_LIFE",
      sourcePath: "/food-information",
      content:
        "Supplier information currently indicates a 6–12 month shelf-life range. The final declared best-before date will only be locked after validated stability evidence. Store unopened bottles in a cool, dry place away from direct sunlight and keep the cap tightly sealed.",
    },
    {
      slug: "pricing-and-capacity",
      title: "Indicative pricing and small-batch capacity",
      category: "SHIPPING",
      sourcePath: "/shop",
      content:
        "The indicative pilot price of ₹999 per 500 ml bottle is a test hypothesis and not yet approved retail pricing. Current manufacturer capacity is below 100 litres per month, so online orders enforce stock caps and per-order quantity limits.",
    },
    {
      slug: "maker-and-origin",
      title: "Origin and family maker story",
      category: "STORY",
      sourcePath: "/our-story",
      content:
        "Chaitri Gulab originates in Nathdwara, Mewar (Rajasthan), crafted with family manufacturer Kishorebhai Mukutwala. RANAJI is a provisional working brand concept (trademark pending) designed to present this authentic regional product with transparent batch tracking and hospitality care.",
    },
    {
      slug: "traceability-qr-info",
      title: "Bottle traceability & QR verification",
      category: "STORY",
      sourcePath: "/trace",
      content:
        "Every bottle batch carries a first-party opaque QR token pointing to our Trace Bottle page, plus a manual batch code fallback (try DEMO-GULAB-001). Traceability returns approved public batch facts only and is informational — always check the physical tamper-evident seal.",
    },
    {
      slug: "hospitality-tasting-kits",
      title: "Hospitality tasting kits & B2B enquiries",
      category: "HOSPITALITY",
      sourcePath: "/hospitality",
      content:
        "Boutique hotels, heritage stays, restaurants and cafes in Nathdwara, Udaipur and beyond can request a tasting kit through our Hospitality page. Because pilot monthly capacity is below 100 litres, commercial allocations and sample dates are confirmed individually.",
    },
    {
      slug: "khas-availability",
      title: "Khas variant availability",
      category: "INGREDIENTS",
      sourcePath: "/shop",
      content:
        "Khas is currently listed for future collection planning only and is marked Coming Soon. It is not part of the first pilot release.",
    },
    {
      slug: "shipping-and-returns",
      title: "Pilot shipping and returns policy",
      category: "RETURNS",
      sourcePath: "/returns-refunds",
      content:
        "For this pilot concept, shipping is complimentary on orders above ₹1,500 and ₹99 below that threshold. Dispatch windows depend on confirmed small-batch stock. Food and beverage items are returnable only for transit damage, leaking seals, or verified batch advisories — contact care@ranaji.example within 48 hours of delivery.",
    },
  ];

  for (const doc of kbDocs) {
    await prisma.knowledgeDocument.upsert({
      where: { slug: doc.slug },
      update: {},
      create: {
        ...doc,
        locale: "en",
        version: 1,
        status: "APPROVED",
        reviewedBy: "Seed v0.9 PRD",
        reviewedAt: new Date(),
      },
    });
  }

  // 5. Seed Recipes
  const recipes = [
    {
      slug: "classic-mewar-rose-water",
      title: "Chilled Rose Water Sharbat",
      titleHi: "ठंडा गुलाब जल शरबत",
      summary: "A crisp, floral pour over ice for warm Nathdwara afternoons and guest welcomes.",
      serveType: "WATER",
      prepTimeMinutes: 2,
      servingsNote: "1 tall glass (adjust concentrate to taste)",
      ingredientsJson: JSON.stringify([
        "Chaitri Gulab concentrate (follow approved label ratio once locked)",
        "Chilled filtered water",
        "Ice cubes",
        "Optional: soaked sabja (sweet basil) seeds",
      ]),
      stepsJson: JSON.stringify([
        "Pour chilled Chaitri Gulab concentrate into a tall glass.",
        "Top gently with chilled filtered water and stir slowly.",
        "Add ice cubes and serve immediately while cold.",
      ]),
      disclaimer: "Exact dilution ratio and serving yield will be updated after formal tasting validation.",
      sortOrder: 1,
    },
    {
      slug: "royal-chilled-rose-milk",
      title: "Classic Chilled Rose Milk",
      titleHi: "ठंडा गुलाब दूध",
      summary: "Silky, aromatic rose milk — the beloved household ritual reimagined for modern tables.",
      serveType: "MILK",
      prepTimeMinutes: 3,
      servingsNote: "1 chilled glass",
      ingredientsJson: JSON.stringify([
        "Chaitri Gulab concentrate (adjust to sweetness preference)",
        "Chilled full-cream or toned milk (or preferred plant milk)",
        "Optional: crushed pistachio garnish",
      ]),
      stepsJson: JSON.stringify([
        "Start with cold milk in a chilled glass or brass tumbler.",
        "Stir in Chaitri Gulab concentrate until evenly rose-tinted.",
        "Garnish lightly if desired and serve chilled.",
      ]),
      disclaimer: "Current formulation contains added sugar. No extra sweetener is normally required.",
      sortOrder: 2,
    },
    {
      slug: "evening-rose-spritz",
      title: "Mewar Rose Sparkling Spritz",
      titleHi: "मेवाड़ रोज़ स्पार्कलिंग स्प्रिट्ज़",
      summary: "Zero-proof hospitality welcome serve pairing Chaitri Gulab with soda and citrus peel.",
      serveType: "MOCKTAIL",
      prepTimeMinutes: 4,
      servingsNote: "1 coupe or highball",
      ingredientsJson: JSON.stringify([
        "Chaitri Gulab concentrate",
        "Chilled club soda or sparkling water",
        "A light twist of lemon peel (avoid over-squeezing)",
        "Clear ice",
      ]),
      stepsJson: JSON.stringify([
        "Fill a chilled highball glass with clear ice.",
        "Pour Chaitri Gulab over the ice to coat the glass.",
        "Top slowly with chilled sparkling water and express a citrus peel over the rim.",
      ]),
      disclaimer: "Suggested hospitality serve — validate ratios with your bar team during tasting.",
      sortOrder: 3,
    },
  ];

  for (const r of recipes) {
    await prisma.recipe.upsert({
      where: { slug: r.slug },
      update: {},
      create: r,
    });
  }

  // 6. Seed Journal Posts
  const posts = [
    {
      slug: "why-we-started-with-small-batches",
      title: "Why we are keeping our first pilot under 100 litres a month",
      titleHi: "हमारा पहला पायलट प्रति माह 100 लीटर से कम क्यों है",
      excerpt: "Preserving taste consistency, batch documentation and honest hospitality before scaling up.",
      category: "Origin & Craft",
      readMinutes: 4,
      body: "Launching a regional beverage brand responsibly means starting with constraints rather than hype. Our family manufacturing partner Kishorebhai Mukutwala currently operates below 100 litres per month.\n\nInstead of masking that limit, we built RANAJI's digital platform around it: live stock caps, per-order limits, batch-level QR traceability, and hospitality tasting pipelines tailored for Nathdwara and Udaipur.\n\nAs private-label agreements, validated shelf-life testing and retail packaging are completed, capacity will grow deliberately — only when repeat paid demand supports it.",
    },
    {
      slug: "reading-a-bottle-trace-code",
      title: "What our bottle QR trace code shows — and what it doesn't",
      titleHi: "हमारा बोतल क्यूआर ट्रेस कोड क्या दिखाता है",
      excerpt: "Honest traceability with opaque first-party tokens, separated from retail POS barcodes.",
      category: "Transparency",
      readMinutes: 3,
      body: "Each RANAJI batch can be assigned opaque, randomly generated QR tokens stored hashed in our database. Scanning opens our public Trace Bottle page showing only approved public information: product name, origin location, manufacturer partner, batch code, recorded manufacture/pack dates and QA release status.\n\nWe do not encode personal data or mutable batch facts directly inside the QR string, and retail GTIN/EAN-13 barcodes will be added separately only after formal GS1 allocation.\n\nQR lookup is a helpful transparency tool — always pair it with inspecting the physical tamper-evident seal.",
    },
  ];

  for (const p of posts) {
    await prisma.journalPost.upsert({
      where: { slug: p.slug },
      update: {},
      create: p,
    });
  }

  // 7. Seed Sample Hospitality Enquiry & Demo Testimonial (clearly labeled illustrative)
  await prisma.hospitalityEnquiry.upsert({
    where: { referenceCode: "HSP-202612-1001" },
    update: {},
    create: {
      referenceCode: "HSP-202612-1001",
      propertyName: "Sample Heritage Haveli (Demo Record)",
      contactName: "Hospitality Buyer Demo",
      email: "buyer@haveli.example",
      phone: "+919800000000",
      city: "Udaipur",
      propertyType: "HOTEL",
      estimatedMonthlyLitres: "10–25 L/month",
      packInterest: "100 ml tasting kit + 500 ml bottle",
      message: "Illustrative enquiry to preview the Admin Hospitality CRM pipeline.",
      status: "TASTING",
      consentGiven: true,
    },
  });

  const testCount = await prisma.testimonial.count();
  if (testCount === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          authorDisplay: "Pilot Tasting Note — placeholder",
          location: "Nathdwara, Rajasthan",
          roleLabel: "Awaiting verified customer reviews",
          quote:
            "Real customer and hotel tasting quotes will be published here only with explicit permission after pilot fulfilment. We never fabricate reviews or ratings.",
          rating: 5,
          verifiedPurchase: false,
          status: "APPROVED",
        },
      ],
    });
  }

  // 8. Seed Dynamic Coupons (DB-backed promotions engine)
  await prisma.coupon.upsert({
    where: { code: "MEWAR10" },
    update: {},
    create: {
      code: "MEWAR10",
      description: "Pilot review offer: 10% off orders ₹999+ (max ₹300).",
      discountType: "PERCENT",
      value: 10,
      minOrderPaise: 99900,
      maxDiscountPaise: 30000,
      usageLimit: 500,
      isActive: true,
    },
  });

  await prisma.coupon.upsert({
    where: { code: "FESTIVE150" },
    update: {},
    create: {
      code: "FESTIVE150",
      description: "Flat ₹150 off gifting & multi-bottle orders ₹1,500+.",
      discountType: "FLAT",
      value: 15000,
      minOrderPaise: 150000,
      usageLimit: 200,
      isActive: true,
    },
  });

  // 9. Seed sample audit record
  const auditCount = await prisma.auditLog.count();
  if (auditCount === 0) {
    await prisma.auditLog.create({
      data: {
        actorUserId: admin.id,
        actorEmail: admin.emailNormalized,
        action: "SEED_INITIALIZED",
        entityType: "System",
        detailsJson: JSON.stringify({ version: "1.0", note: "Initial pilot catalog, coupons and KB seeded" }),
      },
    });
  }

  console.log("Seed complete!");
  console.log("  Admin login:    admin@ranaji.example / RanajiAdmin#2026");
  console.log("  Customer login: guest@ranaji.example / RanajiGuest#2026");
  console.log("  Demo Trace:     DEMO-GULAB-001 (or QR token RNJ-QR-DEMO-GULAB-001)");
  console.log("  Demo Recall:    DEMO-RECALL-999");
  console.log("  Active Coupons: MEWAR10 (10% off ₹999+), FESTIVE150 (₹150 off ₹1,500+)");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
