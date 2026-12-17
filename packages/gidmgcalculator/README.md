# GI Damage Calculator

Next.js App Router, React 19, Tailwind CSS v4, and shadcn/ui (Radix Nova, neutral theme, Lucide icons).

## Run

Use Node 22.17+ and npm 10.9+ from the repository root:

```sh
npm install
npm run gidmgcalculator:dev
```

The calculator runs at `http://localhost:4201`. On Windows PowerShell, use `npm.cmd` if script execution policies block `npm.ps1`.

To run the production container locally, use the repository root and open the same URL.

```sh
docker compose -f compose.local.yml up --build
```

The root `compose.yml` uses [Kuber](https://npmx.dev/@dmgnr/kuber) to route `gidmgcalculator.gunshiz.top` to port 3000. Verify the hostname, DNS, namespace and registry before running `kuber trust` and `kuber up` from the repository root.

For a production build without Docker, run

```sh
npm run gidmgcalculator:build
npm run start --workspace gidmgcalculator
```

The app builds its `ron-utils` workspace dependency automatically. Deploy with a Node.js Next.js server, using the build and start commands above. This app no longer uses Firebase Hosting or static export. Keep the existing production hostname when moving hosting so browser-local saved data remains accessible; users changing domains can export and import their database.

## UI

`components.json` configures the official shadcn registry, Radix Nova style, neutral CSS variables, Lucide icons, and the `@/components/ui` alias. `src/style.css` owns light/dark tokens and game-specific element and rarity colors. Theme selection is saved in the browser.

Shared controls live in `src/components/ui`. `src/components/domain` contains the calculator's domain layouts and compatibility adapters composed from these primitives. The calculator no longer depends on `rond`; that standalone workspace retains its own demo and Storybook.

Standard control appearance comes from shadcn variants and the theme tokens. Consumer `className` values should describe layout, not override control colors, borders, typography, or radii. Sidebar, menus, portraits, confirmations, and scroll areas use the CLI-generated components directly. Element and rarity colors are centralized game-data tokens.

Use the shadcn CLI from this package when adding components, then review generated imports against the configured aliases:

```sh
npx shadcn@latest info
npx shadcn@latest docs button
npx shadcn@latest add button
# Bun runner (the workspace still uses its npm lockfile):
bunx --bun shadcn@latest add dropdown-menu
```

Desktop calculator panels use four columns from 1280px, tablet uses two, and mobile uses tabs. Inventory routes are full pages, and calculator state survives client-side navigation.

## Manual game-data updates

`src/data` contains version-controlled characters, weapons, artifacts, monsters, team buffs, updates, supporters, and a version manifest. The initial dataset is version 3.71.2 from `https://gidmgcalculator.vercel.app/api/app-data`. The browser reads our own `/api/app-data` endpoint.

From this package directory:

```sh
npm run data:import -- https://gidmgcalculator.vercel.app/api/app-data
# Or import a saved JSON response / plain AppData object:
npm run data:import -- path/to/export.json
npm run images:sync
```

The import validates required collections, unique entity codes, and character fields before writing files. Review data changes, run checks, and redeploy. Existing codes and modifier expressions must remain stable because saved builds reference them.

Ability descriptions are served by `/api/characters/[code]/descriptions` from the same local character records. Add optional `description` fields to active talents, passive talents, and constellations when maintaining data. Missing descriptions retain the existing placeholder.

## Game images

`src/data/character-images.json` maps calculator codes and original icon references to verified Lunaris portrait/side-image URLs. Aether and Lumine have separate mappings. `images:sync` reads Lunaris's released and latest catalogs and verifies each image before recording it. Inspect the `missing` list when adding new characters. There are no missing mappings in the initial snapshot.

Next.js optimizes game icons from Lunaris and local files in `public/game`. The remote path allowlist lives in `src/lib/game-image-sources.json`. Character portraits, matched weapon icons, artifact slots and non-local artifact pieces use Lunaris. The artifact sync verifies set images before writing src/data/artifact-images.json. The images:sync command verifies weapon URLs and writes src/data/weapon-images.json. Talent and constellation icons are mapped in src/data/ability-images.json. Missing icons use the component placeholder. Three weapon icons and ten artifact icons are stored locally. Their filenames follow the original artwork references, which may differ from calculator IDs. Data imports preserve these local overrides by item code and artifact slot.

## Enka

The Node-runtime handlers `/api/enka/uid/[uid]` and `/api/enka/profile/[profile]` call Enka directly through `enka-network-api`, preserving the original GOOD conversion and Traveler naming. Responses are cached in memory by upstream TTL; duplicate in-flight requests share a result.

The SDK seeds its asset cache from the installed package. A writable `.cache/enka` directory is required, or set `ENKA_CACHE_DIRECTORY` to an absolute writable directory. For manual asset updates:

```sh
npm run enka:assets
```

Restart the server afterward. There is no public cache-update endpoint. The server no longer depends on the previous metadata or Enka proxy hosts.

## Checks

```sh
npm run type-check --workspace gidmgcalculator
npm run unit-test --workspace gidmgcalculator -- --runInBand
npm run e2e-test --workspace gidmgcalculator
```

Install Playwright Chromium first (`npx playwright install chromium`) or set `PLAYWRIGHT_CHANNEL=chrome` / `msedge` to use an installed browser. Browser tests cover four-panel layout, character configuration, session retention, settings/theme persistence, mobile navigation, and API contracts. Unit tests cover calculation arithmetic, image coverage, and Enka cache/error behavior.

No database migration is required: user settings and database storage keys, versions, and existing migrations remain intact.

## Optional accounts and cloud saves

Run `bun dev` from the repository root and visit `http://localhost:4201`. Open Sign in / Register in the sidebar (the account icon on mobile) and choose Create account and enter an email and password. Accounts require PostgreSQL. Without database configuration the calculator runs in guest mode. Email verification and password recovery are not configured. For Kuber, put the following in the repository root `.env`. Generate the auth secret with `node -p "require('node:crypto').randomBytes(32).toString('hex')"`. Keep this file out of Git.

```dotenv
BETTER_AUTH_SECRET=<random secret at least 32 characters>
BETTER_AUTH_URL=https://gidmgcal.gunshiz.top
```

Deploy with `kuber up` from the repository root. Kuber loads `.env` into the service Secret and provisions managed PostgreSQL through `postgresql:gidmgcalculator`. Check `/api/save` after rollout. If Kuber does not inject `DATABASE_URL`, retrieve the internal connection URL with `kuber db creds gidmgcalculator`, store it as `DATABASE_URL` in the Git-ignored root `.env`, then run `kuber up --no-build`. Refresh this value when credentials rotate. The internal address is for the cluster only. Use `docker compose -f compose.local.yml up --build` for local guest mode.

In development, the server falls back to the repository root `.env` for `DATABASE_URL` and `BETTER_AUTH_SECRET` when the package has no database URL. It uses `http://localhost:4201` for sign-in by default. If the root database is production, synced changes affect real accounts and saves. The database must be reachable from your machine. To use a separate development database, set `DATABASE_URL`, `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL=http://localhost:4201` in the package's `.env.local`. The first configured request creates the auth and save tables, so the database role needs schema creation privileges.

Sign in from the account dialog. Guest saves remain separate. **Merge local save** imports this browser's guest database into the current account. Existing cloud characters, workspace, spreadsheet and preferences take priority. Distinct inventory items and setups are kept with their references updated. Save browser preferences before merging, since applying a cloud save reloads the page.

Signed-in edits sync after 10 seconds without input or edits in a single upload containing the workbook, workspace, inventory and preferences with an 8 MiB request limit. Leave browser database saving enabled. Reopen the calculator to fetch another device's changes. If revisions conflict, open the account dialog. **Merge local save** combines device edits and guest saves with the latest cloud save. **Load from database** discards unsynced edits and loads the cloud copy. The server retains one backup from before the latest manual write, or the first prior autosave until a manual write occurs. Sign-out switches to guest storage. Account caches remain in the browser for later use.

## Beta kit reviews

From this package, run `npm run beta:check` to check beta IDs, revisions and explicit 15-level talent tables. Use `npm run beta:check -- Danica HEAD` to compare one working-tree character with a committed baseline by local code. Array comparisons are positional. Review reordered hits manually. The check reads local data and never imports or writes a catalog. Run `npm run unit-test -- --runInBand` to verify mechanics separately.
