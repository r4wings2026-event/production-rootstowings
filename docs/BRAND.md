# Brand Identity Guide — Roots to Wings Club

## 1. Brand Essence

Roots to Wings Club brings children, expecting mothers, families, and senior citizens into the same warm circle. Every visual and verbal choice communicates:
- **Growth & Care** — grounded roots nurturing confident wings.
- **Intergenerational Belonging** — elders, parents, and children side by side.
- **Unhurried Editorial Warmth** — tactile, sunlit, calm, and human rather than corporate or childish.

## 2. Original Logo System

Located in `public/brand/`, `src/app/icon.svg`, and `src/components/brand/Logo.tsx`:

- **Symbolism**:
  - Three curved **roots** merge into a grounded central **trunk**.
  - Symmetric **branches** sweep upward and outward into **three rising leaf-feather plumes** on each side, uniting tree growth with open wings.
  - Nestled between the wings sit **two warm terracotta circles** — a larger and a smaller figure — representing generations connected in care.
- **Variants**:
  - `public/brand/logo-horizontal.svg` — Primary header lockup (emblem + *Roots to Wings* in Fraunces + tracked *CLUB* submark).
  - `public/brand/logo-icon.svg` & `logo-icon-512.png` — Standalone emblem.
  - `public/brand/logo-mono-dark.svg` — Single-color deep forest (`#294B3B`) for stamps and light print.
  - `public/brand/logo-mono-light.svg` — Single-color warm ivory (`#FAF7F0`) for dark forest backgrounds.
  - `public/brand/social-avatar.svg` & `social-avatar-1080.png` — Centered emblem framed in an ivory & soft-sage medallion for Instagram and WhatsApp profiles.
  - `src/app/icon.svg` & `src/app/apple-icon.png` — Simplified, heavier-stroke two-plume mark engineered specifically for 16×16 and 32×32 browser favicons.

## 3. Color Palette

Defined in `src/app/globals.css` (`@theme inline`):

| Token | Hex | Usage |
| --- | --- | --- |
| `ivory` | `#FAF7F0` | Primary page canvas and light text on dark forest sections |
| `paper` | `#F3EEE3` | Secondary section backgrounds, subtle card fills, filter chips |
| `forest` | `#294B3B` | Primary brand color, primary buttons, active states, emblem strokes |
| `forest-deep` | `#1F3A2D` | Hero & footer backdrop, display headings, admin sidebar |
| `sage` | `#A6B89B` | Borders, dividers, secondary accents |
| `sage-soft` | `#DCE3D3` | Badges, icon tiles, closing CTA surface, text selection |
| `terracotta` | `#D9876A` | Emblem generational circles, warm CTA buttons (`Join an Event`, `Register Now`) |
| `terracotta-deep` | `#B9654A` | Accessible terracotta text, eyebrows, and inline links on ivory backgrounds |
| `charcoal` | `#30352F` | Body copy |
| `muted` | `#5E655C` | Supporting descriptions, captions, metadata |
| `honey` | `#E8C07D` | Sparse highlight accent (impact numbers on dark forest, waitlist/sample pills) |

## 4. Typography

Bundled locally via `@fontsource-variable` (zero external font network requests):

- **Display Serif**: `Fraunces Variable` (`--font-display`) — expressive, warm editorial serif used for hero headlines, section titles, quotes, and mobile navigation links.
- **Body Sans**: `Plus Jakarta Sans Variable` (`--font-sans`) — clean, approachable humanist sans-serif used for body text, event metadata, buttons, forms, and the `/admin` dashboard.
