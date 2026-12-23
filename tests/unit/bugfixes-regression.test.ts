import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { validateAvatarFile, dataUrlToFile } from "@/components/ImageUploadCrop";
import { getMockEdgeResponse } from "@/lib/edge";
import { validAvatar } from "../../supabase/functions/_shared/final-check-input";

describe("avatar upload validation and CSP-safe decoding", () => {
  it("accepts JPG/PNG/WebP and rejects invalid or oversized files", () => {
    expect(validateAvatarFile({ type: "image/jpeg", size: 500_000, name: "pic.jpg" })).toBeNull();
    expect(validateAvatarFile({ type: "image/png", size: 500_000, name: "pic.png" })).toBeNull();
    expect(validateAvatarFile({ type: "image/webp", size: 500_000, name: "pic.webp" })).toBeNull();
    expect(validateAvatarFile({ type: "image/svg+xml", size: 1000, name: "bad.svg" })).toMatch(/JPG, PNG, or WebP/i);
    expect(validateAvatarFile({ type: "application/pdf", size: 1000, name: "doc.pdf" })).toMatch(/JPG, PNG, or WebP/i);
    expect(validateAvatarFile({ type: "image/png", size: 0, name: "empty.png" })).toMatch(/empty/i);
    expect(validateAvatarFile({ type: "image/png", size: 16 * 1024 * 1024, name: "big.png" })).toMatch(/15 MB/i);
  });

  it("converts valid data URLs to File without fetch() and rejects invalid or oversized data", () => {
    const file = dataUrlToFile("data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=", "avatar");
    expect(file.type).toBe("image/webp");
    expect(file.name).toBe("avatar.webp");
    expect(file.size).toBeGreaterThan(0);

    expect(() => dataUrlToFile("data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=", "bad")).toThrow(/JPG, PNG, or WebP/i);
    expect(() => dataUrlToFile("data:image/png;base64," + "A".repeat(3_000_000), "big")).toThrow(/2 MB/i);
  });

  it("validates Supabase Storage avatar URLs and blocks traversal/foreign origins", () => {
    const origin = "https://uoghvqciodboxhfopuip.supabase.co";
    expect(validAvatar("phosphor:User", origin)).toBe(true);
    expect(validAvatar(`${origin}/storage/v1/object/public/avatars/u1/parent-1.webp`, origin)).toBe(true);
    expect(validAvatar("https://evil.example/storage/v1/object/public/avatars/u1/parent-1.webp", origin)).toBe(false);
    expect(validAvatar(`${origin}/storage/v1/object/public/avatars/../secret.webp`, origin)).toBe(false);
    expect(validAvatar("javascript:alert(1)", origin)).toBe(false);
  });
});

describe("rewards claim guards", () => {
  it("prevents duplicate requests, enforces available points, and deducts once on resolve", () => {
    const before = getMockEdgeResponse<{ kid: { coins: number }; rewards: Array<{ id: string; name: string; status: string; cost: number }> }>(
      "kid-finance",
      { action: "get-state" },
    );
    const startCoins = before.kid.coins;

    const req = getMockEdgeResponse<{ ok: boolean }>("kid-finance", {
      action: "request-reward",
      name: "Pick the family movie",
      cost: 300,
    });
    expect(req.ok).toBe(true);

    // Duplicate pending request fails
    expect(() =>
      getMockEdgeResponse("kid-finance", {
        action: "request-reward",
        name: "Pick the family movie",
        cost: 300,
      }),
    ).toThrow(/already requested/i);

    // Exceeding available points (startCoins - pending) fails
    expect(() =>
      getMockEdgeResponse("kid-finance", {
        action: "request-reward",
        name: "Day at the park",
        cost: 345,
      }),
    ).toThrow(/Not enough available points/i);

    const mid = getMockEdgeResponse<{ kid: { coins: number }; rewards: Array<{ id: string; name: string; status: string; cost: number }> }>(
      "kid-finance",
      { action: "get-state" },
    );
    const pendingReward = mid.rewards.find((r) => r.name === "Pick the family movie" && r.status === "requested");
    expect(pendingReward).toBeTruthy();

    // Parent approves once -> coins deducted exactly once
    getMockEdgeResponse("parent-finance", {
      action: "resolve-reward",
      rewardId: pendingReward!.id,
      decision: "approve",
    });
    const after = getMockEdgeResponse<{ kid: { coins: number } }>("kid-finance", { action: "get-state" });
    expect(after.kid.coins).toBe(startCoins - 300);

    // Second resolve fails
    expect(() =>
      getMockEdgeResponse("parent-finance", {
        action: "resolve-reward",
        rewardId: pendingReward!.id,
        decision: "approve",
      }),
    ).toThrow(/Already resolved/i);
  });

  it("supports custom reward requests with validation, duplicate guard, and single deduction", () => {
    const before = getMockEdgeResponse<{ kid: { coins: number } }>(
      "kid-finance",
      { action: "get-state" },
    );
    const startCoins = before.kid.coins;

    // Invalid custom inputs rejected
    expect(() =>
      getMockEdgeResponse("kid-finance", { action: "request-reward", name: "   ", cost: 50 }),
    ).toThrow(/reward name/i);
    expect(() =>
      getMockEdgeResponse("kid-finance", { action: "request-reward", name: "Museum trip", cost: 0 }),
    ).toThrow(/whole number/i);
    expect(() =>
      getMockEdgeResponse("kid-finance", { action: "request-reward", name: "Museum trip", cost: 12.5 }),
    ).toThrow(/whole number/i);

    const customName = "Visit science museum";
    const req = getMockEdgeResponse<{ ok: boolean }>("kid-finance", {
      action: "request-reward",
      name: `  ${customName}  `,
      cost: 50,
    });
    expect(req.ok).toBe(true);

    // Duplicate pending rejected case-insensitively
    expect(() =>
      getMockEdgeResponse("kid-finance", {
        action: "request-reward",
        name: customName.toLowerCase(),
        cost: 50,
      }),
    ).toThrow(/already requested/i);

    const mid = getMockEdgeResponse<{ rewards: Array<{ id: string; name: string; status: string; cost: number }> }>(
      "kid-finance",
      { action: "get-state" },
    );
    const pendingCustom = mid.rewards.find((r) => r.name === customName && r.status === "requested");
    expect(pendingCustom).toBeTruthy();
    expect(pendingCustom!.cost).toBe(50);

    // Approve deducts exactly once
    getMockEdgeResponse("parent-finance", {
      action: "resolve-reward",
      rewardId: pendingCustom!.id,
      decision: "approve",
    });
    const after = getMockEdgeResponse<{ kid: { coins: number } }>("kid-finance", { action: "get-state" });
    expect(after.kid.coins).toBe(startCoins - 50);

    // Double resolve rejected
    expect(() =>
      getMockEdgeResponse("parent-finance", {
        action: "resolve-reward",
        rewardId: pendingCustom!.id,
        decision: "approve",
      }),
    ).toThrow(/Already resolved/i);
  });
});

