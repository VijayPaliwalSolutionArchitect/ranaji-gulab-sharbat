<div align="center">

# RANAJI — Digital Brand & Commerce Platform (`v3.0 MASTER`)

### *मेवाड़ का गुलाब शरबत · Luminous Chaitri Rose Sharbat from Nathdwara, Mewar*

An enterprise-grade, mobile-first digital storefront, procedural **WebGL 3D showcase**, **supply-chain QR traceability**, **international cross-border commerce**, and **food-safety QMS** platform built for **Chaitri Gulab** rose sharbat concentrate (maker partner: **Kishorebhai Mukutwala**).

<p>
  <img alt="Release" src="https://img.shields.io/badge/release-v3.0%20MASTER-a8244b?style=for-the-badge" />
  <img alt="Next.js 15" src="https://img.shields.io/badge/Next.js-15.5-000000?style=for-the-badge&logo=nextdotjs" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img alt="Prisma 6" src="https://img.shields.io/badge/Prisma-6.6-2D3748?style=for-the-badge&logo=prisma" />
  <img alt="Three.js" src="https://img.shields.io/badge/Three.js-WebGL%203D-dc4b72?style=for-the-badge&logo=threedotjs" />
</p>
<p>
  <img alt="Models" src="https://img.shields.io/badge/Prisma%20Models-104%20(SQLite%20%2B%20PG)-316446?style=flat-square" />
  <img alt="Routes" src="https://img.shields.io/badge/Compiled%20Routes-106-a8244b?style=flat-square" />
  <img alt="APIs" src="https://img.shields.io/badge/API%20Handlers-77-c49347?style=flat-square" />
  <img alt="Pages" src="https://img.shields.io/badge/App%20Pages-53-58946e?style=flat-square" />
  <img alt="Smoke Tests" src="https://img.shields.io/badge/Verification-27%2F27%20%C3%97%202%20Passed-1f6b45?style=flat-square" />
  <img alt="Locales" src="https://img.shields.io/badge/i18n-6%20Locales%20(EN%20%C2%B7%20HI%20%C2%B7%20AR--RTL)-8a6534?style=flat-square" />
</p>

