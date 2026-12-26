/* «Чаепитие»: сюжетная игра (pretend play, по JASPER/ESDM).
   За столом кукла и мишка. «Дай мишке тортик!» — ребёнок выбирает угощение, оно летит гостю.
   Навык: tea_give. */
(function (T) {
  'use strict';
  const el = T.el;

  const TREATS = [
    { id: 'teacup', name: 'чашку', after: 'пьёт чай. Буль-буль!' },
    { id: 'cake', name: 'тортик', after: 'ест тортик. Ням-ням!' },
    { id: 'cupcake', name: 'пирожное', after: 'ест пирожное. Вкусно!' },
    { id: 'cookie', name: 'печенье', after: 'хрустит печеньем. Хрум-хрум!' },
    { id: 'donut', name: 'пончик', after: 'ест пончик. Ням!' },
    { id: 'apple', name: 'яблоко', after: 'ест яблоко. Хрум!' }
  ];
  const GUESTS = [
    { id: 'doll', dat: 'кукле', nom: 'Кукла', o: { decorate: 'doll', yaw: 0.5, tilt: 0.12 } },
    { id: 'panda', dat: 'мишке', nom: 'Мишка', o: { yaw: -0.4, tilt: 0.15 } }
  ];

  T.sections.teaparty = {
    tokens: true, scene: 'playroom', host: true,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen tea-game' });
      root.appendChild(sc);
      T.g3d.preload(['doll', 'panda', ...TREATS.map(t => t.id)]);
      const tableRow = el('div', { class: 'tea-table' });
      const seats = GUESTS.map(g => {
        const seat = el('div', { class: 'tea-seat' }, el('div', { class: 'tea-guest' }), el('div', { class: 'tea-plate' }));
        tableRow.appendChild(seat);
        seat._g = g;
        seat._live = T.g3d.ok ? T.live.attach(seat.firstChild, g.id, Object.assign({ fit: 0.95, ay: 0.98 }, g.o)) : null;
        if (!seat._live) seat.firstChild.appendChild(T.g3d.img(g.id, g.o));
        return seat;
      });
      tableRow.insertBefore(el('div', { class: 'tea-cloth' }), tableRow.firstChild);
      sc.appendChild(tableRow);
      const row = el('div', { class: 'choices treat-row' });
      sc.appendChild(row);
      let qbar = null, lastT = null, gi = 0;
      await ctx.sleep(300);
      await ctx.w(T.say('Кукла и мишка пришли в гости! Давай их угостим!'));

      while (true) {
        await T.app.checkpoint(ctx, params);
        const s = T.aba.skill('tea_give');
        const g = GUESTS[gi % 2]; gi++;
        const seat = seats[GUESTS.indexOf(g)];
        const pool = TREATS.slice(0, s.mastered || s.nChoices >= 3 ? 6 : 3);
        let t = T.pick(pool); if (t === lastT) t = T.pick(pool.filter(x => x !== lastT)); lastT = t;
        const k = Math.max(2, Math.min(s.nChoices, T.settings.choicesMax || 4, 3));
        const opts = T.shuffle([t, ...T.shuffle(pool.filter(x => x !== t)).slice(0, k - 1)]);

        if (qbar) qbar.remove();
        row.innerHTML = '';
        seats.forEach(x => x.classList.toggle('turn', x === seat));
        const say = `Дай ${g.dat} ${t.name}!`;
        const instruct = () => T.say(say);
        qbar = T.ui.question(sc, say, instruct);
        const cards = opts.map((o, i) => {
          const c = T.ui.mcard(o.id, { yaw: -0.3, tilt: 0.5, fit: 0.78 }, 'treat-card');
          c.style.animationDelay = i * 0.08 + 's'; c._t = o; row.appendChild(c); return c;
        });
        const correct = cards[opts.indexOf(t)];
        const plate = seat.querySelector('.tea-plate');
        await ctx.sleep(450);

        await T.aba.trial({
          ctx, skill: 'tea_give',
          instruct,
          prompts: () => ({ pulse: [correct], arrow: correct, hand: correct }),
          bind: respond => {
            const hs = cards.map(c => { const f = () => respond(c === correct, c); c.addEventListener('pointerdown', f); return () => c.removeEventListener('pointerdown', f); });
            return () => hs.forEach(u => u());
          },
          onCorrect: async () => {
            cards.forEach(c => { if (c !== correct) c.classList.add('dim'); });
            const a = correct.getBoundingClientRect(), b = plate.getBoundingClientRect();
            correct.style.transition = 'transform .65s cubic-bezier(.4,-0.25,.5,1)';
            correct.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(.55)`;
            T.sfx.whoosh && T.sfx.whoosh();
            await ctx.sleep(650);
            T.sfx.drop();
            if (seat._live) seat._live.jump();
            T.sparkle(seat, 14); T.host.cheer();
            await T.say(T.praise() + ' ' + g.nom + ' ' + t.after);
            await T.say(T.pick(['Спасибо!', 'Как вкусно!', 'Спасибо, друг!']), { pitch: g.id === 'panda' ? 0.9 : 1.25 });
          },
          onWrong: async c => { if (c) T.ui.nope(c); if (c) await T.say('Это ' + c._t.name.replace(/у$/, 'а') + '.'); },
          reset: () => { correct.style.transition = 'none'; correct.style.transform = ''; cards.forEach(c => c.classList.remove('dim')); },
          tokenFrom: () => seat
        });
      }
    }
  };
})(window.T);
