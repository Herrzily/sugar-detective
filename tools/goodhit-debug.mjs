import { chromium } from 'file:///C:/Users/Hezil/.dsh/profiles/desktop/node_modules/playwright-core/index.mjs';
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--no-sandbox', '--font-render-hinting=none', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.goto('http://127.0.0.1:8765/', { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.locator('#btnStart').click();
await page.waitForTimeout(2700);
for (let attempt = 0; attempt < 3; attempt++) {
  let good = null;
  for (let i = 0; i < 100; i++) {
    const loc = page.locator('.target.is-up[data-role="good"]').first();
    if (await loc.count()) { good = loc; break; }
    const bad = page.locator('.target.is-up[data-role="bad"]').first();
    if (await bad.count()) { const box = await bad.boundingBox(); if (box) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); }
    await page.waitForTimeout(100);
  }
  if (!good) { console.log('no good target found'); break; }
  await page.waitForTimeout(250);
  const still = page.locator('.target.is-up[data-role="good"]').first();
  console.log('attempt', attempt, 'still count', await still.count());
  if (!(await still.count())) continue;
  const box = await still.boundingBox();
  console.log('box', box);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(300);
  console.log('modal visible?', await page.locator('#modalSheet .quiz-card').isVisible().catch(() => false), 'modal hidden?', await page.locator('#modal').getAttribute('hidden'));
  if (await page.locator('#modalSheet .quiz-card').isVisible().catch(() => false)) {
    await page.locator('#modalSheet .quiz-option').first().click();
    await page.waitForTimeout(100);
    await page.locator('#modalSheet [data-quiz-continue]').click();
    await page.waitForTimeout(300);
  }
}
console.log('errors', errors);
await browser.close();
