# RANAJI Digital Brand & Commerce Platform — Complete Master System Specification (v1.0 + v2.0 + v3.0)

| Field | Value |
|---|---|
| **Document ID** | `RNJ-SPEC-v3.0-MASTER` |
| **Date** | `2026-12-20` |
| **Brand Concept** | **RANAJI** (Working name · *मेवाड़ का गुलाब शरबत* · trademark pending) |
| **Repository** | `https://github.com/VijayPaliwalSolutionArchitect/ranaji-gulab-sharbat` |
| **Scale Verified** | **106 compiled Next.js routes · 104 Prisma models · 77 API route handlers · 27/27 × 2 smoke & property tests** |
| **Visual Identity** | **Luminous Chaitri Rose Red** (`#a8244b` / `#dc4b72` / `#f5b3c4`), **Botanical Rose-Leaf Green** (`#316446` / `#58946e`), **Blush Ivory** (`#fff8f7`), **Antique Gold** (`#c49347`) |
| **Databases** | Local **SQLite** (`prisma/schema.prisma`) · Production **PostgreSQL** (`prisma/schema.postgresql.prisma`) |

---

## 1. Platform Evolution Overview

| Version | Scope | Models | Build Routes | Verification |
|---|---|---|---|---|
| **v1.0 FINAL** | India Pilot Storefront, WebGL 3D Hero, JWT + Refresh Reuse Detection, Cart/Checkout/HMAC Webhooks, QR Trace, Grounded Assistant, Admin | 32 | 64 | 15/15 × 2 |
| **v2.0 INTL** | **Chaitri Rose Red + 3D Flying Roses & Leaves**, 8 International Markets (`IN/AE/SG/GB/DE/AU/US/MX`), 6 Locales (`AR` RTL), Landed-Cost DDP/IOSS, CMP/DSAR, Gift Cards, Loyalty, Subscriptions, Wholesale B2B, Label Engine & FX Simulator | 66 | 84 | 21/21 × 2 |
| **v3.0 MASTER** | Supply-side PIM/MFG/QMS/SCM, Lot-Level Genealogy & Mock Recall Drills, Double-Entry Ledger, EventOutbox/Idempotency, OTP + RFC 6238 TOTP MFA, India Legal Metrology, Grievance Officer, Gift Studio (Zero-Price Recipient Link), Taste Finder, RMA Wizard, Counterfeit Report, Public CoA & Stability, Hinglish Search, Merchant XML/Meta Feeds, Packaging EPR, Live Assistant Eval Harness, Pour-Cost Calculator, Lite Mode & Design Tokens | **104** | **106** | **27/27 × 2** |

---

## 2. Core Modular Architecture (`src/server/modules/`)

- **`identity.ts`** — Short-lived HS256 JWT (15m) + rotating SHA-256-hashed refresh cookies (14d), family reuse detection, RBAC (`CUSTOMER`, `WHOLESALER`, `MARKETER`, `COMPLIANCE`, `OPERATOR`, `ADMIN`).
- **`mfa.ts`** — RFC 6238 6-digit TOTP secret generator & verifier + hashed recovery codes.
- **`cart.ts`** — Server-side quotes, DB-backed `Coupon` engine (`MEWAR10`, `FESTIVE150`), guest-to-user merge.
- **`orders.ts`** — Atomic stock reservation, 20-minute `expiresAt` hold, state machine, GST/gift snapshots.
- **`payments.ts`** — `mock` / `razorpay` adapter, raw-body HMAC-SHA256 verification, idempotent `WebhookInboxEvent`.
- **`ledger.ts`** — **Balanced double-entry ledger** (rejects unbalanced postings; live trial-balance invariant `debit === credit`).
- **`idempotency.ts`** — 24h `IdempotencyRecord` replay snapshot + atomic `EventOutbox` queue emitter.
- **`traceability.ts`** — Opaque hashed QR tokens, manual lookup, recall advisories, scan analytics.
- **`assistant.ts`** — Approved-KB retrieval, strict safety/medical/allergen escalation, authenticated owner-only order checks, feedback persistence, optional server-side OpenAI synthesis.
- **`markets.ts`** — Config-driven `MarketProfile`, human-set `PriceBook`, landed-cost DDP/DDU/IOSS & fail-closed import gate.
- **`compliance.ts`** — Per-market food label preview (`IN`, `GCC`, `SG`, `EU`, `AU`, `US`, `MX`), cert expiry auto-hide, **extended health + green/organic claims linter** (`cure`, `treat`, `diabetes`, `immunity`, `organic`, `eco-friendly`, `chemical-free`, `zero sugar`, etc.).

---

## 3. Luminous Rose-Red Botanical & 3D Hero System

