-- 0001_schema.sql
-- Core database schema for Roots to Wings Club

create extension if not exists pgcrypto;

-- Trigger function to automatically maintain updated_at timestamps
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Admin Users (linked to Supabase Auth users; no public signup)
create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'editor' check (role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_admin_users_updated_at
  before update on public.admin_users
  for each row execute function public.set_updated_at();

-- 2. Event Categories (also powers "Who we create experiences for")
create table if not exists public.event_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  tagline text not null default '',
  description text not null default '',
  image_path text,
  color text not null default '#294B3B',
  show_on_homepage boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_event_categories_updated_at
  before update on public.event_categories
  for each row execute function public.set_updated_at();

-- 3. Events
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  category_id uuid references public.event_categories(id) on delete set null,
  short_description text not null default '',
  description text not null default '',
  event_date date not null,
  start_time time,
  end_time time,
  timezone text not null default 'Asia/Kolkata',
  venue text not null default '',
  location text not null default '',
  map_url text,
  cover_image_path text,
  cover_image_alt text not null default '',
  activities text[] not null default '{}',
  highlights text[] not null default '{}',
  who_can_attend text not null default '',
  registration_info text not null default '',
  organizer_name text not null default '',
  organizer_email text not null default '',
  organizer_phone text not null default '',
  registration_enabled boolean not null default true,
  registration_opens_at timestamptz,
  registration_closes_at timestamptz,
  max_attendees integer check (max_attendees is null or max_attendees > 0),
  allow_waitlist boolean not null default true,
  is_child_event boolean not null default false,
  registration_questions jsonb not null default '[]'::jsonb,
  seats_taken integer not null default 0 check (seats_taken >= 0),
  status text not null default 'draft' check (status in ('draft', 'published', 'completed')),
  publish_at timestamptz,
  published_at timestamptz,
  is_featured boolean not null default false,
  seo_title text,
  seo_description text,
  price_cents integer check (price_cents is null or price_cents >= 0),
  currency text not null default 'INR',
  is_sample boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_events_status_date on public.events (status, event_date);
create index if not exists idx_events_category on public.events (category_id);
create index if not exists idx_events_featured on public.events (is_featured) where is_featured = true;

create trigger trg_events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

-- 4. Event Images & Public Gallery
create table if not exists public.event_images (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events(id) on delete set null,
  category_id uuid references public.event_categories(id) on delete set null,
  storage_path text not null,
  thumb_path text,
  width integer,
  height integer,
  blur_data_url text,
  caption text not null default '',
  alt_text text not null default '',
  taken_on date,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  show_in_gallery boolean not null default true,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_event_images_event_sort on public.event_images (event_id, sort_order);
create index if not exists idx_event_images_published_created on public.event_images (is_published, created_at desc);

create trigger trg_event_images_updated_at
  before update on public.event_images
  for each row execute function public.set_updated_at();

-- 5. Registrations (private PII; never publicly readable)
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  full_name text not null,
  email text not null,
  email_normalized text generated always as (lower(trim(email))) stored,
  phone text not null,
  attendees_count integer not null default 1 check (attendees_count between 1 and 20),
  registrant_type text not null default 'self' check (registrant_type in ('self', 'guardian')),
  participants jsonb not null default '[]'::jsonb,
  answers jsonb not null default '{}'::jsonb,
  status text not null default 'confirmed' check (status in ('confirmed', 'waitlisted', 'cancelled', 'attended')),
  admin_notes text not null default '',
  consent boolean not null check (consent = true),
  payment_status text not null default 'not_required' check (payment_status in ('not_required', 'pending', 'paid', 'refunded')),
  amount_cents integer,
  reference_code text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists uq_registrations_event_email_active
  on public.registrations (event_id, email_normalized)
  where status <> 'cancelled';

create index if not exists idx_registrations_event on public.registrations (event_id);
create index if not exists idx_registrations_status on public.registrations (status);
create index if not exists idx_registrations_created on public.registrations (created_at desc);

create trigger trg_registrations_updated_at
  before update on public.registrations
  for each row execute function public.set_updated_at();

-- 6. Testimonials
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  quote text not null,
  author_name text not null,
  author_relation text not null default '',
  photo_path text,
  event_id uuid references public.events(id) on delete set null,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_testimonials_updated_at
  before update on public.testimonials
  for each row execute function public.set_updated_at();

-- 7. Impact Statistics
create table if not exists public.impact_stats (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  value bigint not null default 0 check (value >= 0),
  suffix text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default false,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_impact_stats_updated_at
  before update on public.impact_stats
  for each row execute function public.set_updated_at();

-- 8. Website Settings (key/value JSONB CMS store)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- 9. Manual Instagram Posts (fallback when Graph API is not configured)
create table if not exists public.instagram_posts (
  id uuid primary key default gen_random_uuid(),
  image_path text not null,
  permalink text not null,
  caption text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_instagram_posts_updated_at
  before update on public.instagram_posts
  for each row execute function public.set_updated_at();

-- 10. Newsletter Subscribers
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  email_normalized text generated always as (lower(trim(email))) stored unique,
  source text not null default 'footer',
  created_at timestamptz not null default now()
);

-- 11. Contact Messages
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  subject text not null default '',
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