describe("removed UI controls stay removed", () => {
  it("removes Chores section and Approve shortcut from parent dashboard", () => {
    const parentHome = fs.readFileSync(path.resolve("src/routes/parent.index.tsx"), "utf8");
    expect(parentHome).not.toContain('aria-label="Chores"');
    expect(parentHome).not.toContain("edgeParentListChores");
    expect(parentHome).not.toContain('label: "Approve"');
  });

  it("removes Chores UI and counts from parent approvals and notification copy", () => {
    const approvals = fs.readFileSync(path.resolve("src/routes/parent.approvals.tsx"), "utf8");
    expect(approvals).not.toContain("edgeParentListChores");
    expect(approvals).not.toContain("edgeParentResolveChore");
    expect(approvals).not.toContain("ChoreItem");
    expect(approvals).not.toContain("choreStatusLabel");
    expect(approvals).not.toContain("doneChores");
    expect(approvals).not.toContain("decideChore");
    expect(approvals).not.toContain(">Chore<");
    expect(approvals).toContain("const totalPending = approvals.length + rewards.length;");
    expect(approvals).toContain("const requestsCount = approvals.length;");
    expect(approvals).toContain("hasLoaded && !error && approvals.length === 0 ?");
    expect(approvals).toContain("edgeParentApproveRequest");
    expect(approvals).toContain("edgeParentResolveReward");
    expect(approvals).toContain("Qard Loan");
    expect(approvals).toContain("Transfer Request");
    expect(approvals).toContain("Reward Store");

    const settings = fs.readFileSync(path.resolve("src/routes/parent.settings.tsx"), "utf8");
    expect(settings).toContain(
      "Receive alerts when a child sends a money, loan, or reward request.",
    );
    expect(settings).not.toContain("or chore request");
    expect(settings).toContain("all children, balances, goals, chores, loans, and uploaded photos");
  });

  it("removes Monthly statements under Help & information and keeps Ask Penny", () => {
    const settings = fs.readFileSync(path.resolve("src/routes/parent.settings.tsx"), "utf8");
    const helpSection = settings.slice(settings.indexOf("Help & information"));
    expect(helpSection).toContain("Ask Penny");
    expect(helpSection).not.toContain("Monthly statements");
    expect(helpSection).not.toContain("/parent/reports");
  });

  it("keeps Appearance, Card colour, Reduce animations, and EN/BM Language toggle without Seasonal theme", () => {
    const appearance = fs.readFileSync(path.resolve("src/components/AppearanceSettings.tsx"), "utf8");
    expect(appearance).toContain("useLang");
    expect(appearance).toContain("Bahasa Melayu");
    expect(appearance).toContain("appearance-live-preview");
    expect(appearance).toContain("toggle-switch");
    expect(appearance).toContain("copy.appearance");
    expect(appearance).toContain("copy.cardColour");
    expect(appearance).toContain("copy.reduceAnimations");
    expect(appearance).not.toContain("seasonalTheme");
    expect(appearance).not.toContain("season-preview");
  });
});
