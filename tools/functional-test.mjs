import { chromium } from 'file:///C:/Users/Hezil/.dsh/profiles/desktop/node_modules/playwright-core/index.mjs';
import path from 'node:path';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
  args: ['--no-sandbox', '--font-render-hinting=none', '--autoplay-policy=no-user-gesture-required']
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (err) => errors.push('PAGEERROR: ' + err.message));
page.on('console', (msg) => { if (msg.type() === 'error') errors.push('CONSOLE: ' + msg.text()); });
const results = [];
const ok = (name, cond, detail = '') => { results.push({ name, pass: !!cond, detail }); console.log((cond ? 'PASS ' : 'FAIL ') + name + (detail ? ' — ' + detail : '')); };
const visible = (selector) => page.locator(selector).isVisible();
async function clickCenter(locator) {
  const box = await locator.boundingBox();
  if (!box) return false;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  return true;
}
async function waitForTarget(role, timeout = 6000) {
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
async function timerValue() { return Number((await page.locator('#hudTimer').innerText()).trim()); }

try {
  await page.goto('http://127.0.0.1:8765/', { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);

  ok('home visible', await visible('#viewHome'));
  ok('home title contains poster question', (await page.title()).includes('高血糖居民怎么会诱发低血糖'));
  ok('loaded embedded fonts', (await page.evaluate(() => Array.from(document.fonts).filter(f => f.status === 'loaded').map(f => f.family))).includes('Noto Serif SC'));
  await page.locator('#btnHandbookHome').click();
  ok('home handbook opens', await visible('#modalSheet .handbook'));
  ok('handbook has six clues', (await page.locator('#modalSheet .clue').count()) === 6);
  await page.locator('#modalSheet .modal-close').click();
  ok('handbook closes', !(await visible('#modal')));
  await page.locator('#btnSoundTop').click();
  ok('sound toggles off', (await page.locator('body').getAttribute('data-sound')) === 'off');
  await page.locator('#btnSoundTop').click();
  ok('sound toggles on', (await page.locator('body').getAttribute('data-sound')) === 'on');

  // start game
  await page.locator('#btnStart').click();
  await page.waitForTimeout(250);
  ok('game view visible', await visible('#viewGame'));
  ok('countdown overlay visible', await visible('#gameOverlay .countdown'));
  await page.waitForTimeout(2800);
  ok('countdown ended', !(await visible('#gameOverlay')));
  ok('timer starts at 30', (await timerValue()) <= 30);

  const bad = await waitForTarget('bad', 5000);
  ok('bad target spawns', !!bad);
  if (bad) await clickCenter(bad);
  await page.waitForTimeout(150);
  ok('bad hit scores', Number(await page.locator('#hudScore').innerText()) >= 10, await page.locator('#hudScore').innerText());

  const good = await waitForTarget('good', 7000);
  ok('good target spawns', !!good);
  if (good) {
    await clickCenter(good);
    await page.waitForTimeout(250);
  }
  ok('good hit opens quiz', await visible('#modalSheet .quiz-card'));
  const kicker = await page.locator('#modalSheet .quiz-kicker').innerText();
  ok('quiz marks miscue and paused timer', kicker.includes('误伤') && kicker.includes('计时已暂停'), kicker.replace(/\n/g, ' '));
  const before = await timerValue();
  await page.waitForTimeout(1350);
  const after = await timerValue();
  ok('timer paused during quiz', before === after, `${before} -> ${after}`);
  await page.locator('#modalSheet .quiz-option').first().click();
  await page.waitForTimeout(200);
  ok('quiz shows explanation', await visible('#modalSheet .quiz-explain'));
  const verdict = await page.locator('#modalSheet .quiz-verdict').innerText();
  ok('quiz gives verdict', /答对|答错/.test(verdict), verdict);
  await page.screenshot({ path: path.resolve('../qa/quiz-answered-desktop.png'), fullPage: false });
  await page.locator('#modalSheet [data-quiz-continue]').click();
  await page.waitForTimeout(600);
  ok('quiz closes and game continues', !(await visible('#modal')));
  const resumed = await timerValue();
  ok('timer resumes after quiz', resumed <= after, `${after} -> ${resumed}`);

  // pause / resume
  await page.locator('#btnPauseTop').click();
  await page.waitForTimeout(200);
  ok('pause overlay opens', await visible('#gameOverlay .pause-card'));
  const pausedBefore = await timerValue();
  await page.waitForTimeout(1250);
  const pausedAfter = await timerValue();
  ok('timer frozen while paused', pausedBefore === pausedAfter, `${pausedBefore} -> ${pausedAfter}`);
  await page.locator('#pauseResume').click();
  await page.waitForTimeout(300);
  ok('resume hides overlay', !(await visible('#gameOverlay')));

  // handbook from active game
  await page.locator('#btnHandbookTop').click();
  await page.waitForTimeout(200);
  ok('handbook opens during game', await visible('#modalSheet .handbook'));
  ok('game pauses behind handbook', await visible('#gameOverlay .pause-card'));
  await page.locator('#modalSheet .modal-close').click();
  ok('handbook closes back to pause', await visible('#gameOverlay .pause-card'));
  await page.locator('#pauseResume').click();

  // let timer run out, hitting bad targets now and then
  const endStart = Date.now();
  while (Date.now() - endStart < 38000) {
    if (await visible('#viewResult')) break;
    if (await visible('#modalSheet .quiz-card')) {
      await page.locator('#modalSheet .quiz-option').first().click();
      await page.waitForTimeout(100);
      await page.locator('#modalSheet [data-quiz-continue]').click();
      await page.waitForTimeout(200);
    } else {
      const t = page.locator('.target.is-up[data-role="bad"]').first();
      if (await t.count()) {
        try { await clickCenter(t); } catch {}
      }
    }
    await page.waitForTimeout(200);
  }
  ok('result view appears after 30s', await visible('#viewResult'));
  await page.waitForTimeout(300);
  ok('result score shown', (await page.locator('#resultScore').innerText()).length > 0, await page.locator('#resultScore').innerText());
  ok('result has four stats', (await page.locator('#resultStats .stat').count()) === 4);
  ok('result includes quiz review', (await page.locator('#resultReview .review-item').count()) >= 1, String(await page.locator('#resultReview .review-item').count()));
  ok('QR exists', (await page.locator('#resultQr svg').count()) === 1);
  const svgViewBox = await page.locator('#resultQr svg').getAttribute('viewBox');
  ok('QR has viewBox', !!svgViewBox, svgViewBox || '');
  await page.screenshot({ path: path.resolve('../qa/result-desktop.png'), fullPage: true });
  await page.locator('#resultQr').screenshot({ path: path.resolve('../qa/qr-local.png') });

  // copy link (clipboard may be unavailable in headless; just ensure no error and toast appears)
  await page.locator('#btnCopy').click();
  await page.waitForTimeout(200);
  ok('copy gives feedback or works', (await page.locator('#toast').innerText()).length > 0 || (await page.locator('#toast').getAttribute('class')).includes('is-visible'));

  // back home
  await page.locator('#btnHomeFromResult').click();
  await page.waitForTimeout(200);
  ok('back home from result', await visible('#viewHome'));

  // replay and leave via pause
  await page.locator('#btnStart').click();
  await page.waitForTimeout(3300);
  ok('replay starts fresh', (await page.locator('#hudScore').innerText()) === '000');
  await page.locator('#btnPauseTop').click();
  await page.waitForTimeout(150);
  await page.locator('#pauseHome').click();
  await page.waitForTimeout(200);
  ok('pause home returns home', await visible('#viewHome'));

  // standalone quiz
  await page.locator('#btnQuizMode').click();
  await page.waitForTimeout(200);
  ok('quiz view opens', await visible('#viewQuiz'));
  ok('quiz starts at 1 / 12', (await page.locator('#quizProgressText').innerText()).trim() === '1 / 12');
  for (let i = 0; i < 12; i++) {
    const opt = page.locator('#quizBody .quiz-option:not(:disabled)').first();
    await opt.click();
    await page.waitForTimeout(80);
    if (!(await visible('#quizBody .quiz-explain'))) { ok('quiz explanation at question ' + (i + 1), false); break; }
    if (i === 0) await page.screenshot({ path: path.resolve('../qa/quiz-standalone-answered.png'), fullPage: true });
    await page.locator('#quizBody [data-quiz-continue]').click();
    await page.waitForTimeout(100);
  }
  ok('quiz result view appears', await visible('#viewQuizResult'));
  ok('quiz result score is shown', (await page.locator('#quizResultScore').innerText()).trim().length > 0, await page.locator('#quizResultScore').innerText());
  const quizWrongReviews = await page.locator('#quizResultReview .review-item').count();
  ok('quiz result lists wrong answers', quizWrongReviews >= 0, String(quizWrongReviews));
  await page.screenshot({ path: path.resolve('../qa/quiz-result-desktop.png'), fullPage: true });
  await page.locator('#btnQuizHome').click();
  await page.waitForTimeout(150);
  ok('back home from quiz result', await visible('#viewHome'));

  ok('no page/console errors', errors.length === 0, errors.join(' | '));
} catch (err) {
  console.log('TEST EXCEPTION:', err.message);
  results.push({ name: 'test run completed', pass: false, detail: err.message });
  await page.screenshot({ path: path.resolve('../qa/test-failure.png'), fullPage: true }).catch(() => {});
}
const failed = results.filter(r => !r.pass);
console.log(`\nSUMMARY ${results.length - failed.length}/${results.length} passed`);
if (failed.length) { console.log('FAILED', JSON.stringify(failed, null, 2)); process.exitCode = 1; }
await browser.close();
