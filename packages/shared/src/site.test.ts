import { describe, expect, it } from "vitest";

import { siteFromEnv } from "../../../site.config.ts";

describe("siteFromEnv", () => {
  it("is neutral without variables", () => {
    expect(siteFromEnv({})).toEqual({
      series: "Mixtape",
      domain: "",
      description: "A playlist series, with stats and a release timeline.",
      owner: null,
      repository: null,
    });
  });

  it("treats empty variables as missing", () => {
    expect(siteFromEnv({ SITE_SERIES: "", SITE_REPOSITORY: "" })).toEqual(
      siteFromEnv({}),
    );
  });

  it("reads every variable", () => {
    expect(
      siteFromEnv({
        SITE_SERIES: "Series",
        SITE_DOMAIN: "music.example.com",
        SITE_DESCRIPTION: "About",
        SITE_OWNER_NAME: "Ada",
        SITE_OWNER_URL: "https://example.com",
        SITE_REPOSITORY: "https://example.com/repo",
      }),
    ).toEqual({
      series: "Series",
      domain: "music.example.com",
      description: "About",
      owner: { name: "Ada", url: "https://example.com" },
      repository: "https://example.com/repo",
    });
  });

  it("needs both owner values for the footer link", () => {
    expect(siteFromEnv({ SITE_OWNER_NAME: "Ada" }).owner).toBeNull();
    expect(siteFromEnv({ SITE_OWNER_URL: "https://x.y" }).owner).toBeNull();
  });
});
