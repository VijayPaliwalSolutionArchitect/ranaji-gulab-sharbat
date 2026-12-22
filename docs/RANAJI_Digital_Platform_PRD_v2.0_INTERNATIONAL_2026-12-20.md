# RANAJI Digital Brand & Commerce Platform — International Edition PRD (v2.0)

| Field | Value |
|---|---|
| **Document ID** | `RNJ-PRD-v2.0-INTL` |
| **Date** | `2026-12-20` |
| **Brand Concept** | **RANAJI** (Working name · *मेवाड़ का गुलाब शरबत* · trademark clearance pending) |
| **Repository** | `https://github.com/VijayPaliwalSolutionArchitect/ranaji-gulab-sharbat` |
| **Baseline Commit** | `4176216` (`main`) — v1.0 FINAL |
| **Status** | PRD v2.0 — International Expansion Blueprint (requires v1.0 stakeholder sign-off first) |
| **Supersedes** | `RANAJI_Digital_Platform_PRD_v1.0_FINAL_2026-12-20.md` |

---

## 0. What v2.0 Adds — Executive Delta

v1.0 built a complete, double-tested single-market (India) pilot platform: 64 routes, 32 Prisma models, 15/15 smoke tests, full commerce/auth/traceability/admin stack. **v1.0 is launch-ready for India. It is NOT launch-ready for international selling.** v2.0 closes the cross-border gap across 12 dimensions:

| # | Gap in v1.0 | v2.0 Addition | New Prefix |
|---|---|---|---|
| 1 | Single currency (₹), single language (EN/HI) | Multi-currency price books, localized content management, 8-locale rollout, localized units/dates | `LOC-*`, `INT-*` |
| 2 | India-only tax & shipping (GST, PIN zones) | Landed-cost engine, DDP/DDU, HS-code duty tables, EU IOSS, UK/EU VAT, US sales tax, GCC VAT | `PAY-*`, `FUL-*` |
| 3 | Only Razorpay/mock payments | Stripe + PayPal + Apple/Google Pay + local methods, SCA/3DS, fraud & chargeback automation | `PAY-*` |
| 4 | One FSSAI labeling profile | Per-market labeling engine: US FDA Nutrition Facts, EU per-100ml + 14 allergens, Mexico NOM-051 sugar seals, halal/kosher/vegan marks | `INT-*` |
| 5 | Single warehouse model (implied) | Multi-warehouse, 3PL/carrier API integrations, commercial invoice + CoO generation, customs milestone tracking | `FUL-*` |
| 6 | Cookie banners / GDPR absent | Consent Management Platform, DSAR automation, data retention, regional data residency, CCPA/CPRA | `CMP-*` |
| 7 | One-off purchases only | Subscriptions (subscribe & save), dunning, skip/pause, build-a-box | `SUB-*` |
| 8 | No retention/growth loops | Loyalty points & tiers, referrals, affiliates/influencers, gift cards, corporate gifting, UGC photo reviews, wishlist, back-in-stock, lifecycle email/WhatsApp/push | `MKT-*` |
| 9 | Hospitality form only (B2B-lite) | Full wholesale/distributor portal: tiered B2B pricing, MOQ, RFQ→quote→order, net-terms application, export document pack | `B2B-*` |
| 10 | Custom opaque QR (good, but India-scoped) | GS1 Digital Link upgrade path, multi-market recall console, recall-by-geography, EPCIS event log, transparency page | `TRC-*` ext |
| 11 | Basic ops console (9 tabs, India KPIs) | Market switcher, FX & margin simulator, compliance document vault, international KPIs, automated exports | `ADM-*` ext |
| 12 | No stated infra/ops discipline | Multi-env CI/CD, feature flags, observability (OTel/Sentry), status page, DR targets, CWV budgets, WAF/CDN/DDoS, pen-test & SOC 2 roadmap | `OPR-*` |

**Result:** v1.0 = *India pilot*. v2.0 = *India pilot + phased international rollout (GCC → SEA → UK/EU → North America) without a re-platform.*

---

## 1. Taxonomy & Conventions (v2.0 Extensions)

All v1.0 prefixes (`UX/CAT/COM/INV/SEC/TRC/AST/CRM/ADM/QA`) remain unchanged. v2.0 adds:

| Prefix | Domain |
|---|---|
| `INT-*` | Market profiles, currency, pricing, per-market compliance & labeling |
| `LOC-*` | Localization, i18n framework, RTL readiness, translated content ops |
| `PAY-*` | Global payment methods, SCA/3DS, fraud, tax & duty calculation |
| `FUL-*` | Cross-border shipping, customs docs, multi-warehouse, carrier/3PL APIs |
| `CMP-*` | Consent, privacy rights (DSAR), retention, data residency |
| `MKT-*` | Loyalty, referrals, affiliates, gift cards, UGC, lifecycle messaging, experiments |
| `SUB-*` | Subscriptions, dunning, box builder |
| `B2B-*` | Wholesale portal, tiered pricing, RFQ, net terms, export pack |
| `OPR-*` | Environments, CI/CD, observability, DR, security ops, performance budgets |

Requirement IDs follow v1.0 numbering style (`INT-01`, `INT-02`, …) for sign-off tracking.

---

## 2. International Market Rollout Strategy

Beverage concentrate is shelf-stable, lightweight, and high-margin — ideal for cross-border D2C. Rollout is **market-gated**: a market activates only when its compliance pack (Section 7) is complete.

