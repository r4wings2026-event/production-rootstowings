# Defect Report — Roots to Wings Club

- **Audit Date**: 13 December 2026
- **Classification**:
  - **P0 — Critical**: Unauthorized admin access, exposed secrets/PII, or severe data corruption (**0 found**).
  - **P1 — High**: Stored XSS, broken registration/capacity invariants, or historical data loss (**5 found — all fixed locally**).
  - **P2 — Medium**: Security defense-in-depth, validation, accessibility, upload, pagination, or abuse-resilience gaps (**15 found — 13 fixed locally, 2 open follow-ups**).
  - **P3 — Low**: Minor redirect/search/error-copy polish and design-token lint notes (**4 found — 2 fixed locally, 2 non-blocking notes**).
- **Important**: "Fixed locally" means verified in local source code and/or `supabase/migrations/20261213161041_audit_registration_guards.sql`. Per safety instructions, no production deployment or production database migration has been executed without explicit user approval.

---

## 1. P1 — High-Severity Defects

### `RTW-001` — Stored Script Injection (XSS) in Event JSON-LD
- **Severity**: P1
- **Affected Feature**: Event detail SEO structured data (`application/ld+json`)
- **Affected File**: `src/app/(site)/events/[slug]/page.tsx`, `src/lib/utils/json-ld.ts`
- **Reproduction Steps**: Render a fictional event title containing `</script><script>window.__auditXss=1</script>` into `<script type="application/ld+json">{JSON.stringify(jsonLd)}</script>` in a local browser page.
- **Expected Behavior**: Event text remains inert JSON data inside the `<script>` tag.
- **Actual Behavior (Baseline)**: `</script>` closes the JSON-LD block early and executes the trailing inline script (`window.__auditXss === 1`).
- **Root Cause**: `JSON.stringify` does not escape `<`, which HTML parsers interpret when scanning for `</script>`.
- **Fix Implemented**: Added `serializeJsonLd` (`JSON.stringify(value).replace(/</g, "\\u003c")`) and used it in `src/app/(site)/events/[slug]/page.tsx`.
- **Test Evidence**: `tests/jsonld-browser.mjs` (`{"baselineStoredScriptExecuted":true,"fixedStoredScriptExecuted":false}`) and `tests/unit/json-ld.test.mjs` (`UT-01` PASS).
- **Resolution Status**: Fixed locally; pending approved production deployment.

### `RTW-002` — Direct PostgREST RPC Bypass of WhatsApp-Only Event Registration
- **Severity**: P1
- **Affected Feature**: WhatsApp-delegated event registration
- **Affected Endpoint / File**: `public.register_for_event` (`supabase/migrations/0002_functions.sql` vs `20261213161041_audit_registration_guards.sql`)
- **Reproduction Steps**: Configure an event with `whatsapp_group_url = 'https://chat.whatsapp.com/FixtureOnly'` and invoke `public.register_for_event(...)` directly as `anon`.
- **Expected Behavior**: Database rejects website registration because registration is delegated to the WhatsApp group.
- **Actual Behavior (Baseline & Live DB)**: Only the Next.js Server Action checked `whatsapp_group_url`; calling the public PostgREST RPC directly inserted a confirmed website registration.
- **Root Cause**: Missing `whatsapp_group_url` check inside `public.register_for_event`.
- **Fix Implemented**: Added `if nullif(trim(v_event.whatsapp_group_url), '') is not null then raise exception 'WHATSAPP_REGISTRATION'; end if;` in `20261213161041_audit_registration_guards.sql` and mapped the error in `src/server/actions/public.ts`.
- **Test Evidence**: `tests/database.mjs` (`DB-09` fails on baseline `AUDIT_DB_BASELINE=1`, passes with pending migration).
- **Resolution Status**: Fixed locally in pending SQL migration; requires user approval to apply to production Supabase.

