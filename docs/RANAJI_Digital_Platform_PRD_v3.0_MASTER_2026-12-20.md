# RANAJI Digital Brand & Commerce Platform — Master PRD (v3.0)

| Field | Value |
|---|---|
| **Document ID** | `RNJ-PRD-v3.0-MASTER` |
| **Date** | `2026-12-20` |
| **Brand Concept** | **RANAJI** (Working name · *मेवाड़ का गुलाब शरबत* · trademark pending) |
| **Repository** | `https://github.com/VijayPaliwalSolutionArchitect/ranaji-gulab-sharbat` |
| **Status** | Approved for staged enterprise implementation (`Stage 1 → Stage 6`) |
| **Supersedes on conflict** | `v1.0 FINAL` + `v2.0 INTL` (both remain binding otherwise) |

## Executive Delta Summary
v3.0 elevates RANAJI into a full supply-side, legally compliant, conversion-optimized, verifiable enterprise platform across **18 new domains** (`PIM`, `MFG`, `QMS`, `SCM`, `CHK`, `ORD`, `SPT`, `SRCH`, `CNT`, `IDN`, `LGL`, `FIN`, `CHN`, `ANA`, `ESG`, `HOS`, `DSN`, `TST`) + extended `AST`, `TRC`, `MKT`, `UX`, `ADM`, and `OPR`.

## Staged Implementation Plan
- **Stage 1:** Dual Prisma schema expansion (SQLite + PostgreSQL mirror) with all v3.0 enterprise models, `seed-v3.ts`, double-entry ledger, transactional outbox + idempotency helper, RFC 6238 TOTP MFA helper, and extended health/green claims linter.
- **Stage 2:** Enterprise REST APIs (OTP, TOTP MFA, COD risk, Gift recipient flow, order cancel/amend, RMA returns, freshness tracker, support messages/CSAT, counterfeit report, public CoA, product feeds, typo/Hinglish search, taste finder, ops health, recall drill, assistant eval harness).
- **Stage 3:** Public legal & conversion pages (`/grievance`, `/accessibility`, `/gift-studio`, `/gift/[token]`, `/taste-finder`, `/returns`, `/counterfeit-report`, `/stockists`, `/lite`, `/transparency/[batchCode]/coa`) + India Legal Metrology PDP block.
- **Stage 4:** `/admin/enterprise` operations command center (Ops Health + Ledger trial balance, PIM/MFG genealogy, Capacity Allocation board, Mock Recall Drill runner, Assistant Eval Harness runner, EPR packaging, zero-result search log) + `/wholesale/pour-cost` calculator.
- **Stage 5:** `public/design-tokens.json`, `public/llms-full.txt`, expanded smoke + property-based money/ledger + concurrency oversell test suite run TWICE.
- **Stage 6:** Update `README.md` + publish unified `docs/RANAJI_Complete_System_Spec_v1_v2_v3_2026-12-20.md`.
