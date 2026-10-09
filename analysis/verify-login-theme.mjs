import { chromium, expect } from '@playwright/test';
import fs from 'node:fs';

const base = process.env.LOGIN_TEST_URL || 'http://127.0.0.1:3015';
const output = 'analysis/private/login-theme';
fs.mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = [];
try {
  for (const theme of ['light', 'dark', 'system']) {
    for (const width of [360, 390, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: 844 }, colorScheme: 'dark' });
      await context.addInitScript(value => localStorage.setItem('centsibility.appearance', value), theme);
      for (const path of ['/kid-login', '/login']) {
        const page = await context.newPage();
        await page.goto(base + path, { waitUntil: 'domcontentloaded' });
        await expect(page.getByRole('heading').first()).toBeVisible();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme === 'light' ? 'light' : 'dark');
        const contrast = await page.evaluate(path => {
          const rgb = value => value.match(/[\d.]+/g).slice(0, 3).map(Number);
          const luminance = value => rgb(value).map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
          const ratio = element => {
            let parent = element;
            while (getComputedStyle(parent).backgroundColor === 'rgba(0, 0, 0, 0)' && parent.parentElement) parent = parent.parentElement;
            const a = luminance(getComputedStyle(element).color);
            const b = luminance(getComputedStyle(parent).backgroundColor);
            return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
          };
          const heading = path === '/kid-login' ? document.querySelector('h1') : document.querySelector('a[href="/"]');
          const description = path === '/kid-login' ? document.querySelector('h1 + p') : document.querySelector('a[href="/"]').parentElement.querySelector('p');
          return { heading: ratio(heading), description: ratio(description), link: ratio(document.querySelector('a[href="/login"], a[href="/kid-login"]')), overflow: document.documentElement.scrollWidth > innerWidth };
        }, path);
        expect(contrast.heading, `${theme} ${path} heading`).toBeGreaterThanOrEqual(3);
        expect(contrast.description, `${theme} ${path} description`).toBeGreaterThanOrEqual(4.5);
        expect(contrast.link, `${theme} ${path} link`).toBeGreaterThanOrEqual(4.5);
        expect(contrast.overflow).toBe(false);
        if (path === '/kid-login') {
          await expect(page.getByPlaceholder('Your username')).toBeVisible();
          await page.screenshot({ path: `${output}/${theme}-${width}-kid-pin.png`, fullPage: true });
          await page.getByRole('tab', { name: 'First Time Code' }).click();
          await expect(page.getByPlaceholder('e.g. ABC123')).toBeVisible();
        } else await expect(page.getByRole('button', { name: 'Continue with Google', exact: true })).toBeVisible();
        await page.screenshot({ path: `${output}/${theme}-${width}-${path.slice(1)}.png`, fullPage: true });
        results.push({ theme, width, path, ...contrast });
        await page.close();
      }
      await context.close();
    }
  }
} finally { await browser.close(); }
fs.writeFileSync(`${output}/results.json`, JSON.stringify(results, null, 2));
console.log(`PASS: ${results.length} public login theme/layout checks. No sign-in or account requests.`);
