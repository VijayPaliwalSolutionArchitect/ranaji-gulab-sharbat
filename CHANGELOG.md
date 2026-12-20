# Changelog

All notable changes to the **RANAJI — Digital Brand & Commerce Platform (`मेवाड़ का गुलाब शरबत`)** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), referencing actual Git commits on `main`.

---

## [3.0.0] — 2026-12-20 (`MASTER Enterprise Edition`)

**Verification:** `104` dual-DB models · `77` API route handlers · `53` page views · `106` compiled Next.js routes · `27/27 × 2 = 54/54` passing live & property tests.

### Added
- **Dual-DB Enterprise Schema (`75cfcfa`):** Expanded both SQLite (`prisma/schema.prisma`) and PostgreSQL (`prisma/schema.postgresql.prisma`) mirrors from `66 → 104` models covering PIM, MFG/QC/CoA, stability studies, QMS/recall drills, SCM capacity allocation, double-entry ledger, outbox/idempotency, OTP/TOTP MFA, RMA returns, feeds, and AI eval runs.
- **Core Enterprise Modules (`75cfcfa`):** Double-entry balanced ledger (`src/server/modules/ledger.ts`), `IdempotencyRecord` + `EventOutbox` (`src/server/modules/idempotency.ts`), RFC 6238 TOTP MFA (`src/server/modules/mfa.ts`), and extended health + uncertified green/organic claims linter (`src/server/modules/compliance.ts`).
- **17 New Enterprise APIs (`d5c2ff9`):** OTP request/verify, TOTP MFA enroll/verify, COD risk eligibility, gift recipient link create/accept, RMA returns, counterfeit reports, public redacted CoA, Google Merchant XML / Meta JSON feeds, Hinglish synonym search, taste profile, ops health, mock recall drill runner, AI eval harness runner, and enterprise admin overview.
- **10 New Public & Legal Pages (`e5fbf60`):** `/grievance` (48h/1-month SLA), `/accessibility`, `/gift-studio`, `/gift/[token]` (zero-price recipient link), `/taste-finder`, `/returns`, `/counterfeit-report`, `/stockists`, `/lite`, `/transparency/[batchCode]/coa`, plus India Legal Metrology declarations on `/product/[slug]`.
- **Enterprise Operations & B2B Tools (`9ae01c2`):** `/admin/enterprise` command center (trial balance, outbox queue, stability gate, zero-result searches, recall drill, AI eval runner, capacity board, supplier lots/runs, packaging EPR) and `/wholesale/pour-cost` hospitality margin calculator.
- **Design Tokens, AI Readiness & Spec (`3a1dff2`):** `public/design-tokens.json`, `public/llms-full.txt`, unified `docs/RANAJI_Complete_System_Spec_v1_v2_v3_2026-12-20.md`, and expanded 27-test verification suite.

---

## [2.0.0] — 2026-12-20 (`International Edition + Chaitri Rose Overhaul`)

**Verification:** `66` dual-DB models · `84` compiled routes · `21/21 × 2 = 42/42` passing smoke tests.

### Changed
- **Chaitri Rose Red Botanical Visual Overhaul (`d52d158`):** Replaced dark maroon palette across 29 files with luminous **Chaitri Rose Red** (`#a8244b` / `#dc4b72` / `#f5b3c4`), **Emerald Rose-Leaf Green** (`#316446` / `#58946e`), **Blush Ivory** (`#fff8f7`), and **Antique Gold** (`#c49347`). Rebuilt `Bottle3D.tsx` with 18 flying cupped 3D rose petals, 3 blooming multi-layered roses, and 8 emerald botanical leaves; added `RoseBotanicalDrift.tsx`.

### Added
- **International Schema & i18n (`9c69b8e`):** Expanded dual schemas `32 → 66` models; seeded 8 markets (`IN`, `AE`, `SG`, `GB`, `DE`, `AU`, `US`, `MX`), human-set `PriceBook`s, FX rates, 4 warehouses, EPCIS journey, loyalty wallet, gift cards, and 6 locales (`en`, `hi`, `ar` RTL, `de`, `fr`, `ms`) with dual `ml / fl oz` units.
- **16 International APIs (`845b8e0`):** Market context/switcher, landed-cost DDP/DDU/IOSS pricing quote, global customs tracker, batch transparency, gift cards, consent logs, DSAR self-serve export/delete, loyalty, subscriptions, wholesale catalog/RFQ, label generator preview, and FX margin simulator.
- **International Storefront & Admin UI (`d7d7e8d`):** `MarketSwitcher.tsx` (live `ar` `dir="rtl"`), GDPR/DPDP/CCPA `ConsentBanner.tsx`, `/transparency/[batchCode]`, `/track/[code]`, `/privacy/dashboard`, `/privacy/vendors`, `/gift-cards`, `/gifting/corporate`, `/account/loyalty`, `/account/subscriptions`, `/wholesale`, and `/admin/international`.
- **Master Spec (`ac8be7a`):** Published `docs/RANAJI_Complete_System_Spec_v1_v2_2026-12-20.md`.

---

## [1.0.0] — 2026-12-20 (`India Pilot FINAL`)

**Verification:** `32` dual-DB models · `64` compiled routes · `15/15 × 2` passing smoke tests.

### Added
- **Platform Elevation (`4176216`):** Dynamic DB coupons (`MEWAR10`, `FESTIVE150`), waitlist, moderated reviews, support tickets, assistant feedback, `<100 L/month` capacity meter, pincode serviceability checker, dilution calculator, sticky mobile bar, format comparison, 3D hotspots/presets, `Cmd+K` search, GST invoice view, active device sessions, bulk QR CSV export, batch-to-order links, stale hold expiry, error/loading/404 boundaries, and dynamic `opengraph-image.tsx`.
- **Documentation (`ab4b6c2`, `6f471ec`):** Published `UI_UX_AND_FEATURE_ENHANCEMENTS_2026-12-20.md` and `RANAJI_Digital_Platform_PRD_v1.0_FINAL_2026-12-20.md`.

---

## [0.9.0] — Foundation (`2f82d50` → `dc3f4d1`)

### Added
- Next.js 15 App Router scaffold, dual SQLite/PostgreSQL Prisma schema, seed scripts, and core API modules (`5c757c4`).
- Initial Modern Mewar design system, WebGL 3D bottle hero, and public brand pages (`a7096f9`).
- Cart, checkout, HMAC-SHA256 webhook flow, JWT account portal, hospitality enquiry, and QR traceability (`b530031`).
- Admin console, SEO/GEO metadata, smoke tests, README, and offline-safe typography (`dc3f4d1`).
