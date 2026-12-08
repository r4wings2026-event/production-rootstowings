# Setup Guide

This guide walks through setting up Roots to Wings Club locally or connecting a fresh Supabase project.

## 1. Prerequisites

- **Node.js** 20.9+ (tested on Node 22 LTS)
- **npm** 10+
- A **Supabase** project ([supabase.com](https://supabase.com))

## 2. Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in the variables from your Supabase Dashboard (**Project Settings → API** and **Project Settings → Database**):

| Variable | Scope | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Your Supabase project URL (`https://<project-ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Your Supabase publishable key (`sb_publishable_...`) or legacy `anon` key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server & CLI only** | Secret `service_role` or `sb_secret_...` key. Required by `npm run admin:create` and `/admin/users` |
| `SUPABASE_DB_URL` | **CLI only** | Direct Postgres URI (`postgresql://postgres:[PASSWORD]@db.<ref>.supabase.co:5432/postgres`) used by `npm run db:migrate` |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical site URL (`http://localhost:3000` locally, your domain in production) |
| `INSTAGRAM_ACCESS_TOKEN` | Server only (Optional) | Long-lived Instagram Graph API token for automatic feed sync |

> **Note**: The application is engineered to build cleanly (`npm run build`) and render graceful empty states even if `.env.local` is absent.

## 3. Apply Database Migrations

### Option A: Automated CLI Script (Recommended)
With `SUPABASE_DB_URL` set in `.env.local`:

```bash
npm run db:migrate
```

This creates a `public._migrations` tracking table and applies `supabase/migrations/0001_schema.sql` through `0006_fk_indexes.sql` in individual transactions.

### Option B: Supabase SQL Editor
If you prefer not to use a direct Postgres connection string, open the **SQL Editor** in your Supabase Dashboard and paste/run each file in `supabase/migrations/` in numerical order:

1. `0001_schema.sql` — Tables, constraints, triggers, and indexes
2. `0002_functions.sql` — Role helpers, `recompute_event_seats` trigger, and transactional RPCs (`register_for_event`, `subscribe_newsletter`, `submit_contact_message`)
3. `0003_rls.sql` — Explicit grants and Row Level Security policies
4. `0004_storage.sql` — Public-read, editor-write `media` Storage bucket
5. `0005_seed_core.sql` — Core 4 audience categories and default website copy
6. `0006_fk_indexes.sql` — Covering foreign-key indexes

## 4. Lock Down Public Sign-Ups

Roots to Wings Club has **no public user registration** — visitors register for events without creating accounts, and `/admin` is strictly for authorized club organizers.

In your Supabase Dashboard:
1. Go to **Authentication → Sign In / Providers** (or **User Signups**).
2. Turn **OFF** **Allow new users to sign up**.

Even if an unauthorized user somehow obtains a Supabase Auth session, `requireAdmin()` verifies their user ID against `public.admin_users` and immediately signs out and rejects anyone not listed there.

## 5. Create the First Administrator

With `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`, create your initial `owner` account from the terminal:

```bash
npm run admin:create -- --email you@example.com --password "ChooseAStrongPassword123!" --name "Your Name" --role owner
```

Roles available:
- `owner`: Full access to events, gallery, registrations, website content, and `/admin/users` (adding/removing other admins).
- `editor`: Full access to create, edit, publish, and manage events, photos, registrations, and website content.
- `viewer`: Read-only access to the dashboard and registrations.

## 6. Optional Development Sample Data

By default, the production database contains **zero** fake events, testimonials, or impact numbers.

If you want to preview the site populated with clearly badged `[Sample]` events, sample gallery photos, sample testimonials, and sample statistics during development:

```bash
npm run seed:sample
```

To remove all sample content and sample storage files at any time:

```bash
npm run seed:clear
```

## 7. Verify Security & Functionality

Run the automated database, Storage, RPC, and RLS smoke test suite:

```bash
npm run test:smoke
```
