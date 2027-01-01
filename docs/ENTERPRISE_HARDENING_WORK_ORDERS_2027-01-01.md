# RANAJI Gulab Sharbat — Enterprise Hardening Work Orders (`2027-01-01`)

**Source:** Personal Projects — Enterprise-Grade Gap Report (`2027-01-01`)  
**Status:** Active Execution (Feature-Rich Pilot → India Live-Commerce Ready)  
**Scope Rule:** Freeze expansion scope to **India Pilot First** until regulatory clearances and live fulfilment are operational.

---

## P0 — Security, Payment Fail-Closed & Regulatory Gates
- [ ] **WO-RNJ-01 — Remove Published Demo Passwords & Fail-Closed Secrets**:
  - Remove hardcoded/published demo account passwords from `README.md` and login UI; require env-provided secrets (`SESSION_SECRET`, `JWT_SECRET`, `WEBHOOK_SECRET`).
- [ ] **WO-RNJ-02 — Fail-Closed Payments & Webhook Signatures**:
  - Disable mock/simulated payment completion (`mock-complete`) in production unless explicitly opted into in non-prod dev mode (`ALLOW_MOCK_PAYMENTS=true`).
  - Enforce HMAC-SHA256 verification on `/api/payments/webhook` (fail closed when secret is unset or signature invalid).
- [ ] **WO-RNJ-03 — Regulatory & Business Gates (External / Legal Track)**:
  - Obtain **FSSAI licence**, approved product label, lab nutrition panel, and shelf-life certification.
  - Complete **trademark clearance** and **maker/co-packer agreement** before public commercial launch.
- [ ] **WO-RNJ-04 — Production Infra, CI & DB Parity**:
  - Add GitHub Actions CI workflow (typecheck, lint, build, smoke/unit tests), reconcile SQLite vs PostgreSQL Prisma schema drift, and verify backups/monitoring.
- [ ] **WO-RNJ-05 — Operational Fulfilment Checklist**:
  - Wire live stock reservation, shipping carrier integration, COD remittance tracking, and food-grade return/refund SOP.

## P1 — Security Hardening & Observability
- [ ] Expand automated tests beyond smoke script (cart pricing, coupon stacking, COD risk, RBAC, webhook signature rejection).
- [ ] Complete RBAC & rate-limit audit, DPDP privacy notices, observability/error tracking, and performance testing.

## P2 — Scope Freeze
- [ ] Defer 8-market international rollout, QMS over-engineering, and multi-currency ledger until India pilot sustains >100L/month.
