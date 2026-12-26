/* «Мультики» — короткие 3D-мультики (играются прямо в игре, с фото и голосами семьи)
   и свои видео, загруженные взрослым (видеомоделирование).
   В мультиках можно нажимать на героев, а иногда они сами просят помочь. */
(function (T) {
  'use strict';
  const el = T.el;
  const people = () => T.activePeople().slice(0, 4);

  const CARTOONS = [
    { id: 'visit', title: 'В гости к родным', m: 'house2', col: ['#ffd0b8', '#ff7a59', '#d4573a'], place: 'village',
      script: () => ['@ village', '+ tr mycar -9 1.4', ': Трактор едет в гости!', 'tr -> -2.4 1.4',
        ...people().flatMap((p, i) => [
          async D => { T.sfx.knock(); await D.ctx.sleep(500); await D.say('Тук-тук! Кто там?'); const sp = T.personSpec(p); D.a.p = await D.ctx.w(D.st.add(Object.assign({ id: 'p', x: 2.6, z: 1.2 }, sp))); T.sfx.door(); D.st.act(D.a.p, 'jump'); await D.say('Привет! Это ' + p.name.toLowerCase() + '!', T.voiceUrl(p, 'hello')); },
          '& p ! wave', 'tr ! beep', async D => { D.a.p.mood('love'); await D.say(p.name + '!'); await D.st.go(D.a.p, -5 + i * 1.7, 3); D.a['f' + i] = D.a.p; D.a.p.mood(null); D.a.p = null; }
        ]), 'fx hearts', '& all ! dance', ': Вся семья вместе! Как хорошо!', 'wait 1200'] },
    { id: 'dragon', title: 'Дракончик и шарик', m: 'dragon', col: ['#d6f5c4', '#63cf7a', '#3c9a5c'], place: 'castle',
      script: () => `@ castle
        + d dragon -1 1.2 happy
        + b balloon 0.6 1.2
        : Дракончик играет с шариком.
        d ! jump
        & b -> 5.6 -1.4 3
        : Ой! Шарик улетел!
        d ~ sad
        look d
        d> Мой шарик! Мне грустно.
        wide
        + p princess -6 1.4 d=princess
        p -> -2.6 1.4
        p ~ question
        p> Почему ты грустишь?
        d> Помоги мне, пожалуйста!
        ? p Нажми на принцессу! Она поможет.
        p ~ idea
        p -> 4.4 0
        & b -> 1.4 1.8 3
        p -> 0.8 0.8
        p> Вот твой шарик!
        d ~ happy
        d> Спасибо!
        & d ! dance
        fx hearts
        p> Давай играть вместе!
        all ! dance
        : Если грустно, можно попросить о помощи.` },
    { id: 'birthday', title: 'День рождения панды', m: 'cake', col: ['#ffe2c7', '#ffa76b', '#d9804a'], place: 'home',
      script: () => `@ home
        + p panda -1 1.2 happy
        : У панды день рождения!
        + c cake 1.2 1.8
        p> Какой большой торт!
        sfx knock
        : Тук-тук! Гости пришли!
        + b bunny 6.2 1
        b -> 3.4 1
        b> С днём рождения!
        + g gift 2.4 2.4
        + k koala 6.2 -0.4
        k -> 2.4 -0.6
        k> Поздравляю!
        p ~ surprised
        ? g Нажми на подарок! Что там?
        - g
        + m ball 2.4 2.4
        p ~ love
        p> Мячик! Спасибо!
        look c
        : Дуем на свечи. Фу-у-у!
        sfx whoosh
        wait 500
        sfx fanfare
        wide
        fx stars
        all ! dance
        : Весёлый праздник! С днём рождения, панда!` },
    { id: 'moon', title: 'Полёт на Луну', m: 'rocket', col: ['#d5d0ff', '#7c6bff', '#4d3fc4'], place: 'meadow',
      script: () => [`@ meadow
        + r rocket 1.6 0
        + me me -2 1.4 happy
        : Наша ракета готова!
        ? r Нажми на ракету! Летим!
        me -> 0.8 0.6
        - me
        : Пять, четыре, три, два, один… Пуск!
        sfx whoosh`,
        async D => { const r = D.a.r; for (let k = 0; k < 26; k++) { r.liftTo = k * k * 0.022; const s = D.st.screen(r, 0); T.fx.emit({ shape: 'dot', x: s.x + T.rand(-14, 14), y: s.y, vy: 120, r: T.rand(8, 18), c: k % 2 ? '#ffd23f' : '#ffffff', life: 0.7 }); await D.ctx.sleep(70); } },
        `@ moon
        + r rocket -3.4 0
        + me me -1.6 1.4 surprised
        : Мы на Луне! Здесь тихо и темно.
        + a alien 6 0.6
        me -> -0.6 1.4
        a -> 2.4 1
        a ~ happy
        a> Привет! Давай дружить!
        me ~ happy
        me> Давай! У меня есть печенье!
        + c cookie 0.8 2.2
        a ! eat
        a> Очень вкусно!
        fx stars
        & a ! dance
        me ! dance
        : Вот так у нас появился новый друг!`] },
    { id: 'winter', title: 'Снеговик и ёлочка', m: 'snowman', col: ['#dff2ff', '#7cc3ee', '#4a8fc4'], place: 'winter',
      script: () => `@ winter
        + s snowman -2 1 happy
        : Пришла зима. Идёт снег!
        + t xmastree 1.8 -0.4
        s> Какая ёлочка! Давай её украсим!
        + b bunny -6 1.6
        b -> -3.6 2
        + p penguin 6 1.6
        p -> 4 1.6
        ? t Нажми на ёлочку! Пусть загорятся огоньки!
        fx stars
        sfx fanfare
        & t ! spin
        s ~ love
        b> Ура! Как красиво!
        + g gift 0.4 1.8
        + h gift 2.8 1.6
        : А под ёлочкой подарки!
        & all ! dance
        : С Новым годом!` },
    { id: 'dark', title: 'Зайчик и ночь', m: 'bunny', col: ['#cfd6ff', '#7c8cff', '#5563d6'], place: 'bedroom',
      script: () => `@ bedroom
        + b bunny -1.4 1.2
        : Вечер. Зайчику пора спать.
        night
        b ~ scared
        look b
        b> Темно. Мне страшно!
        wide
        + m mom 6 0.8
        m -> 0.8 1
        m> Я рядом. Давай подышим.
        : Вдох… И выдох…
        b ! yes
        : Ещё раз. Вдох… И выдох…
        b ~ calm
        + l lamp 2.4 1.6
        ? l Нажми на лампу! Станет светлее.
        day
        b ~ happy
        b> Теперь не страшно!
        night
        fx stars
        b ~ sleepy
        : Зайчик спит. Спокойной ночи!` },
    { id: 'wash', title: 'Трактор моется', m: 'monster', col: ['#bff2f7', '#3cc6d6', '#1f9aa8'], place: 'village',
      script: () => ['@ village', '+ t mycar -8 1.2', ': Трактор работает в поле.', 't -> 2 1.2', 'sfx drop', async D => { D.mud = T.mud(D.a.t.h, 26); }, 't ~ surprised', ': Ой! Трактор испачкался!',
        ': Надо помыться!', 't -> -0.4 1.6', '? t Нажми на трактор! Включим водичку!', 't ~ -', 'fx rain', ': Моем, моем!',
        async D => { for (const m of D.mud) { T.sfx.bubble(); m.removeFromParent(); const s = D.st.screen(D.a.t); T.fx.emit({ shape: 'dot', x: s.x + T.rand(-90, 90), y: s.y + T.rand(-60, 60), r: T.rand(8, 18), c: '#e6f7ff', vy: -90, life: 1 }); await D.ctx.sleep(120); } },
        'fx rain off', 'fx bubbles', 't ~ happy', 'sfx fanfare', ': Вот! Трактор чистый!', '& t ! spin', ': А теперь помоем ручки, как трактор!'] },
    { id: 'traffic', title: 'Красный — стоп!', m: 'light3', col: ['#cfe0f0', '#6f8ba8', '#4e6884'], place: 'city',
      script: () => ['@ city', '+ l light3 3.6 -1.1 s=2.3', '+ t mycar -8 1.2', async D => { T.setLight(D.a.l.h, 'green'); }, ': Трактор едет по дороге.', 't -> -1 1.2',
        async D => { T.setLight(D.a.l.h, 'yellow'); T.sfx.think(); await D.ctx.sleep(900); T.setLight(D.a.l.h, 'red'); }, ': Красный — стоп!', '+ b chick 2 -2.4', '& b -> 2 3 1.6', ': Цыплёнок переходит дорогу.', ': Ждём. Трактор ждёт спокойно.', 'wait 1200',
        async D => { T.setLight(D.a.l.h, 'green'); T.sfx.chime(); }, ': Зелёный — поехали!', 't ! beep', 't -> 8 1.2', ': Молодец, трактор!'] },
    { id: 'friends', title: 'Друзья трактора', m: 'firetruck', col: ['#ffcfc4', '#ff5a4a', '#c83a2d'], place: 'city',
      script: () => ['@ city', '+ t mycar -4.4 -0.6', ': К трактору едут друзья!', ...['firetruck', 'ambulance', 'police', 'garbage', 'bulldozer'].flatMap((k, i) => [`+ c${i} ${k} 9 1.4`, `c${i} -> 0.4 1.4`, `c${i} ! beep`, `: ${T.M3D[k].name}!`, `& c${i} -> ${[-4.8, -1.8, 1.4, 4.6, 4.4][i]} ${[2.4, 2.8, 2.9, 2.4, -0.4][i]}`]), 'fx stars', '& all ! joy', ': Все друзья вместе! Бип-бип!'] },
    { id: 'harvest', title: 'Урожай', m: 'wheat', col: ['#fff1a8', '#e8bb2c', '#b98d0e'], place: 'village',
      script: () => ['@ village', '+ t mycar -8 2.4', ': Весна. Трактор пашет поле.', 't -> 7 2.4 3', ': Сажаем зёрнышки.',
        async D => { D.g = []; for (let i = 0; i < 9; i++) { D.g.push(await D.ctx.w(D.st.add({ k: 'seed3', x: -4 + i, z: 1.2 + (i % 2) * 0.7, s: 0.3 }))); T.sfx.pop(); await D.ctx.sleep(150); } },
        '+ s sunny -4 -2', 'fx rain', ': Светит солнышко, идёт дождик.', 'fx rain off',
        async D => { for (const kind of ['sprout', 'wheatS', 'wheat']) { const n = []; for (const a of D.g) { const x = a.x, z = a.z; D.st.remove(a); n.push(await D.ctx.w(D.st.add({ k: kind, x, z, s: kind === 'sprout' ? 0.5 : 0.8 }))); T.sfx.bubble(); await D.ctx.sleep(80); } D.g = n; await D.ctx.sleep(500); } },
        'sfx chime', ': Выросла пшеница!', '+ k truck -9 1.4', ': Грузовик собирает урожай.',
        async D => { D.st.go(D.a.k, 6, 1.4, { speed: 4 }); for (const a of D.g) { const until = performance.now() + 6000; while (D.a.k.x < a.x - 0.3 && performance.now() < until) await D.ctx.sleep(60); const s = D.st.screen(a); T.fx.burst(s.x, s.y, 5, { color: '#ffd23f' }); D.st.remove(a); T.sfx.snap(); } },
        ...['bread', 'croissant', 'cookie'].map((k, i) => `+ f${i} ${k} ${-1.6 + i * 1.7} 1.8 s=1.1`), 'fx stars', ': Из зёрнышек сделали хлеб! Ура!', '& all ! spin', 'wait 900'] },
    { id: 'goodnight', title: 'Спокойной ночи', m: 'moon3', col: ['#cfd6ff', '#7c8cff', '#5563d6'], place: 'village',
      script: () => `@ village
        + s sunny 4 -2
        + t mycar -6 1.6
        : Вечер. Трактор много работал.
        t -> -0.6 1.4 3
        - s
        night
        + m moon3 3.6 -2
        t ~ sleepy
        : Трактор устал. Пора спать.
        look t
        t ~ zzz
        sfx sleep
        : Спокойной ночи, трактор!
        wait 1500` }
  ];
  T.CARTOONS = CARTOONS;

  // ---------- Свои видео ----------
  async function videoList() {
    const db = (await T.store.all('videos')) || [];
    return db.map(v => ({ id: v.id, title: v.title || 'Видео', url: T.blobUrl(v.blob), video: true })).concat(T.assetVideos().map(v => Object.assign(v, { video: true })));
  }

  T.sections.cartoons = {
    host: true,
    scene: 'meadow',
    async enter(root, ctx, params) {
      const done = () => {
        if (params.endSession) T.app.go('goodnight', { after: true });
        else if (params.reward) T.app.go('choose');
        else T.app.go('cartoons');
      };
      if (params.play && T.g3d.ok) { const c = CARTOONS.find(x => x.id === params.play); if (c) { await play(root, ctx, c, params); done(); return; } }
      const sc = el('div', { class: 'screen' }); root.appendChild(sc);
      if (params.play && !T.g3d.ok) { await ctx.sleep(800); done(); return; }
      if (params.video) { await playVideo(sc, ctx, params.video, params); done(); return; }
      const vids = await ctx.w(videoList());
      let items = (T.g3d.ok ? CARTOONS.filter(c => c.id !== 'goodnight') : []).concat(vids);
      if (params.reward) items = T.shuffle(items).slice(0, 3);       // в награду — выбор из трёх
      sc.appendChild(el('div', { class: 'toon-head', style: { '--l': '#cbd2ff', '--c': '#6b7bff', '--d': '#4a58d6' } }, el('span', {}, params.reward ? 'Какой мультик?' : 'Мультики')));
      const per = 8; let pg = Math.min(T.app._toonPg || 0, Math.max(0, Math.ceil(items.length / per) - 1)); const grid = el('div', { class: 'toon-grid' });
      const prev = el('button', { class: 'pager-btn prev', 'aria-label': 'Назад', html: T.art.prev() }), next = el('button', { class: 'pager-btn next', 'aria-label': 'Ещё', html: T.art.next() });
      const draw = () => {
        T.app._toonPg = pg; grid.innerHTML = '';
        items.slice(pg * per, pg * per + per).forEach((it, i) => {
          const col = it.col || ['#e6e9f2', '#8a97b8', '#5d6a8c'];
          const b = el('button', { class: 'toon pop-in', style: { '--l': col[0], '--c': col[1], '--d': col[2], animationDelay: i * 0.05 + 's' } }, el('div', { class: 'screenp' }, it.video ? el('div', { class: 'tv', html: T.art.tv() }) : T.g3d.img(it.m), el('i', { html: T.art.playWhite() })), el('span', {}, it.title));
          b.onclick = () => { T.sfx.open(); T.app.go('cartoons', Object.assign({}, params, it.video ? { video: it } : { play: it.id, veil: { col, icon: T.icon({ m: it.m }), name: it.title } })); };
          grid.appendChild(b);
        });
        prev.style.display = pg > 0 ? '' : 'none'; next.style.display = (pg + 1) * per < items.length ? '' : 'none';
      };
      prev.onclick = () => { pg--; T.sfx.whoosh(); draw(); }; next.onclick = () => { pg++; T.sfx.whoosh(); draw(); };
      sc.append(grid, prev, next); draw();
      T.say(params.reward ? 'Какой мультик посмотрим?' : 'Выбери мультик!');
    }
  };

  async function play(root, ctx, c, params) {
    T.scene.pause(true); T.host.show(false);
    T.app.chrome({ home: !params.endSession, tokens: false });
    const sc = el('div', { class: 'screen toonplay' }), cap = el('div', { class: 'toon-cap' }); sc.appendChild(cap); root.appendChild(sc);
    const st = await T.Stage.open(ctx, c.place, { shift: [0, 0.03] }); if (!st) return;
    const D = new T.Director(ctx, st, { caption: cap }); window.__D = D;
    if (!params.endSession) { const pb = el('button', { class: 'toon-pause', 'aria-label': 'Пауза', html: T.art.pause() }); pb.onclick = () => { D.pause(!D.paused); pb.innerHTML = D.paused ? T.art.play() : T.art.pause(); T.sfx.click(); }; sc.appendChild(pb); }
    T.music.start(); await ctx.sleep(500);
    await D.run(c.script()); T.music.stop(); D.cap('');
    if (c.id !== 'goodnight') { T.confetti(40); T.sfx.tada(); await ctx.w(T.say('Мультик закончился!')); }
    await ctx.sleep(1000);
  }

  async function playVideo(sc, ctx, v, params) {
    T.app.chrome({ home: true, tokens: false });
    const wrap = el('div', { class: 'video-wrap' });
    const video = el('video', { src: v.url, playsinline: true, 'webkit-playsinline': true });
    video.volume = Math.min(1, (T.settings.vol && T.settings.vol.voice) || 1);
    wrap.appendChild(video); sc.appendChild(wrap);
    const ctrl = el('div', { class: 'cartoon-ctrl' });
    const pb = el('button', { 'aria-label': 'Пауза', html: T.art.pause() });
    pb.onclick = () => { if (video.paused) video.play(); else video.pause(); pb.innerHTML = video.paused ? T.art.play() : T.art.pause(); };
    ctrl.appendChild(pb); sc.appendChild(ctrl);
    ctx.onKill(() => { try { video.pause(); } catch (e) {} });
    video.play().catch(() => { pb.innerHTML = T.art.play(); });
    const limit = params.reward ? Math.max(1, T.settings.rewardMin || 2) * 60000 : 0;
    await ctx.w(new Promise(res => {
      video.onended = res; video.onerror = res;
      if (limit) ctx.timeout(async () => { video.pause(); await T.say('Мультик закончился! Поехали дальше.'); res(); }, limit);
    }));
  }
})(window.T);
