# Roots to Wings Club: design review

Implemented 8 December 2026 in the existing Next.js application.

## What changed
- Ivory editorial hero with the required headline and both original actions.
- Credited intergenerational hands photography replaces the illustrated hero and About fallback.
- The established original logo, icon, favicon and monochrome asset family stay in place.
- Purpose content becomes a photograph with ruled text rows; audience categories become a forest-green index.
- Event cards lose heavy containers; the homepage uses varied event proportions and honest editorial empty states.
- Impact content uses the full forest section. Published statistics and testimonials remain CMS-driven.
- Shared controls use accessible focus indicators, stronger field borders and forest primary actions.
- The studio keeps every destination and role restriction, with calmer panels and a sans-serif hierarchy.
- Event editing gains a live summary preview of cover, title, audience, description, date/time, location and registration settings. The existing saved full-page preview route is retained.
- Cover uploads gain drag-and-drop, file-type feedback, busy status and inline errors. Event photo batches also accept dropped files and announce upload count progress.
- Content remains visible with scripting off; reduced-motion preferences suppress animation.

## Preserved wiring
No changes to server actions, API routes, authentication, database clients, permissions, revalidation or migrations. No routes or component files were deleted. All existing controls and destinations remain. CMS publications and uploads still use the existing public-page revalidation mechanism.

## Validation
- Production build and TypeScript completed successfully; all 31 routes generated.
- ESLint on src completed without errors or warnings. The full lint command reports eight warnings in the pre-existing, untracked Hallmark skill scripts.
- Hallmark homepage render: 0 Floor failures and 0 unresolved Reflex findings; user-pinned palette is the one recorded waiver.
- Public-route static sweep and studio static sweep: 0 Floor failures and 0 unresolved Reflex findings.
- Both original hero links retained by the before/after record. The original baseline could only be checked statically because rendering prerequisites were initially absent.
- Screenshots inspected at 1280, 1440 and 1920 desktop widths and at phone size; six other routes captured at desktop and phone size.
- Automated browser checks: eight public/login routes return 200 with headings; anonymous /admin redirects to login; mobile menu opens and Escape closes it; no horizontal overflow; empty contact form validation works; no JavaScript page errors.
- Signed-in event publishing, image persistence and registration submission require admin test credentials, which this workspace does not contain. Those end-to-end checks remain unverified.

## Review findings
Hero review: the mobile crop hid the grandmother's hand. Resolved with smaller mobile type, closer spacing and adjacent actions.
Finish review: event/gallery empty panels dominated the lower page, impact used too little width, and the mobile Instagram identity overflowed its padding. Resolved with editorial empty bands, a wider impact statement and a stacked phone identity.

Warnings reviewed: secondary component images intentionally lazy-load; the actual hero uses high fetch priority. Image zoom is explicitly requested in the brief and respects reduced motion. Short one-sentence leads use the allowed shorter measure. Required headline and body copy stay verbatim, including the dense audience copy. Redundant eyebrows were removed under gate 54; the supplementary route changes are recorded in .hallmark/copy-changes.json. Header, footer and form labels use sentence case.

## Photography to supply
| Slot | Recommended file | Subject | Update through |
| --- | --- | --- | --- |
| Hero | at least 1920 x 1800 | A candid, close moment connecting children and elders | Website Content, Hero |
| Purpose | at least 1200 x 1500 | Hands making, learning or planting together | Website Content, Purpose |
| About | at least 1600 x 1200 | A real gathering across generations | Website Content, About |
| Audience categories | at least 1200 x 900 | A genuine activity for each audience | Categories |
| Event cover | at least 2000 x 1250 | That event's own photograph | Event editor |
| Memories | at least 2000px long edge | Consented photographs from actual club events | Event photographs / Gallery |

The single most valuable addition is a high-resolution, consented photograph of an actual intergenerational club gathering for the hero. Instagram blocked access during this run. Existing library images are explicitly credited as stand-ins, never presented as club events. No metrics, testimonials or event records were invented.

## Local review artifacts
- .hallmark/shots/: final homepage folds and full-page screenshots.
- .hallmark/routes/: desktop and phone captures of secondary routes.
- .hallmark/compare.html: retention comparison; no original screenshot baseline was available.
- design.md: shared design system.