- Palette defined in `src/app/globals.css` and exported as single-source tokens at **`/design-tokens.json`**.
- **3D Hero (`src/components/Bottle3D.tsx`):** `LatheGeometry` crystal decanter, luminous rose-red sharbat liquid core, **18 sculpted cupped 3D flying rose petals**, **3 blooming multi-layered 3D Chaitri Gulab roses**, **8 pointed emerald botanical rose leaves**, hotspots, `Front`/`Side` presets, `glbUrl` swap hook, WebGL error boundary, and `BottleFallback.tsx` SVG illustration.
- **Drifting Botanical Overlay (`RoseBotanicalDrift.tsx`):** Floating SVG rose petals & swaying corner leaf/blossom sprigs (auto-disabled on `prefers-reduced-motion`).
- **Low-Bandwidth Lite Mode (`/lite`):** Zero WebGL, instant ordering/trace/support links.

---

## 4. Complete Portal & Page Directory

### Storefront, Conversion & Discovery
`/` · `/shop` · `/product/[slug]` *(incl. Legal Metrology block, Serving Estimator, PIN Checker, Format Compare, Waitlist, Moderated Reviews, Sticky Mobile ATC)* · `/our-story` · `/making` · `/recipes` · `/recipes/[slug]` · `/journal` · `/journal/[slug]` · `/search` · `/taste-finder` · `/stockists` · `/lite`

### Gifting, Hospitality & B2B
`/gifting` · `/gifting/corporate` · `/gift-cards` · `/gift-studio` · `/gift/[token]` *(zero-price recipient flow!)* · `/hospitality` · `/wholesale` · `/wholesale/pour-cost`

### Traceability, Trust & Post-Purchase
`/trace` · `/transparency/[batchCode]` · `/transparency/[batchCode]/coa` · `/track/[code]` · `/counterfeit-report` · `/returns` · `/contact` · `/faq`

### Legal, Privacy & Compliance
`/grievance` *(48h ack / 1-month resolve SLA)* · `/accessibility` *(WCAG 2.2 AA ACR)* · `/food-information` · `/shipping` · `/returns-refunds` · `/privacy` · `/privacy/dashboard` *(DSAR export/delete)* · `/privacy/vendors` · `/terms`

### Auth, Account & Operations
`/login` · `/register` · `/forgot-password` · `/cart` · `/checkout` · `/order-confirmation` · `/account` · `/account/orders/[id]` · `/account/orders/[id]/invoice` · `/account/loyalty` · `/account/subscriptions` · `/admin` *(9 core tabs)* · `/admin/international` *(FX simulator, Label Generator, Claims Linter, Compliance Vault, Warehouses, Experiments)* · `/admin/enterprise` *(Ops Health, Trial Balance, Recall Drill, AI Eval Harness, Capacity Allocation, Supplier Lots/Runs, EPR)*

### Feeds & Machine-Readable Discovery
`/sitemap.xml` · `/robots.txt` · `/opengraph-image` · `/llms.txt` · `/llms-full.txt` · `/design-tokens.json` · `/api/feeds/google?format=xml` · `/api/feeds/meta`

---

## 5. Seeded Review Credentials & Demo Codes

| Purpose | Value |
|---|---|
| Owner Admin | `admin@ranaji.example` / `RanajiAdmin#2026` |
| Retail Customer | `guest@ranaji.example` / `RanajiGuest#2026` |
| B2B Wholesale Partner (`T2`, `AE`) | `wholesale@ranaji.example` / `RanajiB2B#2026` |
| Valid Trace / EPCIS / CoA Batch | `DEMO-GULAB-001` · `RNJ-QR-DEMO-GULAB-001` |
| Recalled Trace Demo | `DEMO-RECALL-999` |
| Gift Recipient Link Demo | `/gift/GIFT-DEMO-MEWAR-2026` |
| Global Customs Tracker Demo | `/track/TRK-RNJ-UAE-001` |
| Digital Gift Card Demo | `RNJ-GIFT-MEWAR-1000` (₹1,000 balance) |
| Live DB Coupons | `MEWAR10` (10% off ≥ ₹999) · `FESTIVE150` (₹150 off ≥ ₹1,500) |
| Mock Recall Target Lot | `LOT-ROSE-2026-11A` |

---

## 6. Database Model Summary (104 Portable Models)

