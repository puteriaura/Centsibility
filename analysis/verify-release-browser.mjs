// Observe only public Market fields after the owner signs in normally.
// Never read storage, request bodies, headers, tokens or child account responses.
import fs from 'node:fs';
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
export function catalogueSummary(body) {
  if (!Array.isArray(body?.symbols) || !body.symbols.every(row => typeof row === 'object' && row !== null)) return null;
  return { count: body.symbols.length, nvda: body.symbols.some(row => row.symbol === 'NVDA'),
    allVerified: body.symbols.every(row => row.verified === true), fields: Object.keys(body.symbols[0] || {}).sort() };
}
if (process.argv.includes('--self-test')) {
  assert.equal(catalogueSummary({ kid: { name: 'Private', session_token: 'secret' } }), null);
  const summary = catalogueSummary({ symbols: [{ symbol: 'NVDA', verified: true }], name: 'Private', code: 'secret' });
  assert.deepEqual(summary, { count: 1, nvda: true, allVerified: true, fields: ['symbol', 'verified'] });
  assert.equal(catalogueSummary({ symbols: [{ symbol: 'NVDA' }] }).allVerified, false);
  assert.equal(catalogueSummary({ symbols: [null] }), null);
  console.log('PASS public catalogue summary and old-shape fixture; no account values retained.');
  process.exit(0);
}
const origin = 'https://uoghvqciodboxhfopuip.supabase.co';
const output = new URL('./private/browser-market-release.json', import.meta.url);
const browser = await chromium.launch({ channel: 'chrome', headless: false });
const context = await browser.newContext();
const page = await context.newPage();
const report = { catalogue: null, quotes: null };
page.on('response', async response => {
  try {
    if (response.url() !== origin + '/functions/v1/kid-finance' || response.status() !== 200) return;
    const body = await response.json();
    const summary = catalogueSummary(body);
    if (summary) {
      report.catalogue = summary;
      fs.writeFileSync(output, JSON.stringify(report, null, 2));
      console.log(JSON.stringify({ catalogue: report.catalogue }));
    }
    if (body.quotes && typeof body.quotes === 'object' && !Array.isArray(body.quotes)) {
      report.quotes = { count: Object.keys(body.quotes).length, marketState: body.marketState,
        symbols: Object.entries(body.quotes).map(([symbol, quote]) => ({ symbol, available: quote.available,
          stale: quote.stale, marketState: quote.marketState, degradedReason: quote.degradedReason })) };
      fs.writeFileSync(output, JSON.stringify(report, null, 2));
      console.log(JSON.stringify({ quotes: report.quotes }));
    }
  } catch { /* Ignore responses unrelated to the public Market contract. */ }
});
await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 60000 });
console.log('Browser ready. Sign in normally, open Market and search nvda. No demo controls are enabled.');
await new Promise(resolve => browser.on('disconnected', resolve));
