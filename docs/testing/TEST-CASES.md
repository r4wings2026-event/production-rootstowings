# Test Cases & Execution Evidence — Roots to Wings Club

- **Audit Date**: 13 December 2026
- **Scope**: Complete application excluding payments (`ignore payments`). Zero production database mutations or live third-party calls.

---

## 1. Execution Summary

| Test Suite | Command / Script | Total | Passed | Failed | Skipped |
| --- | --- | ---: | ---: | ---: | ---: |
| Node Unit, Validation & Security Primitives | `npm run test:unit` | 66 | 66 | 0 | 0 |
| Embedded PostgreSQL Migrations, Triggers, RPCs & RLS | `npm run test:database` | 22 | 21 | 0 | 1 |
| Cross-Browser E2E, Responsive, Motion, `axe` & Admin Lifecycle (`chromium`, `firefox`, `webkit`) | `npm run test:e2e` | 132 | 132 | 0 | 0 |
| Standalone Browser Stored-XSS Escaping Proof | `node --experimental-strip-types tests/jsonld-browser.mjs` | 1 | 1 | 0 | 0 |
| **Total Automated Functional & Security Cases** | | **221** | **220** | **0** | **1** |

### Additional Non-Test Audit Runs Executed
- **TypeScript & Route Typegen (`npm run typecheck`)**: Passed (`exit 0`).
- **ESLint (`npm run lint`)**: Passed (`exit 0`).
- **Production Next.js Build (`npm run build`)**: Passed (`exit 0`, all 35 static/SSG/dynamic routes compiled cleanly).
- **Git Working-Tree & Reachable-History Secrets Scan (`node tests/secrets-scan.mjs`)**: Scanned 316 unique text blobs across 13 commits — **0 credential findings** (`exit 0`).
- **Headless Lighthouse v12.8.2 Lab Audits (`node tests/performance.mjs`)**: **6 audits executed** (`/`, `/events/fixture-gathering`, `/contact` × Mobile Slow-4G & Desktop Broadband) — all 6 scored **100 Accessibility, 100 Best Practices, 100 SEO**; Desktop Performance **98–100**, Mobile Slow-4G Performance **77–87**.
- **HTTP Loopback & Bundle Inventory (`node tests/http-performance.mjs`)**: **25 HTTP GET samples** across 5 routes (`2.4 ms – 16.1 ms` median HTML response) + 85 JS chunk inventory.
- **Astryx Build Doctor (`npx astryx doctor --built .`)**: Passed (`25 pass, 2 warn, 0 fail`).
- **Hallmark Static Design Lint (`sloplint.mjs src`)**: Executed across 91 source files (findings catalogued under `RTW-024` / cosmetic notes).

> *Note on Playwright execution*: In the full 132-case matrix run, 131/132 passed on the first execution; `[webkit] lifecycle.spec.ts` initially typed into `#ev-title` before the client TipTap editor finished hydrating. After adding a deterministic hydration check (`waitForLoadState('networkidle')` + toolbar visibility), `lifecycle.spec.ts` passed across all 3 engines (`chromium` 5.0s, `firefox` 5.6s, `webkit` 7.7s), completing all 132/132 distinct browser cases on the identical production build.

---

## 2. Detailed Test Case Matrix

### A. Unit, Validation & Security Primitives (`tests/unit/*.test.mjs`, `tests/whatsapp.test.mjs` — 66 cases)

