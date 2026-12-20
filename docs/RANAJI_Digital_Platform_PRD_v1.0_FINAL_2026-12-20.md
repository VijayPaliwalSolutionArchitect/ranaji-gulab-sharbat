# RANAJI Digital Brand & Commerce Platform — Final PRD (v1.0)

| Field | Value |
|---|---|
| **Document ID** | `RNJ-PRD-v1.0-FINAL` |
| **Date** | `2026-12-20` |
| **Brand Concept** | **RANAJI** (Working name · *मेवाड़ का गुलाब शरबत* · trademark clearance pending) |
| **Repository** | `https://github.com/VijayPaliwalSolutionArchitect/ranaji-gulab-sharbat` |
| **Baseline Commit** | `4176216` (`main`) |
| **Status** | Built, Double-Tested (`15/15 × 2`), Ready for Stakeholder Review & Manual QA |
| **Supersedes** | `RANAJI_Digital_Platform_PRD_v0.9.md` / `.docx` |

---

## 1. Taxonomy & Conventions

Every requirement, route, API, model, and test case in this document uses a stable taxonomy ID for easy review sign-off and bug tracking:

| Prefix | Domain |
|---|---|
| `UX-*` | Visual design, 3D hero, themes, i18n, accessibility |
| `CAT-*` | Catalog, products, SKUs, recipes, journal, search |
| `COM-*` | Cart, dynamic coupons, checkout, orders, payments, invoices |
| `INV-*` | Inventory, reservations, capacity caps, shipping PIN checks |
| `SEC-*` | Authentication, JWT rotation, reuse detection, RBAC, CSRF |
| `TRC-*` | Batch traceability, opaque QR tokens, camera scanner, recalls |
| `AST-*` | Grounded AI product assistant, guardrails, feedback, tickets |
| `CRM-*` | Hospitality enquiries, waitlist, moderated reviews, support |
| `ADM-*` | Operations console, audit logs, CSV exports, analytics |
| `QA-*` | Verification & manual acceptance test cases |

---

## 2. Executive Summary

RANAJI is a mobile-first digital brand and pilot e-commerce platform for **Chaitri Gulab** rose sharbat concentrate originating in **Nathdwara, Mewar, Rajasthan** (family manufacturer partner: **Kishorebhai Mukutwala**).

The platform combines:
1. An interactive **real WebGL 3D bottle hero** with hotspots, view presets, and graceful fallback.
2. Honest editorial storytelling across Product, Our Story, Making, Recipes, Gifting, and Journal.
3. A capacity-aware **small-batch commerce engine** (`<100 L/month`) with server-side quoting, DB-backed coupons, atomic stock reservations, 20-minute stale hold expiry, and HMAC-verified idempotent webhooks.
4. Enterprise-grade **JWT authentication** with rotating SHA-256-hashed `HttpOnly` refresh cookies, **reuse-detection family revocation**, and per-device session management.
5. **First-party opaque QR bottle traceability** with camera scanning (`BarcodeDetector` → `jsQR` fallback), image upload, manual lookup, recall advisories, and bulk print CSV export.
6. A **grounded product assistant (`Ask RANAJI`)** strictly anchored in approved knowledge documents, with safety escalations, authenticated order checks, feedback buttons, and one-click ticket creation.
7. A **full operations console (`/admin`)** with live monthly capacity meter, visual scan analytics, batch-to-order recall linkage, coupon engine, review moderation, support tickets, waitlist, hospitality CRM, and audit logs.

### Technology Architecture
- **Frontend & Backend:** Next.js `15.5.x` App Router, React `19`, TypeScript (strict), Tailwind CSS `v4`, modular monolith (`src/server/modules/*`).
- **3D Engine:** Three.js `0.175`, React Three Fiber `9`, Drei `10` (offline `<Lightformer>` studio reflections; zero external HDR CDN fetches).
- **ORM & Databases:** Prisma `6.19` with **dual schema parity**:
  - Local dev: **SQLite** (`prisma/schema.prisma`, `file:./dev.db`)
  - Production: **PostgreSQL** (`prisma/schema.postgresql.prisma`, identical 32 models & integer-paise money columns)
