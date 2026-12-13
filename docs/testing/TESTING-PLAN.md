# Production-Readiness Testing Plan — Roots to Wings Club

- **Audit Date**: 13 December 2026
- **Workspace**: `e:\client\rootstowings`
- **Scope Override**: **Payments explicitly excluded** per user instruction (`ignore payments`). All UPI, merchant QR, UTR, payment verification, and refund test categories are excluded from scope and release gating.

---

## 1. Application Architecture & Actual Feature Inventory

### Stack & Runtime
- **Framework**: Next.js `16.5.1` (App Router, React `19.3.1`, TypeScript `5`, `src/proxy.ts` session proxy matching `/admin/:path*`, webpack production build).
- **Styling & UI**: Tailwind CSS `4.3.3` (`@tailwindcss/postcss`), `@astryxdesign/core` `0.7.22` (`@astryxdesign/theme-neutral`), custom editorial tokens (`globals.css`, `cinematic.css`), `lucide-react`, `sonner` toasts, `yet-another-react-lightbox`.
- **Motion & Interactive Graphics**: `gsap` `3.15.1` (`ScrollTrigger`, `SplitText`, `@gsap/react`), `motion` `15.0.2` (`MotionConfig reducedMotion="user"`, `FadeIn`, `CountUp`), `@lucasmarkes/hairline` `0.5.1` (`public/vendor/hairline/kernel.js` + `public/brand/roots-figure.js` interactive `BotanicalFigure`). Note: `lenis` is present in `package.json` dependencies but unused in `src/` (native browser scrolling is preserved intentionally).
- **Backend & Persistence**: Supabase (`@supabase/supabase-js` `2.120.0`, `@supabase/ssr` `0.12.7`) — PostgreSQL 17 with Row Level Security (RLS), `SECURITY DEFINER` public RPCs, and public `media` Storage bucket (`10 MB` limit, `image/jpeg`, `image/png`, `image/webp`, `image/avif`) processed server-side via `sharp` `0.35.6`.
- **Validation & Sanitization**: `zod` `4.6.7`, `react-hook-form` `7.93.0`, `sanitize-html` `2.18.2`.

### Route & Endpoint Map
- **Public Routes**:
  - `/` (Homepage: Hero, Purpose, Intergenerational Audiences, Upcoming Events filterable grid, Memories gallery, Impact counters, Testimonials carousel, Instagram feed/fallback, Closing CTA, Newsletter footer)
  - `/about` (Story HTML prose, Mission/Vision, Guiding Values, Audiences, Closing CTA)
  - `/events` (Upcoming & Past tabs, category filter, search `q`, date range `from`/`to`)
  - `/events/[slug]` (Event detail, JSON-LD `Event` schema, activities/highlights, completed-event photo gallery, website `RegistrationDialog` or outbound WhatsApp group invite button)
  - `/gallery` (Event-filtered masonry gallery + keyboard-accessible lightbox)
  - `/impact` (Animated `CountUp` metrics, Testimonials carousel, Past events archive)
  - `/contact` (Club contact details + `ContactForm` Server Action)
  - `/privacy` (Sanitized CMS privacy policy)
  - Metadata routes: `/robots.txt`, `/sitemap.xml`, `/opengraph-image`, `/icon.svg`, `/apple-icon.png`, custom 404 (`not-found.tsx`) and error boundary (`error.tsx`).
- **Protected Admin Routes (`/admin/*`, guarded by `src/proxy.ts` + server-side `requireAdmin` / `requireEditor` / `requireOwner` + `noindex, nofollow` metadata)**:
  - `/admin/login` (Email/password login with `safeAdminNextPath` redirect guard)
  - `/admin` (Overview metrics, quick actions, recent registrations & published events)
  - `/admin/events`, `/admin/events/new`, `/admin/events/[id]`, `/admin/events/[id]/preview`, `/admin/events/[id]/registrations`
  - `/admin/registrations` (Search, event/status filters, status transitions, bulk actions, notes, delete, CSV export)
  - `/admin/gallery`, `/admin/categories`, `/admin/content`, `/admin/testimonials`, `/admin/impact`, `/admin/instagram`, `/admin/messages`, `/admin/newsletter`, `/admin/users`
- **API Route Handlers**:
  - `POST /api/admin/upload` (Editor/Owner multipart image upload, `sharp` decode verification, WebP `2000px` + `800px` + `16px` blur generation, compensating Storage cleanup)
  - `GET /api/admin/registrations/export` (Admin paginated CSV export with formula-injection neutralization and `Cache-Control: private, no-store`)
- **Database Tables (11 `public` tables, all RLS-enabled)**:
  - `admin_users`, `event_categories`, `events`, `event_images`, `registrations`, `testimonials`, `impact_stats`, `site_settings`, `instagram_posts`, `newsletter_subscribers`, `contact_messages`.

