/* «Найди пару»: карточки с 3D-картинками. 2 пары → 3 → 4 → 6 (по мастерству).
   Безошибочный старт: сначала все карточки показываются открытыми 2 секунды. Навык: memory_pairs. */
(function (T) {
  'use strict';
  const el = T.el;
  const SETS = [
    ['dog', 'cat', 'cow', 'pig', 'chick', 'bunny', 'lion', 'panda'],
    ['tractor', 'firetruck', 'ambulance', 'police', 'taxi', 'race', 'garbage', 'bulldozer'],
    ['apple', 'banana', 'strawberry', 'cake', 'cupcake', 'donut', 'teacup', 'icecream']
  ];

  T.sections.memory = {
    tokens: true, scene: 'forest', host: true,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen memory-game' });
      root.appendChild(sc);
      while (true) {
        await T.app.checkpoint(ctx, params);
        const s = T.aba.skill('memory_pairs');
        const pairs = s.mastered ? 6 : s.nChoices >= 4 ? 4 : s.nChoices >= 3 ? 3 : 2;
        const set = T.pick(SETS);
        const ids = T.shuffle(set).slice(0, pairs);
        const deck = T.shuffle([...ids, ...ids]);
        sc.innerHTML = '';
        T.ui.question(sc, 'Найди пару!', () => T.say('Найди две одинаковые!'));
        const grid = el('div', { class: 'mem-grid', style: { '--cols': String(pairs <= 2 ? 2 : pairs === 3 ? 3 : 4) } });
        const cards = deck.map((id, i) => {
          const c = el('button', { class: 'mem-card open pop-in', style: { animationDelay: i * 0.05 + 's' } },
            el('div', { class: 'mem-back', html: '<svg viewBox="0 0 100 100"><path d="M50 18 L59 40 L83 41 L64 56 L71 80 L50 66 L29 80 L36 56 L17 41 L41 40Z" fill="#fff" opacity=".85"/></svg>' }),
            el('div', { class: 'mem-face' }, T.g3d.img(id, { yaw: -0.5, px: 256 })));
          c._id = id; grid.appendChild(c); return c;
        });
        sc.appendChild(grid);
        await ctx.w(T.say('Запоминай!'));
        await ctx.sleep(pairs <= 2 ? 2600 : 3200);
        cards.forEach(c => c.classList.remove('open'));
        T.sfx.whoosh && T.sfx.whoosh();
        await ctx.sleep(400);
        await ctx.w(T.say('Найди две одинаковые!'));

        let misses = 0, found = 0, first = null, busy = false;
        await ctx.w(new Promise(resolve => {
          let idle = null;
          const hint = () => {
            // подсказка после паузы: подсветить пару
            const left = cards.filter(c => !c.classList.contains('done') && !c.classList.contains('open'));
            const target = first ? cards.find(c => c !== first && c._id === first._id) : left[0];
            if (target) target.classList.add('prompt-pulse');
          };
          const arm = () => { clearTimeout(idle); idle = setTimeout(hint, 9000); };
          ctx.onKill(() => { clearTimeout(idle); resolve(); });
          arm();
          cards.forEach(c => c.addEventListener('pointerdown', async () => {
            if (busy || c.classList.contains('open') || c.classList.contains('done')) return;
            cards.forEach(x => x.classList.remove('prompt-pulse'));
            c.classList.add('open'); T.sfx.click(); arm();
            if (!first) { first = c; return; }
            const a = first; first = null; busy = true;
            if (a._id === c._id) {
              await T.sleep(350);
              a.classList.add('done'); c.classList.add('done');
              T.sfx.sparkleS(); T.sparkle(c, 10);
              const m = T.M3D[c._id]; if (m && found % 2 === 0) T.say(m.name + '!');
              found++;
              busy = false;
              if (found === pairs) { clearTimeout(idle); resolve(); }
            } else {
              misses++;
              await T.sleep(900);
              a.classList.remove('open'); c.classList.remove('open');
              busy = false;
            }
          }));
        }));
        if (!ctx.alive) return;
        T.host.cheer(); T.sfx.win();
        await ctx.w(T.say(T.praise() + ' Все пары нашлись!'));
        // мастерство: «без ошибок» = промахов не больше числа пар
        const r = { errors: misses > pairs ? 1 : 0, level: 0 };
        T.aba.record('memory_pairs', r);
        await ctx.w(T.aba.reinforce('memory_pairs', r, grid));
        await ctx.sleep(1200);
      }
    }
  };
})(window.T);
