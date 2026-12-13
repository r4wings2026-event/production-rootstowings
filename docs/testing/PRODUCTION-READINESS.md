# Production Readiness Assessment — Roots to Wings Club

> Release update: see [the approved production release record](./RELEASE-2026-12-13.md). The audit decision and pending-deployment statements below describe the pre-release assessment; manual-verification limitations still apply.

- **Assessment Date**: 13 December 2026
- **Scope**: Complete Next.js 16 + Supabase full-stack application (`e:\client\rootstowings`), **excluding payments** per explicit user instruction (`ignore payments`).
- **Production Safety Compliance**: Zero production database writes, zero destructive operations, zero real customer emails or WhatsApp group joins, and zero unapproved deployments were performed during this audit.

---

## Release Decision: `NOT READY FOR PRODUCTION` *(Pending Approved Migration & Deployment of Verified Local Fixes)*

### Why This Gate Decision Applies Right Now
All **5 P1 defects** (`RTW-001`, `RTW-002`, `RTW-003`, `RTW-004`, `RTW-018`) and **12 P2/P3 defects** discovered during this audit have been **fixed and verified locally across 220 passing automated tests**, and the clean production build succeeds with zero TypeScript or ESLint errors.

However, because modifying the live production database and deploying without explicit approval were strictly prohibited during testing, **read-only inspection of the live Supabase project (`xcjaazlkjcxnalyuwvpo`) confirms that the currently deployed production environment still lacks**:
1. **`supabase/migrations/20261213161041_audit_registration_guards.sql`**:
   - Live `registrations_event_id_fkey` still uses `ON DELETE CASCADE` instead of `ON DELETE RESTRICT` (`RTW-004`).
   - Live `public.register_for_event` still lacks the `whatsapp_group_url` direct-RPC bypass guard (`RTW-002`) and server-side contact/child/question validation (`RTW-005`).
   - Live `public.registrations` and `public.events` still lack `trg_registration_capacity` and `trg_event_capacity` admin overbooking guards (`RTW-003`).
   - Live internal `SECURITY DEFINER` helpers (`is_admin`, `is_editor`, `is_owner`, `recompute_event_seats`) are still executable by `anon` (`RTW-020`).
2. **Deployment of Local Application Fixes**:
   - Event JSON-LD `<script>` boundary escaping (`RTW-001`), Instagram/CMS `javascript:` URL blocking (`RTW-018`), upload `eventId`/`categoryId` UUID path-traversal validation (`RTW-019`), `sharp` decoded-byte upload validation (`RTW-013`), paginated >1,000-row registration exports (`RTW-010`), whitespace-prefixed CSV formula neutralization (`RTW-009`), footer contrast fix (`RTW-011`), and `/admin` `noindex` metadata (`RTW-012`) must be deployed.

> **Path to Release**: Once you approve and apply `supabase/migrations/20261213161041_audit_registration_guards.sql` and deploy this verified build, the release status immediately upgrades to **`CONDITIONALLY READY — MANUAL VERIFICATION REQUIRED`** (subject only to the hosted/manual checks in Section 4 below).

---

## 1. Final Verification Summary

| Metric / Gate | Result |
| --- | --- |
| **Total Automated Test Cases** | **221** (`66` Node unit + `22` embedded PostgreSQL + `132` Playwright cross-browser E2E + `1` standalone browser XSS proof) |
| **Passed Tests** | **220** |
| **Failed Tests** | **0** |
| **Skipped Tests** | **1** (`DB-22`: multi-connection PostgreSQL race — PGlite is single-connection) |
| **Critical (`P0`) Vulnerabilities** | **0** |
| **High-Priority (`P1`) Defects** | **5 found — 5 fixed locally** (`0` unaddressed in local code/migration; awaiting approved prod migration & deploy) |
| **Medium/Low (`P2`/`P3`) Defects** | **19 found — 15 fixed locally, 4 open non-blocking follow-ups** (`RTW-016` dev-only npm advisories, `RTW-017` RPC rate limiting, `RTW-024` CSS token lint notes, `RTW-025` Slow-4G mobile LCP tuning) |
| **Secrets & Git History Scan** | **0 findings** across 316 unique text blobs in 13 commits; `SUPABASE_SERVICE_ROLE_KEY` isolated via `server-only` |
| **Dependency Vulnerabilities** | **0 in production dependencies** (`141` prod packages); `30` transitive entries (`10` high, `20` moderate) in dev-only `lighthouse` chain |
| **TypeScript / ESLint / Astryx Doctor** | `typecheck`: **PASS** · `eslint`: **PASS** · `astryx doctor --built .`: **PASS (`25 pass, 2 warn, 0 fail`)** |
| **Production Build (`npm run build`)** | **PASS** (Next.js `16.5.1` webpack production build; all 35 routes compiled cleanly) |

---

## 2. Quality, Performance, Accessibility & Browser Evidence

### Performance Measurements (Headless Lighthouse v12.8.2 & HTTP Loopback)
- **Desktop (`desktopConfig` Broadband + 1× CPU)**:
  - `/`: **Performance `99`** (`LCP 932 ms`, `FCP 492 ms`, `TBT 0 ms`, `CLS 0.0009`)
  - `/events/fixture-gathering`: **Performance `98`** (`LCP 1,166 ms`, `FCP 450 ms`, `TBT 0 ms`, `CLS 0.00004`)
  - `/contact`: **Performance `100`** (`LCP 777 ms`, `FCP 450 ms`, `TBT 0 ms`, `CLS 0.0010`)
