/*
 * `pnpm deploy:pages`: sync the data, verify everything, build the site on this
 * machine and force-push only the build to the `gh-pages` branch, which
 * GitHub Pages serves. The branch keeps no history, the data never enters
 * `main` and the credentials never leave `.env`.
 */
import { execFileSync, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DIST = join(ROOT, "apps/music/dist");
const PAGES_BRANCH = "gh-pages";

/**
 * Runs a pnpm script in the repository, streaming its output.
 * @param args - Arguments
 * @returns Nothing; exits the process when the command fails
 */
function pnpm(...args: string[]): void {
  console.log(`\n$ pnpm ${args.join(" ")}`);
  const result = spawnSync("pnpm", args, {
    cwd: ROOT,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (result.status !== 0) {
    console.error(
      `\n✗ Release stopped: "pnpm ${args.join(" ")}" failed. Nothing was published.`,
    );
    process.exit(result.status ?? 1);
  }
}

/**
 * Runs git and returns its trimmed output.
 * @param args - Git arguments
 * @returns Standard output
 */
function git(...args: string[]): string {
  return execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();
}

/**
 * Force-pushes the build as a single commit, from a throwaway repository.
 * @returns Nothing
 */
function publish(): void {
  const remote = git("remote", "get-url", "origin");
  const gitDir = mkdtempSync(join(tmpdir(), "music-pages-"));

  /**
   * Runs git against the throwaway repository, with the build as work tree.
   * @param args - Git arguments
   * @returns Nothing
   */
  const pages = (...args: string[]): void => {
    git(
      `--git-dir=${gitDir}`,
      `--work-tree=${DIST}`,
      "-c",
      "core.autocrlf=false",
      ...args,
    );
  };
  try {
    pages("init", "--quiet", "--initial-branch", PAGES_BRANCH);
    pages("add", "--all", "--force");
    pages(
      "commit",
      "--quiet",
      "--message",
      `Publish ${new Date().toLocaleDateString("sv-SE")}`,
    );
    pages("push", "--quiet", "--force", remote, PAGES_BRANCH);
  } finally {
    rmSync(gitDir, { recursive: true, force: true });
  }
}

const branch = git("rev-parse", "--abbrev-ref", "HEAD");
if (branch !== "main") {
  console.error(`✗ Deploys start from main (you are on "${branch}").`);
  process.exit(1);
}

/* Pages only ever serves a released main: clean, in sync, and tagged by the Release workflow. */
git("fetch", "--quiet", "--tags", "origin", "main");
if (git("status", "--porcelain", "--untracked-files=no")) {
  console.error("✗ Commit or stash your changes first. Nothing was published.");
  process.exit(1);
}
if (git("rev-parse", "HEAD") !== git("rev-parse", "origin/main")) {
  console.error("✗ main is not in sync with origin/main: pull or push first.");
  process.exit(1);
}
const { version } = JSON.parse(
  readFileSync(join(ROOT, "package.json"), "utf8"),
) as { version: string };
try {
  git("rev-parse", "--quiet", "--verify", `refs/tags/v${version}`);
} catch {
  console.error(
    `✗ v${version} is not released yet: wait for the Release workflow on main.`,
  );
  process.exit(1);
}

pnpm("sync");
pnpm("check");
pnpm("build");
pnpm("security:scan");

/* Publishing without a CNAME would drop the custom domain from Pages. */
if (!existsSync(join(DIST, "CNAME"))) {
  console.error(
    "✗ SITE_DOMAIN is not set: add your domain to .env. Nothing was published.",
  );
  process.exit(1);
}

/* Jekyll would otherwise hide the bundle's files that start with an underscore. */
writeFileSync(join(DIST, ".nojekyll"), "");
publish();
console.log(
  `\n✓ Site pushed to ${PAGES_BRANCH}: GitHub Pages publishes it in a minute or two.`,
);
