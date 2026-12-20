# RANAJI Digital Brand & Commerce Platform — Complete Master System Specification (v1.0 + v2.0)

| Field | Value |
|---|---|
| **Document ID** | `RNJ-SPEC-v1+v2-MASTER` |
| **Date** | `2026-12-20` |
| **Brand Concept** | **RANAJI** (Working name · *मेवाड़ का गुलाब शरबत* · trademark clearance pending) |
| **Repository** | `https://github.com/VijayPaliwalSolutionArchitect/ranaji-gulab-sharbat` |
| **Build Verified** | **84+ compiled Next.js routes · 66 Prisma models · 60 API route handlers · 21/21 × 2 passing smoke tests** |
| **Visual Identity** | **Luminous Chaitri Rose Red** (`#a8244b` / `#dc4b72` / `#f5b3c4`), **Botanical Rose-Leaf Green** (`#316446` / `#58946e`), **Blush Ivory** (`#fff8f7`), **Antique Gold** (`#c49347`) |
| **Databases** | Local **SQLite** (`prisma/schema.prisma`) · Production **PostgreSQL** (`prisma/schema.postgresql.prisma`) |

---

## 1. Executive Architecture Summary

This unified specification documents **both** the complete **v1.0 India Pilot** AND the **v2.0 International Edition** built into the RANAJI repository.

- **Stack:** Next.js `15.5` App Router, React `19`, TypeScript (strict), Tailwind CSS `v4`, Framer Motion, Three.js / React Three Fiber `9` / Drei `10`, Prisma `6.19`, Zod, `jose` (HS256 JWT), `qrcode`, `jsqr`, Node `crypto.scrypt` + HMAC-SHA256.
- **Modular Monolith Boundaries (`src/server/modules/`):**
  - `identity.ts` — JWT access tokens, rotating SHA-256-hashed refresh tokens, family reuse detection, RBAC (`CUSTOMER`, `WHOLESALER`, `MARKETER`, `COMPLIANCE`, `OPERATOR`, `ADMIN`)
  - `cart.ts` — Authoritative server-side quote + dynamic DB `Coupon` engine + guest-to-user cart merge
  - `orders.ts` — Atomic inventory reservation, 20-minute `expiresAt` hold, state-machine transitions, GST/gift snapshots
  - `payments.ts` — `mock` / `razorpay` adapter (extensible to Stripe/PayPal), HMAC-SHA256 webhook verification, idempotent `WebhookInboxEvent`
  - `traceability.ts` — First-party opaque hashed QR tokens, manual lookup, recall advisories, scan analytics
  - `assistant.ts` — Approved KB retrieval, safety/allergen/medical escalation guardrails, owner-only order checks, optional server-side OpenAI synthesis
  - `markets.ts` — Config-driven `MarketProfile`, human-set `PriceBook`, landed-cost duty+VAT/sales-tax calculator (DDP/DDU/IOSS), fail-closed import restrictions
  - `compliance.ts` — Per-market food label preview (`IN`, `GCC`, `SG`, `EU`, `AU`, `US`, `MX`), certification expiry auto-hide, **forbidden health-claims linter**

---

## 2. Visual Identity & 3D Botanical Hero (Claude-Fable Mode)

- **Palette Shift:** Replaced harsh dark blood maroon with **vibrant, velvety Chaitri Rose Red** across all 29 styled files (`globals.css`, hero bands, buttons, headers, footers, OG cards, and bottle illustration).
- **3D WebGL Bottle (`src/components/Bottle3D.tsx`):**
  - Sculpted `LatheGeometry` heavy crystal decanter with **luminous translucent rose-red sharbat liquid core**.
  - **18 sculpted cupped 3D flying rose petals** spiraling and tumbling continuously around the bottle in 3D space.
  - **3 multi-layered blooming 3D Chaitri Gulab roses** with golden stamen cores and **8 pointed emerald botanical rose leaves**.
  - High-res canvas-drawn rose-botanical label texture + offline `<Lightformer>` studio reflections (zero external HDR CDN fetches).
  - Interactive pointer/touch orbit, `Front` / `Side` view presets, **4 clickable 3D Hotspots**, `glbUrl` drop-in hook for physical Blender `.glb`, WebGL error boundary, and `BottleFallback.tsx` SVG illustration.