| Phase | Markets | Entry Mode | Why First |
|---|---|---|---|
| **P0 — Now** | India | D2C (v1.0 live) | Home market, FSSAI, existing supplier |
| **P1 — Q2 2027** | UAE, Saudi Arabia, Qatar, Singapore, Malaysia | Cross-border D2C + diaspora gifting | Large South-Asian diaspora, halal-alignment narrative, high gifting culture, no alcohol-adjacent restrictions issues for non-alcoholic sharbat |
| **P2 — Q4 2027** | UK, Germany, EU core (NL/FR), Australia | D2C cross-border (IOSS/DDP) | Premium ethnic/heritage beverage demand; EU labeling effort is the heavyweight — done once, reusable |
| **P3 — 2028** | USA, Canada | D2C + Amazon/retail | FDA registration + US Nutrition Facts; largest TAM; consider 3PL in-market |
| **P4 — 2028+** | Mexico, Japan, South Korea | Partner/distributor-led via `B2B-*` portal | NOM-051 sugar seals (Mexico), localized partners required |

**Market activation checklist (per market):** compliance pack approved → label profile rendered & QA'd → duty/tax tables loaded → payment methods enabled → shipping zones & 3PL contracted → KB & assistant docs translated → support macros localized → soft-launch flag ON.

---

## 3. Personas & Role Taxonomy (v2.0 Additions)

| Persona / Role | Enum | Capabilities (new) |
|---|---|---|
| Guest Visitor (intl) | — | Market auto-detect with manual override, currency switcher, landed-cost quote at checkout, localized assistant |
| Retail Customer | `CUSTOMER` | + loyalty wallet, subscriptions management, referral link, gift card balance, privacy dashboard (DSAR self-serve), market-specific invoices |
| Wholesale Partner | `WHOLESALER` | `B2B-*` portal: tier pricing, MOQ carts, RFQ, credit-limit view, export docs, co-branded traceability |
| Marketing Manager | `MARKETER` | Coupon/promo extension, loyalty configuration (read), experiment results, lifecycle flow templates |
| Compliance Officer | `COMPLIANCE` | Label profile preview per market, compliance document vault, recall approvals (dual-control with ADMIN) |
| Operations Operator / Owner | `OPERATOR` / `ADMIN` | + market switcher, FX dashboard, landed-cost margin simulator, multi-market recall console |

RBAC extension: v1.0 role enum extended with `WHOLESALER`, `MARKETER`, `COMPLIANCE`; all `/api/admin` routes re-gated by permission matrix (not just role check).

---

## 4. International Core — Markets, Currency, Pricing (`INT-*`, `LOC-*`)

| ID | Feature | Details |
|---|---|---|
| `INT-01` | **MarketProfile configuration** | New `MarketProfile` model per market: `code` (`IN`, `AE`, `SA`, `SG`, `MY`, `GB`, `DE`, `AU`, `US`, `CA`…), default currency, tax model (`INCLUSIVE` EU/UK/GCC · `EXCLUSIVE` US/CA/IN display), unit system, date format, labeling profile ref, active payment methods, shipping zones, feature flags, compliance pack version. All storefront behavior is **config-driven from MarketProfile — never hard-coded per market**. |
| `INT-02` | **Geo detection & market switcher** | Cloudflare/edge `CF-IPCountry` (or `Accept-Language`) → suggested market banner; persistent manual override in `localStorage` + user profile. No forced redirects (SEO-safe); `hreflang` cluster per market. |
| `INT-03` | **Multi-currency price books** | `PriceBook` per market per SKU. Prices are **set per market by humans, never auto-converted** (protects margin + avoids FX display weirdness). FX rates (`FxRate` table, daily fetch, 24h cache) used only for: (a) reference display, (b) admin margin simulator, (c) refund amount parity. Rounding rules per currency (0 dp JPY-style, 2 dp standard, .99 psychological endings configurable). |
| `INT-04` | **Tax-inclusive vs exclusive display** | EU/UK/GCC/IN: prices shown gross ("VAT included" microcopy). US/CA: net price + tax computed at checkout by tax engine. PDP, cart, checkout, invoices all respect the market tax model. |
| `INT-05` | **Promo engine extension** | v1.0 `Coupon` engine extended: auto-apply rules, BOGO, bundle discounts, free-gift with purchase, first-order market-specific codes, loyalty-point redemption as payment method (0-value coupon path), per-market eligibility. Full audit trail preserved. |
| `INT-06` | **Waitlist & demand sensing per market** | v1.0 `WaitlistEntry` gains `market` field; admin sees demand heatmap by market to sequence P1/P2 launches (data-driven market entry). |
| `LOC-01` | **i18n framework upgrade** | v1.0's EN/HI toggle becomes a full ICU MessageFormat locale system (`next-intl` or equivalent): locale files in-repo (`/locales/{locale}/common.json`), typed keys, no hard-coded strings in components, plurals/gender rules, RTL layout readiness (logical CSS properties audit) for future Arabic (P1 GCC). |
| `LOC-02` | **Launch locales** | P1: `en-IN`, `hi-IN`, `en-AE`, `ar-AE` (RTL), `en-SG`, `ms-MY`, `en-MY`. P2: `en-GB`, `de-DE`, `fr-FR`, `nl-NL`, `en-AU`. P3: `en-US`, `fr-CA`. Translation workflow: source `en-IN` → professional translation vendor via XLIFF export/import → in-admin glossary lock (brand terms: *Chaitri Gulab*, *sharbat*, *Mewar* never translated). |
| `LOC-03` | **Localized units, dates, numbers** | Volume shown dual-unit where required (`500 ml / 16.9 fl oz` US), per-market date formats (DD/MM/YYYY vs MM/DD/YYYY), local number grouping (1,00,000 vs 100,000), local first/last name order (family-name-first markets), address format per UPU/BGO standards (postal code position, province/state fields dynamic per market). |
| `LOC-04` | **Localized SEO** | `hreflang` x-default + per-locale URLs (subdirectory strategy `/ae-en/…`, `/de-de/…` — no ccTLD sprawl), localized metadata, localized OpenGraph images with locale text, market-specific `sitemap.xml` entries, localized `llms.txt` pointers. |
| `LOC-05` | **Localized assistant & KB** | `KnowledgeDocument` gains `locale` + `marketScope`; assistant retrieves only docs in the user's locale with market-scope fallback (`en` → `en-IN` → global). Safety escalations translated. |