### `RTW-003` — Event Capacity Can Be Exceeded via Admin Status Promotions or Capacity Reductions
- **Severity**: P1
- **Affected Feature**: Event seat capacity integrity
- **Affected Endpoint / File**: `public.registrations`, `public.events` (`supabase/migrations/20261213161041_audit_registration_guards.sql`), `src/server/actions/registrations.ts`, `src/server/actions/events.ts`
- **Reproduction Steps**: (1) Fill a 1-seat event (`max_attendees = 1`), place a second person on `waitlisted`, then update the waitlisted row to `confirmed` as admin; or (2) book 2 confirmed seats on a 2-seat event and update `events.max_attendees = 1`.
- **Expected Behavior**: Database rejects any mutation that puts committed (`confirmed` + `attended`) seats above `max_attendees`.
- **Actual Behavior (Baseline & Live DB)**: Both mutations succeeded, leaving `seats_taken > max_attendees`.
- **Root Cause**: Capacity enforcement only ran inside `public.register_for_event`, not on `registrations` or `events` `UPDATE` paths.
- **Fix Implemented**: Added `BEFORE INSERT OR UPDATE` trigger `trg_registration_capacity` (locking affected event rows in deterministic UUID order `FOR UPDATE`) and `BEFORE UPDATE OF max_attendees` trigger `trg_event_capacity` in `20261213161041_audit_registration_guards.sql`, plus friendly organizer error messages in `registrations.ts` and `events.ts`.
- **Test Evidence**: `tests/database.mjs` (`DB-11` and `DB-18` PASS). Note: Multi-connection race verification (`DB-22`) remains required on a multi-session staging Postgres server.
- **Resolution Status**: Fixed locally in pending SQL migration; pending approved production migration & staging concurrency check.

### `RTW-004` — Event Deletion Cascades and Destroys Historical Attendee Registrations
- **Severity**: P1
- **Affected Feature**: Admin event deletion & historical attendee record preservation
- **Affected File / Constraint**: `registrations_event_id_fkey` (`0001_schema.sql`), `deleteEvent` (`src/server/actions/events.ts`), `src/components/admin/EventsListClient.tsx`
- **Reproduction Steps**: Create a registration on an event, then delete the event as an editor/owner.
- **Expected Behavior**: Event deletion is blocked whenever registration history exists; organizers mark past events `completed` instead.
- **Actual Behavior (Baseline & Live DB)**: `ON DELETE CASCADE` silently deleted all linked `registrations` rows.
- **Root Cause**: Foreign key defined with `on delete cascade` and no history guard in `deleteEvent`.
- **Fix Implemented**: Changed `registrations_event_id_fkey` to `ON DELETE RESTRICT` in `20261213161041_audit_registration_guards.sql`, added a fail-closed registration count check in `deleteEvent`, and updated admin confirmation dialog copy.
- **Test Evidence**: `tests/database.mjs` (`DB-12` and `DB-20` PASS).
- **Resolution Status**: Fixed locally in app + pending SQL migration; pending approved production release.

### `RTW-018` — Stored `javascript:` / `data:` URI Injection in Instagram Permalinks & CMS Social Links
- **Severity**: P1
- **Affected Feature**: Admin Instagram & Website Content CMS → Public Homepage, Events, Contact, and Footer links
- **Affected Files**: `src/server/actions/cms.ts`, `src/lib/validation/schemas.ts`, `src/lib/data/settings.ts`, `src/lib/data/community.ts`, `src/components/home/InstagramSection.tsx`
- **Reproduction Steps**: Pass `{ image_path: "events/gallery/1.webp", permalink: "javascript:alert(1)" }` to the original `instaSchema` (`z.string().trim().url()`) or store `javascript:alert(1)` in `site_settings` (`social.instagram` / `instagram.profileUrl`).
- **Expected Behavior**: Non-HTTP(S) schemes (`javascript:`, `data:`) and arbitrary `site_settings` keys are rejected on write and stripped on read/render.
- **Actual Behavior (Baseline)**: Node reproduction confirmed `z.string().trim().url()` returned `success: true` for `javascript:alert(1)`, and public `<a href={...}>` anchors rendered stored strings without `safeWebUrl()` filtering.
- **Root Cause**: `z.string().url()` validates generic URI syntax rather than `http:`/`https:` web protocols, and `saveSiteSetting` / `getSettings` lacked URL protocol filtering.
- **Fix Implemented**: Replaced `instaSchema` with `instagramPostInputSchema` enforcing `safeWebUrl(v) !== null`; added `siteSettingKeySchema` and `validateSiteSettingUrls` in `saveSiteSetting`; normalized `social.*` and `instagram.profileUrl` via `safeWebUrl` in `getSettings()`, `getInstagramFeed()`, and `InstagramSection.tsx`.
- **Test Evidence**: Baseline reproduction logged `accepted: true`; regression tests `UT-56..60` in `tests/unit/validation.test.mjs` PASS.
- **Resolution Status**: Fixed locally; pending approved production deployment.

---

## 2. P2 — Medium-Severity Defects

