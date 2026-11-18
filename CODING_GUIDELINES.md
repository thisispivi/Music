# Coding Guidelines

The canonical standard for every change, by a person or an agent. `AGENTS.md`
holds the workflow and the quality gate; this file holds how the code is
written. Existing deviations are not precedent. The conventions follow
TravelMap's guidelines.

## Principles

- Prefer the least code that fully solves the task: platform features first,
  then an installed dependency, then new code.
- Everything in code, URLs, and comments is English. User-facing text goes
  through vue-i18n and lives only in `apps/music/src/i18n/locales/` (`en-GB`,
  `it-IT`), both updated together.

## Architecture

- The UI reads data only through `PlaylistRepository`.
- Statistics are pure functions in `apps/music/src/services/stats`; sorting and
  filtering are strategies in `apps/music/src/strategies`.
- Search and filters use the shared fuzzy matcher in `apps/music/src/utils/fuzzy.ts`.
- Untrusted data (Spotify responses, published JSON) is validated with the Zod
  schemas in `packages/shared/` at its boundary; infer types from the schemas.

## Style

- JSDoc on every named declaration; block comments on their own line, no `//`.
- Sorted imports and Prettier formatting. ESLint enforces both.
- Vue single-file components with `<script setup lang="ts">`; Tailwind for
  styling; tooltips use `v-tooltip`, never `title` attributes.

## Tests

- Every behavior change and bug fix comes with a Vitest test. Tests must not
  depend on `.env` or the network.
