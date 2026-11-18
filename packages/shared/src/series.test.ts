import { describe, expect, it } from "vitest";

import {
  extractIssueNumber,
  findMissingIssues,
  matchesSeriesPrefix,
  normalizeName,
} from "./series.ts";

const PREFIX = "Wəəkly";

describe("matchesSeriesPrefix", () => {
  it("matches the prefix with the two U+0259 schwas", () => {
    expect(matchesSeriesPrefix("Wəəkly 12", PREFIX)).toBe(true);
  });

  it("is case-insensitive, including the capital schwa U+018F", () => {
    expect(matchesSeriesPrefix("WƏƏKLY #3", PREFIX)).toBe(true);
    expect(matchesSeriesPrefix("wəəkly 3", PREFIX)).toBe(true);
  });

  it("does not match lookalikes written with a plain e", () => {
    expect(matchesSeriesPrefix("Weekly 12", PREFIX)).toBe(false);
    expect(matchesSeriesPrefix("Wəekly 12", PREFIX)).toBe(false);
  });

  it("normalizes to NFC before comparing", () => {
    const decomposedPrefix = "Wéekly";
    expect(normalizeName(decomposedPrefix)).toBe("wéekly");
    expect(matchesSeriesPrefix("Wéekly 1", decomposedPrefix)).toBe(true);
  });

  it("ignores surrounding whitespace and rejects an empty prefix", () => {
    expect(matchesSeriesPrefix("  Wəəkly 4 ", PREFIX)).toBe(true);
    expect(matchesSeriesPrefix("anything", "")).toBe(false);
  });

  it("only matches at the start of the name", () => {
    expect(matchesSeriesPrefix("Best of Wəəkly", PREFIX)).toBe(false);
  });
});

describe("extractIssueNumber", () => {
  it.each([
    ["Wəəkly 12", 12],
    ["Wəəkly #12", 12],
    ["Wəəkly #012", 12],
    ["Wəəkly Nº 7", 7],
    ["Wəəkly n. 7", 7],
    ["Wəəkly - 30: estate", 30],
    ["WƏƏKLY 5 — summer edition", 5],
    ["Wəəkly12", 12],
  ])("reads %s as %i", (name, expected) => {
    expect(extractIssueNumber(name, PREFIX)).toBe(expected);
  });

  it("returns null when the name has no number", () => {
    expect(extractIssueNumber("Wəəkly — Rarities", PREFIX)).toBeNull();
    expect(extractIssueNumber("Wəəkly", PREFIX)).toBeNull();
  });

  it("returns null outside the series", () => {
    expect(extractIssueNumber("Mixtape 12", PREFIX)).toBeNull();
  });
});

describe("findMissingIssues", () => {
  it("lists the gaps between 1 and the highest issue", () => {
    expect(findMissingIssues([1, 2, 4, 7])).toEqual([3, 5, 6]);
  });

  it("returns nothing for an empty or complete sequence", () => {
    expect(findMissingIssues([])).toEqual([]);
    expect(findMissingIssues([3, 1, 2])).toEqual([]);
  });
});
