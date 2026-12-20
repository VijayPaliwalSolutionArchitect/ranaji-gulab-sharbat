# RANAJI — Digital Brand & Commerce Platform (Chaitri Gulab · Nathdwara, Mewar)

> **Working brand concept (`v0.9`):** Trademark clearance for **RANAJI**, final retail pricing (`₹999/500 ml` is a test hypothesis), FSSAI label declarations, nutrition testing, and validated shelf life (`6–12 months` supplier range) remain pending before commercial launch.

A full-stack, mobile-first luxury beverage platform built from the PRDs inside `docs/` (`RANAJI_Digital_Platform_PRD_v0.9.md`, `RANAJI_Digital_Platform_PRD_v0.9.docx`, and the v1.0 specification inside `🌹 sharbat Business Blueprint.html`).

---

## Key Features Delivered

1. **Modern Mewar Luxury Design System**
   - Light (warm ivory / burgundy / antique gold) and Dark (royal plum / warm gold) themes with instant toggle.
   - English / Hindi (`EN` / `हिं`) UI toggle and Devanagari font readiness.
   - Responsive down to 360 px, accessible focus rings, semantic HTML, and `prefers-reduced-motion` support.

2. **Interactive Real WebGL 3D Bottle Hero (`React Three Fiber` + `Drei` + `Three.js`)**
   - Procedural `LatheGeometry` heavy glass decanter, ruby-rose translucent sharbat liquid, brushed antique gold cap, curved canvas-rendered Mewar label texture, floating rose petals, and offline `<Lightformer>` studio reflections (zero CDN HDR fetches).
   - Touch/pointer orbit drag + accessible Left/Right rotate controls.
   - Lazy-loaded WebGL with error boundary, capability detection, and crisp SVG poster fallback (`BottleFallback`).
   - Ready to swap in a physical-pack-matched Blender `.glb` model once finalized.

3. **E-Commerce Pilot with Capacity Caps (`<100 L/month` constraint)**
   - Public pages: `/`, `/shop`, `/product/[slug]`, `/our-story`, `/making`, `/recipes`, `/recipes/[slug]`, `/gifting`, `/journal`, `/journal/[slug]`, `/search`, `/faq`, `/contact`, and full legal/disclosure pages (`/food-information`, `/privacy`, `/terms`, `/shipping`, `/returns-refunds`).
   - Guest & authenticated cart drawer + `/cart` with coupon support (`MEWAR10`).
   - **Authoritative server-side quote** (`POST /api/cart/quote`) — never trusts browser totals.
   - **Atomic stock reservation inside DB transactions** (`POST /api/orders`) preventing overselling and enforcing per-order quantity limits.
   - **Order lifecycle state machine:** `PendingPayment` → `Paid` → `Processing` → `Dispatched` → `Delivered` (+ `PaymentFailed`, `Cancelled`, `RefundPending`, `Refunded`) with inventory commit/release.
   - **Payment Provider Abstraction:** Local `mock` mode signs and routes a real HMAC-SHA256 webhook through `POST /api/payments/webhook` with **idempotent event deduplication** (`WebhookInboxEvent`). Switch `PAYMENT_PROVIDER=razorpay` for production.

4. **JWT Authentication & Security**
   - Short-lived HS256 JWT access token (15 min) + opaque rotating refresh token (14 days) stored as **SHA-256 hash** inside `HttpOnly`, `SameSite=Lax` cookies (`Secure` in production).
   - **Refresh-token reuse detection** — presenting a revoked token revokes the entire token family and writes an audit/security event.
   - `crypto.scrypt` password hashing (timing-safe comparison), CSRF origin check, in-memory rate limiting (Redis-ready), security headers + CSP, and RBAC (`CUSTOMER`, `OPERATOR`, `ADMIN`).
   - Account portal: `/login`, `/register`, `/forgot-password`, `/account`, `/account/orders/[id]` with address book and **Logout All Sessions**.

5. **Bottle Traceability (`/trace`)**
   - First-party opaque random QR tokens stored hashed (zero personal or mutable data encoded in QR; retail POS EAN-13/GTIN separated for post-GS1 allocation).
   - Capability-detected camera scanner (`BarcodeDetector` → `jsQR` canvas fallback), QR image upload decoding, printable demo QR preview, and manual batch code lookup.
   - Explicit public states: `VALID`, `EXPIRED`, `RECALLED`, `REVOKED`, `UNKNOWN`.
   - Scan analytics logged per lookup.

6. **Grounded Product Assistant (`Ask RANAJI`)**
   - Retrieves answers strictly from approved `KnowledgeDocument` entries with clickable citations.
   - Hard safety guardrails escalate allergy, medical/health-claim, contamination, and recall questions immediately without inventing facts.
   - Order lookup queries require authentication and enforce server-side ownership checks.
   - Optional server-side OpenAI integration (`AI_PROVIDER=openai` + `OPENAI_API_KEY`); API key never touches the browser.

