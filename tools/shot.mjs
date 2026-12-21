import { chromium } from 'file:///C:/Users/Hezil/.dsh/profiles/desktop/node_modules/playwright-core/index.mjs';
import path from 'node:path';

const out = process.argv[2] || 'home-desktop.png';
const width = Number(process.argv[3] || 1440);
const height = Number(process.argv[4] || 1000);
const url = process.argv[5] || 'http://127.0.0.1:8765/';
const fullPage = process.argv[6] !== 'viewport';
const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
  args: ['--no-sandbox', '--font-render-hinting=none']
});
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (err) => errors.push('PAGEERROR: ' + err.message));
page.on('console', (msg) => { if (msg.type() === 'error') errors.push('CONSOLE: ' + msg.text()); });
await page.goto(url, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);
await page.screenshot({ path: path.resolve(out), fullPage });
console.log(JSON.stringify({ out, width, height, errors, title: await page.title(), bodyHeight: await page.evaluate(() => document.body.scrollHeight), fonts: await page.evaluate(() => Array.from(document.fonts).filter(f => f.status === 'loaded').map(f => f.family).filter((v, i, a) => a.indexOf(v) === i)) }, null, 2));
await browser.close();
