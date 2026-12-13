# Repository structure and GitHub push guide

Use this folder as the repository root. The Next.js routes and imports keep
working without nesting the project inside another application directory.

## Structure

```text
rootstowings/
  src/
    app/
      (site)/              Public website routes
      admin/               Login and protected organizer dashboard
      api/admin/           Upload and CSV export endpoints
      globals.css          Shared brand styling
      cinematic.css        Public layout and motion styling
      tokens.css           Shared design tokens
      base.css             Accessibility and baseline styles
    components/            Components grouped by feature
    lib/                   Data, auth, images, validation and Supabase clients
    server/actions/        Server mutations and role checks
    types/                 Shared database types
    proxy.ts               Administrator route protection
    astryx-themes.ts       Generated theme registration; commit this file
  public/
    brand/                 Logo, favicon and botanical figure assets
    images/experiences/    Responsive activity photographs and CREDITS.md
    images/community/      Earlier community stand-ins and CREDITS.md
    images/placeholders/   Image fallbacks and CREDITS.md
    vendor/hairline/       Vendor engine and its MIT license
  supabase/migrations/     Versioned database migrations
  scripts/                 Database, admin, seed and verification commands
  tests/                   Focused behavior and URL-validation tests
  docs/                    Setup, architecture, content and review guides
  .env.example             Placeholder environment template; no real credentials
  .editorconfig            Shared editor conventions
  .gitattributes           Text normalization and binary-file handling
  .gitignore               Local-only/generated-file exclusions
  AGENTS.md                Project agent instructions
  GEMINI.md                Reference to shared agent instructions
  CONTRIBUTING.md          Contributor workflow
  design.md                Shared visual system
  package.json             Dependencies and scripts
  package-lock.json        Reproducible dependency versions
  README.md                Project entry point
```

Next.js, TypeScript, PostCSS and ESLint configuration files stay at the root.
Do not move source folders or public assets merely to make the root look smaller:
those locations are part of framework routing and asset URLs.

## Include in Git

Commit application source, database migrations, maintenance scripts,
documentation, public images, source credits, vendor licenses, project
configuration, `src/astryx-themes.ts` and `package-lock.json`.

The Astryx theme module is generated but required by imports in the app.
Its packages are declared in package.json and installed by `npm ci`.
The Hairline engine license and React Bits license must accompany their source.

## Keep local

These are ignored, and should never be manually force-added:

- `.env.local` and other real environment files; commit only `.env.example`.
- Credentials, private keys, `.aws/`, `.vercel/` and local editor state.
- `node_modules/`, `.next/`, build outputs and TypeScript caches.
- `.agents/`, `.claude/`, `.codex/` and downloaded local skill packages.
- `.hallmark/`, `.headroom-cache/` and all root `.hallmark-*` files.

Generated run logs and inspection snapshots were archived into
`.hallmark/logs/`. A log currently held open by the local server can remain at
the root temporarily; the broader ignore pattern also excludes it. Screenshots,
browser helpers and local design artifacts remain under `.hallmark/`.
No application files or credential files were deleted during this cleanup.

## Verify before committing

```sh
npm ci
npm run lint
npm run typecheck
npm run build
npx --no-install astryx doctor --built .next
git diff --check
git status --short
```

Live database smoke tests are separate. They require the credentials described
in the setup guide and can create test data; they are not required just to
organize or commit the repository.

## Review and push

The configured destination is:

- Repository: https://github.com/r4wings2026-event/production-rootstowings
- Remote: `origin`
- Branch: `main`

Review and stage the intended changes, inspect the staged diff, then commit and
push from the project root:

```sh
git remote -v
git add .
git diff --cached --stat
git diff --cached --check
git diff --cached
git commit -m "Refine public layouts and organize repository assets"
git push origin main
```

Do not force-push over a remote-history conflict. Do not change the configured
remote just to resolve an authentication problem. GitHub authentication and
Vercel authentication are separate. The Vercel CLI/MCP connection does not
publish the site or configure a Vercel project by itself.

Folder preparation does not commit, push or publish changes automatically.
