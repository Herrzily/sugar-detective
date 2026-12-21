(function () {
  'use strict';

  const PUBLIC_URL = '__PUBLIC_URL__';
  const GAME_SECONDS = 30;
  const MAX_ACTIVE = 3;
  const RANK_MID = 110;
  const RANK_HIGH = 190;
  const SOUND_KEY = 'sugar-detective-sound';
  const BEST_KEY = 'sugar-detective-best';
  const CELL_CODES = ['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3'];

  const ITEMS = {
    cake: { name: '甜品', role: 'bad', tag: '快糖刺客' },
    candy: { name: '糖果', role: 'bad', tag: '快糖刺客' },
    veg: { name: '蔬菜', role: 'good', tag: '稳糖帮手' },
    fruit: { name: '水果', role: 'good', tag: '稳糖帮手' },
    doctor: { name: '医生', role: 'good', tag: '稳糖帮手' }
  };
  const TYPE_BAG = ['cake', 'cake', 'cake', 'candy', 'candy', 'candy', 'veg', 'veg', 'fruit', 'fruit', 'doctor'];

  const QUESTIONS = [
    {
      id: 'threshold',
      related: ['doctor'],
      q: '糖尿病病友的血糖低于多少，就要按低血糖处理？',
      opts: ['2.8 mmol/L', '7.0 mmol/L', '3.9 mmol/L', '10.0 mmol/L'],
      a: 2,
      why: '糖尿病病友血糖低于 3.9 mmol/L 就属于低血糖。没有糖尿病的人低血糖比较少见，判断标准也不同。',
      src: '参考：中国 2 型糖尿病防治指南 · NHS'
    },
    {
      id: 'why-low',
      related: ['doctor', 'cake', 'candy'],
      q: '血糖高的人，为什么也会低血糖？',
      opts: ['用了胰岛素或部分降糖药，又碰上吃得太少、动得太多或饮酒', '血糖高的人胰岛功能一定很好', '高血糖会直接把血糖压到很低', '只要不吃甜食，就不会低血糖'],
      a: 0,
      why: '降糖药和胰岛素把血糖往下拉。药量、进食量和运动量对不上时，血糖可能降过头；胰岛素和磺脲类等促泌剂风险更高。',
      src: '参考：NHS · CDC'
    },
    {
      id: 'reactive',
      related: ['cake', 'candy'],
      q: '为什么有人吃完一大份甜食，过几小时反而心慌手抖？',
      opts: ['甜食里其实没有糖', '快糖让血糖先冲高，胰岛素随后分泌过多，血糖又回落', '说明糖尿病已经好了', '以后再多吃一点甜食就没事'],
      a: 1,
      why: '高升糖食物会让血糖快速升高，随后胰岛素大量分泌，有些人会出现餐后反应性低血糖。反复发作要去查原因，别自己下结论。',
      src: '参考：餐后反应性低血糖研究综述'
    },
    {
      id: 'first-step',
      related: ['doctor', 'candy'],
      q: '突然心慌、手抖、出冷汗，怀疑低血糖，先做什么？',
      opts: ['先躺下，等它自己过去', '先吃一块巧克力', '能测就马上测血糖；清醒能吞咽时，按 15-15 原则补糖', '先加一次降糖药'],
      a: 2,
      why: '有条件先测血糖。清醒、能吞咽时，先吃 15 克快吸收碳水，15 分钟后复测；还低就再来一次。',
      src: '参考：CDC · NHS'
    },
    {
      id: 'chocolate',
      related: ['cake', 'candy'],
      q: '低血糖时，为什么巧克力、蛋糕不是首选？',
      opts: ['它们完全不含糖', '吃了会让血糖升得太快', '只能靠静脉注射才有效', '脂肪多，会拖慢糖分吸收'],
      a: 3,
      why: '救急要选吸收快的糖。巧克力、蛋糕脂肪多，升糖慢；糖块、葡萄糖片、含糖饮料或果汁更合适。',
      src: '参考：CDC 低血糖处理'
    },
    {
      id: 'unconscious',
      related: ['doctor'],
      q: '低血糖的人已经意识不清，旁人应该怎么做？',
      opts: ['不喂任何东西，让其侧卧，立即呼叫急救；有胰高血糖素且会用则按指导使用', '强行灌糖水', '往嘴里塞糖块', '等他自己睡醒'],
      a: 0,
      why: '意识不清时吞咽反射变差，强行喂食可能呛咳、窒息。应马上呼叫急救，让他侧卧；有胰高血糖素且会用，按急救指导使用。',
      src: '参考：NHS · ADA'
    },
    {
      id: 'rescue-sugar',
      related: ['candy', 'doctor'],
      q: '下面哪一组更适合用来救急低血糖？',
      opts: ['巧克力、奶油蛋糕', '无糖饼干、无糖口香糖', '葡萄糖片、糖块、含糖（不是无糖）饮料', '冰淇淋'],
      a: 2,
      why: '救急要快吸收，无糖食品不能把血糖拉起来。正在用阿卡波糖的人，补糖应选葡萄糖，具体听医生。',
      src: '参考：CDC · NHS'
    },
    {
      id: 'plate',
      related: ['veg', 'doctor'],
      q: '想让餐后血糖稳一点，一餐可以怎么摆？',
      opts: ['整餐都是米饭和面食', '一半非淀粉类蔬菜，四分之一蛋白质，四分之一主食', '只吃水果，不吃正餐', '只吃蔬菜，主食一口不碰'],
      a: 1,
      why: '蔬菜纤维多，和蛋白质、主食搭配着吃，餐后血糖通常更平稳。主食不是敌人，量和种类要合适。',
      src: '参考：CDC 糖尿病餐盘法'
    },
    {
      id: 'staple',
      related: ['veg'],
      q: '血糖高，主食是不是越少越好？',
      opts: ['是，最好一口主食都不吃', '只吃粗粮，量不用控制', '有降糖药兜底，主食可以随意吃', '不是。主食是碳水来源，吃太少也可能低血糖；关键在种类、份量和搭配'],
      a: 3,
      why: '主食吃得太少，尤其和胰岛素或促泌剂一起用时，可能低血糖。全谷杂豆可以替换一部分精制主食，但总量仍要控制。',
      src: '参考：NHS · CDC 糖尿病饮食'
    },
    {
      id: 'fruit',
      related: ['fruit'],
      q: '水果怎么吃更稳糖？',
      opts: ['榨成果汁，吸收更快', '选完整水果，控制份量，放在两餐之间或随餐', '水果不升糖，吃多少都行', '用水果代替降糖药'],
      a: 1,
      why: '完整水果保留了纤维，比果汁升糖慢；但水果也含碳水，要算进全天份量，不能代替药物。',
      src: '参考：CDC 糖尿病饮食'
    },
    {
      id: 'sweets-nuance',
      related: ['cake', 'candy', 'fruit', 'veg'],
      q: '游戏里把甜品、糖果叫“快糖刺客”，意思是？',
      opts: ['糖友一口都不能吃', '吃了就能降血糖', '它们升糖快，要少碰；真要吃，算进全天碳水并搭配，别自己加药', '标了“无糖”的甜品可以无限吃'],
      a: 2,
      why: '游戏为了好记，把甜品和糖果画成反派。现实里不是一口都不能吃，重点是总量、份量和用药、运动的匹配；“无糖”也不等于没热量、没碳水。',
      src: '参考：CDC 糖尿病饮食'
    },
    {
      id: 'meds',
      related: ['doctor'],
      q: '血糖降下来以后，可以自己停药或减药吗？',
      opts: ['可以，血糖正常就说明好了', '可以，吃甜食多就加药，吃少了就停药', '改吃保健品就行', '不可以。要和医生一起，根据血糖和用药情况调整'],
      a: 3,
      why: '降糖药和胰岛素的剂量要个体化调整。自己停药、减药或加药，都可能让血糖忽高忽低。',
      src: '参考：CDC 低血糖处理'
    }
  ];
  const QUESTIONS_BY_ID = Object.fromEntries(QUESTIONS.map(function (q) { return [q.id, q]; }));

  /* ---------- DOM ---------- */
  const $ = function (id) { return document.getElementById(id); };
  const body = document.body;
  const views = {
    home: $('viewHome'),
    game: $('viewGame'),
    result: $('viewResult'),
    quiz: $('viewQuiz'),
    quizResult: $('viewQuizResult')
  };
  const boardEl = $('board');
  const gameOverlayEl = $('gameOverlay');
  const modalEl = $('modal');
  const modalBackdropEl = $('modalBackdrop');
  const modalScrollEl = modalEl.querySelector('.modal-scroll');
  const modalSheetEl = $('modalSheet');
  const cursorEl = $('cursor');
  const liveEl = $('live');
  const toastEl = $('toast');
  const hudScoreEl = $('hudScore');
  const hudTimerEl = $('hudTimer');
  const hudComboEl = $('hudCombo');
  const timeBarEl = $('timeBar');
  const timerStatEl = hudTimerEl.closest('.hud-stat');
  const pauseTopBtn = $('btnPauseTop');
  const soundTopBtn = $('btnSoundTop');
  const bestScoreHomeEl = $('bestScoreHome');
  const resultRankEl = $('resultRank');
  const resultSubEl = $('resultSub');
  const resultScoreEl = $('resultScore');
  const resultStatsEl = $('resultStats');
  const resultReviewEl = $('resultReview');
  const reviewCountEl = $('reviewCount');
  const resultQrEl = $('resultQr');
  const resultUrlEl = $('resultUrl');
  const resultRecordEl = $('resultRecord');
  const quizBodyEl = $('quizBody');
  const quizProgressTextEl = $('quizProgressText');
  const quizProgressBarEl = $('quizProgressBar');
  const quizResultTitleEl = $('quizResultTitle');
  const quizResultScoreEl = $('quizResultScore');
  const quizResultNoteEl = $('quizResultNote');
  const quizResultReviewEl = $('quizResultReview');

  const state = {
    view: 'home',
    modalOpen: false,
    modalLocked: false,
    modalKind: '',
    modalOpener: null,
    cursorHideTimer: null,
    toastTimer: null,
    quizLockUntil: 0,
    game: null,
    quiz: null
  };

  function freshGame() {
    return {
      phase: 'idle',
      timeLeft: GAME_SECONDS,
      clock: 0,
      score: 0,
      combo: 0,
      maxCombo: 0,
      hits: 0,
      wrong: 0,
      missed: 0,
      cells: new Array(9).fill(null),
      bag: [],
      questionBag: [],
      askedIds: new Set(),
      lastQuizId: null,
      lastCell: -1,
      lastType: null,
      nextSpawnAt: 0,
      lastWholeSecond: GAME_SECONDS,
      answers: [],
      quiz: null,
      countdownTimers: [],
      rank: null,
      newRecord: false
    };
  }
  state.game = freshGame();

  /* ---------- helpers ---------- */
  function rand(min, max) { return min + Math.random() * (max - min); }
  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
    }
    return copy;
  }
  function letter(i) { return 'ABCD'[i] || ''; }
  function pad3(n) { return String(n).padStart(3, '0'); }
  function announce(text) { if (liveEl) liveEl.textContent = text; }
  function safeGet(key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } }
  function safeSet(key, value) { try { window.localStorage.setItem(key, value); } catch (e) { /* ignore */ } }
  function getBest() { const n = Number(safeGet(BEST_KEY)); return Number.isFinite(n) && n > 0 ? n : 0; }
  function saveBest(n) { safeSet(BEST_KEY, String(n)); }
  function updateBestDisplay() {
    const best = getBest();
    bestScoreHomeEl.textContent = best > 0 ? pad3(best) : '—';
  }
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () { toastEl.classList.remove('is-visible'); }, 1900);
  }

  /* ---------- audio (synthesized, no external files) ---------- */
  const sound = {
    ctx: null,
    master: null,
    on: safeGet(SOUND_KEY) !== 'off',
    init: function () {
      if (this.ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.36;
        this.master.connect(this.ctx.destination);
      } catch (e) {
        this.ctx = null; this.master = null; return false;
      }
      return true;
    },
    unlock: function () {
      if (!this.on || !this.init()) return;
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(function () {});
    },
    tone: function (o) {
      if (!this.on || !this.ctx) return;
      const now = this.ctx.currentTime + (o.delay || 0);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const dur = o.dur || 0.12;
      osc.type = o.type || 'sine';
      osc.frequency.setValueAtTime(o.freq || 440, now);
      if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), now + dur);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(o.vol || 0.1, now + Math.min(0.015, dur / 3));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain); gain.connect(this.master);
      osc.start(now); osc.stop(now + dur + 0.03);
    },
    noise: function (o) {
      if (!this.on || !this.ctx) return;
      const now = this.ctx.currentTime + (o.delay || 0);
      const dur = o.dur || 0.1;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource(); src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = o.freq || 800; filter.Q.value = 0.7;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(o.vol || 0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter); filter.connect(gain); gain.connect(this.master);
      src.start(now);
    },
    click: function () { this.tone({ freq: 620, to: 720, dur: 0.045, type: 'triangle', vol: 0.045 }); },
    whack: function (combo) {
      this.noise({ dur: 0.085, vol: 0.15, freq: 760 });
      this.tone({ freq: 150, to: 62, dur: 0.13, type: 'sine', vol: 0.17 });
      if (combo >= 3) this.tone({ freq: 520 + Math.min(combo, 8) * 38, dur: 0.07, type: 'triangle', vol: 0.045, delay: 0.04 });
    },
    miss: function () { this.tone({ freq: 290, to: 225, dur: 0.08, type: 'sine', vol: 0.05 }); },
    oops: function () {
      this.tone({ freq: 225, to: 155, dur: 0.18, type: 'sawtooth', vol: 0.055 });
      this.noise({ dur: 0.07, vol: 0.09, freq: 500, delay: 0.01 });
    },
    count: function (first) { this.tone({ freq: first ? 520 : 440, dur: 0.07, type: 'triangle', vol: 0.07 }); },
    start: function () {
      const self = this;
      [392, 523.25, 659.25, 783.99].forEach(function (f, i) { self.tone({ freq: f, dur: 0.14, type: 'triangle', vol: 0.075, delay: i * 0.065 }); });
    },
    tick: function () { this.tone({ freq: 920, dur: 0.035, type: 'square', vol: 0.022 }); },
    correct: function () {
      const self = this;
      [523.25, 659.25, 783.99].forEach(function (f, i) { self.tone({ freq: f, dur: 0.13, type: 'triangle', vol: 0.085, delay: i * 0.075 }); });
    },
    wrong: function () {
      const self = this;
      [246.94, 196].forEach(function (f, i) { self.tone({ freq: f, dur: 0.16, type: 'triangle', vol: 0.08, delay: i * 0.1 }); });
    },
    end: function () {
      this.tone({ freq: 196, dur: 0.55, type: 'sine', vol: 0.13 });
      this.tone({ freq: 293.66, dur: 0.72, type: 'triangle', vol: 0.055, delay: 0.08 });
      this.tone({ freq: 392, dur: 0.55, type: 'triangle', vol: 0.035, delay: 0.2 });
    }
  };

  function syncSoundUI() {
    body.dataset.sound = sound.on ? 'on' : 'off';
    soundTopBtn.setAttribute('aria-label', sound.on ? '关闭声音' : '打开声音');
    soundTopBtn.title = sound.on ? '关闭声音' : '打开声音';
  }
  sound.on = sound.on !== false;
  syncSoundUI();
  window.addEventListener('pointerdown', function () { sound.unlock(); }, { once: true, capture: true });
  window.addEventListener('keydown', function () { sound.unlock(); }, { once: true, capture: true });

  /* ---------- views / overlays ---------- */
  function showView(name) {
    state.view = name;
    body.dataset.view = name;
    Object.keys(views).forEach(function (key) { views[key].hidden = key !== name; });
    hideCursor();
    pauseTopBtn.hidden = name !== 'game';
    updatePauseButton();
    window.scrollTo(0, 0);
  }
  function renderOverlay(html) {
    gameOverlayEl.innerHTML = html;
    gameOverlayEl.hidden = false;
  }
  function hideOverlay() {
    gameOverlayEl.hidden = true;
    gameOverlayEl.innerHTML = '';
  }
  function updatePauseButton() {
    const paused = state.view === 'game' && state.game.phase === 'paused';
    pauseTopBtn.setAttribute('aria-label', paused ? '继续探案' : '暂停探案');
    pauseTopBtn.title = paused ? '继续探案' : '暂停探案';
    const label = pauseTopBtn.querySelector('.btn-label');
    if (label) label.textContent = paused ? '继续' : '暂停';
  }

  /* ---------- board ---------- */
  function buildBoard() {
    boardEl.innerHTML = '';
    state.game.cells = new Array(9).fill(null);
    for (let i = 0; i < 9; i++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.index = String(i);
      const q = document.createElement('span');
      q.className = 'cell-q';
      q.setAttribute('aria-hidden', 'true');
      q.textContent = '?';
      const code = document.createElement('span');
      code.className = 'cell-code';
      code.setAttribute('aria-hidden', 'true');
      code.textContent = CELL_CODES[i];
      cell.appendChild(q);
      cell.appendChild(code);
      boardEl.appendChild(cell);
    }
  }

  function currentTargets() {
    return state.game.cells.filter(Boolean);
  }

  function addCellNode(cell, className, html, life) {
    const node = document.createElement('span');
    node.className = className;
    node.innerHTML = html;
    cell.appendChild(node);
    setTimeout(function () { if (node.isConnected) node.remove(); }, life);
  }

  function addStamp(cell, text) {
    addCellNode(cell, 'cell-stamp', text, 660);
  }
  function addScorePop(cell, text) {
    addCellNode(cell, 'score-pop', text, 660);
  }
  function addMissPop(cell) {
    addCellNode(cell, 'miss-pop', '漏网', 660);
  }

  function dismissTarget(target, mode) {
    if (!target) return;
    target.dead = true;
    if (state.game.cells[target.cell] === target) state.game.cells[target.cell] = null;
    const el = target.el;
    el.style.pointerEvents = 'none';
    if (mode === 'hit' || mode === 'wrong') {
      el.classList.remove('is-up');
      el.classList.add(mode === 'hit' ? 'is-hit' : 'is-wrong');
      setTimeout(function () { if (el.isConnected) el.remove(); }, 250);
    } else {
      el.classList.remove('is-up');
      el.classList.add('is-down');
      setTimeout(function () { if (el.isConnected) el.remove(); }, 190);
    }
  }

  function spawnTarget(progress) {
    const g = state.game;
    const free = [];
    for (let i = 0; i < 9; i++) if (!g.cells[i]) free.push(i);
    if (!free.length) return;
    let pool = free;
    if (free.length > 1) pool = free.filter(function (i) { return i !== g.lastCell; });
    const cellIndex = pool[Math.floor(Math.random() * pool.length)];
    const cell = boardEl.children[cellIndex];
    if (!cell) return;

    if (!g.bag.length) g.bag = shuffle(TYPE_BAG);
    let type = g.bag.pop();
    if (type === g.lastType && g.bag.length) {
      const alt = g.bag[g.bag.length - 1];
      g.bag[g.bag.length - 1] = type;
      type = alt;
    }
    g.lastType = type;
    const item = ITEMS[type];
    const role = item.role;
    const isGood = role === 'good';

    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'target target--' + role;
    el.dataset.type = type;
    el.dataset.role = role;
    el.tabIndex = -1;
    el.setAttribute('aria-label', item.name + '，' + item.tag);
    el.style.setProperty('--tilt', rand(-2.1, 2.1).toFixed(2) + 'deg');
    el.innerHTML = '<span class="target-tag">' + item.tag + '</span><span class="target-art">' + SPRITES[type] + '</span><span class="target-name">' + item.name + '</span>';

    const dwellBase = isGood ? rand(0.98, 1.48) : rand(1.28, 1.88);
    const dwell = dwellBase * (1 - progress * 0.22);
    const target = {
      type: type,
      role: role,
      cell: cellIndex,
      el: el,
      expiresAt: g.clock + dwell,
      dead: false
    };
    g.cells[cellIndex] = target;
    g.lastCell = cellIndex;
    cell.appendChild(el);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (!target.dead && el.isConnected) el.classList.add('is-up');
      });
    });
  }

  function expireDueTargets() {
    const g = state.game;
    const due = [];
    for (let i = 0; i < 9; i++) {
      const t = g.cells[i];
      if (t && !t.dead && g.clock >= t.expiresAt) due.push(t);
    }
    due.forEach(function (t) { expireTarget(t); });
  }

  function expireTarget(target) {
    if (!target || target.dead) return;
    const g = state.game;
    const cell = boardEl.children[target.cell];
    const item = ITEMS[target.type];
    target.dead = true;
    if (item.role === 'bad') {
      g.missed += 1;
      g.combo = 0;
      updateHud();
      if (cell) {
        cell.classList.add('is-miss');
        setTimeout(function () { if (cell.isConnected) cell.classList.remove('is-miss'); }, 340);
        addMissPop(cell);
      }
      sound.miss();
      announce('漏掉' + item.name + '。');
    }
    dismissTarget(target, 'down');
  }

  function strikeTarget(target, pointerId) {
    const g = state.game;
    if (g.phase !== 'playing' || !target || target.dead) return;
    const cell = boardEl.children[target.cell];
    const item = ITEMS[target.type];
    sound.unlock();

    if (item.role === 'bad') {
      g.hits += 1;
      g.score += 10;
      g.combo += 1;
      if (g.combo > g.maxCombo) g.maxCombo = g.combo;
      addStamp(cell, '查获');
      addScorePop(cell, '+10');
      sound.whack(g.combo);
      dismissTarget(target, 'hit');
      updateHud();
      announce(item.name + '，查获。加 10 分。');
    } else {
      g.wrong += 1;
      g.combo = 0;
      addStamp(cell, '误伤');
      sound.oops();
      dismissTarget(target, 'wrong');
      updateHud();
      announce('误伤' + item.name + '。答一题再继续。');
      beginGameQuiz(target.type, pointerId);
    }
  }

  function updateHud() {
    const g = state.game;
    hudScoreEl.textContent = pad3(g.score);
    hudComboEl.textContent = '×' + g.combo;
    const timerText = String(Math.max(0, Math.ceil(g.timeLeft)));
    hudTimerEl.textContent = timerText;
    timeBarEl.style.width = Math.max(0, Math.min(100, (g.timeLeft / GAME_SECONDS) * 100)) + '%';
    timerStatEl.classList.toggle('is-low', g.timeLeft <= 5.05 && g.phase !== 'idle');
  }

  function updateTimerOnly() {
    const g = state.game;
    const seconds = Math.ceil(g.timeLeft);
    hudTimerEl.textContent = String(Math.max(0, seconds));
    timeBarEl.style.width = Math.max(0, Math.min(100, (g.timeLeft / GAME_SECONDS) * 100)) + '%';
    timerStatEl.classList.toggle('is-low', g.timeLeft <= 5.05);
    if (seconds !== g.lastWholeSecond) {
      if (seconds < g.lastWholeSecond && seconds <= 5 && seconds > 0) sound.tick();
      g.lastWholeSecond = seconds;
    }
  }

  /* ---------- game flow ---------- */
  function clearCountdownTimers() {
    const g = state.game;
    g.countdownTimers.forEach(function (id) { clearTimeout(id); });
    g.countdownTimers = [];
  }

  function cleanupGame() {
    clearCountdownTimers();
    hideOverlay();
    hideCursor();
    state.game.phase = 'idle';
    state.game.quiz = null;
    stopCursorStrike();
  }

  function startGame() {
    closeModal(true);
    cleanupGame();
    sound.unlock();
    state.game = freshGame();
    state.game.questionBag = shuffle(QUESTIONS.map(function (q) { return q.id; }));
    buildBoard();
    hudScoreEl.textContent = '000';
    hudComboEl.textContent = '×0';
    hudTimerEl.textContent = '30';
    timeBarEl.style.width = '100%';
    timerStatEl.classList.remove('is-low');
    hideOverlay();
    showView('game');
    updateHud();
    startCountdown();
  }

  function startCountdown() {
    const g = state.game;
    g.phase = 'countdown';
    clearCountdownTimers();
    const steps = [
      ['3', '准备探案'],
      ['2', '只敲甜品、糖果'],
      ['1', '放过蔬菜、水果、医生']
    ];
    steps.forEach(function (step, index) {
      g.countdownTimers.push(setTimeout(function () {
        if (state.view !== 'game' || g.phase !== 'countdown') return;
        renderOverlay('<div class="countdown"><strong>' + step[0] + '</strong><span>' + step[1] + '</span></div>');
        sound.count(index === 0);
      }, index * 660));
    });
    g.countdownTimers.push(setTimeout(function () {
      if (state.view !== 'game' || g.phase !== 'countdown') return;
      renderOverlay('<div class="countdown"><strong>查</strong><span>开始</span></div>');
      sound.start();
    }, 1980));
    g.countdownTimers.push(setTimeout(function () {
      if (state.view !== 'game' || g.phase !== 'countdown') return;
      hideOverlay();
      g.phase = 'playing';
      g.lastWholeSecond = Math.ceil(g.timeLeft);
      g.nextSpawnAt = 0.25;
      updatePauseButton();
      announce('开始。只敲甜品和糖果。');
    }, 2400));
  }

  function pauseGame(silent) {
    const g = state.game;
    if (g.phase !== 'playing') return;
    g.phase = 'paused';
    hideCursor();
    renderOverlay(
      '<div class="pause-card"><h3>探案暂停</h3><p>计时已经停住。想好了再回来，甜品和糖果不会跑。</p><div class="pause-actions"><button class="btn btn--primary" id="pauseResume" type="button">继续探案</button><button class="btn btn--ghost" id="pauseHome" type="button">回到封面</button></div></div>'
    );
    updatePauseButton();
    if (!silent) sound.click();
  }

  function resumeGame() {
    const g = state.game;
    if (g.phase !== 'paused') return;
    g.phase = 'playing';
    g.nextSpawnAt = Math.max(g.nextSpawnAt, g.clock + 0.22);
    hideOverlay();
    updatePauseButton();
    announce('继续探案。');
  }

  function endGame() {
    const g = state.game;
    if (g.phase === 'result' || g.phase === 'idle') return;
    clearCountdownTimers();
    g.phase = 'result';
    hideOverlay();
    hideCursor();
    g.cells.forEach(function (t) {
      if (t) {
        t.dead = true;
        if (t.el && t.el.isConnected) t.el.remove();
      }
    });
    g.cells = new Array(9).fill(null);
    g.countdownTimers = [];
    const previousBest = getBest();
    g.newRecord = g.score > previousBest && g.score > 0;
    if (g.score > previousBest) saveBest(g.score);
    g.rank = rankFor(g.score);
    sound.end();
    renderResult();
    showView('result');
    updateBestDisplay();
  }

  function rankFor(score) {
    if (score >= RANK_HIGH) return { title: '控糖名探', note: '眼准，手稳，题也答得上。快糖刺客遇上你，算是白跑一趟。' };
    if (score >= RANK_MID) return { title: '稳糖探员', note: '快糖和帮手已经分得清。再快一点，就能升名探。' };
    return { title: '见习探员', note: '线索有点花，但方向没错。再来一局，手会热起来。' };
  }

  /* ---------- in-game quiz ---------- */
  function pickGameQuestion(kind) {
    const g = state.game;
    let candidates = g.questionBag.filter(function (id) { return !g.askedIds.has(id); });
    if (!candidates.length) {
      g.askedIds.clear();
      g.questionBag = shuffle(QUESTIONS.map(function (q) { return q.id; }).filter(function (id) { return id !== g.lastQuizId; }));
      candidates = g.questionBag.slice();
    }
    const related = candidates.filter(function (id) { return QUESTIONS_BY_ID[id].related.indexOf(kind) !== -1; });
    const pool = related.length ? related : candidates;
    const id = pool[Math.floor(Math.random() * pool.length)];
    g.questionBag = g.questionBag.filter(function (x) { return x !== id; });
    g.askedIds.add(id);
    g.lastQuizId = id;
    return QUESTIONS_BY_ID[id];
  }

  function quizMarkup(q, options) {
    const selected = typeof options.selected === 'number' ? options.selected : null;
    const answered = !!options.answered;
    const correct = answered && selected === q.a;
    const buttons = q.opts.map(function (text, index) {
      let cls = 'quiz-option';
      if (answered) {
        if (index === q.a) cls += ' is-correct';
        else if (index === selected) cls += ' is-wrong';
        else cls += ' is-muted';
      }
      return '<button class="' + cls + '" type="button" data-option="' + index + '"' + (answered ? ' disabled' : '') + '><span class="quiz-letter">' + letter(index) + '</span><span>' + text + '</span></button>';
    }).join('');
    const explain = answered
      ? '<div class="quiz-explain"><span class="quiz-verdict' + (correct ? '' : ' is-bad') + '">' + (correct ? '答对了' : '答错了') + '</span><p>' + q.why + '</p><p class="quiz-source">' + q.src + '</p></div>' +
        '<button class="btn btn--primary quiz-continue" type="button" data-quiz-continue>' + (options.continueLabel || '继续') + '</button>'
      : '';
    return '<div class="quiz-card">' +
      '<div class="quiz-kicker"><span>' + (options.kicker || '答题') + '</span>' + (options.note ? '<span class="quiz-kicker-note">' + options.note + '</span>' : '') + '</div>' +
      '<h3 class="quiz-question">' + q.q + '</h3>' +
      '<div class="quiz-options" role="group" aria-label="选项">' + buttons + '</div>' +
      explain +
      '</div>';
  }

  function bindQuizControls(container, onAnswer, onContinue) {
    const optionButtons = container.querySelectorAll('.quiz-option:not(:disabled)');
    optionButtons.forEach(function (btn) {
      btn.addEventListener('click', function () { onAnswer(Number(btn.dataset.option)); });
    });
    const continueBtn = container.querySelector('[data-quiz-continue]');
    if (continueBtn) continueBtn.addEventListener('click', onContinue);
  }

  function beginGameQuiz(kind, pointerId) {
    const g = state.game;
    g.phase = 'quiz';
    g.quiz = {
      kind: kind,
      q: pickGameQuestion(kind),
      selected: null,
      answered: false
    };
    hideCursor();
    const show = function () {
      window.removeEventListener('pointerup', onPointerUp, true);
      window.removeEventListener('pointercancel', onPointerUp, true);
      // Let the browser finish dispatching the tail of the triggering tap/click
      // before the quiz sheet appears under the finger.
      setTimeout(openGameQuiz, 0);
    };
    const onPointerUp = function (event) {
      if (pointerId === undefined || event.pointerId === pointerId) show();
    };
    if (pointerId === undefined) { show(); return; }
    window.addEventListener('pointerup', onPointerUp, true);
    window.addEventListener('pointercancel', onPointerUp, true);
  }

  function openGameQuiz() {
    const g = state.game;
    if (g.phase !== 'quiz' || !g.quiz || state.modalOpen) return;
    state.modalOpener = document.activeElement;
    openModal('', { locked: true, kind: 'quiz' });
    state.quizLockUntil = performance.now() + 260;
    renderGameQuiz(true);
    hideCursor();
  }

  function renderGameQuiz(focusFirst) {
    const g = state.game;
    const qs = g.quiz;
    if (!qs) return;
    modalSheetEl.innerHTML = quizMarkup(qs.q, {
      kicker: '误伤「' + ITEMS[qs.kind].name + '」',
      note: '计时已暂停 · 答完再继续',
      selected: qs.selected,
      answered: qs.answered,
      continueLabel: '继续探案'
    });
    bindQuizControls(modalSheetEl, function (index) {
      if (qs.answered || performance.now() < state.quizLockUntil) return;
      qs.selected = index;
      qs.answered = true;
      const correct = index === qs.q.a;
      g.answers.push({ qid: qs.q.id, kind: qs.kind, selected: index, correct: correct });
      if (correct) sound.correct(); else sound.wrong();
      renderGameQuiz(false);
      focusModalControl('[data-quiz-continue]');
      announce(correct ? '答对了。' : '答错了。' + qs.q.why);
    }, closeGameQuiz);
    if (focusFirst) {
      const first = modalSheetEl.querySelector('.quiz-option');
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 40);
    }
  }

  function closeGameQuiz() {
    const g = state.game;
    if (g.phase !== 'quiz') return;
    g.quiz = null;
    closeModal(true);
    g.phase = 'playing';
    g.nextSpawnAt = Math.max(g.nextSpawnAt, g.clock + 0.2);
    updatePauseButton();
    announce('继续探案。');
  }

  /* ---------- modal ---------- */
  const CLOSE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';

  function openModal(content, options) {
    options = options || {};
    state.modalOpener = document.activeElement;
    modalSheetEl.innerHTML = '';
    if (options.close) {
      const btn = document.createElement('button');
      btn.className = 'modal-close';
      btn.type = 'button';
      btn.setAttribute('aria-label', '关闭');
      btn.dataset.closeModal = 'true';
      btn.innerHTML = CLOSE_ICON;
      modalSheetEl.appendChild(btn);
    }
    if (typeof content === 'string' && content) {
      modalSheetEl.insertAdjacentHTML('beforeend', content);
    } else if (content && content.nodeType === 1) {
      modalSheetEl.appendChild(content);
    }
    modalScrollEl.classList.toggle('is-wide', !!options.wide);
    modalEl.hidden = false;
    state.modalOpen = true;
    state.modalLocked = !!options.locked;
    state.modalKind = options.kind || '';
    body.classList.add('modal-open');
    modalScrollEl.scrollTop = 0;
    if (!options.locked && !modalSheetEl.hasAttribute('aria-label')) {
      modalSheetEl.setAttribute('aria-label', options.label || '线索卡');
    }
    if (!options.locked) modalSheetEl.removeAttribute('aria-label');
    if (options.locked) modalSheetEl.setAttribute('aria-label', options.label || '答题');
    setTimeout(function () {
      const focusTarget = options.locked
        ? modalSheetEl.querySelector('.quiz-option')
        : modalSheetEl.querySelector(options.focusSelector || 'button, a');
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    }, 50);
  }

  function focusModalControl(selector) {
    const el = modalSheetEl.querySelector(selector);
    if (el) el.focus({ preventScroll: true });
  }

  function closeModal(force) {
    if (!state.modalOpen) return;
    if (state.modalLocked && !force) return;
    modalEl.hidden = true;
    state.modalOpen = false;
    state.modalLocked = false;
    state.modalKind = '';
    body.classList.remove('modal-open');
    modalSheetEl.innerHTML = '';
    modalSheetEl.removeAttribute('aria-label');
    modalScrollEl.classList.remove('is-wide');
    if (state.modalOpener && typeof state.modalOpener.focus === 'function' && document.contains(state.modalOpener)) {
      try { state.modalOpener.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
    state.modalOpener = null;
  }

  function openHandbookModal() {
    if (state.view === 'game') {
      const phase = state.game.phase;
      if (phase === 'countdown') { showToast('倒计时马上开始，先专心探案'); return; }
      if (phase === 'playing') pauseGame(true);
    }
    const tpl = document.getElementById('tplHandbook');
    const fragment = tpl.content.cloneNode(true);
    const wrap = document.createElement('div');
    wrap.appendChild(fragment);
    openModal(wrap.firstElementChild, { close: true, wide: true, kind: 'handbook', label: '线索卡', focusSelector: '[data-close-modal]' });
    modalSheetEl.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () { closeModal(); });
    });
  }

  modalBackdropEl.addEventListener('click', function () { if (!state.modalLocked) closeModal(); });
  modalEl.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !state.modalLocked) { closeModal(); return; }
    if (e.key !== 'Tab') return;
    const focusable = Array.from(modalSheetEl.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')).filter(function (el) { return el.offsetParent !== null; });
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
  });
  modalSheetEl.addEventListener('click', function (e) {
    if (e.target.closest('[data-close-modal]')) closeModal();
  });

  /* ---------- result ---------- */
  function renderReview(container, answers) {
    if (!answers.length) {
      container.innerHTML = '<p class="review-empty">本轮没有触发答题。想多练几题，去「12 题自测」。</p>';
      return;
    }
    container.innerHTML = answers.map(function (answer) {
      const q = QUESTIONS_BY_ID[answer.qid];
      const correct = answer.selected === q.a;
      const selectedText = q.opts[answer.selected];
      const correctText = q.opts[q.a];
      return '<details class="review-item"' + (correct ? '' : ' open') + '>' +
        '<summary><span class="review-mark' + (correct ? '' : ' is-bad') + '">' + (correct ? '✓' : '✕') + '</span>' +
        '<span class="review-main"><span class="review-q">' + q.q + '</span>' +
        '<span class="review-ans">你选：' + letter(answer.selected) + '. ' + selectedText + (correct ? '' : ' · 正确：' + letter(q.a) + '. ' + correctText) + '</span></span></summary>' +
        '<div class="review-body"><p>' + q.why + '</p><p class="review-source">' + q.src + '</p></div>' +
        '</details>';
    }).join('');
  }

  function dedupeAnswers(answers) {
    const seen = new Map();
    answers.forEach(function (answer) { seen.set(answer.qid, answer); });
    return Array.from(seen.values());
  }

  function renderResult() {
    const g = state.game;
    const correct = g.answers.filter(function (a) { return a.correct; }).length;
    const total = g.answers.length;
    const pct = total ? Math.round((correct / total) * 100) : null;
    resultRankEl.textContent = g.rank.title;
    resultSubEl.textContent = g.rank.note;
    resultScoreEl.textContent = String(g.score);
    resultRecordEl.hidden = !g.newRecord;
    resultStatsEl.innerHTML =
      '<div class="stat"><span class="stat-label">查获快糖</span><span class="stat-value">' + g.hits + '<small>个</small></span></div>' +
      '<div class="stat"><span class="stat-label">误伤帮手</span><span class="stat-value">' + g.wrong + '<small>次</small></span></div>' +
      '<div class="stat"><span class="stat-label">漏网快糖</span><span class="stat-value">' + g.missed + '<small>个</small></span></div>' +
      '<div class="stat"><span class="stat-label">答题正确率</span><span class="stat-value">' + (total ? pct + '%' : '—') + '<small>' + (total ? correct + '/' + total + ' 题' : '未触发') + '</small></span></div>';
    const unique = dedupeAnswers(g.answers);
    reviewCountEl.textContent = total ? (unique.length + ' 道题 · 最高连击 ×' + g.maxCombo) : (g.maxCombo ? '最高连击 ×' + g.maxCombo : '');
    renderReview(resultReviewEl, unique);
    renderQr();
  }

  function shareUrl() {
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      return location.origin + location.pathname;
    }
    return PUBLIC_URL;
  }

  function renderQr() {
    if (typeof qrcode !== 'function') { resultQrEl.textContent = '二维码生成失败'; return; }
    try {
      const url = shareUrl();
      resultUrlEl.textContent = url.replace(/^https?:\/\//, '');
      const qr = qrcode(0, 'M');
      qr.addData(url);
      qr.make();
      resultQrEl.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
      const svg = resultQrEl.querySelector('svg');
      if (svg) {
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', '二维码：扫码打开血糖探案游戏');
      }
    } catch (e) {
      resultQrEl.textContent = '二维码生成失败';
    }
  }

  function copyShareUrl() {
    const url = shareUrl();
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(function () { showToast('链接已复制'); }).catch(function () { fallbackCopy(url); });
    } else {
      fallbackCopy(url);
    }
  }
  function fallbackCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      showToast(ok ? '链接已复制' : '复制失败，请手动复制地址');
    } catch (e) {
      showToast('复制失败，请手动复制地址');
    }
  }

  /* ---------- standalone quiz ---------- */
  function startQuizMode() {
    cleanupGame();
    closeModal(true);
    sound.unlock();
    state.quiz = {
      order: shuffle(QUESTIONS.map(function (q) { return q.id; })),
      index: 0,
      selected: null,
      answered: false,
      answers: []
    };
    showView('quiz');
    renderStandaloneQuiz();
    announce('笔试开始。');
  }

  function renderStandaloneQuiz() {
    const qs = state.quiz;
    const total = qs.order.length;
    const q = QUESTIONS_BY_ID[qs.order[qs.index]];
    quizProgressTextEl.textContent = (qs.index + 1) + ' / ' + total;
    quizProgressBarEl.style.width = ((qs.index + 1) / total * 100) + '%';
    quizBodyEl.innerHTML = quizMarkup(q, {
      kicker: '第 ' + (qs.index + 1) + ' 题',
      note: '共 ' + total + ' 题',
      selected: qs.selected,
      answered: qs.answered,
      continueLabel: qs.index === total - 1 ? '看笔试结果' : '下一题'
    });
    bindQuizControls(quizBodyEl, function (index) {
      if (qs.answered) return;
      qs.selected = index;
      qs.answered = true;
      const correct = index === q.a;
      qs.answers.push({ qid: q.id, selected: index, correct: correct });
      if (correct) sound.correct(); else sound.wrong();
      renderStandaloneQuiz();
      const cont = quizBodyEl.querySelector('[data-quiz-continue]');
      if (cont) cont.focus({ preventScroll: true });
      announce(correct ? '答对了。' : '答错了。' + q.why);
    }, function () {
      if (!qs.answered) return;
      if (qs.index >= total - 1) {
        renderQuizResult();
        showView('quizResult');
        return;
      }
      qs.index += 1;
      qs.selected = null;
      qs.answered = false;
      renderStandaloneQuiz();
      window.scrollTo(0, 0);
    });
  }

  function renderQuizResult() {
    const answers = state.quiz.answers;
    const total = state.quiz.order.length;
    const correct = answers.filter(function (a) { return a.correct; }).length;
    quizResultScoreEl.textContent = String(correct);
    let title = '再翻一遍线索卡';
    let note = '先把错题解析看一遍，再回去翻线索卡。';
    if (correct === total) { title = '满分名探'; note = '全对。线索卡可以收起来了，去现场验验手速。'; }
    else if (correct >= 9) { title = '笔试通过'; note = '底子很稳。把错题看一眼，就可以上场了。'; }
    else if (correct >= 6) { title = '还差一点'; note = '方向是对的，把错题里的条件再对一遍。'; }
    quizResultTitleEl.textContent = title;
    quizResultNoteEl.textContent = note;
    const wrongs = answers.filter(function (a) { return !a.correct; });
    if (!wrongs.length) {
      quizResultReviewEl.innerHTML = '<p class="review-empty">12 题全对。没有错题需要复盘。</p>';
    } else {
      quizResultReviewEl.innerHTML = wrongs.map(function (answer) {
        const q = QUESTIONS_BY_ID[answer.qid];
        return '<details class="review-item" open>' +
          '<summary><span class="review-mark is-bad">✕</span>' +
          '<span class="review-main"><span class="review-q">' + q.q + '</span>' +
          '<span class="review-ans">你选：' + letter(answer.selected) + '. ' + q.opts[answer.selected] + ' · 正确：' + letter(q.a) + '. ' + q.opts[q.a] + '</span></span></summary>' +
          '<div class="review-body"><p>' + q.why + '</p><p class="review-source">' + q.src + '</p></div>' +
          '</details>';
      }).join('');
    }
  }

  /* ---------- cursor ---------- */
  function showCursorAt(x, y, striking) {
    cursorEl.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    cursorEl.classList.add('is-visible');
    cursorEl.classList.toggle('is-striking', !!striking);
  }
  function hideCursor() {
    cursorEl.classList.remove('is-visible', 'is-striking');
  }
  function stopCursorStrike() {
    cursorEl.classList.remove('is-striking');
  }
  function flashCursorAt(x, y) {
    showCursorAt(x, y, true);
    clearTimeout(state.cursorHideTimer);
    state.cursorHideTimer = setTimeout(function () { hideCursor(); }, 190);
  }

  cursorEl.innerHTML = CURSOR_SVG;

  /* ---------- input ---------- */
  boardEl.addEventListener('pointerdown', function (e) {
    if (state.game.phase !== 'playing') return;
    const targetEl = e.target.closest('.target');
    const cellEl = e.target.closest('.cell');
    if (e.pointerType !== 'touch') {
      showCursorAt(e.clientX, e.clientY, true);
    } else {
      flashCursorAt(e.clientX, e.clientY);
    }
    if (!targetEl || !cellEl) return;
    e.preventDefault();
    const target = state.game.cells[Number(cellEl.dataset.index)];
    if (target && target.el === targetEl) strikeTarget(target, e.pointerId);
  });
  boardEl.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    if (state.game.phase !== 'playing') return;
    showCursorAt(e.clientX, e.clientY, cursorEl.classList.contains('is-striking'));
  });
  boardEl.addEventListener('pointerleave', function (e) {
    if (e.pointerType === 'touch') return;
    hideCursor();
  });
  window.addEventListener('pointerup', function () { cursorEl.classList.remove('is-striking'); });
  window.addEventListener('pointercancel', function () { cursorEl.classList.remove('is-striking'); });
  window.addEventListener('blur', function () { cursorEl.classList.remove('is-striking'); });

  window.addEventListener('keydown', function (e) {
    if (state.view !== 'game' || state.game.phase !== 'playing') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key >= '1' && e.key <= '9') {
      const index = Number(e.key) - 1;
      const cell = boardEl.children[index];
      const target = state.game.cells[index];
      if (!cell) return;
      e.preventDefault();
      const rect = cell.getBoundingClientRect();
      flashCursorAt(rect.left + rect.width / 2, rect.top + rect.height * 0.45);
      if (target) strikeTarget(target);
    }
  });

  gameOverlayEl.addEventListener('click', function (e) {
    if (e.target.closest('#pauseResume')) { sound.click(); resumeGame(); return; }
    if (e.target.closest('#pauseHome')) { sound.click(); cleanupGame(); goHome(); }
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && state.view === 'game' && state.game.phase === 'playing') pauseGame(true);
  });

  /* ---------- navigation / bindings ---------- */
  function goHome() {
    cleanupGame();
    closeModal(true);
    showView('home');
    updateBestDisplay();
  }

  function handleBrandHome() {
    if (state.modalOpen) return;
    if (state.view === 'game') {
      const p = state.game.phase;
      if (p === 'playing' || p === 'paused' || p === 'countdown') {
        if (!window.confirm('本局还没结束，确定回到封面吗？')) return;
      }
    }
    if (state.view === 'quiz' && state.quiz && state.quiz.answers.length) {
      if (!window.confirm('笔试还没做完，确定离开吗？')) return;
    }
    goHome();
  }

  function handlePauseClick() {
    if (state.view !== 'game') return;
    if (state.game.phase === 'playing') pauseGame(false);
    else if (state.game.phase === 'paused') resumeGame();
  }

  function toggleSound() {
    sound.on = !sound.on;
    safeSet(SOUND_KEY, sound.on ? 'on' : 'off');
    syncSoundUI();
    if (sound.on) { sound.unlock(); sound.click(); }
  }

  function handleStart() {
    sound.unlock();
    state.game.phase = 'idle';
    startGame();
  }

  $('brandHome').addEventListener('click', handleBrandHome);
  $('btnStart').addEventListener('click', handleStart);
  $('btnReplay').addEventListener('click', handleStart);
  $('btnQuizMode').addEventListener('click', startQuizMode);
  $('btnQuizFromResult').addEventListener('click', startQuizMode);
  $('btnQuizAgain').addEventListener('click', startQuizMode);
  $('btnQuizToGame').addEventListener('click', handleStart);
  $('btnQuizHome').addEventListener('click', goHome);
  $('btnQuizExit').addEventListener('click', goHome);
  $('btnHomeFromResult').addEventListener('click', goHome);
  $('btnHandbookTop').addEventListener('click', openHandbookModal);
  $('btnHandbookHome').addEventListener('click', openHandbookModal);
  pauseTopBtn.addEventListener('click', handlePauseClick);
  soundTopBtn.addEventListener('click', toggleSound);
  $('btnCopy').addEventListener('click', copyShareUrl);
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-close-modal]')) closeModal();
  });

  /* ---------- main loop ---------- */
  let lastFrame = performance.now();
  function loop(now) {
    const dt = Math.min((now - lastFrame) / 1000, 0.06);
    lastFrame = now;
    const g = state.game;
    if (state.view === 'game' && g.phase === 'playing') {
      g.clock += dt;
      g.timeLeft = Math.max(0, g.timeLeft - dt);
      updateTimerOnly();
      if (g.timeLeft <= 0) {
        endGame();
      } else {
        const progress = 1 - g.timeLeft / GAME_SECONDS;
        const active = currentTargets().length;
        if (g.clock >= g.nextSpawnAt && active < MAX_ACTIVE) {
          spawnTarget(progress);
          g.nextSpawnAt = g.clock + rand(0.46, 0.78) * (1 - progress * 0.25);
        }
        expireDueTargets();
      }
    }
    requestAnimationFrame(loop);
  }

  /* ---------- init ---------- */
  updateBestDisplay();
  updatePauseButton();
  requestAnimationFrame(loop);
})();