- **QR / Validation / Auth:** `qrcode`, `jsqr`, `zod`, `jose` (HS256 JWT), Node built-in `crypto.scrypt` + HMAC-SHA256.
- **Note on PRD v0.9 ASP.NET Core option:** `.NET SDK` is not installed on the target development workstation. Implementing the modular monolith in Next.js App Router satisfies the exact REST contract, security posture, and SQLite→PostgreSQL requirement in a single deployable repo.

---

## 3. Business Constraints & Integrity Guardrails

All business facts from PRD v0.9 remain strictly enforced in copy, UI labels, and server logic:

| Constraint | Platform Enforcement |
|---|---|
| Manufacturer price ₹800–₹1,100/L (inclusions TBC) | No fabricated cost/margin claims published |
| Shelf life 6–12 months (supplier range) | Marked *pending stability validation* on Product & Trace pages |
| Current formulation contains added sugar | Prominently disclosed on Product, Food Info, and Assistant KB |
| Private-label rights agreed in principle | Supplier agreement & FSSAI licence refs marked pending |
| Capacity **below 100 L/month** | Live capacity meter (`/api/capacity`), stock caps, `maxPerOrder` limits, waitlist |
| `₹999 / 500 ml` is a test hypothesis | Labeled *Indicative · Test hypothesis* on Shop/Product/Invoices |
| `RANAJI` trademark pending | Marked *Working concept* in footer, metadata, legal, and invoices |
| No fake social proof / health claims | Zero fabricated approved reviews; Assistant blocks all medical/therapeutic claims |

---

## 4. Personas & Role Taxonomy

| Persona / Role | Enum | Capabilities |
|---|---|---|
| **Guest Visitor** | — | Browse, 3D explore, recipes, search (`⌘K`), trace bottles, ask assistant (public KB), hospitality enquiry, waitlist, guest checkout |
| **Retail Customer** | `CUSTOMER` | Guest capabilities + account portal, saved addresses, order history, GST tax invoice PDF, active device session revocation, owner-only assistant order lookup, review submission |
| **Operations Operator** | `OPERATOR` | Customer capabilities + `/admin` access (SKUs, stock caps, orders, batch/QR, coupons, reviews moderation, tickets, waitlist, hospitality CRM, KB) |
| **Owner / Super Admin** | `ADMIN` | Full `/admin` access, audit logs, recall controls, privileged operations |

---

## 5. Design System, 3D Hero & UX (`UX-*`)

| ID | Feature | Location | Details |
|---|---|---|---|
| `UX-01` | **Modern Mewar Luxury Tokens** | `src/app/globals.css` | Light theme (warm ivory `#fbf8f2`, burgundy `#541c2a`, rose `#b95e70`, antique gold `#b58a4a`) + Dark theme (royal plum `#180b10`, champagne `#f5ebdf`, gold `#d5ab66`) |
| `UX-02` | **Bilingual UI Switcher** | `src/lib/i18n.ts`, `SiteHeader.tsx` | Instant `EN` / `हिं` toggle persisted in `localStorage` |
| `UX-03` | **Offline-Safe Typography** | `src/app/layout.tsx`, `globals.css` | Build never fetches Google Fonts at compile time; luxury serif/sans fallback stack + runtime non-blocking stylesheet |
| `UX-04` | **Real WebGL 3D Bottle Hero** | `src/components/Bottle3D.tsx` | `LatheGeometry` glass decanter, translucent ruby-rose liquid, antique gold cap/collar seal, curved canvas-drawn Mewar label texture, orbiting rose petals, contact shadow |
| `UX-05` | **Interactive 3D Hotspots & Presets** | `src/components/Bottle3D.tsx` | `Hotspots` toggle revealing 4 clickable pins (*Cap & Seal*, *Concentrate*, *Compliance Label*, *Batch QR*), plus `Front` / `Side` / Left / Right buttons |
| `UX-06` | **GLB Hook & Fallback** | `Bottle3D.tsx`, `BottleFallback.tsx` | `glbUrl` prop reserved for physical-pack Blender GLB swap; WebGL error boundary + capability detection renders crisp SVG fallback; honours `prefers-reduced-motion` |
| `UX-07` | **Global Quick Search (`⌘K` / `Ctrl+K`)** | `src/components/CommandSearch.tsx` | Debounced live modal searching Products, Recipes, Journal, and Approved FAQs; `Escape` closes |
| `UX-08` | **Resilience & Social States** | `not-found.tsx`, `error.tsx`, `loading.tsx`, `opengraph-image.tsx` | Branded 404, error boundary, skeleton loader, and dynamic `1200×630` Burgundy & Gold PNG OpenGraph card |
| `UX-09` | **Accessibility & Responsive Grid** | Global | Responsive from `360px` upward, visible focus rings, semantic HTML, ARIA dialog/status labels, sticky mobile Add-to-Bag bar on Product Detail |

