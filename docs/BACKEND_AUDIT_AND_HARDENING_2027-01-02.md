# RANAJI Gulab Sharbat — Backend Audit & Production Hardening (`2027-01-02`)

**Scope:** `src/server/**`, `src/app/api/**`, `prisma/schema.prisma`  
**Status:** 10 New Issues Identified (Beyond Commit `8654305`) · 3 Resolved in This Pass · 7 Queued  
**Taxonomy:** `docs/BACKEND_AUDIT_AND_HARDENING_2027-01-02.md` (companion to `ENTERPRISE_HARDENING_WORK_ORDERS_2027-01-01.md` & `DEPLOY_VPS.md`)

---

## Executive Summary

| ID | Severity | Category | Status | Location |
| --- | --- | --- | --- | --- |
| `RNJ-01` | P0 | Review Spoofing / CSRF | **Fixed** | `src/app/api/reviews/route.ts:38-70` |
| `RNJ-02` | P0 | Weak Random Token / CSRF | **Fixed** | `src/app/api/account/dsar/route.ts:24-31` |
| `RNJ-03` | P1 | Open Redirect / Unsafe URL Scheme | **Fixed** | `src/app/api/admin/orders/route.ts:32` |
| `RNJ-04` | P0 | Password Reset Fulfillment Missing | **Partial (`reset-password` Route Added)** | `src/app/api/auth/reset-password/route.ts` |
| `RNJ-05` | P0 | In-Memory Rate Limiter | Open (Backlog) | `src/server/rate-limit.ts` |
| `RNJ-06` | P0 | Admin MFA Not Enforced on Login | Open (Backlog) | `src/app/api/auth/login/route.ts` |
| `RNJ-07` | P1 | DSAR Delete Fulfillment Missing | Open (Backlog) | `src/app/api/account/dsar/route.ts` |
| `RNJ-08` | P1 | Order Stock Release / Expiry Cron | Open (Backlog) | `src/app/api/admin/orders/expire-stale/route.ts` |
| `RNJ-09` | P1 | File-Backed Vault vs DB Vault | Open (Backlog) | `src/server/settings-vault.ts` |
| `RNJ-10` | P2 | PostgreSQL Schema Parity & CI | Open (Backlog) | `prisma/schema.postgresql.prisma` |

---

## Detailed Findings & Remediation

### `RNJ-01` · P0 · Forged `verifiedPurchase` Reviews & Missing CSRF Check
- **Issue:** `POST /api/reviews` checked `(session?.sub === matchedOrder.userId || matchedOrder.guestEmail)`, allowing any anonymous caller who guessed/obtained a guest `orderNumber` to mark fake reviews as `verifiedPurchase: true`. It also lacked `verifySameOrigin(req)`.
- **Fix Applied:** Added `verifySameOrigin(req)` and restricted `verifiedPurchase: true` to authenticated callers who own the paid order (`session?.sub && matchedOrder.userId === session.sub`).

### `RNJ-02` · P0 · Predictable DSAR Reference & Missing CSRF Check
- **Issue:** `POST /api/account/dsar` used `Math.random()` to generate `referenceCode` (`DSAR-YYYY-XXXX`) and lacked `verifySameOrigin(req)`.
- **Fix Applied:** Switched to `crypto.randomBytes(3).toString("hex").toUpperCase()` and enforced `verifySameOrigin(req)`.

### `RNJ-03` · P1 · Unvalidated `trackingUrl` Protocol in Admin Order Updates
- **Issue:** `PATCH /api/admin/orders` accepted any string up to 240 chars for `trackingUrl`, allowing `javascript:` or `data:` URLs to be saved and rendered as clickable links.
- **Fix Applied:** Enforced `http://` or `https://` scheme validation via Zod `.refine(...)`.

### `RNJ-04` · P0 · Password Reset Token Has No Email Sender or Reset Confirmation Endpoint
- **Issue:** `/api/auth/forgot-password` writes `PasswordResetToken` and logs to stdout in dev, but needs transactional email integration and a `/api/auth/reset-password` handler that atomically consumes the token, updates `passwordHash`, and revokes all active `RefreshToken` rows.

### `RNJ-05` · P0 · In-Memory Rate Limiter Not Shared Across Workers
- **Issue:** `checkRateLimit()` resets on server restart and does not synchronize across multiple Node instances behind Caddy/PM2.

### `RNJ-06` · P0 · Admin Login Does Not Require TOTP MFA
- **Issue:** `POST /api/auth/login` issues full `ADMIN` JWT cookies without checking `MfaEnrollment`. Enforce TOTP step-up for `ADMIN` and `OPERATOR` accounts before issuing cookies.

### `RNJ-07` · P1 · DSAR `DELETE` & `RECTIFY` Not Automatically Executed
- **Issue:** `POST /api/account/dsar` records `DELETE` requests as `RECEIVED` without an anonymization/erasure worker or retention hold check for statutory GST invoices.

### `RNJ-08` · P1 · Stale `PendingPayment` Inventory Hold Expiry Needs Scheduling
- **Issue:** Orders reserve stock for 20 minutes (`expiresAt`), but release depends on manually calling `/api/admin/orders/expire-stale`. Add a cron/systemd timer calling it every 5 minutes.

### `RNJ-09` · P1 · Migrate File-Backed Runtime Vault to Encrypted DB Table
- **Issue:** `data/settings-vault.enc.json` is single-node. Migrate to an encrypted DB table (or KMS/secret manager) before horizontal scaling.

### `RNJ-10` · P2 · SQLite vs PostgreSQL Schema Parity & Automated CI
- **Issue:** Run `prisma migrate deploy --schema=prisma/schema.postgresql.prisma` against disposable PostgreSQL 16 in GitHub Actions along with `tsc`, `next build`, and integration tests covering checkout/webhook/coupon races.

---

## Previously Completed in Commit `8654305`
- Real Razorpay Orders API (`POST /v1/orders`) + vault secret lookup
- Race-safe `P2002` idempotency guard on `webhookInboxEvent.create`
- Atomic coupon usage limit enforcement inside `prisma.$transaction`
- `verifySameOrigin` CSRF check + `DELETE /api/admin/runtime-settings` revocation