Mirrored identically across `prisma/schema.prisma` (SQLite) and `prisma/schema.postgresql.prisma` (PostgreSQL):
- **Identity & Auth (7):** `User`, `Address`, `RefreshToken`, `PasswordResetToken`, `LoginEvent`, `OtpChallenge`, `MfaEnrollment`
- **Catalog, PIM & Inventory (8):** `Product`, `ProductSku`, `InventoryLevel`, `InventoryMovement`, `ProductSpec`, `SpecVersion`, `PackLevel`, `BomComponent`
- **Supply, MFG, QMS & SCM (11):** `Supplier`, `SupplierLot`, `ProductionRun`, `QcResult`, `CoaDocument`, `StabilityStudy`, `NonConformance`, `CapaAction`, `RecallDrill`, `PurchaseOrder`, `CapacityAllocation`
- **Commerce, Checkout & Finance (16):** `Cart`, `CartItem`, `CheckoutSession`, `Order`, `OrderItem`, `OrderStatusEvent`, `Payment`, `WebhookInboxEvent`, `Coupon`, `Refund`, `Dispute`, `GiftDelivery`, `ReturnAuthorization`, `ReturnLine`, `LedgerEntry`, `CreditNote`
- **International Config, Privacy & Legal (14):** `MarketProfile`, `PriceBook`, `PriceBookEntry`, `FxRate`, `TaxRule`, `DutyRate`, `ShippingZone`, `LabelProfile`, `ComplianceDocument`, `ConsentRecord`, `DsarRequest`, `RetentionPolicy`, `PolicyVersion`, `PolicyAcceptance`
- **Fulfillment & Traceability (8):** `Warehouse`, `Shipment`, `CustomsDocument`, `Batch`, `TraceToken`, `TraceScan`, `SupplyChainEvent`, `CounterfeitReport`
- **Assistant, Evals & Platform Ops (8):** `KnowledgeDocument`, `ChatSession`, `ChatMessage`, `EvalCase`, `EvalRun`, `IdempotencyRecord`, `EventOutbox`, `JobRun`
- **Growth, Subscriptions, B2B & Trust (21):** `LoyaltyAccount`, `LoyaltyTransaction`, `Referral`, `AffiliatePartner`, `GiftCard`, `GiftCardTransaction`, `NotificationPreference`, `Subscription`, `SubscriptionItem`, `WholesaleAccount`, `B2bPriceTier`, `Rfq`, `RfqLine`, `HospitalityEnquiry`, `Recipe`, `JournalPost`, `Testimonial`, `ProductReview`, `ReviewMedia`, `WaitlistEntry`, `SupportTicket`
- **Support, Search, Content, ESG & Governance (11):** `SupportMessage`, `CsatSurvey`, `SearchQueryLog`, `SearchSynonym`, `NewsletterSubscriber`, `Stockist`, `TasteProfile`, `PackagingEprRecord`, `Experiment`, `ExperimentAssignment`, `AuditLog`

*(Total verified: `7+8+11+16+14+8+8+21+11 = 104` models.)*

---

## 7. Quick Start & Verification Commands

```bash
# Local SQLite (pushes all 104 models + runs v1, v2, and v3 seeds!)
npm run db:setup

# Run local dev server
npm run dev

# Run full 27-test smoke + property suite
npm run test:smoke

# Production PostgreSQL deployment
export DATABASE_URL="postgresql://USER:PASS@HOST:5432/ranaji?schema=public&sslmode=require"
npm run db:pg:generate
npx prisma db push --schema=prisma/schema.postgresql.prisma
npx tsx prisma/seed.ts && npx tsx prisma/seed-v2.ts && npx tsx prisma/seed-v3.ts
npx prisma generate --schema=prisma/schema.postgresql.prisma && npx next build
npm start
```

---

## 8. External Pre-Launch Dependencies (Non-Code Only)
1. Trademark filing (India + Madrid Protocol) & legal entity lock
2. Executed private-label agreement + lot register + CoA template with Kishorebhai Mukutwala
3. Lab-verified nutrition, added-sugar statement, allergen review & completed `StabilityStudy`
4. FSSAI licences, CA-locked HSN/GST post-2025 reform, e-invoice/LUT applicability, Legal Metrology officer contact
5. Live payment/carrier/messaging keys (Razorpay, Stripe/PayPal, Shiprocket/DHL/Aramex, DLT SMS, WhatsApp Business, Resend/SES)
6. International filings for P1–P4 (Halal cert, EU operator address & IOSS, US FDA facility registration, GS1 GTIN allocation)
7. Real bottle photography, final Blender `.glb` swap into `Bottle3D.tsx`, production PostgreSQL PITR backups, Redis rate limiter, and rotated admin credentials

---

*See all docs in `docs/`: [PRD v0.9](./RANAJI_Digital_Platform_PRD_v0.9.md) · [Enhancements Roadmap](./UI_UX_AND_FEATURE_ENHANCEMENTS_2026-12-20.md) · [PRD v1.0 FINAL](./RANAJI_Digital_Platform_PRD_v1.0_FINAL_2026-12-20.md) · [PRD v2.0 INTL](./RANAJI_Digital_Platform_PRD_v2.0_INTL_2026-12-20.md) · [PRD v3.0 MASTER](./RANAJI_Digital_Platform_PRD_v3.0_MASTER_2026-12-20.md)*
