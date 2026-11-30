// Walks the Preview screens with a stand-in 1AM injected into the page:
// detect, connect, unlock, then start the deployment and check it reaches the
// wallet. The stand-in declines to balance, so nothing is sent anywhere.
//   npm run build && npx vite preview --port 4199 &   then   node scripts/wallet-ui.mjs
import puppeteer from 'puppeteer-core';

const base = process.env.APP_URL ?? 'http://localhost:4199/';
const shots = process.env.SHOTS ?? '.';
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
});
const fail = (m) => {
  console.error(`FAIL: ${m}`);
  process.exitCode = 1;
};

async function open(withWallet, width = 1440) {
  const page = await browser.newPage();
  await page.setViewport({ width, height: 900 });
  const errors = [];
  const wasm = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('request', (r) => r.url().endsWith('.wasm') && wasm.push(r.url().split('/').pop()));
  if (withWallet) {
    await page.evaluateOnNewDocument(() => {
      const calls = (window.__oneAmCalls = []);
      const api = {
        getConnectionStatus: async () => ({ status: 'connected', networkId: 'preview' }),
        getUnshieldedAddress: async () => ({ unshieldedAddress: 'mn_addr_preview1qstandin0wallet0for0ui0tests0only' }),
        getShieldedAddresses: async () => ({
          shieldedAddress: 'mn_shield-addr_preview1standin',
          shieldedCoinPublicKey: '22'.repeat(32),
          shieldedEncryptionPublicKey: '33'.repeat(32),
        }),
        getDustBalance: async () => ({ balance: 0n, cap: 0n }),
        getProvingProvider: async () => ({
          check: async () => (calls.push('check'), []),
          prove: async () => {
            calls.push('prove');
            throw Object.assign(new Error('Stand-in wallet: proving declined'), { code: 'Rejected' });
          },
        }),
        balanceUnsealedTransaction: async () => {
          calls.push('balance');
          throw Object.assign(new Error('User rejected the transaction'), {
            code: 'Rejected',
            type: 'DAppConnectorAPIError',
          });
        },
        submitTransaction: async () => {
          calls.push('submit');
          throw new Error('not in tests');
        },
      };
      window.midnight = {
        '1am': {
          rdns: 'com.midnight.1am',
          name: '1AM',
          icon: '',
          apiVersion: '4.1.0',
          connect: async (networkId) => (calls.push(`connect:${networkId}`), api),
        },
      };
    });
  }
  await page.goto(base, { waitUntil: 'networkidle0' });
  return { page, errors, wasm };
}

const text = (page) => page.evaluate(() => document.querySelector('main')?.innerText ?? '');
const clickText = async (page, selector, label) => {
  const ok = await page.evaluate(
    (sel, l) => {
      const el = [...document.querySelectorAll(sel)].find((e) => e.textContent.trim().includes(l));
      el?.click();
      return !!el;
    },
    selector,
    label,
  );
  if (!ok) fail(`no ${selector} labelled "${label}"`);
};
const waitText = (page, t, timeout = 60000) =>
  page
    .waitForFunction((x) => document.body.innerText.includes(x), { timeout }, t)
    .catch(() => fail(`never saw "${t}"`));

