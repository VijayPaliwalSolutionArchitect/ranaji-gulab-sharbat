# RANAJI Gulab Sharbat — UI/UX Updates & Extended Feature Roadmap

**Date:** 2026-12-20  
**Project:** `ranaji-gulab-sharbat` (Digital Brand & Commerce Platform)  
**Baseline Status:** End-to-end MVP (`v0.9`) built and verified on Next.js 15 App Router, React Three Fiber, Prisma (`SQLite` local / `PostgreSQL` prod schema mirror), 53 routes, and 10/10 passing smoke tests.

> **Guiding Principle:** Preserve RANAJI's *Modern Mewar Luxury* restraint and honest pilot discipline (`<100 L/month` capacity, no fabricated reviews or health claims, trademark clearance pending). Every enhancement below upgrades craft, trust, conversion, or operational rigor without adding bloat.

---

## 1. Current Baseline Snapshot (Already Built)

- **Storefront & Storytelling:** `/`, `/shop`, `/product/[slug]`, `/our-story`, `/making`, `/recipes` + detail, `/gifting`, `/journal` + detail, `/search`, `/faq`, `/contact`, and disclosure/legal pages.
- **3D Experience:** Procedural `LatheGeometry` WebGL Chaitri Gulab bottle (`src/components/Bottle3D.tsx`) with canvas-drawn label texture, offline `<Lightformer>` lighting, rose petals, rotate controls, reduced-motion handling, and SVG fallback (`BottleFallback.tsx`).
- **Themes & Language:** Light/Dark toggle and EN/HI UI switcher.
- **Commerce & Payments:** Slide-out cart drawer + `/cart`, coupon `MEWAR10`, server-side quote (`/api/cart/quote`), atomic stock reservation (`/api/orders`), order status state machine, and HMAC-SHA256 verified idempotent webhook inbox (`mock` adapter ready for `razorpay`).
- **Auth & Security:** Short-lived HS256 JWT + rotating SHA-256-hashed `HttpOnly` refresh cookies with family reuse detection, `scrypt` password hashing, CSRF origin checks, rate limiting, CSP headers, and `/account` portal.
- **Traceability & Assistant:** `/trace` camera/upload/manual QR lookup (`BarcodeDetector` → `jsQR` fallback) with `VALID` / `EXPIRED` / `RECALLED` / `REVOKED` / `UNKNOWN` states; grounded `Ask RANAJI` assistant with safety escalations and owner-only order checks.
- **Operations & SEO:** `/hospitality` enquiry form, `/admin` RBAC console (Overview, SKUs, Orders, Batches/QR, Hospitality CRM, KB/Escalations), `sitemap.xml`, `robots.txt`, `public/llms.txt`, and JSON-LD.

---

## 2. Priority Legend

| Tier | Meaning |
|---|---|
| **P0** | Must-have before taking live commercial payments |
| **P1** | High-impact UI/UX polish & conversion lifts for first 90 days |
| **P2** | Extended operational, CRM & growth capabilities (Release 1.5–2) |
| **P3** | Scale, internationalisation & experiential innovation |

---

## 3. Part A — UI/UX Updates & Visual Craft Enhancements

### 3.1 Hero, 3D Bottle & Motion (`src/components/Bottle3D.tsx`, `HomeClient.tsx`)
- **[P0] Swap Procedural Bottle for Blender `.glb/.gltf` Twin:** Support `glbUrl` prop with Draco/Meshopt compression, KTX2/WebP label textures matching the final physical glass, cap embossing, tamper-evident neck seal, and true liquid meniscus refraction.
- **[P1] Scroll-Linked Storytelling Chapters:** Add subtle GSAP/Framer Motion scroll choreography transitioning the 3D bottle between camera angles (Front Label → Neck Seal/Cap → Batch QR Back View → Pour Ritual close-up) with zero scroll-jacking.
- **[P1] Interactive 3D Hotspots:** Optional toggleable pins on the bottle (*Chaitri Gulab Aroma*, *Tamper-Evident Seal*, *Batch QR Code*, *Net Quantity*) that open crisp glassmorphism callout cards on click/focus.
- **[P1] Real Photography Art Direction:** Replace SVG placeholders on `/our-story`, `/making`, `/recipes`, `/gifting`, and `/shop` cards with art-directed real photography (brass tumblers, chilled rose milk pour, ice refraction, Kishorebhai workshop, Nathdwara context) served via `next/image` (AVIF/WebP + blur placeholders).
- **[P2] Low-Power / Battery-Aware WebGL Degradation:** Auto-detect software renderers (`SwiftShader`), low GPU memory, or `saveData` mode to serve an ultra-crisp static WebP poster while keeping interactive rotate-frame sprites optional.

