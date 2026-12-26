/* «Считаем»: 1–5 предметов (3D-фрукты), «Сколько яблок?» — выбери цифру.
   Подсказка-моделирование: ведущий считает, предметы подпрыгивают по очереди. Навык: count_n. */
(function (T) {
  'use strict';
  const el = T.el;
  const WORDS = ['ноль', 'один', 'два', 'три', 'четыре', 'пять'];
  const ITEMS = [
    { id: 'apple', g: 'n', g1: 'яблоко', g2: 'яблока', g5: 'яблок' },
    { id: 'strawberry', g: 'f', g1: 'клубничка', g2: 'клубнички', g5: 'клубничек' },
    { id: 'orange', g1: 'апельсин', g2: 'апельсина', g5: 'апельсинов' },
    { id: 'cupcake', g: 'n', g1: 'пирожное', g2: 'пирожных', g5: 'пирожных', g2f: 'пирожных' },
    { id: 'pear', g: 'f', g1: 'груша', g2: 'груши', g5: 'груш' }
  ];
  /** «одна груша», «две груши», «одно яблоко» */
  const word = (it, n) => n === 1 && it.g ? { f: 'одна', n: 'одно' }[it.g] : n === 2 && it.g === 'f' ? 'две' : WORDS[n];
  const plural = (it, n) => n === 1 ? it.g1 : n < 5 ? it.g2 : it.g5;
  const NUM_COL = ['', '#ff5a5a', '#ff9a3d', '#ffc53d', '#5fd38a', '#3fa2ff'];

  T.sections.count = {
    tokens: true, scene: 'meadow', host: true,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen count-game' });
      root.appendChild(sc);
      let lastN = 0;
      while (true) {
        await T.app.checkpoint(ctx, params);
        const s = T.aba.skill('count_n');
        const max = s.mastered ? 5 : s.nChoices >= 3 ? 4 : 3;
        let n = 1 + Math.floor(Math.random() * max); if (n === lastN) n = n % max + 1; lastN = n;
        const it = T.pick(ITEMS);
        const k = Math.max(2, Math.min(s.nChoices, T.settings.choicesMax || 4, max));
        const nums = []; for (let i = 1; i <= max; i++) nums.push(i);
        const opts = T.shuffle([n, ...T.shuffle(nums.filter(x => x !== n)).slice(0, k - 1)]).sort((a, b) => a - b);
        sc.innerHTML = '';
        const say = 'Сколько тут ' + it.g5 + '?';
        const tray = el('div', { class: 'count-tray' });
        const fruits = [];
        for (let i = 0; i < n; i++) { const f = T.g3d.img(it.id, { yaw: -0.4 + i * 0.3, px: 256 }, 'count-item pop-in'); f.style.animationDelay = i * 0.12 + 's'; tray.appendChild(f); fruits.push(f); }
        const countAloud = async () => {
          for (let i = 0; i < n; i++) { T.replay(fruits[i], 'bounce', 600); T.sfx.pop(); await T.say(WORDS[i + 1]); }
        };
        let attempt = 0;
        const instruct = async () => { await T.say(say); if (attempt++ > 0 || s.stage === 0) await countAloud(); };
        T.ui.question(sc, say, () => T.say(say));
        sc.appendChild(tray);
        const row = el('div', { class: 'choices num-row' });
        const cards = opts.map((o, i) => {
          const c = el('button', { class: 'card-choice num-card pop-in', style: { animationDelay: i * 0.08 + 's', '--nc': NUM_COL[o] } }, el('span', { text: String(o) }), el('div', { class: 'num-dots', html: '●'.repeat(o) }));
          c._n = o; row.appendChild(c); return c;
        });
        sc.appendChild(row);
        const correct = cards[opts.indexOf(n)];
        await ctx.sleep(500);
        await T.aba.trial({
          ctx, skill: 'count_n', instruct,
          prompts: () => ({ pulse: [correct], arrow: correct, hand: correct }),
          bind: respond => {
            const hs = cards.map(c => { const f = () => respond(c === correct, c); c.addEventListener('pointerdown', f); return () => c.removeEventListener('pointerdown', f); });
            return () => hs.forEach(u => u());
          },
          onCorrect: async () => {
            cards.forEach(c => { if (c !== correct) c.classList.add('dim'); });
            T.replay(correct, 'bounce', 800); T.sparkle(correct, 14); T.sfx.sparkleS(); T.host.cheer();
            await T.say(T.praise() + ' ' + word(it, n)[0].toUpperCase() + word(it, n).slice(1) + ' ' + plural(it, n) + '!');
          },
          onWrong: async c => { if (c) T.ui.nope(c); await countAloud(); },
          reset: () => cards.forEach(c => c.classList.remove('dim')),
          tokenFrom: () => correct
        });
      }
    }
  };
})(window.T);