- **Botanical Drift Overlay (`src/components/RoseBotanicalDrift.tsx`):** Floating CSS SVG rose petals & swaying corner leaf/blossom sprigs, disabled automatically under `prefers-reduced-motion`.
- **Dynamic OpenGraph Card (`/opengraph-image`):** `1200×630` PNG rendered in Chaitri Rose Red, gold, and botanical leaf accents.

---

## 3. Complete Feature Matrix (v1.0 India Pilot + v2.0 International Edition)

### 3.1 Storefront, Search & Localization (`UX-*`, `CAT-*`, `LOC-*`)
- **Public Pages:** `/`, `/shop`, `/product/[slug]`, `/our-story`, `/making`, `/recipes` + detail, `/gifting`, `/gifting/corporate`, `/gift-cards`, `/journal` + detail, `/search`, `/faq`, `/contact`, `/hospitality`, `/trace`, `/transparency/[batchCode]`, `/track/[code]`, `/food-information`, `/shipping`, `/returns-refunds`, `/privacy`, `/privacy/dashboard`, `/privacy/vendors`, `/terms`.
- **6 Locales (`src/lib/i18n.ts`):** `en`, `hi`, **`ar` (automatic `dir="rtl"` flip!)**, `de`, `fr`, `ms`, plus dual-unit formatting (`500 ml / 16.9 fl oz` for US).
- **Global Quick Search (`⌘K` / `Ctrl+K`):** Debounced command modal searching Products, Recipes, Journal, and Approved FAQs.
- **Market Switcher Modal (`MarketSwitcher.tsx`):** 8 config-driven markets (`IN`, `AE`, `SG`, `GB`, `DE`, `AU`, `US`, `MX`) showing currency, tax model (`INCLUSIVE` vs `EXCLUSIVE`), incoterm (`DDP` / `DDU` / `DOMESTIC`), and rollout phase (`P0–P4`).
- **PDP Conversion Suite:** Interactive Serving/Dilution Estimator (`water`/`milk`/`spritz`, 2–12 guests), PIN Code serviceability checker (`/api/shipping/check`), Format Comparison modal, Coming-Soon Waitlist form, Moderated Reviews section, Sticky Mobile Add-to-Bag bar.
- **Resilience:** Branded `not-found.tsx` (404), `error.tsx`, `loading.tsx`.

### 3.2 Commerce, Cross-Border Tax & Payments (`COM-*`, `INV-*`, `PAY-*`, `FUL-*`)
- **Cart & Dynamic Coupons:** Guest + authenticated cart merge, server-side quote (`/api/cart/quote`), DB-backed `Coupon` engine (`MEWAR10`, `FESTIVE150`, admin CRUD + toggle).
- **Atomic Checkout (`/checkout`):** 3-step visual progress bar, saved-address chips, optional GST Tax Invoice details (`gstBusinessName`, `gstin`), complimentary gift card message, 20-minute `expiresAt` inventory hold, HMAC-SHA256 verified idempotent webhook processing (`WebhookInboxEvent`).
- **Printable GST Tax Invoice:** `/account/orders/[id]/invoice` with HSN/GST%, batch link, and gift note.
- **Live Monthly Capacity Meter (`/api/capacity`):** Tracks cumulative litres used against `<100 L/month` pilot cap; gates retail & subscription volume.
- **Landed-Cost Engine (`/api/pricing/quote`):** Human-set `PriceBook` entries per market (never auto-FX!), `TaxRule`, `DutyRate` (HS `2106`), de minimis duty exemption, **EU IOSS ≤ €150**, US exclusive sales tax, and fail-closed import restrictions.
- **Multi-Warehouse & Tracking:** `Warehouse` records (`IN-NTD`, `AE-DXB`, `NL-AMS`, `US-NJ`) + `/track/[code]` customs milestone tracker (`TRK-RNJ-UAE-001`).

