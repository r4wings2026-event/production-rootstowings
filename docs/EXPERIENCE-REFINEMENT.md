# Experience refinement: Roots to Wings Club

Implemented in the existing Next.js application on 10 December 2026.

## Direction and baseline

The established club identity remains the source of truth: warm ivory, forest,
sage, terracotta, Fraunces and Plus Jakarta Sans. The first-screen photograph,
required CMS copy and public destinations were retained. The added signature is
the original roots-and-wings logo opening its branches through a small,
keyboard-operable interaction in the closing invitation.

The baseline was captured with Hallmark before edits: 26 links, 2 fields,
10 handlers, 20 headings and 1 figure. Final retention checks preserve all of them.
Existing user changes in AGENTS.md, package.json, package-lock.json and GEMINI.md
were not reverted. A local baseline patch is retained under .hallmark/.

## Skills, tools and compatibility

| Tool | Outcome |
| --- | --- |
| Hallmark | Invoked for direction, source/render gates, before/after retention and independent hero/finish reviews. The existing design.md stays authoritative. |
| Unslop | Invoked after implementation; spacing, colour, icons, copy, type, layout, details, visuals and motion reviewed in that order. |
| Motion 15.0.2 | Existing installation used for a progressive hero entrance, emblem spring response and gallery position/lightbox transitions. |
| GSAP 3.15.1 / ScrollTrigger | Existing installation used for one desktop audience-index treatment. Dynamic import, media-query guard and cleanup prevent hidden content or orphaned triggers. |
| Hairline Adopt | Local skill inspected against the club logo. It requires rebuilding the source as isometric solids, rather than animating the SVG. That treatment was not selected for this established flat identity. |
| Hairline Create | Not installed locally; its official upstream workflow was located and reviewed. No Hairline figure or validator pass is claimed. The delivered emblem uses the original SVG with Motion/CSS. |
| 21st.dev MCP | No tools were connected; plugin discovery returned no matching connector. Existing React components provide the equivalent functionality; no paid generation was used. |
| Astryx CLI 0.7.22 | Local CLI documentation inspected. React 19 is supported, but Core, StyleX, a theme and reset styles would be required. No Astryx runtime components were adopted because the existing system already covers these controls. |
| Lenis 1.3.30 | Already installed by the user; not activated. Native scrolling, keyboard behavior and touch scrolling are retained. |
| Supabase | Existing architecture, role guards, storage pipeline, public reads and server-action boundaries reviewed; no database or security implementation changed. |

No dependencies were installed for this implementation. The dependency changes
already present when work began remain in place.

## Components added

- HeroEntrance: one short progressive entrance; server-rendered content starts visible.
- CommunityScroll: desktop-only audience thread and subtle title movement, with GSAP cleanup.
- CommunityEmblem: pointer tilt, keyboard activation, persistent pressed state, wing opening and root-line drawing using the original logo.
- useModalFocus: shared keyboard containment, Escape handling and return-to-trigger focus for public/admin dialogs and mobile navigation.

## Design and interaction changes

1. Spacing: shared page-opening scale; shorter empty event/gallery sections; consistent field and table rhythm.
2. Colour: existing palette retained, with semantic error/warning tokens replacing default login/registration colours.
3. Icons: empty-state glyphs lose their decorative coins; the existing brand emblem stays distinct from control icons.
4. Copy: CMS copy, consent text and factual content retained. The redundant About vision label was removed; a short emblem description was added.
5. Typography: stronger secondary-page openings; sans-serif studio hierarchy retained; real testimonial quotes receive a larger reading size.
6. Layout: About uses an editorial photo/story spread; event/gallery openings have distinct surfaces; contact/privacy lose excess container decoration.
7. Details: active navigation is announced; gallery filters expose pressed state; testimonial controls have touch-sized targets; field errors/help are associated with their input.
8. Visuals: frameless gallery photographs, ruled value statements and a quiet Instagram row replace repeated rounded panels. No new event photos, testimonials or statistics were invented.
9. Motion: one hero entrance, one desktop scroll treatment, logo interaction, gallery/lightbox transitions, navigation underlines and button feedback. Reduced-motion users receive static equivalents. No scroll hijacking or experimental route-transition system was added.

The public filters, gallery lightbox, registration dialog, editor preview,
uploads, owner/editor/viewer destinations and all existing actions remain wired
to their original handlers. Server actions, API routes, auth clients, migrations,
RLS, storage and revalidation have no implementation changes.

## Validation