---

## 6. Complete Page & Route Taxonomy (28 Page & Metadata Routes)

### 6.1 Public Storefront & Content
| Route | Purpose |
|---|---|
| `/` | Home: 3D hero, signature pour story, serving rituals, featured pilot SKUs, transparency cards, recipes preview, hospitality CTA, proof policy banner |
| `/shop` | Collection catalog with `All` / `Open for Pilot` / `Coming Soon` filter tabs, stock counts, coupon hint |
| `/product/[slug]` | Full PDP: format picker, interactive **Serving/Dilution Estimator**, **PIN Code Checker**, **Format Comparison Modal**, Waitlist form (coming-soon items), latest batch badge, ingredients/storage/shelf-life disclosures, **Moderated Reviews**, sticky mobile Add-to-Bag |
| `/our-story` | Origin story & Kishorebhai Mukutwala maker partner placeholder |
| `/making` | 4-stage transparent making flow & launch verification gates |
| `/gifting` | Mewar Hospitality Gift Box landing & bulk/corporate enquiry CTA |
| `/recipes` & `/recipes/[slug]` | Water, Milk, and Spritz serves with Recipe JSON-LD |
| `/journal` & `/journal/[slug]` | Editorial articles (small-batch philosophy & QR transparency) |
| `/search` | Dedicated full-page search view |
| `/faq` | Approved KB documents rendered as accordions with `FAQPage` JSON-LD |
| `/contact` | Support info + live **Support Ticket** submission form |
| `/hospitality` | B2B tasting-kit enquiry form with consent & `HSP-*` reference code |
| `/trace` | Camera scan (`BarcodeDetector` → `jsQR`) with gold reticle HUD, QR image upload, manual code lookup, demo QR preview, 4-step **Batch Authenticity Timeline**, Print Summary |

### 6.2 Legal & Compliance Disclosures
`/food-information` · `/shipping` · `/returns-refunds` · `/privacy` · `/terms`

### 6.3 Commerce, Auth, Account & Operations
| Route | Access | Purpose |
|---|---|---|
| `/cart` | Public | Server-quoted bag with dynamic coupon application (`MEWAR10`, `FESTIVE150`) |
| `/checkout` | Guest / Auth | 3-step checkout, saved-address chips, optional GST invoice fields, gift card message, atomic stock reservation, mock HMAC-verified payment simulation |
| `/order-confirmation` | Public | Confirmation screen reflecting verified `paid` vs `failed` webhook outcome |
| `/login` · `/register` · `/forgot-password` | Public | Auth lifecycle with seeded review account hints |
| `/account` | Auth | Orders list, saved addresses CRUD, **Active Device Sessions Manager** (per-device revoke), Logout All Sessions |
| `/account/orders` | Auth | Redirects cleanly to `/account` |
| `/account/orders/[id]` | Owner / Admin | Line snapshots, shipping address, status timeline, Tax Invoice button |
| `/account/orders/[id]/invoice` | Owner / Admin | Print-to-PDF **GST Tax Invoice** summary with HSN/GST%, batch link, gift note |
| `/admin` | `ADMIN` / `OPERATOR` | 9-tab Console + live **Monthly Capacity Meter**: Overview (KPIs + scan chart + audit log), Inventory, Orders (+ batch link & release expired holds), Batches & QR (+ bulk `+10 QR CSV`), Coupons, Hospitality (+ PII-masked CSV export), Reviews Moderation, Tickets & Waitlist, Assistant KB & Escalations |

### 6.4 Metadata & Discovery
`/sitemap.xml` · `/robots.txt` · `/opengraph-image` · `/llms.txt`

---

## 7. Functional Requirements Matrix

