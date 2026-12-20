# RANAJI — Digital Brand & Commerce Platform (`v3.0 MASTER`)

> **Working brand concept (`मेवाड़ का गुलाब शरबत`):** Trademark clearance for **RANAJI**, final retail pricing (`₹999/500 ml` is a test hypothesis), FSSAI label declarations, nutrition testing, and validated shelf life (`6–12 months` supplier range) remain pending before commercial launch.

An enterprise-grade, mobile-first digital brand, supply-chain traceability, and international commerce platform for **Chaitri Gulab** rose sharbat concentrate from **Nathdwara, Mewar, Rajasthan** (maker partner: **Kishorebhai Mukutwala**).

- **106 compiled Next.js 15 routes** · **104 portable Prisma models** (SQLite local / PostgreSQL production mirror) · **27/27 × 2 passing end-to-end & property tests**
- **Luminous Chaitri Rose Red** (`#a8244b` / `#dc4b72`) + **Emerald Rose-Leaf Green** (`#316446`) + **Antique Gold** (`#c49347`) with **real WebGL 3D flying rose petals, blooming 3D roses, and sculpted botanical leaves**!

---

## Highlights Across v1.0 + v2.0 + v3.0

- **3D Hero & Botanical UX:** Procedural WebGL bottle (`Bottle3D.tsx`) with 18 flying cupped petals, 3 multi-layered roses, 8 green leaves, interactive hotspots, `Front`/`Side` presets, `glbUrl` hook, SVG fallback, drifting botanical overlay, and ultra-fast `/lite` mode.
- **International & Multilingual (`v2.0`):** 8 config-driven markets (`IN`, `AE`, `SG`, `GB`, `DE`, `AU`, `US`, `MX`), human-set `PriceBook`s, landed-cost DDP/DDU/IOSS engine, **6 locales (`en`, `hi`, `ar` RTL, `de`, `fr`, `ms`)**, dual units (`ml / fl oz`), GDPR/DPDP/CCPA `ConsentBanner`, and DSAR Privacy Center (`/privacy/dashboard`).
- **Commerce, Gifting & Post-Purchase:** Server-quoted cart, dynamic DB coupons (`MEWAR10`, `FESTIVE150`), atomic reservations + 20-min expiry, HMAC-SHA256 idempotent webhooks, GST Tax Invoices, COD risk check, **Gift Studio** (`/gift-studio`) + **zero-price recipient link** (`/gift/[token]`), Taste Finder (`/taste-finder`), **RMA Returns Wizard** (`/returns`), and **Digital Gift Cards** (`/gift-cards`).
- **Supply-Side, QMS & Legal (`v3.0`):** PIM (`ProductSpec`/`PackLevel`/`BomComponent`), Supplier Lots → Production Runs → QC → **Public Redacted CoA & Stability Study** (`/transparency/DEMO-GULAB-001/coa`), **Mock Recall Drill runner**, **Double-Entry Ledger** (zero variance invariant), **EventOutbox + IdempotencyRecord**, **Google Merchant XML & Meta JSON feeds**, **Hinglish synonym search**, India Legal Metrology PDP block, `/grievance` (48h/1mo SLA), `/accessibility`, `/counterfeit-report`, `/stockists`, and Packaging EPR records.
- **Auth, Security & AI:** HS256 JWT + rotating SHA-256-hashed refresh cookies with **family reuse detection**, active device sessions manager, **OTP verification**, **RFC 6238 TOTP MFA**, extended health + green claims linter, grounded `Ask RANAJI` assistant with feedback + ticket escalation, and **automated Eval Harness**.
- **Operations Consoles:** `/admin` (9 core tabs + live `<100 L/month` capacity meter + bulk QR CSV export), `/admin/international` (FX & Margin Simulator, per-market FDA/EU/GCC/MX NOM-051/SG Nutri-Grade/AU label generator, Claims Linter), `/admin/enterprise` (Ledger trial balance, Outbox, Recall Drill, AI Eval runner, Capacity Allocation, EPR), and `/wholesale/pour-cost` calculator.

---

## Local Quick Start (SQLite)

```bash
npm install
cp .env.example .env
npm run db:setup      # Generates Prisma client, pushes all 104 models, runs v1 + v2 + v3 seeds
npm run dev           # http://localhost:3000
```

### Seeded Review Accounts & Demo Links

| Role / Demo | Value |
|---|---|
| Owner Admin | `admin@ranaji.example` / `RanajiAdmin#2026` |
| Retail Customer | `guest@ranaji.example` / `RanajiGuest#2026` |
| Wholesale Partner (`T2`, `AE`) | `wholesale@ranaji.example` / `RanajiB2B#2026` |
| Trace / EPCIS / CoA Batch | `DEMO-GULAB-001` · `/transparency/DEMO-GULAB-001/coa` |
| Recalled Demo Batch | `DEMO-RECALL-999` |
| Gift Recipient Flow | `/gift/GIFT-DEMO-MEWAR-2026` |
| Global Customs Tracker | `/track/TRK-RNJ-UAE-001` |
| Gift Card Demo | `RNJ-GIFT-MEWAR-1000` (₹1,000) |
| Active DB Coupons | `MEWAR10` (10% off ≥ ₹999) · `FESTIVE150` (₹150 off ≥ ₹1,500) |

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

---

## Complete Documentation (`docs/`)

- **[Master System Specification (v1 + v2 + v3)](./docs/RANAJI_Complete_System_Spec_v1_v2_v3_2026-12-20.md)**
- [PRD v3.0 MASTER](./docs/RANAJI_Digital_Platform_PRD_v3.0_MASTER_2026-12-20.md)
- [PRD v2.0 International Edition](./docs/RANAJI_Digital_Platform_PRD_v2.0_INTL_2026-12-20.md)
- [PRD v1.0 FINAL](./docs/RANAJI_Digital_Platform_PRD_v1.0_FINAL_2026-12-20.md)
- [UI/UX & Feature Enhancements](./docs/UI_UX_AND_FEATURE_ENHANCEMENTS_2026-12-20.md)
