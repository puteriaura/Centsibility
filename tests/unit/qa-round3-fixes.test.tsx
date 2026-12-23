import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { maskAmounts } from "@/features/privacy/Money";
import { buildSpendingSummary } from "@/lib/penny-insights";
import { LandingShowcase } from "@/features/landing/components/LandingShowcase";
import { RewardsPanel } from "@/features/kid/RewardsPanel";
import type { KidState } from "@/hooks/use-kid-data";

describe("QA Round 3 pre-ship regression fixes", () => {
  it("masks raw RM amounts in locked Parent Insights spending recap highlight", () => {
    const summary = buildSpendingSummary(
      [
        {
          id: "t1",
          type: "WITHDRAWAL",
          label: "Canteen lunch",
          amount: 10,
          created_at: new Date().toISOString(),
        },
      ],
      90,
    );
    expect(summary.highlight).toMatch(/RM\s?\d/);
    const masked = maskAmounts(summary.highlight, true);
    expect(masked).not.toMatch(/RM\s?\d/);
    expect(masked).toContain("RM*****");
  });

  it("masks raw RM amounts across all Parent Approvals request descriptions when locked", () => {
    const samples = [
      "“Lunch treat” · Aiman wants to transfer RM5.00 to Aisyah",
      "Aiman wants to transfer RM12.50 to Aisyah",
      "Need RM25 for school books",
      "Wash car for RM15.00 bonus",
      "Gift card RM50",
    ];
    for (const s of samples) {
      const masked = maskAmounts(s, true);
      expect(masked).not.toMatch(/RM\s?\d/);
      expect(masked).toContain("RM*****");
    }

    const approvalsSrc = fs.readFileSync(
      path.resolve("src/routes/parent.approvals.tsx"),
      "utf8",
    );
    expect(approvalsSrc).toMatch(/maskAmounts\(\s*isTransfer/);
    expect(approvalsSrc).toContain("maskAmounts(c.title, isMasked)");
    expect(approvalsSrc).toContain("maskAmounts(r.name, isMasked)");
    expect(approvalsSrc).toContain("maskAmounts(sanitizeDisplayText(n.message), isMasked)");
    expect(approvalsSrc).not.toContain("formatRM(");
  });

  it("gives LandingShowcase panels role=tabpanel, aria-labelledby, and roving focus handler", () => {
    const html = renderToString(<LandingShowcase />);
    expect(html).toContain('id="showcase-tab-home"');
    expect(html).toContain('aria-controls="showcase-panel-home"');
    expect(html).toContain('id="showcase-panel-home"');
    expect(html).toContain('role="tabpanel"');
    expect(html).toContain('aria-labelledby="showcase-tab-home"');
    expect(html).toContain('aria-labelledby="showcase-tab-insights"');
    expect(html).toContain('aria-labelledby="showcase-tab-practice"');

    const src = fs.readFileSync(
      path.resolve("src/features/landing/components/LandingShowcase.tsx"),
      "utf8",
    );
    expect(src).toContain("tabRefs.current[nextIdx]?.focus()");
    expect(src).toContain('e.key === "ArrowRight"');
    expect(src).toContain('e.key === "ArrowLeft"');
  });

  it("shows an unlock hint and keeps custom reward submit clickable when rewards are locked", () => {
    const lockedKidState = {
      kid: { id: "k1", name: "Aiman", coins: 500, balance: 20, quiz_total_correct: 0 },
      questsCompleted: 0,
      rewards: [],
      goals: [],
      txs: [],
      loans: [],
      approvals: [],
      notifications: [],
      unreadNotifications: 0,
      ageGroup: "10-12",
      chores: [],
    } as unknown as KidState;

    const html = renderToString(
      <RewardsPanel kidState={lockedKidState} completedQuestsCount={0} unlockLoading={false} />,
    );
    expect(html).toContain("Complete 1 Quest to Unlock Rewards");
    expect(html).toContain("Complete 1 quest to unlock custom rewards.");
    expect(html).toContain("Locked: complete a quest first");
    expect(html).toMatch(/<button[^>]*type="submit"[^>]*>Request Custom Reward<\/button>/);
    expect(html).not.toMatch(/<button[^>]*type="submit"[^>]*disabled=""[^>]*>Request Custom Reward<\/button>/);
  });

  it("defers lock UI while quest board unlock status is loading and unlocks once completed count arrives", () => {
    const baseKidState = {
      kid: { id: "k1", name: "Aiman", coins: 500, balance: 20, quiz_total_correct: 0 },
      questsCompleted: 0,
      rewards: [],
      goals: [],
      txs: [],
      loans: [],
      approvals: [],
      notifications: [],
      unreadNotifications: 0,
      ageGroup: "10-12",
      chores: [],
    } as unknown as KidState;

    const checkingHtml = renderToString(
      <RewardsPanel kidState={baseKidState} completedQuestsCount={0} unlockLoading={true} />,
    );
    expect(checkingHtml).toContain("Checking...");
    expect(checkingHtml).toMatch(/<button[^>]*disabled=""[^>]*type="submit"[^>]*>Checking\.\.\.<\/button>|<button[^>]*type="submit"[^>]*disabled=""[^>]*>Checking\.\.\.<\/button>/);
    expect(checkingHtml).not.toContain("Complete 1 Quest to Unlock Rewards");
    expect(checkingHtml).not.toContain("Complete 1 quest to unlock custom rewards.");
    expect(checkingHtml).not.toContain("Locked: complete a quest first");

    const unlockedHtml = renderToString(
      <RewardsPanel kidState={baseKidState} completedQuestsCount={1} unlockLoading={false} />,
    );
    expect(unlockedHtml).not.toContain("Complete 1 Quest to Unlock Rewards");
    expect(unlockedHtml).not.toContain("Complete 1 quest to unlock custom rewards.");
    expect(unlockedHtml).not.toContain("Locked: complete a quest first");
    expect(unlockedHtml).not.toContain("Checking...");
    expect(unlockedHtml).toContain("Request Custom Reward");
  });

  it("removes all Ramadan/Raya seasonal theme UI, tokens, and ramadan.ts module", () => {
    expect(fs.existsSync(path.resolve("src/content/ramadan.ts"))).toBe(false);
    const sadaqahSrc = fs.readFileSync(path.resolve("src/routes/kid.sadaqah.tsx"), "utf8");
    const appearanceSrc = fs.readFileSync(path.resolve("src/components/AppearanceSettings.tsx"), "utf8");
    const stylesSrc = fs.readFileSync(path.resolve("src/styles.css"), "utf8");
    expect(sadaqahSrc).not.toMatch(/ramadan|raya|getMalaysiaSeason/i);
    expect(appearanceSrc).not.toMatch(/ramadan|raya|season/i);
    expect(stylesSrc).not.toMatch(/--season-/);
  });
});
