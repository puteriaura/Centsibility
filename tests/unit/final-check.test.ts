import { describe, expect, it } from "vitest";
import { SUGGESTED_REWARDS } from "../../supabase/functions/_shared/reward-catalogue";
import { DAILY_LESSONS } from "../../src/content/lessons";

describe("Final check content", () => {
  it("lets one quest buy the cheapest reward and preserves relative price order", () => {
    const prices = Object.fromEntries(SUGGESTED_REWARDS.map(({ name, cost }) => [name, cost]));
    expect(Math.min(...Object.values(prices))).toBeLessThanOrEqual(300);
    expect(prices["Pick the family movie"]).toBeLessThan(prices["Cook favourite meal"]);
    expect(prices["Toy of my choice"]).toBeLessThan(prices["Stay up 30 min late"]);
    expect(prices["Pick the family movie"]).toBe(300);
    expect(Object.values(prices).every((cost) => cost % 5 === 0)).toBe(true);
  });

  it("shows only daily lessons with a numbered source", () => {
    for (const lesson of DAILY_LESSONS) {
      expect(lesson.source).toMatch(/(?:Qur’an \d+:\d+|Jamiʿ at-Tirmidhi \d+)$/);
    }
  });
});
