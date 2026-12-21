import { chromium } from 'file:///C:/Users/Hezil/.dsh/profiles/desktop/node_modules/playwright-core/index.mjs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
  args: ['--no-sandbox', '--font-render-hinting=none']
});
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(pathToFileURL(path.resolve('src/endcard.html')).href, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(500);
const metrics = await page.evaluate(() => ({
  bodyW: document.body.scrollWidth, bodyH: document.body.scrollHeight,
  card: document.querySelector('.card').getBoundingClientRect().toJSON(),
  foot: document.querySelector('.foot').getBoundingClientRect().toJSON(),
  fonts: Array.from(document.fonts).filter(f => f.status === 'loaded').map(f => f.family).filter((v, i, a) => a.indexOf(v) === i),
}));
await page.screenshot({ path: path.resolve('endcard-1920x1080.png') });
console.log(JSON.stringify({ errors, metrics }, null, 2));
await browser.close();
