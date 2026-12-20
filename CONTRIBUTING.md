# Contributing to RANAJI (`v3.0 MASTER`)

Thank you for contributing to the **RANAJI — मेवाड़ का गुलाब शरबत** digital brand, traceability, and international commerce platform.

## 1. Local Development Setup

```bash
git clone https://github.com/VijayPaliwalSolutionArchitect/ranaji-gulab-sharbat.git
cd ranaji-gulab-sharbat
npm install
cp .env.example .env
npm run db:setup      # Generates Prisma client, pushes 104 SQLite models, seeds v1 + v2 + v3
npm run dev           # Starts Next.js 15 dev server on http://localhost:3000
```

> **Windows / PowerShell note:** Do not use `&&` in Windows PowerShell 5.1; use `;` or run commands separately.

## 2. Non-Negotiable Architecture Rules

1. **Dual-Schema Parity (SQLite ↔ PostgreSQL):**
   - Local development uses `prisma/schema.prisma` (SQLite).
   - Production uses `prisma/schema.postgresql.prisma` (PostgreSQL).
   - Every model, field, enum, index, and relation added to one schema **must** be mirrored identically in the other.
2. **Integrity & Honesty Guardrails:**
   - Never fabricate customer reviews, ratings, awards, scarcity counts, or stockist entries.
   - Never ship medical, therapeutic, or uncertified eco/organic/chemical-free claims — all copy must pass the claims linter (`src/server/modules/compliance.ts`).
   - Keep `RANAJI` labelled as a working brand concept and `₹999/500 ml` labelled as an indicative test hypothesis until formally signed off.
   - Disclose added sugar accurately on every relevant surface (PDP, feeds, labels, assistant).
3. **Money & Financial Invariants:**
   - Store and compute money in integer minor units (never floating point).
   - Server recomputes all cart totals, taxes, discounts, shipping, and duties.
   - Keep ledger entries double-entry balanced (trial balance variance = `0`).
4. **Visual Design System:**
   - Follow the **Chaitri Rose Red** (`#a8244b` / `#dc4b72`), **Emerald Rose-Leaf Green** (`#316446` / `#58946e`), **Blush Ivory** (`#fff8f7`), and **Antique Gold** (`#c49347`) token system (`public/design-tokens.json`).
   - Ensure WebGL 3D components preserve reduced-motion handling, SVG fallback, and keyboard accessibility.

## 3. Quality Gate Before Opening a PR

Run these checks locally before pushing:

```bash
npm run db:generate
npx tsc --noEmit
npm run build
```

When changing APIs, pricing, auth, webhooks, traceability, ledger, or eval logic, start the built app and run the live smoke & invariant suite twice:

```bash
npm run test:smoke
```

## 4. Commit & Branch Conventions

- Branch from `main` using clear prefixes: `feat/...`, `fix/...`, `docs/...`, `chore/...`, `security/...`.
- Write clear, descriptive commits explaining **what changed**, **why**, and **how it was verified** (schema parity, build status, smoke test counts).
- Never commit `.env`, `*.db`, secrets, or browser-saved asset folders (`docs/*_files/`).