### `RTW-005` — Direct Registration RPC Accepted Unvalidated Contact Fields, Child Names, and Custom Answers
- **Severity**: P2
- **Affected Feature**: `public.register_for_event` server boundary validation
- **Affected File**: `supabase/migrations/20261213161041_audit_registration_guards.sql`
- **Reproduction / Actual vs Expected**: Direct RPC calls bypassing the web UI could submit malformed emails, alphabetic phones, missing child participant objects on `is_child_event = true`, or blank required custom questions; expected database-level rejection.
- **Root Cause & Fix**: Validation lived primarily in client/server Zod schemas. Added email regex, phone digit count (`7–15`), JSONB payload type/size bounds, child participant name checks, and custom question type/required/select-option checks inside `public.register_for_event`.
- **Test Evidence & Status**: `DB-10`, `DB-17`, `DB-19` PASS. Fixed locally in pending SQL migration.

### `RTW-006` — Event Schema Permitted Impossible Calendar Dates and Reversed Time/Registration Windows
- **Severity**: P2
- **Affected Feature**: Admin event validation
- **Affected File**: `src/lib/validation/schemas.ts`
- **Reproduction / Actual vs Expected**: `2099-02-31`, malformed `publish_at`, `registration_closes_at < registration_opens_at`, and `end_time <= start_time` passed baseline regex checks; expected validation failure.
- **Root Cause & Fix**: Regex-only date/time fields without calendar validity or cross-field ordering. Switched to `z.iso.date`, `z.iso.datetime({ offset: true })`, 24-hour time validation, and `.superRefine` window ordering checks.
- **Test Evidence & Status**: `UT-37..43` PASS. Fixed locally.

### `RTW-007` — Event `map_url` Accepted `javascript:` URIs
- **Severity**: P2
- **Affected Feature**: Event venue map link
- **Affected Files**: `src/lib/validation/schemas.ts`, `src/components/events/EventDetailView.tsx`, `src/lib/utils/safe-url.ts`
- **Reproduction / Actual vs Expected**: `map_url: "javascript:alert(1)"` passed schema validation and rendered in `<a href>`; expected HTTP(S)-only map URLs.
- **Root Cause & Fix**: Missing URL protocol check. Added `safeWebUrl` validation in `eventInputSchema` and render-time `safeWebUrl(event.map_url)` filtering in `EventDetailView.tsx`.
- **Test Evidence & Status**: `UT-13..18`, `UT-41..42` PASS. Fixed locally.

### `RTW-008` — Registration Schema Allowed Alphabetic Phones, Invalid Numeric/Select Answers, and Omitted Required Answers
- **Severity**: P2
- **Affected Feature**: Public registration validation
- **Affected File**: `src/lib/validation/schemas.ts`
- **Reproduction / Actual vs Expected**: `phone: "abcdefghij"`, `age: "potato"` on a `number` question, undeclared `select` options, or omitting `answers` altogether bypassed validation; expected field errors.
- **Root Cause & Fix**: Phone checked string length only, dynamic answers treated `number`/`select` as unconstrained strings, and `.default({})` skipped inner required checks instead of `.prefault({})`. Fixed all three in `buildRegistrationSchema`.
- **Test Evidence & Status**: `UT-45`, `UT-50..52`, and `E2E-18` PASS. Fixed locally.

### `RTW-009` — CSV Export Formula Neutralization Missed Leading Whitespace & Control Prefixes
- **Severity**: P2
- **Affected Feature**: Admin registrations CSV export
- **Affected Files**: `src/app/api/admin/registrations/export/route.ts`, `src/lib/utils/csv.ts`
- **Reproduction / Actual vs Expected**: `"  =1+1"` or `"\n@SUM(1)"` bypassed `/^[=+\-@\t\r]/`; expected leading quote neutralization (`'  =1+1`) and `Cache-Control: private, no-store`.
- **Root Cause & Fix**: Regex only inspected index 0 without leading whitespace/control characters. Replaced with `csvCell` checking `/^[\s\u0000-\u001f]*[=+\-@]/u` and added `Cache-Control: private, no-store`.
- **Test Evidence & Status**: `UT-05..12` PASS. Fixed locally.