- **Simulated Mobile (`Slow-4G 1.6 Mbps + 4× CPU`)**:
  - `/`: **Performance `81`** (`LCP 4,679 ms`, `FCP 2,114 ms`, `TBT 17 ms`, `CLS 0.0016`)
  - `/events/fixture-gathering`: **Performance `77`** (`LCP 5,718 ms`, `FCP 1,961 ms`, `TBT 76 ms`, `CLS 0.0000`)
  - `/contact`: **Performance `87`** (`LCP 3,922 ms`, `FCP 1,811 ms`, `TBT 20 ms`, `CLS 0.0000`)
- **Local HTML Response Medians**: `2.4 ms – 16.1 ms` across `/`, `/events`, `/events/fixture-gathering`, `/contact`, and `/admin/login`.

### Accessibility & SEO Findings
- **Lighthouse Accessibility**: **100 / 100** across all 6 mobile and desktop audits.
- **Lighthouse Best Practices & SEO**: **100 / 100** across all 6 mobile and desktop audits.
- **`axe-core` WCAG 2.0 / 2.1 / 2.2 A & AA**: **0 critical or serious violations** across `/`, `/contact`, `/admin/login`, and `/events/fixture-gathering` in Chromium, Firefox, and WebKit (12/12 passes after fixing `RTW-011` footer contrast).
- **Keyboard, Focus & Motion**: Modal focus trapping (`18` Tab cycles), `Escape` dismissal + trigger focus restoration (`RTW-014` fixed for WebKit), mobile drawer keyboard/route close, lightbox `Escape` close, `prefers-reduced-motion: reduce`, and `javaScriptEnabled: false` fallback all verified across 3 browser engines.

### Cross-Browser & Multi-Viewport Compatibility
- **Engines Verified**: Headless **Chromium**, **Firefox**, and **WebKit** (`44` scenarios × `3` engines = **132 / 132 passed**).
- **Viewports Verified (Zero Horizontal Overflow)**: `320px`, `375px`, `390px`, `430px`, `768px`, `1024px`, `1440px`, and `1920px` across all 3 engines (36 full-page screenshots captured in `.hallmark/audit/screenshots/`).
- *Note*: Viewport and engine tests use Playwright browser emulation, not physical iPhone/Android hardware.

---

## 3. Excluded & Unimplemented Features (Scope Transparency)

1. **Payments (`ignore payments`)**: Excluded per explicit user instruction. No payment collection, UPI QR, UTR verification, or refund workflow was tested or enabled.
2. **Digital Tickets / PDF / Entry QR Check-In**: **Not implemented** in this codebase. Website registration issues an 8-character reference code (`reference_code`) on confirmation; if PDF tickets or QR door scanning are desired for future events, they must be built and audited separately.
3. **Transactional Email Delivery**: **Not implemented** (`src/lib/notifications.ts` is an intentional v1 no-op hook). Attendees must save their on-screen reference code (or join the event's WhatsApp group when `whatsapp_group_url` is configured) until an email provider such as Resend is integrated.

---

## 4. Pre-Launch Checklist & Manual Verification Still Required

Before declaring `READY FOR PRODUCTION` on the live domain:
1. **Approve & Apply Database Migration**: Review and apply [`20261213161041_audit_registration_guards.sql`](../../supabase/migrations/20261213161041_audit_registration_guards.sql) to Supabase project `xcjaazlkjcxnalyuwvpo` (after backing up any live data).
2. **Multi-Connection Concurrency Verification (`DB-22`)**: Run a two-connection parallel registration & waitlist-promotion test against a staging Supabase/Postgres instance to confirm `FOR UPDATE` row locking under real concurrent TCP sessions.
3. **Enable Supabase Leaked-Password Protection**: Turn on HaveIBeenPwned password protection in Supabase Dashboard → Authentication → Attack Protection / Providers.
4. **Deploy Verified Application Build & Check Production Env Vars**:
   - Confirm `NEXT_PUBLIC_SITE_URL` matches the canonical production HTTPS domain so `/sitemap.xml`, `/robots.txt`, and Open Graph URLs resolve accurately.
   - Confirm `SUPABASE_SERVICE_ROLE_KEY` is set only in server-side hosting secrets (never prefixed with `NEXT_PUBLIC_`).
5. **Manual Hosted Smoke Checks**:
   - Sign in/out on the hosted `/admin/login` with a real authorized administrator account and verify `owner`/`editor`/`viewer` role enforcement and live image upload to the `media` Storage bucket.
   - Verify layout, touch targets, and outbound WhatsApp group invite handoff on at least one physical iOS device and one physical Android device.
   - Configure edge rate limiting (e.g., Vercel Firewall / Upstash) on public form/RPC endpoints (`RTW-017`) before high-volume public campaigns.

---

## 5. Companion Audit Deliverables
- [`TESTING-PLAN.md`](./TESTING-PLAN.md)
- [`TEST-CASES.md`](./TEST-CASES.md)
- [`SECURITY-AUDIT.md`](./SECURITY-AUDIT.md)
- [`PERFORMANCE-REPORT.md`](./PERFORMANCE-REPORT.md)
- [`BUG-REPORT.md`](./BUG-REPORT.md)