---

## 5. Global Payments, Tax & Landed Cost (`PAY-*`)

| ID | Feature | Details |
|---|---|---|
| `PAY-01` | **Payment method matrix per market** | Provider abstraction (v1.0 `mock`/`razorpay`) extended to `stripe` (cards, Apple Pay, Google Pay, Link), `paypal`, market locals via Stripe: GCC (mada, Apple Pay), SEA (GrabPay/FPX where available), EU (iDEAL, Bancontact, SEPA), plus bank transfer for `B2B-*`. Method availability strictly from `MarketProfile`. |
| `PAY-02` | **SCA / 3DS2 compliance** | EU/UK payments trigger 3DS2 via Stripe; webhook handling extended for `payment_intent.requires_action` states; idempotency preserved (v1.0 `WebhookInboxEvent` dedupe reused). |
| `PAY-03` | **Fraud screening & chargebacks** | Stripe Radar rules per market; high-risk order hold queue in `/admin`; chargeback lifecycle states added to `Payment` (`Disputed`, `Won`, `Lost`); evidence auto-compilation (order, trace scan, delivery proof, invoice) as PDF bundle. |
| `PAY-04` | **Duty & tax calculation engine** | `HsCode` + `DutyRate` + `TaxRule` tables per destination. Checkout shows **guaranteed landed cost**: product + shipping + duty + VAT/GST, with DDP (delivered duty paid — we collect, carrier bills us) as default for P1/P2 markets under de minimis or IOSS; DDU explicitly flagged with "pay on delivery" warning where used. US: Stripe Tax / Avalara for state sales-tax nexus; threshold alerts at $100k/state economic-nexus proximity. |
| `PAY-05` | **EU IOSS number plumbing** | IOSS identifier injected into customs data for EU-bound parcels ≤ €150; monthly IOSS return export (CSV) for the tax agent. UK VAT: UK-importer registration check before P2 activation. |
| `PAY-06` | **Refund in original currency/method** | Refunds process via original payment method at original captured amount; FX variance booked to a `FxAdjustment` ledger line; partial refunds pro-rata across items + shipping. |
| `PAY-07` | **Multi-currency reconciliation** | Nightly job: payout reports (Stripe/Razorpay/PayPal) ↔ `Payment`/`Order` auto-match; exceptions queue in `/admin`; export for accountant (market-separated GST/VAT/sales-tax reports). |

---

## 6. Cross-Border Fulfillment (`FUL-*`)

| ID | Feature | Details |
|---|---|---|
| `FUL-01` | **Multi-warehouse model** | `Warehouse` entity: Nathdwara (origin, P0), Dubai 3PL (P1 GCC hub), EU 3PL (P2, Netherlands), US 3PL (P3). Inventory per warehouse; order routing = nearest warehouse with stock, else split-shipment proposal at checkout with explicit consent. |
| `FUL-02` | **Carrier & 3PL integrations** | Adapter interface (`CarrierAdapter`): Shiprocket (domestic), DHL Express, Aramex, FedEx Cross Border, and 3PL APIs (e.g., ShipBob/Huboo-style). Label purchase, pickup booking, tracking webhook ingestion normalized to internal milestone events. |
| `FUL-03` | **Customs document automation** | Per order (cross-border): Commercial Invoice (HS code, origin, value), packing list, and Certificate of Origin template (Chamber of Commerce field); 5-copy label PDF; HS code `2101.20`/`2202` classification CA-verified per v1.0 dependency, then locked in `ProductSku.hsCode`. |
| `FUL-04` | **Customs milestone tracking** | `Shipment` entity with states: `LabelCreated → PickedUp → ExportHub → InTransit → Customs(Import) → Cleared → OutForDelivery → Delivered` + exception states (`HeldInCustoms`, `DutyUnpaid`, `ReturnToSender`). Customer-facing timeline mirrors v1.0 order timeline with customs microcopy. |
| `FUL-05` | **Restrictions & prohibitions engine** | Per-market food-import rules checked pre-checkout (e.g., dairy-based variants blocked for certain markets if applicable; sugar-content declarations pre-alerted for markets with stricter rules). Fail-closed: if ruleset unknown, checkout blocks international shipment rather than risk seizure. |
| `FUL-06` | **Delivery promise & tracking page** | Market-specific ETA ranges by zone (replacing v1.0 India PIN ETA); localized tracking page (`/track/[code]`) with milestone map + localized carrier handoff links. |
| `FUL-07` | **Returns & cross-border refunds policy** | Market-specific returns matrix: domestic returns (IN), cross-border "no-return, refund-on-damage/loss" with photographic evidence flow for D2C international (standard practice for food); return Merchandise Authorization (`RMA-*`) codes; reverse-label generation for in-market 3PL (US/EU). |