| ID | Module | Requirement | Status |
|---|---|---|---|
| `CAT-01` | Catalog | Products, SKUs, inventory caps & `COMING_SOON` flags served live from DB | Implemented |
| `CAT-02` | Product | Interactive Serving/Dilution Estimator (`water`/`milk`/`spritz`, 2–12 guests) | Implemented |
| `CAT-03` | Product | Format Comparison modal (`100 ml` vs `500 ml` vs Gift Box) | Implemented |
| `INV-01` | Capacity | Live monthly litres calculation vs `100 L/month` pilot cap (`/api/capacity`) | Implemented |
| `INV-02` | Shipping | Indian 6-digit PIN serviceability & ETA zones (`/api/shipping/check`) | Implemented |
| `INV-03` | Stock | Atomic DB transaction `available` → `reserved` → commit/release preventing overselling | Implemented |
| `INV-04` | Expiry | 20-minute `expiresAt` reservation hold + `/api/admin/orders/expire-stale` cleanup | Implemented |
| `COM-01` | Cart | Guest cart (`localStorage`) + safe server merge on login/register | Implemented |
| `COM-02` | Quote | Authoritative server-side subtotal, GST extraction, discount & shipping calculation | Implemented |
| `COM-03` | Coupons | DB-backed `Coupon` engine (`PERCENT` / `FLAT`, min order, max cap, usage limit, toggle) | Implemented |
| `COM-04` | Orders | Full state machine (`PendingPayment` → `Paid` → `Processing` → `Dispatched` → `Delivered` + `PaymentFailed`/`Cancelled`/`RefundPending`/`Refunded`) | Implemented |
| `COM-05` | Payments | Provider abstraction (`mock` / `razorpay`), HMAC-SHA256 verification, idempotent `WebhookInboxEvent` deduplication | Implemented |
| `COM-06` | Invoice | Printable GST invoice summary with optional `gstBusinessName`, `gstin`, `giftMessage`, `batchCodeAssigned` | Implemented |
| `SEC-01` | Auth | Short-lived HS256 JWT (15m) + rotating opaque refresh token (14d, SHA-256 hashed) in `HttpOnly`, `SameSite=Lax` cookies | Implemented |
| `SEC-02` | Reuse | Presenting a revoked refresh token revokes the entire `familyId` + logs `REUSE_DETECTED` audit event | Implemented |
| `SEC-03` | Sessions | View active device sessions & revoke individual session or all sessions | Implemented |
| `SEC-04` | Hardening | `crypto.scrypt` password hashing, CSRF origin verification, rate limiting, CSP & security headers, RBAC | Implemented |
| `TRC-01` | QR | First-party opaque tokens stored hashed; zero personal/mutable data in QR payload | Implemented |
| `TRC-02` | Scanner | Capability-detected `BarcodeDetector` → `jsQR` fallback + image upload + manual entry | Implemented |
| `TRC-03` | States | Explicit `VALID`, `EXPIRED`, `RECALLED`, `REVOKED`, `UNKNOWN` responses + scan analytics | Implemented |
| `TRC-04` | Bulk QR | Issue up to 50 opaque tokens per call + print-ready CSV export | Implemented |
| `TRC-05` | Recall | Admin recall confirmation prompt propagates to all batch tokens + batch-to-order link | Implemented |
| `AST-01` | Grounding | Retrieves strictly from `APPROVED` `KnowledgeDocument` entries with clickable citations | Implemented |
| `AST-02` | Safety | Hard guardrail escalates allergen/medical/health-claim/recall questions (`SAFETY_ESCALATION`) | Implemented |
| `AST-03` | Privacy | Order lookup queries require signed-in session + owner check | Implemented |
| `AST-04` | Feedback | Thumbs-up / thumbs-down feedback persistence + inline Escalate-to-Ticket button | Implemented |
| `AST-05` | LLM Ready | Optional server-side OpenAI integration (`AI_PROVIDER=openai`); API key never sent to browser | Implemented |
| `CRM-01` | Hospitality | B2B tasting-kit enquiry form (`HSP-*` refs) + pipeline status management + PII-masked CSV | Implemented |
| `CRM-02` | Waitlist | Release/out-of-stock email+city waitlist opt-in (`POST /api/waitlist`) | Implemented |
| `CRM-03` | Reviews | Customer review submission with `verifiedPurchase` check; always enters `PENDING` moderation queue | Implemented |
| `CRM-04` | Support | Support tickets (`TKT-*` refs) from `/contact` or assistant escalation with status management | Implemented |
| `ADM-01` | Console | RBAC-gated 9-tab console with KPIs, capacity bar, scan chart, and immutable `AuditLog` | Implemented |

