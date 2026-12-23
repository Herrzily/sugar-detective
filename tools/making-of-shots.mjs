import { chromium } from 'file:///C:/Users/Hezil/.dsh/profiles/desktop/node_modules/playwright-core/index.mjs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
  args: ['--no-sandbox', '--font-render-hinting=none', '--autoplay-policy=no-user-gesture-required']
});
const url = pathToFileURL(path.resolve('index.html')).href;
const errors = [];

async function waitForTarget(page, role, timeout = 9000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const loc = page.locator(`.target.is-up[data-role="${role}"]`).last();
    if (await loc.count()) {
      await page.waitForTimeout(200);
      const settled = page.locator(`.target.is-up[data-role="${role}"]`).last();
      if (await settled.count()) return settled;
    }
    await page.waitForTimeout(60);
  }
  return null;
}

async function desktopShots() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => errors.push('desktop: ' + e.message));
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.resolve('../qa/making-home.jpg'), type: 'jpeg', quality: 90, fullPage: true });

  await page.locator('#btnStart').click();
  await page.waitForTimeout(3300);
  await page.waitForFunction(() => {
    const bad = document.querySelectorAll('.target.is-up[data-role="bad"]').length;
    const good = document.querySelectorAll('.target.is-up[data-role="good"]').length;
    return bad > 0 && good > 0;
  }, { timeout: 9000 }).catch(() => {});
  await page.mouse.move(30, 250);
  await page.waitForTimeout(180);
  await page.screenshot({ path: path.resolve('../qa/making-board.jpg'), type: 'jpeg', quality: 90, fullPage: false });

  const good = await waitForTarget(page, 'good', 9000);
  if (good) {
    const box = await good.boundingBox();
    if (box) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  }
  await page.waitForTimeout(450);
  await page.waitForSelector('#modalSheet .quiz-card', { state: 'visible', timeout: 5000 });
  await page.screenshot({ path: path.resolve('../qa/making-quiz.jpg'), type: 'jpeg', quality: 90, fullPage: false });
  await page.waitForTimeout(300);
  await page.locator('#modalSheet .quiz-option').first().click();
  await page.waitForTimeout(200);
  await page.locator('#modalSheet [data-quiz-continue]').click();
  await page.waitForTimeout(250);

  const start = Date.now();
  while (Date.now() - start < 38000) {
    if (await page.locator('#viewResult').isVisible()) break;
    if (await page.locator('#modalSheet .quiz-card').isVisible()) {
      await page.locator('#modalSheet .quiz-option').first().click();
      await page.waitForTimeout(120);
      await page.locator('#modalSheet [data-quiz-continue]').click();
      await page.waitForTimeout(150);
    } else {
      const bad = page.locator('.target.is-up[data-role="bad"]').last();
      if (await bad.count()) {
        await page.waitForTimeout(180);
        const still = page.locator('.target.is-up[data-role="bad"]').last();
        if (await still.count()) {
          const box = await still.boundingBox();
          if (box) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        }
      }
    }
    await page.waitForTimeout(160);
  }
  await page.waitForSelector('#viewResult', { state: 'visible', timeout: 5000 });
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.resolve('../qa/making-result.jpg'), type: 'jpeg', quality: 90, fullPage: true });
  await page.locator('#resultQr').screenshot({ path: path.resolve('../qa/making-qr.png') });
  console.log('desktop screenshots done; qr text:', await page.locator('#resultUrl').innerText());
  await page.close();
}

async function mobileShots() {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push('mobile: ' + e.message));
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  await page.locator('#btnStart').tap();
  await page.waitForTimeout(3300);
  const good = await waitForTarget(page, 'good', 9000);
  if (good) {
    const box = await good.boundingBox();
    if (box) await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  }
  await page.waitForTimeout(450);
  await page.waitForSelector('#modalSheet .quiz-card', { state: 'visible', timeout: 5000 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.resolve('../qa/making-mobile.jpg'), type: 'jpeg', quality: 88, fullPage: false });
  await context.close();
  console.log('mobile screenshot done');
}

await desktopShots();
await mobileShots();
console.log('errors:', JSON.stringify(errors));
await browser.close();
