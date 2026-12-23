import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const svg = await readFile('public/icons/centsibility-app.svg', 'utf8');
const browser = await (process.env.CHROMIUM_PATH
  ? chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  : chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch({ channel: 'msedge' })));
try {
  for (const size of [180, 192, 512, 1024]) {
    const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    await page.setContent(`<style>html,body{margin:0;background:transparent}body>svg{display:block;width:100vw;height:100vh}</style>${svg}`);
    await page.screenshot({ path: resolve(`public/icons/app-${size}.png`), omitBackground: true });
    await page.close();
  }
} finally { await browser.close(); }
