/* «Повторяй за мной»: подражание движениям (ESDM/Ingersoll RIT).
   Ведущий показывает движение, взрослый отмечает: «Сам» / «С помощью». Навык: imitate. */
(function (T) {
  'use strict';
  const el = T.el;
  const MOVES = [
    { anim: 'jump', say: 'Прыгай как я! Прыг-скок!', name: 'Прыжок' },
    { anim: 'emote-yes', say: 'Кивни головой: да-да!', name: 'Кивнуть «да»' },
    { anim: 'emote-no', say: 'Покачай головой: нет-нет!', name: 'Покачать «нет»' },
    { anim: 'sit', say: 'Присядь, как я!', name: 'Присесть' },
    { anim: 'sprint', say: 'Беги на месте! Топ-топ-топ!', name: 'Бег на месте' },
    { anim: 'interact-right', say: 'Помаши ручкой! Привет!', name: 'Помахать' },
    { anim: 'pick-up', say: 'Наклонись, как я!', name: 'Наклон' }
  ];

  T.sections.imitate = {
    tokens: true, scene: 'meadow', host: false,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen imitate-game' });
      root.appendChild(sc);
      const stage = el('div', { class: 'imit-stage' });
      sc.appendChild(stage);
      const live = T.g3d.ok ? T.live.attach(stage, T.hostModel(), { yaw: 0.25, tilt: 0.12, fit: 0.78, ay: 0.98 }) : null;
      if (!live) stage.appendChild(T.g3d.img(T.hostModel()));
      if (live) await live.ready;
      const show = async m => {
        if (live && live.h) {
          const has = live.h.actions[m.anim];
          live.h.play(has ? m.anim : 'jump', { once: m.anim !== 'sprint', then: 'idle' });
          if (m.anim === 'sprint') { await ctx.sleep(1800); live.h.play('idle'); }
        }
      };
      await ctx.w(T.say('Давай играть! Смотри и повторяй за мной!'));
      let last = null;
      while (true) {
        await T.app.checkpoint(ctx, params);
        const s = T.aba.skill('imitate');
        const pool = MOVES.slice(0, s.mastered || s.nChoices >= 3 ? 7 : 3);
        let m = T.pick(pool); if (m === last) m = T.pick(pool.filter(x => x !== last)); last = m;
        sc.querySelectorAll('.q-bar,.imit-btns').forEach(n => n.remove());
        T.ui.question(sc, m.name, () => { T.say(m.say); show(m); });
        const btns = el('div', { class: 'imit-btns' });
        const bSelf = el('button', { class: 'imit-btn ok', html: '<b>✓</b> Повторил(а) сам(а)' });
        const bHelp = el('button', { class: 'imit-btn help', html: '<b>🤝</b> С помощью' });
        const bAgain = el('button', { class: 'imit-btn again', html: '<b>↻</b> Ещё раз' });
        btns.append(bAgain, bHelp, bSelf);
        sc.appendChild(btns);
        await ctx.sleep(300);
        T.say(m.say); await show(m);
        const res = await ctx.w(new Promise(resolve => {
          bSelf.onclick = () => resolve({ errors: 0, level: 0 });
          bHelp.onclick = () => resolve({ errors: 0, level: 3 });
          bAgain.onclick = () => { T.say(m.say); show(m); };
          ctx.onKill(() => resolve(null));
        }));
        if (!res) return;
        btns.remove();
        T.aba.record('imitate', res);
        if (live) live.jump();
        T.sparkle(stage, 16); T.sfx.sparkleS();
        await ctx.w(T.say(T.praise() + ' Ты повторяешь как я!'));
        await ctx.w(T.aba.reinforce('imitate', res, stage));
        await ctx.sleep(900);
      }
    }
  };
})(window.T);
