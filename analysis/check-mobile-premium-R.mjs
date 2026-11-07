import fs from "node:fs/promises";
import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";

const origin = process.env.LOCAL_DEV_URL || "http://127.0.0.1:5179";
assert(
  ["127.0.0.1", "localhost"].includes(new URL(origin).hostname),
  "Offline localhost server required",
);
// Start Vite with process env VITE_SUPABASE_URL=http://127.0.0.1:9 and VITE_SUPABASE_ANON_KEY=offline.
const output = "analysis/private/stop-r";
await fs.mkdir(output, { recursive: true });
const fixture = await fs.readFile("src/lib/demo-data.ts", "utf8");
const names = [
  ...new Set(
    [...fixture.matchAll(/\bname:\s*["']([A-Za-z][A-Za-z -]{1,24})["']/g)].map(
      (x) => x[1],
    ),
  ),
];
const widths = process.env.R_WIDTHS?.split(",").map(Number) || [
  360, 390, 430, 768, 820, 1024, 1180, 1440,
];
const themes = process.env.R_THEMES?.split(",") || ["light", "dark"];
const results = [];
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-features=LocalNetworkAccessChecks", "--no-proxy-server"],
});
let stage = "start";
try {
  for (const theme of themes)
    for (const width of widths) {
      const context = await browser.newContext({
        viewport: { width, height: 1000 },
        hasTouch: true,
        isMobile: width < 768,
        colorScheme: theme,
      });
      let blocked = 0;
      await context.route(
        (url) =>
          url.origin !== origin && !["data:", "blob:"].includes(url.protocol),
        (route) => {
          blocked++;
          return route.abort();
        },
      );
      await context.addInitScript((theme) => {
        localStorage.setItem("centsibility.appearance", theme);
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
      }, theme);
      const page = await context.newPage();
      page.setDefaultTimeout(20000);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.name));
      const visit = async (path, ready) => {
        await page.goto(origin + path, {
          waitUntil: "domcontentloaded",
          timeout: 120000,
        });
        await page.locator(ready).first().waitFor({ timeout: 60000 });
        await page.waitForTimeout(650);
      };
      const overflow = async (label) => {
        const geometry = await page.evaluate(() => {
          const main = document.querySelector("main");
          return {
            viewport: innerWidth,
            page: document.documentElement.scrollWidth,
            main: main.clientWidth,
            contents: main.scrollWidth,
          };
        });
        assert(
          geometry.page <= geometry.viewport + 1 &&
            geometry.contents <= geometry.main + 1,
          `${label}: horizontal overflow ${JSON.stringify(geometry)}`,
        );
      };
      const capture = async (name) => {
        if (![390, 820, 1440].includes(width)) return;
        await page.evaluate((names) => {
          const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT,
          );
          while (walker.nextNode()) {
            const node = walker.currentNode;
            if (node.parentElement?.closest("script,style")) continue;
            for (const [i, name] of names.entries())
              node.textContent = node.textContent.replaceAll(
                name,
                `Demo saver ${i + 1}`,
              );
          }
          for (const el of document.querySelectorAll(
            '.crew-access-code,[aria-label="Access code"]',
          ))
            el.textContent = "••••••";
          for (const img of document.querySelectorAll("img"))
            if (!img.src.startsWith(location.origin))
              img.style.visibility = "hidden";
        }, names);
        await page.screenshot({
          path: `${output}/${theme}-${width}-${name}.png`,
          animations: "disabled",
        });
      };
      for (const [path, ready, name] of [
        ["/parent", ".home-children .crew-card", "parent-home"],
        ["/kid", ".balance-hero", "kid-home"],
        ["/kid/invest", ".deposit-hero", "investment"],
        ["/kid/insights", ".insights-week", "insights"],
        ["/parent/insights", ".deposit-hero", "parent-insights"],
        ["/kid/goals", ".deposit-hero", "goals"],
      ]) {
        stage = `${theme}/${width}/${name}`;
        await visit(path, ready);
        await overflow(stage);
        if (name === "insights") {
          for (const button of await page
            .getByRole("group", { name: "Select a day" })
            .getByRole("button")
            .all()) {
            const box = await button.boundingBox();
            assert(box.width >= 44 && box.height >= 44, "44 px day targets");
          }
        }
        if ([390, 1440].includes(width)) {
          await page.evaluate(
            () => (document.documentElement.style.fontSize = "200%"),
          );
          await page.waitForTimeout(200);
          await overflow(stage + "/200%");
          await page.evaluate(
            () => (document.documentElement.style.fontSize = ""),
          );
        }
        const nav = page.locator(".shell-bottomnav");
        if (width >= 768) {
          const box = await nav.boundingBox();
          assert(Math.abs(box.x) < 1, "Rail must align with the left edge");
          assert.equal(
            Math.round(box.width),
            width >= 1180 ? 240 : 80,
            stage + ": rail width",
          );
          const links = nav.getByRole("link");
          const send = await nav
            .getByRole("link", { name: "Send", exact: true })
            .boundingBox();
          assert(
            send.y <= (await links.first().boundingBox()).y,
            "Send must come first",
          );
          if (name !== "goals")
            assert.equal(
              await page
                .locator(".page-split")
                .evaluate((el) => getComputedStyle(el).display),
              width >= 1180 ? "grid" : "flex",
            );
        }
        if (!["goals", "parent-insights"].includes(name)) await capture(name);
        results.push({
          theme,
          width,
          screen: name,
          overflow: "PASS",
          enlargedText: [390, 1440].includes(width) ? "PASS" : "n/a",
        });
      }

      stage = `${theme}/${width}/overlays`;
      await visit("/kid/invest", ".deposit-hero");
      const start = page.getByRole("button", {
        name: "Start an investment",
        exact: true,
      });
      await start.click();
      const dialog = page.locator(".app-dialog");
      await expect(dialog).toBeVisible();
      await page.waitForTimeout(650);
      const dialogBox = await dialog.boundingBox();
      if (width >= 768) {
        assert(dialogBox.width <= 560, "Dialog max width");
        assert(
          Math.abs(dialogBox.x + dialogBox.width / 2 - width / 2) < 2,
          "Dialog must be centered",
        );
      }
      await capture("dialog");
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      await expect(start).toBeFocused();

      const penny = page.getByRole("button", {
        name: "Ask Penny",
        exact: true,
      });
      await penny.click();
      const panel = page.locator(".penny-drawer__content");
      await expect(panel).toBeVisible();
      await page.waitForTimeout(650);
      const panelBox = await panel.boundingBox();
      if (width >= 768) {
        assert.equal(Math.round(panelBox.width), 420, "Penny panel width");
        assert(
          Math.abs(panelBox.x + panelBox.width - width) < 2,
          "Penny right edge",
        );
        assert.equal(
          await page.locator(".penny-drawer__overlay").count(),
          0,
          "Wide panel has no blocking scrim",
        );
        assert.notEqual(
          await page
            .locator("body")
            .evaluate((el) => getComputedStyle(el).pointerEvents),
          "none",
          "Page must remain usable beside Penny",
        );
        await expect(page.locator("main")).not.toHaveAttribute(
          "aria-hidden",
          "true",
        );
        await page.locator(".deposit-hero__label").click();
        await expect(panel).toBeVisible();
      }
      await capture("penny");
      await page.keyboard.press("Escape");
      await expect(panel).toHaveCount(0);
      await expect(penny).toBeFocused();

      // Actual tap and hover on a chart slice, and keyboard focus on the shell.
      const slice = page
        .locator('.money-donut path[fill="transparent"]')
        .first();
      if (await slice.count()) {
        stage = `${theme}/${width}/chart-tap`;
        await slice.scrollIntoViewIfNeeded();
        const point = await slice.evaluate((el) => {
          const box = el.getBBox();
          for (let x = box.x + 2; x < box.x + box.width; x += 4)
            for (let y = box.y + 2; y < box.y + box.height; y += 4) {
              const point = new DOMPoint(x, y);
              if (el.isPointInFill(point)) {
                const screen = point.matrixTransform(el.getScreenCTM());
                return { x: screen.x, y: screen.y };
              }
            }
          throw new Error("No chart slice hit point");
        });
        await page.touchscreen.tap(point.x, point.y);
        await expect(page.locator(".donut-tooltip")).toBeVisible();
        stage = `${theme}/${width}/chart-hover`;
        await page.mouse.move(0, 0);
        await page.mouse.move(point.x, point.y);
        await expect(page.locator(".donut-tooltip")).toBeVisible();
      }
      if (width >= 768) {
        await page
          .getByRole("button", { name: "Account menu", exact: true })
          .click();
        await expect(
          page.getByRole("menu", { name: "Account menu" }),
        ).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(
          page.getByRole("menu", { name: "Account menu" }),
        ).toHaveCount(0);
      }
      await penny.focus();
      await page.keyboard.press("Tab");
      await page.keyboard.press("Shift+Tab");
      const focus = await penny.evaluate((el) => ({
        style: getComputedStyle(el).outlineStyle,
        width: parseFloat(getComputedStyle(el).outlineWidth),
      }));
      assert(
        focus.style !== "none" && focus.width >= 2,
        "Visible focus outline",
      );
      for (const control of [
        penny,
        start,
        page.locator(".shell-bottomnav").getByRole("link").first(),
      ]) {
        if (!(await control.isVisible())) continue;
        const box = await control.boundingBox();
        assert(
          box.width >= 44 && box.height >= 44,
          "44 px shell/dialog targets",
        );
      }
      assert.deepEqual(errors, [], "No page errors");
      results.push({
        theme,
        width,
        screen: "overlays",
        dialog: "PASS",
        penny: "PASS",
        escapeAndFocus: "PASS",
        chartTapAndHover: "PASS",
        blockedExternalRequests: blocked,
      });
      await fs.writeFile(
        `${output}/checks.json`,
        JSON.stringify(results, null, 2) + "\n",
      );
      console.log("PASS", theme, width);
      await context.close();
    }
} catch (error) {
  console.error(
    "FAIL",
    stage,
    error.message.split("\n").slice(0, 3).join(" ").slice(0, 400),
  );
  process.exitCode = 1;
} finally {
  await browser.close();
}
