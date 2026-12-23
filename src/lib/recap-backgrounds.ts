import type { StoryScenario, StorySlide } from "./penny-insights";

/**
 * Each scenario pairs one legacy wallpaper (story-1..6.webp) with one approved
 * scenario-specific cut-paper diorama (story-7..12.webp).
 */
export const SCENARIO_BACKGROUNDS: Record<StoryScenario, readonly [string, string]> = {
  positive: ["/recap/story-5.webp", "/recap/story-7.webp"],
  "money-in": ["/recap/story-4.webp", "/recap/story-8.webp"],
  "money-out": ["/recap/story-3.webp", "/recap/story-9.webp"],
  category: ["/recap/story-2.webp", "/recap/story-10.webp"],
  celebration: ["/recap/story-6.webp", "/recap/story-11.webp"],
  supportive: ["/recap/story-1.webp", "/recap/story-12.webp"],
};

export function recapBackgrounds(userId: string, period: string): string[] {
  let seed = 2166136261;
  for (const char of `${userId}:${period}`) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0;
  const images = Array.from({ length: 6 }, (_, i) => `/recap/story-${i + 1}.webp`);
  for (let i = images.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [images[i], images[j]] = [images[j], images[i]];
  }
  return images;
}

export function storyBackgroundForSlide(
  slide: Pick<StorySlide, "scenario">,
  index: number,
  userId: string,
  period: string,
): { primary: string; fallback: string } {
  const pair = SCENARIO_BACKGROUNDS[slide.scenario] ?? ["/recap/story-1.webp", "/recap/story-7.webp"];
  let seed = 2166136261;
  for (const char of `${userId}:${period}`) {
    seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0;
  }
  // Alternate deterministically across slide index so consecutive same-scenario slides vary.
  const pick = (seed + index) % 2;
  return {
    primary: pair[pick],
    fallback: pair[0],
  };
}

export function isStoryTap(startedAt: number, releasedAt: number) {
  return releasedAt - startedAt < 250;
}
