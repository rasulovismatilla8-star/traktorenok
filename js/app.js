/* Тракторёнок — ядро: экраны, меню, занятие, награды, сессия */
(function (T) {
  'use strict';
  const el = T.el;
  T.sections = {};

  T.REWARDS = [
    { id: 'field', name: 'Поле', icon: () => T.g3d.ok ? T.pic3('hay3') : T.art.wheat() },
    { id: 'cartoon', name: 'Мультик', icon: () => T.g3d.ok ? T.pic3('tv3') : T.art.tv() },
    { id: 'vehicle', name: 'Новая машина', icon: () => T.g3d.ok ? T.pic3('monster') : T.art.combine() },
    { id: 'wash', name: 'Мойка', icon: () => T.g3d.ok ? T.pic3('suv', { decorate: 'soapy', color: 'red' }) : T.art.washIcon() }
  ];

  /** Совместимость: карточка режима по id */
  T.modeInfo = id => { const g = T.GAMES[id] || { name: id, col: ['#eee', '#ccc', '#999'] }; return Object.assign({ id }, g); };
  // Что бывает в занятии. Одни навыки опираются на другие, поэтому у части игр есть «ступенька»:
  // игра попадает в занятие, когда ребёнок уже играл в более простую (из меню доступно всё и сразу).
  const LESSON_POOL = ['whois', 'animals', 'colors', 'puzzle', 'requests', 'traffic', 'cars', 'feed', 'shapes', 'count', 'memory', 'imitate', 'dressup', 'teaparty', 'sort', 'sizes', 'shadow', 'pattern', 'letters', 'seq', 'feelings', 'trace', 'build'];
  const AFTER = { sort: 'colors', shadow: 'animals', sizes: 'shapes', pattern: 'sort', letters: 'shapes', seq: 'sizes', build: 'colors', count: 'shapes', memory: 'colors' };
  /** Сколько заданий брать в занятии (по умолчанию 4) */
  const LESSON_N = { family: 99, build: 1, seq: 2, trace: 2, puzzle: 2, memory: 1, dressup: 4 };
  /** Навыки (ABA) каждой игры — для звёздочек */
  const SKILLS_OF = { family: ['family_say'], animals: ['animal_sound', 'animal_name'], colors: ['colors_match', 'colors_name'], puzzle: ['puzzle'], peekaboo: ['peek'], whois: ['whois_1', 'whois_2', 'whois_3', 'whois_4', 'whois_5'], dressup: ['dress_color', 'dress_item'], teaparty: ['tea_give'], bedtime: ['bed_seq'], feed: ['feed_food'], cars: ['car_name', 'car_sound'], shapes: ['shape_match'], count: ['count_n', 'count_give'], memory: ['memory_pairs'], imitate: ['imitate'],
    traffic: ['traffic_go', 'traffic_stop', 'traffic_wait'], garage: ['name_call'], schedule: ['day_steps'], requests: () => T.REQUESTS.map(r => 'req_' + r.id),
    feelings: ['feel_face', 'feel_photo', 'feel_why'], sort: ['sort_color', 'sort_kind'], sizes: ['size_big', 'size_many', 'size_tall'], shadow: ['shadow_far', 'shadow_near'], pattern: ['pattern_ab', 'pattern_aab', 'pattern_abc'], letters: ['letter_match', 'letter_name', 'letter_first', 'name_build'], seq: ['seq_order'], trace: ['trace'], build: ['build_copy'],
    studio: ['story_make'], draw: ['draw_make'], paint: ['paint_make'], music: ['music_repeat'], social: () => T.SOCIAL.map(x => 'social_' + x.id) };
  T.skillsOf = id => { const k = SKILLS_OF[id] || [id]; return typeof k === 'function' ? k() : k; };

  const app = T.app = {
    ctx: null, current: null, _nav: 0, rewardChoice: 'field', lesson: null,

    async init() {
      await T.loadAll();
      T.aba.rollover();
      app.applySettings();
      T.scene.init();
      app.buildChrome();
      T.host.init();
      T.loadPhrases();
      T.probeAssets();
      await T.g3d.loadPack();
      // первое касание: включить звук и поздороваться
      const first = () => { T.unlockAudio(); document.removeEventListener('pointerdown', first, true); if (app.current === 'menu' && !app._greeted) { app._greeted = true; T.say('Привет! ' + (T.childName() ? T.childName() + '! ' : '') + 'Я ' + T.hostName() + '. Давай играть!'); } };
      document.addEventListener('pointerdown', first, true);
      // Офлайн-кэш нужен только в браузере: в приложении все файлы и так внутри.
      // update() — сразу проверить новую версию; она откроется при следующем запуске, чтобы не прерывать ребёнка.
      const native = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
      if (!native && 'serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').then(r => r.update()).catch(() => {});
      document.addEventListener('visibilitychange', () => { if (document.hidden) { T.saveProgress(); T.stopAudio(); } });
      app.go('menu');
    },

    applySettings() {
      document.body.classList.toggle('less-motion', !!T.settings.lessMotion);
      if (T.pickVoice) T.pickVoice();
    },

    buildChrome() {
      const home = el('button', { id: 'btnHome', class: 'chrome-btn b3d', 'aria-label': 'Домой', html: '<i class="ic-h">' + T.art.home() + '</i><i class="ic-b">' + T.art.prev() + '</i><span></span>' });
      // из игры — назад в её мир, из мира и из занятия — в главное меню: всегда на один шаг
      home.addEventListener('click', () => { T.sfx.click(); const w = !app.lesson && app.back; app.lesson = null; if (w && T.GAMES[app.current]) app.go('world', { id: w }); else app.go('menu'); });
      const next = el('button', { id: 'btnNext', class: 'chrome-btn b3d green hidden', 'aria-label': 'Дальше', html: T.art.next() + '<span>Дальше</span>' });
      next.addEventListener('click', () => { T.sfx.click(); if (app._next) app._next(); });
      const bar = el('div', { id: 'tokenBar', class: 'hidden' });
      const gear = el('button', { id: 'btnParent', 'aria-label': 'Для взрослых: зажмите на 3 секунды', html: '<svg class="ring" viewBox="0 0 72 72"><circle cx="36" cy="36" r="34"/></svg>' + T.art.gear() });
      T.holdButton(gear, 3000, () => T.parent.open());
      document.body.append(home, next, bar, gear);
    },

    chrome({ home = true, tokens = true, next = null } = {}) {
      const hb = T.$('#btnHome'), back = !app.lesson && !!app.back && !!T.GAMES[app.current];
      hb.classList.toggle('hidden', !home); hb.classList.toggle('back', back);
      hb.lastChild.textContent = back ? 'Назад' : 'Домой'; hb.setAttribute('aria-label', back ? 'Назад' : 'Домой');
      T.$('#tokenBar').classList.toggle('hidden', !tokens);
      app.setNext(next);
      if (tokens) T.tokens.render();
    },
    setNext(fn) { app._next = fn; T.$('#btnNext').classList.toggle('hidden', !fn); },

    /**
     * Переход на экран: всё асинхронное прошлого экрана прерывается сразу, а картинка меняется мягко.
     * Меню - миры - игры: цветная занавеска с картинкой «что будет дальше»; внутри занятия: плавное растворение.
     */
    go(name, params) {
      params = params || {};
      const prev = app.current, nav = ++app._nav;
      if (app.ctx) app.ctx.kill();
      T.stopAudio(); T.music.stop();
      T.$$('.prompt-arrow,.prompt-hand,.token-fly,.foam').forEach(n => n.remove());
      app.current = name;
      if (!T.GAMES[name]) app.back = null;
      const v = prev && !params.lesson ? app.veilFor(name, params, prev) : null;
      if (!v && T.fx.veilState() === 'off') { app._swap(name, params, true); return; }
      document.body.classList.add('nav-lock');
      T.fx.cover(v || {}).then(async () => {
        if (nav !== app._nav) return;              // пока закрывались, выбрали другой экран
        document.body.classList.remove('nav-lock');
        app._swap(name, params, false);
        await T.sleep(v && v.name ? 420 : 160);    // успеть увидеть, куда мы попали
        await T.g3d.settled(1300);
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        if (nav === app._nav) T.fx.reveal();
      });
    },
    /** Нужна ли занавеска и какая */
    veilFor(name, params, prev) {
      const G = T.GAMES[name];
      if (params.veil) return params.veil;
      if (name === 'menu') return prev === 'splash' || prev === 'hello' ? null : { col: ['#c9ecff', '#7ccbff', '#3f9fe0'] };
      if (name === 'world') { const w = T.WORLDS.find(x => x.id === params.id); return w && prev === 'menu' ? { col: w.col, icon: T.icon(w), name: w.name } : { col: (w || T.WORLDS[0]).col }; }
      if (G && prev !== name) return { col: G.col, icon: T.icon(G), name: params.title || G.name };
      return null;
    },
    _swap(name, params, fade) {
      const stage = T.$('#stage');
      if (fade && stage.firstChild && stage.animate) {
        // прошлый экран тает отдельным слоем, новый уже живёт
        const out = el('div', { class: 'stage-out' }); while (stage.firstChild) out.appendChild(stage.firstChild);
        stage.parentNode.insertBefore(out, stage); T.live.leave(out);
        const an = out.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'ease-out', fill: 'forwards' });
        const rm = () => out.remove(); an.finished.then(rm, rm); setTimeout(rm, 500);
      } else stage.innerHTML = '';
      const ctx = app.ctx = new T.Ctx();
      document.body.dataset.screen = name;
      const sec = T.sections[name] || T.sections.menu;
      if (name === 'world') app._world = params.id;
      if (!sec.world || !T.g3d.ok) { T.scene.set(sec.scene || 'meadow'); T.world.hide(); }
      T.scene.pause(!!sec.world && T.g3d.ok);
      T.host.show(sec.host !== false && T.settings.profileDone);
      app.chrome({ home: !['splash', 'menu', 'goodnight', 'hello', 'settings'].includes(name), tokens: !!sec.tokens });
      Promise.resolve().then(() => sec.enter(stage, ctx, params)).catch(e => { if (!e || !e.isAbort) console.error(e); });
    },

    sectionOn(id) { return T.settings.sections[id] !== false; },

    // ---------- Занятие: несколько режимов подряд ----------
    /** «Играть»: выбор награды → занятие из нескольких игр */
    play() {
      T.session = { id: Date.now(), start: Date.now(), trials: 0, warned: false };
      app.startLesson();
    },
    startLesson() {
      let pool = LESSON_POOL.filter(id => T.gameOn(id) && (!AFTER[id] || !T.gameOn(AFTER[id]) || app.stars(AFTER[id]) > 0));
      // интересы: девочкам чаще принцессы, мальчикам — машинки (но всё доступно)
      const g = T.settings.gender;
      const weight = id => { const w = (T.GAMES[id] || {}).world; let k = 1 + Math.random(); if (g === 'girl' && w === 'princess') k += 0.8; if (g === 'boy' && w === 'cars') k += 0.8; if (app.stars(id) >= 3) k -= 0.7; return k; };
      pool = pool.sort((a, b) => weight(b) - weight(a));
      const steps = [];
      if (T.gameOn('family')) steps.push('family');
      const used = new Set();
      for (const id of pool) { const w = T.GAMES[id].world; if (steps.length >= 4) break; if (used.has(w) && pool.length > 6) continue; used.add(w); steps.push(id); }
      if (T.gameOn('peekaboo')) steps.push('peekaboo');
      app.lesson = { steps, i: -1 };
      app.go('choose');
    },
    /** 0–3 звезды по прогрессу игры */
    stars(id) {
      const sk = T.progress.skills;
      const ids = T.skillsOf(id).filter(k => sk[k]);
      if (!ids.length) return 0;
      // творчество и истории не оцениваем: звёздочки — просто «сколько раз»
      if (T.isCount(ids[0])) { const n = ids.reduce((q, k) => q + T.aba.times(k), 0); return n >= 6 ? 3 : n >= 3 ? 2 : n ? 1 : 0; }
      if (ids.some(k => sk[k].mastered)) return 3;
      if (ids.some(k => (sk[k].stage || 0) >= 2 || (sk[k].history || []).length >= 2)) return 2;
      return 1;
    },
    nextLesson() {
      const L = app.lesson;
      if (!L) return app.go('menu');
      L.i++;
      if (L.i >= L.steps.length) { app.lesson = null; app.go('lessonDone'); return; }
      app.go('lessonStep');
    },

    /**
     * Проверка между пробами: жетоны → большая награда; конец шага занятия; время сессии.
     */
    async checkpoint(ctx, params) {
      if (T.tokens.full()) { app.go('reward'); throw new T.Abort(); }
      if (params && params.lesson) {
        params._i = (params._i || 0) + 1;
        if (params._i > (params.n || 4)) { app.nextLesson(); throw new T.Abort(); }
      }
      const mins = (Date.now() - T.session.start) / 60000;
      if (mins >= (T.settings.sessionMin || 7)) {
        if (!T.session.warned) {
          T.session.warned = true;
          await ctx.w(T.say('Ещё одно задание, и трактор поедет спать.'));
        } else { app.go('goodnight'); throw new T.Abort(); }
      }
    }
  };

  // ---------- общие элементы ----------
  T.ui = {};
  T.ui.pager = function (root, items, renderTile, perPage, pageKey) {
    perPage = perPage || 4;
    const wrap = el('div', { class: 'menu-tiles' });
    const pages = Math.max(1, Math.ceil(items.length / perPage));
    let page = Math.min(app[pageKey || '_pg'] || 0, pages - 1);
    const prev = el('button', { class: 'pager-btn prev', 'aria-label': 'Назад', html: T.art.prev() });
    const next = el('button', { class: 'pager-btn next', 'aria-label': 'Ещё', html: T.art.next() });
    function draw() {
      wrap.innerHTML = '';
      items.slice(page * perPage, page * perPage + perPage).forEach((it, i) => { const t = renderTile(it); t.style.animationDelay = i * 0.06 + 's'; wrap.appendChild(t); });
      prev.style.display = page > 0 ? '' : 'none';
      next.style.display = page < pages - 1 ? '' : 'none';
      app[pageKey || '_pg'] = page;
    }
    prev.onclick = () => { T.sfx.click(); page--; draw(); };
    next.onclick = () => { T.sfx.click(); page++; draw(); };
    root.append(wrap, prev, next);
    draw();
  };
  T.ui.tile = function (name, iconHtml, onclick) {
    const t = el('button', { class: 'tile' }, el('div', { class: 'ico', html: iconHtml }), el('div', {}, name));
    t.addEventListener('click', () => { T.sfx.pop(); onclick(); });
    return t;
  };
  /** Карточка режима (цветная) */
  T.ui.modeCard = function (m, onclick) {
    const c = el('button', { class: 'mode-card', style: { '--l': m.col[0], '--c': m.col[1], '--d': m.col[2] } },
      el('div', { class: 'art', html: m.icon() }), el('div', { class: 'name' }, m.name));
    c.addEventListener('click', () => { T.sfx.pop(); onclick(); });
    return c;
  };
  /** Полоска вопроса с кнопкой «повторить» */
  T.ui.question = function (root, text, onRepeat) {
    const sp = el('button', { class: 'speaker b3d yellow', 'aria-label': 'Повторить', html: T.art.speaker() });
    const bar = el('div', { class: 'q-bar pill pop-in' }, el('span', { class: 'txt' }, text), sp);
    sp.onclick = () => { T.sfx.click(); onRepeat && onRepeat(); };
    root.appendChild(bar);
    return bar;
  };
  T.ui.celebrate = function (node) { T.sparkle(node, 14); };

  // ===================== СТАРТ: сразу главное меню =====================
  T.sections.splash = { enter() { app.go('menu'); } };

  // ===================== ВЫБОР НАГРАДЫ =====================
  T.sections.choose = {
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen' });
      const opts = T.REWARDS.filter(r => (r.id !== 'cartoon' || app.sectionOn('cartoons')) && (r.id !== 'field' || app.sectionOn('field')) && (r.id !== 'wash' || app.sectionOn('wash'))).slice(0, 3);
      sc.appendChild(el('div', { class: 'title', style: { position: 'absolute', top: '10%', left: 0, right: 0 } }, 'За что работаем?'));
      root.appendChild(sc);
      T.ui.pager(sc, opts, r => T.ui.tile(r.name, r.icon(), async () => {
        app.rewardChoice = r.id;
        T.sfx.yay();
        await T.say('Потом — ' + r.name.toLowerCase() + '!');
        if (app.lesson) app.nextLesson(); else app.go('menu');
      }), 4, '_choosePg');
      await ctx.w(T.say('Что будет потом? Выбери!'));
    }
  };

  // ===================== ШАГ ЗАНЯТИЯ =====================
  T.sections.lessonStep = {
    tokens: true,
    async enter(root, ctx) {
      const L = app.lesson; if (!L) return app.go('menu');
      const id = L.steps[L.i], m = T.modeInfo(id);
      const sc = el('div', { class: 'screen lesson-step' });
      const dots = el('div', { class: 'lesson-dots' });
      L.steps.forEach((_, i) => dots.appendChild(el('i', { class: i < L.i ? 'on' : i === L.i ? 'cur' : '' })));
      const card = el('div', { class: 'card-big' }, T.icon(m, 'ico'), el('div', { class: 'title' }, m.name));
      const tr = T.myCarEl('step-car', { spin: 0.6 });
      sc.appendChild(el('div', { class: 'center' }, dots, card, tr));
      root.appendChild(sc);
      T.sfx.engine(1.5);
      await ctx.w(T.say(L.i === 0 ? 'Начинаем! Сначала — ' + m.name.toLowerCase().replace('?', '') + '.' : 'Дальше — ' + m.name.toLowerCase().replace('?', '') + '!'));
      await ctx.sleep(600);
      app.go(id, { lesson: true, n: LESSON_N[id] || 4 });
    }
  };
  T.sections.lessonDone = {
    tokens: true,
    async enter(root, ctx) {
      const sc = el('div', { class: 'screen' });
      sc.appendChild(el('div', { class: 'rays' }));
      sc.appendChild(el('div', { class: 'center' }, el('div', { class: 'title' }, 'Занятие закончено! Молодец!'), T.myCarEl('big-car', { spin: 0.8 })));
      root.appendChild(sc);
      T.sfx.tada(); T.confetti(50);
      await ctx.w(T.say('Занятие закончено! Молодец!'));
      app.setNext(() => app.go('menu'));
    }
  };

  // ===================== БОЛЬШАЯ НАГРАДА =====================
  T.sections.reward = {
    async enter(root, ctx) {
      const sc = el('div', { class: 'screen' });
      sc.appendChild(el('div', { class: 'rays' }));
      const c = el('div', { class: 'center' });
      const wheels = el('div', { class: 'reward-wheels' });
      for (let i = 0; i < T.tokens.goal(); i++) wheels.appendChild(el('div', { class: 'pop-in', style: { animationDelay: i * 0.12 + 's' }, html: i % 2 ? T.art.nut() : T.art.wheelToken() }));
      const title = el('div', { class: 'title' }, 'Ура! Молодец!');
      c.append(title, wheels);
      sc.appendChild(c); root.appendChild(sc);
      T.sfx.tada(); T.confetti(60);
      await ctx.w(T.say((T.childName() ? T.childName() + '! ' : '') + 'Молодец! Все колёса собраны!'));

      const S = T.settings;
      S.unlocked3d = S.unlocked3d || ['tractor'];
      const nextV = T.UNLOCK3D.find(v => !S.unlocked3d.includes(v));
      wheels.remove();
      if (nextV && T.g3d.ok) {
        S.unlocked3d.push(nextV); T.saveSettings();
        const nm = T.M3D[nextV].name;
        title.textContent = 'Новая машинка: ' + nm + '!';
        const box = el('div', { class: 'unlock-vehicle unlock3d pop-in' });
        c.appendChild(box);
        T.live.attach(box, nextV, { yaw: -0.6, tilt: 0.28, fit: 0.95, spin: 0.9 });
        T.sfx.bigWin();
        if (T.vehSound && T.VEH) { const v = T.VEH.find(x => x.id === nextV); if (v) T.vehSound(v); }
        await ctx.w(T.say('Смотри! ' + nm + '! Теперь это твоя машинка!'));
      } else {
        const box = T.myCarEl('unlock-vehicle unlock3d pop-in', { spin: 0.9 });
        c.appendChild(box);
        await ctx.w(T.say('Твоя машинка тебя любит!'));
      }
      await ctx.sleep(1200);
      T.tokens.reset();
      const ch = app.rewardChoice;
      if (ch === 'cartoon' && app.sectionOn('cartoons')) app.go('cartoons', { reward: true });
      else if (ch === 'vehicle') app.go('cartoons', { reward: true, play: 'friends' });
      else if (ch === 'wash') app.go('wash', { reward: true });
      else app.go('field', { reward: true });
    }
  };
  /** Куда идти после награды: продолжить занятие или выбрать новую награду */
  app.afterReward = () => app.go('choose');

  // ===================== «Трактор едет спать» =====================
  T.sections.goodnight = {
    scene: 'night',
    async enter(root, ctx, params) {
      if (!params.after) { app.go('cartoons', { play: 'goodnight', endSession: true }); return; }
      app.lesson = null;
      await T.aba.endSession();
      const sc = el('div', { class: 'screen night' });
      const c = el('div', { class: 'center' });
      c.append(el('div', { class: 'title' }, 'Трактор спит. Пока-пока!'),
        T.myCarEl('big-car', { anim: null }));
      const again = el('button', { class: 'big-btn b3d hold-btn', style: { fontSize: '20px' } }, el('div', { class: 'hold-fill' }), 'Взрослым: зажмите, чтобы начать снова');
      T.holdButton(again, 2000, () => { T.tokens.reset(); app.go('menu'); });
      c.appendChild(again);
      sc.appendChild(c); root.appendChild(sc);
      T.sfx.sleep();
    }
  };

  window.addEventListener('DOMContentLoaded', () => app.init());
})(window.T);