### 3.2 Design System, Typography & Themes (`globals.css`, `layout.tsx`)
- **[P1] Self-Hosted Variable Fonts:** Bundle `Cormorant Garamond`, `Plus Jakarta Sans`, and `Noto Sans Devanagari` via local `.woff2` files in `public/fonts/` so builds stay 100% offline-safe **and** Hindi/Devanagari (`मेवाड़ का गुलाब शरबत`, `राणाजी`) renders with bespoke luxury typography.
- **[P1] Full Bilingual Content Coverage (`en` / `hi`):** Currently `i18n.ts` covers top navigation, announcement strip, hero copy, and common buttons. Extend locale dictionaries and DB fields (`titleHi`, `descriptionHi`, `ingredientsHi`) across Shop, Product Detail, Making, Recipes, Trace, Checkout, Footer, and Legal summaries, persisting locale in a cookie for SSR parity (no flash of English).
- **[P1] Dark-Mode Contrast Audit:** Verify every badge (`Pilot Open`, `Coming Soon`, `VALID`/`RECALLED` alerts, form helper text, checkout warnings) passes WCAG 2.2 AA (`≥4.5:1` text, `≥3:1` UI borders) in both Light Ivory and Dark Plum modes.
- **[P2] Subtle Mewar Botanical Micro-Textures:** Introduce ultra-light SVG watermark borders/jali motifs on section dividers and gift-box preview cards (kept `<4%` opacity to preserve restraint).

### 3.3 Shop, Product Detail & Checkout UX (`ShopClient.tsx`, `/product/[slug]`, `/cart`, `/checkout`)
- **[P1] Visual Nutrition & Serving Ratio Card:** Once lab-verified, replace prose blocks on `/product/[slug]` with an interactive FSSAI-style Nutrition Facts table + interactive **Dilution Calculator** (*"Making for 2 / 4 / 8 guests?"* → shows exact ml of concentrate + water/milk + ice estimate).
- **[P1] Pincode Serviceability Checker:** Inline PIN code input on Product Detail & Cart showing estimated dispatch window, cold/glass packaging notice, and COD/prepaid eligibility before entering checkout.
- **[P1] Sticky Mobile Add-to-Bag Bar:** Compact fixed bottom bar on `/product/[slug]` (mobile only) displaying selected SKU price and primary CTA once the main button scrolls out of view.
- **[P1] Checkout UX Refinements:**
  - Saved-address selector chips for signed-in customers (pre-filled from `/api/account/addresses`).
  - Step indicator (*1. Contact & Address → 2. Review & GST → 3. Secure Payment*).
  - Inline GST invoice checkbox (*"Need a GST Tax Invoice?"* → GSTIN + Business Name fields).
  - Gift message card toggle when a `GIFT_SET` SKU is in the bag.
  - Skeleton loading states for quote recalculation and instant coupon validation feedback (with clear minimum-order hint).
- **[P1] Quick-View & Size Comparison Drawer:** Side-by-side comparison modal (`100 ml Discovery` vs `500 ml Flagship` vs `1 L Hospitality`) showing indicative servings and glass weight.

### 3.4 Bottle Traceability & Assistant UX (`/trace`, `AssistantWidget.tsx`)
- **[P1] Guided Camera Scan Frame:** Overlay a Mewar gold corner-reticle HUD, torch/flashlight toggle (where supported), live camera permission recovery help, and haptic/visual pulse on successful QR decode.
- **[P1] Visual Batch Authenticity Timeline:** Render decoded batch data as a clean step timeline (*Prepared → Quality Checked → Sealed & Coded → Released*) with downloadable public batch summary card.
- **[P1] Assistant Streaming, Feedback & Handoff:**
  - Thumbs-up / thumbs-down feedback buttons wired to `ChatMessage.feedback`.
  - Direct *"Continue on WhatsApp / Create Support Ticket"* escalation button whenever `escalated === true`.
  - Rich markdown rendering for links, bold values, and bullet lists instead of raw `**Paid**` text inside bubbles.
  - Keyboard `Escape` to close, focus trapping inside the dialog, and persistent history across reloads.