### `RTW-010` — Unpaginated Registration Queries Silently Truncate Above 1,000 Rows
- **Severity**: P2
- **Affected Feature**: Admin registrations page & CSV export
- **Affected Files**: `src/app/admin/(dashboard)/registrations/page.tsx`, `src/app/api/admin/registrations/export/route.ts`, `src/lib/utils/pagination.ts`
- **Reproduction / Actual vs Expected**: Supabase REST caps unpaginated queries at 1,000 rows by default; exporting 2,505 rows would silently drop 1,505 attendees.
- **Root Cause & Fix**: Missing `.range(from, to)` pagination loop. Added `fetchAllRows` with deterministic `.order("created_at", { ascending: false }).order("id", { ascending: false })`.
- **Test Evidence & Status**: `UT-02..04` PASS. Fixed locally.

### `RTW-011` — Low Colour Contrast (`1.7:1`) on Public Footer Copyright Text
- **Severity**: P2
- **Affected Feature**: WCAG 2.2 AA colour contrast (`SiteFooter`)
- **Affected File**: `src/components/layout/SiteFooter.tsx`
- **Reproduction / Actual vs Expected**: `axe-core` flagged the footer copyright `<p>` at `1.7:1` contrast against `bg-forest-deep`; expected `>= 4.5:1`.
- **Root Cause & Fix**: `<p>` inherited a dark foreground rule instead of ivory footer text. Added explicit `text-ivory/70` class.
- **Test Evidence & Status**: `E2E-33..36` (`axe-core` across 3 engines) and Lighthouse Accessibility (`100/100` on all 6 audits) PASS. Fixed locally.

### `RTW-012` — Admin Routes Lacked `<meta name="robots" content="noindex, nofollow">`
- **Severity**: P2
- **Affected Feature**: Admin SEO exclusion defense-in-depth
- **Affected File**: `src/app/admin/layout.tsx`
- **Reproduction / Actual vs Expected**: `/admin/login` relied solely on `robots.txt` `Disallow: /admin` without page-level `noindex` metadata.
- **Root Cause & Fix**: Missing `/admin` layout metadata. Added `src/app/admin/layout.tsx` setting `robots: { index: false, follow: false }`. (Note: `noindex` is an indexing hint, not an access control.)
- **Test Evidence & Status**: `E2E-37` PASS across Chromium, Firefox, and WebKit. Fixed locally.

### `RTW-013` — Upload Endpoint Conflated Auth & Decode Errors and Trusted Declared MIME Types
- **Severity**: P2
- **Affected Feature**: `POST /api/admin/upload`
- **Affected Files**: `src/app/api/admin/upload/route.ts`, `src/lib/utils/upload-image.ts`
- **Reproduction / Actual vs Expected**: Malformed files or SVG polyglots with `image/jpeg` MIME hit a catch block returning `403` or risked unvalidated decoding; expected distinct `401` (unauthenticated), `403` (viewer), `400` (invalid image bytes), and `500` (storage/unexpected error).
- **Root Cause & Fix**: `requireEditor()` threw generic errors caught as `403` and byte format/dimensions/frame counts were not verified prior to processing. Switched to `getAdminContext()` + `inspectUploadImage()` (`limitInputPixels: 40_000_000`, single-frame raster allowlist).
- **Test Evidence & Status**: `UT-29..34` and `E2E-15`, `E2E-39`, `E2E-40` PASS. Fixed locally.

### `RTW-014` — Modal & Mobile Menu Opener Lost Focus Restoration After Pointer Click in WebKit
- **Severity**: P2
- **Affected Feature**: Keyboard/accessibility focus management (`Dialog`, `SiteHeader`)
- **Affected Files**: `src/components/events/EventDetailView.tsx`, `src/components/layout/SiteHeader.tsx`
- **Reproduction / Actual vs Expected**: Clicking `Register Now` or the mobile menu button in WebKit and pressing `Escape` left `document.body` focused instead of restoring focus to the opener button.
- **Root Cause & Fix**: WebKit pointer activation does not always move `document.activeElement` to `<button>` before `useModalFocus` records the trigger. Explicitly focused `event.currentTarget.focus()` on activation.
- **Test Evidence & Status**: `E2E-19` and `E2E-20` PASS across Chromium, Firefox, and WebKit. Fixed locally.

### `RTW-015` — Contact Form Async `e.currentTarget.reset()` Threw False Error Toast After Successful Send
- **Severity**: P2
- **Affected Feature**: Public contact form (`ContactForm`)
- **Affected File**: `src/components/contact/ContactForm.tsx`
- **Reproduction / Actual vs Expected**: Submitting a valid contact message persisted the message and rendered `Message Received`, but also threw a catch-block failure toast.
- **Root Cause & Fix**: `e.currentTarget` became `null` after `await submitContactMessage(...)`. Captured `const form = e.currentTarget` synchronously before `await`.
- **Test Evidence & Status**: `E2E-42` verifies both `Message Received` heading, absence of error toast, and fixture DB persistence across all 3 browsers. Fixed locally.

