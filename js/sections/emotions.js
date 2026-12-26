/* «Чувства»: 1) узнаём лица, 2) фото родных с чувствами (если загружены), 3) почему герой это чувствует.
   Короткая 3D-сценка показывает причину, потом ребёнок выбирает лицо, и мы вместе помогаем герою:
   чувство → причина → что делать. Рисованные лица крупные, без мелких деталей. */
(function (T) {
  'use strict';
  const el = T.el;
  const F = id => T.FEELS.find(f => f.id === id);
  const FACES = ['happy', 'sad', 'angry', 'scared', 'surprised', 'sleepy'];
  const PHOTO = { joy: 'happy', sad: 'sad', surprise: 'surprised', anger: 'angry', calm: 'calm', happy: 'happy', angry: 'angry', surprised: 'surprised' };

  /** Сценки. ans — верное чувство, not — какие лица не предлагать (они тоже подошли бы) */
  const SCENES = T.FEEL_SCENES = [
    { who: 'fox', name: 'лисичка', ans: 'happy', not: ['surprised', 'calm'], s: `@ meadow
      + a fox -1.4 1\n+ b polar 5.8 1\n: Лисичка гуляет.\nb -> 1.6 1\n+ g gift 0.4 1.7\n: Мишка принёс лисичке подарок!\na ! jump`, end: `a ~ happy\n: Лисичка радуется подарку!\nall ! joy` },
    { who: 'bunny', name: 'зайчик', ans: 'sad', not: ['angry'], s: `@ meadow
      + a bunny -0.8 1\n+ b balloon 0.7 1\n: У зайчика был красный шарик.`, fly: 'b', s2: `: Ой! Шарик улетел.`, end: `a ~ sad\n: Зайчику грустно. Давай поможем!\n+ c balloon 1.4 1.2\n: Вот новый шарик!\na ~ happy\na ! joy` },
    { who: 'panda', name: 'панда', ans: 'scared', not: ['surprised', 'sad'], s: `@ forest
      + a panda -1 1\nnight\n: В лесу стало темно.\nsfx knock\n: Кто-то шуршит в кустах.\na ! no`, end: `a ~ scared\n: Панде страшно. Давай посмотрим, кто там!\n+ c chick 5.6 1\nc -> 1.2 1.2\nday\n: Это же маленький цыплёнок!\na ~ happy\nall ! joy` },
    { who: 'tiger', name: 'тигрёнок', ans: 'angry', not: ['sad', 'surprised'], s: `@ meadow
      + a tiger -1.2 1\n+ m ball 0.2 1.5\n+ d dog 5.6 1\n: Тигрёнок играет в мяч.\nd -> 1.4 1.3\n: Щенок забрал мяч без спроса!\n& m -> 4 1.5\nd -> 3 1.2\na ! no`, end: `a ~ angry\n: Тигрёнок злится. Давай скажем: «Отдай, пожалуйста!»\n& m -> 0.4 1.5\nd -> 1.6 1\n: Щенок вернул мяч.\na ~ happy\nall ! joy` },
    { who: 'cat', name: 'киска', ans: 'surprised', not: ['happy', 'scared'], s: `@ home
      + a cat -1.6 1\n+ g chest 0.8 1\n: Что в сундуке? Киска заглянула.`, s2: `sfx boing\n+ c chick 2.4 1.4\n+ e chick 1.2 1.9\n: Ой! Из сундука выскочили цыплята!\na ! jump`, end: `a ~ surprised\n: Киска удивилась! Она не ждала цыплят.\nall ! joy` },
    { who: 'bear', name: 'мишка', ans: 'sleepy', not: ['sad', 'calm'], s: `@ bedroom night
      + a polar -0.4 1.2\n: Уже ночь. Мишка весь день играл.\n: Мишка очень устал.\na ! sit`, end: `a ~ zzz\n: Мишка хочет спать. Спокойной ночи, мишка!` },
    { who: 'elephant', name: 'слонёнок', ans: 'happy', not: ['surprised', 'calm'], s: `@ village
      + a elephant -2 1\n: Слонёнок ждёт друзей.\n+ b giraffe 6 1\n+ c monkey 6.2 2\n& b -> 1 0.8\nc -> 2.2 1.6\n: Друзья пришли!\nall ! jump`, end: `a ~ happy\n: Слонёнок радуется друзьям!\nall ! dance` },
    { who: 'monkey', name: 'обезьянка', ans: 'sad', not: ['angry'], s: `@ village
      + a monkey -1 1\n+ i icecream 0.5 1.3 s=0.8 fly=0.8\n: Обезьянка купила мороженое.\nsfx drop\n- i\n: Ой! Мороженое упало.`, end: `a ~ sad\n: Обезьянке грустно. Давай угостим её!\n+ c icecream 0.6 1.3 s=0.9\n: Вот новое мороженое.\na ~ happy\na ! joy` }
  ];

  const face = (id, label) => el('button', { class: 'card-choice face-card pop-in' }, el('div', { class: 'pc-pic', html: T.feelSvg(id) }), label ? el('span', { class: 'pc-lbl' }, F(id).name) : null);

  T.sections.feelings = {
    tokens: true, host: false, world: true,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen feel-game' }); root.appendChild(sc);
      const st = await T.Stage.open(ctx, 'meadow', { shift: [0, 0.1], cam: { z: 13.6, y: 4.2, ly: 1.55 } }); if (!st) return T.app.go('menu');
      const cap = el('div', { class: 'toon-cap feel-cap' });
      const D = new T.Director(ctx, st, { caption: cap });
      const photos = []; for (const p of T.activePeople()) for (const e of T.EMOTIONS) { const u = T.emoUrl(p, e.id); if (u && PHOTO[e.id]) photos.push({ p, e, u, id: PHOTO[e.id] }); }
      let q = [], last = null, n = 0;
      while (true) {
        await T.app.checkpoint(ctx, params);
        const lv = ['feel_face'].concat(photos.length ? ['feel_photo'] : [], ['feel_why']);
        // первое знакомство — лица, а потом сценки чередуются с лицами
        const skill = ++n % 2 === 0 ? 'feel_why' : T.aba.pickLevel(lv.filter(x => x !== 'feel_why'));
        const s = T.aba.skill(skill), k = Math.max(2, Math.min(s.nChoices, T.settings.choicesMax || 4));
        sc.innerHTML = ''; sc.appendChild(cap); D.cap('');
        let ans, ask, scn = null, pool;
        if (skill === 'feel_why') {
          if (!q.length) q = T.shuffle([...SCENES]); scn = q.pop(); ans = scn.ans; pool = FACES.filter(f => f !== ans && !scn.not.includes(f));
          await scene(D, st, ctx, scn); ask = `Что чувствует ${scn.name}?`;
        } else {
          pool = FACES.slice(0, Math.min(6, 3 + s.history.length)); ans = T.pick(pool.filter(f => f !== last)); last = ans; pool = pool.filter(f => f !== ans); ask = `Где ${T.low(F(ans).name)}?`;
          if (skill === 'feel_photo') { const ph = T.pick(photos); ans = ph.id; pool = FACES.filter(f => f !== ans); ask = 'Найди такое же лицо!'; sc.appendChild(el('div', { class: 'feel-photo pop-in' }, el('img', { src: ph.u }))); st.clear(); }
          else { // герой на сцене показывает чувство движением и облачком только после ответа
            st.clear(); if (st.placeId !== 'meadow') await ctx.w(st.place('meadow', { first: true }));
            D.a = {}; D.a.a = await ctx.w(st.add({ k: T.hostModel(), x: 0, z: 1.3, abs: 2.65 }));
          }
        }
        D.cap('');
        const opts = T.shuffle([ans, ...T.shuffle(pool).slice(0, k - 1)]), cards = opts.map(id => { const c = face(id, skill !== 'feel_photo'); c._f = id; return c; }), right = cards[opts.indexOf(ans)];
        const instruct = () => T.say(ask); T.ui.question(sc, ask, instruct); sc.appendChild(T.ui.row(cards, 'low faces')); await ctx.sleep(350);
        await T.aba.trial({
          ctx, skill, instruct, prompts: () => ({ pulse: [right], arrow: right, hand: right }), bind: T.ui.taps(cards, c => c === right),
          onCorrect: async () => {
            cards.forEach(c => { if (c !== right) c.classList.add('dim'); }); T.fx.plop(right, 1); T.sparkle(right, 12); T.sfx.chime();
            const a = D.a.a; if (a) { a.mood(ans); if (!scn) st.act(a, { happy: 'joy', sad: 'no', angry: 'no', surprised: 'jump', sleepy: 'sit', scared: 'no' }[ans]); }
            await T.say(F(ans).name + '! Верно!');
          },
          onWrong: async c => { if (c) { T.fx.nudge(c); await T.say('Это ' + T.low(F(c._f).name) + '.'); } },
          reset: () => { cards.forEach(c => c.classList.remove('dim')); const a = D.a.a; if (a) { a.mood(null); st.act(a, 'stand'); } },
          tokenFrom: () => right
        });
        if (scn) { sc.innerHTML = ''; sc.appendChild(cap); await D.run(scn.end); await ctx.sleep(1200); D.cap(''); }
      }
    }
  };
  async function scene(D, st, ctx, scn) {
    D._started = st.actors.length > 0 || D._was; D._was = true;
    await D.run(scn.s);
    if (scn.fly && D.a[scn.fly]) { const b = D.a[scn.fly]; T.sfx.whoosh(); b.liftTo = 9; await ctx.sleep(1100); }
    if (scn.s2) await D.run(scn.s2);
    await ctx.sleep(300);
  }
})(window.T);
