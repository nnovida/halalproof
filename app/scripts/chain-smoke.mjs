// Loads the Preview code path in a real browser, without a wallet: the
// Midnight.js bundle, the Preview indexer, the ZK artifacts (checked against
// the compiler's integrity manifest) and the encrypted private-state store.
//   npx vite --port 5199 &   then   node scripts/chain-smoke.mjs
import puppeteer from 'puppeteer-core';

const base = process.env.APP_URL ?? 'http://localhost:5199/';
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
});
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(base, { waitUntil: 'networkidle0' });

const result = await page.evaluate(() => import('/scripts/chain-smoke.browser.js').then((m) => m.smoke()));
console.log(JSON.stringify(result, null, 2));
console.log('page errors:', errors.length ? errors : 'none');
await browser.close();
