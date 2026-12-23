import { chromium } from 'file:///C:/Users/Hezil/.dsh/profiles/desktop/node_modules/playwright-core/index.mjs';
import path from 'node:path';

const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--no-sandbox', '--font-render-hinting=none'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
const failed = [];
page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
page.on('response', r => { if (r.status() >= 400) failed.push(r.status() + ' ' + r.url()); });
await page.goto('http://127.0.0.1:8765/making-of.html', { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.evaluate(async () => { for (const img of document.images) { img.loading = 'eager'; } window.scrollTo(0, document.body.scrollHeight); });
await page.waitForTimeout(900);
const info = await page.evaluate(() => ({
  title: document.title,
  h2: Array.from(document.querySelectorAll('h2')).map(h => h.textContent.trim()),
  images: Array.from(document.images).map(i => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0, w: i.naturalWidth, h: i.naturalHeight })),
  chartRows: document.querySelectorAll('.hchart .chart-row').length,
  bodyHeight: document.body.scrollHeight,
  overflowX: document.documentElement.scrollWidth - window.innerWidth,
  fonts: Array.from(document.fonts).filter(f => f.status === 'loaded').map(f => f.family).filter((v, i, a) => a.indexOf(v) === i),
}));
console.log(JSON.stringify({ errors, failed, info }, null, 2));
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(200);
await page.screenshot({ path: path.resolve('../qa/making-page-top.png'), fullPage: false });
for (const name of ['先拍板，再开工', '难度来自分得清', '把打地鼠翻译成翻档案', '让二维码真的能扫', '上线前抓到的问题']) {
  const h = page.locator('h2', { hasText: name }).first();
  if (await h.count()) {
    await h.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.resolve('../qa/making-page-' + name.replace(/[，。、]/g, '') + '.png'), fullPage: false });
  }
}
await page.setViewportSize({ width: 390, height: 844 });
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(400);
const mobile = await page.evaluate(() => ({ overflowX: document.documentElement.scrollWidth - window.innerWidth, bodyHeight: document.body.scrollHeight }));
console.log('mobile', JSON.stringify(mobile));
await page.screenshot({ path: path.resolve('../qa/making-page-mobile-top.png'), fullPage: false });
await browser.close();
