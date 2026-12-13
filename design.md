# Design: Roots to Wings Club

The shared system for public pages and the content studio.

## System
- Genre: editorial. Theme: the existing club brand, pinned by the brief.
- Homepage: community story in natural document flow. Hero: forest editorial opening with a separate, aligned intergenerational photograph. The interactive roots-and-wings figure belongs in the closing section.
- Posture: expressive editorial content with quiet controls. Forest is a surface; terracotta is a small accent.
- Preserve the original roots-and-wings logo and its monochrome/favicon variants.

## Tokens
- `src/app/globals.css`: named brand tokens and page compositions.
- `src/app/tokens.css`: shared spacing, typography, motion and semantic tokens.
- `src/app/base.css`: baseline accessibility and layout rules.
- Ivory #FAF7F0, forest #294B3B, sage #A6B89B, terracotta #D9876A, charcoal #30352F.
- Accessible terracotta text: #9D4F36.
- Display: locally bundled Fraunces Variable. Body: Plus Jakarta Sans Variable.
- Public headings use regular editorial serif; studio labels, data and headings use sans.
- The cinematic homepage caps at 1360px; other public/studio containers retain their existing 1280px cap. Grids do not acquire columns on wider displays.
- Shared spacing: 4, 8, 12, 16, 24, 40, 64, 96 and 144px.

## Controls
- Forest primary actions; outlined or underlined secondary actions.
- Focus-visible rings appear immediately; buttons have a 44px minimum touch target.
- Native disabled states, explicit upload status and inline upload errors.
- Motion uses a short GSAP headline entrance and small, independent section reveals. Audience photographs crossfade inside fixed frames. Scrolling is native.
- Four story chapters each show their matching photograph and copy in document flow at every width. No pinned spacer, overlapping illustration or scroll-linked image movement.
- Content must be visible without entrance animations or scripting.

## Material
- CMS images take priority. Do not fabricate club events, testimonials or impact figures.
- Public hero/story/About photography shows illustrative hosted activities: shared family meals, children's crafts, seniors' games, mothers' group movement and family music/picnics.
- Activity images are licensed Pexels stock, locally optimized as responsive WebP; see `public/images/experiences/CREDITS.md`. They are not past club event photographs. Earlier hands/sapling images remain archived rather than leading these sections.
- Replace stand-ins through Website Content; category photographs through Categories.
- Keep actual event/gallery empty states until organizers publish content.

## Cinematic implementation
- `src/app/cinematic.css` layers the public redesign over the existing shared system.
- `src/lib/motion/system.ts` owns motion timing and the desktop eligibility query.
- The original botanical figure uses the unmodified Hairline kernel with a shared asynchronous loader, visibility-aware clock and keyboard/touch controls.
- Preserve all existing data, registration, authentication and admin wiring. See `docs/CINEMATIC-REDESIGN.md` for verification and limitations.

## Exports
- Public pages: existing App Router routes under src/app/(site).
- Studio shell: src/components/admin/AdminShell.tsx.
- Verification and material notes: docs/DESIGN-REVIEW.md.
- Interaction/refinement report: docs/EXPERIENCE-REFINEMENT.md.
