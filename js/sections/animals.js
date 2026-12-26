/* «Кто как говорит?» — живые 3D-зверята.
   Уровни: 1 — по звуку («Кто говорит гав-гав?»), 2 — по названию («Где корова?»). */
(function (T) {
  'use strict';
  const el = T.el;

  /** Зверята: имя, винительный падеж, звук (озвучка ведущим, если нет файла) */
  T.ZOO = [
    { id: 'dog', name: 'Собака', gen: 'собаку', says: 'гав-гав', sound: 'Гав-гав!' },
    { id: 'cat', name: 'Кошка', gen: 'кошку', says: 'мяу-мяу', sound: 'Мяу-мяу!' },
    { id: 'cow', name: 'Корова', gen: 'корову', says: 'му-у', sound: 'Му-у-у!' },
    { id: 'pig', name: 'Свинка', gen: 'свинку', says: 'хрю-хрю', sound: 'Хрю-хрю!' },
    { id: 'chick', name: 'Цыплёнок', gen: 'цыплёнка', says: 'пи-пи-пи', sound: 'Пи-пи-пи!' },
    { id: 'lion', name: 'Лев', gen: 'льва', says: 'р-р-р', sound: 'Р-р-р!' },
    { id: 'bee', name: 'Пчёлка', gen: 'пчёлку', says: 'ж-ж-ж', sound: 'Ж-ж-ж!' },
    { id: 'elephant', name: 'Слон', gen: 'слона', says: 'ту-ту-у', sound: 'Ту-ту-у!' },
    { id: 'monkey', name: 'Обезьянка', gen: 'обезьянку', says: 'у-у-а-а', sound: 'У-у-а-а!' },
    { id: 'parrot', name: 'Попугай', gen: 'попугая', says: 'привет-привет', sound: 'Привет-привет!' },
    { id: 'bunny', name: 'Зайчик', gen: 'зайчика' },
    { id: 'penguin', name: 'Пингвин', gen: 'пингвина' },
    { id: 'panda', name: 'Панда', gen: 'панду' },
    { id: 'giraffe', name: 'Жираф', gen: 'жирафа' },
    { id: 'fox', name: 'Лиса', gen: 'лису' },
    { id: 'tiger', name: 'Тигр', gen: 'тигра' }
  ];
  T.zoo = id => T.ZOO.find(a => a.id === id);

  /** Голос животного: файл assets/animals/dog.mp3 или озвучка */
  T.animalVoice = async function (a) {
    if (!a) return;
    const f = T.asset('animalSound:' + a.id);
    if (f) { const ok = await T.playUrl(f); if (ok) return; }
    await T.say(a.sound || a.name + '!', { pitch: 1.25 });
  };

  /** Карточка с живой 3D-моделью (или картинкой без WebGL) */
  T.ui.mcard = function (id, o, cls) {
    const stage = el('div', { class: 'mstage' });
    const c = el('button', { class: 'card-choice mcard pop-in ' + (cls || '') }, stage);
    if (T.g3d.ok) c._live = T.live.attach(stage, id, Object.assign({ fit: 0.9 }, o || {}));
    else stage.appendChild(T.g3d.img(id, o));
    c._id = id;
    return c;
  };
  T.ui.cheer = function (card) {
    if (card && card._live) card._live.jump();
    T.sparkle(card, 14); T.sfx.sparkleS();
  };
  T.ui.nope = function (card) {
    if (card && card._live && card._live.h) {
      const h = card._live.h;
      if (h.actions['gesture-negative']) h.play('gesture-negative', { once: true, then: 'idle' });
      else if (h.actions['emote-no']) h.play('emote-no', { once: true, then: 'idle' });
    }
    if (card) T.replay(card, 'thinking', 1000);
  };

  T.sections.animals = {
    tokens: true, scene: 'farm',
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen' });
      root.appendChild(sc);
      let last = null;
      T.g3d.preload(T.ZOO.slice(0, 10).map(a => a.id));
      while (true) {
        await T.app.checkpoint(ctx, params);
        const skill = T.aba.pickLevel(['animal_sound', 'animal_name']);
        const s = T.aba.skill(skill);
        const voiced = T.ZOO.filter(a => a.sound);
        // сначала знакомые 5, потом все
        let pool = skill === 'animal_sound' ? voiced.slice(0, s.mastered || s.nChoices >= 3 ? 10 : 5) : T.ZOO.slice(0, s.mastered || s.nChoices >= 3 ? 16 : 6);
        let target = T.pick(pool); if (target === last) target = T.pick(pool.filter(a => a !== last)); last = target;
        const k = Math.max(2, Math.min(s.nChoices, T.settings.choicesMax || 4));
        const opts = T.shuffle([target, ...T.shuffle(pool.filter(a => a !== target && a.says !== target.says)).slice(0, k - 1)]);

        sc.innerHTML = '';
        const qText = skill === 'animal_sound' ? `Кто говорит «${target.says}»?` : `Где ${target.name.toLowerCase()}?`;
        const instruct = async () => {
          if (skill === 'animal_sound') { await T.say('Кто говорит'); await T.animalVoice(target); }
          else await T.say('Где ' + target.name.toLowerCase() + '?');
        };
        T.ui.question(sc, qText, instruct);
        const row = el('div', { class: 'choices' });
        const cards = opts.map((a, i) => {
          const c = T.ui.mcard(a.id, { yaw: i % 2 ? 0.45 : -0.45 });
          c.style.animationDelay = i * 0.08 + 's';
          c._a = a; row.appendChild(c); return c;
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
            cards.forEach(c => { if (c !== correct) c.classList.add('dim'); });
            await T.animalVoice(target);
            await T.say(T.praise() + ' Это ' + target.name.toLowerCase() + '!');
          },
          onWrong: async c => { if (c) { T.ui.nope(c); await T.animalVoice(c._a); } },
          tokenFrom: () => correct
        });
      }
    }
  };
})(window.T);
