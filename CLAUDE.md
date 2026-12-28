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
3. **Verification**: Run `pnpm check`, `pnpm test`, and `pnpm build` after every task/milestone. Keep all tests passing.
4. **Caveman Mode**: Terse, fragment-based responses. High signal, low token overhead. Drop pleasantries.

## Verification rules (5 rules)
1. Done means proven.
   - Define the proof before you start.
   - Code proof is the output of `pnpm check`, `pnpm test` and `pnpm build` from this session.
   - `pnpm test` skips `server/rls.test.ts` when the Supabase variables are absent. Name each skipped test in your report.
   - UI proof is a screenshot of each changed page, with each changed button and link clicked.
   - If you cannot show the proof, write NOT VERIFIED and name what you did not check.
2. Use it like a user.
   - After the tests pass, run `pnpm dev` with no production value in `.env`, open `http://localhost:3000/app/cards/new`, save a guest draft, and click *Sign in to publish* until the *Sign in to publish your card* dialog shows.
   - Publish past sign-in needs real Google OAuth and a database. Use `docs/runbook.md`, section 8, with a test Google account. heyitsme has no staging environment, so ask the owner which environment to use before you start.
   - Save repeat checks as scripts in `scripts/`, as in `scripts/smoke.mjs`. Run a script again before you use it as proof.
3. Do not grade your own work.
   - For a non-trivial change, get a review from a fresh context before you report done.
   - Product work ships through Infinitary at Careful rigor, where an independent review from a fresh context counts as this review.
   - Internal-only work ships as a direct PR. Use `/code-review`, or a subagent that did not see the build conversation.
   - Do not write a test that restates the implementation.
4. One-way doors need a human.
   - Never push to `main` or merge a PR into `main` without approval, because each one deploys to production on Vercel.
   - Never run a live payment or a refund through PayMongo or 2C2P without approval.
   - Never set `PAYMENT_PROVIDER_ENV` to production, use a live `PAYMONGO_SECRET_KEY`, or turn on `PAYMENTS_ENABLED`, `PLAN_LIMITS_ENABLED` or `TEAMS_BILLING_ENABLED` in production without approval.
   - Never trigger a real email through Resend (`sendMail` in `server/_core/mail.ts`) to a real person without approval. The exchange form, a team invitation, a settled payment and `/api/cron/plans` each send one.
   - Never run SQL against the production Supabase database without approval.
   - Never run `pnpm dev`, `pnpm start` or `pnpm test` with production values in `.env`, because `ensureSchema` changes the schema on first database use.
   - Do not use `pnpm db:push`. `docs/database.md` gives the schema procedure.
   - Never delete production user data, cards, contacts or uploads by hand or by script without approval. Prefer archive or move over delete.
   - The delete functions that the product gives to its users are not part of this rule.
   - Never change production environment variables on Vercel, promote or roll back a deployment, rotate `JWT_SECRET`, call `/api/cron/plans` on production, or force-push to `origin` without approval.
5. Corrections become checks.
   - When a mistake repeats or the owner corrects one, propose a test, script or hook that fails on it.
   - Never use a code comment to excuse skipped work. Name each skipped test or step in your report.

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
