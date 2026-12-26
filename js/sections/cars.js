/* «Кто едет?» — живые 3D-машинки.
   Уровни: car_name — «Где пожарная машина?», car_sound — звучит сирена/гудок: «Кто так едет?» */
(function (T) {
  'use strict';
  const el = T.el;

  T.VEH = [
    { id: 'firetruck', name: 'пожарная машина', gen: 'пожарную машину', snd: 'fire', says: 'Иу-иу-иу!', fact: 'Пожарная машина тушит огонь!' },
    { id: 'ambulance', name: 'скорая помощь', gen: 'скорую помощь', snd: 'amb', says: 'Уи-уи-уи!', fact: 'Скорая помощь едет к доктору!' },
    { id: 'police', name: 'полиция', gen: 'полицейскую машину', snd: 'police', says: 'Виу-виу!', fact: 'Полиция нас охраняет!' },
    { id: 'tractor', name: 'трактор', gen: 'трактор', snd: 'engine', says: 'Др-др-др!', fact: 'Трактор работает в поле!' },
    { id: 'garbage', name: 'мусоровоз', gen: 'мусоровоз', snd: 'honk', says: 'Бу-у-у!', fact: 'Мусоровоз увозит мусор!' },
    { id: 'taxi', name: 'такси', gen: 'такси', snd: 'horn', says: 'Би-би!', fact: 'Такси везёт людей!' },
    { id: 'bulldozer', name: 'бульдозер', gen: 'бульдозер', snd: 'engine', says: 'Др-р-р!', fact: 'Бульдозер копает землю!' },
    { id: 'race', name: 'гоночная машина', gen: 'гоночную машину', snd: 'horn', says: 'Вж-ж-ж!', fact: 'Гоночная машина быстрая!' },
    { id: 'truck', name: 'грузовик', gen: 'грузовик', snd: 'honk', says: 'Ту-ту!', fact: 'Грузовик везёт груз!' }
  ];
  const SOUNDED = ['firetruck', 'ambulance', 'police', 'tractor'];

  function vehSound(v) {
    if (v.snd === 'engine') T.sfx.engine && T.sfx.engine();
    else T.sfx[v.snd] && T.sfx[v.snd]();
  }
  T.vehSound = vehSound;

  T.sections.cars = {
    tokens: true, scene: 'road',
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen cars-game' });
      root.appendChild(sc);
      T.g3d.preload(T.VEH.map(v => v.id));
      let last = null;
      while (true) {
        await T.app.checkpoint(ctx, params);
        const skill = T.aba.pickLevel(['car_name', 'car_sound']);
        const s = T.aba.skill(skill);
        const big = s.mastered || s.nChoices >= 3;
        const pool = skill === 'car_sound' ? T.VEH.filter(v => SOUNDED.includes(v.id)) : T.VEH.slice(0, big ? 9 : 4);
        let target = T.pick(pool); if (target === last) target = T.pick(pool.filter(v => v !== last)); last = target;
        const k = Math.max(2, Math.min(s.nChoices, T.settings.choicesMax || 4, pool.length));
        const opts = T.shuffle([target, ...T.shuffle(pool.filter(v => v !== target)).slice(0, k - 1)]);

        sc.innerHTML = '';
        const qText = skill === 'car_sound' ? `Кто едет: «${target.says}»?` : `Где ${target.name.toLowerCase()}?`;
        const instruct = async () => {
          if (skill === 'car_sound') { await T.say('Послушай! Кто едет?'); vehSound(target); await ctx.sleep(1300); }
          else await T.say('Где ' + target.name.toLowerCase() + '?');
        };
        T.ui.question(sc, qText, instruct);
        const row = el('div', { class: 'choices' });
        const cards = opts.map((v, i) => {
          const c = T.ui.mcard(v.id, { yaw: -0.65, tilt: 0.3, fit: 0.92, color: v.id === 'tractor' ? (T.settings.carColor || 'red') : undefined });
          c.style.animationDelay = i * 0.08 + 's';
          c._v = v; row.appendChild(c); return c;
        });
        sc.appendChild(row);
        const correct = cards[opts.indexOf(target)];
        await ctx.sleep(500);

        await T.aba.trial({
          ctx, skill,
          instruct: () => instruct(),
          prompts: () => ({ pulse: [correct], arrow: correct, hand: correct }),
          bind: respond => {
            const hs = cards.map(c => { const f = () => respond(c === correct, c); c.addEventListener('pointerdown', f); return () => c.removeEventListener('pointerdown', f); });
            return () => hs.forEach(u => u());
          },
          onCorrect: async () => {
            T.ui.cheer(correct); T.host.cheer();
            correct.classList.add('drive-off');
            cards.forEach(c => { if (c !== correct) c.classList.add('dim'); });
            vehSound(target);
            await T.say(T.praise() + ' ' + target.fact);
          },
          onWrong: async c => { if (c) { T.ui.nope(c); await T.say('Это ' + c._v.name + '.'); } },
          tokenFrom: () => correct
        });
        correct.classList.remove('drive-off');
      }
    }
  };
})(window.T);