---

## 7. Per-Market Food Compliance & Labeling (`INT-10` series)

Single product record, **many rendered labels**: `LabelProfile` per market generates a print-ready label PDF from the master product spec. The platform never hard-codes label text — it renders from `ComplianceDocument`-approved fields.

| ID | Market | Requirement (beverage concentrate specifics) | Platform Enforcement |
|---|---|---|---|
| `INT-10` | India (live) | FSSAI licence no., veg logo, nutritional info per 100ml, added-sugar disclosure (v1.0 done) | `LabelProfile:IN` active |
| `INT-11` | EU/UK | Nutrition declaration per 100ml (EU format), **14-allergen bold declaration**, ingredient list with QUID % (rose %), net quantity in ml, best-before (DD/MM/YYYY), EU operator address, origin marking "Product of India", recycling/Triman (FR), deposit-return note where applicable, English + local language(s) on label | `LabelProfile:EU/UK` + dual-language rendering |
| `INT-12` | USA/Canada | **US FDA Nutrition Facts panel** (new format w/ added sugars line — critical for us), serving size in fl oz + ml, allergen statement ("Contains: …"), facility allergen advisory, FDA food facility registration (foreign facility + US agent), Prior Notice for food imports, bilingual EN/FR for Canada, CFIA licensing | `LabelProfile:US/CA` |
| `INT-13` | GCC (UAE/SA/QAT) | Arabic mandatory on-label (dual EN/AR), halal certification (JAKIM/SFDA-recognized body) displayed, SFDA/ESMA-compliant nutrition & date format (DD/MM/YYYY), importer name/address on label | `LabelProfile:GCC` + AR rendering |
| `INT-14` | Mexico | **NOM-051 front-of-pack black warning seals: "EXCESO AZÚCARES"** (added sugar) + "EXCESO CALORÍAS" as applicable; Spanish-only label; NOM-compliant nutrition table | `LabelProfile:MX` with seal placement engine |
| `INT-15` | Singapore/Malaysia | SFA/Healthier Choice symbol logic (sugar grade where applicable — SG Nutri-Grade: likely **C/D for full-sugar**, must be displayed), Malay language for MY, halal logo (JAKIM) optional but high-trust | `LabelProfile:SG/MY` |
| `INT-16` | Australia/NZ | FSANZ nutrition panel per 100ml + per serve, allergy declaration, date marking, importer details | `LabelProfile:AU` |
| `INT-17` | **Certification display layer** | Halal, Kosher, Vegan (sugar-refining method documented), Organic (only if certified — else forbidden word), Non-GMO claims — each a certifiable badge in PDP "Trust strip" gated on `ComplianceDocument` of type `CERTIFICATE` with expiry; expired cert auto-hides badge and alerts `COMPLIANCE` role | `ComplianceDocument` + PDP trust strip |
| `INT-18` | **Claims guardrail extension** | v1.0 assistant medical-claims block extends to **all surfaces**: marketing copy, ads, labels, social templates pass a claims-linter (keyword rules: cure/treat/heal/diabetes/immunity → blocked or routed to compliance review). No health halo anywhere. | Claims linter CI check + admin gate |

**Compliance document vault:** per-market folder of licences/registrations/certificates with expiry tracking, renewal reminders (90/30/7 days), and read access for `COMPLIANCE` role. No market goes live with an expired doc (fail-closed `MarketProfile.activationGate`).

---

## 8. Consent, Privacy & Data Governance (`CMP-*`)

| ID | Feature | Details |
|---|---|---|
| `CMP-01` | **Consent Management Platform** | Granular banner (necessary / functional / analytics / marketing), per-market banner variants (EU strict mode — no pre-ticked, reject-all parity; India DPDP notice; California "Do Not Sell/Share" link), consent state persisted in `ConsentRecord` (who, what, when, policy version), GTM/dataLayer gating — nothing fires before consent. |
| `CMP-02` | **DPDP Act 2023 (India) + GDPR + CCPA/CPRA** | Privacy center (`/privacy/dashboard`): view/export data, correct, delete (with order-legal-hold exception), withdraw consent, object to profiling. Lawful-basis registry per processing purpose. |
| `CMP-03` | **DSAR automation** | `DsarRequest` entity: intake form → identity verification (login + email OTP) → 30-day SLA timer (GDPR) / 72h acknowledgment → compiled export (orders, addresses, sessions, scans, chats, consents) as encrypted ZIP + deletion workflow with two-person approval and `AuditLog`. |
| `CMP-04` | **Data retention schedule** | Configurable per entity: `LoginEvent`/`AuditLog` (hashed, 24mo), `TraceScan` (36mo), `ChatMessage` (24mo), abandoned carts (90d), analytics raw events (14mo). Nightly purge job with purge certificate log. |
| `CMP-05` | **Data residency & transfers** | EU customer personal data stored/processed in EU region when P2 activates (Vercel/Postgres EU region or EU-hosted Postgres); SCCs/DPAs with every subprocessor maintained in vendor register page (`/privacy/vendors`). |
| `CMP-06` | **Marketing consent walls** | Newsletter/waitlist/CRM-01 flows double-opt-in where required (DE/AT); WhatsApp/SMS only with explicit channel consent; every message carries one-tap unsubscribe. |

---

## 9. Growth, Retention & Lifecycle (`MKT-*`)

