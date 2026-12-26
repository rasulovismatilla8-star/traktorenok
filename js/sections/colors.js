/* Режим «Цвета»: 1 — найти трактор такого же цвета (по образцу), 2 — «Где красный трактор?» */
(function (T) {
  'use strict';
  const el = T.el;
  T.COLORS = [
    { id: 'red', name: 'красный', hex: '#e8453c' },
    { id: 'blue', name: 'синий', hex: '#3d8bfd' },
    { id: 'green', name: 'зелёный', hex: '#43b649' },
    { id: 'yellow', name: 'жёлтый', hex: '#ffc61a' },
    { id: 'orange', name: 'оранжевый', hex: '#ff8a2a' },
    { id: 'pink', name: 'розовый', hex: '#ff6fae' },
    { id: 'purple', name: 'фиолетовый', hex: '#9b6bff' }
  ];

  T.sections.colors = {
    tokens: true, scene: 'road',
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen' });
      root.appendChild(sc);
      let last = null;
      while (true) {
        await T.app.checkpoint(ctx, params);
        const skill = T.aba.pickLevel(['colors_match', 'colors_name']);
        const s = T.aba.skill(skill);
        const pool = T.COLORS.slice(0, s.mastered || s.nChoices >= 3 ? 7 : 4);
        let target = T.pick(pool); if (target === last) target = T.pick(pool.filter(c => c !== last)); last = target;
        const k = Math.max(2, Math.min(s.nChoices, T.settings.choicesMax || 4));
        const opts = T.shuffle([target, ...T.shuffle(pool.filter(c => c !== target)).slice(0, k - 1)]);

        sc.innerHTML = '';
        let instruct;
        if (skill === 'colors_match') {
          instruct = () => T.say('Найди такой же!');
          const bar = T.ui.question(sc, 'Найди такой же!', instruct);
          bar.insertBefore(el('div', { class: 'sample', style: { background: target.hex, width: '70px', height: '70px', borderWidth: '6px' } }), bar.firstChild);
        } else {
          instruct = () => T.say('Где ' + target.name + ' трактор?');
          T.ui.question(sc, 'Где ' + target.name + ' трактор?', instruct);
        }
        const row = el('div', { class: 'choices' });
        const cards = opts.map((c, i) => {
          const b = T.ui.mcard('tractor', { color: c.id, yaw: i % 2 ? 0.6 : -0.6, tilt: 0.3, fit: 0.92 });
          b.style.animationDelay = i * 0.08 + 's';
          b._c = c; row.appendChild(b); return b;
        });
        sc.appendChild(row);
        const correct = cards[opts.indexOf(target)];
        await ctx.sleep(400);

        await T.aba.trial({
          ctx, skill,
          instruct: () => instruct(),
          prompts: () => ({ pulse: [correct], arrow: correct, hand: correct }),
          bind: respond => {
            const hs = cards.map(c => { const f = () => respond(c === correct, c); c.addEventListener('pointerdown', f); return () => c.removeEventListener('pointerdown', f); });
            return () => hs.forEach(u => u());
          },
          onCorrect: async () => {
            T.ui.cheer(correct); T.sfx.beep(); T.host.cheer();
            cards.forEach(c => { if (c !== correct) c.classList.add('dim'); });
            await T.say('Да! ' + target.name[0].toUpperCase() + target.name.slice(1) + ' трактор!');
          },
          onWrong: async c => { if (c) T.ui.nope(c); await T.sleep(400); },
          reset: () => cards.forEach(c => c.classList.remove('dim')),
          tokenFrom: () => correct
        });
      }
    }
  };
})(window.T);
