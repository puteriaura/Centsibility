import { chromium } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

function buildIcoFromPng(pngBytes, size = 32) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // count: 1 image

  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0); // width
  entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
  entry.writeUInt8(0, 2); // color count
  entry.writeUInt8(0, 3); // reserved
  entry.writeUInt16LE(1, 4); // color planes
  entry.writeUInt16LE(32, 6); // bits per pixel
  entry.writeUInt32LE(pngBytes.length, 8); // image size
  entry.writeUInt32LE(22, 12); // offset to PNG data

  return Buffer.concat([header, entry, pngBytes]);
}

const svg = await readFile('public/icons/centsibility-app.svg', 'utf8');
const browser = await (process.env.CHROMIUM_PATH
  ? chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  : chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch({ channel: 'msedge' })));
try {
  // Home Screen & PWA icons restore the signature purple #302046 background tile.
  // In-app logo (public/icons/centsibility-app.svg) and browser favicon stay transparent.
  for (const size of [180, 192, 512, 1024]) {
    const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    await page.setContent(
      `<style>
        html, body {
          margin: 0;
          width: 100vw;
          height: 100vh;
          background: #302046;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        body > svg {
          display: block;
          width: 74.2%;
          height: 74.2%;
        }
      </style>${svg}`,
    );
    await page.screenshot({ path: resolve(`public/icons/app-${size}.png`), omitBackground: false });
    await page.close();
  }

  const favPage = await browser.newPage({ viewport: { width: 32, height: 32 }, deviceScaleFactor: 1 });
  await favPage.setContent(`<style>html,body{margin:0;background:transparent}body>svg{display:block;width:100vw;height:100vh}</style>${svg}`);
  const favPng = await favPage.screenshot({ omitBackground: true });
  await favPage.close();
  await writeFile(resolve('public/favicon.ico'), buildIcoFromPng(favPng, 32));
} finally { await browser.close(); }