| ID | Feature | Details |
|---|---|---|
| `MKT-01` | **Loyalty program ("Mewar Circle")** | `LoyaltyAccount` + `LoyaltyTransaction`: earn 1 point/₹10 (market-adjusted), tiers (`Silver → Gold → Khas Reserve`) with tier perks (free shipping, early access, birthday gift). Points redeem at checkout (max 50% of order), liability tracked, expiry (24mo), fraud rules (self-referral blocks). PDP shows "Earn X points". |
| `MKT-02` | **Referral program** | Personalized `ref` codes/links: referrer gets ₹/credit-off coupon after referee's first delivered order (fraud-gated on delivery, not payment); referee gets first-order discount; referral dashboard with pending/earned status; deep links carry `ref` through guest cart merge (v1.0 COM-01 merge extended). |
| `MKT-03` | **Affiliate & influencer module** | `AffiliatePartner` entity: unique codes/links, commission tiers, 30-day cookie attribution, payout ledger (monthly CSV for finance), UTM governance, performance dashboard per partner. |
| `MKT-04` | **Gift cards & gifting expansion** | Digital gift cards (fixed + custom amounts, per-market currency, scheduled delivery email, recipient claim flow), balance ledger, combine with loyalty; physical gift-note already in v1.0 COM-06 — extended with localized card designs (Diwali, Eid, Christmas, Lunar New Year editions). Corporate gifting portal (`/gifting/corporate`): bulk CSV upload, tiered volume pricing, branded message cards, dedicated `B2B` pipeline status. |
| `MKT-05` | **UGC & photo reviews** | `ProductReview` extension: photo/video upload (moderated), "verified purchase · market" badge, helpfulness votes, review syndication across markets (EN reviews shown globally, local reviews prioritized), incentives for reviews (loyalty points) gated on moderation pass. |
| `MKT-06` | **Wishlist & back-in-stock & price-drop** | Per-user wishlist; `BACK_IN_STOCK` and `PRICE_DROP` alert types added to `WaitlistEntry`; notification preference center (email/SMS/WhatsApp/push per alert type) — `CMP-06` enforced. |
| `MKT-07` | **Lifecycle messaging engine** | Event-triggered flows (provider-agnostic interface: Resend/SES + WhatsApp Business API + SMS): welcome series, abandoned cart (1h/24h), post-purchase care + review ask (7d after delivery), replenishment reminder (predicted from SKU consumption), win-back (90d lapse), order-status transactional (localized templates). Frequency caps + quiet hours per market timezone. |
| `MKT-08` | **PWA & push notifications** | Installable PWA (offline catalog browsing via service-worker cache), web push (cart recovery, back-in-stock, order milestones), push opt-in tied to consent state. |
| `MKT-09` | **Experiments framework** | `Experiment` entity (A/B + multivariate): hero copy, price display format, bundle offers, PDP layout; allocation by user-id hash; guardrail metrics (conversion, margin, CWV); auto-stop on guardrail breach; results dashboard with significance calc. Never experiment on pricing *amounts* across users simultaneously (fairness + regulatory caution) — only display/offers. |
| `MKT-10` | **SEO/GEO/AI-discovery upgrades** | v1.0 Section 11 extended: per-locale structured data, recipe schema translated, `Product` schema with `offers` per market currency, brand knowledge panel feed, comparison/“vs” editorial pages, llms.txt per market, UGC Q&A on PDP for long-tail SEO. |

---

## 10. Subscriptions (`SUB-*`)

| ID | Feature | Details |
|---|---|---|
| `SUB-01` | **Subscribe & Save** | Any consumable SKU subscribable at 10% off (configurable per market/SKU): intervals 30/45/60 days; displayed with "never run out" estimator tied to CAT-02 dilution math (500 ml ≈ N serves ≈ ~M weeks at your usage). |
| `SUB-02` | **Subscription management** | `/account/subscriptions`: skip, pause, change interval, swap SKU/flavor, change address/payment, next-charge date; proration rules on interval change. |
| `SUB-03` | **Dunning & retry** | Failed payment retry schedule (smart retry via Stripe + fallback days 1/3/7), pre-dunning card-expiry emails, grace period, final cancellation with save-offer (pause instead). `Subscription` states: `Active → PastDue → Paused → Cancelled` + `Expired`. |
| `SUB-04` | **Build-a-box (P2)** | Mix-and-match bundles (2×500 ml + gift note) as subscription or one-off; box-price logic in quote engine (COM-02 extended); gifting-a-subscription flow (recipient manages, sender pays). |
| `SUB-05` | **Subscription ops in admin** | Churn dashboard (by market, SKU, interval), upcoming-order forecast (feeds capacity meter INV-01 — **critical**: monthly capacity <100 L/month must gate subscription volume with waitlist fallback), dunning success rate. |

---

## 11. Wholesale & Distributor Portal (`B2B-*`)

| ID | Feature | Details |
|---|---|---|
| `B2B-01` | **Wholesale accounts** | `WholesaleAccount` entity: application → KYC (business licence, GST/VAT no.) → tier assignment (`T1 boutique → T4 distributor`) → per-tier `PriceBook` (B2B price book separate from D2C). |
| `B2B-02` | **B2B storefront** | `/wholesale` (auth-gated): MOQ enforcement per SKU, case-pack rounding, tier pricing display, credit-limit display (`netTerms`: 30/45/60 days — payment marked `OnAccount`, statements monthly, overdue = order hold). |
| `B2B-03` | **RFQ → Quote → Order** | Non-catalog quantities / private-label discussions → `Rfq`/`RfqLine` → admin quote PDF (localized, currency-locked, 30-day validity) → one-click convert to order. Preserves v1.0 hospitality `HSP-*` pipeline (upgraded into unified B2B CRM pipeline: `Enquiry → Qualified → Quoted → Won → Fulfilling`). |
| `B2B-04` | **Sample program** | Paid-sample flow (waivable via coupon) with sample→order conversion tracking; per-partner sample budget cap. |
| `B2B-05` | **Export document pack** | For distributor orders: commercial invoice, packing list, CoO, health/free-sale certificate placeholder, label PDFs per market of destination, batch traceability export (batch → bottles → distributor → geo). |
| `B2B-06` | **Co-branded traceability** | Distributor-scoped trace pages: their customers scan → see brand page with distributor attribution (referral analytics for B2B). |

