# Repository Guidelines

## Project Structure & Module Organization
The app is a Vite + React + TypeScript project. UI code lives in `src`, with route-level pages under `src/pages`, reusable UI in `src/components`, hooks in `src/hooks`, and data access helpers in `src/services` and `src/integrations`. Shared types stay in `src/types` and utilities in `src/utils`. Static assets come from `public`. Supabase Edge Functions are tracked in `supabase/functions`, and infrastructure settings (migrations, project config) sit in `supabase`. Tailwind, ESLint, and Vite configs remain at the repo root.

## Build, Test, and Development Commands
Run `npm install` before hacking; align with the committed `package-lock.json`. `npm run dev` starts the Vite dev server with hot reload. `npm run build` creates a production bundle, while `npm run build:dev` emits a development-mode build used for staging previews. `npm run preview` serves a prebuilt bundle locally. `npm run lint` enforces TypeScript + React lint rules and should pass before opening a pull request.

## Coding Style & Naming Conventions
Use modern React function components and hooks. Keep files in PascalCase for components (`ProductShowcase.tsx`) and camelCase for utilities. Favor TypeScript types over interfaces unless extending. Tailwind utility classes drive styling; colocate component-specific styles via `cn` helpers rather than new CSS files. Follow the ESLint configuration (`eslint.config.js`); it enforces React Hooks rules and Vite-friendly exports. Prefer named exports, and keep modules focused.

## Testing Guidelines
Automated tests are not yet configured, so validate changes manually in the dev server, covering Supabase-backed flows and responsive layouts. When introducing tests, add Vitest + React Testing Library under `src/__tests__` using `*.test.tsx` filenames and target 80% line coverage. Include minimal fixtures alongside the spec. Document any new manual QA steps in the pull request.

## Commit & Pull Request Guidelines
Commits follow concise, imperative subjects (`Refactor ProductShowcase component`, `Fix video background`). Group related changes and avoid noisy chores. For pull requests, include: overview of the change, screenshots or GIFs for UI updates, Supabase migration notes when relevant, and links to Jira/issues. Confirm lint/build status and outline manual test steps so reviewers can reproduce them quickly.

## Supabase & Environment Tips
Environment secrets (e.g., `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) belong in a local `.env`. Sync Edge Functions via `supabase/functions` and run `supabase login` followed by `supabase functions deploy <name>` when promoting. Keep migrations in sync before merging to prevent drift.

## Supplier Directory

Before preparing or loading a supplier batch, read
[the PostgreSQL load runbook](docs/supplier-directory-postgres.md) and
[the editorial contract](docs/supplier-directory-maintenance.md).
For the API and browser integration, read
[the search runbook](docs/supplier-directory-search.md).
Before promoting or rolling back a directory deployment, read
[the release validation runbook](docs/supplier-directory-release.md).
For catalog expansion, follow
[the staged batch runbook](docs/supplier-directory-expansion.md).

## Production Hosting

`www.ruka.ai` is served through Cloudflare to Nginx on the shared Azure VM
`20.118.243.185`. Use `suplait` for SSH administration and
`ruka-smart-insight` for app deployments and the Node service. Node is
managed with Mise. Keep changes scoped to this app's vhost and service.

- App root: `/var/www/ruka-smart-insight`. The `current` symlink selects an
  atomic release in `releases/`. Nginx serves prerendered HTML from
  `current/dist` and retained hashed assets from `shared/assets`.
- Node runs as `ruka-smart-insight.service` and listens on
  `/run/ruka-smart-insight/api.sock`. Its server-only environment and TLS
  files live in `/etc/ruka-smart-insight/`. Keep credentials out of Git.
- Nginx uses a dedicated `ruka-smart-insight` vhost and writes access and
  error logs to `/var/log/nginx/ruka-smart-insight.access.log` and
  `/var/log/nginx/ruka-smart-insight.error.log`.

Deploy scripts live in `deploy/azure/`. Follow the
[Azure and Cloudflare runbook](docs/azure-landing.md) for release validation,
cache purges and rollback.

### Production Deployment

1. Review the [Azure runbook](docs/azure-landing.md) and record the active
   release with `readlink /var/www/ruka-smart-insight/current` on the VM.
   If the release changes Nginx or systemd configuration, apply the
   reviewed configuration before publishing and validate it with `nginx -t`.
2. Merge the validated changes into `main`. The **Azure landing** GitHub
   Actions workflow runs `npm ci`, `npm run build` and the Nginx delivery
   tests using Node managed by Mise. With `AZURE_LANDING_ENABLED=1` and the
   deployment SSH secrets configured, it publishes to Azure. For a manual
   release, build the intended `main` commit with Mise, run
   `deploy/azure/test.sh`, package it with `deploy/azure/package.sh` and pass
   the archive on stdin to `deploy/azure/release.sh RELEASE_ID` on the VM
   as `ruka-smart-insight`, with `RUKA_ORIGIN_IP=127.0.0.1`.
3. Confirm the deployment switched `current` to the intended release and
   passed its origin probes. After success, purge the `www.ruka.ai` hostname
   cache in Cloudflare if the workflow did not already purge it. Verify
   the public landing, a real provider profile, a missing profile (404),
   a provider search (200), and webinar (410).
4. If public checks regress, run `release.sh PREVIOUS_RELEASE_ID --rollback`
   as the deploy user with `RUKA_ORIGIN_IP=127.0.0.1`. Purge the hostname
   cache and repeat the public checks against the restored release.
