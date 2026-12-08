# CLAUDE.md - heyitsme Engineering Instructions

## Project Overview
- **Repository**: `heyitsme` (digital business card platform: Free plan plus paid Pro)
- **Path**: `D:\ai mem\heyitsme`
- **Current State**: Phases 1–2 (T01–T20) by Antigravity; Phases 3–5 (T21–T31) by Claude, 2026-09-26. See PROJECT_MEMORY.md for remaining manual steps.
- **Your Mission**: Execute Phase 3 (T21–T25), Phase 4 (T26–T30), and Phase 5 (T31).
- **Core Plan**: `D:\download\heyitsme-antigravity-fix-and-improvement-plan.md`
- **Unified Memory**: Read `PROJECT_MEMORY.md` before starting any work. Update it after each phase milestone.

## Strict Product & Architectural Rules
1. **Freemium Product Model** (owner decision, 2026-09-28): Free stays free forever for the basic profile, QR code and NFC link, for a card that uses no Pro feature. Pro and Teams are paid, and Teams has no free tier. When a paid plan ends and is not renewed within 3 days, what it paid for is put on hold (owner decision, 2026-10-06): a personal card that still uses a Pro feature shows a paused page, and a team's public pages are paused and the team is locked until its owner pays. See `docs/billing.md`, Holds. Every price, limit and entitlement is decided on the server (`shared/plans.ts`, `server/billing/`). Payments run through the `PaymentProvider` adapters only: PayMongo (`server/billing/paymongo.ts`) or 2C2P, picked by `PAYMENT_PROVIDER`. Downgrades never delete data. Read `docs/billing.md` before touching billing.
2. **Stack Preservation**: React 19, Vite 7, tRPC 11, Drizzle ORM, PostgreSQL (Supabase), Radix UI, Tailwind CSS, Framer Motion.
3. **Verification**: Run `pnpm check`, `pnpm test`, and `pnpm build` after every task/milestone. Keep all 166+ tests passing.
4. **Caveman Mode**: Terse, fragment-based responses. High signal, low token overhead. Drop pleasantries.

## Verification rules (5 rules)
1. Done means proven.
   - Define the proof before you start.
   - Code proof is the output of `pnpm check`, `pnpm test` and `pnpm build` from this session.
   - UI proof is a screenshot of each changed page, with each changed button and link clicked.
   - If you cannot show the proof, write NOT VERIFIED and name what you did not check.
2. Use it like a user.
   - After the tests pass, run `pnpm dev` and walk the guest draft from `/app/cards/new` to the *Sign in to publish* dialog.
   - Publish past sign-in needs real Google OAuth and a database, so use `docs/runbook.md`, section 8, on staging for that part.
   - Save repeat checks as scripts, as in `scripts/browser-checks.py` and `scripts/smoke.mjs`.
3. Do not grade your own work.
   - For a non-trivial change, get a review from a fresh context before you report done.
   - The no-mistakes pipeline review counts as this review.
   - Do not write a test that restates the implementation.
4. One-way doors need a human.
   - Never push to `main` without approval, because a push to `main` deploys to production on Vercel.
   - Never run a live payment through PayMongo or 2C2P, or set `PAYMENT_PROVIDER_ENV` to production, without approval.
   - Never trigger a real email through Resend (`server/_core/mail.ts`) to a real person without approval.
   - Never run `pnpm db:push` or SQL against the production Supabase database without approval.
   - Never delete user data, cards, contacts or uploads. Prefer archive or move over delete.
5. Corrections become checks.
   - When a mistake repeats or the owner corrects one, propose a test, script or hook that fails on it.
   - Never use a code comment to excuse skipped work.

## Remaining Roadmap

### Phase 3: Advanced Features & Refinements (T21–T25)
- **T21**: Slug Quality & Preservation (`server/routers.ts`, `server/db.ts`, `drizzle/schema.ts`, `server/_core/seo.ts`). Use validated display name prefix + random suffix. Do not rename existing published slugs.
- **T22**: Data Export / Card Recovery (`client/src/pages/Home.tsx`, `client/src/lib/cardKit.ts`, `server/routers.ts`, `server/db.ts`). Add authenticated JSON card export with full fields and portfolio metadata.
- **T23**: Digital Wallet Sharing (`client/src/components/ShareSheet.tsx`). Evaluate Apple/Google Wallet requirements; document credential prerequisites.
- **T24**: Storage Cleanup Sweep (`server/uploadSweep.ts`, `server/storage.ts`). Verify automated sweep of unlinked uploads past grace period.
- **T25**: Accessibility & Color Contrast (`client/src/index.css`, `client/src/components/CardVisual.tsx`). WCAG AA compliance across Midnight, Tide, Sunset themes and high-contrast toggle.

### Phase 4: Production Hardening & Operations (T26–T30)
- **T26**: Security headers (CSP, HSTS, X-Content-Type-Options) in `vercel.json` & Express, rate limiting audit.
- **T27**: Client error telemetry & crash reporting sanitization (`/api/client-error`).
- **T28**: Supabase RLS documentation & migration guide (`drizzle/0003_enable_rls.sql`).
- **T29**: Performance profiling & Web Vitals audit (chunks, compression, font display).
- **T30**: Full E2E & integration verification across guest draft -> OAuth -> publish -> exchange -> export.

### Phase 5: Final Documentation & Launch Handover (T31)
- **T31**: Operational runbook, environment variable checklist, and deployment docs.