- TypeScript: passed.
- Source ESLint: passed without errors or warnings.
- Full lint: passed without errors or warnings after the follow-up check excluded local assistant packages and review artifacts from application linting.
- Production build: passed; 31 routes generated.
- Hallmark homepage render: 0 Floor failures, 0 unresolved Reflex findings; the user-pinned palette is the recorded waiver.
- Combined public/admin static sweep: 0 Floor failures and 0 unresolved Reflex findings. Remaining ellipsis warnings are craft notes. The registration-success warning was dismissed after verifying that confirmation is set only from a successful registerForEvent server-action result.
- Eight public/login routes checked at 320, 390, 768, 1280 and 1920px: no horizontal overflow.
- Thirteen local link destinations checked without HTTP failures.
- Mobile navigation: focus containment, Escape closing and trigger-focus restoration passed.
- Original emblem: pointer activation, keyboard activation and reduced-motion fallback passed.
- Required contact fields and anonymous admin redirect passed.
- Hero and actions remain visible with JavaScript disabled.
- No browser page errors were observed during those tests.

Independent hero review: ship, no findings. Finish review identified oversized
empty journal sections and an overly prominent Instagram fallback panel. Both
were corrected and visually recaptured.

## Limits and material still needed

The database smoke test could not start: this workspace has neither
SUPABASE_SERVICE_ROLE_KEY nor SMOKE_ADMIN_EMAIL and SMOKE_ADMIN_PASSWORD.
Authenticated admin screens were reviewed in source, not exercised in a signed-in
browser. Publishing, admin CRUD, persistent uploads, registration submission and
real-data gallery/carousel interactions therefore remain unverified end to end.
No production records were seeded or modified for visual testing.

Photography remains the strongest missing material. The existing library hero
and sapling images are credited stand-ins, not club events. Supply a consented
intergenerational gathering photograph at least 1920 x 1800 for the hero;
1200 x 1500 for Purpose; 1600 x 1200 for About; 1200 x 900 for audience images;
2000 x 1250 for event covers; and at least 2000px on the long edge for memories.
Use the existing Website Content, Categories and event/gallery editors.

## Local review artifacts

- .hallmark/before/ and .hallmark/shots/: original and final homepage captures.
- .hallmark/compare.html: before/after comparison.
- .hallmark/cycle2-routes/: desktop and phone secondary-route captures.
- .hallmark/verify-cycle2.mjs: non-mutating browser checks.

These local tools/captures remain Git-ignored. The application changes have not
been committed or pushed as part of this refinement.

## Credits and reference documentation

Unslop by Damir Sokolovsky: https://heydamir.design/unslop, CC BY 4.0.
Hairline workflows: https://hairline.lucasmarkes.com/skills.
GSAP media-query cleanup: https://www.gsap.com/docs/v3/GSAP/gsap.matchMedia%28%29/.
AstryX React support and setup: https://www.npmjs.com/package/@astryxdesign/core.

## Files modified or added

- `src/app/(site)/about/page.tsx`
- `src/app/(site)/contact/page.tsx`
- `src/app/(site)/events/page.tsx`
- `src/app/(site)/gallery/page.tsx`
- `src/app/(site)/impact/page.tsx`
- `src/app/(site)/privacy/page.tsx`
- `src/app/admin/login/page.tsx`
- `src/app/globals.css`
- `src/components/admin/AdminShell.tsx`
- `src/components/brand/CommunityEmblem.tsx`
- `src/components/brand/Logo.tsx`
- `src/components/events/EventCard.tsx`
- `src/components/events/EventDetailView.tsx`
- `src/components/events/RegistrationDialog.tsx`
- `src/components/gallery/GalleryMasonry.tsx`
- `src/components/home/AudiencesSection.tsx`
- `src/components/home/ClosingCtaSection.tsx`
- `src/components/home/HeroSection.tsx`
- `src/components/home/InstagramSection.tsx`
- `src/components/home/MemoriesSection.tsx`
- `src/components/home/TestimonialsCarousel.tsx`
- `src/components/home/UpcomingEventsSection.tsx`
- `src/components/layout/SiteHeader.tsx`
- `src/components/motion/CommunityScroll.tsx`
- `src/components/motion/HeroEntrance.tsx`
- `src/components/ui/Dialog.tsx`
- `src/components/ui/EmptyState.tsx`
- `src/components/ui/Field.tsx`
- `src/components/ui/useModalFocus.ts`
- `docs/EXPERIENCE-REFINEMENT.md`

## Error-check follow-up

The open mobile-navigation dialog now closes when a viewport change hides its panel, restoring scrolling and releasing focus. A production browser check verifies keyboard wrap in both directions, desktop resize, reopening, Escape focus restoration and route-selection cleanup. Lint, TypeScript and production build pass; eight public/login routes at five widths and thirteen local link destinations passed. Emblem interaction, reduced motion, contact validation, admin redirect and no-script content also passed with no browser page errors. Database smoke-test credentials remain unavailable.