### 3.3 Security, Auth & Privacy (`SEC-*`, `CMP-*`)
- **JWT & Refresh Rotation:** Short-lived HS256 JWT (15m) + opaque SHA-256-hashed refresh token (14d) in `HttpOnly`, `SameSite=Lax` cookies; **refresh-token reuse detection** revokes the entire `familyId`.
- **Active Device Sessions:** `/account` lists live sessions with per-device revoke and **Logout All Sessions**.
- **Consent Management Platform (`ConsentBanner.tsx`):** Strict GDPR/DPDP/CCPA banner — no pre-ticked non-essential toggles, Reject-All parity, persists `ConsentRecord` to DB.
- **DSAR Self-Serve Privacy Center (`/privacy/dashboard`):** Instant JSON data bundle export (`EXPORT`) and two-person deletion request (`DELETE`) with **30-day GDPR SLA** tracking + `/privacy/vendors` subprocessor register.

### 3.4 Traceability, Compliance & Labeling (`TRC-*`, `INT-10..18`)
- **QR Traceability (`/trace`):** Capability-detected `BarcodeDetector` → `jsQR` camera scanner with gold reticle HUD, QR image upload, manual lookup, printable demo QR, 4-step Batch Authenticity Timeline, Print Summary, `VALID`/`EXPIRED`/`RECALLED`/`REVOKED`/`UNKNOWN` states.
- **Bulk QR CSV Issuance:** Generate up to 50 opaque tokens per batch + download print-ready CSV.
- **EPCIS-Lite Batch Journey (`/transparency/[batchCode]`):** Public supply-chain event timeline (`COMMISSION → QUALITY_CHECK → PACK → EXPORT_SHIP`).
- **Per-Market Label Generator (`/admin/international`):** Renders preview specs for **IN (FSSAI)**, **GCC (dual EN/AR)**, **SG (Nutri-Grade D)**, **EU (14-allergen bold + QUID)**, **AU (FSANZ)**, **US (FDA Added Sugars + fl oz)**, and **MX (NOM-051 `EXCESO AZÚCARES` / `EXCESO CALORÍAS` black octagon seals!)**.
- **Claims Linter (`lintMarketingClaims`):** Blocks `cure`, `treat`, `heal`, `diabetes`, `immunity`, `miracle`, `medicinal`, `therapeutic`, `detox`, etc. across labels & copy.
- **Certification Auto-Hide:** Badges (`Halal`, `Vegan`, etc.) stay hidden unless `ComplianceDocument.status === "ACTIVE"` and unexpired.

### 3.5 Growth, Subscriptions & B2B Wholesale (`MKT-*`, `SUB-*`, `B2B-*`, `CRM-*`)
- **Mewar Circle Loyalty (`/account/loyalty`):** `SILVER → GOLD → KHAS_RESERVE` tiers, points ledger, unique referral code (`MEWAR-AARAV`).
- **Digital Gift Cards (`/gift-cards`):** Issue & check balance (`RNJ-GIFT-MEWAR-1000`, ₹1,000 demo card).
- **Corporate Gifting (`/gifting/corporate`):** Tiered B2B gift-box pricing (`T1–T4`).
- **Subscribe & Save (`/account/subscriptions`):** 10% off 30/45/60-day recurring orders with `SKIP`, `PAUSE`, `RESUME`, `CANCEL`, **gated by `<100 L/month` pilot capacity**.
- **Wholesale Portal (`/wholesale`):** Role-gated (`WHOLESALER`/`ADMIN`/`OPERATOR`) tiered catalog, MOQ enforcement (12+ units), Net-30 terms, RFQ submission pipeline.
- **Moderated Reviews & Support:** `/api/reviews` (always `PENDING` until admin approval; server-side `verifiedPurchase` check), `/api/waitlist`, `/contact` live Support Tickets (`TKT-*`), `/hospitality` B2B enquiries (`HSP-*`).