---

## 8. API Contract Inventory (44 Route Files)

### Auth & Account (14 routes)
- `POST /api/auth/register` · `POST /api/auth/login` · `POST /api/auth/refresh` · `POST /api/auth/logout` · `POST /api/auth/forgot-password` · `GET /api/auth/me`
- `GET/PATCH /api/account/profile`
- `GET/POST /api/account/addresses` · `DELETE /api/account/addresses/[id]`
- `GET /api/account/orders` · `GET /api/account/orders/[id]`
- `GET /api/account/sessions` · `DELETE /api/account/sessions/[id]` · `POST /api/account/logout-all`

### Public Catalog, Commerce & Support (19 routes)
- `GET /api/products` · `GET /api/products/[slug]` · `GET /api/search?q=`
- `GET /api/capacity` · `GET /api/shipping/check?pin=`
- `POST /api/cart/quote` · `POST /api/orders`
- `POST /api/payments/create` · `POST /api/payments/webhook` · `POST /api/payments/mock-complete` (disabled unless `PAYMENT_PROVIDER=mock`)
- `GET /api/trace/[token]` · `POST /api/trace/lookup`
- `POST /api/assistant/message` · `POST /api/assistant/feedback`
- `POST /api/hospitality/enquiries` · `POST /api/waitlist` · `GET/POST /api/reviews` · `POST /api/support/tickets` · `POST /api/newsletter`

### Admin / Operator — RBAC Protected (`401` unauth / `403` customer) (11)
- `GET /api/admin/overview`
- `GET/PATCH /api/admin/skus`
- `GET/PATCH /api/admin/orders` · `POST /api/admin/orders/expire-stale`
- `GET/POST/PATCH /api/admin/batches` · `POST /api/admin/batches/[id]/tokens`
- `GET/POST/PATCH /api/admin/coupons`
- `GET/PATCH /api/admin/hospitality`
- `GET/PATCH /api/admin/reviews`
- `GET/PATCH /api/admin/support`
- `GET/POST /api/admin/knowledge`

*(44 route handler files total across `src/app/api/`, covering 56+ HTTP method operations.)*

---

## 9. Data Model Taxonomy (32 Prisma Models)

Identical across `prisma/schema.prisma` (SQLite) and `prisma/schema.postgresql.prisma` (PostgreSQL). All money values stored as **integer paise** (`100 paise = ₹1`).

- **Identity & Security (5):** `User`, `Address`, `RefreshToken`, `PasswordResetToken`, `LoginEvent`
- **Catalog & Inventory (4):** `Product`, `ProductSku`, `InventoryLevel`, `InventoryMovement`
- **Commerce & Payments (8):** `Cart`, `CartItem`, `Order`, `OrderItem`, `OrderStatusEvent`, `Payment`, `WebhookInboxEvent`, `Coupon`
- **Batch & Traceability (3):** `Batch`, `TraceToken`, `TraceScan`
- **Assistant & Knowledge (3):** `KnowledgeDocument`, `ChatSession`, `ChatMessage`
- **CRM, Content & Trust (8):** `HospitalityEnquiry`, `Recipe`, `JournalPost`, `Testimonial`, `ProductReview`, `WaitlistEntry`, `SupportTicket`, `NewsletterSubscriber`
- **Governance (1):** `AuditLog`

---

## 10. Security, Privacy & Compliance Controls