### Unimplemented or Out-of-Scope Capabilities (Verified Before Testing)
1. **Payments (`ignore payments`)**: Excluded by explicit user instruction. `price_cents` and `payment_status` columns exist as future schema placeholders (`payment_status = 'not_required'`).
2. **Digital Tickets / PDF Generation / QR Entry Check-In**: Not implemented in the application. Confirmed registrations return an 8-character reference code (`reference_code`); there are no `/tickets/*` routes, PDF generators, or QR check-in scanners.
3. **Transactional Email Delivery**: `src/lib/notifications.ts` (`sendRegistrationNotification`) is an intentional v1 no-op hook. No Resend/SMTP client or webhook endpoint is configured.
4. **Standalone Category Pages**: Audience categories are rendered on `/` and `/about` and filter `/events?category=<slug>`; there are no `/categories/[slug]` routes.
5. **Unused Dependency**: `lenis` (`^1.3.30`) is listed in `package.json` but not imported anywhere in `src/`.

---

## 2. Safe Testing Environment & Guardrails

1. **Zero Production Mutations**:
   - Live Supabase (`xcjaazlkjcxnalyuwvpo`) was accessed **strictly read-only** via MCP metadata and security/performance advisors (`list_migrations`, `list_tables`, `get_advisors`).
   - No production rows were inserted, modified, or deleted; no migrations were applied to production; no deployments were triggered.
2. **Isolated Local Harnesses**:
   - **Unit & Validation Suite (`npm run test:unit`)**: Node native test runner (`node --test`) executing directly against TypeScript modules in `src/lib/**`.
   - **Isolated Embedded PostgreSQL Suite (`npm run test:database`)**: Executes all repository SQL migrations (`0001_schema.sql` through `20261213161041_audit_registration_guards.sql`) inside an in-memory PGlite PostgreSQL instance with local `auth`/`storage` schemas and `anon`, `authenticated`, and `service_role` roles to test real Postgres constraints, triggers, RPCs, grants, and RLS policies.
   - **Isolated Loopback E2E & Lighthouse Environment (`tests/start-audit.mjs` + `tests/fixtures/backend.mjs`)**: Runs an optimized production Next.js build on `http://127.0.0.1:3100` wired exclusively to a local fixture Supabase stub on `http://127.0.0.1:54325` with empty `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_DB_URL`, and `INSTAGRAM_ACCESS_TOKEN`. Playwright aborts any non-loopback network request (`blockedbyclient`), guaranteeing zero traffic to `*.supabase.co`, `instagram.com`, or `chat.whatsapp.com`.
   - **Headless Isolated Browser Execution**: Playwright and Lighthouse use Playwright's bundled headless browser binaries (`chromium`, `firefox`, `webkit`) with `--disable-extensions --no-first-run` so user browser profiles/extensions are never touched.
3. **Secret Hygiene**:
   - `.env.local` values were never printed or logged; only variable names were inspected. Historical Git blob scanning (`tests/secrets-scan.mjs`) reports blob/line metadata without outputting secret values.

---

## 3. Execution Phases

1. **Static & Dependency Audit**: `npm run typecheck`, `npm run lint`, `npm audit --omit=dev`, `npm audit`, `node tests/secrets-scan.mjs`, `npx astryx doctor --built .`, and Hallmark `sloplint.mjs`.
2. **Unit & Security Primitive Tests**: Dates/times, event schemas, registration dynamic questions, phone/child validation, HTML sanitization, JSON-LD `<` escaping, CSV formula neutralization, pagination above 1,000 rows, `sharp` image byte decoding, upload UUID/purpose path-traversal checks, safe URLs, `/admin/login` `next` redirect sanitization, PostgREST search-term sanitization, and WhatsApp invite URL normalization.
3. **Database Schema, Trigger, RPC & RLS Tests**: Anonymous/ordinary-user/viewer/owner table access, internal `SECURITY DEFINER` execute-privilege revocation, registration confirmation, capacity limits, waitlist fallback, case-insensitive duplicate prevention, cancellation seat release, WhatsApp RPC bypass prevention, admin waitlist-promotion and capacity-shrink triggers, and `ON DELETE RESTRICT` historical registration protection.
4. **Cross-Browser E2E, 8-Viewport Responsive, Motion, & Accessibility (`axe-core`) Tests**: All public routes, 404 handling, security headers, direct unauthorized requests to 15 `/admin` + `/api/admin` endpoints, role-based upload authorization (`401`/`403`/`400`), traversal upload rejection, website registration & WhatsApp handoff, focus trapping & Escape restoration, mobile menu lifecycle, gallery lightbox keyboard flow, 8 viewports (`320`–`1920px`) across Chromium/Firefox/WebKit, GSAP/Motion scroll/reverse/resize/remount/reduced-motion/no-JS checks, WCAG 2.2 AA `axe-core` scans, admin event CRUD lifecycle (`lifecycle.spec.ts`), contact persistence, and newsletter backend-outage recovery.
5. **Performance & Final Build Verification**: Loopback HTML latency & JS chunk inventory (`tests/http-performance.mjs`), calibrated headless Lighthouse v12.8.2 mobile & desktop audits (`tests/performance.mjs`), and a clean non-fixture `npm run build` verification.