### 3.6 Grounded Product Assistant (`AST-*`)
- Retrieves strictly from `APPROVED` `KnowledgeDocument` entries with clickable source citations.
- Safety guardrail escalates allergen/medical/recall queries immediately (`SAFETY_ESCALATION`).
- Authenticated owner check for order lookups.
- Safe inline bold formatting, **Thumbs-Up / Thumbs-Down feedback** persisted to DB, **one-click Escalate → Support Ticket**, `Escape` close, optional server-side OpenAI integration.

### 3.7 Admin & International Ops Console (`/admin` + `/admin/international`)
- **9 Core Tabs (`/admin`):** Overview (live Monthly Capacity Meter bar, Trace Scans chart, Audit Log), Inventory, Orders (+ batch-to-order link & Release Expired Holds), Batches & QR (+ Bulk `+10 QR CSV` & Recall confirm), Coupons Manager, Hospitality CRM (+ PII-masked CSV export), Reviews Moderation, Tickets & Waitlist, Assistant KB & Escalations.
- **International Hub (`/admin/international`):** Live **FX & Margin Simulator** slider (`-30%` to `+30%` shock across all 8 markets), **Per-Market Label Generator**, **Claims Linter**, Warehouses, Compliance Vault, and A/B Experiments (`hero_cta_rose_fable`).

---

## 4. Database Schema Inventory (66 Portable Models)

Mirrored identically across `prisma/schema.prisma` (SQLite) and `prisma/schema.postgresql.prisma` (PostgreSQL). All monetary values use integer minor units (paise / cents / fils).

- **Identity & Auth (5):** `User`, `Address`, `RefreshToken`, `PasswordResetToken`, `LoginEvent`
- **Catalog & Inventory (4):** `Product`, `ProductSku`, `InventoryLevel`, `InventoryMovement`
- **Commerce & Payments (10):** `Cart`, `CartItem`, `Order`, `OrderItem`, `OrderStatusEvent`, `Payment`, `WebhookInboxEvent`, `Coupon`, `Refund`, `Dispute`
- **Traceability (4):** `Batch`, `TraceToken`, `TraceScan`, `SupplyChainEvent`
- **Assistant & KB (3):** `KnowledgeDocument`, `ChatSession`, `ChatMessage`
- **International Config & Compliance (9):** `MarketProfile`, `PriceBook`, `PriceBookEntry`, `FxRate`, `TaxRule`, `DutyRate`, `ShippingZone`, `LabelProfile`, `ComplianceDocument`
- **Privacy & Governance (4):** `ConsentRecord`, `DsarRequest`, `RetentionPolicy`, `AuditLog`
- **Fulfillment (3):** `Warehouse`, `Shipment`, `CustomsDocument`
- **Growth & Subscriptions (9):** `LoyaltyAccount`, `LoyaltyTransaction`, `Referral`, `AffiliatePartner`, `GiftCard`, `GiftCardTransaction`, `NotificationPreference`, `Subscription`, `SubscriptionItem`
- **Wholesale B2B (4):** `WholesaleAccount`, `B2bPriceTier`, `Rfq`, `RfqLine`
- **Content, Trust & Experiments (11):** `HospitalityEnquiry`, `Recipe`, `JournalPost`, `Testimonial`, `ProductReview`, `ReviewMedia`, `WaitlistEntry`, `SupportTicket`, `NewsletterSubscriber`, `Experiment`, `ExperimentAssignment`

---

## 5. Seeded Review Credentials & Demo Codes

| Purpose | Credentials / Code |
|---|---|
| Owner Admin | `admin@ranaji.example` / `RanajiAdmin#2026` |
| Retail Customer | `guest@ranaji.example` / `RanajiGuest#2026` |
| Wholesale Partner (`T2`, `AE`) | `wholesale@ranaji.example` / `RanajiB2B#2026` |
| Valid Trace / EPCIS Batch | `DEMO-GULAB-001` · `RNJ-QR-DEMO-GULAB-001` |
| Recalled Trace Demo | `DEMO-RECALL-999` |
| Cross-Border Shipment Demo | `TRK-RNJ-UAE-001` (`/track/TRK-RNJ-UAE-001`) |
| Gift Card Demo | `RNJ-GIFT-MEWAR-1000` (₹1,000 balance) |
| Live DB Coupons | `MEWAR10` (10% off ≥ ₹999) · `FESTIVE150` (₹150 off ≥ ₹1,500) |

