# Contributing

## Local setup

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env.local` and fill in local credentials.
3. Follow [the setup guide](docs/SETUP.md) for database and administrator setup.
4. Start the application with `npm run dev`.

## Where changes belong

- Routes and layouts: `src/app/`.
- Reusable interface components: `src/components/`.
- Data access, validation and utilities: `src/lib/`.
- Server mutations: `src/server/actions/`.
- Database types: `src/types/`.
- Database migrations: `supabase/migrations/`.
- Public images and brand assets: `public/`.
- Operational scripts: `scripts/`.
- Architecture, design and deployment documentation: `docs/`.

Keep the existing public and administrator routes intact. Follow `design.md`
for visual changes and retain existing permission checks for server operations.

## Before submitting

```sh
npm run lint
npm run typecheck
npm run build
git diff --check
```

For changes to publishing, authentication, registration or uploads, also follow
the smoke-test instructions in the project documentation using a test database.
Never run seed or migration commands against production merely to validate a UI change.

Commit the package lockfile when dependencies change. Describe the user-visible
change and the checks run in the pull request. Never commit `.env.local`,
credentials, dependency folders, generated builds or local review artifacts.
