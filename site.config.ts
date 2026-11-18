/*
 * Who the site is for. Nothing personal lives in the repository: each copy
 * sets the `SITE_*` variables in its gitignored `.env` (see `.env.example`),
 * and without them the site uses the neutral defaults below. The web app
 * reads the result for titles, links and the footer, the build writes `domain`
 * to the CNAME file, and the sync uses `series` as the default playlist name
 * prefix (see `apps/sync/playlists.config.ts`).
 *
 * The browser bundle imports this file, so it must not read `.env` itself:
 * Vite passes only the `SITE_*` values in, and the sync scripts load the file
 * with Node's `--env-file-if-exists`.
 */

/**
 * The person curating the series, linked in the footer.
 * @property name - Display name
 * @property url - Their page
 */
export interface SiteOwner {
  name: string;
  url: string;
}

/**
 * Site identity.
 * @property series - Name of the playlist series, shown in titles
 * @property domain - Custom domain the site is published on; empty when there is none
 * @property description - One-line description for search engines and link previews
 * @property owner - Who curates the series; null hides the footer link
 * @property repository - Source code URL; null hides the source and version links
 */
export interface SiteConfig {
  series: string;
  domain: string;
  description: string;
  owner: SiteOwner | null;
  repository: string | null;
}

/** Environment variables, as Node or Vite provide them. */
export type SiteEnv = Record<string, string | undefined>;

/**
 * Builds the site identity from the `SITE_*` variables.
 * @param env - The variables; empty or missing ones fall back to the defaults
 * @returns The site identity
 */
export function siteFromEnv(env: SiteEnv): SiteConfig {
  const { SITE_OWNER_NAME: name, SITE_OWNER_URL: url } = env;
  return {
    series: env.SITE_SERIES || "Mixtape",
    domain: env.SITE_DOMAIN || "",
    description:
      env.SITE_DESCRIPTION ||
      "A playlist series, with stats and a release timeline.",
    owner: name && url ? { name, url } : null,
    repository: env.SITE_REPOSITORY || null,
  };
}

/** The `SITE_*` variables, replaced by Vite in the app; undefined under Node. */
declare const __SITE_ENV__: SiteEnv | undefined;

/** Node's process, read only when Vite provided no variables. */
declare const process: { env: SiteEnv };

/** This site's identity. */
export const site: SiteConfig = siteFromEnv(
  typeof __SITE_ENV__ === "undefined" ? process.env : __SITE_ENV__,
);
