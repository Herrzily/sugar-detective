import { chromium } from 'file:///C:/Users/Hezil/.dsh/profiles/desktop/node_modules/playwright-core/index.mjs';
import path from 'node:path';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
  args: ['--no-sandbox', '--font-render-hinting=none', '--autoplay-policy=no-user-gesture-required']
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (err) => errors.push('PAGEERROR: ' + err.message));
page.on('console', (msg) => { if (msg.type() === 'error') errors.push('CONSOLE: ' + msg.text()); });
await page.goto('http://127.0.0.1:8765/', { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.locator('#btnStart').click();
await page.waitForTimeout(2500);
const seen = new Set();
const start = Date.now();
while (Date.now() - start < 30000) {
  const types = await page.evaluate(() => Array.from(document.querySelectorAll('.target.is-up')).map(t => ({ type: t.dataset.type, role: t.dataset.role })));
  for (const { type } of types) {
    if (seen.has(type)) continue;
    const loc = page.locator(`.cell:has(.target[data-type="${type}"].is-up)`).first();
    if (await loc.count()) {
      await loc.screenshot({ path: path.resolve(`../qa/sprite-${type}.png`) });
      seen.add(type);
      console.log('captured', type);
    }
  }
  if (seen.size === 5) break;
  const bad = page.locator('.target.is-up[data-role="bad"]').first();
  if (await bad.count()) {
    try { await bad.click({ force: true, timeout: 700 }); } catch {}
  } else {
    const good = page.locator('.target.is-up[data-role="good"]').first();
    if (await good.count()) {
      // wait for it to expire; do not click good targets
    }
  }
  await page.waitForTimeout(80);
}
console.log('seen:', Array.from(seen).join(','));
console.log('errors:', JSON.stringify(errors));
await browser.close();