### 3.5 Admin Console UX (`/admin`)
- **[P1] Split `/admin` into Nested Routes + Sidebar Layout:** Move single-page tabs to `/admin`, `/admin/inventory`, `/admin/orders`, `/admin/batches`, `/admin/hospitality`, `/admin/knowledge`, `/admin/customers`, `/admin/reports`, and `/admin/audit` with breadcrumbs, URL-persisted filters, and responsive mobile drawer.
- **[P2] Visual Charts & Low-Stock Banners:** Add Recharts/SVG sparklines for daily orders, revenue, stock burn vs `<100 L/month` cap, trace scans by batch, and hospitality funnel conversion.
- **[P2] Rich Confirmation Modals & Undo Toasts:** Guard destructive/high-risk actions (batch `RECALLED`, stock override, refund approval, role changes) with explicit reason inputs and confirmation modals.

### 3.6 Global Shell, Performance & Accessibility
- **[P1] Command / Instant Search Modal (`Cmd+K` / `Ctrl+K`):** Upgrade the header search icon into an instant debounced modal searching Products, Recipes, Journal, and FAQs with keyboard navigation.
- **[P1] Custom `not-found.tsx`, `error.tsx` & `loading.tsx`:** Mewar-themed 404/error pages and route-level skeletons across Shop, Product, Account, and Admin.
- **[P1] Automated Accessibility & Overflow CI:** Add Playwright + `@axe-core/playwright` checks testing 360px, 390px, 768px, 1280px, and 1440px viewports plus keyboard-only checkout and assistant navigation.
- **[P2] Open Graph Dynamic Images (`opengraph-image.tsx`):** Generate branded Burgundy & Gold preview cards per Product, Recipe, and Journal post for WhatsApp/Instagram/LinkedIn sharing.

---

## 4. Part B — Extended Features & Functionalities (Add-Ons)

### 4.1 Payments, Billing & GST Compliance
- **[P0] Complete Live Razorpay Integration:** Wire Razorpay Checkout JS SDK, server-side signature verification (`x-razorpay-signature`), automated refund API (`POST /api/admin/orders/[id]/refund`), and payment reconciliation tab in `/admin`.
- **[P0] Dynamic Coupon & Promotions Engine:** Move hardcoded `MEWAR10` into a Prisma `Coupon` model (code, type `%`/`flat`, min order, usage cap, per-user cap, expiry, active toggle, eligible SKUs).
- **[P1] Automated GST Tax Invoice PDF:** Generate downloadable CGST/SGST/IGST PDF invoices (with HSN code, legal entity, FSSAI numbers, order number, and QR link to `/trace`) emailed on payment confirmation and downloadable from `/account/orders/[id]`.
- **[P1] Waitlist / "Notify Me" Stock Alerts:** Capture email/phone opt-ins on out-of-stock or `COMING_SOON` SKUs (`100 ml Discovery`, `Khas`) and notify automatically when stock is replenished in `/admin`.

### 4.2 Inventory, Shipping & Supply Chain
- **[P0] Live Monthly Capacity Meter:** Track cumulative litres sold/reserved in the current calendar month against Kishorebhai's configured cap (e.g., `100 L/month`) and automatically pause retail orders or flip to waitlist when threshold is hit.
- **[P1] Shipping Aggregator Integration (Shiprocket / Delhivery):** Real-time rate & serviceability lookup, AWB label generation, pickup scheduling, and tracking webhook syncing `Dispatched` / `Delivered` events + tracking URLs to Customer Orders.
- **[P1] Reservation Expiry Cron Job:** Automatically release `PendingPayment` inventory reservations older than e.g. 20 minutes (so abandoned checkouts never lock scarce pilot bottles!).
- **[P1] Batch-to-Order Allocation:** Link dispatched order items to specific `Batch` IDs so in a recall event, the system knows **exactly which customers** received affected bottles and can send targeted notices.
- **[P2] Supplier Procurement & COGS Tracking:** Add `Supplier`, `PurchaseReceipt`, and unit-cost fields to track real landed COGS (`sharbat/L`, bottle, cap, label, box, freight, breakage) and show live gross margin per SKU in `/admin`.

