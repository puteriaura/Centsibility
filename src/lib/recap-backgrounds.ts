import type { StoryScenario, StorySlide } from "./penny-insights";

export const SCENARIO_BACKGROUNDS: Record<StoryScenario, string> = {
  positive: "/recap/scene-positive.webp",
  supportive: "/recap/scene-supportive.webp",
  "money-in": "/recap/scene-money-in.webp",
  "money-out": "/recap/scene-money-out.webp",
  category: "/recap/scene-category.webp",
  celebration: "/recap/scene-celebration.webp",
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
  const fallbacks = recapBackgrounds(userId, period);
  const fallback = fallbacks[index % fallbacks.length];
  const primary = SCENARIO_BACKGROUNDS[slide.scenario] ?? fallback;
  return { primary, fallback };
}

export function isStoryTap(startedAt: number, releasedAt: number) {
  return releasedAt - startedAt < 250;
}
