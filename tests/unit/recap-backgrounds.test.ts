import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { recapBackgrounds, isStoryTap } from "../../src/lib/recap-backgrounds";
describe("recap selection and press semantics", () => {
  it("preserves each recap's six unique backgrounds while changing periods", () => {
    const first = recapBackgrounds("kid", "1-7 Oct");
    expect(first).toEqual(recapBackgrounds("kid", "1-7 Oct"));
    expect(new Set(first).size).toBe(6);
    expect(first).not.toEqual(recapBackgrounds("kid", "8-14 Oct"));
    expect(first).not.toEqual(recapBackgrounds("another", "1-7 Oct"));
  });
  it("does not navigate when a hold is released", () => {
    expect(isStoryTap(100, 200)).toBe(true);
    expect(isStoryTap(100, 350)).toBe(false);
    expect(isStoryTap(100, 5100)).toBe(false);
  });
  it("defines story and seasonal CSS tokens and ships all 6 recap images", () => {
    const css = fs.readFileSync(path.resolve("src/styles.css"), "utf8");
    for (const token of [
      "--media-scrim:",
      "--on-media:",
      "--season-night:",
      "--season-night-2:",
      "--season-lamp:",
      "--season-lamp-off:",
      "--season-text:",
      "--season-green:",
      "--season-green-2:",
    ]) {
      expect(css).toContain(token);
    }
    for (let i = 1; i <= 6; i++) {
      const file = path.resolve(`public/recap/story-${i}.webp`);
      expect(fs.existsSync(file)).toBe(true);
      expect(fs.statSync(file).size).toBeGreaterThan(0);
    }
  });
});
