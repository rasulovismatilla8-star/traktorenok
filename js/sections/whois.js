/* Раздел 2. «Кто это?» — узнавание родственников. Трактор везёт посылку нужному человеку. */
(function (T) {
  'use strict';
  const el = T.el;
  const ROOFS = ['#e46f4f', '#4aa3df', '#8a63d2', '#4ea24a'];

  function available() {
    const ppl = T.activePeople();
    const lv = { 1: ppl.length >= 2, 2: ppl.length >= 2 };
    lv[3] = ppl.length >= 2 && ppl.some(p => T.photoList(p).length >= 2);
    lv[4] = ppl.filter(p => T.voiceUrl(p, 'hello')).length >= 2;
    lv[5] = T.settings.speech !== 'none' && ppl.length >= 1;
    return lv;
  }

  T.sections.whois = {
    tokens: true, scene: 'yard',
    async enter(root, ctx, params) {
      params = params || {};
      const sc = el('div', { class: 'screen' });
      root.appendChild(sc);
      const ppl = T.activePeople();
      if (ppl.length < 2) {
        sc.appendChild(el('div', { class: 'center' }, el('div', { class: 'subtitle' }, 'Взрослым: добавьте хотя бы двух родственников (шестерёнка справа вверху).')));
        return;
      }
      const top = el('div', { class: 'who-top' });
      const tractor = el('div', { class: 'who-tractor vehicle' });
      const houses = el('div', { class: 'who-houses' });
      sc.append(top, houses);

      let lastTarget = null, sameCount = 0;
      while (true) {
        await T.app.checkpoint(ctx, params);
        const lv = available();
        let level;
        const forced = T.settings.whoisLevel;
        if (forced !== 'auto' && lv[forced]) level = +forced;
        else {
          const ids = [1, 2, 3, 4, 5].filter(l => lv[l]).map(l => 'whois_' + l);
          level = +T.aba.pickLevel(ids).split('_')[1];
        }
        const skill = 'whois_' + level;
        const s = T.aba.skill(skill);

        // ---- цель и отвлекающие ----
        let pool = ppl;
        if (level === 3) pool = ppl.filter(p => T.photoList(p).length >= 2);
        if (level === 4) pool = ppl.filter(p => T.voiceUrl(p, 'hello'));
        let target = T.pick(pool);
        if (target === lastTarget && sameCount >= 1 && pool.length > 1) target = T.pick(pool.filter(p => p !== target));
        sameCount = target === lastTarget ? sameCount + 1 : 0; lastTarget = target;

        if (level === 5) { await verbalTrial(ctx, sc, top, houses, target); continue; }

        const k = Math.max(2, Math.min(s.nChoices, T.settings.choicesMax || 4, (level === 4 ? pool : ppl).length));
        const distractors = T.shuffle((level === 4 ? pool : ppl).filter(p => p !== target)).slice(0, k - 1);
        const choices = T.shuffle([target, ...distractors]);

        // ---- отрисовка ----
        top.innerHTML = ''; houses.innerHTML = '';
        tractor.style.transform = ''; tractor.innerHTML = T.art.myTractor();
        const parcel = el('div', { class: 'parcel' });
        const photoIdx = p => {
          if (level !== 3) return T.photoList(p).length ? T.photoList(p)[0].i : 0;
          const l = T.photoList(p); if (l.length < 2) return l.length ? l[0].i : 0;
          return T.pick(l.slice(1)).i;                        // другое фото (обобщение)
        };
        if (level === 1) parcel.appendChild(T.photoEl(target, photoIdx(target)));
        else parcel.innerHTML = '<div class="parcel-box"></div>';
        tractor.appendChild(parcel);
        top.appendChild(tractor);

        let instruct;
        const speakBtn = el('button', { class: 'speaker', 'aria-label': 'Повторить', html: T.art.speaker() });
        if (level === 1) instruct = () => T.say('Кому посылка? Найди такую же!');
        else if (level === 4) instruct = async () => { await T.playUrl(T.voiceUrl(target, 'hello')); await T.say('Кто это говорит?'); };
        else instruct = () => T.say('Где ' + target.name.toLowerCase() + '?');
        if (level !== 1) { top.appendChild(el('div', { class: 'cue' }, speakBtn)); speakBtn.onclick = () => instruct(); }

        const houseEls = choices.map((p, i) => {
          const h = el('div', { class: 'house pop-in', style: { animationDelay: i * 0.08 + 's' } },
            el('div', { class: 'roof', style: { background: ROOFS[i % ROOFS.length] } }),
            el('div', { class: 'walls' }, T.photoEl(p, photoIdx(p))));
          h._person = p;
          houses.appendChild(h);
          return h;
        });
        const correctEl = houseEls[choices.indexOf(target)];
        await ctx.sleep(500);

        await T.aba.trial({
          ctx, skill,
          instruct: () => instruct(),
          prompts: () => ({ pulse: [correctEl], arrow: correctEl, hand: correctEl }),
          bind: respond => {
            const hs = houseEls.map(h => { const f = () => respond(h === correctEl, h); h.addEventListener('pointerdown', f); return () => h.removeEventListener('pointerdown', f); });
            return () => hs.forEach(u => u());
          },
          onCorrect: async (h, auto) => deliver(ctx, tractor, parcel, correctEl, target, auto),
          reset: () => { parcel.style.opacity = '1'; },
          onWrong: async () => {
            tractor.innerHTML = T.art.myTractor({ mood: 'think' }); tractor.appendChild(parcel);
            T.replay(tractor, 'thinking', 1200); T.sfx.think();
            await T.sleep(1200);
            tractor.innerHTML = T.art.myTractor(); tractor.appendChild(parcel);
          },
          tokenFrom: () => correctEl
        });
      }
    }
  };

  /** Трактор едет к домику, отдаёт посылку, человек «улыбается» и говорит спасибо */
  async function deliver(ctx, tractor, parcel, house, person, auto) {
    const tr = tractor.getBoundingClientRect(), hr = house.getBoundingClientRect();
    const dx = (hr.left + hr.width / 2) - (tr.left + tr.width / 2);
    const dy = (hr.top) - (tr.bottom) + 30;
    tractor.classList.add('driving'); T.sfx.engine(1.6);
    tractor.style.transform = `translate(${dx}px, ${dy}px) scale(.75)`;
    await ctx.sleep(T.lessMotion() ? 400 : 1600);
    tractor.classList.remove('driving');
    parcel.style.opacity = '0';
    house.classList.add('smile'); T.sparkle(house, 14);
    const child = T.childName();
    await T.speak(T.voiceUrl(person, 'thanks'), auto ? 'Это ' + person.name.toLowerCase() + '!' : (child ? child + '! ' : '') + 'Спасибо!');
    house.classList.remove('smile');
    tractor.style.transform = '';
    await ctx.sleep(T.lessMotion() ? 200 : 900);
  }

  /** Уровень 5 — ребёнок называет вслух, взрослый отмечает ответ */
  async function verbalTrial(ctx, sc, top, houses, target) {
    top.innerHTML = ''; houses.innerHTML = '';
    const ph = T.photoEl(target, T.photoList(target).length ? T.pick(T.photoList(target)).i : 0);
    ph.style.width = 'min(42vh, 380px)'; ph.style.height = 'min(42vh, 380px)';
    top.style.top = '16%'; top.style.height = '50%';
    top.appendChild(ph);
    await ctx.w(T.say('Кто это?'));
    const panel = el('div', { class: 'verbal-panel' }, el('span', {}, 'Взрослый:'));
    sc.appendChild(panel);
    const res = await ctx.w(new Promise(resolve => {
      [['Назвал(а) сам(а)', { errors: 0, level: 0 }], ['С подсказкой', { errors: 0, level: 2 }], ['Не назвал(а)', { errors: 1, level: 3 }]].forEach(([t, r]) => {
        const b = el('button', {}, t); b.onclick = () => resolve(r); panel.appendChild(b);
      });
    }));
    panel.remove();
    top.style.top = ''; top.style.height = '';
    T.aba.record('whois_5', res);
    if (res.errors === 0) { T.replay(ph, 'wobble', 2000); await ctx.w(T.aba.reinforce('whois_5', res, ph)); }
    await ctx.w(T.speak(T.voiceUrl(target, 'hello'), 'Это ' + target.name.toLowerCase() + '!'));
    await ctx.sleep(1200);
  }
})(window.T);