---

## 12. Traceability International Upgrade (`TRC-*` extension)

| ID | Feature | Details |
|---|---|---|
| `TRC-06` | **GS1 Digital Link migration path** | Current opaque tokens remain valid; new tokens also minted as GS1 Digital Link URLs (`/01/GTIN/10/BATCH?exp=…`) so the same QR serves consumers (rich page) and supply-chain scanners (GS1 resolver semantics). GTIN allocation from v1.0 dependency list becomes blocking for retail/3PL. |
| `TRC-07` | **Multi-market recall console** | Recall workflow (v1.0 TRC-05) extended: recall notice localized per affected market, geo-scoped notifications (email/push to purchasers in market), recall completion report for authority filing (FSSAI/FDA/SFDA templates), dual-control approval (`COMPLIANCE` + `ADMIN`). |
| `TRC-08` | **EPCIS-lite event log** | Supply-chain event capture (commission → ship → receive at 3PL → deliver) in EPCIS-style JSON; powers the public **transparency page** (`/transparency`): journey map of a batch from Nathdwara to your door — premium trust differentiator for international buyers. |
| `TRC-09` | **Scan analytics international** | v1.0 scan chart gains market/geo dimension + anomaly alerts (scan spike = counterfeit signal → token blocklist tool). |

---

## 13. Operations Console & Admin Extensions (`ADM-*`)

| ID | Feature | Details |
|---|---|---|
| `ADM-02` | **Market switcher & cross-market KPIs** | All `/admin` tabs gain market filter + "All markets" rollup: revenue by market/currency-normalized, conversion by market, capacity per warehouse, subscription MRR, loyalty liability. |
| `ADM-03` | **FX & margin simulator** | What-if tool: FX move ±x% → margin per market; landed-cost breakdown per order (product/shipping/duty/tax/payment fee/3PL fee) with per-SKU contribution margin; flags SKUs/markets losing money. |
| `ADM-04` | **Compliance vault & label preview** | `/admin/compliance`: document expiry board, per-market label preview PDF generator (render `LabelProfile` with real batch data), claims-linter violation inbox. |
| `ADM-05` | **Customer 360** | Unified timeline: orders, scans, reviews, tickets, chats, sessions, consents, loyalty — with full PII access gated to `ADMIN` + reason-code logging (CMP-03 exports reuse same compiler). |
| `ADM-06` | **Automated exports & reporting** | Scheduled CSV/email reports (daily orders, weekly KPI, monthly tax packs per market); existing CSV exports (hospitality PII-masked, QR bulk) preserved and extended with market columns. |

---

## 14. Platform Engineering & Operations (`OPR-*`)

| ID | Feature | Details |
|---|---|---|
| `OPR-01` | **Environments & CI/CD** | `dev` / `staging` / `prod` parity; GitHub Actions: lint → typecheck → unit tests → Prisma migration dry-run → build → deploy; preview deployments per PR; required status checks; conventional commits + automated changelog. |
| `OPR-02` | **Feature flags** | Flag system (config table + edge middleware): market soft-launch flags (INT-01), MKT-09 experiments, SUB/B2B module rollout; flags auditable in `AuditLog`; kill-switch for payments/coupons/assistant. |
| `OPR-03` | **Observability** | OpenTelemetry traces, structured JSON logs, Sentry (frontend + server) with release tagging; business-metric events (order_created, scan_valid, sub_dunning_failed) streamed to analytics; alert routing (Slack/email) with runbooks. |
| `OPR-04` | **Status page & incident process** | Public status page (checkout, trace, assistant, admin), incident severity matrix, postmortem template, webhook-provider outage playbook (queue + replay via v1.0 `WebhookInboxEvent`). |
| `OPR-05` | **Performance budgets** | Core Web Vitals targets on PDP/home (LCP < 2.0s mobile on 4G, INP < 200ms, CLS < 0.05); 3D hero lazy-hydrates below fold on mobile; image pipeline (AVIF/WebP, responsive srcset); bundle budget enforced in CI. |
| `OPR-06` | **Security operations** | Cloudflare (or equiv.) WAF + DDoS + bot rules; dependency scanning + secret scanning in CI; quarterly dependency refresh; annual penetration test before P2; SOC 2 Type I→II roadmap documented (required by US retail partners in P3). |
| `OPR-07` | **DR & backups** | Postgres PITR + daily encrypted snapshots, cross-region copy; restore drill monthly (timed); RPO ≤ 15 min, RTO ≤ 4h documented and tested. |
| `OPR-08` | **Market data isolation** | Row-level `market` columns with query-layer scoping tests; cross-market data leaks = release-blocking test in CI (privacy-by-architecture). |

---

## 15. Data Model Additions (v2.0: 32 → 54 models)

Existing 32 models unchanged; all new models carry `market` where market-scoped.

