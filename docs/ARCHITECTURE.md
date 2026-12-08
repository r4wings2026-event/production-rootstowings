# Architecture Overview

## 1. Rendering & Caching Model

- **Public Pages (`src/app/(site)/*`)**:
  - Use classic Incremental Static Regeneration (`export const revalidate = 60`) paired with a cookie-less anonymous Supabase client (`src/lib/supabase/public.ts`).
  - Because `cookies()` is never read in public layouts or pages, Next.js caches rendered HTML and revalidates every 60 seconds (ensuring scheduled `publish_at` timestamps go live automatically within ~1 minute).
  - Note: Next.js 16's optional `cacheComponents` mode is intentionally disabled in `next.config.ts` so classic `revalidate = 60` and dynamic `searchParams` pages (`/events`, `/gallery`) coexist cleanly.
- **Instant On-Demand Revalidation**:
  - Every mutation in `src/server/actions/*` and `/api/admin/upload` calls `revalidatePublic()` (`revalidatePath('/', 'layout')`), immediately refreshing public pages whenever an admin publishes an event, uploads photos, or edits website settings.
- **Build Bundler Choice**:
  - `npm run dev` runs on Next.js 16 Turbopack.
  - `npm run build` uses `next build --webpack` paired with `@tailwindcss/postcss` (`postcss.config.mjs`) so server-external native/nested packages (`sharp`, `sanitize-html`) build reliably across Windows and Linux environments without NTFS junction-point permissions issues.

## 2. Supabase Client Boundaries

| File | Environment | Purpose |
| --- | --- | --- |
| `src/lib/supabase/public.ts` | Server (Public) | Cookie-less `anon` client for ISR public pages and public RPCs. Returns `null` if env vars are absent. |
| `src/lib/supabase/server.ts` | Server (Admin) | Cookie-backed `@supabase/ssr` client for `/admin` pages, Server Actions, and Upload API. |
| `src/lib/supabase/session.ts` | Proxy (`src/proxy.ts`) | Refreshes auth cookies on `/admin/:path*` requests and redirects unauthenticated visitors to `/admin/login`. |
| `src/lib/supabase/browser.ts` | Client (`/admin/login`) | Browser client used strictly for `signInWithPassword` on the admin login screen. |
| `src/lib/supabase/service.ts` | Server-only | Guarded by `import "server-only"`. Uses `SUPABASE_SERVICE_ROLE_KEY` exclusively for owner user management (`/admin/users`). |

## 3. Database Security & RLS Model

Row Level Security (RLS) is enabled on all 11 tables in `public`, plus `storage.objects`:

- **Public Visitors (`anon`)**:
  - Granted `SELECT` only on `event_categories`, `events` (where `status in ('published','completed')` and `publish_at <= now()`), `event_images` (where `is_published = true` and linked event is public), `testimonials` (`is_published = true`), `impact_stats` (`is_published = true`), `site_settings`, and `instagram_posts` (`is_published = true`).
  - **Zero `SELECT` privileges or policies** on `registrations`, `admin_users`, `contact_messages`, or `newsletter_subscribers`. Attendee PII is never exposed publicly.
- **Public Writes via Transactional `SECURITY DEFINER` RPCs**:
  - `register_for_event(...)`: Locks the `events` row (`SELECT ... FOR UPDATE`), validates event visibility, date/time window, and normalized email uniqueness, computes live capacity from `confirmed` + `attended` seats, assigns `confirmed` or `waitlisted`, and generates an 8-character reference code atomically.
  - `subscribe_newsletter(...)`: Validates and upserts lowercased email idempotently.
  - `submit_contact_message(...)`: Enforces field lengths and stores contact inquiries.
- **Automatic Seat Counting**:
  - An `AFTER INSERT OR UPDATE OR DELETE` trigger (`recompute_event_seats`) on `registrations` recalculates `events.seats_taken` automatically whenever registrations are created, cancelled, or promoted from waitlist.

## 4. Image Optimization & Storage Pipeline

1. **Client Pre-Scaling (`src/lib/utils/client-image.ts`)**: Before upload, browser `<canvas>` scales large camera files down to max `2560px` WebP and uploads one file per `POST /api/admin/upload` request (staying well beneath serverless 4.5MB payload caps).
2. **Server Sharp Processing (`src/app/api/admin/upload/route.ts`)**:
   - Verifies `requireEditor()`.
   - Validates MIME type (`jpeg`, `png`, `webp`, `avif`) and size (`<= 10MB`).
   - Auto-orients EXIF (`sharp.rotate()`), generates a `2000px` WebP (`-lg.webp`, q80), an `800px` WebP thumbnail (`-sm.webp`, q78), and a `16px` base64 blur placeholder.
   - Uploads to the `media` Supabase Storage bucket using the editor's authenticated client (enforcing Storage RLS).
3. **Cleanup**: Deleting a photo in `/admin/gallery` or the event editor deletes both its `event_images` row and its `-lg.webp` / `-sm.webp` objects from Storage.
