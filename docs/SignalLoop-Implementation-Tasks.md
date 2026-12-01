# SignalLoop implementation tasks

## Delivery 1 — browser workspace

- [x] English application shell and dopamine theme
- [x] Content records: create, edit, duplicate, archive, search and filter
- [x] Custom tags and channel selection
- [x] Calendar navigation and scheduling
- [x] Manual metrics and tag performance analysis
- [x] A/B content grouping with descriptive comparison
- [x] Versioned browser persistence and JSON export
- [x] Type checks, isolated Hooks lint and browser verification

Preview: `http://localhost:4200/demo/workspace`.

Validation: `pnpm exec tsc --project apps/frontend/tsconfig.json --noEmit --incremental false` passed. `node scripts/verify-signalloop.cjs` passed in installed Chrome, covering CRUD, persistence, tags, filters, metrics, comparisons, calendar navigation, archive recovery, modal validation, stale-tab protection, mobile overflow and runtime errors. Screenshots: `/tmp/signalloop-desktop.png`, `/tmp/signalloop-mobile.png`.

The repository's existing root ESLint config fails during config loading with a circular-structure error. Isolated React Hooks lint passed for the new route. The full lint configuration remains to be repaired separately.

## Delivery 2 — shared database and accounts

- [x] Prisma models for content, linked variants, tag arrays and metric snapshots; additive SQL generated with Prisma
- [x] Authenticated DTO/controller/service/repository APIs
- [x] SWR hooks using the existing useFetch helper, scoped by workspace
- [x] Shared workspace persistence at `/workspace`; local demo retained separately
- [x] Reuse existing platform account connections and workspace authorization
- [x] Add channel entry points in the sidebar and accounts page; native platform chooser, OAuth start, authorization error feedback and signed-out prompt
- [x] Revision conflicts, originating-workspace checks, draft export and manual metric history
- [x] Searchable global channel directory with individual platform steps, connected account counts, additional platform families in content planning, and direct custom-field/instance connector forms
- [x] Verify distinct YouTube OAuth states for two users and workspace-scoped account ownership in the local end-to-end test
- [ ] Complete a live YouTube OAuth round trip after the deployment operator configures a Google Cloud app (setup: `docs/SignalLoop-YouTube-Connection.md`)
- [ ] Replace classic Channels handoff for wallet and browser-extension connectors with native SignalLoop steps

Shared-workspace verification: `node scripts/verify-signalloop-shared.cjs` passed against local PostgreSQL and the real authenticated API. Covers authorization, tenant isolation, stale revisions, validation, account ownership/channel matching, secret filtering, workspace binding, browser create/reload and account selection. Test fixtures are removed afterward. Frontend and backend TypeScript checks passed.

Migration receipt: `docs/SignalLoop-additive-migration.sql`. Applied to the local development database with Prisma db push **without** accepting data loss. Existing deployments should review and apply the additive change through their normal migration process.

## Delivery 3 — creation and sources

- [x] Add Content Studio with OpenAI, DeepSeek and a custom OpenAI-compatible adapter; provider/model, language and text/image selectors
- [x] Server-side credentials, configuration reporting, generation endpoints and enforced per-workspace request limits
- [ ] Verify paid text/image generation using an operator-configured provider (no API keys currently configured)
- [ ] Store prompt versions and generated assets
- [ ] Supported-link extraction with source metadata and manual fallback
- [ ] Configurable trend sources and scheduled refresh

## Delivery 4 — publish and learn

- [ ] Connect existing publishing workflows and manual publishing tasks
- [ ] Schedule metric snapshots at 5h, 24h, 72h and 7d
- [ ] Controlled experiment setup, observation windows and evidence thresholds
- [ ] Reports, review workflow, media uploads and saved views

Delivery 1 is a local prototype using clearly labeled sample data. Server automation, AI generation and social authorization are tracked separately and must not be represented as live until connected.

AI setup: `docs/SignalLoop-AI-Setup.md`. Text previews can be reviewed and saved; generated images are currently downloadable previews. Durable prompt provenance, saved generated assets and automatic publishing remain pending. Missing-provider and rate-limit error paths plus provider selection have been tested without paid AI requests.
