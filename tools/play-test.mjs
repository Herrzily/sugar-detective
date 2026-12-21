import { chromium } from 'file:///C:/Users/Hezil/.dsh/profiles/desktop/node_modules/playwright-core/index.mjs';
import path from 'node:path';

const mode = process.argv[2] || 'game';
const width = Number(process.argv[3] || 1440);
const height = Number(process.argv[4] || 1000);
const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
  args: ['--no-sandbox', '--font-render-hinting=none', '--autoplay-policy=no-user-gesture-required']
});
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (err) => errors.push('PAGEERROR: ' + err.message));
page.on('console', (msg) => { if (msg.type() === 'error') errors.push('CONSOLE: ' + msg.text()); });
await page.goto('http://127.0.0.1:8765/', { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);

if (mode === 'game' || mode === 'quiz-modal' || mode === 'result') {
  await page.locator('#btnStart').click();
  await page.waitForTimeout(3700);
  await page.screenshot({ path: path.resolve('../qa/game-desktop.png'), fullPage: false });
  console.log('targets at 1.3s', await page.evaluate(() => Array.from(document.querySelectorAll('.target')).map(t => ({ type: t.dataset.type, role: t.dataset.role, cls: t.className }))));
  if (mode === 'quiz-modal') {
    // click the first good target currently present
    for (let i = 0; i < 20; i++) {
      const good = page.locator('.target--good.is-up').first();
      if (await good.count()) { await good.click({ force: true }); break; }
      await page.waitForTimeout(250);
    }
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.resolve('../qa/quiz-modal-desktop.png'), fullPage: false });
    console.log('modal text:', (await page.locator('#modalSheet').innerText()).slice(0, 300));
  }
  if (mode === 'result') {
    await page.waitForTimeout(27500);
    await page.screenshot({ path: path.resolve('../qa/result-desktop.png'), fullPage: true });
    console.log('result rank:', await page.locator('#resultRank').innerText());
  }
}
console.log(JSON.stringify({ errors }, null, 2));
await browser.close();
