# Design: Roots to Wings Club

The shared system for public pages and the content studio.

## System
- Genre: editorial. Theme: the existing club brand, pinned by the brief.
- Homepage: community journal. Hero: Stage, with an intergenerational photograph.
- Posture: restrained. Forest is a surface; terracotta is a small accent.
- Preserve the original roots-and-wings logo and its monochrome/favicon variants.

## Tokens
- `src/app/globals.css`: named brand tokens and page compositions.
- `src/app/tokens.css`: shared spacing, typography, motion and semantic tokens.
- `src/app/base.css`: baseline accessibility and layout rules.
- Ivory #FAF7F0, forest #294B3B, sage #A6B89B, terracotta #D9876A, charcoal #30352F.
- Accessible terracotta text: #9D4F36.
- Display: locally bundled Fraunces Variable. Body: Plus Jakarta Sans Variable.
- Public headings use regular editorial serif; studio labels, data and headings use sans.
- The container caps at 1280px; grids do not acquire columns on wider displays.
- Shared spacing: 4, 8, 12, 16, 24, 40, 64, 96 and 144px.

## Controls
- Forest primary actions; outlined or underlined secondary actions.
- Focus-visible rings appear immediately; buttons have a 44px minimum touch target.
- Native disabled states, explicit upload status and inline upload errors.
- Animation uses transform/opacity; all motion respects reduced-motion preferences.
- Content must be visible without entrance animations or scripting.

## Material
- CMS images take priority. Do not fabricate club events, testimonials or impact figures.
- The intergenerational hands image is a credited Wikimedia stand-in.
- Existing sapling photography is retained and credited.
- Replace stand-ins through Website Content; category photographs through Categories.
- Keep actual event/gallery empty states until organizers publish content.

## Exports
- Public pages: existing App Router routes under src/app/(site).
- Studio shell: src/components/admin/AdminShell.tsx.
- Verification and material notes: docs/DESIGN-REVIEW.md.
