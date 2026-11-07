import fs from "node:fs/promises";
import { chromium, expect } from "@playwright/test";
// Vite must use VITE_SUPABASE_URL=http://127.0.0.1:9 and VITE_SUPABASE_ANON_KEY=offline.
const origin = "http://127.0.0.1:5179";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-features=LocalNetworkAccessChecks", "--no-proxy-server"],
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  hasTouch: true,
});
await context.route(
  (url) => url.origin !== origin && !["data:", "blob:"].includes(url.protocol),
  (r) => r.abort(),
);
await context.addInitScript(() => {
  sessionStorage.setItem("centsibility:admin-bypass-parent", "true");
  sessionStorage.setItem("centsibility:admin-bypass-kid", "true");
  sessionStorage.setItem(
    "parentSessionValidUntil",
    String(Date.now() + 1800000),
  );
  sessionStorage.setItem("centsibility.just_unlocked", "1");
  localStorage.setItem("centsibility.demo.market_enabled", "true");
  localStorage.setItem(
    "centsibility.kid",
    JSON.stringify({
      kidId: "synthetic",
      name: "Demo saver",
      code: crypto.randomUUID(),
      expiresAt: Date.now() + 86400000,
    }),
  );
});

const p = await context.newPage();
p.setDefaultTimeout(20000);
const checks = [];
await fs.mkdir("analysis/private/stop-r", { recursive: true });
try {
  await p.goto(origin + "/kid/invest", {
    waitUntil: "domcontentloaded",
    timeout: 120000,
  });
  await p.locator(".deposit-hero").waitFor();
  await p
    .getByRole("button", { name: "Start an investment", exact: true })
    .click();
  await p.getByRole("button", { name: /^Market Tracker/ }).click();
  const understand = p.getByRole("button", {
    name: "I understand",
    exact: true,
  });
  if (await understand.count()) await understand.click();
  await p.getByPlaceholder("Search symbols or names...").fill("HLAL");
  await p
    .locator('[data-market-symbol="HLAL"]')
    .getByRole("button", { name: /Screening information/ })
    .click();
  await p.getByText("Last checked", { exact: true }).waitFor();
  await expect(p.locator(".app-dialog--sheet")).toHaveCount(0);
  await p.setViewportSize({ width: 390, height: 1000 });
  await expect(p.locator(".app-dialog--sheet")).toHaveCount(1);
  await p.keyboard.press("Escape");
  await expect(p.locator(".app-dialog--sheet")).toHaveCount(0);
  await p.keyboard.press("Escape");
  await expect(p.locator(".app-dialog")).toHaveCount(0);
  checks.push(
    "Shared sheet converts to centered dialog on resize; Escape dismisses nested layers",
  );
  await p.setViewportSize({ width: 1440, height: 1000 });
  await p.getByRole("button", { name: "Account menu", exact: true }).click();
  await p.getByRole("menuitem", { name: "My profile", exact: true }).click();
  await expect(p.locator(".app-dialog")).toBeVisible();
  await expect(p).toHaveURL(/\/kid(?:\?.*)?$/);
  await p.keyboard.press("Escape");
  await expect(p.locator(".app-dialog")).toHaveCount(0);
  checks.push("Profile works from a different route");
  await p.goto(origin + "/kid/insights", { waitUntil: "domcontentloaded" });
  await p.locator(".insights-week").waitFor();
  const day = p
    .getByRole("group", { name: "Select a day" })
    .getByRole("button")
    .first();
  await day.hover();
  await expect(day).toHaveAttribute("aria-pressed", "true");
  await day.tap();
  await expect(day).toHaveAttribute("aria-pressed", "true");
  await p.getByRole("button", { name: "Open Daily Wrap", exact: true }).click();
  await p.getByRole("dialog", { name: "Daily wrap" }).waitFor();
  await p.keyboard.press("Escape");
  await expect(p.getByRole("dialog", { name: "Daily wrap" })).toHaveCount(0);
  checks.push("Weekly chart hover and tap; Daily Wrap Escape");
  await p.goto(origin + "/kid/invest", { waitUntil: "domcontentloaded" });
  await p.locator(".responsive-card-grid .ui-card").first().click();
  const rect = p
    .locator('.app-dialog g[style*="cursor: crosshair"] > rect')
    .first();
  await rect.waitFor();
  await rect.scrollIntoViewIfNeeded();
  const b = await rect.boundingBox();
  await p.mouse.move(b.x + b.width * 0.6, b.y + b.height * 0.5);
  await p.waitForTimeout(300);
  await expect(
    p.locator('.app-dialog [class*="text-chart-tooltip-foreground"]').first(),
  ).toBeVisible();
  await p.touchscreen.tap(b.x + b.width * 0.4, b.y + b.height * 0.5);
  await p.waitForTimeout(300);
  await expect(
    p.locator('.app-dialog [class*="text-chart-tooltip-foreground"]').first(),
  ).toBeVisible();
  checks.push("Investment line/area chart tooltip on hover and after tap");
  await fs.writeFile(
    "analysis/private/stop-r/interactions.json",
    JSON.stringify({ status: "PASS", checks }, null, 2),
  );
  console.log(JSON.stringify({ status: "PASS", checks }));
} finally {
  await browser.close();
}
