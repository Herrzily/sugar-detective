import { chromium } from 'file:///C:/Users/Hezil/.dsh/profiles/desktop/node_modules/playwright-core/index.mjs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--no-sandbox', '--font-render-hinting=none'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await context.newPage();
await page.goto(pathToFileURL(path.resolve('index.html')).href, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.screenshot({ path: path.resolve('../qa/making-mobile-home.jpg'), type: 'jpeg', quality: 88, fullPage: false });
await page.locator('#btnQuizMode').tap();
await page.waitForTimeout(350);
await page.screenshot({ path: path.resolve('../qa/making-mobile-quiz-mode.jpg'), type: 'jpeg', quality: 88, fullPage: false });
console.log('mobile extras done');
await browser.close();
