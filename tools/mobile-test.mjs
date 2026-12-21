import { chromium } from 'file:///C:/Users/Hezil/.dsh/profiles/desktop/node_modules/playwright-core/index.mjs';
import path from 'node:path';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
  args: ['--no-sandbox', '--font-render-hinting=none', '--autoplay-policy=no-user-gesture-required']
});
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (err) => errors.push('PAGEERROR: ' + err.message));
page.on('console', (msg) => { if (msg.type() === 'error') errors.push('CONSOLE: ' + msg.text()); });
const results = [];
const ok = (name, cond, detail = '') => { results.push({ name, pass: !!cond, detail }); console.log((cond ? 'PASS ' : 'FAIL ') + name + (detail ? ' — ' + detail : '')); };
async function noOverflow(label) {
  const d = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
  ok('no horizontal overflow: ' + label, d.doc <= d.win, JSON.stringify(d));
}
async function tapCenter(locator) {
  const box = await locator.boundingBox();
  if (!box) return false;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  return true;
}
async function waitForTarget(role, timeout = 7000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const loc = page.locator(`.target.is-up[data-role="${role}"]`).last();
    if (await loc.count()) {
      await page.waitForTimeout(200);
      const settled = page.locator(`.target.is-up[data-role="${role}"]`).last();
      if (await settled.count()) return settled;
    }
    await page.waitForTimeout(70);
  }
  return null;
}
try {
  await page.goto('http://127.0.0.1:8765/', { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  await noOverflow('home');
  await page.locator('#btnStart').tap();
  await page.waitForTimeout(200);
  ok('mobile game opens', await page.locator('#viewGame').isVisible());
  await noOverflow('game countdown');
  await page.waitForTimeout(2900);

  const bad = await waitForTarget('bad', 5000);
  ok('mobile bad target appears', !!bad);
  if (bad) await tapCenter(bad);
  await page.waitForTimeout(180);
  ok('mobile touch hits bad target', Number(await page.locator('#hudScore').innerText()) >= 10, await page.locator('#hudScore').innerText());
  const good = await waitForTarget('good', 7000);
  ok('mobile good target appears', !!good);
  if (good) await tapCenter(good);
  await page.waitForTimeout(300);
  ok('mobile miscue opens modal', await page.locator('#modalSheet .quiz-card').isVisible());
  await page.screenshot({ path: path.resolve('../qa/mobile-quiz-modal.png') });
  await noOverflow('quiz modal');
  await page.waitForTimeout(350);
  await page.locator('#modalSheet .quiz-option').first().tap();
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.resolve('../qa/mobile-quiz-modal-answered.png') });
  const modalBox = await page.locator('#modalSheet').boundingBox();
  ok('modal stays within viewport', modalBox.x >= 0 && modalBox.x + modalBox.width <= 391, JSON.stringify(modalBox));
  await page.locator('#modalSheet [data-quiz-continue]').tap();
  await page.waitForTimeout(300);
  ok('mobile modal closes', !(await page.locator('#modal').isVisible()));

  await page.locator('#btnPauseTop').tap();
  await page.waitForTimeout(200);
  ok('mobile pause opens', await page.locator('#gameOverlay .pause-card').isVisible());
  await page.screenshot({ path: path.resolve('../qa/mobile-pause.png') });
  await page.locator('#pauseResume').tap();
  await page.waitForTimeout(200);

  // let the round finish; tap bad targets occasionally
  const start = Date.now();
  while (Date.now() - start < 36000) {
    if (await page.locator('#viewResult').isVisible()) break;
    if (await page.locator('#modalSheet .quiz-card').isVisible()) {
      await page.locator('#modalSheet .quiz-option').first().tap();
      await page.waitForTimeout(100);
      await page.locator('#modalSheet [data-quiz-continue]').tap();
      await page.waitForTimeout(150);
    } else {
      const t = page.locator('.target.is-up[data-role="bad"]').first();
      if (await t.count()) { try { await tapCenter(t); } catch {} }
    }
    await page.waitForTimeout(180);
  }
  ok('mobile result appears', await page.locator('#viewResult').isVisible());
  await page.waitForTimeout(300);
  await noOverflow('result');
  await page.screenshot({ path: path.resolve('../qa/result-mobile.png'), fullPage: true });
  ok('mobile QR exists', (await page.locator('#resultQr svg').count()) === 1);

  await page.locator('#btnHomeFromResult').tap();
  await page.waitForTimeout(200);
  await noOverflow('home again');
  await page.locator('#btnQuizMode').tap();
  await page.waitForTimeout(250);
  ok('mobile quiz view opens', await page.locator('#viewQuiz').isVisible());
  await noOverflow('quiz');
  await page.screenshot({ path: path.resolve('../qa/quiz-mobile.png'), fullPage: false });

  ok('no page/console errors', errors.length === 0, errors.join(' | '));
} catch (err) {
  console.log('TEST EXCEPTION:', err.message);
  results.push({ name: 'mobile test run', pass: false, detail: err.message });
  await page.screenshot({ path: path.resolve('../qa/mobile-test-failure.png'), fullPage: true }).catch(() => {});
}
const failed = results.filter(r => !r.pass);
console.log(`\nSUMMARY ${results.length - failed.length}/${results.length} passed`);
if (failed.length) { console.log('FAILED', JSON.stringify(failed, null, 2)); process.exitCode = 1; }
await browser.close();