// 1. Simulator by default; the 10 MB ledger wasm stays unloaded.
{
  const { page, errors, wasm } = await open(true);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  await waitText(page, 'Certified halal');
  console.log('simulator wasm:', wasm.join(', '));
  if (wasm.some((w) => w.includes('ledger'))) fail('simulator loaded the ledger wasm');
  await page.screenshot({ path: `${shots}/1-simulator.png` });

  // The simulator still answers through the shared Registry: check, then revoke.
  await clickText(page, '.detail-tabs button', 'Supplier checks');
  await clickText(page, '.supplier-row button', 'Run check');
  await waitText(page, 'Approved');
  await clickText(page, '.detail-actions button', 'Revoke certificate');
  await clickText(page, 'dialog[open] button', 'Revoke certificate');
  await clickText(page, '.detail-tabs button', 'Overview');
  await waitText(page, 'Certificate revoked');
  const activity = await page.evaluate(() => document.querySelector('.activity-panel')?.innerText ?? '');
  if (!/Checked Example Meats: approved/.test(activity) || !/Revoked the certificate/.test(activity)) {
    fail(`activity log is missing the calls: ${activity}`);
  }
  if (/ tx /.test(activity)) fail('a simulator call was logged with a transaction id');

  // The label code opens the public page, which reads the same ledger.
  await clickText(page, '.detail-tabs button', 'Label code');
  const qr = await page.evaluate(() => !!document.querySelector('.label-area svg.qr path')?.getAttribute('d'));
  if (!qr) fail('the label QR code did not render');
  await clickText(page, '.label-area a', 'Open the public page');
  await waitText(page, 'What this check tells you');
  const publicText = await page.evaluate(() => document.querySelector('.public-page')?.innerText ?? '');
  if (!publicText.includes('Certificate revoked')) fail(`public page does not show the revocation: ${publicText}`);
  if (!publicText.includes('Bakso Sapi Premium')) fail('public page does not name the product');
  await page.screenshot({ path: `${shots}/1b-verify.png` });
  await clickText(page, '.public-backline a', 'Open the registry console');
  await waitText(page, 'Registered products');
  const kept = await page.evaluate(() => document.querySelector('.activity-panel')?.innerText ?? '');
  if (!/Revoked the certificate/.test(kept)) fail('the activity log was lost on the way back from the public page');

  // 2. Preview: detected, connect, unlock. Its activity log starts empty.
  await clickText(page, '.mode-switch button', 'Preview testnet');
  await waitText(page, 'Connect 1AM to use the Preview testnet');
  const previewLog = await page.evaluate(() => document.querySelector('.activity-panel')?.innerText ?? '');
  if (previewLog) fail(`simulator calls leaked into the Preview activity log: ${previewLog}`);
  await page.screenshot({ path: `${shots}/2-connect.png` });
  await clickText(page, 'main .button', 'Connect 1AM');
  await waitText(page, 'Unlock the role keys');
  if ((await page.$eval('#passphrase', (el) => el.type)) !== 'password') fail('the passphrase is typed in clear');
  await clickText(page, '.pass .button', 'Generate');
  await page.waitForFunction(() => document.querySelector('#passphrase')?.value.length >= 16);
  await page.screenshot({ path: `${shots}/3-unlock.png` });
  await clickText(page, '.pass .button', 'Unlock');
  await waitText(page, 'Deploy HalalProof to Preview');
  await waitText(page, 'No DUST');
  await page.screenshot({ path: `${shots}/4-setup.png` });

  // 3. Deploy: reaches 1AM, which declines; the screen says so and stays resumable.
  await clickText(page, 'main .button', 'Deploy and register');
  await waitText(page, 'declined in 1AM', 120000);
  await page.screenshot({ path: `${shots}/5-declined.png` });
  const calls = await page.evaluate(() => window.__oneAmCalls);
  console.log('wallet calls:', calls.join(' > '));
  if (!calls.includes('connect:preview')) fail('did not connect on preview');
  if (!calls.includes('balance')) fail('deployment never reached 1AM for balancing');
  console.log('preview wasm:', wasm.join(', '));
  const main = await text(page);
  if (!main.includes('Deploy and register')) fail('setup is not resumable after a decline');
  console.log('page errors:', errors.length ? errors : 'none');
  await page.close();
}

