# Application & Database Security Audit — Roots to Wings Club

- **Audit Date**: 13 December 2026
- **Methodology**: OWASP Top 10 (2021), OWASP API Security Top 10 (2023), Supabase RLS & Function Security Best Practices, dependency advisory review, and Git history secret scanning.
- **Environment Boundary**: Defensive testing executed exclusively against local code, an isolated loopback HTTP stub, and embedded PostgreSQL (`PGlite`). Live Supabase project (`xcjaazlkjcxnalyuwvpo`) was inspected **read-only** via metadata and security advisors. Payment security was excluded per user instruction (`ignore payments`).

---

## 1. Executive Summary of Security Findings

- **P0 (Critical) Vulnerabilities**: **0 confirmed**. No exposed service-role keys, no anonymous access to PII tables (`registrations`, `contact_messages`, `newsletter_subscribers`, `admin_users`), and no authentication bypass of `/admin` or `/api/admin/*`.
- **P1 (High) Findings**: **5 confirmed (`RTW-001` through `RTW-004`, `RTW-018`)** — all reproduced and fixed locally (with `RTW-002`, `RTW-003`, and `RTW-004` awaiting approved production execution of `supabase/migrations/20261213161041_audit_registration_guards.sql`, and `RTW-001` + `RTW-018` awaiting approved application deployment):
  1. **`RTW-001` (P1 — Stored XSS in Event JSON-LD `<script>`)**: Raw `JSON.stringify(jsonLd)` inside `src/app/(site)/events/[slug]/page.tsx` allowed an editor-supplied `</script><script>...` payload in event metadata to break out of the script element and execute JavaScript in visitors' browsers. Fixed via `serializeJsonLd` (`\u003c` escaping) and verified in headless Chromium (`tests/jsonld-browser.mjs`).
  2. **`RTW-002` (P1 — Direct PostgREST RPC Bypass of WhatsApp-Only Registration)**: The Next.js Server Action blocked website registrations when `whatsapp_group_url` was set, but `public.register_for_event` in Postgres did not, allowing direct `anon` RPC callers to create website bookings on WhatsApp-managed events. Fixed locally in `20261213161041_audit_registration_guards.sql`.
  3. **`RTW-003` (P1 — Missing Capacity Invariant on Admin Status Promotions & Capacity Reductions)**: `public.register_for_event` locked `events` (`FOR UPDATE`), whereas admin `registrations.status` updates (promoting `waitlisted` → `confirmed`) and `events.max_attendees` reductions lacked database triggers and could overbook an event. Fixed locally via `trg_registration_capacity` (ordered `FOR UPDATE` locks) and `trg_event_capacity` in `20261213161041_audit_registration_guards.sql`.
  4. **`RTW-004` (P1 — `ON DELETE CASCADE` on `registrations.event_id` Destroys Historical Attendee Records)**: Deleting an event cascaded and wiped all historical registrations. Fixed locally in `deleteEvent` (fail-closed pre-check) and `20261213161041_audit_registration_guards.sql` (`ON DELETE RESTRICT`).
  5. **`RTW-018` (P1 — Stored `javascript:` / `data:` URI Injection in Instagram Permalinks & CMS Social Settings)**: `instaSchema.permalink` used Zod's `z.string().url()` (which accepts `javascript:alert(1)` as a valid RFC 3986 URI), `saveSiteSetting` accepted unvalidated setting keys and URLs, and public components (`InstagramSection`, `SiteFooter`, `UpcomingEventsSection`, `ContactPage`, `EventsPage`) rendered those links directly in `<a href>`. Fixed locally via `safeWebUrl` enforcement on write (`schemas.ts`, `cms.ts`) and read/render (`settings.ts`, `community.ts`, `InstagramSection.tsx`).
