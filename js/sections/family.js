/* Режим «Моя семья»: «Кто это?» → пауза для ответа → «Это папа!» → дальше… → семейное древо.
   Для говорящих детей взрослый может отметить «Назвал(а)». */
(function (T) {
  'use strict';
  const el = T.el;

  const GEN = { 'бабушка': 0, 'дедушка': 0, 'мама': 1, 'папа': 1, 'тётя': 1, 'дядя': 1, 'няня': 1, 'другое': 1, 'брат': 2, 'сестра': 2 };
  const ORDER = { 'мама': 0, 'папа': 1, 'бабушка': 2, 'дедушка': 3, 'брат': 4, 'сестра': 5 };
  const familyList = () => T.activePeople().slice().sort((a, b) => (ORDER[a.role] ?? 9) - (ORDER[b.role] ?? 9));

  T.sections.family = {
    tokens: true, scene: 'home',
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen' });
      root.appendChild(sc);
      const ppl = familyList();
      if (!ppl.length) { sc.appendChild(el('div', { class: 'center' }, el('div', { class: 'subtitle pill' }, 'Взрослым: добавьте родственников (шестерёнка справа вверху).'))); return; }
      if (params.tree) return tree(sc, ctx, params);

      const stageEl = el('div', { class: 'fam-stage' });
      const dots = el('div', { class: 'fam-dots' });
      const tr = el('div', { class: 'fam-tractor vehicle idle', html: T.art.myTractor() });
      sc.append(stageEl, dots, tr);
      if (!ppl.some(p => T.photoList(p).length)) sc.appendChild(el('div', { class: 'adult-hint' }, 'Взрослым: добавьте настоящие фото и голоса — шестерёнка справа вверху, держать 3 секунды'));
      ppl.forEach(() => dots.appendChild(el('i')));
      const verbal = T.settings.speech !== 'none';

      for (let i = 0; i < ppl.length; i++) {
        const p = ppl[i];
        T.$$('i', dots).forEach((d, k) => { d.className = k < i ? 'on' : k === i ? 'cur' : ''; });
        const url = T.photoList(p).length ? T.pick(T.photoList(p)).url : null;
        const pic = url ? el('div', { class: 'pic' }, el('img', { src: url })) : T.g3d.ok ? el('div', { class: 'pic' }, T.faceEl(p)) : el('div', { class: 'pic placeholder' }, p.name);
        const nm = el('div', { class: 'nm' }, el('span', { class: 'q' }, '?'));
        const card = el('div', { class: 'polaroid', style: { '--rot': (i % 2 ? 2 : -2) + 'deg' } }, el('div', { class: 'tape' }), pic, nm);
        stageEl.innerHTML = ''; stageEl.appendChild(card);
        T.sfx.whoosh();
        await ctx.sleep(700);

        // «Кто это?» — даём время ответить (или нажать на фото)
        await ctx.w(T.say('Кто это?'));
        let said = null;
        const panel = verbal ? el('div', { class: 'verbal-panel' }, el('span', {}, 'Взрослый:')) : null;
        await ctx.w(new Promise(res => {
          const t = setTimeout(res, verbal ? 6000 : 3500);
          card.addEventListener('pointerdown', () => { clearTimeout(t); res(); }, { once: true });
          if (panel) {
            [['Назвал(а)', { errors: 0, level: 0 }], ['Повторил(а)', { errors: 0, level: 2 }]].forEach(([txt, r]) => {
              const b = el('button', {}, txt); b.onclick = e => { e.stopPropagation(); said = r; clearTimeout(t); res(); }; panel.appendChild(b);
            });
            sc.appendChild(panel);
          }
          ctx.onKill(() => clearTimeout(t));
        }));
        if (panel) panel.remove();

        // Ответ: «Это папа!» + голос самого человека
        nm.innerHTML = ''; nm.appendChild(el('span', {}, p.name));
        T.sfx.pop(); T.sparkle(card, 12);
        tr.classList.add('bounce'); setTimeout(() => tr.classList.remove('bounce'), 900);
        await ctx.w(T.say('Это ' + p.name.toLowerCase() + '!'));
        const hello = T.voiceUrl(p, 'hello');
        if (hello) await ctx.w(T.playUrl(hello));
        if (said) { T.aba.record('family_say', said); if (said.level === 0) { await ctx.w(T.aba.reinforce('family_say', said, card)); } }
        await ctx.sleep(900);
        card.classList.add('out');
        await ctx.sleep(500);
      }
      T.$$('i', dots).forEach(d => { d.className = 'on'; });
      T.sfx.yay();
      await ctx.w(T.tokens.add(stageEl));
      if (T.tokens.full()) { T.app.go('reward'); return; }
      tree(sc, ctx, params);
    }
  };

  /** Семейное древо: бабушки и дедушки сверху, родители посередине, дети внизу */
  async function tree(sc, ctx, params) {
    sc.innerHTML = '';
    const wrap = el('div', { class: 'tree-wrap' });
    wrap.innerHTML = `<svg viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid meet"><defs>
      <radialGradient id="crown" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#a6e57f"/><stop offset=".7" stop-color="#5cbc47"/><stop offset="1" stop-color="#3f9a36"/></radialGradient>
      <linearGradient id="trunk" x1="0" x2="1"><stop offset="0" stop-color="#a8713f"/><stop offset="1" stop-color="#7d4f2a"/></linearGradient></defs>
      <path d="M450 800 Q460 620 430 520 Q470 560 500 470 Q530 560 570 520 Q540 620 550 800Z" fill="url(#trunk)"/>
      <path d="M470 600 Q380 560 330 470 M530 600 Q620 560 670 470" stroke="#8a5a32" stroke-width="22" fill="none" stroke-linecap="round"/>
      <circle cx="500" cy="300" r="270" fill="url(#crown)"/><circle cx="280" cy="380" r="170" fill="url(#crown)"/><circle cx="720" cy="380" r="170" fill="url(#crown)"/>
      <circle cx="350" cy="170" r="150" fill="url(#crown)"/><circle cx="650" cy="170" r="150" fill="url(#crown)"/>
      <circle cx="400" cy="140" r="40" fill="#fff" opacity=".15"/>
      <ellipse cx="500" cy="790" rx="260" ry="18" fill="#000" opacity=".12"/></svg>`;
    sc.appendChild(wrap);
    const rows = [[], [], []];
    familyList().forEach(p => rows[GEN[p.role] ?? 1].push({ p }));
    rows[2].push({ me: true });
    const ys = [18, 43, 70];
    let k = 0;
    rows.forEach((row, r) => row.forEach((it, i) => {
      const x = row.length === 1 ? 50 : 22 + (56 * i) / (row.length - 1);
      const name = it.me ? (T.childName() || 'Я') : it.p.name;
      const photo = it.me ? el('div', { class: 'photo round' }, T.childPhotoUrl() ? el('img', { src: T.childPhotoUrl() }) : el('div', { html: T.art.child() })) : T.photoEl(it.p, 0, 'round');
      const leaf = el('button', { class: 'leaf' + (it.me ? ' me' : ''), style: { left: x + '%', top: ys[r] + '%', animationDelay: (k++ * 0.12) + 's' } }, photo, el('div', { class: 'lbl' }, name));
      leaf.onclick = async () => {
        T.replay(leaf.firstChild, 'wobble', 1000); T.sfx.pop();
        if (it.me) await T.say((T.childName() ? T.childName() + '! ' : '') + 'Это ты!');
        else { await T.say('Это ' + it.p.name.toLowerCase() + '!'); const h = T.voiceUrl(it.p, 'hello'); if (h) T.playUrl(h); }
      };
      wrap.appendChild(leaf);
    }));
    sc.appendChild(el('div', { class: 'title', style: { position: 'absolute', left: 0, right: 0, bottom: '3%' } }, el('span', { class: 'pill' }, 'Это твоя семья!')));
    T.confetti(30);
    await ctx.w(T.say('Это твоя семья! Нажми на фото.'));
    T.app.setNext(() => { if (params.lesson) T.app.nextLesson(); else T.app.go('menu'); });
  }
})(window.T);