// 4. Public pages on a phone: a product, an unknown id, a broken link.
{
  const { page, errors } = await open(false, 390);
  // Start from a clean simulator: the mode chosen in run 1 lives in localStorage.
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  const certified = '70726f647563742d30' + '00'.repeat(23); // bytes32('product-0')
  for (const [hash, expected, shot] of [
    [`#/verify/${certified}`, 'Certified halal', '7-verify-phone'],
    [`#/verify/${'ab'.repeat(32)}`, 'Not in the registry', '8-verify-unknown'],
    ['#/verify/not-a-product', 'This link is incomplete', null],
    // A damaged contract address is a broken link, never a fall-back to the simulator.
    [`#/verify/${certified}?contract=${'ab'.repeat(31)}`, 'This link is incomplete', null],
    // A label naming a contract Preview does not have (reads the live indexer).
    [`#/verify/${certified}?contract=${'ab'.repeat(32)}`, 'Registry not found', null],
  ]) {
    await page.goto(`${base}${hash}`, { waitUntil: 'networkidle0' });
    await waitText(page, expected, 30000);
    if (shot) await page.screenshot({ path: `${shots}/${shot}.png`, fullPage: true });
    // A link without a contract reads the in-tab simulator: it must say so.
    const demoBanner = await page.evaluate(() => document.body.innerText.includes('Demo registry'));
    if (hash.startsWith('#/verify/7') && !hash.includes('contract=') && !demoBanner) {
      fail('a simulator reading is not labelled as a demo');
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 0) fail(`horizontal overflow of ${overflow}px at 390px on ${hash}`);
  }
  // The console itself at phone width.
  await page.goto(`${base}#/`, { waitUntil: 'networkidle0' });
  await waitText(page, 'Certified halal');
  await page.screenshot({ path: `${shots}/9-console-phone.png`, fullPage: true });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 0) fail(`horizontal overflow of ${overflow}px at 390px on the console`);
  // Behind the public page the console stays mounted, hidden: ids must stay unique.
  await page.goto(`${base}#/verify/${certified}`, { waitUntil: 'networkidle0' });
  await waitText(page, 'What this check tells you');
  const dupes = await page.evaluate(() => {
    const seen = new Map();
    for (const el of document.querySelectorAll('[id]')) seen.set(el.id, (seen.get(el.id) ?? 0) + 1);
    return [...seen].filter(([, n]) => n > 1).map(([id]) => id);
  });
  if (dupes.length) fail(`duplicate ids with the console behind the public page: ${dupes.join(', ')}`);
  console.log('public page errors:', errors.length ? errors : 'none');
  await page.close();
}

// 5. No wallet installed.
{
  const { page, errors } = await open(false, 390);
  await page.evaluate(() => localStorage.setItem('halalproof:mode', 'preview'));
  await page.reload({ waitUntil: 'networkidle0' });
  await waitText(page, '1AM is not installed in this browser', 10000);
  await page.screenshot({ path: `${shots}/6-missing-phone.png`, fullPage: true });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 0) fail(`horizontal overflow of ${overflow}px at 390px`);
  console.log('no-wallet page errors:', errors.length ? errors : 'none');
  await page.close();
}

