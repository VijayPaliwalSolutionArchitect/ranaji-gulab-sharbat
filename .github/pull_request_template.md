## Summary
Describe what changed and why.

## Type of Change
- [ ] Feature (`v1.0` / `v2.0` / `v3.0`)
- [ ] Bug fix
- [ ] UI / UX / 3D / Accessibility
- [ ] Security / Compliance / Legal
- [ ] Schema / Seed / Migration
- [ ] Docs / CI / Tooling

## Verification Checklist
- [ ] `prisma/schema.prisma` (SQLite) and `prisma/schema.postgresql.prisma` (PostgreSQL) kept in sync (or N/A)
- [ ] `npx tsc --noEmit` passed
- [ ] `npm run build` passed
- [ ] Smoke & invariant tests passed (`npm run test:smoke`) if routes/auth/ledger/pricing changed
- [ ] Copy passes health & green claims linter (no fabricated reviews, awards, or urgency)
- [ ] Screenshots attached for visible UI changes
- [ ] No `.env`, `*.db`, or secrets committed