| ID | Category | Test Case Description | Result |
| --- | --- | --- | --- |
| `UT-01` | Security / XSS | `serializeJsonLd` escapes `<` (`\u003c`) so `</script><script>...` cannot break out of `<script type="application/ld+json">`, while `JSON.parse` round-trips identically | PASS |
| `UT-02..04` | Reliability / REST | `fetchAllRows` paginates cleanly across 2,505 rows (>1,000 PostgREST default cap), fails closed on mid-stream page error, and handles empty result sets | PASS |
| `UT-05..12` | Security / CSV | `csvCell` neutralizes `=`, `+`, `-`, `@` formulas including leading spaces, tabs, and newlines (`"  =1+1"`, `"\t=1+1"`, `"\n@SUM(1)"`), escapes embedded quotes, and handles `null` | PASS |
| `UT-13..18` | Security / URLs | `safeWebUrl` rejects `javascript:`, `data:`, `//evil.invalid`, credentialed URLs (`https://user:pass@...`), and malformed hosts while retaining valid `http(s)` links | PASS |
| `UT-19..28` | Security / Auth & Search | `safeAdminNextPath` rejects external origins, `//evil.invalid`, `/admin-evil`, `/admin\evil`, and `/admin/login` loops while retaining `/admin` subpaths; `sanitizePostgrestSearchTerm` strips `[%_,()"\\]` delimiters | PASS |
| `UT-29..35` | Security / Upload | `inspectUploadImage` decodes real PNG bytes via `sharp` and rejects fake JPEG text, SVG disguised as `image/jpeg`, empty files, `>10 MB` buffers, and `text/html`; `parseUploadMetadata` blocks `../../` path traversal in `eventId`/`categoryId` and unknown `purpose` values | PASS |
| `UT-36..43` | Validation / Events | `eventInputSchema` normalizes blank WhatsApp links, rejects impossible calendar dates (`2099-02-31`, `2099-13-01`, `2099-00-01`), negative capacities, reversed registration windows, malformed timestamps, `javascript:` map URLs, and reversed same-day `start_time`/`end_time` | PASS |
| `UT-44..52` | Validation / Registration | `buildRegistrationSchema` accepts valid adults, rejects alphabetic phone numbers, missing privacy consent, invalid emails, missing child participant names, counts exceeding remaining seats, non-numeric `number` answers, undeclared `select` options, and omitted required answers | PASS |
| `UT-53..55` | Validation / Public & HTML | `contactMessageSchema` rejects too-short messages; `newsletterSchema` rejects invalid emails; `sanitizeEditorialHtml` strips `<script>`, `<img onerror>`, and `javascript:` links | PASS |
| `UT-56..61` | Security / CMS & Admin | `instagramPostInputSchema` rejects `javascript:` and `data:` permalinks; `siteSettingKeySchema` & `validateSiteSettingUrls` block arbitrary keys and unsafe social/profile URLs; `adminUserCreateSchema` rejects unenumerated roles (`superadmin`) and normalizes email | PASS |
| `UT-62..66` | Validation / WhatsApp | `normalizeWhatsAppGroupUrl` preserves valid `https://chat.whatsapp.com/<invite>` codes, trims whitespace/host casing, treats blank as website registration, and rejects wrong hosts, unsafe schemes, credentials, missing codes, and nested paths | PASS |

### B. Isolated PostgreSQL Schema, Triggers, RPCs & RLS (`tests/database.mjs` — 22 cases)

| ID | Category | Test Case Description | Result |
| --- | --- | --- | --- |
| `DB-01` | RLS / Anon | `anon` role receives `permission denied` on `SELECT` from `registrations`, `contact_messages`, `newsletter_subscribers`, and `admin_users` | PASS |
| `DB-02` | RLS / Ordinary User | Authenticated non-admin user sees `0` rows from `registrations` and `admin_users` | PASS |
| `DB-03` | RLS / Privilege Escalation | Authenticated non-admin cannot `INSERT` into `events` or self-grant `owner` in `admin_users` | PASS |
| `DB-04` | RLS / Viewer Role | `viewer` admin role is blocked by RLS from mutating `events` | PASS |
| `DB-05` | RLS / Owner Role | `owner` admin role can insert events through migrated RLS policies | PASS |
| `DB-06` | Registration RPC | Valid anonymous registration persists, increments `events.seats_taken`, and rejects duplicate submission | PASS |
| `DB-07` | Capacity Atomicity | `max_attendees = 1` rejects second registration with `FULL` and leaves row count at `1` | PASS |
| `DB-08` | Waitlist | Full event with `allow_waitlist = true` places extra registrant on `waitlisted` without incrementing `seats_taken` | PASS |
| `DB-09` | WhatsApp Guard (`RTW-002`) | Direct `anon` call to `register_for_event` on an event with `whatsapp_group_url` is rejected with `WHATSAPP_REGISTRATION` | PASS |
| `DB-10` | RPC Validation (`RTW-005`) | Direct RPC call with invalid email/phone is rejected independently of frontend Zod validation | PASS |
| `DB-11` | Admin Capacity (`RTW-003`) | Promoting a `waitlisted` row to `confirmed` when event is at capacity is rejected with `CAPACITY_EXCEEDED` | PASS |
| `DB-12` | History Integrity (`RTW-004`) | Deleting an event that has registrations is blocked by `ON DELETE RESTRICT` foreign key | PASS |
| `DB-13` | Lifecycle Guards | `draft` events, `registration_enabled = false`, and past `registration_closes_at` reject RPC registrations | PASS |
| `DB-14` | Email Normalization | Case-insensitive duplicate email (`Case@...` vs `case@...`) is rejected with `DUPLICATE` | PASS |
| `DB-15` | Cancellation Recovery | Setting registration to `cancelled` decrements `seats_taken` to `0` and allows a new confirmed booking | PASS |
| `DB-16` | Bounds Check | `p_attendees = 0` and `p_attendees = 21` are rejected with `INVALID_ATTENDEES` | PASS |
| `DB-17` | Child Events | `is_child_event = true` requires non-empty participant names inside `register_for_event` | PASS |
| `DB-18` | Capacity Shrink (`RTW-003`) | Reducing `events.max_attendees` below committed `confirmed`/`attended` seats is rejected with `CAPACITY_EXCEEDED` | PASS |
| `DB-19` | Custom Questions (`RTW-005`) | Omitting a required custom `select` question at the RPC boundary raises `INVALID_ANSWERS` | PASS |
| `DB-20` | Event Lifecycle | Transitioning an event across `draft` → `published` → `completed` preserves existing registration rows | PASS |
| `DB-21` | Function Grants (`RTW-020`) | `anon` receives `permission denied` on `is_admin()`, `is_editor()`, `is_owner()`, and `generate_reference_code()`, while `authenticated` owner `is_owner()` succeeds | PASS |
| `DB-22` | Concurrency Race | Multi-connection parallel `FOR UPDATE` race test | SKIP (PGlite is single-connection) |

