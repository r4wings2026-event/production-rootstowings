# Deployment Guide

Roots to Wings Club is ready for deployment on **Vercel** (or any Node.js 20+ container host) paired with **Supabase Cloud**.

## 1. Deploy to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository into [Vercel](https://vercel.com/new).
3. Configure the **Environment Variables** in Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://<your-project-ref>.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `<your-publishable-or-anon-key>`
   - `SUPABASE_SERVICE_ROLE_KEY` = `<your-service-role-or-secret-key>` *(Server-only — **NEVER** prefix with `NEXT_PUBLIC_`)*
   - `NEXT_PUBLIC_SITE_URL` = `https://your-production-domain.com`
   - `INSTAGRAM_ACCESS_TOKEN` = *(optional)*
4. Deploy. Vercel runs `npm run build` automatically.

> **Security Rule**: Do not add `SUPABASE_DB_URL` to Vercel unless needed by a custom CI step, and never expose `SUPABASE_SERVICE_ROLE_KEY` to client code. `src/lib/supabase/service.ts` enforces `import "server-only"` at build time.

## 2. Configure Supabase Auth URLs

In your Supabase Dashboard:
1. Open **Authentication → URL Configuration**.
2. Set **Site URL** to your production domain (e.g. `https://rootstowings.club`).
3. Under **Redirect URLs**, add:
   - `https://rootstowings.club/**`
   - `http://localhost:3000/**` (for local development)
4. Confirm **Authentication → Sign In / Providers → Allow new users to sign up** is **OFF**.

## 3. Instagram Integration Options

The homepage Instagram section supports three graceful tiers without ever scraping Instagram:

1. **Automatic Graph API Sync (Optional)**
   - Convert `@roots_to_wings_club` to an Instagram **Creator** or **Business** account.
   - Create a Meta App with **Instagram API with Instagram Login**, generate a long-lived user access token, and set `INSTAGRAM_ACCESS_TOKEN` in Vercel.
   - The server fetches the 6 latest posts via `graph.instagram.com/me/media` and caches them for 1 hour (`revalidate: 3600`).
   - Refresh the long-lived token before its 60-day expiry.
2. **Curated Manual Showcase (Built-in CMS)**
   - Without an API token, upload post snapshots and permalinks directly in `/admin/instagram`.
3. **Brand Follow Card (Default)**
   - When neither an API token nor manual posts are present, the homepage renders an editorial follow card linking visitors directly to `https://www.instagram.com/roots_to_wings_club/`.

## 4. Email Notifications & Payments (Future Hooks)

- **Registration Confirmation Emails**: Wire an email provider such as Resend inside `src/lib/notifications.ts` (`sendRegistrationNotification`).
- **Paid Events**: `public.events` (`price_cents`, `currency`) and `public.registrations` (`payment_status`, `amount_cents`) already include schema columns for payment integration. Add checkout session creation in `src/server/actions/public.ts` (`registerForEvent`) when paid ticketing is introduced.
## Event WhatsApp links

Before deploying the WhatsApp registration feature, apply
`supabase/migrations/20261213105014_add_event_whatsapp_group_url.sql` to the
same Supabase project configured by `NEXT_PUBLIC_SUPABASE_URL`.
Use the existing migration runner with the matching `SUPABASE_DB_URL`, or run
that SQL file in the project's Supabase SQL editor. It adds an optional,
validated `events.whatsapp_group_url` column without changing existing rows,
registration tables, payment statuses, roles or RLS policies.

Configure each event under **Admin > Events > Registration Settings > WhatsApp
group invite link**. A valid link switches that event to WhatsApp registration;
blank retains the website form. Registration enable/disable, opening/closing
dates and event status still apply. The organizer manages payment and confirms
the booking inside the group. Link clicks are not tracked as website registrations.

Run `npm run test:whatsapp`, `npm run lint` and `npm run build` before release.
The URL tests require Node.js 22.13+ or 24. Never use a real group invite or real
registration for an automated fixture without the organizer's authorization.
