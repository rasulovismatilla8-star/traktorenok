/* «Думаем»: сортировка, паровозик-узор, большой/маленький, тени, буквы, что сначала.
   Все игры — дискретные пробы с угасающими подсказками; у каждой несколько уровней,
   уровень выбирает T.aba.pickLevel (новое вперемешку с освоенным). */
(function (T) {
  'use strict';
  const el = T.el, M = T.M3D;
  const nm = id => T.low(M[id].name);
  const many = s => Math.max(2, Math.min(s.nChoices, T.settings.choicesMax || 4));
  /** Перемешать без повторов подряд */
  const deck = list => { let q = []; return () => { if (!q.length) q = T.shuffle([...list]); return q.pop(); }; };

  // =====================================================================
  //  РАЗЛОЖИ ПО МЕСТАМ
  // =====================================================================
  const KINDS = {
    animal: { name: 'Зверята', icon: 'dog', say: 'Это зверёк!', c: ['#d8f7c4', '#6fcf5a', '#469c35'], items: ['dog', 'cat', 'cow', 'bunny', 'elephant', 'lion', 'panda', 'fox', 'giraffe', 'pig'] },
    car: { name: 'Машинки', icon: 'race', say: 'Это машинка!', c: ['#ffd3c4', '#ff7a5a', '#cf4a2e'], items: ['firetruck', 'police', 'taxi', 'truck', 'race', 'ambulance', 'tractor', 'garbage'] },
    food: { name: 'Еда', icon: 'apple', say: 'Это еда!', c: ['#fff0b8', '#ffc53d', '#d9980f'], items: ['apple', 'banana', 'bread', 'cheese', 'carrot', 'pear', 'strawberry', 'cake', 'watermelon'] },
    home: { name: 'Мебель', icon: 'chair', say: 'Это мебель!', c: ['#e0d4ff', '#a37bff', '#7447d6'], items: ['bed', 'table', 'chair', 'sofa', 'desk'] }
  };
  const COL = {
    red: { name: 'Красный', c: ['#ffd0cc', '#ff5a5a', '#c73636'] }, blue: { name: 'Синий', c: ['#cfe6ff', '#3fa2ff', '#1f74c9'] },
    yellow: { name: 'Жёлтый', c: ['#fff3bd', '#ffcb2e', '#d39c06'] }, green: { name: 'Зелёный', c: ['#d3f5d4', '#5fce6b', '#3a9a46'] }
  };
  T.SORT = { KINDS, COL };
  const COLSHAPES = ['cube', 'tube', 'cone', 'roof', 'wagon', 'arch'];

  T.sections.sort = {
    tokens: true, scene: 'playroom', host: true,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen sort-game' }); root.appendChild(sc);
      while (true) {
        const skill = T.aba.pickLevel(['sort_color', 'sort_kind']), byColor = skill === 'sort_color';
        const s = T.aba.skill(skill), k = Math.min(3, many(s));
        const src = byColor ? COL : KINDS, ids = T.shuffle(byColor || k > 2 ? Object.keys(src) : ['animal', 'car', 'food']).slice(0, k);
        const items = T.shuffle(ids.flatMap(id => T.shuffle(byColor ? COLSHAPES.map(x => x + '_' + id) : src[id].items.filter(x => x !== src[id].icon)).slice(0, k === 2 ? 3 : 2).map(m => ({ m, id }))));
        sc.innerHTML = '';
        const ask = 'Куда положим?', q = T.ui.question(sc, ask, () => say());
        const boxes = ids.map((id, i) => {
          const o = src[id], b = el('button', { class: 'sbox pop-in', 'data-nopress': '1', style: { '--l': o.c[0], '--c': o.c[1], '--d': o.c[2], animationDelay: i * 0.1 + 's' } },
            el('div', { class: 'sb-in' }), el('div', { class: 'sb-front' }, byColor ? el('i', { class: 'sb-dot' }) : el('div', { class: 'sb-ico' }, T.g3d.img(o.icon)), el('span', {}, o.name)));
          b._id = id; return b;
        });
        sc.appendChild(el('div', { class: 'sboxes' }, ...boxes));
        let cur = null;
        const say = () => T.say(cur ? (byColor ? COL[cur.id].name + '. ' : M[cur.m].name + '. ') + ask : ask);
        await ctx.sleep(350);
        for (const it of items) {
          await T.app.checkpoint(ctx, params);
          cur = it;
          const right = boxes.find(b => b._id === it.id);
          const node = el('div', { class: 'sitem pop-in' }, T.g3d.img(it.m)); sc.appendChild(node); T.sfx.pop();
          let answer = null;
          const drag = T.fx.drag(node, {
            off: () => !answer, tap: say,
            move: (x, y) => boxes.forEach(b => b.classList.toggle('over', T.fx.over(x, y, b, 20))),
            end: (x, y) => { boxes.forEach(b => b.classList.remove('over')); const b = boxes.find(q => T.fx.over(x, y, q, 30)); if (!b) return false; const f = answer; if (f) f(b === right, b); return b === right; }
          });
          await T.aba.trial({
            ctx, skill, instruct: say,
            prompts: () => ({ pulse: [right], arrow: right, hand: node, handTo: right }),
            bind: respond => { answer = respond; const off = T.ui.taps(boxes, b => b === right)(respond); return () => { answer = null; off(); }; },
            onCorrect: async () => {
              const hole = right.querySelector('.sb-in');
              node.style.zIndex = 6; await T.fx.fly(node, hole, { scale: 0.55, arc: 60, ms: 480 });
              node.style.visibility = 'hidden';
              const n = hole.childNodes.length, im = T.g3d.img(it.m); im.classList.add('ready'); im.style.left = 8 + (n % 3) * 29 + '%'; im.style.setProperty('--r', T.rand(-16, 16).toFixed(0) + 'deg'); hole.appendChild(im);
              T.sfx.drop(); T.fx.plop(right, 0.8); T.sparkle(hole, 8); T.host.cheer();
              await T.say(byColor ? COL[it.id].name + '! Верно!' : KINDS[it.id].say);
            },
            onWrong: async b => { drag.home(); if (b) { T.fx.nudge(b); await T.say(byColor ? 'Тут ' + T.low(COL[b._id].name) + '.' : 'Тут ' + T.low(KINDS[b._id].name) + '.'); } },
            reset: () => { const h = right.querySelector('.sb-in'); if (h.lastChild) h.lastChild.remove(); node.getAnimations().forEach(a => a.cancel()); drag.reset(); node.style.visibility = ''; },
            tokenFrom: () => right
          });
          node.remove();
        }
        cur = null; q.remove(); boxes.forEach((b, i) => setTimeout(() => T.fx.plop(b, 1), i * 140)); T.confetti(24); T.sfx.win();
        await ctx.w(T.say('Всё на своих местах! Порядок!')); await ctx.sleep(500);
      }
    }
  };

  // =====================================================================
  //  ПАРОВОЗИК: продолжи узор
  // =====================================================================
  const RULES = { pattern_ab: ['AB'], pattern_aab: ['AAB', 'ABB'], pattern_abc: ['ABC'] };
  const WCOL = ['red', 'blue', 'yellow', 'green', 'purple', 'orange'];
  /** Рельсы вдоль сцены */
  function rails(st, z) {
    const THREE = window.THREE, g = new THREE.Group(), m = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 });
    const bal = new THREE.Mesh(new THREE.PlaneGeometry(60, 1.9), m(0xd9c7a3)); bal.rotation.x = -Math.PI / 2; bal.position.set(0, 0.012, z); bal.receiveShadow = true; g.add(bal);
    const tie = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.06, 1.35), m(0xa8703f), 60), o = new THREE.Object3D(); for (let i = 0; i < 60; i++) { o.position.set(-17.7 + i * 0.6, 0.04, z); o.updateMatrix(); tie.setMatrixAt(i, o.matrix); } g.add(tie);
    [-0.42, 0.42].forEach(d => { const r = new THREE.Mesh(new THREE.BoxGeometry(60, 0.09, 0.09), m(0x8a97a6)); r.position.set(0, 0.11, z + d); r.castShadow = true; g.add(r); });
    st.set.add(g);
  }
  T.sections.pattern = {
    tokens: true, host: false, world: true,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen pattern-game' }); root.appendChild(sc);
      T.g3d.preload(WCOL.map(c => 'wagon_' + c).concat('engine3'));
      const st = await T.Stage.open(ctx, 'meadow', { shift: [0, 0.13] }); if (!st) return T.app.go('menu');
      const Z = 0.9, S = 1.42, STEP = 1.5; rails(st, Z);
      let first = true;
      while (true) {
        await T.app.checkpoint(ctx, params);
        const skill = T.aba.pickLevel(Object.keys(RULES)), s = T.aba.skill(skill), rule = T.pick(RULES[skill]);
        const cols = T.shuffle([...WCOL]), map = { A: cols[0], B: cols[1], C: cols[2] };
        const len = rule.length === 2 ? 5 : 6, seq = Array.from({ length: len }, (_, i) => map[rule[i % rule.length]]), ans = seq[len - 1];
        const k = many(s), opts = T.shuffle([...new Set([ans, ...seq, ...cols])].slice(0, Math.max(k, 2)));
        const x0 = -(len * STEP) / 2;
        const eng = await ctx.w(st.add({ k: 'engine3', x: x0 + 15 - 0.25, z: Z, abs: 2.05, r: -Math.PI / 2 }));
        const wag = []; for (let i = 0; i < len; i++) wag.push(await ctx.w(st.add({ k: 'wagon_' + (i === len - 1 ? 'white' : seq[i]), x: x0 + 15 + STEP * (i + 1) + 0.1, z: Z, abs: S, turn: false, r: 0 })));
        const gap = wag[len - 1]; gap.h.setOpacity(0.38); gap.h.root.traverse(m => { m.castShadow = false; });
        [eng, ...wag].forEach(a => { a.lift.x = 0; a.lift.v = 0; });
        sc.innerHTML = '';
        const ask = 'Какой вагончик дальше?', instruct = () => T.say(ask);
        T.ui.question(sc, ask, instruct); T.sfx.engine(2);
        eng.speed = 9; const go = (dx, sp) => Promise.all([eng, ...wag].map(a => { a.speed = sp; a.tx = a.x + dx; return new Promise(r => { a.arrive = r; }); }));
        await ctx.w(Promise.race([go(-15, 11), T.sleep(5000)])); T.sfx.horn();
        gap.mood('question');
        const cards = opts.map(c => { const n = T.ui.pcard('wagon_' + c, { yaw: -0.35 }); n._c = c; return n; }), right = cards[opts.indexOf(ans)];
        sc.appendChild(T.ui.row(cards, 'low'));
        const slot = T.ui.spot(ctx, st, sc, gap, 'ghosty');
        if (first) { first = false; }
        // прочитать узор вслух: каждый вагончик подпрыгивает на своём слове
        const read = async n => { for (let i = 0; i < n; i++) { const a = wag[i]; a.sq.v = -2.6; a.lift.v = 2.6; T.sfx.note(WCOL.indexOf(seq[i]) + 1); await ctx.w(T.say(T.TOY_NAMES[seq[i]], { rate: 1.05 })); } };
        await read(len - 1);
        let put = null;
        await T.aba.trial({
          ctx, skill, instruct, prompts: () => ({ pulse: [right], arrow: right, hand: right, handTo: slot }),
          bind: T.ui.taps(cards, c => c === right),
          onCorrect: async () => {
            cards.forEach(c => { if (c !== right) c.classList.add('dim'); });
            await T.fx.fly(right.firstChild, slot, { arc: 120, scale: 0.7, ms: 560 }); right.firstChild.style.opacity = 0;
            gap.mood(null); gap.g.visible = false;
            put = await st.add({ k: 'wagon_' + ans, x: gap.x, z: Z, abs: S, turn: false, r: 0 }); put.sq.x = 1; put.sq.v = -5; T.sfx.snap();
            const p = st.screen(put); T.fx.burst(p.x, p.y, 14);
            await T.say(T.praise() + ' ' + T.TOY_NAMES[ans].charAt(0).toUpperCase() + T.TOY_NAMES[ans].slice(1) + ' вагончик!');
          },
          onWrong: async c => { if (c) { T.fx.nudge(c); await T.say('Посмотри на узор.'); await read(len - 1); } },
          reset: () => { if (put) { st.remove(put); put = null; } gap.g.visible = true; gap.mood('question'); right.firstChild.getAnimations().forEach(a => a.cancel()); right.firstChild.style.transform = ''; right.firstChild.style.opacity = ''; cards.forEach(c => c.classList.remove('dim')); },
          tokenFrom: () => slot
        });
        if (put) { wag[len - 1] = put; st.remove(gap); }
        sc.innerHTML = ''; T.sfx.horn(); await ctx.sleep(450); T.sfx.engine(2.4);
        await ctx.w(Promise.race([go(-19, 8), T.sleep(1900)])); st.clear();
      }
    }
  };

  // =====================================================================
  //  БОЛЬШОЙ И МАЛЕНЬКИЙ, МНОГО И МАЛО, ВЫСОКИЙ И НИЗКИЙ
  // =====================================================================
  const FORMS = { m: ['большой', 'маленький', 'высокий', 'низкий'], f: ['большая', 'маленькая', 'высокая', 'низкая'], n: ['большое', 'маленькое', 'высокое', 'низкое'] };
  const BIG = [['elephant', 'слон', 'm'], ['dog', 'собака', 'f'], ['cat', 'кошка', 'f'], ['bunny', 'зайчик', 'm'], ['ball', 'мячик', 'm'], ['taxi', 'машина', 'f'], ['apple', 'яблоко', 'n'], ['house2', 'домик', 'm'], ['pine', 'ёлка', 'f'], ['snowman', 'снеговик', 'm'], ['gift', 'подарок', 'm'], ['chick', 'цыплёнок', 'm']];
  const MANY = [['apple', 'яблок'], ['chick', 'цыплят'], ['ball', 'мячиков'], ['carrot', 'морковок'], ['cube_red', 'кубиков'], ['mushroom', 'грибов']];
  T.SIZES = { FORMS, BIG, MANY };
  T.sections.sizes = {
    tokens: true, host: false, world: true,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen sizes-game' }); root.appendChild(sc);
      const st = await T.Stage.open(ctx, 'meadow', { cam: { y: 3.4, z: 11.4, ly: 1.75 } }); if (!st) return T.app.go('menu');
      st.sway = 0.35;
      const next = { size_big: deck(BIG), size_many: deck(MANY), size_tall: deck([0, 1, 2]) };
      while (true) {
        await T.app.checkpoint(ctx, params);
        const skill = T.aba.pickLevel(['size_big', 'size_many', 'size_tall']), s = T.aba.skill(skill), k = Math.min(3, many(s));
        st.clear(); sc.innerHTML = '';
        const wantBig = Math.random() < 0.5; let ask, tell, groups, wrong;
        const put = (k2, x, z, size, o) => st.add(Object.assign({ k: k2, x, z, abs: size, still: true }, o || {}));
        const base = { elephant: 1.1, house2: 1.2, pine: 1.25, taxi: 1.2, bunny: 1.1, snowman: 1.15 };
        const xs = k === 2 ? [-2.5, 2.5] : [-3.9, 0, 3.9];
        if (skill === 'size_big') {
          const [m, w, g] = next[skill](), F = FORMS[g], b = base[m] || 1, sizes = T.shuffle(k === 2 ? [2.7, 1.0] : [2.45, 1.55, 0.9]);
          groups = await ctx.w(Promise.all(sizes.map(async (z, i) => ({ v: z, a: [await put(m, xs[i], 0.6, z * b * (/apple|ball|gift|chick/.test(m) ? 0.85 : 1), { r: M[m].kind === 'car' ? -0.7 : i ? -0.25 : 0.25, fly: 0 })] }))));
          const sup = k > 2 ? { m: 'самый ', f: 'самая ', n: 'самое ' }[g] : '';
          ask = `Где ${sup}${wantBig ? F[0] : F[1]} ${w}?`; tell = `Вот ${sup}${wantBig ? F[0] : F[1]} ${w}!`; wrong = v => `Это ${v === Math.max(...sizes) ? F[0] : F[1]} ${w}.`;
        } else if (skill === 'size_many') {
          const [m, w] = next[skill](), nums = T.shuffle([T.pick([5, 6, 7]), T.pick([1, 2])]), X = [-2.7, 2.7];
          const spots = [[0, 0], [-0.95, 0.35], [0.95, 0.35], [-0.5, 1.15], [0.55, 1.15], [-0.5, -0.8], [0.55, -0.8]];
          groups = await ctx.w(Promise.all(nums.map(async (n, i) => ({ v: n, a: await Promise.all(spots.slice(0, n).map(([dx, dz]) => put(m, X[i] + dx, 0.5 + dz, 0.85, { fly: 0 }))) }))));
          ask = `Где ${wantBig ? 'много' : 'мало'} ${w}?`; tell = `Вот тут ${wantBig ? 'много' : 'мало'} ${w}!`; wrong = v => `Тут ${v > 3 ? 'много' : 'мало'}.`;
        } else {
          const cols = T.shuffle(['red', 'blue', 'yellow', 'green', 'purple']), hs = T.shuffle(k === 2 ? [4, 1] : [4, 2, 1]);
          const U = 1.05;
          groups = await ctx.w(Promise.all(hs.map(async (n, i) => ({ v: n, a: await Promise.all(Array.from({ length: n }, (_, j) => put('cube_' + cols[i], xs[i], 0.4, U, { fly: j * U, turn: false, r: 0 }))) }))));
          groups.forEach(g => g.a.forEach(a => { a.still = true; }));
          const sup = k > 2 ? 'самая ' : '', F = FORMS.f;
          ask = `Где ${sup}${wantBig ? F[2] : F[3]} башня?`; tell = `Вот ${sup}${wantBig ? F[2] : F[3]} башня!`; wrong = v => `Эта башня ${v === Math.max(...hs) ? 'высокая' : 'низкая'}.`;
        }
        const vals = groups.map(g => g.v), want = wantBig ? Math.max(...vals) : Math.min(...vals);
        await ctx.sleep(500);
        const instruct = () => T.say(ask); T.ui.question(sc, ask, instruct);
        const spots = groups.map(g => { const d = T.ui.spot(ctx, st, sc, g.a); d._g = g; return d; }), right = spots.find(d => d._g.v === want);
        await T.aba.trial({
          ctx, skill, instruct, prompts: () => ({ pulse: [right], arrow: right, hand: right }),
          bind: T.ui.taps(spots, d => d === right),
          onCorrect: async () => {
            right._g.a.forEach((a, i) => setTimeout(() => { if (st.actors.includes(a)) { a.kind === 'prop' && skill === 'size_tall' ? (a.sq.v = -3) : st.act(a, 'jump'); } }, i * 90));
            spots.forEach(d => { if (d !== right) d._g.a.forEach(a => a.h.setOpacity(0.35)); });
            T.fx.burstAt(right, wantBig ? 20 : 10, { size: wantBig ? 1.3 : 0.7 }); wantBig ? T.sfx.honk() : T.sfx.boingSoft();
            await T.say(tell);
          },
          onWrong: async d => { if (d) { d._g.a.forEach(a => { a.sq.v = -2; }); await T.say(wrong(d._g.v)); } },
          reset: () => groups.forEach(g => g.a.forEach(a => a.h.setOpacity(1))),
          tokenFrom: () => right
        });
      }
    }
  };

  // =====================================================================
  //  ЧЬЯ ТЕНЬ
  // =====================================================================
  const SHADOWS = [['dog', 'cat', 'bunny', 'elephant', 'giraffe', 'pig', 'fish', 'monkey', 'chick', 'parrot'], ['tractor', 'bulldozer', 'firetruck', 'race', 'truck', 'engine3', 'garbage'], ['apple', 'banana', 'carrot', 'pear', 'grapes', 'cake', 'icecream', 'pineapple'], ['chair', 'bed', 'lamp', 'house2', 'balloon', 'umbrella', 'rocket', 'boat', 'snowman']];
  T.SHADOWS = SHADOWS;
  T.sections.shadow = {
    tokens: true, scene: 'forest', host: true,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen shadow-game' }); root.appendChild(sc);
      const nextGroup = deck(SHADOWS); let last = null;
      while (true) {
        await T.app.checkpoint(ctx, params);
        const skill = T.aba.pickLevel(['shadow_far', 'shadow_near']), s = T.aba.skill(skill), k = many(s);
        // сначала предметы из разных групп, потом — похожие друг на друга
        let opts;
        if (skill === 'shadow_near') opts = T.shuffle([...nextGroup()]).slice(0, k); else opts = T.shuffle([...SHADOWS]).slice(0, k).map(g => T.pick(g));
        let t = T.pick(opts); if (t === last) t = opts.find(x => x !== last); last = t; opts = T.shuffle(opts);
        sc.innerHTML = '';
        const ask = 'Чья это тень?', instruct = () => T.say(ask); T.ui.question(sc, ask, instruct);
        const im = T.g3d.img(t), scr = el('div', { class: 'shscreen pop-in' }, el('div', { class: 'sh-light' }), im); sc.appendChild(scr);
        const cards = opts.map(id => { const c = T.ui.pcard(id); c._m = id; return c; }), right = cards[opts.indexOf(t)];
        sc.appendChild(T.ui.row(cards, 'side n' + k));
        await ctx.sleep(400);
        await T.aba.trial({
          ctx, skill, instruct, prompts: () => ({ pulse: [right], arrow: right, hand: right, handTo: scr }),
          bind: T.ui.taps(cards, c => c === right),
          onCorrect: async () => {
            cards.forEach(c => { if (c !== right) c.classList.add('dim'); });
            await T.fx.fly(right.firstChild, im, { arc: 70, scale: im.offsetWidth / right.firstChild.offsetWidth, ms: 620 });
            right.firstChild.style.opacity = 0; scr.classList.add('lit'); T.sfx.chime(); T.fx.plop(scr, 0.6); T.sparkle(scr, 18); T.host.cheer();
            await T.say('Это ' + nm(t) + '!');
          },
          onWrong: async c => { if (c) { T.fx.nudge(c); await T.say('Это ' + nm(c._m) + '. Тень другая.'); } },
          reset: () => { scr.classList.remove('lit'); right.firstChild.getAnimations().forEach(a => a.cancel()); right.firstChild.style.transform = ''; right.firstChild.style.opacity = ''; cards.forEach(c => c.classList.remove('dim')); },
          tokenFrom: () => scr
        });
      }
    }
  };

  // =====================================================================
  //  БУКВЫ
  // =====================================================================
  // порядок — от простых и частых к редким; у каждой буквы свой предмет
  const ABC = [['А', 'orange', 'апельсин'], ['О', 'monkey', 'обезьянка'], ['М', 'taxi', 'машина'], ['С', 'elephant', 'слон'], ['К', 'cat', 'кошка'], ['Л', 'fox', 'лиса'], ['Т', 'tractor', 'трактор'], ['Р', 'fish', 'рыбка'], ['П', 'panda', 'панда'], ['Д', 'house2', 'домик'], ['Б', 'banana', 'банан'], ['Г', 'mushroom', 'гриб'], ['З', 'bunny', 'зайчик'], ['Ж', 'giraffe', 'жираф'], ['Я', 'apple', 'яблоко'], ['Ш', 'balloon', 'шарик'], ['Х', 'bread', 'хлеб'], ['В', 'grapes', 'виноград'], ['Ч', 'teacup', 'чашка'], ['Ц', 'chick', 'цыплёнок']];
  T.ABC = ABC;
  const LC = ['#ff5a5a', '#3fa2ff', '#ffb21e', '#4cc35a', '#a37bff', '#ff7ab8', '#ff8a3d', '#22b8c9'];
  const lcol = c => LC[c.charCodeAt(0) % LC.length];
  const block = (c, cls) => el('div', { class: 'abc ' + (cls || ''), style: { '--c': lcol(c) } }, el('b', {}, c));
  const letterName = c => 'Буква ' + c;
  T.sections.letters = {
    tokens: true, scene: 'playroom', host: true,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen letters-game' }); root.appendChild(sc);
      const nameL = (T.childName() || '').toUpperCase().replace(/Ё/g, 'Ё').split(''), canName = nameL.length >= 2 && nameL.length <= 8 && nameL.every(c => /[А-ЯЁ]/.test(c));
      let round = 0, last = null;
      while (true) {
        await T.app.checkpoint(ctx, params);
        sc.innerHTML = '';
        if (canName && ++round % 4 === 3) { await myName(sc, ctx, nameL); continue; }
        const skill = T.aba.pickLevel(['letter_match', 'letter_name', 'letter_first']), s = T.aba.skill(skill), k = many(s);
        const pool = ABC.slice(0, Math.min(ABC.length, 5 + Math.floor((s.history.length + (s.cur ? s.cur.n / 6 : 0)) * 1.5)));
        let t = T.pick(pool); if (t === last) t = T.pick(pool.filter(x => x !== last)); last = t;
        const opts = T.shuffle([t, ...T.shuffle(pool.filter(x => x !== t)).slice(0, k - 1)]);
        const W = t[2].charAt(0).toUpperCase() + t[2].slice(1);
        const ask = skill === 'letter_match' ? 'Найди такую же букву!' : skill === 'letter_name' ? `Где буква ${t[0]}?` : `${W}. Какая первая буква?`;
        const instruct = () => T.say(ask); T.ui.question(sc, ask, instruct);
        const top = el('div', { class: 'abc-top pop-in' });
        if (skill === 'letter_match') top.appendChild(block(t[0], 'big'));
        else if (skill === 'letter_first') top.append(el('div', { class: 'abc-pic' }, T.g3d.img(t[1])), el('div', { class: 'abc-word' }, el('b', { class: 'miss' }, '?'), el('span', {}, t[2].slice(1).toUpperCase())));
        else top.appendChild(el('div', { class: 'abc-ear', html: T.art.speaker() }));
        sc.appendChild(top);
        const cards = opts.map(o => { const c = el('button', { class: 'abc-card pop-in' }, block(o[0])); c._o = o; return c; }), right = cards[opts.indexOf(t)];
        sc.appendChild(T.ui.row(cards, 'low'));
        await ctx.sleep(400);
        await T.aba.trial({
          ctx, skill, instruct, prompts: () => ({ pulse: [right], arrow: right, hand: right }),
          bind: T.ui.taps(cards, c => c === right),
          onCorrect: async () => {
            cards.forEach(c => { if (c !== right) c.classList.add('dim'); });
            T.sfx.snap(); T.fx.plop(right, 1); T.sparkle(right, 12); T.host.cheer();
            top.innerHTML = ''; top.append(el('div', { class: 'abc-pic pop-in' }, T.g3d.img(t[1])), el('div', { class: 'abc-word' }, el('b', { style: { color: lcol(t[0]) } }, t[0]), el('span', {}, t[2].slice(1).toUpperCase())));
            await T.say(letterName(t[0]) + '. ' + W + '!');
          },
          onWrong: async c => { if (c) { T.fx.nudge(c); await T.say('Это буква ' + c._o[0] + '.'); } },
          reset: () => { cards.forEach(c => c.classList.remove('dim')); },
          tokenFrom: () => right
        });
      }
    }
  };
  /** «Моё имя»: собрать из букв — самое важное слово */
  async function myName(sc, ctx, L) {
    const ask = 'Собери своё имя!', instruct = () => T.say(ask); T.ui.question(sc, ask, instruct);
    const slots = L.map(c => el('div', { class: 'nm-slot' }, el('b', {}, c))), top = el('div', { class: 'nm-row n' + L.length }, ...slots); sc.appendChild(top);
    const order = T.shuffle(L.map((c, i) => i)), cards = order.map(i => { const c = el('button', { class: 'abc-card pop-in' }, block(L[i])); c._c = L[i]; return c; });
    sc.appendChild(T.ui.row(cards, 'low name'));
    await ctx.w(instruct());
    let bad = 0, helped = 0;
    for (let i = 0; i < L.length; i++) {
      slots[i].classList.add('next');
      const free = () => cards.filter(c => !c._used), right = free().find(c => c._c === L[i]);
      const pr = new T.Prompter({ pulse: [right], hand: right, handTo: slots[i] });
      const t1 = ctx.timeout(() => { helped++; pr.pulse(); }, 3500), t2 = ctx.timeout(() => pr.hand(), 7000); ctx.onKill(() => pr.stop());
      let hit = null;
      while (!hit) {
        const c = await ctx.w(new Promise(res => { const off = T.ui.taps(free(), () => true)((ok, n) => { off(); res(n); }); }));
        if (c._c === L[i]) hit = c; else { bad++; T.sfx.neutral(); T.fx.nudge(c); }
      }
      clearTimeout(t1); clearTimeout(t2); pr.stop(); hit._used = true;
      await ctx.w(T.fx.fly(hit, slots[i], { arc: 60, scale: slots[i].offsetWidth / hit.offsetWidth, ms: 420 }));
      slots[i].classList.remove('next'); slots[i].classList.add('done'); slots[i].innerHTML = ''; slots[i].appendChild(block(L[i])); hit.style.visibility = 'hidden'; T.sfx.note(i);
    }
    slots.forEach((d, i) => setTimeout(() => T.fx.plop(d, 1), i * 110)); T.confetti(30); T.sfx.win(); T.host.cheer();
    await ctx.w(T.say(T.childName() + '!')); await ctx.w(T.say('Это твоё имя! Молодец!'));
    const r = { errors: bad > 1 ? 1 : 0, level: helped > 1 ? 1 : 0 }; T.aba.record('name_build', r); await ctx.w(T.aba.reinforce('name_build', r, top)); await ctx.sleep(700);
  }

  // =====================================================================
  //  ЧТО СНАЧАЛА
  // =====================================================================
  const SEQ = T.SEQ = [
    { id: 'flower', p: [['seed3'], ['sprout'], ['bigflower']], t: ['Посадили семечко.', 'Вырос росток.', 'Распустился цветок!'] },
    { id: 'house', p: [['bld1'], ['bld2'], ['bld3']], t: ['Поставили кубик.', 'Сверху ещё кубик.', 'А потом крышу. Дом готов!'] },
    { id: 'snow', p: [['snow1'], ['snow2'], ['snowman']], t: ['Скатали большой ком.', 'Поставили второй ком.', 'Получился снеговик!'] },
    { id: 'wash', p: [['race', 'muddy'], ['race', 'foamy'], ['race']], t: ['Машинка грязная.', 'Моем машинку с пеной.', 'Теперь машинка чистая!'] },
    { id: 'egg', p: [['baby'], ['egg2'], ['chick']], t: ['Лежит яичко.', 'Яичко треснуло. Кто там?', 'Это цыплёнок!'] },
    { id: 'bread', p: [['wheat'], ['bread'], ['sandwich']], t: ['Выросла пшеница.', 'Испекли хлеб.', 'Сделали бутерброд!'] }
  ];
  T.sections.seq = {
    tokens: true, scene: 'meadow', host: true,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen seq-game' }); root.appendChild(sc);
      const next = deck(SEQ); let first = true;
      while (true) {
        const q = next(); sc.innerHTML = '';
        const slots = q.p.map((_, i) => el('div', { class: 'sq-slot' }, el('span', {}, String(i + 1)))), strip = el('div', { class: 'sq-strip' }, slots[0], el('i', {}, '➜'), slots[1], el('i', {}, '➜'), slots[2]); sc.appendChild(strip);
        const cards = q.p.map(([m, d], i) => { const c = T.ui.pcard(m, { decorate: d }, 'sq-card'); c._i = i; return c; });
        sc.appendChild(T.ui.row(T.shuffle([...cards]), 'low'));
        let bar = null;
        if (first) { first = false; await ctx.w(T.say('Разложи картинки по порядку!')); } else await ctx.sleep(450);
        const put = async (c, i, ms) => {
          await T.fx.fly(c.firstChild, slots[i], { arc: 60, scale: 0.9, ms: ms || 480 }); const im = T.g3d.img(q.p[c._i][0], { decorate: q.p[c._i][1] }); im.classList.add('ready');
          slots[i].innerHTML = ''; slots[i].appendChild(im); slots[i].classList.remove('next'); slots[i].classList.add('done'); c.classList.add('used'); T.sfx.drop(); T.sparkle(slots[i], 8);
        };
        for (let i = 0; i < 2; i++) {
          await T.app.checkpoint(ctx, params);
          const right = cards[i], ask = i ? 'А что потом?' : 'Что было сначала?', instruct = () => T.say(ask); if (bar) bar.remove(); bar = T.ui.question(sc, ask, instruct);
          slots[i].classList.add('next');
          const free = () => cards.filter(c => c._i >= i);
          await T.aba.trial({
            ctx, skill: 'seq_order', instruct, prompts: () => ({ pulse: [right], arrow: right, hand: right, handTo: slots[i] }),
            bind: r => T.ui.taps(free(), c => c === right)(r),
            onCorrect: async () => { await put(right, i); await T.say(q.t[i]); },
            onWrong: async c => { if (c) { T.fx.nudge(c); await T.say(i ? 'Сначала другая картинка.' : 'Это было потом.'); } },
            reset: () => { const f = right.firstChild; f.getAnimations().forEach(a => a.cancel()); f.style.transform = ''; right.classList.remove('used'); slots[i].classList.remove('done'); slots[i].classList.add('next'); slots[i].innerHTML = '<span>' + (i + 1) + '</span>'; },
            tokenFrom: () => slots[i]
          });
        }
        if (bar) bar.remove();
        // последняя картинка — без проверки, она одна
        const lastC = cards[2]; slots[2].classList.add('next');
        await ctx.w(Promise.race([new Promise(r => lastC.addEventListener('pointerdown', r, { once: true })), T.sleep(5000)])); await ctx.w(put(lastC, 2)); await ctx.w(T.say(q.t[2]));
        // вся история ещё раз — картинка за картинкой
        T.confetti(24); T.sfx.win(); await ctx.sleep(700);
        for (let i = 0; i < 3; i++) { slots.forEach((d, j) => d.classList.toggle('now', j === i)); T.fx.plop(slots[i], 1); T.sfx.note(i * 2); await ctx.w(T.say(q.t[i])); await ctx.sleep(200); }
        slots.forEach(d => d.classList.remove('now')); await ctx.sleep(900);
      }
    }
  };
})(window.T);