[Live Screenshots](#live-screenshots) · [Architecture](#architecture-overview) · [Features](#platform-capabilities-v10--v20--v30) · [Quick Start](#local-quick-start-sqlite) · [Demo Flows](#seeded-accounts--demo-flows) · [Docs](#complete-documentation-docs)

</div>

---

> [!IMPORTANT]
> **Working brand & pilot integrity notice:** Trademark clearance for **RANAJI** (`मेवाड़ का गुलाब शरबत`), final retail pricing (`₹999/500 ml` is an indicative test hypothesis), FSSAI label declarations, nutrition lab testing, and validated shelf life (`6–12 months` supplier range) remain pending prior to live commercial launch. Pilot capacity is strictly capped at **`<100 L/month`**. Zero fabricated reviews, ratings, scarcity, or uncertified health/eco claims are permitted anywhere on the platform.

---

## Live Screenshots

All screenshots below were captured directly from the live production build (`next build` → `next start`) of **RANAJI `v3.0 MASTER`** running with seeded SQLite data.

### Hero Showcase — Luminous Chaitri Rose Red & WebGL 3D Bottle
![RANAJI Home Hero — WebGL 3D Bottle with Flying Rose Petals, Blooming 3D Roses & Botanical Leaves](./docs/screenshots/01-home-hero.png)

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/screenshots/02-shop.png" alt="RANAJI Shop Collection" />
      <br /><strong>Collection Storefront (<code>/shop</code>)</strong><br />
      Pilot availability, coupon prompt (<code>MEWAR10</code>), honest small-batch framing
    </td>
    <td width="50%" align="center">
      <img src="./docs/screenshots/03-product-chaitri-gulab.png" alt="Chaitri Gulab PDP" />
      <br /><strong>Product Detail Page (<code>/product/chaitri-gulab</code>)</strong><br />
      Format selector, real pilot unit count, order caps &amp; Legal Metrology disclosures
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/screenshots/04-trace-bottle.png" alt="QR Bottle Traceability" />
      <br /><strong>First-Party QR Traceability (<code>/trace</code>)</strong><br />
      Camera scan, QR image upload, manual lookup, printable QR &amp; <code>VALID</code> state
    </td>
    <td width="50%" align="center">
      <img src="./docs/screenshots/05-gift-studio.png" alt="Gift Studio" />
      <br /><strong>Gift Studio (<code>/gift-studio</code>)</strong><br />
      Keepsake box builder &amp; zero-price recipient delivery link flow
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/screenshots/06-transparency-coa.png" alt="Public Redacted CoA" />
      <br /><strong>Public CoA &amp; Stability Gate (<code>/transparency/[batch]/coa</code>)</strong><br />
      Brix, pH, fill volume, anchor hash &amp; evidence-gated shelf-life checkpoints
    </td>
    <td width="50%" align="center">
      <img src="./docs/screenshots/07-pour-cost.png" alt="B2B Pour-Cost Calculator" />
      <br /><strong>B2B Pour-Cost Calculator (<code>/wholesale/pour-cost</code>)</strong><br />
      Hospitality yield, cost-per-serve, gross revenue &amp; margin estimator
    </td>
  </tr>
</table>

<p align="center">
  <img src="./docs/screenshots/08-taste-finder.png" alt="RANAJI Taste Finder" width="88%" />
  <br /><strong>Taste Finder (<code>/taste-finder</code>)</strong> — Guided ritual &amp; sweetness matcher with zero email gate
</p>

> [!NOTE]
> **Honest Visual QA Observation:** Desktop `1440×900` views rendered cleanly across all captures. A quick `390×844` mobile check flagged minor horizontal overflow in the top bar / CMP banner on narrow viewports — tracked as a polish item for the next responsive pass.

---

## Architecture Overview

```mermaid
flowchart TB
  subgraph Client["Storefront & Operations UI (53 Pages)"]
    Web["Storefront · 3D Hero (R3F/Three.js) · /lite Mode"]
    Intl["Market Switcher · 6 Locales (EN/HI/AR-RTL/DE/FR/MS) · CMP"]
    B2B["Gift Studio · Trace HUD · Wholesale & Pour-Cost"]
    Ops["/admin · /admin/international · /admin/enterprise"]
  end

  subgraph API["Next.js 15 App Router API Layer (77 Handlers)"]
    Commerce["Cart Quote · Checkout · HMAC Webhooks · Returns · Feeds"]
    Trust["QR Trace · CoA · Recall Drill · Counterfeit · DSAR"]
    Auth["JWT + Refresh Rotation · OTP · RFC 6238 TOTP MFA"]
    AI["Ask RANAJI Assistant · Eval Harness · Hinglish Search"]
  end

  subgraph Core["Domain Modules (src/server/modules)"]
    Ledger["Double-Entry Ledger (Zero Variance)"]
    Idemp["IdempotencyRecord + EventOutbox"]
    Mkt["Markets · PriceBooks · Landed-Cost DDP/IOSS"]
    Comp["Claims Linter (Health + Green/Organic) · Labels"]
  end

  subgraph DB["Dual-Schema Prisma ORM (104 Portable Models)"]
    SQLite[("SQLite (Local Dev)\nprisma/schema.prisma")]
    PG[("PostgreSQL (Production)\nprisma/schema.postgresql.prisma")]
  end

  Client --> API
  API --> Core
  Core --> SQLite
  Core -. "Schema Mirror" .-> PG
```

---

## Platform Capabilities (`v1.0` + `v2.0` + `v3.0`)

| Domain | Highlights |
| --- | --- |
| **Visual Design & 3D** | Luminous **Chaitri Rose Red** (`#a8244b` / `#dc4b72`), **Emerald Rose-Leaf Green** (`#316446`), **Blush Ivory** (`#fff8f7`), and **Antique Gold** (`#c49347`). Procedural WebGL bottle (`Bottle3D.tsx`) with 18 flying cupped rose petals, 3 blooming multi-layered roses, 8 sculpted leaves, interactive hotspots, `Front`/`Side` presets, `glbUrl` hook, SVG fallback, `RoseBotanicalDrift.tsx`, ultra-light `/lite` mode, and `public/design-tokens.json`. |
| **International (`v2.0`)** | 8 config-driven markets (`IN`, `AE`, `SG`, `GB`, `DE`, `AU`, `US`, `MX`), human-set `PriceBook`s (never auto-FX-converted), landed-cost DDP/DDU/IOSS engine, **6 locales (`en`, `hi`, `ar` RTL, `de`, `fr`, `ms`)**, dual units (`ml / fl oz`), GDPR/DPDP/CCPA `ConsentBanner` with strict reject-all parity, and self-serve DSAR Privacy Center (`/privacy/dashboard`). |
| **Commerce & Gifting** | Server-authoritative cart quoting, dynamic DB coupons (`MEWAR10`, `FESTIVE150`), atomic stock holds + 20-min expiry, HMAC-SHA256 idempotent webhooks, GST invoices, COD risk scoring, digital Gift Cards, **Gift Studio** (`/gift-studio`), **zero-price recipient link** (`/gift/[token]`), Taste Finder (`/taste-finder`), and **RMA Returns Wizard** (`/returns`). |
| **Supply-Side & QMS (`v3.0`)** | PIM (`ProductSpec`, `PackLevel`, `BomComponent`), Supplier Lots → Production Runs → QC → **Public Redacted CoA & Stability Study** (`/transparency/DEMO-GULAB-001/coa`), **Mock Recall Drill runner**, **Double-Entry Ledger** (zero-variance trial balance), `EventOutbox` + `IdempotencyRecord`, Packaging EPR records, and **Google Merchant XML & Meta JSON feeds**. |
| **Legal & Consumer Protection** | India Legal Metrology declarations on PDP, `/grievance` (48h ack / 1-month resolve SLA), `/accessibility`, `/counterfeit-report`, `/stockists`, and fail-closed **health + uncertified green/organic claims linter**. |
| **Security & AI** | `scrypt` password hashing, HS256 JWT + rotating SHA-256-hashed refresh cookies with **family reuse detection**, active device sessions manager, **OTP verification**, **RFC 6238 TOTP MFA**, Hinglish synonym search, `public/llms-full.txt`, grounded `Ask RANAJI` assistant with escalation, and **automated AI Eval Harness**. |
| **Operations Consoles** | `/admin` (core ops + live `<100 L/month` capacity meter + bulk QR CSV export), `/admin/international` (FX & Margin Simulator, FDA/EU/GCC/MX NOM-051/SG Nutri-Grade/AU label generator, Claims Linter), `/admin/enterprise` (Ledger trial balance, Outbox, Recall Drill, Eval Runner, Capacity Allocation, EPR), and `/wholesale/pour-cost`. |

---

## Local Quick Start (SQLite)

```bash
git clone https://github.com/VijayPaliwalSolutionArchitect/ranaji-gulab-sharbat.git
cd ranaji-gulab-sharbat
npm install
cp .env.example .env
npm run db:setup      # Generates Prisma client, pushes 104 models, runs v1 + v2 + v3 seeds
npm run dev           # http://localhost:3000
```

### Verification Commands

```bash
npx prisma validate --schema=prisma/schema.postgresql.prisma
npx tsc --noEmit
npm run build         # Verifies all 106 Next.js routes compile cleanly
npm run test:smoke    # Runs the 27-test live E2E, property & invariant suite
```

> **Windows PowerShell note:** Use `;` instead of `&&` when chaining commands in PowerShell 5.1.

---

## Seeded Accounts & Demo Flows

> **Security Notice:** Demo passwords have been removed from version control. Configure `SEED_ADMIN_PASSWORD`, `SEED_GUEST_PASSWORD`, and `SEED_WHOLESALE_PASSWORD` in your local gitignored `.env` before running seeds, and rotate all credentials before staging or production deployment.

| Role / Demo Flow | Account / Route |
| --- | --- |
| Owner Admin | `admin@ranaji.example` *(password via `.env`)* |
| Retail Customer | `guest@ranaji.example` *(password via `.env`)* |
| Wholesale Partner (`T2`, `AE`) | `wholesale@ranaji.example` *(password via `.env`)* |
| Valid Trace · EPCIS · CoA | `DEMO-GULAB-001` · `/trace?code=DEMO-GULAB-001` · `/transparency/DEMO-GULAB-001/coa` |
| Recalled Batch Demo | `DEMO-RECALL-999` |
| Mock Recall Target Lot | `LOT-ROSE-2026-11A` (via `/admin/enterprise`) |
| Gift Recipient Flow (Zero Price) | `/gift/GIFT-DEMO-MEWAR-2026` |
| Global Customs Tracker | `/track/TRK-RNJ-UAE-001` |
| Digital Gift Card Demo | `RNJ-GIFT-MEWAR-1000` (₹1,000) |
| Active DB Coupons | `MEWAR10` (10% off ≥ ₹999) · `FESTIVE150` (₹150 off ≥ ₹1,500) |
| Merchant Feeds | `/api/feeds/google-merchant` · `/api/feeds/meta-catalog` |

---

## Production PostgreSQL Deployment

```bash
export DATABASE_URL="postgresql://USER:PASS@HOST:5432/ranaji?schema=public&sslmode=require"
npm run db:pg:generate
npx prisma db push --schema=prisma/schema.postgresql.prisma
npx tsx prisma/seed.ts && npx tsx prisma/seed-v2.ts && npx tsx prisma/seed-v3.ts
npx prisma generate --schema=prisma/schema.postgresql.prisma && npx next build
npm start
```

See [SECURITY.md](./SECURITY.md) for the mandatory pre-production hardening checklist (password rotation, MFA enforcement, TLS, HMAC secrets).

---

## Complete Documentation (`docs/`)

| Document | Scope |
| --- | --- |
| **[Master System Spec (v1 + v2 + v3)](./docs/RANAJI_Complete_System_Spec_v1_v2_v3_2026-12-20.md)** | Full unified architecture, routes, models, APIs & QA summary |
| [PRD v3.0 MASTER](./docs/RANAJI_Digital_Platform_PRD_v3.0_MASTER_2026-12-20.md) | Enterprise target architecture (+141 requirements across 18 domains) |
| [PRD v2.0 International Edition](./docs/RANAJI_Digital_Platform_PRD_v2.0_INTL_2026-12-20.md) | Phased cross-border blueprint (`IN → GCC/SEA → UK/EU → US`) |
| [Complete System Spec (v1 + v2)](./docs/RANAJI_Complete_System_Spec_v1_v2_2026-12-20.md) | Historical v1+v2 consolidated specification |
| [PRD v1.0 FINAL](./docs/RANAJI_Digital_Platform_PRD_v1.0_FINAL_2026-12-20.md) | India pilot specification baseline |
| [UI/UX & Feature Enhancements](./docs/UI_UX_AND_FEATURE_ENHANCEMENTS_2026-12-20.md) | Design & capability enhancement roadmap |

---

## Repository Guides & Governance

- **[CHANGELOG.md](./CHANGELOG.md)** — Full release history (`v0.9.0` → `v1.0.0` → `v2.0.0` → `v3.0.0`) with commit references
- **[CONTRIBUTING.md](./CONTRIBUTING.md)** — Setup, dual-schema parity, honesty rules, and quality gates
- **[SECURITY.md](./SECURITY.md)** — Security controls, disclosure instructions & pre-production checklist
- **[LICENSE](./LICENSE)** — Proprietary notice & working brand concept terms
- **CI & Templates:** [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) · [Issue Templates](./.github/ISSUE_TEMPLATE) · [PR Template](./.github/pull_request_template.md)

---

<div align="center">
  <sub>Crafted with care for <strong>Chaitri Gulab, Nathdwara, Mewar</strong> · Repository maintained by <a href="https://github.com/VijayPaliwalSolutionArchitect">VijayPaliwalSolutionArchitect</a></sub>
</div>
