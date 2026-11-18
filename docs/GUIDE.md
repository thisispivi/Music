# Guide

Everything needed to run, sync and publish your own site.

1. [Spotify app](#1-spotify-app)
2. [First run](#2-first-run)
3. [Commands](#3-commands)
4. [Choosing the playlists](#4-choosing-the-playlists)
5. [When the token expires](#5-when-the-token-expires)
6. [Architecture](#6-architecture)
7. [Versioning](#7-versioning)
8. [Localization](#8-localization)
9. [Security](#9-security)

## 1. Spotify app

The app already exists. If it ever has to be recreated:

1. Go to <https://developer.spotify.com/dashboard> and create an app ("Web API").
2. Under **Redirect URIs** add a loopback address, for example `http://127.0.0.1:8888/callback`.
   Spotify no longer accepts `localhost`: use `127.0.0.1`.
3. Keep the app in **Development Mode**. The owner needs **Spotify Premium**, and playlist
   contents are only readable for playlists you own or collaborate on.
4. Copy the **Client ID** and **Client secret** into `.env`.

Constraints of the current Web API that the sync follows:

- playlist contents come from `GET /playlists/{id}/items`; in the JSON `tracks` became `items`
  and `items[].track` became `items[].item` (the old name is still accepted);
- audio-features, audio-analysis, recommendations, related-artists, artist top-tracks and the
  batch endpoints no longer exist, and `popularity`, `followers` and `label` are not used;
- artist pictures need one `GET /artists/{id}` per artist. Every credited artist is fetched by
  default (`artistImages` in `apps/sync/playlists.config.ts` can cap it); responses are cached for 30
  days, so later syncs only ask for new artists.

## 2. First run

```bash
pnpm install
cp .env.example .env    # fill in SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REDIRECT_URI
pnpm auth               # authorize once; saves SPOTIFY_REFRESH_TOKEN to .env
pnpm sync               # downloads the playlists and writes apps/music/src/data/*.json
pnpm dev                # http://localhost:5173
```

`SPOTIFY_REDIRECT_URI` must match a Redirect URI of the app exactly: `pnpm auth` listens on
that port and path, prints the authorization link and waits for Spotify to redirect back.

`apps/music/src/data/` is gitignored. When it is empty, `pnpm dev`, `pnpm build`, `pnpm check` and
`pnpm test` first write invented sample issues there (`pnpm data:ensure`), and the site shows a
notice saying so.

## 3. Commands

| Command                                                  | What it does                                                                                 |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `pnpm auth`                                              | Authorization Code flow with PKCE on a local server; saves the refresh token to `.env`.      |
| `pnpm sync`                                              | Downloads, adapts, sanitizes and writes the data. `pnpm sync -- --no-cache` skips the cache. |
| `pnpm deploy:pages`                                      | From `main`: sync, check, build, security scan, force-push the build to `gh-pages`.          |
| `pnpm dev`                                               | Web app dev server.                                                                          |
| `pnpm build`                                             | Production build in `apps/music/dist/`, with `404.html` for deep links on GitHub Pages.      |
| `pnpm check`                                             | Type check, lint, format check and unit tests.                                               |
| `pnpm security:scan`                                     | Looks for tokens, secrets, user ids and forbidden keys in the data and the build.            |
| `pnpm security:audit`                                    | `pnpm audit` of the dependencies.                                                            |
| `pnpm fixtures`                                          | Writes the invented sample data, replacing what is there.                                    |
| `pnpm data:ensure`                                       | Writes the sample data only when `apps/music/src/data/` is missing a file.                   |
| `pnpm version:patch` · `version:minor` · `version:major` | Bumps the app version.                                                                       |

The script is called `release` because `deploy` is a built-in pnpm command.

### Publishing the site

The site is built on your machine, so your data and credentials stay out of `main`. `pnpm deploy:pages`
needs `SITE_DOMAIN` in `.env` and push access to `origin`:

1. it syncs, then runs `pnpm check`, `pnpm build` and `pnpm security:scan`;
2. it force-pushes only `apps/music/dist` to the `gh-pages` branch, as a single commit with no history.

Once, set Settings → Pages → Source to the `gh-pages` branch. The built site contains the
published data, so that branch holds it in built form. A push to `main` only runs the `CI`
workflow, which verifies the code with the sample issues and publishes nothing. No GitHub secret
is needed.

### Making it yours

The repository names no particular series. Everything that identifies yours goes in `SITE_*`
variables in the gitignored `.env`, so there is nothing to edit or commit:

| Variable                            | Used for                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------ |
| `SITE_SERIES`                       | Page titles, the playlist eyebrow and the sync's default name prefix     |
| `SITE_DOMAIN`                       | Document titles and the `CNAME` file; `pnpm deploy:pages` needs it       |
| `SITE_DESCRIPTION`                  | The search-engine and link-preview description                           |
| `SITE_OWNER_NAME`, `SITE_OWNER_URL` | The "Made by" footer link; hidden unless both are set                    |
| `SITE_REPOSITORY`                   | Source code, changelog and commit links in the footer; hidden when unset |

Without them the site uses the neutral defaults in [`site.config.ts`](../site.config.ts). They are
public by design, because the site shows them; only the `SITE_*` variables reach the build, never
the Spotify credentials.

Interface texts are in `apps/music/src/i18n/locales/` and do not mention the series by name. The app is
served from the root of the domain, so it needs a custom domain rather than a
`github.io/<repository>` path.

## 4. Choosing the playlists

The rules live in [`apps/sync/playlists.config.ts`](../apps/sync/playlists.config.ts):

- the starting point is `GET /me/playlists`;
- only playlists you own are considered;
- the name must start with `prefix`, by default `SITE_SERIES`. Names are compared NFC-normalized
  and case-insensitive, so capitals and decomposed characters (such as a decomposed `é`) match too;
- `exclude`: ids never to publish, whatever their name;
- `include`: ids to publish even when the name does not match (still only if you own them);
- `tags`: optional moods per id, used by the site's filters.

The issue number comes from the name (`Mixtape 12`, `Mixtape #12`, `Mixtape Nº 12`…); a
playlist without one is published last as a special issue. Each sync prints:

- the included playlists and why;
- the skipped ones and why, flagging names that look like the series but do not match (often a
  plain letter typed instead of a special one);
- missing and duplicated numbers, and playlists without a number;
- ids in `include` or `exclude` that match none of your playlists.

The release date of an issue is the earliest `added_at` of its tracks, because Spotify does not
say when a playlist was published. The site marks those dates as approximate.

## 5. When the token expires

The refresh token expires 6 months after authorization, or when access to the app is
revoked. `pnpm sync` then stops with:

> The Spotify refresh token is no longer valid […]. Run `pnpm auth` again, then `pnpm sync`.

Run `pnpm auth` again. If Spotify rotates the refresh token during a sync, the new one is saved
to `.env` automatically.

## 6. Architecture

```text
apps/music/       web app: reads only the static JSON, knows nothing about the Spotify API
apps/sync/        downloads, adapts and sanitizes the data
packages/shared/  domain model, zod schemas, series and security rules, fixtures
scripts/          Pages deploy, data fallback and security scan
```

- **Adapter** (`apps/sync/src/adapter.ts`): maps the Spotify DTOs, validated in
  `apps/sync/src/spotify/schemas.ts`, onto `packages/shared/src/domain.ts`. All API knowledge lives in `apps/sync/`.
- **Client** (`apps/sync/src/spotify/client.ts`): queued requests with a minimum spacing, retries with
  exponential backoff on 429 (honouring `Retry-After`), 5xx and network errors, a token refresh
  on 401, and a disk cache in `.sync-cache/` keyed by each playlist's `snapshot_id`.
- **Repository** (`apps/music/src/repositories/PlaylistRepository.ts`): the only module that imports
  the JSON, enforced by ESLint.
- **Services** (`apps/music/src/services/stats/`): pure, tested functions for summaries, rankings,
  per-year heatmaps, release distribution, timeline gaps, recurring artists, discovery and
  repeated tracks.
- **Strategies** (`apps/music/src/strategies/`): one strategy per sort or filter, composed with
  `sortWith`, `filterWith`, `chainSorts` and `withDirection`.
- **Fuzzy search** (`apps/music/src/utils/fuzzy.ts`): text is folded (no case, no accents, "ə" read as
  "e"), and every query word must match a word by substring, word prefix, typo-tolerant prefix
  (no typos up to 3 letters, 1 up to 6, 2 from 7) or, last, letters in order.
- **UI**: Pinia stores for the theme and the showcase filters; composables for the catalogue,
  accents, cover backdrop and tooltips; components by feature (`playlists/`, `stats/`,
  `series/`, `player/`) and base components in `ui/`, including the `SelectMenu` dropdown and
  the `v-tooltip` directive.

### Design

"Aurora": glass panels over blurred, drifting orbs painted with the colours of the cover in
view. Colours come from the palette extracted at sync time; grey photo covers fall back to aurora
tints, so the page keeps its colour. Menus, tooltips and the header use a lighter, more blurred
glass. Headings use Montserrat, the face of the covers; body text uses Inter. Accents are
adjusted to meet WCAG AA contrast in both themes. Loading is animated: a splash record, a
progress bar between pages, shimmering cover and player skeletons, rising sections and counting
figures, all disabled by `prefers-reduced-motion`.

## 7. Versioning

The app follows [Semantic Versioning](https://semver.org). The version is the `version` of the
root `package.json`; the footer shows it, with the commit it was built from, and links to its
[GitHub release](https://docs.github.com/repositories/releasing-projects-on-github). Releases are
automatic:

1. every pull request that changes code bumps the version (`pnpm version:patch`,
   `pnpm version:minor` or `pnpm version:major`), as [AGENTS.md](../AGENTS.md#versioning-and-releases)
   describes;
2. when CI passes on `main`, the Release workflow tags `vX.Y.Z` and publishes the GitHub release;
3. `pnpm deploy:pages` then publishes the site. It refuses to run unless `main` is clean, in sync with
   `origin/main`, and its version is released.

Data syncs (`pnpm deploy:pages`) never change the version.

## 8. Localization

The site is in English (`en-GB`) and Italian (`it-IT`). The first visit follows the browser
language and the menu choice is remembered. Code, URLs and comments are in English; texts live
only in `apps/music/src/i18n/locales/*.json`. A test fails when a key is missing from a language or
when the code uses a key that does not exist.

## 9. Security

The repository is public:

- client ID, client secret and refresh token live only in the gitignored `.env`; no GitHub
  secrets are used;
- the bundle holds no token and never calls Spotify;
- the published data is not in `main`: it reaches only the built site on `gh-pages`, which only
  `pnpm deploy:pages` writes after the security scan passes;
- the sanitizer whitelists the domain fields, rejects forbidden keys and removes account and
  collaborator identifiers from playlist names and descriptions;
- `pnpm security:scan` fails on anything that looks like a Spotify token, a Bearer header, a
  hexadecimal id or secret, a user URI or link, a forbidden key or a real `.env` value;
- CI runs `pnpm audit`, and `pnpm-workspace.yaml` refuses packages published less than a week
  ago.
