// Quests pay 300 to 500 points, so the cheapest reward costs the smallest quest payout:
// one quest always unlocks something. Suggested prices come from this catalogue, never the browser.
export const SUGGESTED_REWARDS = [
  { name: "Pick the family movie", cost: 300, icon: "movie" },
  { name: "Special treat or snack", cost: 430, icon: "treat" },
  { name: "Stay up 30 min late", cost: 855, icon: "moon" },
  { name: "Toy of my choice", cost: 645, icon: "game" },
  { name: "Day at the park", cost: 345, icon: "park" },
  { name: "New book of my choice", cost: 430, icon: "book" },
  { name: "Cook favourite meal", cost: 320, icon: "meal" },
  { name: "Fun outing with parent", cost: 430, icon: "outing" },
];

export const MAX_CUSTOM_REWARD_NAME_LENGTH = 100;
export const MAX_CUSTOM_REWARD_COST = 99999;

export type ResolvedRewardRequest =
  | { ok: true; name: string; cost: number; isCustom: boolean }
  | { ok: false; error: string; status: number };

export function resolveRewardRequest(params: {
  name?: unknown;
  cost?: unknown;
}): ResolvedRewardRequest {
  if (typeof params.name !== "string") {
    return { ok: false, error: "Enter a reward name", status: 400 };
  }
  const trimmed = params.name.trim().replace(/\s+/g, " ");
  if (!trimmed) {
    return { ok: false, error: "Enter a reward name", status: 400 };
  }
  if (trimmed.length > MAX_CUSTOM_REWARD_NAME_LENGTH) {
    return {
      ok: false,
      error: `Reward name must be ${MAX_CUSTOM_REWARD_NAME_LENGTH} characters or fewer`,
      status: 400,
    };
  }

  const match = SUGGESTED_REWARDS.find(
    (item) => item.name.toLowerCase() === trimmed.toLowerCase(),
  );
  if (match) {
    return { ok: true, name: match.name, cost: match.cost, isCustom: false };
  }

  const rawCost = params.cost;
  if (
    typeof rawCost !== "number" ||
    !Number.isFinite(rawCost) ||
    !Number.isInteger(rawCost) ||
    rawCost < 1 ||
    rawCost > MAX_CUSTOM_REWARD_COST
  ) {
    return {
      ok: false,
      error: `Enter a whole number of points between 1 and ${MAX_CUSTOM_REWARD_COST.toLocaleString("en-MY")}`,
      status: 400,
    };
  }

  return { ok: true, name: trimmed, cost: rawCost, isCustom: true };
}
