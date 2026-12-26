/* «Спокойной ночи»: визуальное расписание вечера (TEACCH / PECS-последовательности).
   Шаги: купаемся → пьём молоко → обнимаем мишку → ложимся в кроватку → выключаем свет.
   Ребёнок выбирает «что дальше», шаг встаёт в полоску расписания. Спокойная концовка. Навык: bed_seq. */
(function (T) {
  'use strict';
  const el = T.el;

  const STEPS = [
    { id: 'bathtub', name: 'Купаемся', say: 'Сначала купаемся! Плюх-плюх!', q: 'купаться' },
    { id: 'teacup', name: 'Пьём молоко', say: 'Пьём тёплое молоко.', q: 'пить молоко' },
    { id: 'panda', name: 'Обнимаем мишку', say: 'Обнимаем мишку-панду. Мишка тоже хочет спать.', q: 'обнять мишку' },
    { id: 'bed', name: 'В кроватку', say: 'Ложимся в кроватку.', q: 'в кроватку' },
    { id: 'lamp', name: 'Гасим свет', say: 'Выключаем свет. Тихо-тихо.', q: 'выключить свет' }
  ];

  T.sections.bedtime = {
    tokens: true, scene: 'bedroom', host: true,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen bed-game' });
      root.appendChild(sc);
      T.g3d.preload(STEPS.map(s => s.id));
      await ctx.sleep(200);
      await ctx.w(T.say('Уже вечер. Давай готовиться ко сну!'));

      while (true) {
        sc.innerHTML = '';
        sc.classList.remove('lights-off');
        const strip = el('div', { class: 'sched-strip' });
        const slots = STEPS.map((s, i) => { const d = el('div', { class: 'sched-slot' }, el('span', { class: 'sched-n', text: String(i + 1) })); strip.appendChild(d); return d; });
        sc.appendChild(strip);
        const row = el('div', { class: 'choices bed-row' });
        sc.appendChild(row);
        let qbar = null;

        for (let i = 0; i < STEPS.length; i++) {
          await T.app.checkpoint(ctx, params);
          const st = STEPS[i];
          const s = T.aba.skill('bed_seq');
          const k = Math.max(2, Math.min(s.nChoices, T.settings.choicesMax || 4, 3));
          const rest = STEPS.slice(i + 1);
          const others = T.shuffle(rest.length ? rest : STEPS.slice(0, i)).slice(0, k - 1);
          const opts = T.shuffle([st, ...others]);
          if (qbar) qbar.remove();
          row.innerHTML = '';
          slots.forEach((d, j) => d.classList.toggle('next', j === i));
          const say = i === 0 ? 'Что сначала?' : 'А что потом?';
          const instruct = () => T.say(say);
          qbar = T.ui.question(sc, say, instruct);
          const cards = opts.map((o, j) => {
            const c = T.ui.mcard(o.id, { yaw: -0.5, tilt: 0.35, fit: 0.82 }, 'bed-card');
            c.appendChild(el('div', { class: 'mc-label', text: o.name }));
            c.style.animationDelay = j * 0.08 + 's'; c._s = o; row.appendChild(c); return c;
          });
          const correct = cards[opts.indexOf(st)];
          await ctx.sleep(400);

          await T.aba.trial({
            ctx, skill: 'bed_seq',
            instruct,
            prompts: () => ({ pulse: [correct], arrow: correct, hand: correct }),
            bind: respond => {
              const hs = cards.map(c => { const f = () => respond(c === correct, c); c.addEventListener('pointerdown', f); return () => c.removeEventListener('pointerdown', f); });
              return () => hs.forEach(u => u());
            },
            onCorrect: async () => {
              cards.forEach(c => { if (c !== correct) c.classList.add('dim'); });
              T.ui.cheer(correct);
              // карточка встаёт в расписание
              const slot = slots[i];
              slot.innerHTML = '';
              slot.appendChild(T.icon({ m: st.id, mo: { yaw: -0.5, tilt: 0.35 } }, 'sched-ic'));
              slot.classList.add('done'); slot.classList.remove('next');
              T.sfx.drop();
              await T.say(st.say, { rate: 0.92 });
            },
            onWrong: async c => { if (c) { T.ui.nope(c); await T.say('Это потом.'); } },
            reset: () => { cards.forEach(c => c.classList.remove('dim')); slots[i].classList.remove('done'); slots[i].classList.add('next'); slots[i].innerHTML = '<span class="sched-n">' + (i + 1) + '</span>'; },
            tokenFrom: () => slots[i]
          });
        }
        if (qbar) qbar.remove();
        row.innerHTML = '';
        // свет гаснет, колыбельная
        sc.classList.add('lights-off');
        const moon = el('div', { class: 'bed-moon', html: '<svg viewBox="0 0 100 100"><path d="M64 10 A40 40 0 1 0 90 66 A32 32 0 1 1 64 10Z" fill="#fff3b0"/></svg>' });
        sc.appendChild(moon);
        const sleeper = el('div', { class: 'bed-sleeper' });
        sc.appendChild(sleeper);
        if (T.g3d.ok) T.live.attach(sleeper, 'bed', { yaw: -0.6, tilt: 0.35, fit: 0.9 });
        T.sfx.sleep && T.sfx.sleep();
        await ctx.w(T.say('Всё готово. Спокойной ночи! Сладких снов!', { rate: 0.85 }));
        await ctx.sleep(3500);
      }
    }
  };
})(window.T);