- **International config (8):** `MarketProfile`, `PriceBook`, `PriceBookEntry`, `FxRate`, `TaxRule`, `DutyRate`, `ShippingZone`, `LabelProfile`
- **Privacy & consent (3):** `ConsentRecord`, `DsarRequest`, `RetentionPolicy`
- **Global fulfillment (4):** `Warehouse`, `InventoryLevel` ext (warehouse-scoped), `Shipment`, `CustomsDocument`
- **Global payments ext (2):** `Refund` (separate from Payment for partial/multi), `Dispute`
- **Growth (7):** `LoyaltyAccount`, `LoyaltyTransaction`, `Referral`, `AffiliatePartner`, `GiftCard`, `GiftCardTransaction`, `NotificationPreference`
- **Subscriptions (2):** `Subscription`, `SubscriptionItem`
- **B2B (4):** `WholesaleAccount`, `B2bPriceTier`, `Rfq`, `RfqLine`
- **Reviews ext (1):** `ReviewMedia`
- **Experiments (2):** `Experiment`, `ExperimentAssignment`
- **Traceability ext (1):** `SupplyChainEvent`

Money remains integer minor-units (paise/cents/fils) with `currency` column — dual-entry ledger style for `LoyaltyTransaction`/`GiftCardTransaction` (never negative balances).

---

## 16. API & Route Additions (v2.0: +34 routes)

**Public/commerce:** `POST /api/market/switch` · `GET /api/market/context` · `GET /api/pricing/quote` (landed-cost quote) · `POST /api/payments/stripe/create-intent` · `POST /api/payments/paypal/create-order` · `POST /api/payments/stripe/webhook` · `POST /api/payments/paypal/webhook` · `GET /api/track/[code]` · `POST /api/reviews/[id]/media` · `GET/POST /api/wishlist` · `POST /api/gift-cards` · `GET /api/gift-cards/[code]/balance` · `POST /api/referrals/claim` · `GET /api/transparency/[batchCode]`

**Account:** `GET /api/account/loyalty` · `GET/POST/PATCH /api/account/subscriptions` · `POST /api/account/subscriptions/[id]/skip|pause|cancel` · `GET/POST /api/account/consents` · `POST /api/account/dsar` (export/delete request) · `POST /api/account/referrals`

**Wholesale (auth `WHOLESALER`):** `GET /api/wholesale/catalog` · `POST /api/wholesale/rfq` · `GET /api/wholesale/quotes/[id]` · `POST /api/wholesale/quotes/[id]/accept`

**Admin (+12):** `GET /api/admin/markets` · `GET/PATCH /api/admin/price-books` · `GET /api/admin/fx/margin-simulator` · `GET/POST /api/admin/compliance-docs` · `POST /api/admin/labels/preview` · `GET /api/admin/recalls/[id]/geo-report` · `GET /api/admin/loyalty/config` · `GET /api/admin/subscriptions/overview` · `GET/PATCH /api/admin/wholesale-accounts` · `POST /api/admin/quotes` · `GET /api/admin/experiments` · `GET /api/admin/exports/schedule`

**Locale routing:** `/{locale}/…` prefix strategy with next-intl middleware; `/track/[code]`, `/transparency/[batch]` public.

---

## 17. QA Additions (`QA-15` … `QA-30`) — extend v1.0 Section 13.2

| ID | Scenario | Expected Result |
|---|---|---|
| `QA-15` | Market switch + currency | UAE visitor sees AED prices gross of VAT, Arabic RTL toggle, `hreflang` correct |
| `QA-16` | Landed-cost checkout (EU, €120 order, IOSS) | Duty/VAT collected at checkout, IOSS number on commercial invoice PDF, no delivery-time fee surprise |
| `QA-17` | US checkout sales tax | Stripe Tax computes state tax; refund in USD matches original capture |
| `QA-18` | 3DS2 (EU card) | Challenge flow completes; webhook idempotency holds on replay |
| `QA-19` | Multi-warehouse routing | UAE order ships from Dubai 3PL (not Nathdwara); tracking milestones update; split-shipment consent flow works |
| `QA-20` | Customs hold | `HeldInCustoms` state emails customer with doc-request microcopy; admin sees exception queue |
| `QA-21` | Label generator | `LabelProfile:US` renders FDA Nutrition Facts with added-sugars line; `LabelProfile:MX` renders NOM-051 seals; AR label renders RTL correctly |
| `QA-22` | Consent strict-mode (DE) | No analytics pixels before consent; reject-all actually rejects; GTM logs consent states |
| `QA-23` | DSAR export | Verified user requests export → encrypted ZIP within SLA containing orders/scans/chats/consents; deletion request two-person approved |
| `QA-24` | Loyalty + referral | Points earned on delivery (not payment), redeem capped at 50%, referral credits after referee delivery, self-referral blocked |
| `QA-25` | Subscription dunning | Test card fails → retries day 1/3/7 → pause; customer can skip interval; capacity meter reflects upcoming subscription volume |
| `QA-26` | Wholesale flow | T2 login sees tier prices + MOQ; RFQ → quote PDF (currency-locked) → accept → order on net-30 |
| `QA-27` | GS1 Digital Link scan | Consumer phone camera opens consumer page; scanner reading GTIN semantics resolves correctly |
| `QA-28` | Geo-scoped recall | Recall affects only affected market buyers; localized notice; authority report CSV |
| `QA-29` | Accessibility & performance | WCAG 2.2 AA audit (axe) zero critical; CWV budgets pass in CI on 360px |
| `QA-30` | DR drill | Restore from snapshot to clean environment within RTO; data diff vs prod ≤ RPO |

