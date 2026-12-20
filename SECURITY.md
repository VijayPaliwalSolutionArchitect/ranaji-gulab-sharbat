# Security Policy

## Supported Versions

| Version | Supported | Notes |
| --- | --- | --- |
| `v3.0 MASTER` (`main`) | Yes | Current enterprise baseline (104 dual-DB models, 77 API handlers, 53 pages) |
| `v2.0 INTL` | No | Superseded by `v3.0 MASTER` |
| `v1.0 FINAL` | No | Superseded by `v3.0 MASTER` |

## Security Architecture Highlights

- **Authentication & Sessions:** `scrypt` password hashing, HS256 JWT access tokens, rotating SHA-256-hashed refresh cookies with **refresh-family reuse detection**, active device session management, OTP verification challenges, and **RFC 6238 TOTP MFA** enrollment/verification.
- **Commerce & Financial Integrity:** Server-authoritative checkout quoting, atomic stock reservations with 20-minute expiry, **HMAC-SHA256 idempotent webhooks**, `IdempotencyRecord` + `EventOutbox`, and a **double-entry ledger** enforcing zero-variance trial balance invariants.
- **Privacy & Regulatory Controls:** GDPR / India DPDP / CCPA `ConsentBanner` with strict reject-all parity, self-serve DSAR Privacy Center (`/privacy/dashboard`), and a fail-closed **health + green/organic claims linter**.
- **Food Safety & Trust:** QR traceability states (`VALID`, `EXPIRED`, `RECALLED`, `REVOKED`, `UNKNOWN`), redacted public CoA transparency views, counterfeit report intake, and dual-control mock recall drill tooling.
- **Input & Boundary Safety:** Zod validation across API handlers, role-scoped admin endpoints, and no secrets committed to source control (`.env`, `*.db` excluded via `.gitignore`).

## Reporting a Vulnerability

If you discover a security vulnerability, privacy issue, or regulatory compliance gap:

1. **Do not** open a public GitHub issue with exploit details, credentials, or sensitive payloads.
2. Report it privately through GitHub's **Security Advisories** tab on this repository (or contact the repository owner directly).
3. Include:
   - Affected route, model, or workflow
   - Minimal steps to reproduce
   - Potential impact assessment (auth, payment, PII, traceability, claims compliance)
   - Any suggested remediation or patch notes

## Pre-Production Security Checklist

Before deploying to live traffic:

- [ ] Rotate all seeded demo passwords (`admin@ranaji.example`, `guest@ranaji.example`, `wholesale@ranaji.example`)
- [ ] Generate cryptographically strong `JWT_SECRET`, `WEBHOOK_SECRET`, and session secrets
- [ ] Enforce mandatory admin MFA (`TOTP`/passkey) in production
- [ ] Connect production **PostgreSQL** (`prisma/schema.postgresql.prisma`) with TLS (`sslmode=require`)
- [ ] Wire live payment/carrier webhooks with strict HMAC signature verification and rate limiting
- [ ] Review legal/compliance gates (FSSAI, Legal Metrology, CA-locked HSN/GST, DPDP/GDPR/CCPA)
