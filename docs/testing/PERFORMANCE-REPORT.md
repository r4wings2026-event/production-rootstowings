# Performance Report — Roots to Wings Club

- **Audit Date**: 13 December 2026
- **Environment**: Local optimized production build (`next build --webpack` + `next start` on `http://127.0.0.1:3100`) backed by the isolated loopback fixture service (`http://127.0.0.1:54325`), audited via headless Lighthouse `12.8.2` using Playwright's isolated Chromium binary (`--headless=new --disable-extensions`).
- **Important Caveat**: These are **controlled laboratory measurements** against a local loopback server. They do not measure production Vercel/CDN edge caching, hosted Supabase (`ap-northeast-2`) network round-trips, concurrent multi-user load capacity, or real-user CrUX field data (including real-user INP).

---

## 1. Lighthouse Laboratory Results (Mobile & Desktop)

- **Mobile Profile**: Lighthouse default Mobile preset (`390×844` / Moto G Power emulation, Slow-4G `1.6 Mbps` throughput, `150 ms` RTT, `4×` CPU slowdown).
- **Desktop Profile**: Lighthouse official `desktopConfig` preset (`1350×940`, Broadband `10 Mbps` throughput, `40 ms` RTT, `1×` CPU slowdown).
- Third-party domains (`*supabase.co*`, `*instagram.com*`, `*chat.whatsapp.com*`) were blocked during lab runs.

| Route | Form Factor | Perf | A11y | Best Practices | SEO | FCP (ms) | LCP (ms) | TBT (ms) | CLS | Transfer (KB) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | Desktop | **99** | **100** | **100** | **100** | 492 | **932** | 0 | **0.0009** | 966.4 |
| `/` | Mobile (Slow-4G) | **81** | **100** | **100** | **100** | 2,114 | **4,679** | 17 | **0.0016** | 912.9 |
| `/events/fixture-gathering` | Desktop | **98** | **100** | **100** | **100** | 450 | **1,166** | 0 | **0.00004** | 856.6 |
| `/events/fixture-gathering` | Mobile (Slow-4G) | **77** | **100** | **100** | **100** | 1,961 | **5,718** | 76 | **0.0000** | 830.3 |
| `/contact` | Desktop | **100** | **100** | **100** | **100** | 450 | **777** | 0 | **0.0010** | 617.5 |
| `/contact` | Mobile (Slow-4G) | **87** | **100** | **100** | **100** | 1,811 | **3,922** | 20 | **0.0000** | 594.0 |

Raw JSON and HTML Lighthouse reports are saved in `.hallmark/audit/lighthouse/`.

### Target Comparison
- **Desktop (`>= 90` score, `LCP <= 2.5s`, `CLS <= 0.1`, `TBT ~ 0ms`)**: **Exceeds all targets** across every audited page (`98–100` Performance, `0.78s – 1.17s` LCP, `0 ms` TBT, `<= 0.001` CLS, and `100/100` in Accessibility, Best Practices, and SEO).
- **Mobile Slow-4G (`LCP <= 2.5s`, `>= 90` score)**:
  - **CLS (`0.0000 – 0.0016`)** and **TBT (`17 – 76 ms`, proxy for main-thread responsiveness / INP readiness)** easily beat targets, proving GSAP, Motion, and Hairline do not block the main thread or cause layout shifts.
  - **Simulated Slow-4G LCP (`3.92s – 5.72s`, scores `77 – 87`)** misses the `2.5s` / `90` target under 1.6 Mbps throttling. Network waterfall inspection identified the exact causes:
    1. **Uncompressed localhost transfer size (`594 – 913 KB`)**: Variable self-hosted webfont CSS/WOFF2 (`Fraunces Variable` + `Plus Jakarta Sans Variable`), shared React/Next/GSAP/Motion/Astryx client chunks, and `800px` WebP photographs (`family-picnic-800.webp` at `177 KB`, `community-table-800.webp` at `78 KB`) contend for simulated 1.6 Mbps bandwidth.
    2. **Event detail cover image priority**: `EventDetailView.tsx` renders raw `<img>` without `fetchPriority="high"` or responsive `srcSet`, delaying cover-image discovery on `/events/[slug]` under Slow-4G throttling.
    3. **INP Note**: Lighthouse navigation mode measures **Total Blocking Time (TBT)** (`0–76 ms`) rather than field **Interaction to Next Paint (INP)**, which requires real-user or scripted timespan interaction telemetry.