---

## 18. KPI Framework (per market, reviewed weekly)

Acquisition: sessions by market, CAC by channel, affiliate-attributed revenue · Conversion: CVR by market/payment method, checkout abandonment by step (tax-shock step monitored) · Retention: repeat rate, subscription MRR & churn, loyalty liability & breakage, replenishment reminder CTR · Operations: landed-cost accuracy (quote vs actual duty variance < 3%), on-time delivery by carrier, customs hold rate, chargeback rate < 0.5% · Trust: scan volume & counterfeit anomalies, review volume/rating, DSAR SLA compliance · Finance: contribution margin per market/SKU (ADM-03), FX variance, refund rate.

---

## 19. Pre-Launch Dependencies Added by v2.0 (P1-blocking = GCC/SEA)

- [ ] **Trademark**: Madrid Protocol international filing (IN → AE/SG/EU/UK/US) — extends v1.0 item
- [ ] **GS1 GTIN allocation** (v1.0 dep) — now blocking for Digital Link + retail
- [ ] Halal certification (recognized body: JAKIM / SFDA-accepted) for GCC/MY/SG
- [ ] US FDA foreign facility registration + US agent appointment + Prior Notice SOP
- [ ] EU food operator registration + EU responsible person address for labels
- [ ] IOSS registration (tax intermediary), UK VAT registration, GCC VAT registration (UAE/KSA)
- [ ] Export logistics: DHL/Aramex commercial contracts + Dubai 3PL agreement
- [ ] Insurance: product liability (international), cargo insurance
- [ ] Legal: international T&Cs, cross-border returns policy, privacy addendum (GDPR SCCs), marketing-consent compliance sign-off per market
- [ ] Stripe/PayPal merchant + webhook infra (OPR-04) + 3DS2 test suite

---

## 20. Risks & Open Questions

| Risk | Mitigation |
|---|---|
| Capacity ceiling (<100 L/month) vs international demand | Waitlist-gated launches (INT-06), subscription caps (SUB-05), Dubai 3PL only as *forward stock* of the same batches — never breaks batch integrity |
| Sugar taxation / labeling tightening (SG Nutri-Grade, MX seals, possible UK HFSS) | INT-10..16 profiles are data-driven; reformulation variant (`Diet/No-added-sugar SKU`) can inherit the whole stack |
| FX swings eroding margin | Market-local price books (INT-03) + quarterly repricing SOP + ADM-03 simulator |
| Counterfeit internationally | GS1 Digital Link + geo anomaly alerts (TRC-09) + token blocklist |
| Customs seizures on misdeclared food | FUL-05 fail-closed rules; HS codes CA-locked; per-market import-check CI job (rules-as-data, versioned) |
| Privacy regime overlap (DPDP + GDPR + CPRA) | CMP single consent core with per-market overlays; OPR-08 leak tests |

**Open questions for owner:** (1) alcohol-free positioning vs. mocktail/cocktail-mixer marketing in GCC? (2) Dubai 3PL ownership (self or partner)? (3) Target wholesale markets in P4 — distributor exclusivity policy? (4) Acceptable loyalty breakage policy for accounting?

---

## 21. Revision History

| Version | Date | Base Commit | Notes |
|---|---|---|---|
| `v1.0 FINAL` | 2026-12-20 | `4176216` | India pilot complete: 64 routes, 32 models, 15/15×2 tests |
| **`v2.0 INTL`** | **2026-12-20** | — | International expansion PRD: +9 requirement domains, +22 models, +34 routes, per-market compliance labeling, landed-cost engine, subscriptions, loyalty, wholesale portal, consent/DSAR, observability/DR. Phased P1→P4 rollout plan |

---

## Appendix A — v1.0 → v2.0 Complete Delta List

**New requirement domains (9):** `INT`, `LOC`, `PAY`, `FUL`, `CMP`, `MKT`, `SUB`, `B2B`, `OPR` — 55 new requirement rows (`INT-01…06`, `LOC-01…05`, `INT-10…18`, `PAY-01…07`, `FUL-01…07`, `CMP-01…06`, `MKT-01…10`, `SUB-01…05`, `B2B-01…06`, `TRC-06…09`, `ADM-02…06`, `OPR-01…08`).

**Net-new capabilities:** multi-currency human-set price books · geo market detection · landed-cost/DDP/IOSS/US-sales-tax engine · Stripe/PayPal/local payment methods + 3DS2 + chargeback automation · multi-warehouse + 3PL/carrier adapters + customs document automation + customs milestone tracking · per-market FDA/EU/GCC/MX/SG label generator (NOM-051 sugar seals, EU 14 allergens, Nutri-Grade) · halal/kosher/vegan cert badge layer with expiry · claims-linter for zero health-halo · CMP consent + DSAR automation + retention + EU residency · loyalty tiers · referrals · affiliates · gift cards + corporate gifting portal · photo reviews · wishlist/back-in-stock/price-drop · lifecycle email/WhatsApp/push + PWA · A/B experiments · subscriptions + dunning + build-a-box · wholesale portal + tier pricing + RFQ + net terms + export pack · GS1 Digital Link QR + geo-scoped recalls + EPCIS-lite transparency page · market-switcher admin + FX margin simulator + compliance vault + customer 360 · CI/CD + feature flags + OTel/Sentry + status page + CWV budgets + WAF + DR drills + market data-isolation tests.

*Depends on: v1.0 FINAL (`RNJ-PRD-v1.0-FINAL`) — all v1.0 requirements remain in force unless explicitly extended above.*