- **P2 (Medium) Security & Hardening Findings**:
  - **`RTW-005`**: Independent contact, child-participant, and custom-question validation added inside `public.register_for_event` RPC.
  - **`RTW-007`**: `javascript:` / non-HTTP `events.map_url` blocked in `eventInputSchema` and filtered at render time in `EventDetailView.tsx`.
  - **`RTW-009`**: CSV formula injection with leading whitespace/control characters (`"  =1+1"`, `"\t=1+1"`, `"\n@SUM(1)"`) neutralized in `src/lib/utils/csv.ts`, with `Cache-Control: private, no-store` added to `/api/admin/registrations/export`.
  - **`RTW-013` & `RTW-019`**: `POST /api/admin/upload` hardened to return distinct `401`/`403`/`400`/`500` codes, decode actual image bytes and limit pixel count (`40M` pixels, single-frame raster formats only, rejecting SVG-as-JPEG polyglots) via `sharp`, and enforce strict UUID validation on `eventId`/`categoryId` + enumerated `purpose` to block storage-key path traversal (`../../`).
  - **`RTW-020`**: Revoked unnecessary `anon` `EXECUTE` privileges on internal `SECURITY DEFINER` RLS helper and trigger functions (`is_admin()`, `is_editor()`, `is_owner()`, `recompute_event_seats()`, `generate_reference_code()`) in `20261213161041_audit_registration_guards.sql`.
  - **`RTW-021`**: Added runtime Zod role/email validation (`adminUserCreateSchema`, `adminRoleSchema`) and orphaned-Auth-user rollback (`service.auth.admin.deleteUser`) in `createAdminUser`.
  - **`RTW-016` (Open)**: Development-only dependency advisories (`30` transitive entries in `lighthouse` / dev tooling; **0 in production dependencies**).
  - **`RTW-017` (Open)**: Public PostgREST RPCs (`register_for_event`, `submit_contact_message`, `subscribe_newsletter`) lack server-side rate limiting or anti-automation challenges beyond client-form honeypots.
