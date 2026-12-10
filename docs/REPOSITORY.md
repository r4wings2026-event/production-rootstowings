# Repository structure and push guide

Push this project root as the repository root. Do not nest it inside another
application folder or include a copy of `node_modules`.

```text
rootstowings/
├── public/
│   ├── brand/                 Original logo, favicon and social assets
│   └── images/                Community photography, fallbacks and credits
├── src/
│   ├── app/
│   │   ├── (site)/            Public routes
│   │   ├── admin/             Login and protected content studio
│   │   ├── api/admin/         Upload and registration export endpoints
│   │   ├── globals.css        Brand styling and compositions
│   │   ├── tokens.css         Shared design tokens
│   │   └── base.css           Baseline styling
│   ├── components/            UI grouped by feature
│   ├── lib/                   Auth, data, Supabase clients and utilities
│   ├── server/actions/        Server mutations
│   ├── types/                 Shared database types
│   └── proxy.ts               Administrator route protection
├── supabase/migrations/       Versioned database migrations
├── scripts/                   Setup and maintenance commands
├── docs/                      Setup, architecture, brand and deployment guides
├── .env.example               Environment variable template, without secrets
├── .editorconfig              Shared editor conventions
├── .gitattributes             Text normalization and binary handling
├── .gitignore                 Local-only and generated exclusions
├── AGENTS.md                  Project agent guidance
├── CONTRIBUTING.md            Contributor workflow
├── design.md                  Shared visual system
├── package.json               Dependencies and commands
├── package-lock.json          Reproducible dependency versions
└── README.md                  Project entry point
```

Framework configuration files remain at the root, where Next.js, TypeScript,
PostCSS and ESLint expect them. The existing route and feature folders have not
been moved.

## Included versus excluded

Commit application source, migrations, scripts, documentation, image credits,
brand assets, configuration and the dependency lockfile.

Git ignores local environment files, credentials, `node_modules`, `.next`,
build output, TypeScript caches, editor state, local agent packages, Hallmark
tools/screenshots and Headroom caches. These remain on disk for local use.
Durable design decisions are available in `design.md` and
[DESIGN-REVIEW.md](DESIGN-REVIEW.md).

## Push the prepared project

The project already has Git initialized. Run these commands from the project
root after reviewing your changes:

```sh
git status --short
git diff --check
git add .
git diff --cached --stat
git diff --cached
git commit -m "Prepare Roots to Wings Club website and repository structure"
```

Check the configured remote with `git remote -v` on your machine. If no remote
exists, create an empty repository in your hosting service and add its URL:

```sh
git remote add origin <repository-url>
```

Push the current branch:

```sh
git push -u origin HEAD
```

Keep an existing remote unless you intentionally want to change the destination.
Do not force-push to work around a remote-history conflict. Repository creation,
committing and pushing are separate from this folder preparation.