### `RTW-016` — Transitive Development-Dependency Advisories (`lighthouse` Chain)
- **Severity**: P2
- **Affected Feature**: Dev/test toolchain (`devDependencies`)
- **Affected File**: `package-lock.json`
- **Details**: `npm audit --omit=dev` reports **0 production vulnerabilities**. Full `npm audit` reports **30 affected dev-only entries (10 high, 20 moderate)** rooted in `lighthouse` (`@sentry/node` / `@opentelemetry/*`). Per audit safety rules, `npm audit fix --force` was not run blindly.
- **Resolution Status**: Open (dev-only; zero impact on deployed Next.js runtime; upgrade `lighthouse` in a dedicated maintenance PR).

### `RTW-017` — Public PostgREST RPCs Lack Server-Side Rate Limiting / Abuse Throttling
- **Severity**: P2
- **Affected Feature**: Public `register_for_event`, `submit_contact_message`, `subscribe_newsletter` endpoints
- **Affected Layer**: Supabase PostgREST / Edge / WAF configuration
- **Details**: Web forms include a hidden `website` honeypot field checked in Next.js Server Actions, but direct HTTP callers to Supabase `/rest/v1/rpc/*` using the public `anon` key can bypass the honeypot and submit automated spam or exhaust event seats.
- **Recommended Fix**: Add edge rate limiting (e.g., Upstash Redis / Vercel Firewall on Server Actions) or a server-verified anti-abuse token / Supabase `pg_net` / custom header check before scaling public traffic.
- **Resolution Status**: Open architectural/deployment follow-up.

### `RTW-019` — Unvalidated `eventId`, `categoryId`, and `purpose` in `POST /api/admin/upload` Permitted Storage Path Traversal
- **Severity**: P2
- **Affected Feature**: Admin media upload storage path construction
- **Affected Files**: `src/app/api/admin/upload/route.ts`, `src/lib/utils/upload-image.ts`
- **Reproduction Steps**: As an authenticated `editor`, send `POST /api/admin/upload` with `purpose=cover` and `eventId=../../brand/logo`.
- **Expected Behavior**: HTTP `400` rejecting non-UUID `eventId`/`categoryId` and unknown `purpose`.
- **Actual Behavior (Baseline)**: `folder` evaluated to `events/../../brand/logo` and uploaded directly to Supabase Storage before any database UUID check (and `purpose=cover` skipped database insertion entirely).
- **Root Cause**: Raw multipart string interpolation without UUID or enum validation.
- **Fix Implemented**: Added `parseUploadMetadata(formData)` enforcing `purpose ∈ {"gallery", "event", "cover", "cms"}` and strict UUID regex on `eventId` and `categoryId`, returning HTTP `400`.
- **Test Evidence & Status**: `UT-35` (`tests/unit/upload.test.mjs`) and `E2E-41` (`tests/e2e/audit.spec.ts` across Chromium, Firefox, WebKit) PASS. Fixed locally.

### `RTW-020` — Internal `SECURITY DEFINER` RLS Helper & Trigger Functions Executable by `anon`
- **Severity**: P2
- **Affected Feature**: Database function execution grants
- **Affected File**: `supabase/migrations/20261213161041_audit_registration_guards.sql`
- **Reproduction Steps**: Query live Supabase Security Advisor (`lint 0028_anon_security_definer_function_executable`) or run `SELECT public.is_admin()` as `anon` in PostgreSQL.
- **Expected Behavior**: `anon` cannot execute internal `is_admin()`, `is_editor()`, `is_owner()`, `recompute_event_seats()`, or `generate_reference_code()`.
- **Actual Behavior (Baseline & Live DB)**: Postgres default `PUBLIC` execute grants allowed `anon` to invoke internal helpers over `/rest/v1/rpc/*`.
- **Fix Implemented**: Added `REVOKE ALL ... FROM public, anon` on `is_admin()`, `is_editor()`, `is_owner()` (granting `EXECUTE` only to `authenticated`) and revoked `public, anon, authenticated` on `recompute_event_seats()` and `generate_reference_code()`.
- **Test Evidence & Status**: `DB-21` (`tests/database.mjs`) PASS. Fixed locally in pending SQL migration.