### C. Cross-Browser E2E, Responsive, Motion, Accessibility & Lifecycle (`tests/e2e/*.spec.ts` — 44 scenarios × 3 engines = 132 cases + 1 standalone browser XSS proof)

| ID | Engines | Test Scenario | Result |
| --- | --- | --- | --- |
| `E2E-01..12` | Chromium, Firefox, WebKit | Direct navigation, full reload, visible `<h1>`, font readiness, zero `pageerror`, zero broken `<img>`, and `X-Frame-Options: DENY` + `X-Content-Type-Options: nosniff` across `/`, `/about`, `/events`, `/events/fixture-gathering`, `/events/fixture-whatsapp`, `/events/fixture-closed`, `/events/fixture-past`, `/gallery`, `/impact`, `/contact`, `/privacy`, `/admin/login` | 36 / 36 PASS |
| `E2E-13` | Chromium, Firefox, WebKit | Unknown event slug (`/events/no-such-fixture`) and unknown path (`/no-such-page`) return HTTP `404` | 3 / 3 PASS |
| `E2E-14` | Chromium, Firefox, WebKit | Anonymous direct HTTP requests (`maxRedirects: 0`) to 14 `/admin/*` routes and `/api/admin/registrations/export` are denied/redirected to `/admin/login` | 3 / 3 PASS |
| `E2E-15` | Chromium, Firefox, WebKit | Anonymous `POST /api/admin/upload` is rejected (`401`) | 3 / 3 PASS |
| `E2E-16` | Chromium, Firefox, WebKit | WhatsApp-configured event renders external `https://chat.whatsapp.com/...` CTA with `rel="noopener noreferrer"` and hides website `Register Now` button without joining any group | 3 / 3 PASS |
| `E2E-17` | Chromium, Firefox, WebKit | Closed and completed/past events disable or omit active registration buttons | 3 / 3 PASS |
| `E2E-18` | Chromium, Firefox, WebKit | Registration dialog rejects invalid alphabetic phone, submits valid booking, and displays confirmation reference code `FIXTURE1` | 3 / 3 PASS |
| `E2E-19` | Chromium, Firefox, WebKit | Registration dialog traps `Tab` focus across 18 presses and `Escape` closes modal & restores focus to trigger button | 3 / 3 PASS |
| `E2E-20` | Chromium, Firefox, WebKit | Mobile hamburger menu (`390×844`) opens dialog, restores focus on `Escape`, navigates to `/about`, and auto-closes | 3 / 3 PASS |
| `E2E-21` | Chromium, Firefox, WebKit | Photo gallery opens lightbox dialog and closes cleanly via `Escape` | 3 / 3 PASS |
| `E2E-22..29` | Chromium, Firefox, WebKit | Responsive layout & zero horizontal overflow (`scrollWidth <= innerWidth + 1`) after full-page scroll down/up across `/`, `/events/fixture-gathering`, `/contact`, `/admin/login` at `320px`, `375px`, `390px`, `430px`, `768px`, `1024px`, `1440px`, and `1920px` (36 full-page screenshots saved under `.hallmark/audit/screenshots/`) | 24 / 24 PASS |
| `E2E-30` | Chromium, Firefox, WebKit | Motion verification: GSAP/ScrollTrigger hero entrance (`opacity > 0`), 3x rapid top-to-bottom-to-top scroll cycles, viewport resize to mobile, route navigation `/about` and browser `goBack()` remount with zero console/page errors and visible `<h1>` | 3 / 3 PASS |
| `E2E-31` | Chromium, Firefox, WebKit | `prefers-reduced-motion: reduce` renders hero headline and primary CTA immediately | 3 / 3 PASS |
| `E2E-32` | Chromium, Firefox, WebKit | `javaScriptEnabled: false` retains server-rendered hero copy and working navigation links | 3 / 3 PASS |
| `E2E-33..36` | Chromium, Firefox, WebKit | `axe-core` WCAG 2.0/2.1/2.2 A & AA scans on `/`, `/contact`, `/admin/login`, and `/events/fixture-gathering` report zero critical or serious violations | 12 / 12 PASS |
| `E2E-37` | Chromium, Firefox, WebKit | SEO & indexing controls: `/sitemap.xml` lists public events, `/robots.txt` disallows `/admin`, and `/admin/login` renders `<meta name="robots" content="noindex, nofollow">` | 3 / 3 PASS |
| `E2E-38` | Chromium, Firefox, WebKit | Fixture `owner` login, navigation across all 11 admin dashboard sections, logout, and post-logout `307` redirect verification | 3 / 3 PASS |
| `E2E-39..41` | Chromium, Firefox, WebKit | Upload API role & input guards: `viewer` denied (`403`), `editor` malformed image rejected (`400`), `editor` path-traversal `eventId=../../brand/logo` rejected (`400`) | 9 / 9 PASS |
| `E2E-42` | Chromium, Firefox, WebKit | Contact form submission shows `Message Received` without false error toast and persists in isolated fixture backend | 3 / 3 PASS |
| `E2E-43` | Chromium, Firefox, WebKit | Simulated backend `503` outage during newsletter signup displays user-friendly error message and preserves typed email input | 3 / 3 PASS |
| `E2E-44` | Chromium, Firefox, WebKit | Admin event lifecycle (`lifecycle.spec.ts`): editor login → create draft event with WhatsApp invite → verify auto-slug & draft persistence → publish → edit title → verify public event page WhatsApp CTA → unpublish → mark completed | 3 / 3 PASS |
| `XSS-01` | Chromium (`jsonld-browser.mjs`) | Blank-page script boundary proof: raw `JSON.stringify` executes `</script><script>window.__auditXss=1</script>`, whereas `serializeJsonLd` prevents execution | 1 / 1 PASS |

---

## 3. Unverified Items & Explicit Boundaries

- **Payments**: Excluded per user instruction (`ignore payments`).
- **Digital Tickets / PDF / Entry QR Check-in & Transactional Email**: Absent in current v1 codebase (`sendRegistrationNotification` is a no-op hook; no ticket routes exist). None are counted as tested or passed.
- **Multi-Connection PostgreSQL Race Conditions (`DB-22`)**: Skipped in PGlite; requires two independent TCP connections against a staging Postgres/Supabase instance.
- **Hosted Supabase Auth & Storage Live Flows**: Verified at the application guard, RLS SQL, and Sharp validation layers; real hosted session expiration, `SUPABASE_SERVICE_ROLE_KEY` user creation, and live bucket object lifecycle require an isolated staging Supabase project.
- **Physical Mobile Devices & Screen Readers**: Browser viewport emulation (`320px`–`1920px`) across Chromium, Firefox, and WebKit is not a substitute for physical iOS/Android hardware testing or manual NVDA/VoiceOver assistive-technology walkthroughs.
