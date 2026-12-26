/* «Мои истории»: ребёнок сам сочиняет мультик.
   Где? → Кто? → двигаем героев и рассказываем → смотрим как кино → полка с историями.
   Нет «правильно/неправильно», нет таймера занятия: творчество не прерываем.
   Всё (рисунки, голос, фото) хранится только на устройстве. */
(function (T) {
  'use strict';
  const el = T.el;

  // ---------------- Микрофон ----------------
  T.mic = {
    /** → {stop(): Promise<Blob|null>} или null, если микрофона нет или не разрешили */
    async start() {
      if (!navigator.mediaDevices || !window.MediaRecorder) return null;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        const mr = new MediaRecorder(stream), chunks = [];
        mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
        return {
          begin() { try { mr.start(); } catch (e) {} },
          stop: () => new Promise(res => {
            const done = () => { stream.getTracks().forEach(t => t.stop()); res(chunks.length ? new Blob(chunks, { type: mr.mimeType || 'audio/webm' }) : null); };
            if (mr.state === 'inactive') return done();
            mr.onstop = done; mr.stop();
          })
        };
      } catch (e) { return null; }
    }
  };

  // ---------------- Хранилище историй ----------------
  const DB = T.stories = {
    async list() { return ((await T.store.kvGet('stories')) || []).sort((a, b) => b.updated - a.updated); },
    get: id => T.store.kvGet('story:' + id),
    async save(s) {
      if (!s.pages.some(p => p.actors.length)) return;
      s.updated = Date.now(); s.title = titleOf(s);
      await T.store.kvSet('story:' + s.id, s);
      const l = ((await T.store.kvGet('stories')) || []).filter(x => x.id !== s.id);
      l.push({ id: s.id, title: s.title, updated: s.updated, cover: s.cover || null, n: s.pages.length });
      await T.store.kvSet('stories', l);
    },
    async del(id) { await T.store.del('kv', 'story:' + id); await T.store.kvSet('stories', ((await T.store.kvGet('stories')) || []).filter(x => x.id !== id)); },
    drawings: async () => (await T.store.kvGet('drawings')) || [],
    async addDrawing(blob) { const l = await DB.drawings(); const d = { id: T.uid(), blob, t: Date.now() }; l.unshift(d); await T.store.kvSet('drawings', l.slice(0, 24)); return d; }
  };
  const heroName = a => a.name || (T.M3D[a.k] && T.M3D[a.k].name) || '';
  function titleOf(s) {
    const isHero = a => a.pic || ['char', 'pet', 'car'].includes((T.M3D[a.k] || {}).kind);
    const all = s.pages.flatMap(p => p.actors), n = [...new Set((all.filter(isHero).length ? all.filter(isHero) : all).map(heroName).filter(Boolean))].slice(0, 2);
    if (!n.length) return 'Моя история';
    return n.length === 1 ? n[0] : n[0] + ' и ' + n[1].toLowerCase();
  }

  // ---------------- Что лежит в коробке ----------------
  const HEROES = ['tractor', 'princess', 'dragon', 'bunny', 'dog', 'cat', 'boy', 'girl', 'mom', 'dad', 'robot', 'panda', 'firetruck', 'fox', 'pig', 'elephant', 'monkey', 'snowman', 'police', 'lion', 'penguin', 'koala', 'chick', 'bee', 'grandma', 'grandpa', 'alien', 'engine3', 'race', 'ambulance', 'cow', 'giraffe', 'tiger', 'polar', 'beaver', 'caterpillar', 'crab', 'monster', 'cop', 'doctor'];
  const THINGS = ['cake', 'ball', 'gift', 'balloon', 'rocket', 'boat', 'hotair', 'apple', 'icecream', 'chest', 'tent', 'campfire', 'xmastree', 'sunny', 'moon3', 'star3', 'heart3', 'rainbow', 'bigflower', 'house2', 'sandcastle', 'bed', 'table', 'chair', 'sofa', 'book3', 'drum3', 'key3', 'banana', 'carrot', 'pizza', 'cookie', 'umbrella', 'suitcase', 'treeOak', 'pine', 'palm', 'mushroom', 'cube_red', 'cube_blue', 'trophy'];
  const DECOR = { princess: 'princess', doctor: 'doctor' };
  const MOODS = [['happy', 'Радуется!'], ['sad', 'Грустит!'], ['angry', 'Злится!'], ['scared', 'Боится!'], ['surprised', 'Удивляется!'], ['love', 'Любит!'], ['sleepy', 'Хочет спать!'], ['idea', 'Придумал!'], ['question', 'Не знает!']];
  T.MOOD_SAY = Object.fromEntries(MOODS); T.MOOD_SAY.idea = 'Есть идея!';
  const WONDERS = [['night', 'Ночь', '🌙'], ['snow', 'Снег', '❄️'], ['rain', 'Дождик', '🌧️'], ['hearts', 'Сердечки', '💖'], ['bubbles', 'Пузыри', '🫧'], ['leaves', 'Листопад', '🍂'], ['stars', 'Звёзды', '✨']];

  /** Готовые завязки: снимают страх пустого листа */
  T.STORY_IDEAS = [
    { say: 'У панды день рождения! Кто придёт в гости?', pages: [['home', 'panda:-1.6:0.6:happy', 'cake:0.6:1.4', 'balloon:-3.4:0'], ['home', 'panda:-1.6:0.6:surprised', 'cake:0.6:1.4', 'gift:2.2:1.6', 'bunny:3.8:0.6'], ['meadow', 'panda:-1.4:1:happy', 'bunny:1.4:1:happy', 'balloon:-3.6:0', 'balloon:3.6:0']] },
    { say: 'Трактор застрял! Кто ему поможет?', pages: [['village', 'tractor:-1:1:sad', 'rockL:1.6:1.2'], ['village', 'tractor:-1:1', 'rockL:1.6:1.2', 'elephant:4.4:1:idea'], ['village', 'tractor:0.8:1.4:happy', 'elephant:-2.6:0.8:happy']] },
    { say: 'Дракончик грустит. Почему?', pages: [['castle', 'dragon:-0.4:1:sad'], ['castle', 'dragon:-2:1:surprised', 'princess:2.2:1', 'icecream:0.4:1.8'], ['castle', 'dragon:-1.4:1:love', 'princess:1.2:1:love']] },
    { say: 'Ракета летит на Луну! Кого мы там встретим?', pages: [['meadow', 'rocket:0:0', 'boy:-2.6:1.4:happy'], ['moon', 'rocket:-3.4:0', 'boy:-1:1.4:surprised', 'alien:2.6:1:happy'], ['home', 'boy:-1.4:1:happy', 'alien:1.4:1:happy', 'pizza:0:2.2']] },
    { say: 'Зайчик потерялся в лесу! Кто его найдёт?', pages: [['forest', 'bunny:0:1.2:scared'], ['forest', 'bunny:-1.6:1.2:surprised', 'fox:2.4:1:idea'], ['home', 'bunny:-1.4:1:happy', 'fox:1.6:1:happy', 'carrot:0:2']] },
    { say: 'Идёт снег! Снеговик ищет друзей.', pages: [['winter', 'snowman:0:0.8:question'], ['winter', 'snowman:-1.6:0.8:happy', 'penguin:2:1.2', 'polar:4:0.6'], ['winter', 'snowman:-2:0.6:love', 'penguin:0.4:1.4:happy', 'polar:2.6:1:happy', 'xmastree:-4.4:0']] },
    { say: 'Все поехали на море! Что они там делают?', pages: [['city', 'suv:-2:1', 'dog:1.8:1.6:happy'], ['sea', 'dog:-1.6:1.4:happy', 'crab:2:1.6:surprised', 'ball:0.2:2'], ['sea', 'dog:-1.4:1.2:love', 'crab:1.2:1.4:love', 'icecream:0:2.2']] },
    { say: 'Пожарная машина спешит на помощь! Кому?', pages: [['city', 'firetruck:-3.4:1', 'cat:2.6:0:scared', 'treeOak:4.6:-1'], ['city', 'firetruck:0:1', 'cat:3:1.4:surprised', 'treeOak:4.6:-1'], ['city', 'firetruck:-1.8:1', 'cat:1.8:1.4:love', 'heart3:0:0.4']] }
  ];
  const parseIdea = d => ({ place: d[0], fx: [], night: false, actors: d.slice(1).map(s => { const [k, x, z, m] = s.split(':'); return { id: T.uid(), k, x: +x, z: +z, mood: m || null, d: DECOR[k] }; }), rec: null, audio: null });
  const blankPage = p => ({ place: p || 'meadow', fx: [], night: false, actors: [], rec: null, audio: null });

  // ---------------- Значки ----------------
  const I = {
    where: '<svg viewBox="0 0 60 60"><path d="M4 46 L22 18 L34 36 L40 28 L56 46Z" fill="#5fce6b"/><path d="M4 46 h52 v6 q0 4 -4 4 h-44 q-4 0 -4-4z" fill="#46b354"/><circle cx="44" cy="15" r="8" fill="#ffd23f"/></svg>',
    who: '<svg viewBox="0 0 60 60"><circle cx="30" cy="21" r="14" fill="#ffd9b0"/><path d="M15 20 Q15 5 30 5 Q45 5 45 20 Q38 12 30 13 Q22 12 15 20Z" fill="#a86a37"/><circle cx="25" cy="23" r="2.4" fill="#2b3340"/><circle cx="35" cy="23" r="2.4" fill="#2b3340"/><path d="M25 29 Q30 33 35 29" stroke="#2b3340" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M8 56 Q8 38 30 38 Q52 38 52 56Z" fill="#4aa8ff"/></svg>',
    things: '<svg viewBox="0 0 60 60"><rect x="8" y="24" width="44" height="30" rx="5" fill="#ff6fa1"/><rect x="5" y="17" width="50" height="11" rx="4" fill="#ff8ab5"/><rect x="26" y="17" width="8" height="37" fill="#ffe27a"/><path d="M30 17 Q16 2 13 11 Q12 17 30 17 Q48 17 47 11 Q44 2 30 17Z" fill="none" stroke="#ffe27a" stroke-width="5"/></svg>',
    feel: '<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="25" fill="#ffc93c"/><circle cx="21" cy="25" r="4" fill="#2b3340"/><circle cx="39" cy="25" r="4" fill="#2b3340"/><path d="M17 36 Q30 52 43 36Z" fill="#7a2b2b"/></svg>',
    magic: '<svg viewBox="0 0 60 60"><path d="M10 52 L38 24" stroke="#7c55d9" stroke-width="7" stroke-linecap="round"/><path d="M42 4 L46 14 L57 15 L48 22 L51 33 L42 27 L33 33 L36 22 L27 15 L38 14Z" fill="#ffd23f"/><circle cx="14" cy="16" r="3.5" fill="#ff8ab5"/><circle cx="52" cy="44" r="3.5" fill="#6cc3ff"/></svg>',
    bulb: '<svg viewBox="0 0 60 60"><circle cx="30" cy="25" r="18" fill="#ffd23f"/><path d="M22 41 h16 v6 h-16z" fill="#ffb21e"/><rect x="23" y="49" width="14" height="5" rx="2.5" fill="#8a97a6"/><path d="M22 19 Q25 13 31 13" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
    trash: '<svg viewBox="0 0 60 60"><path d="M12 18 h36 l-4 34 q-.6 4 -4 4 h-20 q-3.4 0 -4 -4z" fill="#8fa3b8"/><rect x="8" y="10" width="44" height="9" rx="4" fill="#71869c"/><rect x="23" y="4" width="14" height="8" rx="3" fill="#71869c"/><path d="M24 26 v22 M30 26 v22 M36 26 v22" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".8"/></svg>',
    seed: '<svg viewBox="0 0 60 60"><path d="M30 54 V30" stroke="#46b354" stroke-width="6" stroke-linecap="round"/><path d="M30 34 Q8 34 8 14 Q28 12 30 34Z" fill="#5fce6b"/><path d="M30 30 Q32 10 52 10 Q53 30 30 30Z" fill="#7ee08a"/></svg>',
    bolt: '<svg viewBox="0 0 60 60"><path d="M34 4 L12 34 H28 L24 56 L48 24 H32Z" fill="#ffb21e" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>',
    flag: '<svg viewBox="0 0 60 60"><rect x="12" y="5" width="6" height="52" rx="3" fill="#8a5a32"/><path d="M18 8 H52 L44 20 L52 32 H18Z" fill="#ff5a5a"/></svg>',
    pencil: '<svg viewBox="0 0 60 60"><path d="M12 48 L16 34 L40 10 L50 20 L26 44Z" fill="#ffc93c"/><path d="M12 48 L16 34 L26 44Z" fill="#ffe2b8"/><path d="M12 48 L14 41 L19 46Z" fill="#2b3340"/><path d="M40 10 L45 5 Q48 3 51 6 L54 9 Q57 12 55 15 L50 20Z" fill="#ff7f9f"/></svg>',
    ok: '<svg viewBox="0 0 60 60"><path d="M13 31 L25 43 L47 18" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  T.STUDIO_ICONS = I;
  const catBtn = (id, name) => el('button', { class: 'st-tab', 'data-cat': id, html: I[{ where: 'where', who: 'who', things: 'things', feel: 'feel', magic: 'magic' }[id]] + `<span>${name}</span>` });

  // ---------------- Герой из данных страницы → спецификация актёра ----------------
  let drawCache = null;
  async function specOf(a) {
    const s = Object.assign({}, a);
    if (a.person) { const p = T.people.find(x => x.id === a.person), u = p && T.mainPhoto(p); if (u) s.pic = { kind: 'photo', url: u, col: 0xffb84d }; else s.k = s.k || 'mom'; }
    else if (a.me) { const u = T.childPhotoUrl(); if (u) s.pic = { kind: 'photo', url: u, col: 0x63cf7a }; else s.k = T.settings.gender === 'girl' ? 'girl' : 'boy'; }
    else if (a.art) { drawCache = drawCache || await DB.drawings(); let d = drawCache.find(x => x.id === a.art); if (!d) { drawCache = await DB.drawings(); d = drawCache.find(x => x.id === a.art); } if (d) s.pic = { kind: 'art', url: T.blobUrl(d.blob), col: 0x9b6bff }; else s.k = 'star3'; }
    return s;
  }
  T.storySpec = specOf;
  const applyEvent = (st, e) => { const a = e.a && st.get(e.a); if (e.act && a) { st.act(a, e.act); T.sfx.boingSoft(); } if ('mood' in e && a) { a.mood(e.mood); T.sfx.pop(); } if (e.fx) st.fx(e.fx, e.on); if (e.night != null) st.setNight(e.night); };
  const ACTS = { char: ['jump', 'yes', 'dance', 'wave'], pet: ['jump', 'dance', 'yes'], car: ['beep'], prop: ['spin'], pic: ['spin', 'jump'] };
  const nextAct = a => { const l = ACTS[a.kind] || ACTS.prop; a._ai = ((a._ai == null ? -1 : a._ai) + 1) % l.length; return l[a._ai]; };

  // =====================================================================
  //  ВХОД
  // =====================================================================
  T.sections.studio = {
    tokens: false, host: false, world: true,
    async enter(root, ctx, params) {
      if (params.play) return cinema(root, ctx, params);
      if (params.edit) return editor(root, ctx, params);
      return shelf(root, ctx, params);
    }
  };
  const VE = { col: ['#dcd0ff', '#9b7bff', '#7050d8'] };
  const open = p => T.app.go('studio', Object.assign({ veil: VE }, p));

  // =====================================================================
  //  ПОЛКА С ИСТОРИЯМИ
  // =====================================================================
  async function shelf(root, ctx, params) {
    T.world.hide(); T.scene.pause(false); T.scene.set('bedroom');
    T.host.show(true);
    const sc = el('div', { class: 'screen shelf' });
    root.appendChild(sc);
    sc.appendChild(el('div', { class: 'shelf-title' }, 'Мои истории'));
    const list = await ctx.w(DB.list());
    const per = 7; let page = Math.min(T.app._shelfPg || 0, Math.max(0, Math.ceil((list.length + 1) / per) - 1));
    const wrap = el('div', { class: 'shelf-rows' }); sc.appendChild(wrap);
    const prev = el('button', { class: 'pager-btn prev', 'aria-label': 'Назад', html: T.art.prev() }), next = el('button', { class: 'pager-btn next', 'aria-label': 'Ещё', html: T.art.next() });
    prev.onclick = () => { page--; T.sfx.whoosh(); draw(); }; next.onclick = () => { page++; T.sfx.whoosh(); draw(); };
    sc.append(prev, next);
    const COLS = [['#ff8ab5', '#d94b80'], ['#6cc3ff', '#2a7fd6'], ['#ffc53d', '#d98d0b'], ['#7ddf7a', '#3c9a3c'], ['#b08bff', '#7447d6'], ['#ffa14a', '#d9681f'], ['#5ed6d0', '#1f9aa8']];
    function draw() {
      T.app._shelfPg = page; wrap.innerHTML = '';
      const rows = [el('div', { class: 'shelf-row' }), el('div', { class: 'shelf-row' })]; wrap.append(...rows);
      const neu = el('button', { class: 'book new pop-in' }, el('div', { class: 'plus', html: '+' }), el('span', {}, 'Новая история'));
      neu.onclick = () => { T.sfx.open(); open({ edit: 'new' }); };
      rows[0].appendChild(neu);
      list.slice(page * per, page * per + per).forEach((s, i) => {
        const c = COLS[(i + page) % COLS.length];
        const b = el('button', { class: 'book pop-in', style: { '--c': c[0], '--d': c[1], animationDelay: (i + 1) * 0.05 + 's' } }, el('div', { class: 'cover' }, s.cover ? el('img', { src: T.blobUrl(s.cover), draggable: 'false' }) : null), el('span', {}, s.title));
        b.onclick = () => { T.sfx.open(); open({ play: s.id }); };
        rows[i < 3 ? 0 : 1].appendChild(b);
      });
      prev.style.display = page > 0 ? '' : 'none'; next.style.display = (page + 1) * per < list.length ? '' : 'none';
    }
    draw();
    await ctx.sleep(500);
    T.say(list.length ? 'Это твои истории! Выбери книжку или сочини новую!' : 'Давай сочиним историю! Нажми на плюс!');
    if (!list.length) { const pr = new T.Prompter({ pulse: [wrap.querySelector('.new')] }); ctx.timeout(() => pr.pulse(), 2500); ctx.onKill(() => pr.stop()); }
  }

  // =====================================================================
  //  РЕДАКТОР
  // =====================================================================
  async function editor(root, ctx, params) {
    T.scene.pause(true);
    let story = params.edit !== 'new' ? await ctx.w(DB.get(params.edit)) : null;
    if (!story) story = { id: T.uid(), created: Date.now(), pages: [blankPage('meadow'), blankPage('meadow'), blankPage('meadow')], cover: null, fresh: true };
    let pi = Math.min(params.page || 0, story.pages.length - 1), page = story.pages[pi], cat = 'where', mode = 'edit', sel = null, dirty = false;
    const drawn = await ctx.w(DB.drawings()); drawCache = drawn;

    const sc = el('div', { class: 'screen studio' });
    const strip = el('div', { class: 'st-pages' });
    const watch = el('button', { class: 'st-watch', 'aria-label': 'Смотреть', html: T.art.playWhite() + '<span>Смотреть</span>' });
    const idea = el('button', { class: 'st-idea', 'aria-label': 'Идея', html: I.bulb + '<span>Идея!</span>' });
    const recB = el('button', { class: 'st-rec', 'aria-label': 'Снимаем' }, el('i'), el('span', {}, 'Снимаем!'));
    const tray = el('div', { class: 'st-tray' }), tabs = el('div', { class: 'st-tabs' }), cards = el('div', { class: 'st-cards' });
    [['where', 'Где?'], ['who', 'Кто?'], ['things', 'Вещи'], ['feel', 'Чувства'], ['magic', 'Чудеса']].forEach(([i, n]) => { const b = catBtn(i, n); b.onclick = () => { T.sfx.pop(); show(i, true); }; tabs.appendChild(b); });
    const bin = el('div', { class: 'st-bin', html: I.trash + '<span>Убрать</span>' });
    tray.append(tabs, cards, bin);
    sc.append(strip, watch, idea, recB, tray);
    root.appendChild(sc);

    const st = await T.Stage.open(ctx, page.place, { shift: [0, 0.185], cam: { z: 15.4, y: 4.9, ly: 1.5 } });
    if (!st) { root.innerHTML = ''; root.appendChild(el('div', { class: 'center' }, el('div', { class: 'subtitle pill' }, 'Этому планшету не хватает 3D-графики для историй.'))); return; }
    window.__st = st;

    // ---------- сохранение ----------
    let saveT = null;
    const save = now => { dirty = true; clearTimeout(saveT); const f = () => { if (!dirty) return; dirty = false; DB.save(story); }; if (now) f(); else saveT = setTimeout(f, 900); };
    const cover = async () => { if (st.actors.length && !st.dead) { const b = await st.shot(480); if (b && story.pages.indexOf(page) === story.pages.findIndex(p => p.actors.length)) story.cover = b; } };
    ctx.onKill(() => { clearTimeout(saveT); if (dirty) DB.save(story); });
    const sync = () => { page.actors.forEach(d => { const a = st.get(d.id); if (a) { d.x = +a.tx.toFixed(2); d.z = +a.tz.toFixed(2); } }); };

    // ---------- страницы ----------
    const pageIcon = i => i === 0 ? [I.seed, 'Начало'] : i === story.pages.length - 1 ? [I.flag, 'Конец'] : [I.bolt, 'Потом'];
    function drawStrip() {
      strip.innerHTML = '';
      story.pages.forEach((p, i) => {
        const [ic, nm] = pageIcon(i);
        const b = el('button', { class: 'st-page' + (i === pi ? ' cur' : '') + (p.rec || p.audio ? ' has' : ''), html: ic + `<span>${nm}</span>` });
        b.onclick = () => { if (i !== pi && mode === 'edit') { T.sfx.whoosh(); toPage(i); } };
        strip.appendChild(b); if (i < story.pages.length - 1) strip.appendChild(el('div', { class: 'st-arr', html: '›' }));
      });
      if (story.pages.length < 6) { const b = el('button', { class: 'st-page add', html: '+' }); b.onclick = () => { if (mode !== 'edit') return; sync(); story.pages.splice(story.pages.length - 1, 0, clonePage(story.pages[Math.max(0, story.pages.length - 2)])); T.sfx.pop(); save(); toPage(story.pages.length - 2); }; strip.appendChild(b); }
    }
    /** Новая страница продолжает прошлую: те же герои на тех же местах */
    function clonePage(p) { return { place: p.place, fx: p.fx.slice(), night: p.night, actors: p.actors.map(a => Object.assign({}, a, endPos(p, a))), rec: null, audio: null }; }
    const endPos = (p, a) => { const q = p.rec && p.rec.tr[a.id]; return q && q.length >= 3 ? { x: q[q.length - 2], z: q[q.length - 1] } : {}; };
    let loadN = 0;
    async function toPage(i, quiet) {
      sync(); if (!quiet) cover();
      const from = story.pages[pi]; pi = i; page = story.pages[i];
      if (!page.actors.length && !page.touched && from !== page && from.actors.length && i > story.pages.indexOf(from)) { const c = clonePage(from); page.place = c.place; page.actors = c.actors; page.fx = c.fx; page.night = c.night; }
      page.touched = true; sel = null;
      drawStrip(); await loadPage(); hint();
    }
    async function loadPage() {
      const n = ++loadN; st.clear();
      await st.place(page.place); if (n !== loadN) return;
      for (const k of Object.keys(st.fxs)) st.fx(k, false); page.fx.forEach(k => st.fx(k, true)); st.setNight(page.night);
      for (const a of page.actors) { const s = await specOf(a); if (n !== loadN || st.dead) return; st.add(s); await T.sleep(70); }
      if (cat === 'where' || cat === 'magic') show(cat);
    }

    // ---------- коробка с картинками ----------
    function show(c, tapped) {
      cat = c; T.$$('.st-tab', tabs).forEach(b => b.classList.toggle('sel', b.dataset.cat === c));
      cards.innerHTML = ''; cards.scrollLeft = 0;
      const add = (node, i, o) => { const b = el('button', { class: 'st-card pop-in ' + (o.cls || ''), style: { animationDelay: Math.min(i, 9) * 0.03 + 's' }, 'aria-label': o.name || '' }, node); if (o.name) b.appendChild(el('span', {}, o.name)); cards.appendChild(b); wire(b, o); return b; };
      if (c === 'where') T.STORY_PLACES.forEach((id, i) => { const p = T.PLACES[id]; const im = T.g3d.img('place_' + id === 'x' ? '' : p.icon, {}); const b = add(im, i, { name: p.name, tap: () => setPlace(id) }); b.style.setProperty('--sky', `linear-gradient(${p.sky[0]}, ${p.sky[1]} 62%, ${p.room ? hex(p.room.floor) : hex(p.ground)} 63%)`); b.classList.add('placec'); if (page.place === id) b.classList.add('sel'); });
      if (c === 'who') {
        let i = 0;
        const d = el('button', { class: 'st-card draw pop-in' }, el('div', { class: 'pic', html: I.pencil }), el('span', {}, 'Нарисовать')); d.onclick = () => { T.sfx.open(); drawHero(); }; cards.appendChild(d); i++;
        drawn.slice(0, 8).forEach(q => add(el('div', { class: 'pic art' }, el('img', { src: T.blobUrl(q.blob), draggable: 'false' })), i++, { hero: () => ({ art: q.id, name: '' }) }));
        add(T.childPhotoUrl() ? el('div', { class: 'pic ph' }, el('img', { src: T.childPhotoUrl(), draggable: 'false' })) : T.g3d.img(T.settings.gender === 'girl' ? 'girl' : 'boy'), i++, { name: 'Я', hero: () => ({ me: true, name: T.childName() || 'Я' }) });
        T.activePeople().filter(p => T.mainPhoto(p)).forEach(p => add(el('div', { class: 'pic ph' }, el('img', { src: T.mainPhoto(p), draggable: 'false' })), i++, { name: p.name, hero: () => ({ person: p.id, name: p.name }) }));
        const g = T.settings.gender, order = g === 'girl' ? ['princess', 'bunny', 'cat', 'dragon', 'girl', ...HEROES] : HEROES;
        [...new Set(order)].forEach(k => add(T.g3d.img(k, DECOR[k] ? { decorate: DECOR[k] } : {}), i++, { hero: () => ({ k, d: DECOR[k] }), name: '' }));
      }
      if (c === 'things') THINGS.forEach((k, i) => add(T.g3d.img(k), i, { hero: () => ({ k }) }));
      if (c === 'feel') { MOODS.forEach(([k], i) => add(el('div', { class: 'pic face', html: T.moodSvg(k) }), i, { tap: () => setMood(sel || lastHero(), k), mood: k })); add(el('div', { class: 'pic face', html: '<svg viewBox="0 0 100 100"><path d="M26 26 L74 74 M74 26 L26 74" stroke="#9fb0c2" stroke-width="13" stroke-linecap="round"/></svg>' }), 10, { tap: () => setMood(sel || lastHero(), null), mood: null }); if (tapped) { const h = sel || lastHero(); if (h) st.act(h, 'yes'); } }
      if (c === 'magic') WONDERS.forEach(([k, n, e], i) => { const b = add(el('div', { class: 'pic emo' }, e), i, { name: n, tap: () => { wonder(k); b.classList.toggle('sel', on(k)); } }); if (on(k)) b.classList.add('sel'); });
    }
    const hex = n => '#' + n.toString(16).padStart(6, '0');
    const on = k => k === 'night' ? page.night : page.fx.includes(k);
    const lastHero = () => [...st.actors].reverse().find(a => a.kind !== 'prop') || st.actors[st.actors.length - 1];
    function wonder(k) {
      const v = !on(k); if (k === 'night') { page.night = v; st.setNight(v); } else { page.fx = page.fx.filter(x => x !== k); if (v) { if (page.fx.length >= 2) st.fx(page.fx.shift(), false); page.fx.push(k); } st.fx(k, v); }
      T.sfx.chime(); save(); st.recEvent(k === 'night' ? { night: v } : { fx: k, on: v });
      T.$$('.st-card', cards).forEach((b, i) => { if (cat === 'magic') b.classList.toggle('sel', on(WONDERS[i][0])); });
    }
    function setMood(a, k) { if (!a) { T.say('Сначала позови героя!'); return; } a.mood(k); a.sq.v = -3; T.sfx.pop(); st.recEvent({ a: a.id, mood: k }); if (mode === 'edit') { const d = page.actors.find(x => x.id === a.id); if (d) d.mood = k; save(); if (k) T.say(T.MOOD_SAY[k]); } }
    async function setPlace(id) {
      if (page.place === id) return; page.place = id; page.fx = page.fx.filter(k => k !== st.autoFx); T.sfx.whoosh(); save();
      T.$$('.st-card', cards).forEach((b, i) => { if (cat === 'where') b.classList.toggle('sel', T.STORY_PLACES[i] === id); });
      T.say(T.PLACES[id].name + '!'); await st.place(id, { night: page.night }); st.setNight(page.night); page.fx.forEach(k => st.fx(k, true));
      if (!page.actors.length) ctx.timeout(() => { if (mode === 'edit' && !page.actors.length && cat === 'where') show('who'); hint(); }, 1500);
    }
    // свободное место: рядом с центром, но не друг на друге
    function freeSpot() { const S = [[0, 1.2], [-2.4, 1.2], [2.4, 1.2], [-4.2, 0.8], [4.2, 0.8], [-1.2, 2.6], [1.4, 2.6], [0, -0.8], [3.4, 2.6], [-3.4, 2.6]]; let best = S[0], bd = -1; for (const s of S) { const d = Math.min(9, ...st.actors.map(a => Math.hypot(a.tx - s[0], a.tz - s[1]))); if (d > bd + 0.2) { bd = d; best = s; } if (d > 1.9) return s; } return best; }
    async function addHero(h, at) {
      if (st.actors.length >= 9) { T.say('Сцена полная! Убери кого-нибудь вниз.'); st.actors.forEach(a => { a.sq.v = -2; }); return null; }
      const p = at || freeSpot(), d = Object.assign({ id: T.uid(), x: +p[0].toFixed(2), z: +p[1].toFixed(2), mood: null }, h);
      page.actors.push(d); T.sfx.pop(); const a = await st.add(await specOf(d)); sel = a; a.lift.v = 4; const s = st.screen(a); T.fx.burst(s.x, s.y, 8); save();
      if (heroName(d) && !h.art) T.say(heroName(d) + '!'); hintDone('who');
      return a;
    }
    function dropHero(a) { page.actors = page.actors.filter(x => x.id !== a.id); if (page.rec) { page.rec = null; page.audio = null; drawStrip(); } const s = st.screen(a); T.fx.burst(s.x, Math.min(innerHeight - 90, s.y), 10); st.remove(a); if (sel === a) sel = null; T.sfx.drop(); save(); }

    /** Карточка: нажать — появится на сцене; потянуть вверх — вытащить пальцем */
    function wire(b, o) {
      let s = null, ghost = null;
      b.addEventListener('pointerdown', e => { s = { x: e.clientX, y: e.clientY, id: e.pointerId, out: false }; });
      b.addEventListener('pointermove', e => {
        if (!s || e.pointerId !== s.id) return;
        const dx = e.clientX - s.x, dy = e.clientY - s.y;
        if (!s.out && dy < -14 && -dy > Math.abs(dx) * 0.35 && (o.hero || 'mood' in o)) {
          s.out = true; try { b.setPointerCapture(e.pointerId); } catch (er) {}
          ghost = b.firstChild.cloneNode(true); ghost.className += ' st-ghost'; document.body.appendChild(ghost); T.sfx.click();
        }
        if (ghost) { ghost.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%,-62%) rotate(${Math.max(-12, Math.min(12, dx * 0.05))}deg)`; }
      });
      const end = e => {
        if (!s || e.pointerId !== s.id) return; const q = s; s = null;
        if (ghost) { ghost.remove(); ghost = null; }
        if (e.type === 'pointercancel') return;
        if (!q.out) { if (Math.hypot(e.clientX - q.x, e.clientY - q.y) < 12) { if (o.tap) o.tap(); else if (o.hero) addHero(o.hero()); } return; }
        if (e.clientY > tray.getBoundingClientRect().top + 20) return;
        const p = st.at(e);
        if (o.hero) addHero(o.hero(), p ? [p.x, p.z] : null);
        else if ('mood' in o) { const h = T.world.ray(e).intersectObjects(st.actors.map(a => a.hit), false)[0]; setMood(h ? h.object.userData.actor : sel || lastHero(), o.mood); }
      };
      b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
    }

    // ---------- пальцы на сцене ----------
    const overBin = e => mode === 'edit' && e.clientY > tray.getBoundingClientRect().top + 6;
    st.control(ctx, {
      start(a) { sel = a; },
      move(a, e) { tray.classList.toggle('drop', overBin(e)); tray.classList.add('carry'); },
      tap(a) { const n = nextAct(a); st.act(a, n); T.sfx.boingSoft(); const s = st.screen(a, a.height); T.fx.rise(s.x, s.y, a.kind === 'car' ? 'note' : 'heart', 3); st.recEvent({ a: a.id, act: n }); hintDone('move'); },
      drop(a, e) { const rm = overBin(e); tray.classList.remove('drop', 'carry'); if (rm) { dropHero(a); return; } if (mode === 'edit') { sync(); save(); } hintDone('move'); }
    });

    // ---------- подсказки ведущего (по одному разу) ----------
    let hintT = null, pr = null; const done = new Set();
    const hintDone = k => { done.add(k); if (pr) { pr.stop(); pr = null; } clearTimeout(hintT); hintT = ctx.timeout(hint, 7000); };
    function hint() {
      if (mode !== 'edit' || !ctx.alive) return; if (pr) { pr.stop(); pr = null; }
      if (!page.actors.length) { if (!done.has('who')) { T.say('Кто будет в истории? Позови героев!'); const t = tabs.children[1]; pr = new T.Prompter({ pulse: [cat === 'who' ? cards.children[1] : t] }); pr.pulse(); } }
      else if (!done.has('move')) { done.add('move'); T.say('Подвигай героев пальчиком!'); }
      else if (!page.rec && !done.has('rec')) { done.add('rec'); T.say('Нажми красную кнопку, двигай героев и рассказывай!'); pr = new T.Prompter({ pulse: [recB] }); pr.pulse(); }
    }

    // ---------- СНИМАЕМ ----------
    const LIMIT = 45;
    recB.onclick = async () => {
      if (mode === 'rec') { stopRec && stopRec(); return; }
      if (mode !== 'edit') return;
      if (!st.actors.length) { T.sfx.pop(); show('who'); T.say('Сначала позови героя!'); return; }
      try { await record(); } catch (e) { if (!e || !e.isAbort) console.error(e); }
    };
    let stopRec = null;
    async function record() {
      if (pr) { pr.stop(); pr = null; } clearTimeout(hintT); done.add('rec'); T.stopAudio(); sync(); await cover();
      mode = 'count'; sc.classList.add('filming'); st.shiftTo(0.1); st.camTo({ z: 13.4, y: 4.3 }, 700);
      const mic = T.settings.storyMic === false ? null : await ctx.w(Promise.race([T.mic.start(), T.sleep(15000).then(() => null)]));
      ctx.onKill(() => { if (mic && mode === 'rec') mic.stop(); });
      const keep = { rec: page.rec, audio: page.audio };
      const big = el('div', { class: 'st-count' }); sc.appendChild(big);
      for (const n of [3, 2, 1]) { big.textContent = n; T.replay(big, 'tick', 700); T.sfx.tick(n); await ctx.sleep(700); }
      big.remove();
      mode = 'rec'; sc.classList.add('rec'); T.sfx.clap(); recB.querySelector('span').textContent = 'Стоп!';
      const bar = el('div', { class: 'st-time' }, el('i')), quick = quickBar(); sc.append(bar, quick);
      const start = page.actors.map(a => Object.assign({}, a)), snap = { fx: page.fx.slice(), night: page.night };
      if (mic) mic.begin(); st.recStart();
      const t0 = performance.now();
      await ctx.w(new Promise(res => { stopRec = res; ctx.interval(() => { const k = (performance.now() - t0) / 1000 / LIMIT; bar.firstChild.style.transform = `scaleX(${Math.max(0, 1 - k)})`; if (k >= 1) res(); }, 200); }));
      stopRec = null; const rec = st.recStop(); const audio = mic ? await ctx.w(mic.stop()) : null;
      bar.remove(); quick.remove(); sc.classList.remove('rec'); recB.querySelector('span').textContent = 'Снимаем!'; T.sfx.clap();
      page.rec = rec; page.audio = audio && audio.size > 800 ? audio : null;
      page.fx = snap.fx; page.night = snap.night; page.actors = start;
      // сразу смотрим, что получилось
      mode = 'view'; await ctx.w(T.say('Смотрим, что получилось!'));
      await ctx.w(playPage(st, page, ctx));
      const ok = await ctx.w(new Promise(res => {
        const y = el('button', { class: 'st-yes', html: I.ok + '<span>Нравится!</span>' }), n = el('button', { class: 'st-no', html: T.art.replay() + '<span>Ещё раз</span>' });
        y.onclick = () => res(true); n.onclick = () => res(false); const q = el('div', { class: 'st-ask pop-in' }, n, y); sc.appendChild(q); st._ask = q; T.say('Нравится?');
      }));
      st._ask.remove(); if (ok) { sc.classList.remove('filming'); st.shiftTo(0.185); st.camTo({}, 700); } mode = 'edit';
      if (!ok) { page.rec = keep.rec; page.audio = keep.audio; await loadPage(); T.sfx.pop(); return record(); }
      T.sfx.win(); T.confetti(26); T.aba.skill('story_make'); T.aba.record('story_make', { errors: 0, level: 0 });
      drawStrip(); save(true); resetPos();
      const nx = pi + 1 < story.pages.length;
      await ctx.w(T.say(nx ? 'Здорово! А что было потом?' : 'Ура! История готова! Давай смотреть!'));
      const p2 = new T.Prompter({ pulse: [nx ? strip.querySelectorAll('.st-page')[pi + 1] : watch] }); p2.pulse(); ctx.timeout(() => p2.stop(), 5000); ctx.onKill(() => p2.stop());
    }
    function resetPos() { page.actors.forEach(d => { const a = st.get(d.id); if (a) { a.tx = d.x; a.tz = d.z; a.mood(d.mood); } }); }
    function quickBar() {
      const q = el('div', { class: 'st-quick' });
      MOODS.slice(0, 6).forEach(([k]) => { const b = el('button', { html: T.moodSvg(k) }); b.onclick = () => setMood(sel || lastHero(), k); q.appendChild(b); });
      WONDERS.slice(0, 4).forEach(([k, , e]) => { const b = el('button', { class: 'emo' }, e); b.onclick = () => wonder(k); q.appendChild(b); });
      return q;
    }

    // ---------- идея / рисунок / просмотр ----------
    idea.onclick = async () => {
      if (mode !== 'edit') return;
      const n = story._idea = ((story._idea == null ? T.randInt(0, 7) : story._idea) + 1) % T.STORY_IDEAS.length, d = T.STORY_IDEAS[n];
      const used = story.pages.some(p => p.rec || p.audio);
      T.sfx.chime();
      if (used) { page.place = d.pages[0][0]; } else { story.pages = d.pages.map(parseIdea); story.pages.forEach((p, i) => { p.touched = true; }); pi = 0; page = story.pages[0]; }
      drawStrip(); save(); await loadPage(); hintDone('who'); T.say(d.say);
    };
    async function drawHero() {
      mode = 'draw';
      const blob = await ctx.w(T.drawPad(sc, ctx, { title: 'Нарисуй героя!' })); mode = 'edit';
      if (!blob) return;
      const d = await DB.addDrawing(blob); drawn.unshift(d); drawCache = drawn; show('who');
      const a = await addHero({ art: d.id, name: '' }); if (a) { st.act(a, 'dance'); T.confetti(20); } T.say('Ух ты! Рисунок ожил!');
    }
    watch.onclick = async () => {
      if (mode !== 'edit') return; if (!story.pages.some(p => p.actors.length)) { T.sfx.pop(); show('who'); T.say('Сначала позови героя!'); return; }
      sync(); await cover(); await DB.save(story); dirty = false; T.sfx.open(); open({ play: story.id });
    };
    page.touched = true; drawStrip(); show(page.actors.length ? 'who' : 'where');
    if (page.actors.length) await loadPage();
    await ctx.sleep(700);
    if (story.fresh) { delete story.fresh; T.say('Где будет история? Выбери место!'); hintT = ctx.timeout(() => { if (!page.actors.length && cat === 'where') show('who'); hint(); }, 9000); } else hintT = ctx.timeout(hint, 5000);
  }

  // =====================================================================
  //  ПОКАЗ
  // =====================================================================
  /** Проиграть страницу на открытой сцене: герои уже стоят */
  async function playPage(st, page, ctx) {
    page.actors.forEach(d => { const a = st.get(d.id); if (a) { a.x = a.tx = d.x; a.z = a.tz = d.z; a.mood(d.mood || null); a.moved = false; } });
    for (const k of Object.keys(st.fxs)) if (!page.fx.includes(k) && k !== st.autoFx) st.fx(k, false); page.fx.forEach(k => st.fx(k, true)); st.setNight(page.night);
    if (page.rec) {
      if (page.audio) T.playUrl(T.blobUrl(page.audio));
      await ctx.w(st.play(page.rec, e => applyEvent(st, e)));
      await ctx.sleep(350);
    } else {
      // не снимали — герои сами показываются по очереди
      for (const d of page.actors) { const a = st.get(d.id); if (!a || a.kind === 'prop') continue; st.act(a, 'joy'); T.sfx.boingSoft(); await ctx.w(heroName(d) && !d.art ? T.say(heroName(d) + '!') : T.sleep(700)); if (d.mood && T.MOOD_SAY[d.mood]) { st.act(a, 'yes'); await ctx.w(T.say(T.MOOD_SAY[d.mood])); } }
      await ctx.sleep(500);
    }
  }
  T.playStoryPage = playPage;

  async function cinema(root, ctx, params) {
    T.scene.pause(true);
    const story = await ctx.w(DB.get(params.play)); if (!story) { T.app.go('studio'); return; }
    const sc = el('div', { class: 'screen cinema' }), cap = el('div', { class: 'cin-cap' });
    const L = el('div', { class: 'curtain l' }), R = el('div', { class: 'curtain r' }), top = el('div', { class: 'pelmet' });
    const title = el('div', { class: 'cin-title' }, el('b', {}, story.title), el('span', {}, T.childName() ? 'Автор: ' + T.childName() : 'Моя история'));
    sc.append(cap, L, R, title, top); root.appendChild(sc);
    const pages = story.pages.filter(p => p.actors.length);
    const st = await T.Stage.open(ctx, pages[0].place, { shift: [0, 0.03], night: pages[0].night });
    if (!st) return;
    st.control(ctx, { canDrag: () => false, tap(a) { st.act(a, 'joy'); T.sfx.boingSoft(); } });
    const put = async p => { st.clear(); for (const d of p.actors) { const s = await specOf(d); if (st.dead) return; await st.add(s); } };
    T.music.start();
    await put(pages[0]);
    await ctx.sleep(500); T.sfx.fanfare(); await ctx.w(T.say(story.title + '!')); await ctx.sleep(500);
    title.classList.add('off'); sc.classList.add('open'); T.sfx.curtain(); await ctx.sleep(900);
    for (let i = 0; i < pages.length; i++) {
      const p = pages[i];
      if (i) {
        await ctx.w(T.fx.cover({ col: ['#fff6dc', '#ffe3a3', '#ffc93c'] })); st.clear(); await st.place(p.place, { night: p.night, first: true }); await put(p); T.sfx.pageTurn(); T.fx.reveal(); await ctx.sleep(500);
      }
      st.camTo({ z: 11.6, y: 3.7 }, 9000);
      if (!p.audio) await ctx.w(T.say(i === 0 ? T.pick(['Жили-были…', 'Однажды…']) : i === pages.length - 1 ? 'И вот…' : 'А потом…'));
      if (!p.audio && (i === 0 || pages[i - 1].place !== p.place)) await ctx.w(T.say('Это случилось ' + T.PLACES[p.place].loc + '.'));
      await playPage(st, p, ctx);
      st.cam = null; st.c = Object.assign({}, st.base);
    }
    st.actors.forEach((a, i) => setTimeout(() => { if (!st.dead) st.act(a, 'dance'); }, i * 160));
    T.confetti(70); T.sfx.tada(); T.music.stop();
    title.innerHTML = ''; title.append(el('b', {}, 'Конец!')); title.classList.remove('off'); title.classList.add('end');
    await ctx.w(T.say('Вот и конец! Какая замечательная история!'));
    const again = el('button', { class: 'cin-btn', html: T.art.replay() + '<span>Ещё раз</span>' }), edit = el('button', { class: 'cin-btn y', html: I.pencil + '<span>Изменить</span>' }), shelfB = el('button', { class: 'cin-btn g', html: I.ok + '<span>На полку</span>' });
    again.onclick = () => open({ play: story.id, r: Math.random() }); edit.onclick = () => open({ edit: story.id }); shelfB.onclick = () => { T.sfx.pop(); open({}); };
    const row = el('div', { class: 'cin-row pop-in' }, again, edit, shelfB); sc.appendChild(row);
    const del = el('button', { class: 'cin-del' }, el('div', { class: 'hold-fill' }), 'Взрослым: удерживайте, чтобы удалить');
    T.holdButton(del, 2000, async () => { await DB.del(story.id); open({}); }); sc.appendChild(del);
  }
})(window.T);
