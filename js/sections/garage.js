/* «Гараж»: моя 3D-машинка на поворотном круге. Выбор цвета и машинки (открываются наградами).
   ABA: отклик на имя — машинка зовёт ребёнка по имени, он нажимает на неё. */
(function (T) {
  'use strict';
  const el = T.el;

  T.sections.garage = {
    tokens: true, scene: 'road', host: true,
    async enter(root, ctx, params) {
      const S = T.settings;
      S.unlocked3d = S.unlocked3d || ['tractor'];
      const sc = el('div', { class: 'screen garage3d' });
      const floor = el('div', { class: 'turntable' });
      const tr = el('div', { class: 'garage-car' });
      sc.append(floor, tr);
      let live = null;
      const drawCar = () => {
        if (live) live.detach();
        const c = T.myCar();
        live = T.g3d.ok ? T.live.attach(tr, c.id, { color: c.color, yaw: -0.7, tilt: 0.3, fit: 0.95, spin: 0.35 }) : null;
        if (!live) tr.innerHTML = T.art.myTractor();
      };
      drawCar();

      // ---- панель: цвета и машинки ----
      const panel = el('div', { class: 'garage-panel' });
      function drawPanel() {
        panel.innerHTML = '';
        const my = T.myCar();
        if (T.COLORABLE.has(my.id)) {
          const row = el('div', { class: 'gp-row' });
          for (const c of T.CAR_COLORS) {
            const b = el('button', { class: 'swatch3d' + (S.carColor === c.id ? ' sel' : ''), 'aria-label': c.name, style: { '--c': c.css } });
            b.onclick = () => { S.carColor = c.id; T.saveSettings(); T.sfx.pop(); drawCar(); drawPanel(); T.say(c.name[0].toUpperCase() + c.name.slice(1) + '!'); };
            row.appendChild(b);
          }
          panel.appendChild(row);
        }
        if (S.unlocked3d.length > 1) {
          const row = el('div', { class: 'gp-row cars' });
          for (const v of S.unlocked3d) {
            const b = el('button', { class: 'gp-car' + (my.id === v ? ' sel' : ''), 'aria-label': T.M3D[v].name });
            b.appendChild(T.g3d.img(v, { yaw: -0.6, color: T.COLORABLE.has(v) ? S.carColor : undefined, px: 192 }));
            b.onclick = () => { S.car3d = v; T.saveSettings(); T.sfx.beep(); drawCar(); drawPanel(); T.say(T.M3D[v].name + '!'); };
            row.appendChild(b);
          }
          panel.appendChild(row);
        }
      }
      drawPanel();
      sc.appendChild(panel);
      root.appendChild(sc);
      const finish = () => T.app.go(params.first ? 'choose' : 'menu');

      await ctx.sleep(600);
      T.sfx.engine(1.6);
      await ctx.w(T.say('Это твой гараж! Выбирай цвет!'));
      T.app.setNext(finish);

      // ---- отклик на имя ----
      if (!T.childName()) return;
      const caller = T.people.find(p => p.id === S.callerId) || T.activePeople()[0];
      const name = T.childName();
      const n = Math.max(1, S.nameCallTrials || 3);
      for (let i = 0; i < n; i++) {
        await ctx.sleep(T.rand(2500, 4500));
        await T.aba.trial({
          ctx, skill: 'name_call',
          instruct: async () => {
            T.sfx.beep(); await ctx.sleep(600);
            await T.speak(caller ? T.voiceUrl(caller, 'name') : null, name + '!');
          },
          prompts: () => ({ pulse: [tr], arrow: tr, hand: tr }),
          bind: respond => { const h = () => respond(true, tr); tr.addEventListener('pointerdown', h); return () => tr.removeEventListener('pointerdown', h); },
          onCorrect: async () => {
            if (live) live.jump();
            T.sfx.engine(1.2); T.sparkle(tr, 12);
            await T.say(T.pick(['Привет! Я тебя ждал!', 'Ура, ты здесь!', 'Би-би! Привет!']));
          },
          tokenFrom: () => tr
        });
        await T.app.checkpoint(ctx, params);
      }
      T.say('Отлично! Нажми «Дальше»!');
      T.$('#btnNext').classList.add('prompt-pulse');
      ctx.onKill(() => T.$('#btnNext').classList.remove('prompt-pulse'));
    }
  };
})(window.T);
