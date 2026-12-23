import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { recapBackgrounds, SCENARIO_BACKGROUNDS, storyBackgroundForSlide, isStoryTap } from "../../src/lib/recap-backgrounds";
import { buildStorySlides } from "../../src/lib/penny-insights";
describe("recap selection and press semantics", () => {
  it("preserves each recap's six unique backgrounds while changing periods", () => {
    const first = recapBackgrounds("kid", "1-7 Oct");
    expect(first).toEqual(recapBackgrounds("kid", "1-7 Oct"));
    expect(new Set(first).size).toBe(6);
    expect(first).not.toEqual(recapBackgrounds("kid", "8-14 Oct"));
    expect(first).not.toEqual(recapBackgrounds("another", "1-7 Oct"));
  });
  it("picks scenario-matched wallpapers for positive, overspending, and reward slides", () => {
    const now = new Date();
    const goodSlides = buildStorySlides(
      {
        moneyIn: 100,
        moneyOut: 40,
        txCount: 4,
        avgTx: 10,
        dailyAvg: 5.7,
        topCategories: [{ key: "food", label: "Food", amount: 40, count: 4, pct: 100 }],
        highlight: "Steady saving week.",
        rangeLabel: "1-7 Oct",
        rangeStart: now,
        rangeEnd: now,
      },
      150,
    );
    expect(goodSlides[0].scenario).toBe("positive");
    expect(goodSlides[4].scenario).toBe("celebration");
    expect(goodSlides[5].scenario).toBe("positive");
    expect(storyBackgroundForSlide(goodSlides[4], 4, "kid", "1-7 Oct").primary).toBe(SCENARIO_BACKGROUNDS.celebration);

    const lowSlides = buildStorySlides(
      {
        moneyIn: 20,
        moneyOut: 80,
        txCount: 5,
        avgTx: 16,
        dailyAvg: 11.4,
        topCategories: [],
        highlight: "Higher spending this week.",
        rangeLabel: "1-7 Oct",
        rangeStart: now,
        rangeEnd: now,
      },
      0,
    );
    expect(lowSlides[0].scenario).toBe("supportive");
    expect(lowSlides[2].scenario).toBe("supportive");
    expect(lowSlides[4].scenario).toBe("supportive");
    expect(lowSlides[5].scenario).toBe("supportive");
    expect(storyBackgroundForSlide(lowSlides[0], 0, "kid", "1-7 Oct").primary).toBe(SCENARIO_BACKGROUNDS.supportive);
  });
  it("does not navigate when a hold is released", () => {
    expect(isStoryTap(100, 200)).toBe(true);
    expect(isStoryTap(100, 350)).toBe(false);
    expect(isStoryTap(100, 5100)).toBe(false);
  });
  it("defines story and seasonal CSS tokens and ships all legacy and scenario recap images", () => {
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
    for (const rel of Object.values(SCENARIO_BACKGROUNDS)) {
      const file = path.resolve(`public${rel}`);
      expect(fs.existsSync(file)).toBe(true);
      expect(fs.statSync(file).size).toBeGreaterThan(0);
    }
  });
});
