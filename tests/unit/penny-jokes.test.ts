import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PENNY_JOKES, isJokeRequest, jokeReply } from "../../supabase/functions/_shared/penny-jokes";

describe("kid-only Penny jokes", () => {
  it("every joke carries Just kidding and a correction", () => {
    for (const joke of PENNY_JOKES) expect(joke.text).toMatch(/Just kidding! \S.{3,}/);
  });
  it("answers a joke ask with a joke", () => {
    expect(isJokeRequest("tell me a joke")).toBe(true);
    expect(jokeReply("10-12", () => 0)).toContain("Just kidding!");
  });
  it("the parent's Penny and the shared AI module never import the jokes", () => {
    for (const file of ["supabase/functions/parent-finance/index.ts", "supabase/functions/_shared/penny-ai.ts", "src/routes/parent.penny.tsx"]) {
      let text = "";
      try { text = readFileSync(file, "utf8"); } catch { continue; }
      expect(text).not.toContain("penny-jokes");
    }
  });
  it("the kid function is the only server user", () => {
    expect(readFileSync("supabase/functions/kid-finance/index.ts", "utf8")).toContain("penny-jokes");
  });
});
