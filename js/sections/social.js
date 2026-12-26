/* «Как это бывает» — социальные истории (по принципам Кэрол Грей):
   спокойно и честно рассказываем, что будет, что чувствуют люди и что можно сделать.
   Описаний намного больше, чем советов; никаких «нельзя» и «должен»; хороший конец.
   Ребёнок сам листает. Взрослый может поменять текст страниц и добавить фото настоящего места. */
(function (T) {
  'use strict';
  const el = T.el;

  // Страница: { t: текст, s: сценарий без речи до текста, a: действия после текста }
  const S = T.SOCIAL = [
    { id: 'doctor', name: 'Я иду к доктору', m: 'doctor', col: ['#c8f5ec', '#3fc4ac', '#23917d'], pages: [
      { p: 'city', s: '+ c mycar -7 1.3\n& c -> 0 1.3 3', t: 'Сегодня мы едем к доктору.', a: '' },
      { p: 'clinic', s: '+ d doctor 3 0.4 happy d=doctor\n+ m me -4.6 1.4\n+ w mom -5.6 0.4\n& m -> -0.6 1.4\n& w -> -2.4 0.6', t: 'Доктор добрый. Доктор помогает детям быть здоровыми.', a: 'd ! wave' },
      { p: 'clinic', s: '+ d doctor 1 1 happy d=doctor\n+ m me -1.2 1.4\n+ w mom -3.4 0.6\nlook m', t: 'Доктор слушает моё сердце. Тук-тук, тук-тук!', a: 'm ~ love' },
      { p: 'clinic', s: '+ d doctor 1 1 d=doctor\n+ m me -1.2 1.4 scared\n+ w mom -3 1', t: 'Иногда мне немного страшно. Это нормально. Мама рядом.', a: 'w -> -2.4 1.4\nw ~ love' },
      { p: 'clinic', s: '+ d doctor 1.4 1 d=doctor\n+ m me -1.2 1.4\n+ w mom -3 0.8', t: 'Можно взять маму за руку и подышать. Вдох… Выдох…', a: 'm ~ calm' },
      { p: 'clinic', s: '+ d doctor 1.6 0.8 happy d=doctor\n+ m me -1.2 1.4 happy\n+ w mom -3 0.8 happy\nfx stars', t: 'Всё! Осмотр закончился. У меня получилось!', a: 'all ! dance' }] },
    { id: 'hair', name: 'Я иду стричься', m: 'barber', col: ['#ffe0ee', '#ff8fc0', '#d95f96'], pages: [
      { p: 'barber', s: '+ m me -5 1.4\n+ w mom -6 0.6\n+ b barber 2.4 0.4 happy d=barber\n& m -> -1.4 1.4\n& w -> -3.6 0.6', t: 'Мои волосы выросли. Мы пришли в парикмахерскую.', a: 'b ! wave' },
      { p: 'barber', s: '+ m me -0.6 1.4\n+ b barber 1.6 0.6 d=barber', t: 'Я сижу на стуле. На мне накидка, чтобы волосы не кололись.', a: 'm ! sit' },
      { p: 'barber', s: '+ m me -0.6 1.4\n+ b barber 1.2 0.8 d=barber', t: 'Ножницы делают чик-чик. Волосам не больно!', a: 'sfx snap\nwait 250\nsfx snap\nwait 250\nsfx snap' },
      { p: 'barber', s: '+ m me -0.6 1.4 surprised\n+ b barber 1.2 0.8 d=barber', t: 'Машинка жужжит. Это громко, но быстро проходит.', a: 'b ~ calm' },
      { p: 'barber', s: '+ m me -0.6 1.4 calm\n+ b barber 1.6 0.6 d=barber\n+ w mom -3 0.8', t: 'Если мне трудно, я показываю: стоп. Мы немного подождём.', a: 'm ! no' },
      { p: 'barber', s: '+ m me -0.6 1.4 happy\n+ b barber 1.8 0.6 happy d=barber\n+ w mom -3 0.8 love\nfx stars', t: 'Готово! Какая красивая стрижка!', a: 'all ! dance' }] },
    { id: 'garden', name: 'Я иду в садик', m: 'abc3', col: ['#fff1a8', '#ffc53d', '#d99d12'], pages: [
      { p: 'city', s: '+ m me -6 1.4\n+ w mom -7 0.8\n& m -> -0.6 1.4 2.4\n& w -> -2 0.8 2.4', t: 'Утро. Мы с мамой идём в детский сад.', a: '' },
      { p: 'garden', s: '+ m me -3 1.4\n+ w mom -4.6 0.8\n+ t teacher 2.6 0.4 happy', t: 'В садике меня встречает воспитатель. Воспитатель мне рад!', a: 't ! wave' },
      { p: 'garden', s: '+ m me -1 1.4 sad\n+ w mom -3 0.8\n+ t teacher 2.6 0.4', t: 'Мама говорит: пока-пока! Мама всегда возвращается.', a: 'w ! wave\nw -> -9 0.8' },
      { p: 'garden', s: '+ m me -1.4 1.4 happy\n+ a kid 1.4 1.4\n+ b hostBoy 3 0.6\n+ c cube_red 0 2.4\n+ e cube_blue 0.9 2.6', t: 'В садике есть игрушки и дети. Можно играть вместе или рядом.', a: 'a ! jump' },
      { p: 'garden', s: '+ m me -1.4 1.4\n+ t teacher 2.4 0.6\n+ s soup -0.2 2.2', t: 'Мы гуляем, кушаем и отдыхаем.', a: 'm ! eat' },
      { p: 'garden', s: '+ m me 0 1.4 happy\n+ w mom -8 0.8 love\n& w -> -1.8 1.2', t: 'Вечером приходит мама. Мы обнимаемся и идём домой!', a: 'fx hearts\nall ! dance' }] },
    { id: 'shop', name: 'Мы идём в магазин', m: 'paperbag', col: ['#d6ebff', '#4aa8ff', '#2a7fd6'], pages: [
      { p: 'shop', s: '+ m me -5 1.4\n+ w mom -6 0.6\n& m -> -1.2 1.4\n& w -> -3 0.6', t: 'Мы пришли в магазин. Здесь много еды и людей.', a: '' },
      { p: 'shop', s: '+ m me -1.2 1.4\n+ w mom -3 0.6\n+ l book3 0.6 1.8', t: 'У нас есть список. Сегодня мы купим хлеб, молоко и яблоки.', a: 'w ~ idea' },
      { p: 'shop', s: '+ m me -1.2 1.4 happy\n+ w mom -3 0.6\n+ a bread 0.4 1.8 s=1.4\n+ b milk 1.6 1.8 s=1.4\n+ c apple 2.8 1.8 s=1.6', t: 'Я помогаю! Кладу продукты в корзину.', a: 'm ! jump' },
      { p: 'shop', s: '+ m me -1.2 1.4 sad\n+ w mom -3 0.8\n+ t ball 1.4 1.8 s=1.5', t: 'Я вижу игрушку. Сегодня мы её не покупаем. Мне немного грустно, и это пройдёт.', a: 'w ~ love' },
      { p: 'shop', s: '+ k teacher 5.2 -0.6\n+ m me 0.6 1.6\n+ w mom 2.4 0.6', t: 'На кассе мы ждём свою очередь. Можно считать до пяти.', a: 'm ~ calm' },
      { p: 'home', s: '+ m me -0.6 1.4 happy\n+ w mom 1.4 1 happy\n+ g paperbag 3 1.8 s=1.4', t: 'Мы всё купили и пришли домой. Спасибо за помощь!', a: 'all ! dance' }] },
    { id: 'teeth', name: 'Я чищу зубы', m: 'sink', col: ['#c4ecff', '#3fb4f2', '#1f8cc9'], pages: [
      { p: 'bath', s: '+ m me -4 1.4\n& m -> 0 1.4', t: 'Утром и вечером я чищу зубы.', a: '' },
      { p: 'bath', s: '+ m me 0 1.4\nlook m', t: 'Я беру щётку. Мама кладёт немножко пасты.', a: 'm ! yes' },
      { p: 'bath', s: '+ m me 0 1.4\nfx bubbles\nlook m', t: 'Чищу верхние зубы. Чищу нижние зубы. Щекотно!', a: 'm ! dance' },
      { p: 'bath', s: '+ m me 0 1.4\nfx rain', t: 'Полощу рот водичкой. Буль-буль-буль!', a: 'sfx bubble\nwait 200\nsfx bubble\nwait 200\nsfx bubble' },
      { p: 'bath', s: '+ m me 0 1.4 happy\nfx stars', t: 'Зубы чистые и блестят. Какая красивая улыбка!', a: 'm ! dance' }] },
    { id: 'toilet', name: 'Я хожу в туалет', m: 'toilet', col: ['#e3d4ff', '#a37bff', '#7c55d9'], pages: [
      { p: 'home', s: '+ m me -1 1.4\n+ b ball 1 2', t: 'Я играю. Животик говорит: пора в туалет.', a: 'm ~ idea' },
      { p: 'home', s: '+ m me -1 1.4\n+ w mom 2 0.8', t: 'Я говорю или показываю: хочу в туалет! Мне помогут.', a: 'w ! yes' },
      { p: 'bath', s: '+ m me 1 0.6\n& m -> 4.4 0.2 2', t: 'Я иду в туалет и сажусь. Можно посидеть и подождать.', a: 'm ~ calm' },
      { p: 'bath', s: '+ m me 4.4 0.4\nfx rain', t: 'Потом я нажимаю кнопку. Вода шумит: ш-ш-ш! Это просто вода.', a: 'sfx whoosh' },
      { p: 'bath', s: '+ m me 1.6 0.8\nfx bubbles', t: 'Мою руки с мылом.', a: 'm ! yes' },
      { p: 'home', s: '+ m me -0.4 1.4 happy\n+ w mom 1.8 1 love\nfx stars', t: 'Получилось! А теперь можно играть дальше.', a: 'all ! dance' }] },
    { id: 'angry', name: 'Когда я злюсь', m: 'heart3', col: ['#ffd4cc', '#ff6b5a', '#d34a3a'], pages: [
      { p: 'home', s: '+ m me -0.6 1.4\n+ a cube_red 1.2 1.6\n+ b cube_blue 2.2 2', t: 'Башня упала. Я злюсь!', a: 'm ~ angry\nm ! jump' },
      { p: 'home', s: '+ m me -0.6 1.4 angry\nlook m', t: 'Злиться можно. Все люди иногда злятся.', a: '' },
      { p: 'home', s: '+ m me -0.6 1.4 angry\nfx bubbles', t: 'Я делаю медленный вдох… и выдох… Ещё раз: вдох… и выдох…', a: 'm ~ calm' },
      { p: 'home', s: '+ m me -0.6 1.4 calm\n+ w mom 1.6 1', t: 'Можно сказать: я злюсь, помоги мне!', a: 'w ~ love\nw -> 0.8 1.4' },
      { p: 'home', s: '+ m me -0.6 1.4 calm\n+ w mom 1 1.2\n+ p panda -2.6 1.8 s=0.8', t: 'Можно обнять мишку или посидеть в тишине.', a: 'p -> -1.7 1.8' },
      { p: 'home', s: '+ m me -0.6 1.4 happy\n+ w mom 1 1.2 happy\n+ a cube_red 2.6 1.8\n+ b cube_blue 3.6 1.8\nfx hearts', t: 'Злость ушла. Теперь можно построить башню снова!', a: 'all ! dance' }] },
    { id: 'guests', name: 'К нам пришли гости', m: 'gift', col: ['#ffd1ec', '#ff6fc4', '#d64a9f'], pages: [
      { p: 'home', s: '+ m me -1 1.4\n+ w mom 1 0.8 happy\n+ c cake 3 1.8', t: 'Сегодня к нам придут гости. Будет праздник!', a: 'm ! jump' },
      { p: 'home', s: '+ m me -1 1.4\n+ g grandma 7 1.2\n+ d grandpa 8 0.4\nsfx knock\n& g -> 2.4 1.2\n& d -> 4 0.6', t: 'Тук-тук! Гости пришли. Можно помахать рукой: привет!', a: 'm ! wave\ng ! wave' },
      { p: 'home', s: '+ m me -1 1.4 surprised\n+ g grandma 2 1.2\n+ d grandpa 3.6 0.6\n+ f friend 0.6 -0.4\n+ b kid 5 1.6', t: 'Дома стало шумно и много людей.', a: 'g ! dance' },
      { p: 'bedroom', s: '+ m me 0 1.4 calm\n+ p panda 1.6 1.8 s=0.8', t: 'Если я устану, можно пойти в свою комнату и отдохнуть.', a: '' },
      { p: 'home', s: '+ m me -1 1.4 happy\n+ g grandma 2 1.2 love\n+ d grandpa 3.6 0.6\n+ c cake 0.6 2.2', t: 'А потом вернуться и съесть вкусный торт!', a: 'm ! eat' },
      { p: 'home', s: '+ m me -1 1.4 happy\n+ g grandma 1.4 1.2\n+ d grandpa 3 0.8\nfx hearts', t: 'Гости говорят: до свидания! Был хороший день.', a: 'g ! wave\nd ! wave' }] },
    { id: 'newyear', name: 'Новый год', m: 'xmastree', col: ['#d6f5c4', '#4cb85a', '#2f8a3c'], pages: [
      { p: 'home', s: '+ t xmastree 2.6 0\n+ m me -1 1.4 happy', t: 'Скоро Новый год! Мы украсили ёлку.', a: 't ! spin' },
      { p: 'home', s: '+ t xmastree 2.6 0\n+ m me -1.6 1.4\n+ s friend 0.4 1 happy d=santa', t: 'К детям приходит Дед Мороз. Это весёлый человек в красной шубе.', a: 's ! wave' },
      { p: 'home', s: '+ t xmastree 2.6 0\n+ m me -1.6 1.4\n+ s friend 1.4 1 happy d=santa\n+ g gift 0 2.2', t: 'Можно подойти к нему, а можно посмотреть издалека.', a: 'm ~ calm' },
      { p: 'home', s: '+ t xmastree 2.6 0\n+ m me -1 1.4 surprised\n+ g gift 0.6 2.2\nfx stars', t: 'Ночью бывает салют: бах! Он громкий и красивый. Можно надеть наушники.', a: 'm ~ calm' },
      { p: 'home', s: '+ t xmastree 2.6 0\n+ m me -1 1.4\n+ g gift 1 2.2\n+ w mom -3 0.8', t: 'Под ёлкой меня ждёт подарок.', a: 'm ~ love' },
      { p: 'winter', s: '+ m me -1 1.4 happy\n+ s snowman 1.8 1\n+ w mom -3 0.8 happy', t: 'С Новым годом! Мы вместе, и нам весело.', a: 'all ! dance' }] },
    { id: 'wait', name: 'Я умею ждать', m: 'balloon', col: ['#ffe39a', '#ffb21e', '#d98d0b'], pages: [
      { p: 'meadow', s: '+ m me -1.4 1.4\n+ a kid 1.6 1.2 happy\n+ b ball 2.6 1.8\n& a ! jump', t: 'Друг играет с мячом. Я тоже хочу мяч!', a: 'm ~ idea' },
      { p: 'meadow', s: '+ m me -1.4 1.4\n+ a kid 1.6 1.2\n+ b ball 0.8 2', t: 'Я говорю: можно мне потом?', a: 'a ! yes' },
      { p: 'meadow', s: '+ m me -1.4 1.4 calm\n+ a kid 2.4 1.2\n+ b ball 3.2 1.8', t: 'Я жду. Пока жду, можно посчитать: один, два, три, четыре, пять.', a: '' },
      { p: 'meadow', s: '+ m me -1.4 1.4\n+ a kid 2 1.2 happy\n+ b ball 1.2 1.8\n& b -> -0.6 2 3', t: 'Подождать трудно, но у меня получается!', a: 'm ~ happy' },
      { p: 'meadow', s: '+ m me -1.4 1.4 happy\n+ a kid 1.6 1.2 happy\n+ b ball 0 2\nfx stars', t: 'Теперь моя очередь! Играть по очереди весело.', a: 'all ! dance' }] }
  ];

  T.sections.social = {
    tokens: false, host: false, scene: 'home',
    async enter(root, ctx, params) {
      if (params.play && T.g3d.ok) return play(root, ctx, params);
      const sc = el('div', { class: 'screen' }); root.appendChild(sc);
      sc.appendChild(el('div', { class: 'toon-head', style: { '--l': '#c8f5ec', '--c': '#3fc4ac', '--d': '#23917d' } }, el('span', {}, 'Как это бывает')));
      const grid = el('div', { class: 'toon-grid five' });
      const names = {}; for (const s of S) { const u = await ctx.w(T.store.kvGet('social:' + s.id)); names[s.id] = u; }
      S.forEach((s, i) => {
        const u = names[s.id], b = el('button', { class: 'toon pop-in', style: { '--l': s.col[0], '--c': s.col[1], '--d': s.col[2], animationDelay: i * 0.04 + 's' } }, el('div', { class: 'screenp' }, u && u.photo ? el('img', { class: 'real', src: T.blobUrl(u.photo), draggable: 'false' }) : T.g3d.img(s.m, ['barber', 'doctor'].includes(s.m) ? { decorate: s.m } : {})), el('span', {}, s.name));
        b.onclick = () => { T.sfx.open(); T.app.go('social', { play: s.id, veil: { col: s.col, icon: T.icon({ m: s.m, mo: ['barber', 'doctor'].includes(s.m) ? { decorate: s.m } : null }), name: s.name } }); }; grid.appendChild(b);
      });
      sc.appendChild(grid);
      await ctx.sleep(400); T.say('Как это бывает! Выбери историю!');
    }
  };

  async function play(root, ctx, params) {
    const s = S.find(x => x.id === params.play) || S[0], own = (await ctx.w(T.store.kvGet('social:' + s.id))) || {};
    T.scene.pause(true); T.host.show(false);
    const sc = el('div', { class: 'screen social' }), cap = el('button', { class: 'soc-text' }), dots = el('div', { class: 'soc-dots' });
    const prev = el('button', { class: 'soc-nav prev', 'aria-label': 'Назад', html: T.art.prev() }), next = el('button', { class: 'soc-nav next', 'aria-label': 'Дальше', html: T.art.next() });
    const edit = el('button', { class: 'soc-edit' }, el('div', { class: 'hold-fill' }), 'Взрослым: удерживайте, чтобы изменить');
    sc.append(dots, cap, prev, next, edit); root.appendChild(sc);
    const st = await T.Stage.open(ctx, s.pages[0].p, { shift: [0, 0.12] }); if (!st) return;
    const D = new T.Director(ctx, st, {}); let i = -1, run = 0; const text = k => (own.t && own.t[k]) || s.pages[k].t;
    s.pages.forEach(() => dots.appendChild(el('i')));
    T.holdButton(edit, 2000, () => editor(sc, s, own, () => T.app.go('social', params)));
    cap.onclick = () => { T.stopAudio(); T.say(text(i)); };
    let pr = null; const unp = () => { if (pr) { pr.stop(); pr = null; } };
    async function show(k, dir) {
      const me = ++run, p = s.pages[k]; unp(); T.stopAudio(); next.classList.remove('ready'); D.want = null;
      const same = i >= 0 && s.pages[i].p === p.p; i = k;
      T.$$('i', dots).forEach((d, j) => { d.className = j < k ? 'on' : j === k ? 'cur' : ''; });
      prev.style.visibility = k ? '' : 'hidden'; cap.classList.remove('on'); T.sfx.pageTurn();
      const N = Object.create(D); N.a = {}; N.ctx = { w: x => ctx.w(x).then(v => { if (me !== run) throw new T.Abort(); return v; }), sleep: ms => N.ctx.w(T.sleep(ms)), interval: ctx.interval.bind(ctx), timeout: ctx.timeout.bind(ctx) };
      if (same) { st.clear(); for (const f of Object.keys(st.fxs)) st.fx(f, false); st.camTo({}, 400); } else { if (dir) await N.ctx.w(T.fx.cover({ col: ['#fffaf0', '#ffeec4', '#ffdc8a'] })); st.clear(); for (const f of Object.keys(st.fxs)) st.fx(f, false); st.cam = null; st.c = Object.assign({}, st.base); await N.ctx.w(st.place(p.p, { first: true })); T.fx.reveal(); }
      N._started = true; D.a = N.a;
      const ph = T.$('.soc-photo', sc); if (ph) ph.remove(); if (k === 0 && own.photo) { st.camTo({ x: 2.1, lx: 2.1, z: st.base.z * 1.18 }, 500); sc.appendChild(el('div', { class: 'soc-photo pop-in' }, el('img', { src: T.blobUrl(own.photo) }))); }
      cap.textContent = text(k); cap.classList.toggle('long', text(k).length > 60); cap.classList.add('on');
      await N.run(p.s); const said = T.say(text(k)); await N.ctx.sleep(500); await N.run(p.a); await N.ctx.w(said);
      next.classList.add('ready'); pr = new T.Prompter({ pulse: [next] }); if (k < s.pages.length) pr.pulse();
    }
    const go = (k, d) => { show(k, d).catch(e => { if (!e || !e.isAbort) console.error(e); }); };
    next.onclick = async () => {
      T.sfx.click(); if (i + 1 < s.pages.length) return go(i + 1, 1);
      run++; unp(); T.stopAudio(); T.confetti(50); T.sfx.fanfare(); T.aba.skill('social_' + s.id); T.aba.record('social_' + s.id, { errors: 0, level: 0 }); await T.say(T.praise()); if (ctx.alive) T.app.go('social', {});
    };
    prev.onclick = () => { T.sfx.click(); if (i > 0) go(i - 1, -1); };
    ctx.onKill(() => { run++; unp(); }); go(0, 0);
    await ctx.w(new Promise(() => {}));
  }

  /** Взрослым: свой текст и фото настоящего места (хранится только на устройстве) */
  function editor(sc, s, own, done) {
    const box = el('div', { class: 'soc-editor' }), form = el('div', { class: 'se-in' });
    form.appendChild(el('div', { class: 'se-t' }, 'История «' + s.name + '»')); form.appendChild(el('div', { class: 'help' }, 'Измените слова под своего ребёнка: имя доктора, название садика, что будет после. Пишите спокойно и честно, от первого лица. Всё хранится только на этом устройстве.'));
    const areas = s.pages.map((p, i) => { const a = el('textarea', { rows: '2', maxlength: '160' }); a.value = (own.t && own.t[i]) || p.t; form.appendChild(el('label', {}, el('span', {}, 'Страница ' + (i + 1)), a)); return a; });
    const file = el('input', { type: 'file', accept: 'image/*' }), pv = el('div', { class: 'se-ph' }); let photo = own.photo || null;
    const dp = () => { pv.innerHTML = ''; if (photo) { pv.appendChild(el('img', { src: T.blobUrl(photo) })); const x = el('button', { class: 'b3d' }, 'Убрать фото'); x.onclick = () => { photo = null; dp(); }; pv.appendChild(x); } }; dp();
    file.onchange = async () => { if (file.files[0]) { photo = await T.downscale(file.files[0], 900); dp(); } };
    form.append(el('label', {}, el('span', {}, 'Фото настоящего места (необязательно)'), file), pv);
    const save = el('button', { class: 'b3d green' }, 'Сохранить'), std = el('button', { class: 'b3d' }, 'Вернуть обычный текст'), no = el('button', { class: 'b3d' }, 'Отмена');
    save.onclick = async () => { await T.store.kvSet('social:' + s.id, { t: areas.map((a, i) => a.value.trim() && a.value.trim() !== s.pages[i].t ? a.value.trim() : null), photo }); done(); };
    std.onclick = () => areas.forEach((a, i) => { a.value = s.pages[i].t; }); no.onclick = done;
    form.appendChild(el('div', { class: 'se-b' }, save, std, no)); box.appendChild(form); sc.appendChild(box);
  }
})(window.T);
