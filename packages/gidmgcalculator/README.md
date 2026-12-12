# GI Damage Calculator

Next.js App Router, React 19, Tailwind CSS v4, and shadcn/ui (Radix Nova, neutral theme, Lucide icons).

## Run

Use Node 22.17+ and npm 10.9+ from the repository root:

```sh
npm install
npm run gidmgcalculator:dev
```

The calculator runs at `http://localhost:4201`. On Windows PowerShell, use `npm.cmd` if script execution policies block `npm.ps1`.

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

## Character images

`src/data/character-images.json` maps calculator codes and original icon references to verified Lunaris portrait/side-image URLs. Aether and Lumine have separate mappings. `images:sync` reads Lunaris's released and latest catalogs and verifies each image before recording it. Inspect the `missing` list when adding new characters. There are no missing mappings in the initial snapshot.

Character images load remotely from `api.lunaris.moe`; failed images use the app fallback. Weapon, artifact, and talent images retain their original sources. Lunaris is used for imagery, not damage calculation data.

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
