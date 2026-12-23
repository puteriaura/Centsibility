import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { getAuthCopy } from "@/lib/i18n";

const mockInvoke = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    functions: {
      invoke: (...args: unknown[]) => mockInvoke(...args),
    },
  },
}));

import { edgeKidSetInitialPin } from "@/lib/edge";

describe("kid PIN reset flow regressions", () => {
  beforeEach(() => {
    mockInvoke.mockReset();
  });

  it("forwards username when setting initial PIN after reset", async () => {
    mockInvoke.mockResolvedValue({
      data: { ok: true, kidId: "kid-1", name: "SpaceKid", username: "spacekid.26", code: "sess-1" },
      error: null,
    });

    const res = await edgeKidSetInitialPin({
      loginCode: "ABC234",
      pin: "654321",
      username: "spacekid.26",
    });

    expect(res.username).toBe("spacekid.26");
    expect(mockInvoke).toHaveBeenCalledWith(
      "kid-finance",
      expect.objectContaining({
        body: expect.objectContaining({
          action: "set-initial-pin",
          loginCode: "ABC234",
          pin: "654321",
          username: "spacekid.26",
        }),
      }),
    );
  });

  it("kid-login collects missing username, shows existing username, strips @, and guards double submit", () => {
    const src = fs.readFileSync(path.resolve("src/routes/kid-login.tsx"), "utf8");
    expect(src).toContain("busyRef");
    expect(src).toContain('replace(/^@+/, "")');
    expect(src).toContain('id="kid-new-username"');
    expect(src).toContain("copy.chooseUsernameLabel");
    expect(src).toContain("copy.yourUsernameLabel");
    expect(src).toContain("username: needsUsername ? cleanNewUsername : undefined");
  });

  it("CrewMemberCard clears stale resetCode once has_pin is true and displays username in setup modal", () => {
    const src = fs.readFileSync(
      path.resolve("src/features/parent/components/CrewMemberCard.tsx"),
      "utf8",
    );
    expect(src).toContain("if (kid.has_pin) setResetCode(null);");
    expect(src).toContain("No username yet. Your child will pick one when they set their PIN.");
    expect(src).toContain("Username:");
  });

  it("provides EN and BM auth copy for username setup without em/en dashes", () => {
    for (const lang of ["en", "ms"] as const) {
      const copy = getAuthCopy(lang);
      expect(copy.chooseUsernameLabel.length).toBeGreaterThan(0);
      expect(copy.yourUsernameLabel.length).toBeGreaterThan(0);
      expect(copy.usernameHint.length).toBeGreaterThan(0);
      expect(copy.yourUsernameHint.length).toBeGreaterThan(0);
      expect(Object.values(copy).join(" ")).not.toMatch(/[—–]/);
    }
  });
});
