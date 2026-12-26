/* «Покорми зверят»: большой 3D-зверёк просит еду, ребёнок выбирает, что он ест.
   Еда улетает к зверьку, он ест (анимация eat) и радуется. Навык: feed_food. */
(function (T) {
  'use strict';
  const el = T.el;

  const DIET = [
    { a: 'bunny', food: 'carrot', fname: 'морковку', who: 'Зайчик' },
    { a: 'monkey', food: 'banana', fname: 'банан', who: 'Обезьянка' },
    { a: 'chick', food: 'corn', fname: 'кукурузу', who: 'Цыплёнок' },
    { a: 'cat', food: 'fishfood', fname: 'рыбку', who: 'Котик' },
    { a: 'cow', food: 'grass', fname: 'травку', who: 'Корова' },
    { a: 'pig', food: 'apple', fname: 'яблоко', who: 'Свинка' },
    { a: 'elephant', food: 'watermelon', fname: 'арбуз', who: 'Слон' },
    { a: 'bee', food: 'flowerY', fname: 'цветочек', who: 'Пчёлка' },
    { a: 'parrot', food: 'grapes', fname: 'виноград', who: 'Попугай' },
    { a: 'dog', food: 'cheese', fname: 'сыр', who: 'Собачка' }
  ];

  T.sections.feed = {
    tokens: true, scene: 'farm', host: true,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen feed-game' });
      root.appendChild(sc);
      T.g3d.preload(DIET.flatMap(d => [d.a, d.food]));
      let last = null;
      while (true) {
        await T.app.checkpoint(ctx, params);
        const s = T.aba.skill('feed_food');
        const pool = DIET.slice(0, s.mastered || s.nChoices >= 3 ? 10 : 5);
        let d = T.pick(pool); if (d === last) d = T.pick(pool.filter(x => x !== last)); last = d;
        const k = Math.max(2, Math.min(s.nChoices, T.settings.choicesMax || 4, 3));
        // корм кошки и пингвина не путаем: у разных зверей разная еда
        const opts = T.shuffle([d, ...T.shuffle(DIET.filter(x => x.food !== d.food)).slice(0, k - 1)]);

        sc.innerHTML = '';
        const say = `${d.who} хочет кушать! Дай ${d.fname}!`;
        const instruct = () => T.say(say);
        T.ui.question(sc, `Дай ${d.fname}!`, instruct);
        const pen = el('div', { class: 'feed-pen' });
        const stage = el('div', { class: 'feed-animal' });
        pen.appendChild(stage); sc.appendChild(pen);
        const live = T.g3d.ok ? T.live.attach(stage, d.a, { yaw: 0.25, tilt: 0.18, fit: 0.95, anim: 'idle' }) : null;
        if (!live) stage.appendChild(T.g3d.img(d.a));
        const row = el('div', { class: 'choices food-row' });
        const cards = opts.map((o, i) => {
          const c = T.ui.mcard(o.food, { yaw: -0.3, tilt: 0.45, fit: 0.8, spin: 0.25 }, 'food-card');
          c.style.animationDelay = i * 0.08 + 's';
          c._d = o; row.appendChild(c); return c;
        });
        sc.appendChild(row);
        const correct = cards[opts.indexOf(d)];
        await ctx.sleep(500);

        await T.aba.trial({
          ctx, skill: 'feed_food',
          instruct,
          prompts: () => ({ pulse: [correct], arrow: correct, hand: correct }),
          bind: respond => {
            const hs = cards.map(c => { const f = () => respond(c === correct, c); c.addEventListener('pointerdown', f); return () => c.removeEventListener('pointerdown', f); });
            return () => hs.forEach(u => u());
          },
          onCorrect: async () => {
            cards.forEach(c => { if (c !== correct) c.classList.add('dim'); });
            // еда летит к зверьку
            const a = correct.getBoundingClientRect(), b = stage.getBoundingClientRect();
            correct.style.transition = 'transform .6s cubic-bezier(.5,-0.3,.6,1), opacity .6s';
            correct.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height * 0.6 - (a.top + a.height / 2)}px) scale(.35)`;
            T.sfx.whoosh && T.sfx.whoosh();
            await ctx.sleep(600);
            correct.style.opacity = '0';
            if (live && live.h && live.h.actions.eat) live.h.play('eat', { once: true, then: 'idle' });
            T.sfx.munch();
            await ctx.sleep(1100);
            if (live) live.jump();
            T.sparkle(stage, 16); T.sfx.sparkleS(); T.host.cheer();
            const z = T.zoo && T.zoo(d.a);
            if (z && z.sound) await T.animalVoice(z);
            await T.say(T.pick(['Ням-ням! Вкусно!', T.praise() + ' ' + d.who + ' кушает!', 'Спасибо! Очень вкусно!']));
          },
          onWrong: async c => {
            if (c) T.ui.nope(c);
            if (live && live.h && live.h.actions['gesture-negative']) live.h.play('gesture-negative', { once: true, then: 'idle' });
            await T.say(d.who + ' не ест это.');
          },
          reset: () => {
            correct.style.transition = 'none'; correct.style.transform = ''; correct.style.opacity = '';
            cards.forEach(c => c.classList.remove('dim'));
          },
          tokenFrom: () => stage
        });
        if (live) live.detach();
      }
    }
  };
})(window.T);