7. **Hospitality B2B Enquiries (`/hospitality`) & Admin Operations Console (`/admin`)**
   - Full tasting-kit enquiry form with explicit consent and generated reference codes (`HSP-YYYYMM-XXXX`).
   - RBAC-protected `/admin` console covering KPI Overview, Audit Log, SKUs & Stock Caps, Orders & State Transitions, Batches & QR Token Issuer (with live QR image generation + Recall toggle), Hospitality CRM Pipeline, and Assistant Knowledge Base / Escalation Queue.

8. **SEO & GEO Readiness**
   - Dynamic `sitemap.xml`, `robots.txt`, `public/llms.txt`, Open Graph metadata, and JSON-LD structured data (`Organization`, `Product`, `Recipe`, `FAQPage`).

---

## Tech Stack & Architecture Note

The PRD recommends Next.js App Router + React Three Fiber + PostgreSQL, with ASP.NET Core suggested as one backend option. Because `.NET SDK` is not installed on this local workstation (and local development requires SQLite with PostgreSQL in production), this platform is implemented as a **Next.js 15 App Router full-stack modular monolith** with clean domain boundaries under `src/server/modules/` and **Prisma ORM** targeting:
- **Local Development:** SQLite (`prisma/schema.prisma`, `DATABASE_URL="file:./dev.db"`)
- **Production:** PostgreSQL (`prisma/schema.postgresql.prisma`, identical models & portable types)

Every API endpoint mirrors the REST contract defined in PRD §11, so an external backend can be substituted later with minimal frontend impact.

---

## Local Development Quick Start (SQLite)

```bash
# 1. Install dependencies
npm install

# 2. Configure environment (copy example and replace secrets if desired)
cp .env.example .env

# 3. Generate Prisma client, push SQLite schema, and seed demo records
npm run db:setup

# 4. Run development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

### Seeded Review Accounts & Demo Codes

| Purpose | Value |
|---|---|
| Owner Admin login | `admin@ranaji.example` / `RanajiAdmin#2026` |
| Customer login | `guest@ranaji.example` / `RanajiGuest#2026` |
| Valid Trace Batch / QR | `DEMO-GULAB-001` or `RNJ-QR-DEMO-GULAB-001` |
| Recalled Trace Demo | `DEMO-RECALL-999` |
| Pilot Coupon Code | `MEWAR10` (10% off orders ≥ ₹999) |

---

## Production Deployment Guide (PostgreSQL)

1. Provision a managed PostgreSQL database (Neon, Supabase, Azure Database for PostgreSQL, AWS RDS, etc.).
2. Set production environment variables:
   ```bash
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/ranaji?schema=public&sslmode=require"
   JWT_ACCESS_SECRET="<generate 32+ random bytes>"
   NEXT_PUBLIC_SITE_URL="https://yourdomain.com"
   PAYMENT_PROVIDER="razorpay"
   PAYMENT_WEBHOOK_SECRET="<razorpay webhook secret>"
   RAZORPAY_KEY_ID="<live key id>"
   RAZORPAY_KEY_SECRET="<live key secret>"
   # Optional server-side LLM for assistant synthesis:
   # AI_PROVIDER="openai"
   # OPENAI_API_KEY="sk-..."
   ```
3. Generate client & deploy schema using the PostgreSQL mirror:
   ```bash
   npm run db:pg:generate
   npx prisma db push --schema=prisma/schema.postgresql.prisma
   # Optionally seed initial approved KB docs & catalog:
   npx tsx prisma/seed.ts
   ```
4. Build and start:
   ```bash
   npx prisma generate --schema=prisma/schema.postgresql.prisma && npx next build
   npm start
   ```
5. Replace seeded admin credentials immediately and remove/rotate demo batches before taking live orders.

---

## Running Automated Verification

Start the app (e.g., `npm run start`), then run:

```bash
npm run test:smoke
```

This tests: public pages, JWT login + refresh rotation + reuse detection family revocation, RBAC denial on `/api/admin/*`, server-side cart quote authority, atomic inventory reservation, invalid webhook signature rejection, idempotent webhook replay, traceability (`VALID`, `RECALLED`, `UNKNOWN`), assistant safety escalation, authenticated order lookup, and hospitality enquiry creation.

---

## Pre-Launch Owner Checklist (PRD §20 / §23)

- [ ] Trademark clearance for `RANAJI` (working name) and legal selling entity lock
- [ ] Definitive private-label agreement with Kishorebhai Mukutwala
- [ ] Physical bottle dimensions, closure, tamper-evident seal & Blender `.glb` 3D pack swap
- [ ] Lab-verified nutrition declaration, complete ingredient list (incl. added sugar) & allergen review
- [ ] Validated shelf-life stability evidence locking printed best-before date
- [ ] FSSAI manufacturer/relabeller/marketer licences and endorsements
- [ ] CA confirmation of HSN/GST rates, final retail pricing & shipping zones
- [ ] Live payment gateway merchant approval (Razorpay / eligible India gateway)
- [ ] Transactional email (SPF/DKIM/DMARC) & DLT-compliant SMS if enabled
- [ ] Formal GS1 GTIN/EAN-13 allocation for retail POS barcodes
