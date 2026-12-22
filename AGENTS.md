# Agent instructions

Read [CODING_GUIDELINES.md](./CODING_GUIDELINES.md) completely before editing
code. It is the canonical coding standard for this repository and applies to
every file in the change. Existing deviations are not precedent for new code.

This file holds the workflow rules. `CLAUDE.md` and
`.github/copilot-instructions.md` are thin adapters that point here; do not
copy rules into them.

## Repository layout

- `apps/music/` is the Vue webapp, `apps/sync/` the Spotify sync (the only code that
  knows the Spotify API), `packages/shared/` the domain model, schemas, series, and
  security rules, and `scripts/` the release, data, and security tooling.
- `apps/music/src/data/` is gitignored: `pnpm deploy:pages` syncs and builds locally,
  then force-pushes only the build to the `gh-pages` branch; `pnpm data:ensure`
  writes sample data when it is missing. Never commit it to `main`.

## Required verification

From the repository root, every change must pass:

```bash
pnpm check && pnpm build && pnpm security:scan
```

## Repository rules

- The repository is generic: series name, domain, description, owner, and
  repository come only from the `SITE_*` variables in the gitignored `.env`,
  read through `site.config.ts` (`@site` in the app). Never hard-code them or
  commit personal values; the build writes the `CNAME`. Tests must not depend
  on `.env`.
- Never commit `.env`, tokens, or real user identifiers. Published data must
  pass `apps/sync/src/sanitize.ts` and `pnpm security:scan`.

- New UI follows the app's own style (the glass surfaces, tokens and shared
  classes in `apps/music/src/styles/main.css`) unless the task says otherwise.
  A design borrowed from another project lends its layout, not its look.

## Versioning and releases

`package.json` holds the version, and it is what triggers a release. When
CI passes on `main` and that version has no tag yet, the Release workflow tags
it and publishes the GitHub release with generated notes. `pnpm deploy:pages` then
publishes the site from your machine; it refuses to run unless `main` is clean,
in sync with `origin/main`, and its version is released. Nobody releases by
hand, and nothing is committed back to `main`.

Every change that reaches `main` bumps the version in the same pull request,
following [Semantic Versioning](https://semver.org/):

| Bump  | When                                                                           | Commit type                                  |
| ----- | ------------------------------------------------------------------------------ | -------------------------------------------- |
| major | Breaking: removed or renamed behavior, config, API, or data users must migrate | `feat!:` or a `BREAKING CHANGE:` footer      |
| minor | A new user-visible feature                                                     | `feat:`                                      |
| patch | A fix, performance work, refactor, or dependency update                        | `fix:`, `perf:`, `refactor:`, `chore(deps):` |
| none  | Docs, tests, CI, or agent configuration only                                   | `docs:`, `test:`, `ci:`, `chore:`            |

- Compare against the last tag (`git describe --tags --abbrev=0`) and pick
  the highest bump the change needs. Bump once per pull request.
- The footer shows the version and commit and links to both.
- Never create tags, GitHub releases, or changelog entries yourself.
- The pull request title is the release note. The "Version bump" check fails
  when code changes without a bump, unless the title type is `docs`, `test`,
  `ci`, `style`, `build`, or `chore` (but not `chore(deps)`).

## Commits and pull requests

- Use [Conventional Commits](https://www.conventionalcommits.org/). Name
  branches `<type>/<short-description>`.
- The repository owner is the only author. Never add `Co-Authored-By`
  trailers, "Generated with" lines, or any other attribution to commits or pull
  requests.
- Do not bypass git hooks or CI checks.

## Security

Dependabot alerts and security updates are on. To triage and fix them, use the
`fix-vulnerabilities` skill in `.claude/skills/fix-vulnerabilities/`.