### 4.3 Security, Auth & Account Lifecycle
- **[P0] Real Email Verification & Password Reset Flows:** Connect Resend / AWS SES / Postmark with SPF/DKIM/DMARC; add `/verify-email` and `/reset-password` token-redemption UI + API endpoints (consuming `PasswordResetToken`).
- **[P0] Redis-Backed Rate Limiting:** Swap in-memory `Map` in `src/server/rate-limit.ts` for Redis / Upstash so rate limits hold across multi-instance serverless deployments.
- **[P1] Admin MFA / TOTP (2FA):** Enforce authenticator-app TOTP (or passkey/WebAuthn) for `ADMIN` and `OPERATOR` accounts before unlocking refunds, recalls, or PII exports.
- **[P1] Granular RBAC Permissions Matrix:** Expand beyond 3 roles (`CUSTOMER`, `OPERATOR`, `ADMIN`) to PRD v1.0 roles (*Store Manager, Content Editor, Fulfilment Operator, Finance Operator, B2B Sales, Read-Only Auditor*) with permission checks per endpoint.
- **[P1] Account Data Export & Deletion (DPDP Act Readiness):** Self-service profile export (JSON), explicit marketing consent ledger (`CustomerConsent` timestamps), and account deletion/anonymisation workflow retaining only legally required GST order records.
- **[P1] Active Sessions / Device Manager:** Show active refresh-token sessions (`deviceLabel`, last used, created date) inside `/account/security` so customers can revoke individual devices.

### 4.4 Traceability & Anti-Counterfeit Depth
- **[P1] Bulk QR Token Issuance & Print-Ready CSV/PDF Export:** Generate unique per-bottle opaque tokens in batches of 50–500, export print-ready sheet PDFs (label printer sizes) or CSVs, and activate tokens only once packed & QC-passed.
- **[P1] Batch QC Document Vault:** Attach private lab reports, COA certificates, and stability tests to a `Batch` (stored in S3/Azure Blob/R2), exposing only approved public summaries on `/trace`.
- **[P2] GS1 Digital Link & Retail EAN-13 Separation:** Support both first-party opaque QR tokens and formally allocated GS1 GTIN/EAN-13 barcodes once registered.
- **[P2] Anomaly Detection on Repeated Scans:** Flag suspiciously high scan spikes (e.g., 50+ scans of one single-bottle token across cities) inside `/admin` as potential label duplication alerts.

### 4.5 Hospitality CRM, Reviews & Growth Loops
- **[P1] Full Hospitality CRM Pipeline & Quotes:** Expand `/admin/hospitality` into a Kanban/table pipeline (`NEW → CONTACTED → SAMPLE_SENT → TASTING → TRIAL → CONVERTED → CLOSED`) with follow-up reminders, assigned owners, tasting feedback forms, downloadable B2B quote PDFs, and CSV export (PII-masked by default).
- **[P1] Verified Post-Delivery Reviews & Testimonials:** Automated opt-in review request 5 days after `Delivered`, linking review to real `OrderItem` (`verifiedPurchase: true`), explicit display-name permission, profanity/claim moderation queue, and publication to Product pages.
- **[P1] Multi-Channel Transactional Notifications:** Email (order confirmed, dispatched, delivered, recall alert), opt-in WhatsApp Business click-to-chat / Cloud API updates, and DLT-registered SMS templates (India) with delivery/bounce logs.
- **[P2] CMS Page & Block Builder:** Move hardcoded copy on `/`, `/our-story`, `/making`, and legal pages into versioned CMS blocks with Draft → Preview → Publish → Rollback workflow so editors can update announcements, banners, recipes, and journal posts without redeployment.
- **[P2] Gift Cards, Subscriptions & Refill Reminders:** Optional opt-in replenishment reminders and curated festival bundle builder (`Chaitri Gulab + Brass Glass + Card`).
- **[P2] Referral & B2B Distributor Portal:** Post-validation gated B2B login with tiered volume pricing, MOQ rules, invoice statements, and repeat-order shortcuts.

