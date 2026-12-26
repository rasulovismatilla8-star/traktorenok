/* Режим «Пазл»: собрать картинку (трактор, машины, животные, фото семьи).
   Части: 2 → 3 → 4 → 6 (усложняется сама). Безошибочно: деталь встаёт только на своё место. */
(function (T) {
  'use strict';
  const el = T.el;
  const GRIDS = { 2: [2, 1], 3: [3, 1], 4: [2, 2], 6: [3, 2] };
  const STEPS = [2, 3, 4, 6];

  // фон у каждой группы свой: по нему детали легче сложить
  const BG = { animal: 'linear-gradient(#bfe8ff 0 58%, #9fe07c 58%)', car: 'linear-gradient(#ffe6b8 0 62%, #9aa6b4 62%)', other: 'linear-gradient(#ffd9ec, #fff4c9)' };
  const EXTRA = T.PUZZLE_EXTRA = [['princess', 'принцесса', 'princess'], ['house2', 'домик'], ['rocket', 'ракета'], ['snowman', 'снеговик'], ['dragon', 'дракончик'], ['cake', 'торт'], ['engine3', 'паровозик'], ['boat', 'кораблик']];
  function pictures() {
    const out = T.ZOO.map(a => ({ m: a.id, say: 'Это ' + a.name.toLowerCase() + '!', bg: BG.animal, animal: a.sound ? a : null }));
    T.VEH.forEach(v => out.push({ m: v.id, say: 'Это ' + v.name + '!', bg: BG.car, car: v }));
    EXTRA.forEach(([m, n, d]) => out.push({ m, d, say: 'Это ' + n + '!', bg: BG.other }));
    T.activePeople().forEach(p => { const u = T.mainPhoto(p); if (u) out.push({ url: u, say: 'Это ' + p.name.toLowerCase() + '!', person: p }); });
    return out;
  }

  T.puzzlePics = () => pictures().filter(p => p.m);
  T.sections.puzzle = {
    tokens: true, scene: 'playroom',
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen' });
      root.appendChild(sc);
      let last = null;
      while (true) {
        await T.app.checkpoint(ctx, params);
        const s = T.aba.skill('puzzle');
        s.pieces = s.pieces || 2;
        const all = pictures();
        let pic = T.pick(all); if (pic === last && all.length > 1) pic = T.pick(all.filter(x => x !== last)); last = pic;
        if (pic.m) pic.url = await ctx.w(T.g3d.snap(pic.m, { px: 512, decorate: pic.d }));
        const hinted = await one(sc, ctx, pic, s.pieces);
        // прогресс: 3 собранных → больше частей
        s.doneAt = (s.doneAt || 0) + 1;
        if (s.doneAt >= 3 && STEPS.indexOf(s.pieces) < STEPS.length - 1) { s.pieces = STEPS[STEPS.indexOf(s.pieces) + 1]; s.doneAt = 0; }
        T.aba.record('puzzle', { errors: 0, level: hinted ? 3 : 0 });
        await ctx.sleep(1800);
      }
    }
  };

  async function one(sc, ctx, pic, n) {
    sc.innerHTML = '';
    const [cols, rows] = GRIDS[n];
    const W = innerWidth, H = innerHeight;
    const B = Math.round(Math.min(H * 0.6, W * 0.4));
    const bx = Math.round(W * 0.27 - B / 2 + 40), by = Math.round(H * 0.56 - B / 2);
    const pw = B / cols, ph = B / rows;
    const inner = () => `<div class="pz-pic" style="background:${pic.bg || '#fff'}"><img src="${pic.url}" class="${pic.m ? 'm' : 'ph'}" draggable="false"></div>`;

    const board = el('div', { class: 'pz-board', style: { left: bx + 'px', top: by + 'px', width: B + 'px', height: B + 'px' } });
    board.appendChild(el('div', { class: 'pz-ghost', html: inner() }));
    sc.appendChild(board);
    T.ui.question(sc, 'Собери картинку!', () => T.say('Собери картинку!'));

    // области справа для разбросанных деталей
    const areaX = W * 0.535, areaW = W * 0.445, areaY = H * 0.28, areaH = H * 0.64;
    const order = T.shuffle([...Array(n).keys()]);
    const pieces = [];
    for (let i = 0; i < n; i++) {
      const c = i % cols, r = Math.floor(i / cols);
      const slot = el('div', { style: { position: 'absolute', left: (bx + c * pw) + 'px', top: (by + r * ph) + 'px', width: pw + 'px', height: ph + 'px', pointerEvents: 'none' } });
      sc.appendChild(slot);
      const p = el('div', { class: 'pz-piece pop-in', style: { width: pw + 'px', height: ph + 'px', animationDelay: i * 0.07 + 's' } },
        el('div', { class: 'inner', style: { width: B + 'px', height: B + 'px', left: -c * pw + 'px', top: -r * ph + 'px' }, html: inner() }));
      const k = order[i];
      const perRow = Math.ceil(Math.sqrt(n));
      const hx = areaX + (k % perRow) * (areaW / perRow) + T.rand(0, Math.max(0, areaW / perRow - pw));
      const hy = areaY + Math.floor(k / perRow) * (areaH / Math.ceil(n / perRow)) + T.rand(0, Math.max(0, areaH / Math.ceil(n / perRow) - ph));
      p._home = [Math.min(hx, W - pw - 20), Math.min(hy, H - ph - 20)];
      p._slot = slot; p._target = [bx + c * pw, by + r * ph];
      p.style.left = p._home[0] + 'px'; p.style.top = p._home[1] + 'px';
      p.style.setProperty('--r', T.rand(-9, 9).toFixed(1) + 'deg');
      sc.appendChild(p); pieces.push(p);
    }
    T.say('Собери картинку!');

    // перетаскивание
    let placed = 0, idle = null, prompter = null, hinted = false;
    const resetIdle = () => {
      clearTimeout(idle); if (prompter) { prompter.stop(); prompter = null; }
      idle = setTimeout(() => {
        const p = pieces.find(x => !x._placed); if (!p) return;
        hinted = true; prompter = new T.Prompter({ pulse: [p], hand: p, handTo: p._slot }); prompter.pulse(); prompter.hand();
      }, 8000);
    };
    ctx.onKill(() => { clearTimeout(idle); if (prompter) prompter.stop(); });
    resetIdle();
    await ctx.w(new Promise(done => {
      pieces.forEach(p => {
        let d = null;
        p.addEventListener('pointerdown', e => {
          if (p._placed) return;
          e.preventDefault(); try { p.setPointerCapture(e.pointerId); } catch (er) {}
          d = { ox: e.clientX - parseFloat(p.style.left), oy: e.clientY - parseFloat(p.style.top) };
          p.classList.add('drag'); T.sfx.click(); resetIdle();
        });
        p.addEventListener('pointermove', e => { if (!d) return; p.style.left = (e.clientX - d.ox) + 'px'; p.style.top = (e.clientY - d.oy) + 'px'; });
        const up = () => {
          if (!d) return; d = null;
          const dx = parseFloat(p.style.left) - p._target[0], dy = parseFloat(p.style.top) - p._target[1];
          p.classList.remove('drag');
          if (Math.hypot(dx, dy) < Math.max(pw, ph) * 0.45) {
            p._placed = true; p.classList.add('placed');
            p.style.left = p._target[0] + 'px'; p.style.top = p._target[1] + 'px';
            T.sfx.snap(); T.sparkle(p, 6); placed++;
            if (placed === n) { clearTimeout(idle); if (prompter) prompter.stop(); done(); }
          } else { p.style.left = p._home[0] + 'px'; p.style.top = p._home[1] + 'px'; }
          resetIdle();
        };
        p.addEventListener('pointerup', up); p.addEventListener('pointercancel', up);
      });
    }));

    // готово!
    await ctx.sleep(350);
    pieces.forEach(p => p.remove());
    const full = el('div', { class: 'pz-full', style: { left: bx + 'px', top: by + 'px', width: B + 'px', height: B + 'px' }, html: inner() });
    sc.appendChild(full);
    T.sfx.tada(); T.confetti(30); T.sparkle(full, 16);
    if (pic.animal) await ctx.w(T.animalVoice(pic.animal)); else if (pic.car) T.vehSound(pic.car);
    await ctx.w(T.say(pic.say));
    full.classList.add('pz-done');
    await ctx.w(T.tokens.add(full));
    return hinted;
  }
})(window.T);
