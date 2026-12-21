import { chromium } from 'file:///C:/Users/Hezil/.dsh/profiles/desktop/node_modules/playwright-core/index.mjs';
import path from 'node:path';
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--no-sandbox', '--font-render-hinting=none'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
await page.goto('http://127.0.0.1:8765/', { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.locator('#btnStart').click();
await page.mouse.move(60, 200);
let captured = false;
for (let i = 0; i < 200 && !captured; i++) {
  const doc = page.locator('.target.is-up[data-type="doctor"]').first();
  if (await doc.count()) {
    await page.mouse.move(60, 200);
    await page.waitForTimeout(120);
    const loc = page.locator('.cell:has(.target[data-type="doctor"].is-up)').first();
    await loc.screenshot({ path: path.resolve('../qa/sprite-doctor2.png') });
    captured = true;
    break;
  }
  const bad = page.locator('.target.is-up[data-role="bad"]').first();
  if (await bad.count() && i % 3 === 0) { try { await bad.click({ force: true, timeout: 400 }); await page.mouse.move(60, 200); } catch {} }
  await page.waitForTimeout(100);
}
console.log('captured', captured);
await browser.close();
