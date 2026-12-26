/* «Формы»: сортер. Сверху образец-«дырка», снизу фигуры — найди такую же.
   Уровень 1 — фигуры одного цвета, потом — разных (обобщение). Навык: shape_match. */
(function (T) {
  'use strict';
  const el = T.el;
  const SH = [
    { id: 'circle', name: 'круг', gen: 'круг', d: '<circle cx="50" cy="50" r="40"/>' },
    { id: 'square', name: 'квадрат', gen: 'квадрат', d: '<rect x="12" y="12" width="76" height="76" rx="10"/>' },
    { id: 'triangle', name: 'треугольник', gen: 'треугольник', d: '<path d="M50 8 L92 86 Q93 90 88 90 L12 90 Q7 90 8 86Z" stroke-linejoin="round"/>' },
    { id: 'star', name: 'звезда', gen: 'звёздочку', d: '<path d="M50 6 L62 37 L95 38 L69 58 L79 91 L50 72 L21 91 L31 58 L5 38 L38 37Z" stroke-linejoin="round"/>' },
    { id: 'heart', name: 'сердечко', gen: 'сердечко', d: '<path d="M50 88 C20 66 6 50 6 32 C6 16 18 8 30 8 C40 8 46 14 50 22 C54 14 60 8 70 8 C82 8 94 16 94 32 C94 50 80 66 50 88Z"/>' }
  ];
  const COLS = ['#ff5a5a', '#3fa2ff', '#ffc53d', '#5fd38a', '#b07bff', '#ff8ac6'];
  let gid = 0;
  function shapeSvg(s, col, hole) {
    const id = 'sg' + (gid++);
    if (hole) return `<svg viewBox="0 0 100 100"><g fill="rgba(60,40,90,.28)" stroke="rgba(255,255,255,.85)" stroke-width="4" stroke-dasharray="8 6">${s.d}</g></svg>`;
    return `<svg viewBox="0 0 100 100"><defs><radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".35" stop-color="${col}"/><stop offset="1" stop-color="${col}" stop-opacity=".95"/></radialGradient></defs>
      <g transform="translate(0 4)" fill="rgba(0,0,0,.18)">${s.d}</g><g fill="url(#${id})" stroke="rgba(0,0,0,.12)" stroke-width="2">${s.d}</g></svg>`;
  }
  T.shapeSvg = shapeSvg;

  T.sections.shapes = {
    tokens: true, scene: 'playroom', host: true,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen shapes-game' });
      root.appendChild(sc);
      let last = null;
      while (true) {
        await T.app.checkpoint(ctx, params);
        const s = T.aba.skill('shape_match');
        const adv = s.mastered || s.nChoices >= 3;
        const pool = SH.slice(0, adv ? 5 : 3);
        let t = T.pick(pool); if (t === last) t = T.pick(pool.filter(x => x !== last)); last = t;
        const k = Math.max(2, Math.min(s.nChoices, T.settings.choicesMax || 4));
        const opts = T.shuffle([t, ...T.shuffle(pool.filter(x => x !== t)).slice(0, k - 1)]);
        const one = T.pick(COLS);
        sc.innerHTML = '';
        const say = 'Найди ' + t.gen + '!';
        const instruct = () => T.say(say);
        T.ui.question(sc, say, instruct);
        const board = el('div', { class: 'sorter' }, el('div', { class: 'sorter-hole', html: shapeSvg(t, '', true) }));
        sc.appendChild(board);
        const hole = board.firstChild;
        const row = el('div', { class: 'choices' });
        const cards = opts.map((o, i) => {
          const c = el('button', { class: 'card-choice shape-card pop-in', style: { animationDelay: i * 0.08 + 's' }, html: shapeSvg(o, adv ? T.pick(COLS) : one) });
          c._s = o; row.appendChild(c); return c;
        });
        sc.appendChild(row);
        const correct = cards[opts.indexOf(t)];
        await ctx.sleep(400);
        await T.aba.trial({
          ctx, skill: 'shape_match', instruct,
          prompts: () => ({ pulse: [correct], hand: correct, handTo: hole }),
          bind: respond => {
            const hs = cards.map(c => { const f = () => respond(c === correct, c); c.addEventListener('pointerdown', f); return () => c.removeEventListener('pointerdown', f); });
            return () => hs.forEach(u => u());
          },
          onCorrect: async () => {
            cards.forEach(c => { if (c !== correct) c.classList.add('dim'); });
            const a = correct.getBoundingClientRect(), b = hole.getBoundingClientRect();
            correct.style.transition = 'transform .55s cubic-bezier(.4,-0.2,.4,1.3)';
            correct.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(${b.width / a.width})`;
            await ctx.sleep(560);
            T.sfx.snap(); T.sparkle(hole, 16); T.host.cheer();
            hole.classList.add('filled');
            await T.say(T.praise() + ' Это ' + t.name + '!');
          },
          onWrong: async c => { if (c) { T.ui.nope(c); await T.say('Это ' + c._s.name + '.'); } },
          reset: () => { correct.style.transition = 'none'; correct.style.transform = ''; hole.classList.remove('filled'); cards.forEach(c => c.classList.remove('dim')); },
          tokenFrom: () => hole
        });
      }
    }
  };
})(window.T);
