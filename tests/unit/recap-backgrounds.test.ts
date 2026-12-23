import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  recapBackgrounds,
  SCENARIO_BACKGROUNDS,
  storyBackgroundForSlide,
  isStoryTap,
} from "../../src/lib/recap-backgrounds";

describe("recap selection and press semantics", () => {
  it("preserves each recap's six unique legacy story backgrounds while changing periods", () => {
    const first = recapBackgrounds("kid", "1-7 Oct");
    expect(first).toEqual(recapBackgrounds("kid", "1-7 Oct"));
    expect(new Set(first).size).toBe(6);
    for (const bg of first) {
      expect(bg).toMatch(/^\/recap\/story-[1-6]\.webp$/);
    }
    expect(first).not.toEqual(recapBackgrounds("kid", "8-14 Oct"));
    expect(first).not.toEqual(recapBackgrounds("another", "1-7 Oct"));
  });

  it("pairs legacy and approved cut-paper wallpapers per scenario and alternates consecutive slides", () => {
    const a = storyBackgroundForSlide({ scenario: "positive" }, 0, "kid", "1-7 Oct");
    const b = storyBackgroundForSlide({ scenario: "positive" }, 1, "kid", "1-7 Oct");
    expect(SCENARIO_BACKGROUNDS.positive).toContain(a.primary);
    expect(SCENARIO_BACKGROUNDS.positive).toContain(b.primary);
    expect(a.primary).not.toBe(b.primary);
    expect(a.fallback).toMatch(/^\/recap\/story-[1-6]\.webp$/);
    expect(b.fallback).toMatch(/^\/recap\/story-[1-6]\.webp$/);

    const low = storyBackgroundForSlide({ scenario: "supportive" }, 2, "kid", "1-7 Oct");
    expect(SCENARIO_BACKGROUNDS.supportive).toContain(low.primary);
    expect(low.fallback).toBe("/recap/story-1.webp");
  });

  it("does not navigate when a hold is released", () => {
    expect(isStoryTap(100, 200)).toBe(true);
    expect(isStoryTap(100, 350)).toBe(false);
    expect(isStoryTap(100, 5100)).toBe(false);
  });

  it("defines story scrim tokens, keeps story-1..12.webp, and removes scene-*.webp", () => {
    const css = fs.readFileSync(path.resolve("src/styles.css"), "utf8");
    for (const token of ["--media-scrim:", "--on-media:"]) {
      expect(css).toContain(token);
    }
    for (let i = 1; i <= 12; i++) {
      const file = path.resolve(`public/recap/story-${i}.webp`);
      expect(fs.existsSync(file)).toBe(true);
      expect(fs.statSync(file).size).toBeGreaterThan(0);
    }
    const recapDir = fs.readdirSync(path.resolve("public/recap"));
    expect(recapDir.filter((name) => name.startsWith("scene-"))).toEqual([]);
  });
});