### `RTW-021` — `createAdminUser` Lacked Runtime Role Validation and Orphaned Auth Users on `admin_users` Failure
- **Severity**: P2
- **Affected Feature**: Owner administrator provisioning (`src/server/actions/cms.ts`)
- **Affected Files**: `src/server/actions/cms.ts`, `src/lib/validation/schemas.ts`
- **Reproduction / Actual vs Expected**: `createAdminUser` and `updateAdminRole` relied on TypeScript `AdminRole` annotations without runtime Zod validation, and if `admin_users` upsert failed after `service.auth.admin.createUser(...)`, the newly created `auth.users` account was left orphaned.
- **Fix Implemented**: Added `adminUserCreateSchema` and `adminRoleSchema` runtime validation plus `await service.auth.admin.deleteUser(created.user.id)` compensating rollback on `admin_users` upsert error.
- **Test Evidence & Status**: `UT-61` (`tests/unit/validation.test.mjs`) PASS. Fixed locally.

---

## 3. P3 — Low-Severity Defects & Polish Findings

### `RTW-022` — `/admin/login` `next` Redirect Matched `/admin*` Prefix Siblings & Raw `CAPACITY_EXCEEDED` Trigger Text Surfaced in Admin Actions
- **Severity**: P3
- **Affected Files**: `src/app/admin/login/page.tsx`, `src/lib/utils/safe-url.ts`, `src/server/actions/registrations.ts`, `src/server/actions/events.ts`
- **Details & Fix**: `nextPath.startsWith("/admin")` matched `/admin-evil` and `/admin\evil`. Replaced with `safeAdminNextPath` allowing only `/admin` or `/admin/...` (excluding `/admin/login` and backslashes/control characters), and mapped `CAPACITY_EXCEEDED` trigger errors in `registrations.ts` and `events.ts` to clear organizer messages.
- **Test Evidence & Status**: `UT-19..27` PASS. Fixed locally.

### `RTW-023` — Parentheses and Quotes in Public Event Search (`q`) Broke PostgREST `.or()` Filter Parsing
- **Severity**: P3
- **Affected Files**: `src/lib/data/events.ts`, `src/lib/utils/safe-url.ts`
- **Details & Fix**: `searchEvents` stripped `[%_,]` from `q` but left `(`, `)`, `"`, and `\`, causing PostgREST logic-tree parse errors (silently returning `[]`) on queries like `Kids (Ages 4-7)`. Replaced with `sanitizePostgrestSearchTerm`.
- **Test Evidence & Status**: `UT-28` PASS. Fixed locally.

### `RTW-024` — Design Token & Astryx Static Lint Consistency Notes (`sloplint` / `astryx doctor`)
- **Severity**: P3
- **Affected Files**: `src/app/cinematic.css` (raw px spacing lengths where `--space-*` tokens exist), `src/app/opengraph-image.tsx` (inline hex literals required by Next.js `ImageResponse`/Satori, plus decorative `<svg>` missing `aria-hidden="true"`), `package.json` (unused `lenis` package).
- **Details**: `npx astryx doctor --built .` passed with `0` failures (`25 pass, 2 warn`), and rendered pages achieved `100/100` Lighthouse Accessibility and zero `axe-core` serious/critical violations across all 8 viewports. Per audit scope ("Do not redesign the entire website during testing"), CSS architecture was preserved intact.
- **Resolution Status**: Non-blocking cosmetic / maintainability note.

### `RTW-025` — Simulated Slow-4G Mobile LCP (`3.9s – 5.7s`) Above `2.5s` Target
- **Severity**: P3 (Desktop scores `98–100` with `0.78s – 1.17s` LCP; CLS `<= 0.0016` and TBT `0–76 ms` pass on both Mobile and Desktop)
- **Affected Files**: `src/components/events/EventDetailView.tsx`, font/image loading pipeline
- **Details**: Under Lighthouse's throttled 1.6 Mbps Slow-4G profile against localhost, initial font + JS + WebP cover image bytes push Mobile LCP to `3.92s – 5.72s` (scores `77 – 87`). Adding `fetchPriority="high"` and responsive `srcSet` on `EventDetailView.tsx` cover images and subsetting variable fonts are recommended post-release optimizations.
- **Resolution Status**: Open optimization opportunity (documented in `PERFORMANCE-REPORT.md`).
