import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  MAX_CUSTOM_REWARD_COST,
  MAX_CUSTOM_REWARD_NAME_LENGTH,
  resolveRewardRequest,
} from "./reward-catalogue.ts";

Deno.test("resolveRewardRequest: uses canonical server price for suggested rewards", () => {
  const res = resolveRewardRequest({ name: "  pick the family movie  ", cost: 1 });
  assertEquals(res, {
    ok: true,
    name: "Pick the family movie",
    cost: 300,
    isCustom: false,
  });
});

Deno.test("resolveRewardRequest: accepts valid custom reward requests", () => {
  const res = resolveRewardRequest({ name: "  Visit   science museum ", cost: 450 });
  assertEquals(res, {
    ok: true,
    name: "Visit science museum",
    cost: 450,
    isCustom: true,
  });
});

Deno.test("resolveRewardRequest: rejects empty, non-string, and overlong names", () => {
  assertEquals(resolveRewardRequest({ name: undefined, cost: 100 }).ok, false);
  assertEquals(resolveRewardRequest({ name: "   ", cost: 100 }).ok, false);
  assertEquals(
    resolveRewardRequest({
      name: "a".repeat(MAX_CUSTOM_REWARD_NAME_LENGTH + 1),
      cost: 100,
    }).ok,
    false,
  );
  assertEquals(
    resolveRewardRequest({
      name: "a".repeat(MAX_CUSTOM_REWARD_NAME_LENGTH),
      cost: 100,
    }).ok,
    true,
  );
});

Deno.test("resolveRewardRequest: rejects invalid custom reward costs", () => {
  for (const badCost of [0, -10, 12.5, Number.NaN, Number.POSITIVE_INFINITY, "200", null, MAX_CUSTOM_REWARD_COST + 1]) {
    const res = resolveRewardRequest({ name: "Custom trip", cost: badCost });
    assertEquals(res.ok, false);
  }
});