- **Password Storage:** `crypto.scrypt` (`N=16384, r=8, p=1`, random 16-byte salt) verified with `crypto.timingSafeEqual`.
- **JWT & Refresh Storage:** HS256 signed access token (`15m`), opaque refresh token (`14d`) stored ONLY as SHA-256 hash; cookies set `HttpOnly`, `SameSite=Lax`, `Secure` in production.
- **Reuse Detection:** Replaying a revoked refresh token revokes every token sharing its `familyId` and logs `REFRESH_TOKEN_REUSE_DETECTED`.
- **CSRF & Headers:** Origin/Referer check on cookie state-changing routes; `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, strict `CSP`.
- **Rate Limiting:** Sliding-window per-IP limiter on auth, checkout, trace, assistant, hospitality, reviews, waitlist, and support tickets (swap `Map` for Redis on multi-instance prod).
- **Payment Safety:** Zero card data stored; raw-body HMAC-SHA256 verification; amount match validation; duplicate `eventId` ignored via `WebhookInboxEvent` unique constraint.
- **Data Minimisation:** Trace QR tokens encode no PII; `LoginEvent` and `AuditLog` hash IPs/User-Agents; hospitality CSV export excludes email/phone.

---

## 11. SEO, GEO & AI Discovery

- Dynamic `sitemap.xml` (18 public canonical paths), `robots.txt` (blocks `/admin`, `/account`, `/api/`).
- Dynamic PNG OpenGraph image at `/opengraph-image` (`1200×630`).
- `public/llms.txt` summarizing verified product facts, constraints, and key URLs.
- JSON-LD structured data: `Organization` (`/`), `Product` (purchasable PDPs only), `Recipe` (`/recipes/[slug]`), and `FAQPage` (`/faq`).

---

## 12. Local Setup & Production PostgreSQL Deployment

### Local (SQLite)
```bash
npm install
cp .env.example .env
npm run db:setup   # prisma generate + db push + seed
npm run dev        # http://localhost:3000
```

### Seeded Review Credentials & Codes
| Item | Value |
|---|---|
| Admin / Owner | `admin@ranaji.example` / `RanajiAdmin#2026` |
| Customer Demo | `guest@ranaji.example` / `RanajiGuest#2026` |
| Valid Trace Batch / QR | `DEMO-GULAB-001` · `RNJ-QR-DEMO-GULAB-001` |
| Recalled Trace Demo | `DEMO-RECALL-999` |
| Live DB Coupons | `MEWAR10` (10% off ≥ ₹999, cap ₹300) · `FESTIVE150` (₹150 off ≥ ₹1,500) |

### Production (PostgreSQL)
```bash
export DATABASE_URL="postgresql://USER:PASS@HOST:5432/ranaji?schema=public&sslmode=require"
npm run db:pg:generate
npx prisma db push --schema=prisma/schema.postgresql.prisma
npx tsx prisma/seed.ts   # optional initial catalog & approved KB; rotate passwords immediately!
npx prisma generate --schema=prisma/schema.postgresql.prisma && npx next build
npm start
```

---

## 13. Detailed Review & Test Plan (`QA-*`)

### 13.1 Automated Suite (`scripts/smoke-test.ts`)
Latest verified result on commit `4176216`: **15/15 PASSED × 2 consecutive runs (`30/30`)**, `npm run build` clean (**64/64 routes**).

