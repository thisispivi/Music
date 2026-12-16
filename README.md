<div align="center">
  <img alt="Music banner" src="./apps/music/public/brand/banner.svg" width="100%">
</div>

# [Music](https://music.pivi.dev/)

A static site for your own Spotify playlist series, built with Vue 3, TypeScript and Vite. It shows
every issue with its cover, tracklist and the official Spotify player, plus statistics, a release
timeline of the busy spells and the pauses, recurring artists and repeated tracks. The site never
calls the Spotify API and holds no credentials: a local sync downloads the data and cleans it, then
the site is built on your machine and pushed to GitHub Pages.

![Vue.js](https://img.shields.io/badge/vue.js-%2335495e.svg?style=for-the-badge&logo=vuedotjs&logoColor=%234FC08D) ![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white) ![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white) ![Vue Router](https://img.shields.io/badge/vue_router-4FC08D.svg?style=for-the-badge&logo=vuedotjs&logoColor=white) ![Pinia](https://img.shields.io/badge/pinia-FFD859.svg?style=for-the-badge&logo=pinia&logoColor=black) ![Vue I18n](https://img.shields.io/badge/vue_i18n-41B883.svg?style=for-the-badge&logo=vuedotjs&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/tailwind_css-06B6D4.svg?style=for-the-badge&logo=tailwindcss&logoColor=white) ![Zod](https://img.shields.io/badge/zod-3E67B1.svg?style=for-the-badge&logo=zod&logoColor=white) ![Spotify](https://img.shields.io/badge/spotify_web_api-1ED760.svg?style=for-the-badge&logo=spotify&logoColor=black) ![Vitest](https://img.shields.io/badge/vitest-6E9F18.svg?style=for-the-badge&logo=vitest&logoColor=white) ![ESLint](https://img.shields.io/badge/eslint-4B3263.svg?style=for-the-badge&logo=eslint&logoColor=white) ![Prettier](https://img.shields.io/badge/prettier-F7B93E.svg?style=for-the-badge&logo=prettier&logoColor=black) ![Husky](https://img.shields.io/badge/husky-42B983.svg?style=for-the-badge) ![commitlint](https://img.shields.io/badge/commitlint-000000.svg?style=for-the-badge&logo=commitlint&logoColor=white) ![pnpm](https://img.shields.io/badge/pnpm-%23F69220.svg?style=for-the-badge&logo=pnpm&logoColor=white) ![Node.js](https://img.shields.io/badge/node.js-6DA55F.svg?style=for-the-badge&logo=node.js&logoColor=white) ![GitHub Actions](https://img.shields.io/badge/github_actions-2088FF.svg?style=for-the-badge&logo=githubactions&logoColor=white) ![GitHub Pages](https://img.shields.io/badge/github_pages-222222.svg?style=for-the-badge&logo=github&logoColor=white) ![AI-generated](https://img.shields.io/badge/ai--generated-FF69B4.svg?style=for-the-badge)

The repository holds no series of its own. Your name, domain and playlists stay on your machine and
appear only in the site you publish. A fresh clone ships with invented sample issues, so the app
runs without a Spotify login. The [guide](./docs/GUIDE.md) covers the complete setup and release
workflow.

## Screenshots

Shown with the built-in sample issues.

![Playlist grid with search, sorting and filters](./docs/screenshots/home.jpg)

![Issue page with its track list](./docs/screenshots/issue.jpg)

![Statistics with the most featured artists and albums](./docs/screenshots/stats.jpg)

## Tech Stack

- **Web app**: Vue 3 with `<script setup>`, Vue Router, Pinia, vue-i18n, and hand-made SVG and
  CSS charts with entrance animations and themed tooltips.
- **Sync**: Node.js scripts with a throttled Spotify Web API client (PKCE auth, retries with
  backoff on 429, disk cache), zod-validated responses and `sharp` for cover palettes.
- **Shared model**: TypeScript domain types, zod schemas, series rules and security rules in the
  `@music/shared` workspace package.
- **Data**: Portable JSON documents for playlists, artist pictures, rotation and sync metadata.
- **Styling**: Tailwind CSS v4 with native CSS tokens, the "Aurora" glass design, light and dark
  themes, Montserrat and Inter.
- **Internationalization**: vue-i18n with English and Italian interfaces and a round-flag
  language menu.
- **Search**: one shared fuzzy matcher for every search box and dropdown.
- **Build system**: Vite, TypeScript, pnpm workspaces, and Node.js 22.
- **Hosting**: GitHub Pages from the `gh-pages` branch, on a custom domain of your choice.
- **Quality**: ESLint, Prettier, Vitest, Husky, lint-staged, commitlint and a security scan.

## Features

### The series

- Search everything from any page (⌘K / Ctrl+K or "/"), and a dice button for a random playlist.
- A cover wall with every cover, sorted by colour or by name.
- Every issue as a cover card, with fuzzy search across playlists, tracks, albums and artists.
- Sorting by number, name, track count, duration and cover colour.
- Filters by artist and release decade (themed dropdowns with fuzzy search) and by mood tag.

### Issue pages

- Cover, release and update dates, totals and the official Spotify embed.
- The tracklist with album covers, sortable by every column and fuzzy-filterable.
- Links to the previous and next issue, with the cover glowing behind the whole page.

### Statistics and history

- Headline figures, top artists and albums by tracks or minutes, for the whole series or one
  issue.
- A per-year calendar of when tracks were added and the distribution of release years.
- A real-time release timeline with average, shortest and longest gaps and missing numbers.
- The discovery index (new artists per issue), recurring artists and repeated tracks.
- A year in review for every year: playlists, top artists and albums, discoveries and calendar.
- A page per artist: album shelf and a timeline of every issue they appear in.

The site works on mobile and desktop, in light and dark themes and in English and Italian, with
keyboard navigation and reduced-motion support.

## How it works

```mermaid
flowchart LR
    Spotify["Spotify Web API"] --> Sync["pnpm sync"]
    Sync --> Sanitizer["Adapter and sanitizer"]
    Sanitizer --> Data[("Sanitized JSON (gitignored)")]
    Data --> Build["pnpm deploy:pages build"]
    Build --> Pages["gh-pages branch on GitHub Pages"]
```

1. `pnpm auth` authorizes the Spotify app once and stores the refresh token in `.env`.
2. `pnpm sync` reads your playlists, keeps the ones you own whose name starts with your series name
   and prints why each other playlist was skipped.
3. The adapter maps Spotify's JSON onto the domain model, and the sanitizer drops anything that
   identifies people.
4. `pnpm deploy:pages` verifies everything and builds the static site on your machine.
5. It force-pushes only the build to the `gh-pages` branch, which GitHub Pages serves. `main` never
   holds your data or your identity.

Nothing runs on a server at runtime: there is no database and no API call. Credentials stay on your
machine.

## Getting Started

You need [Node.js](https://nodejs.org/) 22.22 or newer and [pnpm](https://pnpm.io/) 12.21 or
newer.

```bash
git clone https://github.com/<your-account>/Music.git   # your fork
cd Music
pnpm install
pnpm dev
```

Open <http://localhost:5173>. The app starts with invented sample issues and says so on screen.

To publish your own playlists, fill in `.env` from `.env.example`, including `SITE_DOMAIN` and
`SITE_SERIES`, and run:

```bash
pnpm auth      # once, and again when the token expires (every 6 months)
pnpm deploy:pages   # sync, verify, build and push the site to gh-pages
```

Then, once, set Settings → Pages → Source to the `gh-pages` branch.

You need a Spotify Premium account, because Spotify apps in Development Mode only work for Premium
owners. The [guide](./docs/GUIDE.md#1-spotify-app) covers the app setup.

### Commands

Run them from the repository root.

| Command               | What it does                                                  |
| --------------------- | ------------------------------------------------------------- |
| `pnpm dev`            | Starts the development server                                 |
| `pnpm auth`           | Authorizes the Spotify app and stores the refresh token       |
| `pnpm sync`           | Downloads and sanitizes your playlists                        |
| `pnpm check`          | Types, lint, formatting, and unit tests                       |
| `pnpm build`          | Production build                                              |
| `pnpm security:scan`  | Fails if a token, secret, or user identifier reaches the data |
| `pnpm security:audit` | Dependency audit                                              |
| `pnpm deploy:pages`   | Syncs, verifies, builds, and pushes the site to `gh-pages`    |
| `pnpm lint:fix`       | Fixes lint errors                                             |
| `pnpm format`         | Fixes formatting                                              |

### Your own series

The site is not tied to one series. Put your series name, domain, description, footer link and
repository in the `SITE_*` variables of your gitignored `.env`; no file needs editing or
committing. The sync picks playlists whose name starts with the series name, and the build writes
the `CNAME`. See [Making it yours](./docs/GUIDE.md#making-it-yours).

## Development checks

Run the repository-wide quality gate before pushing:

```bash
pnpm check
pnpm build
pnpm security:scan
pnpm security:audit
```

`pnpm check` runs type checking, linting, formatting and the unit tests of every workspace
package. Git hooks lint staged files before each commit and check commit messages against
Conventional Commits. CI repeats the full suite on every pull request and every push to `main`.

### Runtime validation

Spotify's responses are untrusted. `apps/sync/src/spotify/schemas.ts` validates them with zod where they
enter the sync, so a changed API fails with the field named instead of publishing broken data.
Before anything is written, `apps/sync/src/sanitize.ts` parses the result through the domain schemas of
`@music/shared`, which keep only declared fields.

## Deployment

`pnpm deploy:pages` publishes the site from your machine. It refuses to run unless you are on `main`,
`main` is clean and in sync with `origin/main`, and its version has already been released by the
Release workflow. It then:

1. syncs from Spotify;
2. runs `pnpm check`, `pnpm build` and `pnpm security:scan`;
3. force-pushes only `apps/music/dist` to the `gh-pages` branch, as a single commit with no history.

It needs `SITE_DOMAIN` in `.env` and push access to `origin`. A push to `main` only runs the `CI`
workflow, which verifies the code with the sample issues and publishes nothing. No GitHub secret is
needed. See [Publishing the site](./docs/GUIDE.md#publishing-the-site).

## Security

- `.env` holds the client ID, client secret and refresh token, and is gitignored.
- `.sync-cache/` keeps raw Spotify responses locally to save API calls, and is gitignored.
- `apps/music/src/data/` holds only the sanitized, public data the site shows. It is gitignored too and
  is never committed: it reaches only the built site on `gh-pages`.

The sanitizer removes `added_by`, owner and collaborator ids and your account name. The security
scan fails a release if a token, secret or user identifier gets into the data or the built site.

## Versioning and releases

Releases are automatic and follow [Semantic Versioning](https://semver.org/).
Every pull request that changes code bumps the version in `package.json`, as
[AGENTS.md](./AGENTS.md#versioning-and-releases) describes. When CI passes on
`main`, the Release workflow tags the new version and publishes the
[GitHub release](https://github.com/thisispivi/Music/releases). `pnpm deploy:pages` then publishes the
site from a clean, released `main`. See [Versioning](./docs/GUIDE.md#7-versioning).
Dependabot alerts and security updates are on, and the `fix-vulnerabilities` skill
triages them.

## Documentation

| Guide                                                     | Covers                                                        |
| --------------------------------------------------------- | ------------------------------------------------------------- |
| [Guide](./docs/GUIDE.md)                                  | Spotify app, first run, commands, selection, tokens, releases |
| [Spotify app](./docs/GUIDE.md#1-spotify-app)              | Dashboard setup, redirect URI, Premium and API constraints    |
| [Selection](./docs/GUIDE.md#4-choosing-the-playlists)     | How playlists are picked and how to include or exclude one    |
| [Expired token](./docs/GUIDE.md#5-when-the-token-expires) | What to do when the refresh token expires                     |
| [Architecture](./docs/GUIDE.md#6-architecture)            | Adapter, repository, services, strategies, design and search  |
| [Releases](https://github.com/thisispivi/Music/releases)  | What changed in every version                                 |

## Project Structure

```text
.
├── apps/
│   ├── music/         Vue web app (the published site)
│   │   ├── public/    Static files: favicon, brand marks
│   │   └── src/data/  Sanitized JSON (gitignored): sync output or sample issues
│   └── sync/          Spotify auth, sync, adapter and sanitizer
├── packages/
│   └── shared/        Domain model, schemas, series and security rules, fixtures
├── scripts/           Pages deploy, data fallback and security scan
├── eslint/            Repository-local ESLint rules
└── docs/              Guide
```

## Credits

Made by [Andrea Piras (Pivi)](https://linktree.pivi.dev/) · [GitHub](https://github.com/thisispivi)

- Playlist, track, album, and artist data, covers, and the embedded player come
  from [Spotify](https://developer.spotify.com/). Spotify is a trademark of
  Spotify AB. This project is independent and is not affiliated with or
  endorsed by Spotify.
- The fonts are [Inter](https://rsms.me/inter/) and
  [Montserrat](https://fonts.google.com/specimen/Montserrat), bundled through
  [Fontsource](https://fontsource.org/) under the
  [SIL Open Font License](https://openfontlicense.org/).
- Language flags are from [circle-flags](https://github.com/HatScripts/circle-flags),
  licensed under the [MIT License](https://github.com/HatScripts/circle-flags/blob/gh-pages/LICENSE.md).
- Some icons are from [Lucide](https://lucide.dev/), licensed under the
  [ISC License](https://lucide.dev/license).
- Cover palettes are extracted with [sharp](https://sharp.pixelplumbing.com/)
  (Apache 2.0).

## License

[MIT](./LICENSE)
