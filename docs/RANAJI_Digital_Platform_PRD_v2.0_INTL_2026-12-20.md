# RANAJI Digital Brand & Commerce Platform — International Edition PRD (v2.0)

| Field | Value |
|---|---|
| **Document ID** | `RNJ-PRD-v2.0-INTL` |
| **Date** | `2026-12-20` |
| **Brand Concept** | **RANAJI** (Working name · *मेवाड़ का गुलाब शरबत* · trademark clearance pending) |
| **Repository** | `https://github.com/VijayPaliwalSolutionArchitect/ranaji-gulab-sharbat` |
| **Baseline Commit** | `4176216` (`main`) — v1.0 FINAL |
| **Status** | Approved for staged implementation — v1.0 India pilot preserved + v2.0 cross-border layers added |

## Key Visual Mandate Added
- Shift UI palette from harsh dark blood red (`#2b0f18`/`#541c2a`) to **luminous Chaitri Rose Red** (`#9f2347` / `#c83760` / `#e86f8c`) paired with **botanical rose-leaf green** (`#2f6243` / `#4e8a62`) and **antique gold** (`#c99c52`).
- Upgrade the 3D Hero with **3D flying curved rose petals**, **multi-layered blooming 3D roses**, and **veined sculpted rose leaves** animated in graceful fable-like motion (respecting `prefers-reduced-motion`).

## Implementation Scope (Staged)
- **Stage 1:** Rose-Red botanical visual overhaul + 3D flying roses & leaves (`Bottle3D.tsx`, `RoseBotanicalDrift.tsx`, `globals.css`, `BottleFallback.tsx`, `opengraph-image.tsx`).
- **Stage 2:** Dual Prisma schema expansion from **32 → 54 models** (SQLite + PostgreSQL mirror) + international seed data (`IN`, `AE`, `SG`, `GB`, `DE`, `AU`, `US`, `MX`, human-set price books, FX rates, label profiles, warehouses, supply-chain events, wholesale partner, gift card, experiment).
- **Stage 3:** v2.0 backend engines & APIs (MarketProfile context, landed-cost DDP/IOSS/tax quote, multi-locale i18n w/ AR-RTL, claims linter, per-market label generator, CMP consent & DSAR, loyalty/referrals/gift cards, subscriptions + capacity gating, wholesale B2B + RFQ, GS1 Digital Link & EPCIS-lite transparency, customs tracking, admin FX/margin simulator).
- **Stage 4:** Storefront v2.0 UX (Market Switcher + Geo banner, Consent Management Platform banner, `/transparency/[batchCode]`, `/track/[code]`, `/privacy/dashboard`, `/privacy/vendors`, `/gift-cards`, `/gifting/corporate`, `/wholesale`, `/account/subscriptions`, `/account/loyalty`, upgraded `/admin` v2.0 tabs).
- **Stage 5:** Expanded smoke test suite run twice, zero-error build verification, and unified master spec `docs/RANAJI_Complete_System_Spec_v1_v2_2026-12-20.md`.