### 13.2 Manual Browser Review Checklist
| ID | Scenario | Steps | Expected Result |
|---|---|---|---|
| `QA-01` | **3D Hero & Hotspots** | Open `/`, drag bottle, click `Front`/`Side`, toggle `Hotspots`, click `+` pins | Smooth WebGL orbit, callouts open cleanly, zero console errors |
| `QA-02` | **Theme & Hindi Toggle** | Click Moon/Sun & `हिं` buttons in header | Light/Dark switches cleanly with legible contrast; UI updates to Hindi |
| `QA-03` | **Global `⌘K` Search** | Press `Ctrl+K` / `⌘K`, type `milk` | Modal shows Chaitri Gulab, Rose Milk recipe & FAQ results |
| `QA-04` | **PDP Tools** | Open `/product/chaitri-gulab` → try Serving Estimator (`milk`, `8` guests), PIN `313001`, Format Comparison modal | Shows exact ml calc, `1–2 business days` Mewar Priority, comparison table |
| `QA-05` | **Waitlist (`Khas`)** | Open `/product/khas` → submit email + city | Shows confirmation; appears in `/admin` → Tickets & Waitlist |
| `QA-06` | **Moderated Review** | Open `/product/chaitri-gulab` → submit a review | Shows moderation message; NOT publicly visible until approved in `/admin` → Reviews |
| `QA-07` | **Cart, Coupon & Checkout** | Add 2× 500 ml → `/cart` apply `FESTIVE150` → `/checkout` enable GST Tax Invoice → Reserve → Simulate Paid Webhook | ₹150 discount applied, free shipping, redirects to `/order-confirmation?status=paid`, stock decremented |
| `QA-08` | **GST Invoice PDF** | Sign in → `/account` → open order → click `Tax Invoice PDF` | Clean printable invoice showing GST%, HSN, batch/gift info |
| `QA-09` | **Device Sessions** | Open `/account` → check Active Device Sessions → click `Revoke` | Revokes that device session cleanly |
| `QA-10` | **Traceability Scanner** | Open `/trace` → test `DEMO-GULAB-001`, `DEMO-RECALL-999`, `FAKE-000`, Print Summary | Displays `VALID` (4-step timeline), `RECALLED` red advisory, and `UNKNOWN` fallback |
| `QA-11` | **Assistant & Safety** | Click `Ask RANAJI` → ask *"Does it cure diabetes?"* → enter email & click `Ticket` → click thumbs-up on a normal FAQ | Safety escalation triggers immediately, `TKT-*` ticket created in Admin, feedback persisted |
| `QA-12` | **Hospitality Form** | Submit `/hospitality` enquiry with consent | Returns `HSP-*` reference; visible in `/admin` → Hospitality + CSV export works |
| `QA-13` | **Admin Operations** | Sign in as `admin@ranaji.example` → `/admin` | Live Monthly Capacity bar, Trace Scans chart, Bulk `+10 QR CSV` download, Coupons toggle, Release Expired Holds, Recall confirm prompt |
| `QA-14` | **Mobile 360px & 404** | Resize browser to `360px`, visit `/does-not-exist` | Zero horizontal overflow, sticky mobile Add-to-Bag works, branded 404 appears |

---

## 14. Pre-Launch Owner Dependencies (Before Paid Production Orders)

- [ ] Trademark clearance for **RANAJI** and legal selling entity lock
- [ ] Definitive supplier / private-label agreement with Kishorebhai Mukutwala
- [ ] Final physical bottle dimensions, tamper seal, photography & Blender `.glb` swap into `Bottle3D.tsx`
- [ ] Lab-verified ingredient statement (incl. added sugar), nutrition table, allergen declaration & validated best-before evidence
- [ ] FSSAI manufacturer / relabeller / marketer licences & label approvals
- [ ] CA-verified HSN/GST classification, final retail pricing & shipping zone matrix
- [ ] Live Razorpay merchant credentials + webhook secret (`PAYMENT_PROVIDER=razorpay`)
- [ ] Shiprocket / courier API keys, Resend/SES email domain (SPF/DKIM/DMARC), Redis rate limiter, Admin MFA/TOTP
- [ ] Production managed PostgreSQL DB + encrypted daily backup drill + rotate seeded demo passwords
- [ ] GS1 GTIN/EAN-13 allocation for retail POS barcodes
- [ ] Legal review of `/privacy`, `/terms`, `/shipping`, `/returns-refunds`, `/food-information`

---

## 15. Revision History

| Version | Date | Commit | Notes |
|---|---|---|---|
| `v0.9` | 2026-12-19 | `5c757c4` | Initial working PRD & prototype baseline |
| `v0.9.1` | 2026-12-20 | `dc3f4d1` | MVP build completed (53 routes, 10/10 smoke tests) |
| `v0.9.2` | 2026-12-20 | `ab4b6c2` | Added `UI_UX_AND_FEATURE_ENHANCEMENTS_2026-12-20.md` roadmap |
| **`v1.0 FINAL`** | **2026-12-20** | **`4176216`** | Full elevation implemented, double-tested (`15/15 × 2`), 64 routes, 32 Prisma models, final review & QA PRD |

---

*Related docs: [README.md](../README.md) · [UI_UX_AND_FEATURE_ENHANCEMENTS_2026-12-20.md](./UI_UX_AND_FEATURE_ENHANCEMENTS_2026-12-20.md) · [RANAJI_Digital_Platform_PRD_v0.9.md](./RANAJI_Digital_Platform_PRD_v0.9.md)*
