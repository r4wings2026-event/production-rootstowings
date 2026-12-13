# Roots to Wings Club

Repository layout and publishing instructions: [Repository guide](docs/REPOSITORY.md).
Contributor setup and checks: [Contributing](CONTRIBUTING.md).

A production-ready community website and private content studio built for **Roots to Wings Club** — an intergenerational community organization creating joyful, inclusive, educational, and memorable experiences for children, expecting mothers, families, and senior citizens.

## Highlights

- **Bespoke Brand Identity**: Original SVG logo suite (horizontal, icon, monochrome dark/light, social avatar, and 16px-legible favicon), warm editorial palette (`#FAF7F0` ivory, `#294B3B` forest, `#A6B89B` sage, `#D9876A` terracotta, `#30352F` charcoal), and variable typography (`Fraunces` + `Plus Jakarta Sans`).
- **Dynamic Public Website**: Sticky responsive header with accessible mobile sheet, Hero, Purpose, Audience Categories, Upcoming Events with instant category filtering, Masonry Memories Gallery with Lightbox, Animated Impact Statistics, Testimonials Carousel, Instagram Showcase, Contact Form, Newsletter Signup, and Privacy Policy.
- **Transactional Event Registration**: Dynamic custom registration questions, child/parent-guardian participant mode, capacity limits, automatic waitlist fallback, case-insensitive duplicate email prevention, and 8-character reference codes enforced via a row-locking Postgres RPC.
- **Optional WhatsApp Event Registration**: Configure a separate group invite in each event's admin settings. Visitors join that group for organizer-managed registration and payment instructions; link clicks do not create bookings or mark payments as received.
- **Private Admin Content Studio (`/admin`)**: Role-based access (`owner`, `editor`, `viewer`), two-column event editor with Tiptap rich text, custom question builder, live preview, client+Sharp WebP image optimization pipeline, drag-and-drop photo ordering (`@dnd-kit`), attendee management with formula-safe CSV export, and full website content management without editing code.

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript, Server Actions, Route Handlers)
- **Styling & Motion**: Tailwind CSS v4, Astryx Core with its generated Neutral theme, GSAP/ScrollTrigger and Motion. Native scrolling and reduced-motion fallbacks keep content accessible.
- **Backend**: Supabase (Postgres 17, Row Level Security, Auth, Storage `media` bucket)
- **Media Processing**: Browser Canvas downscaling + Server-side `sharp` WebP resizing & blur placeholders

## Folder Structure

```text
docs/                   Setup, deployment, architecture, brand, and organizer guides
public/
  brand/                SVG & rasterized PNG logo assets
  images/experiences/   Responsive activity photography + source/license credits
  images/community/    Archived community stand-ins + source/license credits
  images/placeholders/ Licensed Unsplash & editorial SVG fallbacks + credits
  vendor/hairline/      Original vendor engine + MIT license
scripts/                CLI scripts for migrations, admin creation, sample seeding, smoke tests
supabase/migrations/    Ordered SQL migrations, including optional event WhatsApp links
src/
  app/
    (site)/             Public website routes (/, /about, /events, /events/[slug], /impact, /gallery, /contact, /privacy)
    admin/login/        Admin authentication page
    admin/(dashboard)/  Protected organizer dashboard (/admin, events, gallery, registrations, content, etc.)
    api/admin/          Multipart Sharp upload endpoint & CSV registration export endpoint
  components/
    admin/              Dashboard shell, EventEditor, RichTextEditor, QuestionBuilder, GalleryManager
    brand/              Logo & custom social icons
    contact/            Public contact form
    events/             EventCard, EventsFilterBar, EventDetailView, RegistrationDialog
    gallery/            Editorial masonry grid + Lightbox
    home/               Homepage editorial sections
    layout/             SiteHeader, SiteFooter, NewsletterForm
    motion/             Public motion coordinator and reduced-motion-aware primitives
    ui/                 Accessible Button, Badge, Card, Dialog, Field, FormInputs, EmptyState
  lib/
    auth/               Server-side role guards (requireAdmin, requireEditor, requireOwner)
    data/               ISR-safe public data fetchers with graceful empty-state fallbacks
    supabase/           Separated public, server, browser, session, and service-role clients
    utils/              IST date helpers, HTML sanitization, image URL builder, slugify
    validation/         Zod v4 schemas for events, registrations, contact, and newsletter
  server/actions/       Role-checked Server Actions with automatic public cache revalidation
  types/                TypeScript interfaces mirroring the Postgres schema
  proxy.ts              Next.js 16 Proxy guarding /admin/* routes
  astryx-themes.ts       CLI-generated Astryx theme registration
```

## Quick Start

1. **Install dependencies**
   ```bash
   npm ci
   ```
2. **Configure environment**
   Copy `.env.example` to `.env.local` and add your Supabase project credentials. See [docs/SETUP.md](docs/SETUP.md) for step-by-step instructions.
3. **Apply database migrations & create your first admin**
   ```bash
   npm run db:migrate
   npm run admin:create -- --email admin@example.com --password "YourStrongPassword123!" --name "Club Owner" --role owner
   ```
4. **Start the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` for the public website and `http://localhost:3000/admin` for the organizer studio.

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle (`next build --webpack`) |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint across the project |
| `npm run typecheck` | Generate Next.js route types and run `tsc --noEmit` |
| `npm run test:whatsapp` | Validate event WhatsApp invite links (Node.js 22.13+ or 24) |
| `npm run db:migrate` | Apply SQL files in `supabase/migrations/` via `SUPABASE_DB_URL` |
| `npm run admin:create` | Create or update an authorized administrator account |
| `npm run seed:sample` | Load clearly badged `[Sample]` development events, photos, and stats |
| `npm run seed:clear` | Remove all `is_sample = true` records and sample storage objects |
| `npm run test:smoke` | Run live RLS, capacity/waitlist RPC, and Storage security assertions |
| `npm run brand:render` | Re-render PNG favicons and 1080×1080 social avatar from SVGs |

## Documentation

- [Repository Structure & GitHub Push Guide](docs/REPOSITORY.md)
- [Setup Guide](docs/SETUP.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Architecture Overview](docs/ARCHITECTURE.md)
- [Content & Organizer Guide](docs/CONTENT-GUIDE.md)
- [Brand Identity Guide](docs/BRAND.md)
- [Public Layout, Motion & Verification Report](docs/CINEMATIC-REDESIGN.md)