### 4.6 Assistant & AI Knowledge Base Upgrades
- **[P1] Vector / Hybrid Semantic Retrieval (pgvector):** Upgrade keyword scoring in `src/server/modules/assistant.ts` to hybrid BM25 + embeddings on PostgreSQL `pgvector` for paraphrased English & Hinglish/Hindi questions (*"kya isme cheeni hai?"*).
- **[P1] Evaluation Harness & Unanswered-Question Queue:** Track a golden test set of 50+ safety, allergen, serving, and policy queries; flag low-confidence answers into `/admin/knowledge` with one-click *"Turn into approved FAQ"*.
- **[P2] Direct Support Ticket Creation:** Allow the assistant to open a structured `SupportTicket` linked to the customer's authenticated order when escalated.

### 4.7 Analytics, Observability & DevOps
- **[P1] Server-Side Funnel Analytics:** Instrument PRD §19 events (`view_item`, `add_to_cart`, `begin_checkout`, `purchase`, `trace_scan`, `assistant_question`, `hospitality_enquiry`, `newsletter_opt_in`) with server-side purchase deduplication and optional privacy-friendly analytics (Plausible / PostHog / GA4 consent-gated).
- **[P1] Observability & Error Tracking:** Structured JSON logging with correlation IDs, Sentry error tracking, OpenTelemetry traces, `/api/health` readiness endpoint checking DB connectivity, and uptime alerts.
- **[P1] CI/CD Pipeline & Automated Testing:** GitHub Actions running `prisma generate`, `tsc --noEmit`, ESLint, `next build`, Playwright E2E tests (desktop + mobile 360px), `npm audit`, and automated PostgreSQL migration dry-runs on every PR.
- **[P2] Automated Backups & Restore Drills:** Daily encrypted PostgreSQL backups to object storage with quarterly restore verification.

---

## 5. Recommended Phased Roadmap

| Phase | Focus | Key Deliverables | Est. Effort | Gate / Dependency |
|---|---|---|---|---|
| **Phase 1 — Pre-Launch Hardening** | P0 commercial & security readiness | Live Razorpay + refunds, DB `Coupon` engine, monthly capacity auto-cap, email verification/reset, Redis rate limiter, GST invoice PDF, batch-to-order link, real label facts | 2–3 weeks | Entity, FSSAI, CA GST/HSN, Razorpay keys, lab shelf-life |
| **Phase 2 — Flagship Craft & UX** | P1 luxury polish & conversion | Blender `.glb` 3D bottle, real photography, self-hosted Hindi/English fonts, full HI translations, dilution calculator, pincode checker, sticky mobile bar, Shiprocket integration, verified reviews | 2–3 weeks | Physical bottle, label dieline, photo shoot |
| **Phase 3 — Operations & CRM** | P1–P2 operator scale | Split `/admin` sidebar routes + analytics charts, admin MFA, granular RBAC, bulk QR PDF print generator, hospitality Kanban + quotes, WhatsApp/email notifications, support tickets | 2–3 weeks | First 50–100 pilot orders |
| **Phase 4 — Growth & Intelligence** | P2–P3 expansion | Hybrid `pgvector` bilingual assistant, CMS block builder, COGS/margin dashboard, B2B distributor portal, referral/gifting/subscriptions, export-market workflows | 3–4 weeks | Proven repeat demand & >100 L/month capacity |

---

## 6. Measurable Success Criteria

- **Performance:** LCP ≤ 2.5s, CLS < 0.1, INP < 200ms on mid-tier Android phones even when WebGL loads lazily.
- **Accessibility:** Zero critical/serious Axe violations; full keyboard flow across Shop, Checkout, Trace, and Assistant in both Light and Dark themes.
- **Reliability & Security:** 100% idempotent webhook processing, zero oversold orders under concurrent reservation tests, zero high/critical dependency vulnerabilities, and tested backup restores.
- **Business KPIs:** Product → Add-to-Bag conversion, Checkout completion rate, Repeat-purchase rate, Trace scan success rate, Assistant resolution vs escalation rate, and Hospitality Enquiry → Tasting → Paid Account conversion.

---

*Companion doc: see [README.md](./../README.md) and [RANAJI_Digital_Platform_PRD_v0.9.md](./RANAJI_Digital_Platform_PRD_v0.9.md).*