- **P3 (Low) Hardening Findings**:
  - **`RTW-022`**: Tightened `/admin/login` `next` redirect check via `safeAdminNextPath` (rejecting `/admin-evil` and backslash paths) and mapped `CAPACITY_EXCEEDED` trigger errors cleanly.
  - **`RTW-023`**: Sanitized PostgREST `.or()` delimiters (`(`, `)`, `"`, `\`) in public event search (`sanitizePostgrestSearchTerm`).

---

## 2. Row Level Security (RLS), Grants & Database Advisors

### Live Read-Only Metadata Verification (`xcjaazlkjcxnalyuwvpo`)
- **All 11 `public` tables have RLS enabled**: `admin_users`, `event_categories`, `events`, `event_images`, `registrations`, `testimonials`, `impact_stats`, `site_settings`, `instagram_posts`, `newsletter_subscribers`, `contact_messages`.
- **Applied Remote Migrations**: `20261208150730_schema`, `20261208150812_functions`, `20261208150843_rls`, `20261208150856_storage`, `20261208150922_seed_core`, `20261208152129_fk_indexes`, `20261213120045_add_event_whatsapp_group_url`.
- **Pending Local Migration**: `supabase/migrations/20261213161041_audit_registration_guards.sql` (verified in PGlite; not yet applied to production).

### Role-by-Role Authorization Matrix (Verified via `tests/database.mjs` & `tests/e2e/audit.spec.ts`)
- **Anonymous (`anon`)**:
  - Table `SELECT` on `registrations`, `contact_messages`, `newsletter_subscribers`, `admin_users`: **Denied (`permission denied`)**.
  - Public content (`events`, `event_images`, `testimonials`, `impact_stats`, `instagram_posts`): Restricted by RLS to published records (`is_event_public(events)` / `is_published = true`). Unpublished drafts and future-scheduled (`publish_at > now()`) events and their linked gallery rows are invisible to `anon`.
  - Direct requests to 14 `/admin/*` pages and `GET /api/admin/registrations/export`: Redirected (`307`) to `/admin/login`. Direct `POST /api/admin/upload`: Rejected (`401`).
- **Ordinary Authenticated Non-Admin User (`authenticated` without `admin_users` row)**:
  - Sees `0` rows on `registrations` and `admin_users`; blocked by RLS from `INSERT`/`UPDATE`/`DELETE` on `events` and from self-inserting into `admin_users`.
  - Server guard `requireAdmin()` verifies `supabase.auth.getUser()` against `public.admin_users` (never trusting mutable `user_metadata`), signs out unauthorized accounts, and redirects to `/admin/login?error=unauthorized`.
- **Viewer Admin (`role = 'viewer'`)**:
  - Permitted read-only dashboard access; blocked by both application guards (`requireEditor()` / `403` on `/api/admin/upload`) and database RLS (`public.is_editor()`) from creating or mutating events, registrations, settings, or media objects.
- **Editor Admin (`role = 'editor'`)**:
  - Permitted content, event, gallery, and registration management; blocked by `requireOwner()` and RLS (`public.is_owner()`) from creating, promoting, or removing administrator accounts.
- **Owner Admin (`role = 'owner'`)**:
  - Full administrative access; self-demotion and self-removal are explicitly blocked in `updateAdminRole` and `removeAdminUser`.

### Live Supabase Security Advisors (`get_advisors`)
1. **Exposed `SECURITY DEFINER` Functions ([lint 0028](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable) / [lint 0029](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable))**:
   - `register_for_event`, `submit_contact_message`, and `subscribe_newsletter` are **intentionally** `SECURITY DEFINER` so anonymous visitors can submit registrations, contact messages, and newsletter signups without granting `anon` table read/write access on PII tables. All three set explicit `search_path = public` and validate inputs inside PL/pgSQL.
   - `is_admin`, `is_editor`, `is_owner`, and `recompute_event_seats` did not need `anon` execute permissions; `20261213161041_audit_registration_guards.sql` revokes `anon`/`public` execution on all internal helpers and trigger functions (`RTW-020`).
2. **Leaked Password Protection Disabled ([remediation link](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection))**:
   - Flagged as `WARN` on the hosted Supabase project. Enable HaveIBeenPwned leaked-password checks in Supabase Dashboard → Authentication → Providers / Attack Protection before launch.

---

## 3. OWASP Top 10 & API Security Review

- **Injection & XSS**:
  - Parameterized queries via `@supabase/supabase-js` and typed PL/pgSQL RPC arguments; free-text PostgREST `.or()` search terms stripped of logic-tree operators (`sanitizePostgrestSearchTerm`).
  - Rich text (`events.description`, `about.story`, `privacy.body`) sanitized via `sanitize-html` allowlist (`sanitizeEditorialHtml`) on both save and render (defense-in-depth; `<script>`, `<iframe>`, `<img>`, inline event handlers, and non-`http(s)`/`mailto:`/`tel:` schemes stripped).
  - Event JSON-LD serialized via `serializeJsonLd` (`<` → `\u003c`).
  - External editor-configurable links (`map_url`, `instagram_posts.permalink`, `site_settings.social.*`, `site_settings.instagram.profileUrl`) restricted to credential-free `http:`/`https:` URLs (`safeWebUrl`), and `whatsapp_group_url` restricted strictly to `https://chat.whatsapp.com/<inviteCode>`.
- **File Uploads & Storage (`media` bucket)**:
  - `POST /api/admin/upload` enforces authenticated `editor`/`owner` session, `10 MB` max size, strict UUID folder validation, `sharp` pixel/format decoding (`limitInputPixels: 40_000_000`, single-frame raster only), EXIF auto-rotation + re-encoding to new WebP buffers (stripping embedded metadata/payloads) under `randomUUID()` filenames, and compensating deletion on partial failure.
  - **Architectural Note**: The `media` bucket is **public by design** for event and gallery photography. Unpublished `event_images` rows hide metadata from public queries, but object URLs in `media` are public if guessed/shared. Never store private documents in `media`.
- **Security Headers (`next.config.ts`)**:
  - Verified in live HTTP responses: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
  - Note: A strict nonce-based `Content-Security-Policy` header is not currently configured (non-blocking P3 hardening opportunity; must account for Next.js inline hydration scripts and Hairline `/vendor/hairline/kernel.js` + `/brand/roots-figure.js`).

---

## 4. Secrets, Environment Variables & Dependency Audit

- **Environment Isolation**:
  - `.gitignore` excludes `.env*` (except `.env.example` if tracked; verified `.env.local` is untracked).
  - `src/lib/supabase/service.ts` imports `"server-only"`, preventing `SUPABASE_SERVICE_ROLE_KEY` from ever being bundled into client components. Only `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_SITE_URL` are exposed to the browser.
- **Git History & Working-Tree Secret Scan (`tests/secrets-scan.mjs`)**:
  - Scanned **316 unique text blobs across all 13 locally reachable commits** for private keys, Supabase `sb_secret_` tokens, GitHub/AWS tokens, and assigned `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_DB_URL` / `RESEND_API_KEY` / `VERCEL_TOKEN` values. **Result: 0 findings**.
- **Dependency Vulnerabilities (`npm audit`)**:
  - **Production Dependencies (`npm audit --omit=dev`)**: **0 vulnerabilities** across 141 production packages.
  - **Development Dependencies (`npm audit`)**: **30 transitive entries (10 high, 20 moderate)** inside development-only packages (`lighthouse` → `@sentry/node` → `@opentelemetry/*`, etc.). Per audit rules, `npm audit fix --force` was **not** executed blindly; these devDependencies are excluded from the Next.js runtime bundle, and should only be used against trusted local URLs until upgraded cleanly.