// 6. Register a product from the console (simulator), then follow it to its public page.
{
  const { page, errors } = await open(false);
  await page.evaluate(() => localStorage.setItem('halalproof:mode', 'simulator'));
  await page.reload({ waitUntil: 'networkidle0' });
  await waitText(page, 'Certified halal');
  await clickText(page, '.heading-actions button', 'Register product');
  await page.waitForSelector('dialog.modal[open] .modal-wide');
  // An empty form explains itself instead of sending anything.
  await clickText(page, 'dialog[open] button[type=submit]', 'Register product');
  await waitText(page, 'Enter the product name.');
  const fields = await page.$$('dialog[open] .form-grid input');
  await fields[0].type('Rendang Daging');
  await fields[1].type('Dapur Ibu');
  await page.type('dialog[open] .supplier-input-row input.supplier-name-input', 'Pasar Sapi Sejahtera');
  await clickText(page, 'dialog[open] button', 'Add a supplier');
  const rows = await page.$$('dialog[open] .supplier-input-row');
  await (await rows[1].$('input.supplier-name-input')).type('Santan Murni');
  await (await rows[1].$('input[type=checkbox]')).click();
  await page.type('dialog[open] textarea', 'Beef 60%\nCoconut milk');
  if (await page.$('dialog[open] .form-error')) fail('the form kept a complaint after it was fixed');
  await page.screenshot({ path: `${shots}/10-register-dialog.png` });
  await clickText(page, 'dialog[open] button[type=submit]', 'Register product');
  await page
    .waitForFunction(() => !document.querySelector('dialog[open]'), { timeout: 30000 })
    .catch(() => fail('the register dialog never closed'));
  await page
    .waitForFunction(() => document.querySelector('.detail-heading h2')?.textContent === 'Rendang Daging', {
      timeout: 30000,
    })
    .catch(() => fail('the new product was not selected'));
  const count = await page.$eval('.product-panel .soft-count', (e) => e.textContent);
  if (count !== '4') fail(`expected 4 registered products, saw ${count}`);
  // Through the contract: commit both flags, attest, answer one supplier check.
  // Each call locks the buttons until it settles: wait for its log entry before the next.
  await clickText(page, '.detail-tabs button', 'Supplier checks');
  for (const supplier of ['Pasar Sapi Sejahtera', 'Santan Murni']) {
    await clickText(page, '.supplier-row button', 'Commit flag');
    await waitText(page, `Committed the approval flag for ${supplier}`);
  }
  await clickText(page, '.detail-actions button', 'Attest as auditor');
  await clickText(page, 'dialog[open] button', 'Attest as auditor');
  await waitText(page, 'Attested Rendang Daging');
  await clickText(page, '.detail-tabs button', 'Overview');
  await waitText(page, 'Certified halal');
  await clickText(page, '.detail-tabs button', 'Supplier checks');
  await clickText(page, '.supplier-row button', 'Run check');
  await waitText(page, 'Checked Pasar Sapi Sejahtera: approved');
  await page.screenshot({ path: `${shots}/11-registered.png`, fullPage: true });

  // The label link carries the name; the public page shows it only because it hashes to the id.
  await clickText(page, '.detail-tabs button', 'Label code');
  const link = await page.$eval('.label-area .copy-url code', (e) => e.textContent);
  const hash = link.slice(link.indexOf('#'));
  if (!hash.includes('n=Rendang')) fail(`the label link does not carry the name: ${hash}`);
  await page.evaluate((h) => (location.hash = h), hash);
  await waitText(page, 'matches the product id');
  const title = await page.$eval('.public-product-name', (e) => e.textContent);
  if (title !== 'Rendang Daging') fail(`public page titled "${title}"`);
  await waitText(page, 'Certified halal');
  // A copied code with another name gets a warning and no name.
  await page.evaluate((h) => (location.hash = h.replace('n=Rendang', 'n=Bakso')), hash);
  await waitText(page, 'does not match the product');
  await page.waitForSelector('.public-product-name');
  const forged = await page.$eval('.public-product-name', (e) => e.textContent);
  if (forged !== 'Unlisted product') fail(`a forged name was shown: "${forged}"`);
  await page.screenshot({ path: `${shots}/12-forged-name.png`, fullPage: true });

  // The form at phone width.
  await page.evaluate(() => (location.hash = '#/'));
  await page.setViewport({ width: 390, height: 844 });
  await page.waitForSelector('.heading-actions button:not([disabled])');
  await clickText(page, '.heading-actions button', 'Register product');
  await page.waitForSelector('dialog.modal[open] .modal-wide');
  await new Promise((r) => setTimeout(r, 400)); // let the opening animation finish
  const spill = await page.$eval('dialog[open]', (d) => d.scrollWidth - d.clientWidth);
  if (spill > 0) fail(`the register dialog overflows by ${spill}px at 390px`);
  await page.screenshot({ path: `${shots}/13-register-phone.png` });
  console.log('register page errors:', errors.length ? errors : 'none');
  if (errors.length) fail('page errors while registering a product');
  await page.close();
}

await browser.close();
console.log(process.exitCode ? 'wallet-ui: FAILED' : 'wallet-ui: passed');
