import { chromium } from 'file:///C:/Users/Hezil/.dsh/profiles/desktop/node_modules/playwright-core/index.mjs';
import path from 'node:path';
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--no-sandbox', '--font-render-hinting=none'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const failed = [];
page.on('requestfailed', r => failed.push(r.url() + ' :: ' + (r.failure()?.errorText || '')));
page.on('response', r => { if (r.status() >= 400) failed.push(r.status() + ' ' + r.url()); });
await page.goto('http://127.0.0.1:8765/handbook.html', { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.evaluate(async () => { for (const img of document.images) { if (img.loading === 'lazy') img.loading = 'eager'; } window.scrollTo(0, document.body.scrollHeight); });
await page.waitForTimeout(600);
const imgs = await page.evaluate(() => Array.from(document.images).map(i => ({ src: i.getAttribute('src'), complete: i.complete, w: i.naturalWidth, h: i.naturalHeight })));
const headings = await page.evaluate(() => Array.from(document.querySelectorAll('h2')).map(h => h.textContent.trim()));
console.log(JSON.stringify({ failed, imgs, headings, bodyHeight: await page.evaluate(() => document.body.scrollHeight) }, null, 2));
const targets = ['01 先说结论', '12 道题与解析', '扫码再玩'];
for (const t of ['先说结论', '12 道题与解析', '扫码再玩']) {
  const h = page.locator('h2', { hasText: t }).first();
  await h.scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.resolve(`../qa/handbook-${t.replace(/\s+/g, '-')}.png`), fullPage: false });
}
await browser.close();