---

## 2. Server HTML Latency & JavaScript Bundle Inventory

Measured via `tests/http-performance.mjs` (5 sequential loopback GETs per route reading the complete HTML body; raw data in `.hallmark/audit/http-performance.json`):

| Route | Requests | Median (ms) | Max (ms) | HTML Payload (Bytes) |
| --- | ---: | ---: | ---: | ---: |
| `/` | 5 | 4.5 | 67.5 | 99,536 |
| `/events` | 5 | 16.1 | 26.5 | 63,458 |
| `/events/fixture-gathering` | 5 | 3.0 | 27.2 | 52,318 |
| `/contact` | 5 | 2.4 | 16.6 | 42,382 |
| `/admin/login` | 5 | 2.5 | 10.2 | 13,922 |

### JavaScript Chunk Inventory (Entire Application Build)
- **Total Chunks**: `85` `.js` files across public, admin (TipTap, dnd-kit), framework, and motion bundles.
- **Aggregate Size (all routes combined, not first-load transfer)**: `2,850,360` bytes raw / `915,545` bytes gzipped.
- **Top 5 Largest Chunks**:
  1. `3794-5e6f11cbd71c30a3.js` — `245,089 B` (`67,806 B` gzip)
  2. `4534-5f476e005c24d068.js` — `225,763 B` (`73,765 B` gzip)
  3. `framework-0203c421f2bfabf7.js` — `218,938 B` (`68,926 B` gzip)
  4. `4bd1b696-592e908d1f592e43.js` — `204,659 B` (`64,306 B` gzip)
  5. `3702-0767de6240f8bcd7.js` — `199,180 B` (`55,773 B` gzip)

---

## 3. Motion, Rendering & Database Performance Findings

- **Motion & Scroll Stability**: Bidirectional scroll, 3× rapid full-page scroll cycles, viewport resize, route navigation/remount, `prefers-reduced-motion: reduce`, and disabled-JavaScript checks passed across Chromium, Firefox, and WebKit with zero stuck `opacity: 0` elements, zero console errors, and near-zero CLS (`<= 0.0016`). Long-duration CPU/heap soak profiling was not executed.
- **Unused Dependency**: `lenis` (`^1.3.30`) is present in `package.json` but unused anywhere in `src/` (zero impact on client bundles due to tree-shaking/non-import, but removable during dependency cleanup).
- **Supabase Database Performance Advisor (Read-Only Live Check)**:
  - **8 `WARN` (`multiple_permissive_policies`)**: Tables `admin_users`, `event_categories`, `event_images`, `events`, `impact_stats`, `instagram_posts`, `site_settings`, and `testimonials` define separate permissive `SELECT` policies for public/published rows and admin `FOR ALL` / `SELECT` access under `authenticated`. Functionally safe, though consolidating `authenticated` `SELECT` predicates or scoping admin write policies to `INSERT/UPDATE/DELETE` will reduce per-row RLS evaluation overhead as data grows ([remediation guide](https://supabase.com/docs/guides/database/database-linter?lint=0006_multiple_permissive_policies)).
  - **6 `INFO` (`unused_index`)**: `idx_events_category`, `idx_events_featured`, `idx_registrations_status`, `idx_events_created_by`, `idx_site_settings_updated_by`, and `idx_event_images_category` show zero scans on the low-traffic pre-launch database. Retained intentionally because they back foreign keys and filtered queries once live traffic begins.

---

## 4. Actionable Performance Recommendations

1. Add `fetchPriority="high"` and responsive `srcSet`/`sizes` (using the `-sm.webp` 800px and `-lg.webp` 2000px variants already generated by `/api/admin/upload`) on the hero cover image in `src/components/events/EventDetailView.tsx` to cut Slow-4G Mobile LCP on event detail pages.
2. Remove the unused `lenis` dependency from `package.json` and consider `next/font/google` subset preloading (or subsetting `@fontsource-variable` to `latin`) to shave ~100–150 KB off initial mobile CSS/font transfer.
3. Measure real-user Core Web Vitals (LCP, INP, CLS) on the deployed Vercel + Supabase production URL after launch.