---

## 6. Local & Production PostgreSQL Commands

```bash
# Local SQLite (creates dev.db, pushes all 66 models, runs v1 + v2 seeds)
npm run db:setup

# Development
npm run dev

# Production PostgreSQL
export DATABASE_URL="postgresql://USER:PASS@HOST:5432/ranaji?schema=public&sslmode=require"
npm run db:pg:generate
npx prisma db push --schema=prisma/schema.postgresql.prisma
npx tsx prisma/seed.ts && npx tsx prisma/seed-v2.ts
npx prisma generate --schema=prisma/schema.postgresql.prisma && npx next build
npm start

# Automated Verification (21 end-to-end tests)
npm run test:smoke
```

---

## 7. Complete Automated Test Coverage (21/21 Smoke Tests)

1. Public v1.0 SSR pages (`200`) + `sitemap.xml` + `robots.txt`
2. Catalog API (`RNJ-GUL-500`)
3. RBAC `401` on `/api/admin/overview`
4. JWT login + refresh rotation + **reuse-detection family revocation**
5. Server-side cart quote + `MEWAR10` ignoring tampered client price
6. Atomic order reservation + invalid webhook `401` + valid HMAC `200` + duplicate replay idempotency
7. Traceability `VALID` / `RECALLED` / `UNKNOWN`
8. Product assistant safety escalation + grounded FAQ + unauthenticated order guard
9. Hospitality enquiry persistence (`HSP-*`)
10. Admin overview access
11. Dynamic DB coupon `FESTIVE150`, live capacity meter, PIN check
12. Waitlist signup, support ticket (`TKT-*`), assistant thumbs-up feedback
13. Moderated reviews enter `PENDING` queue before Admin action
14. Active sessions list, stale reservation expiry, bulk QR issuance, coupons admin
15. Branded 404 & OpenGraph PNG image
16. All 10 v2.0 international pages render `200`
17. Market context (`8+` markets), switch (`AE`/`ar`), EU IOSS landed-cost quote (`EUR`, duty-exempt)
18. CMP consent record, gift card balance, EPCIS journey (`4+` events), customs tracker (`Cleared`)
19. Wholesale B2B login (`T2`), discounted tier catalog, RFQ submission
20. Customer Mewar Circle loyalty wallet + DSAR instant JSON export
21. Admin label generator (`MX` `EXCESO AZÚCARES`), forbidden claims linter (`diabetes` blocked), FX margin simulator (`±shock%`)

---

## 8. Pre-Launch Production Dependencies (External Only)

- **Legal & Compliance:** RANAJI trademark (India + Madrid Protocol), Kishorebhai private-label agreement, FSSAI licences, Halal cert (GCC/MY), US FDA foreign facility registration, EU operator address, IOSS/UK/GCC VAT registrations, legal review of privacy/terms/returns.
- **Technical Credentials:** Live Razorpay (IN) + Stripe/PayPal (INTL) keys, Shiprocket/DHL/Aramex contracts, Resend/SES email domain (SPF/DKIM/DMARC), Redis rate limiter, Admin MFA/TOTP, Sentry/OTel DSN, production PostgreSQL with PITR backups.
- **Physical Assets:** Real bottle photography, lab-verified nutrition tables, validated shelf life, GS1 GTIN allocation, and final Blender `.glb` file dropped into `Bottle3D.tsx`.

---

*Related docs: [PRD v0.9](./RANAJI_Digital_Platform_PRD_v0.9.md) · [PRD v1.0 FINAL](./RANAJI_Digital_Platform_PRD_v1.0_FINAL_2026-12-20.md) · [PRD v2.0 INTL](./RANAJI_Digital_Platform_PRD_v2.0_INTL_2026-12-20.md) · [UI/UX & Feature Enhancements](./UI_UX_AND_FEATURE_ENHANCEMENTS_2026-12-20.md)*
