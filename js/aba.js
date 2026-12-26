/* Тракторёнок — ABA-движок: дискретные пробы, иерархия подсказок, безошибочное обучение,
   жетоны, график подкрепления, мастерство (80% без подсказок в 3 сессиях подряд). */
(function (T) {
  'use strict';

  // Ступени угасания подсказки: 0 — сразу, 1 — через 3 с, 2 — через 5 с, 3 — без подсказки
  const STAGE_DELAY = [0, 3000, 5000, null];
  const STEP_MS = 3000;            // шаг между уровнями иерархии подсказок
  const MASTER_PCT = 0.8, MASTER_SESSIONS = 3, MIN_TRIALS = 5;

  T.SKILL_LABELS = {
    name_call: 'Отклик на имя',
    whois_1: '«Кто это?» 1 — фото к фото',
    whois_2: '«Кто это?» 2 — имя к фото',
    whois_3: '«Кто это?» 3 — разные фото (обобщение)',
    whois_4: '«Кто это?» 4 — голос к фото',
    whois_5: '«Кто это?» 5 — называет сам',
    traffic_stop: 'Светофор: стоп по красному',
    traffic_wait: 'Светофор: ожидание',
    traffic_go: 'Светофор: поехали по зелёному',
    day_steps: 'Мой день: шаги выполнены',
    family_say: 'Моя семья: назвал(а) родственника',
    animal_sound: 'Животные: кто как говорит',
    animal_name: 'Животные: где … (по названию)',
    colors_match: 'Цвета: найти такой же',
    colors_name: 'Цвета: где красный…',
    puzzle: 'Пазл собран',
    peek: 'Кто в домике: открыл(а) дверь',
    dress_color: 'Принцесса: платье нужного цвета',
    dress_item: 'Принцесса: надень корону / бусы…',
    tea_give: 'Чаепитие: дай кукле / мишке',
    bed_seq: 'Спокойной ночи: порядок действий',
    feed_food: 'Покорми зверят: кто что ест',
    car_name: 'Машинки: где пожарная / скорая…',
    car_sound: 'Машинки: кто так гудит',
    shape_match: 'Фигуры: найди такую же',
    count_n: 'Счёт: сколько (1–5)',
    count_give: 'Счёт: дай столько',
    memory_pairs: 'Найди пару (память)',
    imitate: 'Повторяй за мной (подражание)',
    feel_face: 'Чувства: где радость / грусть…',
    feel_photo: 'Чувства: лица родных',
    feel_why: 'Чувства: что чувствует и почему',
    sort_color: 'Разложи: по цвету',
    sort_kind: 'Разложи: по группам (еда, звери…)',
    size_big: 'Большой — маленький',
    size_many: 'Много — мало',
    size_tall: 'Высокий — низкий',
    shadow_far: 'Чья тень: разные фигуры',
    shadow_near: 'Чья тень: похожие фигуры',
    pattern_ab: 'Паровозик: чередование АБ',
    pattern_aab: 'Паровозик: чередование ААБ / АББ',
    pattern_abc: 'Паровозик: чередование АБВ',
    letter_match: 'Буквы: найти такую же',
    letter_name: 'Буквы: где буква …',
    letter_first: 'Буквы: с какой буквы слово',
    name_build: 'Буквы: собрать своё имя',
    seq_order: 'Что сначала, что потом',
    trace: 'Дорожки: ведёт пальцем до конца',
    build_copy: 'Постройка по образцу',
    music_repeat: 'Музыка: повторить мелодию',
    breath: 'Спокойное дыхание',
    draw_make: 'Нарисовано рисунков',
    paint_make: 'Раскрашено картинок',
    story_make: 'Записано страниц историй'
  };
  /** Не проверка, а творчество или рутина: считаем, сколько раз, без процентов и «освоен» */
  T.isCount = id => /^(draw_make|paint_make|story_make|breath|day_steps|social_)/.test(id);
  T.skillLabel = id => {
    if (T.SKILL_LABELS[id]) return T.SKILL_LABELS[id];
    const so = /^social_(.+)$/.exec(id);
    if (so) { const r = (T.SOCIAL || []).find(x => x.id === so[1]); return 'История: ' + (r ? r.name : so[1]); }
    const m = /^(req|real)_(.+)$/.exec(id);
    if (m) { const r = T.REQUESTS.find(x => x.id === m[2]); return (m[1] === 'req' ? 'Просьба в игре: ' : 'Просьба в жизни: ') + (r ? r.text : m[2]); }
    return id;
  };

  const aba = T.aba = {};
  /** Сколько раз делал всего (для творчества) */
  aba.times = id => { const s = T.progress.skills[id]; return s ? (s.history || []).reduce((q, h) => q + h.n, 0) + (s.cur ? s.cur.n : 0) : 0; };
  T.session = { id: Date.now(), start: Date.now(), trials: 0, warned: false };

  aba.skill = function (id) {
    const sk = T.progress.skills;
    if (!sk[id]) sk[id] = { stage: 0, nChoices: 2, run: 0, run3: 0, errs: 0, msStreak: 0, mastered: false, history: [], cur: null, sinceToken: 0, waitIdx: 0 };
    const s = sk[id];
    if (!s.cur || s.cur.sid !== T.session.id) {
      if (s.cur && s.cur.sid !== T.session.id) finalize(id, s);
      s.cur = { sid: T.session.id, date: T.today(), n: 0, ok: 0, okNoPrompt: 0, prompts: 0 };
    }
    return s;
  };

  /** Итог сессии по навыку: % без подсказок → серия → мастерство */
  function finalize(id, s) {
    const c = s.cur; if (!c || !c.n) { s.cur = null; return; }
    const pct = c.okNoPrompt / c.n;
    s.history.push({ date: c.date, n: c.n, ok: c.ok, okNoPrompt: c.okNoPrompt, prompts: c.prompts, pct: Math.round(pct * 100) });
    if (s.history.length > 60) s.history.shift();
    if (c.n >= MIN_TRIALS && !T.isCount(id)) {
      if (pct >= MASTER_PCT) s.msStreak++; else s.msStreak = 0;
      if (s.msStreak >= MASTER_SESSIONS) s.mastered = true;
    }
    s.cur = null;
  }

  /** Подвести итоги всех навыков (конец сессии или следующий запуск) */
  aba.endSession = async function () {
    const sk = T.progress.skills;
    let trials = 0;
    for (const id in sk) { if (sk[id].cur) { trials += sk[id].cur.n; finalize(id, sk[id]); } }
    if (trials) T.progress.sessions.push({ start: T.session.start, end: Date.now(), trials });
    if (T.progress.sessions.length > 200) T.progress.sessions.shift();
    await T.saveProgress();
    T.session = { id: Date.now(), start: Date.now(), trials: 0, warned: false };
  };
  aba.rollover = function () { const sk = T.progress.skills; for (const id in sk) if (sk[id].cur) finalize(id, sk[id]); };

  /** Запись результата пробы + изменение ступени подсказки */
  aba.record = function (id, r) {
    const s = aba.skill(id);
    const c = s.cur;
    c.n++; T.session.trials++;
    if (r.errors === 0) c.ok++;
    const independent = r.errors === 0 && r.level === 0;
    if (independent) c.okNoPrompt++;
    c.prompts += r.level > 0 ? 1 : 0;

    if (r.errors === 0 && r.level <= 1) {
      if (s.stage === 0) { s.run++; if (s.run >= 3) { s.stage = 1; s.run = 0; } }
      else if (independent) {
        s.run++; s.errs = 0;
        if (s.stage < 3 && s.run >= 3) { s.stage++; s.run = 0; }
        else if (s.stage === 3) {
          s.run3++;
          const max = Math.max(2, Math.min(4, T.settings.choicesMax || 4));
          if (s.run3 >= 5 && s.nChoices < max) { s.nChoices++; s.run3 = 0; s.stage = 1; s.run = 0; }
        }
      }
    } else {
      s.run = 0; s.run3 = 0; s.errs++;
      if (s.errs >= 2) { s.stage = Math.max(0, s.stage - 1); s.errs = 0; }
    }
    T.saveProgress();
    return { independent };
  };

  /** Решение о жетоне: сначала за каждый ответ, потом через раз, на освоенных — нерегулярно */
  aba.tokenDue = function (id, r) {
    const s = aba.skill(id);
    const good = r.errors === 0 && (r.level === 0 || s.stage === 0 || r.level <= 1 && s.stage <= 1);
    if (!good) return false;
    s.sinceToken = (s.sinceToken || 0) + 1;
    let due;
    if (s.mastered) due = s.sinceToken >= 4 || Math.random() < 1 / 3;        // переменный ~VR3
    else if (s.stage >= 3) due = s.sinceToken >= 2;                           // через раз
    else due = true;                                                          // за каждый
    if (due) s.sinceToken = 0;
    return due;
  };

  /** Похвала + (возможно) жетон. fromEl — откуда «вылетает» колесо */
  aba.reinforce = async function (id, r, fromEl) {
    if (aba.tokenDue(id, r)) { T.sfx.yay(); await T.tokens.add(fromEl); }
    else { T.sfx.chime(); }
  };

  // ---------------- Подсказки ----------------
  /**
   * p = { pulse: [el], arrow: el, hand: el, handTo: el (если перетаскивание) }
   */
  class Prompter {
    constructor(p) { this.p = p || {}; this.timers = []; this.nodes = []; this.pulsed = []; this.level = 0; }
    pulse() {
      for (const e of (this.p.pulse || [])) if (e) { e.classList.add('prompt-pulse'); this.pulsed.push(e); }
    }
    arrow() {
      const e = this.p.arrow || (this.p.pulse || [])[0]; if (!e) return;
      const r = e.getBoundingClientRect();
      const a = T.el('div', { class: 'prompt-arrow', html: T.art.arrowDown() });
      a.style.left = (r.left + r.width / 2) + 'px';
      a.style.top = Math.max(4, r.top - 118) + 'px';
      document.body.appendChild(a); this.nodes.push(a);
    }
    hand() {
      const from = this.p.hand || this.p.arrow || (this.p.pulse || [])[0]; if (!from) return;
      const r = from.getBoundingClientRect();
      const h = T.el('div', { class: 'prompt-hand', html: T.art.hand() });
      const x = r.left + r.width / 2 - 40, y = r.top + r.height / 2 - 10;
      h.style.left = x + 'px'; h.style.top = y + 'px';
      if (this.p.handTo) {
        const t = this.p.handTo.getBoundingClientRect();
        h.style.setProperty('--dx', (t.left + t.width / 2 - 40 - x) + 'px');
        h.style.setProperty('--dy', (t.top + t.height / 2 - 10 - y) + 'px');
        h.classList.add('drag');
      } else h.classList.add('tap');
      document.body.appendChild(h); this.nodes.push(h);
    }
    /** запускает иерархию; onLevel(уровень 1..3), onAuto() — уровень 4 */
    run(onLevel, onAuto) {
      const steps = [() => this.pulse(), () => this.arrow(), () => this.hand()];
      let i = 0;
      const next = () => {
        if (i < steps.length) { steps[i](); i++; this.level = i; onLevel(i); this.timers.push(setTimeout(next, STEP_MS)); }
        else { this.level = 4; onAuto(); }
      };
      next();
    }
    stop() {
      this.timers.forEach(clearTimeout); this.timers = [];
      this.pulsed.forEach(e => e.classList.remove('prompt-pulse')); this.pulsed = [];
      this.nodes.forEach(n => n.remove()); this.nodes = [];
    }
  }
  T.Prompter = Prompter;

  /**
   * Одна дискретная проба: инструкция → ответ → последствие → пауза.
   * o = {
   *   ctx, skill,
   *   instruct: async (attempt) => {},         // произнести инструкцию
   *   prompts: () => ({pulse, arrow, hand, handTo}),
   *   bind: (respond) => unbind,               // слушать ответ ребёнка; respond(ok:boolean, el)
   *   onCorrect: async (el, auto) => {},       // анимация успеха
   *   onWrong: async (el) => {},               // «трактор думает»
   *   autoDo: async () => {},                  // показать правильный ответ самим
   *   noToken: bool, tokenFrom: () => el
   * }
   * Возвращает {errors, level, independent}
   */
  aba.trial = async function (o) {
    const ctx = o.ctx;
    const s = aba.skill(o.skill);
    let errors = 0, level = 0, autos = 0;
    let forceNow = false;
    for (let attempt = 0; ; attempt++) {
      await ctx.w(o.instruct(attempt));
      const delay = forceNow || errors > 0 ? 0 : STAGE_DELAY[s.stage];
      const pr = new Prompter(o.prompts ? o.prompts() : {});
      const res = await ctx.w(new Promise(resolve => {
        let done = false, unbind = null; const tids = [];
        const finish = v => { if (done) return; done = true; tids.forEach(clearTimeout); pr.stop(); if (unbind) unbind(); resolve(v); };
        unbind = o.bind((ok, el) => finish({ ok, el }));
        ctx.onKill(() => finish({ killed: true }));
        const hier = () => pr.run(l => { level = Math.max(level, l); }, () => finish({ auto: true }));
        if (delay === null) {
          // подсказки нет: через 10 с мягко повторяем инструкцию, ещё через 10 с — подсказка
          tids.push(setTimeout(() => { if (!done) o.instruct(attempt + 1); }, 10000));
          tids.push(setTimeout(() => { if (!done) hier(); }, 20000));
        } else tids.push(setTimeout(() => { if (!done) hier(); }, delay));
      }));
      if (res.killed) throw new T.Abort();
      if (res.auto) {
        // автоматический ответ с повтором
        level = 4; autos++;
        if (o.autoDo) await ctx.w(o.autoDo());
        await ctx.w(o.onCorrect(null, true));
        if (autos >= 2 || o.repeatAfterAuto === false) break;
        forceNow = true;
        await ctx.sleep(900);
        if (o.reset) await ctx.w(Promise.resolve(o.reset()));   // вернуть сцену для повтора
        continue;
      }
      if (res.ok) { await ctx.w(o.onCorrect(res.el, false)); break; }
      // ошибка — без негатива
      errors++;
      T.sfx.neutral();
      if (o.onWrong) await ctx.w(o.onWrong(res.el));
      await ctx.sleep(500);
    }
    const r = { errors, level };
    const rec = aba.record(o.skill, r);
    r.independent = rec.independent;
    if (!o.noToken && level < 4) await ctx.w(aba.reinforce(o.skill, r, o.tokenFrom ? o.tokenFrom() : null));
    else if (level >= 4) T.sfx.chime();
    await ctx.sleep(T.rand(1000, 2000));   // межпробная пауза 1–2 с
    return r;
  };

  /** Выбор навыка/уровня с перемешиванием освоенного и нового ~30/70 */
  aba.pickLevel = function (ids) {
    const notMastered = ids.filter(id => !aba.skill(id).mastered);
    const mastered = ids.filter(id => aba.skill(id).mastered);
    if (!notMastered.length) return T.pick(ids);
    if (mastered.length && Math.random() < 0.3) return T.pick(mastered);
    return notMastered[0];
  };

  // ---------------- Жетоны ----------------
  T.tokens.goal = () => Math.max(3, Math.min(10, T.settings.tokenGoal || 5));
  T.tokens.full = () => T.tokens.count >= T.tokens.goal();
  T.tokens.render = function () {
    const bar = T.$('#tokenBar'); if (!bar) return;
    bar.innerHTML = '';
    const g = T.tokens.goal();
    for (let i = 0; i < g; i++) {
      bar.appendChild(T.el('div', { class: 'slot', html: i < T.tokens.count ? (i % 2 ? T.art.nut() : T.art.wheelToken()) : T.art.emptySlot() }));
    }
    const rw = T.REWARDS.find(r => r.id === T.app.rewardChoice) || T.REWARDS[0];
    bar.appendChild(T.el('div', { class: 'goal', html: rw.icon() }));
  };
  T.tokens.add = async function (fromEl) {
    const bar = T.$('#tokenBar');
    const i = T.tokens.count;
    T.tokens.count = Math.min(T.tokens.goal(), T.tokens.count + 1);
    T.sfx.token();
    if (bar && !bar.classList.contains('hidden')) {
      const slot = bar.children[i];
      const fly = T.el('div', { class: 'token-fly', html: i % 2 ? T.art.nut() : T.art.wheelToken() });
      const r0 = fromEl ? fromEl.getBoundingClientRect() : { left: innerWidth / 2 - 35, top: innerHeight / 2 - 35, width: 70, height: 70 };
      fly.style.left = (r0.left + r0.width / 2 - 35) + 'px'; fly.style.top = (r0.top + r0.height / 2 - 35) + 'px';
      document.body.appendChild(fly);
      if (slot && !T.lessMotion()) {
        const r1 = slot.getBoundingClientRect();
        await T.sleep(30);
        fly.style.transform = `translate(${r1.left + r1.width / 2 - (r0.left + r0.width / 2)}px, ${r1.top + r1.height / 2 - (r0.top + r0.height / 2)}px) scale(.85)`;
        await T.sleep(950);
      } else await T.sleep(300);
      fly.remove();
    }
    T.tokens.render();
  };
  T.tokens.reset = function () { T.tokens.count = 0; T.tokens.render(); };
})(window.T);
