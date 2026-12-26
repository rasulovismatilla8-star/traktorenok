/* «Рисую»: чистый лист, фломастеры, штампы — и рисунок ОЖИВАЕТ на сцене.
   «Раскраска»: одно касание — одна закрашенная часть (подходит и самым маленьким).
   Здесь нет заданий и ошибок: ребёнок ведёт, игра радуется. */
(function (T) {
  'use strict';
  const el = T.el;

  const COLORS = ['#ff4d4d', '#ff9a2e', '#ffd62e', '#4cc35a', '#4fc3ff', '#3d6bff', '#9b5cff', '#ff7ac0', '#a0643a', '#333b47', '#ffffff', 'rainbow'];
  const NAMES = { '#ff4d4d': 'Красный', '#ff9a2e': 'Оранжевый', '#ffd62e': 'Жёлтый', '#4cc35a': 'Зелёный', '#4fc3ff': 'Голубой', '#3d6bff': 'Синий', '#9b5cff': 'Фиолетовый', '#ff7ac0': 'Розовый', '#a0643a': 'Коричневый', '#333b47': 'Чёрный', '#ffffff': 'Белый', rainbow: 'Радуга' };
  const svgUrl = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" '));

  // ---------------- Штампы: превращают любую каляку в героя ----------------
  const STAMPS = [
    ['eyes', 'Глазки', '<svg viewBox="0 0 100 100"><circle cx="27" cy="50" r="23" fill="#fff" stroke="#333b47" stroke-width="4"/><circle cx="73" cy="50" r="23" fill="#fff" stroke="#333b47" stroke-width="4"/><circle cx="33" cy="54" r="11" fill="#333b47"/><circle cx="67" cy="54" r="11" fill="#333b47"/><circle cx="37" cy="50" r="4" fill="#fff"/><circle cx="71" cy="50" r="4" fill="#fff"/></svg>', 1.25],
    ['smile', 'Улыбка', '<svg viewBox="0 0 100 100"><path d="M10 30 Q50 40 90 30 Q84 80 50 80 Q16 80 10 30Z" fill="#8a2b3b" stroke="#333b47" stroke-width="4" stroke-linejoin="round"/><path d="M28 66 Q50 48 72 66 Q62 78 50 78 Q38 78 28 66Z" fill="#ff7f8f"/><path d="M18 33 Q50 41 82 33 L79 45 Q50 51 21 45Z" fill="#fff"/></svg>', 1],
    ['wheel', 'Колесо', '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#333b47"/><circle cx="50" cy="50" r="26" fill="#ffd23f"/><g fill="#e0a414"><circle cx="50" cy="33" r="5"/><circle cx="66" cy="45" r="5"/><circle cx="60" cy="64" r="5"/><circle cx="40" cy="64" r="5"/><circle cx="34" cy="45" r="5"/></g><circle cx="50" cy="50" r="7" fill="#fff"/></svg>', 1],
    ['crown', 'Корона', '<svg viewBox="0 0 100 100"><path d="M10 80 L6 28 L30 50 L50 14 L70 50 L94 28 L90 80Z" fill="#ffd23f" stroke="#e0a414" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="62" r="7" fill="#ff5a7a"/><circle cx="28" cy="66" r="5" fill="#4fc3ff"/><circle cx="72" cy="66" r="5" fill="#4fc3ff"/></svg>', 1.1],
    ['star', 'Звёздочка', '<svg viewBox="0 0 100 100"><path d="M50 5 L63 36 L96 38 L70 59 L79 92 L50 73 L21 92 L30 59 L4 38 L37 36Z" fill="#ffd62e" stroke="#ffb21e" stroke-width="4" stroke-linejoin="round"/></svg>', .8],
    ['heart', 'Сердечко', '<svg viewBox="0 0 100 100"><path d="M50 90 C18 66 6 48 6 32 C6 16 18 8 30 8 C40 8 46 14 50 22 C54 14 60 8 70 8 C82 8 94 16 94 32 C94 48 82 66 50 90Z" fill="#ff5a7a" stroke="#e03a5c" stroke-width="4"/></svg>', .8],
    ['flower', 'Цветок', '<svg viewBox="0 0 100 100"><g fill="#ff7ac0" stroke="#e0559f" stroke-width="3"><circle cx="50" cy="22" r="18"/><circle cx="77" cy="42" r="18"/><circle cx="67" cy="74" r="18"/><circle cx="33" cy="74" r="18"/><circle cx="23" cy="42" r="18"/></g><circle cx="50" cy="51" r="15" fill="#ffd62e"/></svg>', .9],
    ['bow', 'Бантик', '<svg viewBox="0 0 100 100"><path d="M48 50 Q8 10 6 34 V68 Q8 90 48 52Z M52 50 Q92 10 94 34 V68 Q92 90 52 52Z" fill="#ff5a8a" stroke="#d93a6c" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="51" r="11" fill="#ff8ab5" stroke="#d93a6c" stroke-width="4"/></svg>', 1]
  ];
  const IC = {
    undo: '<svg viewBox="0 0 60 60"><path d="M22 12 L8 25 L22 38" fill="none" stroke="#3a4a5c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 25 H36 Q52 25 52 38 Q52 50 36 50 H24" fill="none" stroke="#3a4a5c" stroke-width="7" stroke-linecap="round"/></svg>',
    eraser: '<svg viewBox="0 0 60 60"><path d="M8 38 L32 12 Q35 9 38 12 L52 25 Q55 28 52 31 L30 52 H20 L8 42 Q6 40 8 38Z" fill="#ff8ab5"/><path d="M8 38 L20 26 L42 42 L30 52 H20 L8 42 Q6 40 8 38Z" fill="#fff" stroke="#e6e9ee" stroke-width="2"/></svg>',
    fill: '<svg viewBox="0 0 60 60"><path d="M12 30 L32 10 L50 28 L30 48 Q27 51 24 48 L12 36 Q9 33 12 30Z" fill="#8fd0ff" stroke="#3f7fb8" stroke-width="3"/><path d="M14 32 L48 30 L30 48 Q27 51 24 48 L12 36Z" fill="#ff7a59"/><path d="M52 34 Q60 46 52 50 Q44 46 52 34Z" fill="#ff7a59"/><path d="M24 18 L18 8" stroke="#3f7fb8" stroke-width="4" stroke-linecap="round"/></svg>',
    clear: '<svg viewBox="0 0 60 60"><path d="M14 6 h22 l12 12 v36 h-34z" fill="#fff" stroke="#b9c4d0" stroke-width="3" stroke-linejoin="round"/><path d="M36 6 v12 h12" fill="#e6ebf1" stroke="#b9c4d0" stroke-width="3" stroke-linejoin="round"/></svg>'
  };

  /** Наклейка: обрезать пустое, добавить белую кайму */
  function sticker(cv) {
    const w = cv.width, h = cv.height, g = cv.getContext('2d', { willReadFrequently: true }), d = g.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 - x0 < 12 || y1 - y0 < 12) return null;
    const S = 512, k = Math.min(1.6, (S - 40) / Math.max(x1 - x0, y1 - y0)), W = Math.round((x1 - x0) * k), H = Math.round((y1 - y0) * k), b = 12;
    const one = document.createElement('canvas'); one.width = W + b * 2; one.height = H + b * 2; one.getContext('2d').drawImage(cv, x0, y0, x1 - x0, y1 - y0, b, b, W, H);
    const sil = document.createElement('canvas'); sil.width = one.width; sil.height = one.height; const s = sil.getContext('2d'); s.drawImage(one, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#fff'; s.fillRect(0, 0, sil.width, sil.height);
    const out = document.createElement('canvas'); out.width = one.width; out.height = one.height; const o = out.getContext('2d');
    for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; o.drawImage(sil, Math.cos(a) * (b - 2), Math.sin(a) * (b - 2)); }
    o.drawImage(one, 0, 0);
    return new Promise(r => out.toBlob(r, 'image/png'));
  }
  T.stickerOf = sticker;

  // =====================================================================
  //  ЛИСТ БУМАГИ → Promise<Blob|null>
  // =====================================================================
  T.drawPad = function (root, ctx, o) {
    o = o || {};
    return new Promise(resolve => {
      const pad = el('div', { class: 'pad' });
      const paper = el('div', { class: 'paper' }), cv = el('canvas'); paper.appendChild(cv);
      const pal = el('div', { class: 'pal' }), tools = el('div', { class: 'ptools' }), stampRow = el('div', { class: 'stamps' });
      const back = el('button', { class: 'pad-back', 'aria-label': 'Назад', html: T.art.prev() });
      const ok = el('button', { class: 'pad-ok', html: T.STUDIO_ICONS.magic + '<span>Оживить!</span>' });
      pad.append(el('div', { class: 'pad-title pill' }, o.title || 'Рисуй что хочешь!'), pal, paper, tools, stampRow, ok); if (o.back !== false) pad.appendChild(back);
      root.appendChild(pad);
      const r = paper.getBoundingClientRect(), k = Math.min(2, Math.max(1, Math.min(1500 / r.width, devicePixelRatio || 1)));
      cv.width = Math.round(r.width * k); cv.height = Math.round(r.height * k);
      const g = cv.getContext('2d', { willReadFrequently: false }); g.lineCap = g.lineJoin = 'round';
      let color = COLORS[0], size = 18, mode = 'brush', stamp = null, empty = true, hue = 0;
      const hist = [];
      const snap = () => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); return c; };
      const push = () => { hist.push(snap()); if (hist.length > 12) hist.shift(); undo.classList.remove('off'); };
      const restore = c => { g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height); if (c) g.drawImage(c, 0, 0); };
      const sel = (box, b) => { T.$$('.sel', box).forEach(x => x.classList.remove('sel')); if (b) b.classList.add('sel'); };
      const all = () => { sel(tools); sel(stampRow); };

      COLORS.forEach((c, i) => { const b = el('button', { class: 'pen' + (c === 'rainbow' ? ' rainbow' : '') + (i ? '' : ' sel'), style: { '--c': c }, 'aria-label': NAMES[c] }); b.onclick = () => { color = c; sel(pal, b); if (mode !== 'fill') { mode = 'brush'; all(); sel(tools, sizes[1 + (size > 20) - (size < 14)] || sizes[1]); } T.sfx.pop(); T.say(NAMES[c] + '!'); }; pal.appendChild(b); });
      const sizes = [10, 18, 34].map((s, i) => { const b = el('button', { class: 'sz' + (i === 1 ? ' sel' : ''), 'aria-label': 'Толщина' }, el('i', { style: { width: 12 + i * 11 + 'px', height: 12 + i * 11 + 'px' } })); b.onclick = () => { size = s; mode = 'brush'; all(); sel(tools, b); T.sfx.pop(); }; tools.appendChild(b); return b; });
      const tool = (id, name, fn) => { const b = el('button', { class: 'tl', html: IC[id], 'aria-label': name }); b.onclick = () => fn(b); tools.appendChild(b); return b; };
      tool('fill', 'Заливка', b => { mode = 'fill'; all(); sel(tools, b); T.sfx.pop(); T.say('Нажми, и всё закрасится!'); });
      tool('eraser', 'Ластик', b => { mode = 'erase'; all(); sel(tools, b); T.sfx.pop(); });
      const undo = tool('undo', 'Отменить', () => { if (!hist.length) return; restore(hist.pop()); undo.classList.toggle('off', !hist.length); T.sfx.whoosh(); }); undo.classList.add('off');
      tool('clear', 'Чистый лист', () => { if (empty) return; push(); restore(null); T.sfx.pageTurn(); paper.animate && !T.lessMotion() && paper.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-1.6deg) scale(.985)' }, { transform: 'rotate(.8deg)' }, { transform: 'rotate(0)' }], { duration: 420 }); });
      const imgs = {};
      STAMPS.forEach(([id, name, svg, k2]) => { const im = new Image(); im.src = svgUrl(svg); imgs[id] = im; const b = el('button', { class: 'stp', html: svg, 'aria-label': name }); b.onclick = () => { mode = 'stamp'; stamp = [id, k2]; all(); sel(stampRow, b); T.sfx.pop(); T.say(name + '!'); }; stampRow.appendChild(b); });

      // ---------- рисование: сглаженная линия, каждый палец отдельно ----------
      const P = new Map(); let pen = null;
      const pt = e => { const q = cv.getBoundingClientRect(); return { x: (e.clientX - q.left) / q.width * cv.width, y: (e.clientY - q.top) / q.height * cv.height, t: e.timeStamp }; };
      const col = () => color === 'rainbow' ? `hsl(${hue = (hue + 3.5) % 360} 92% 60%)` : color;
      function seg(s, p) {
        const m = { x: (s.last.x + p.x) / 2, y: (s.last.y + p.y) / 2 }, d = Math.hypot(p.x - s.last.x, p.y - s.last.y);
        g.globalCompositeOperation = mode === 'erase' ? 'destination-out' : 'source-over';
        // чуть тоньше на быстрой линии — как настоящая кисть
        const want = (mode === 'erase' ? size * 2 : size) * k * (mode === 'erase' ? 1 : Math.max(0.72, 1.06 - d / (260 * k))); s.w += (want - s.w) * 0.25;
        g.lineWidth = s.w; g.strokeStyle = mode === 'erase' ? '#000' : col(); g.beginPath(); g.moveTo(s.mid.x, s.mid.y); g.quadraticCurveTo(s.last.x, s.last.y, m.x, m.y); g.stroke();
        s.mid = m; s.last = p; if (pen) pen.set(Math.min(1, d / (26 * k)));
      }
      const putStamp = (p, base) => { restore(base); const im = imgs[stamp[0]], z = Math.min(cv.width, cv.height) * 0.24 * stamp[1]; g.drawImage(im, p.x - z / 2, p.y - z / 2 - 8 * k, z, z); };
      cv.addEventListener('pointerdown', e => {
        e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) {}
        const p = pt(e); if (!P.size) push(); empty = false;
        if (mode === 'fill') { flood(Math.round(p.x), Math.round(p.y), color); T.sfx.bubble(); T.fx.burst(e.clientX, e.clientY, 8, { color: color === 'rainbow' ? null : color }); return; }
        if (mode === 'stamp') { const base = hist[hist.length - 1]; P.set(e.pointerId, { stamp: true, base }); putStamp(p, base); T.sfx.pop(); return; }
        const s = { last: p, mid: p, w: (mode === 'erase' ? size * 2 : size) * k }; P.set(e.pointerId, s);
        g.globalCompositeOperation = mode === 'erase' ? 'destination-out' : 'source-over'; g.fillStyle = mode === 'erase' ? '#000' : col(); g.beginPath(); g.arc(p.x, p.y, s.w / 2, 0, 7); g.fill();
        if (!pen) pen = T.sfx.pencil();
      });
      cv.addEventListener('pointermove', e => { const s = P.get(e.pointerId); if (!s) return; if (s.stamp) { putStamp(pt(e), s.base); return; } const l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (l.length ? l : [e]).forEach(q => { const p = pt(q); if (Math.hypot(p.x - s.last.x, p.y - s.last.y) > 1.5) seg(s, p); }); });
      const up = e => { const s = P.get(e.pointerId); if (!s) return; P.delete(e.pointerId); if (s.stamp) { T.sfx.drop(); const q = cv.getBoundingClientRect(); T.fx.burst(Math.max(q.left, Math.min(q.right, e.clientX)), e.clientY, 6); } if (!P.size && pen) { pen.stop(); pen = null; } };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

      /** Заливка области (по строкам, быстро) */
      function flood(x, y, c) {
        const W = cv.width, H = cv.height, im = g.getImageData(0, 0, W, H), d = new Uint32Array(im.data.buffer), i0 = y * W + x, src = d[i0], sa = src >>> 24, sr = src & 255, sg = (src >> 8) & 255, sb = (src >> 16) & 255;
        const near = v => { const a = v >>> 24; if (sa < 40) return a < 150; return a > 40 && Math.abs((v & 255) - sr) + Math.abs(((v >> 8) & 255) - sg) + Math.abs(((v >> 16) & 255) - sb) < 90; };
        const tmp = document.createElement('canvas'); tmp.width = tmp.height = 1; const tg = tmp.getContext('2d'); tg.fillStyle = c === 'rainbow' ? '#000' : c; tg.fillRect(0, 0, 1, 1); const q = tg.getImageData(0, 0, 1, 1).data, col32 = (255 << 24) | (q[2] << 16) | (q[1] << 8) | q[0];
        const rows = c === 'rainbow' ? Array.from({ length: H }, (_, yy) => { tg.fillStyle = `hsl(${yy / H * 330} 92% 64%)`; tg.fillRect(0, 0, 1, 1); const z = tg.getImageData(0, 0, 1, 1).data; return (255 << 24) | (z[2] << 16) | (z[1] << 8) | z[0]; }) : null;
        const seen = new Uint8Array(W * H), st = [i0]; let n = 0;
        while (st.length) {
          let i = st.pop(); if (seen[i]) continue; const row = (i / W | 0) * W; let a = i, b = i;
          while (a > row && !seen[a - 1] && near(d[a - 1])) a--; while (b < row + W - 1 && !seen[b + 1] && near(d[b + 1])) b++;
          let u = false, w = false;
          for (let j = a; j <= b; j++) { seen[j] = 1; n++; if (j >= W) { const z = !seen[j - W] && near(d[j - W]); if (z && !u) st.push(j - W); u = z; } if (j < W * (H - 1)) { const z = !seen[j + W] && near(d[j + W]); if (z && !w) st.push(j + W); w = z; } }
        }
        // залили — и чуть-чуть под линию, чтобы не было белых ниточек
        for (let j = 0; j < seen.length; j++) if (seen[j]) d[j] = rows ? rows[j / W | 0] : col32;
        for (let yy = 1; yy < H - 1; yy++) for (let xx = 1; xx < W - 1; xx++) { const j = yy * W + xx; if (!seen[j] && (d[j] >>> 24) < 250 && (seen[j - 1] || seen[j + 1] || seen[j - W] || seen[j + W])) { const v = rows ? rows[yy] : col32, a = (d[j] >>> 24) / 255; const mx = s => Math.round(((d[j] >> s) & 255) * a + ((v >> s) & 255) * (1 - a)); d[j] = ((255 << 24) | (mx(16) << 16) | (mx(8) << 8) | mx(0)) >>> 0; } }
        g.globalCompositeOperation = 'source-over'; g.putImageData(im, 0, 0);
      }

      let over = false;
      const close = b => { if (over) return; over = true; if (pen) pen.stop(); pad.classList.add('bye'); setTimeout(() => pad.remove(), 260); resolve(b); };
      ctx.onKill(() => { if (pen) pen.stop(); over = true; pad.remove(); });
      back.onclick = () => { T.sfx.click(); close(null); };
      ok.onclick = async () => { const b = await sticker(cv); if (!b) { T.sfx.pop(); T.say('Сначала нарисуй что-нибудь!'); T.fx.nudge(paper); return; } T.sfx.chime(); close(b); };
      T.say(o.say || 'Рисуй что хочешь! А потом рисунок оживёт!');
      ctx.timeout(() => { if (empty && !over) { const pr = new T.Prompter({ hand: paper }); pr.hand(); setTimeout(() => pr.stop(), 2600); } }, 6000);
    });
  };

  // =====================================================================
  //  «РИСУЮ»: рисунки гуляют по полянке
  // =====================================================================
  T.sections.draw = {
    tokens: false, host: false, world: true,
    async enter(root, ctx, params) {
      T.scene.pause(true);
      let list = await ctx.w(T.stories.drawings());
      const sc = el('div', { class: 'screen drawshow' }); root.appendChild(sc);
      const st = await T.Stage.open(ctx, T.app._drawPlace || 'meadow', { shift: [0, 0.07] });
      const add = async d => { const a = await st.add({ k: 'star3', pic: { kind: 'art', url: T.blobUrl(d.blob), col: T.pick([0xff8ab5, 0x6cc3ff, 0xffc53d, 0x7ddf7a, 0xb08bff]) }, x: T.rand(-4.6, 4.6), z: T.rand(-0.6, 2.8), id: d.id }); return a; };
      const tray = el('div', { class: 'ds-tray' }), neu = el('button', { class: 'ds-new', html: T.STUDIO_ICONS.pencil + '<span>Рисовать!</span>' }), row = el('div', { class: 'ds-row' });
      const tale = el('button', { class: 'ds-tale', html: T.STUDIO_ICONS.where + '<span>В историю!</span>' });
      tray.append(neu, row, tale); sc.appendChild(tray);
      const thumbs = () => {
        row.innerHTML = '';
        list.forEach(d => { const b = el('button', { class: 'ds-th' + (st && st.get(d.id) ? ' on' : '') }, el('img', { src: T.blobUrl(d.blob), draggable: 'false' })); b.onclick = async () => { if (!st) return; const a = st.get(d.id); if (a) { T.sfx.drop(); st.remove(a); } else { T.sfx.pop(); if (st.actors.length >= 7) st.remove(st.actors[0]); const n = await add(d); st.act(n, 'spin'); } thumbs(); }; row.appendChild(b); });
        tale.style.display = list.length ? '' : 'none';
      };
      const paint = async first => {
        const b = await ctx.w(T.drawPad(sc, ctx, { back: !(first && !list.length) }));
        if (!b) return; const d = await T.stories.addDrawing(b); list = await T.stories.drawings();
        if (st) { if (st.actors.length >= 7) st.remove(st.actors[0]); const a = await add(d); a.x = a.tx = 0; a.z = a.tz = 1.6; st.act(a, 'spin'); st.act(a, 'dance'); st.focus(a, 900, 0.7).then(() => T.sleep(1600)).then(() => st.camTo({}, 1200)); }
        thumbs(); T.sfx.fanfare(); T.confetti(50); T.aba.skill('draw_make'); T.aba.record('draw_make', { errors: 0, level: 0 }); await ctx.w(T.say(T.pick(['Ух ты! Рисунок ожил!', 'Смотри, твой рисунок танцует!', 'Какой красивый рисунок! Он живой!'])));
      };
      neu.onclick = () => { T.sfx.open(); paint(false).catch(() => {}); };
      tale.onclick = async () => {
        const on = st.actors.map(a => a.id), use = (on.length ? list.filter(d => on.includes(d.id)) : list).slice(0, 4);
        const id = T.uid(), actors = use.map((d, i) => ({ id: T.uid(), art: d.id, name: '', x: (i - (use.length - 1) / 2) * 2.4, z: 1.2, mood: null }));
        const page = a => ({ place: st.placeId, fx: [], night: false, actors: a, rec: null, audio: null });
        await T.stories.save({ id, created: Date.now(), pages: [page(actors), page([]), page([])], cover: await st.shot(480) }); T.sfx.open(); T.app.go('studio', { edit: id, veil: { col: ['#dcd0ff', '#9b7bff', '#7050d8'] } });
      };
      if (!st) { thumbs(); paint(true).catch(() => {}); return; }
      st.control(ctx, { tap(a) { st.act(a, T.pick(['spin', 'jump', 'dance'])); T.sfx.boingSoft(); const s = st.screen(a, a.height); T.fx.rise(s.x, s.y, 'heart', 4); }, ground(x, z) { const free = st.actors.filter(a => !a.held); if (free.length) { const a = T.pick(free); st.go(a, x, z, { speed: 4 }); } } });
      // рисунки гуляют сами
      ctx.interval(() => { const a = T.pick(st.actors); if (!a || a.held || T.$('.pad', sc)) return; if (Math.random() < 0.35) st.act(a, T.pick(['spin', 'jump'])); else { a.speed = 2.4; a.tx = T.rand(-4.8, 4.8); a.tz = T.rand(-0.8, 2.9); } }, 1700);
      if (!list.length || params.fresh) { await paint(true); return; }
      for (const d of list.slice(0, 5)) { await ctx.w(add(d)); await ctx.sleep(120); }
      thumbs(); T.music.start();
      T.say('Твои рисунки живые! Нарисуем ещё?');
    }
  };

  // =====================================================================
  //  «РАСКРАСКА»
  // =====================================================================
  // Каждая картинка нарисована для этой игры: f — закрашиваемые части, l — линии поверх
  const PICS = [
    { id: 'tractor', name: 'Трактор', f: ['M150 70 h110 q8 0 9 8 l12 90 h-140z', 'M168 86 h40 v66 h-52z', 'M218 86 h34 l10 66 h-44z', 'M60 168 h222 v72 h-222 q-14 0 -14 -14 v-44 q0 -14 14 -14z', 'M86 108 h18 v60 h-18z', 'M250 150 a78 78 0 1 0 .1 0z', 'M250 192 a36 36 0 1 0 .1 0z', 'M92 210 a48 48 0 1 0 .1 0z', 'M92 236 a22 22 0 1 0 .1 0z', 'M62 184 a11 11 0 1 0 .1 0z'], l: '<path d="M116 186 h54 M116 202 h54" stroke-width="6"/>' },
    { id: 'fish', name: 'Рыбка', f: ['M70 190 Q150 70 270 190 Q150 310 70 190Z', 'M262 190 L352 120 Q330 190 352 260Z', 'M130 122 Q170 60 222 138 Q170 116 130 122Z', 'M150 262 Q176 320 210 250 Q180 262 150 262Z', 'M134 140 Q164 190 134 240 Q176 230 178 190 Q176 150 134 140Z', 'M184 136 Q214 190 184 244 Q226 230 228 190 Q226 150 184 136Z', 'M302 60 a22 22 0 1 0 .1 0z', 'M340 28 a13 13 0 1 0 .1 0z', 'M20 330 Q200 290 380 330 V390 H20Z'], l: '<circle cx="106" cy="176" r="13" fill="#fff"/><circle cx="104" cy="178" r="6" fill="#333b47" stroke="none"/><path d="M78 206 Q92 218 106 208"/>' },
    { id: 'butterfly', name: 'Бабочка', f: ['M190 180 Q100 40 40 100 Q0 170 90 210 Q150 220 190 200Z', 'M210 180 Q300 40 360 100 Q400 170 310 210 Q250 220 210 200Z', 'M188 204 Q90 220 80 290 Q100 360 160 310 Q190 270 192 220Z', 'M212 204 Q310 220 320 290 Q300 360 240 310 Q210 270 208 220Z', 'M94 116 a28 28 0 1 0 .1 0z', 'M306 116 a28 28 0 1 0 .1 0z', 'M126 262 a20 20 0 1 0 .1 0z', 'M274 262 a20 20 0 1 0 .1 0z', 'M200 130 q18 0 18 30 v130 q0 34 -18 34 q-18 0 -18 -34 v-130 q0 -30 18 -30z', 'M200 84 a27 27 0 1 0 .1 0z'], l: '<path d="M190 88 Q170 40 146 46 M210 88 Q230 40 254 46"/><circle cx="191" cy="108" r="4" fill="#333b47"/><circle cx="209" cy="108" r="4" fill="#333b47"/><path d="M190 119 Q200 127 210 119"/>' },
    { id: 'house', name: 'Домик', f: ['M20 320 Q200 280 380 320 V390 H20Z', 'M90 180 h220 v150 h-220z', 'M66 186 L200 70 L334 186Z', 'M262 84 h34 v62 l-34 -30z', 'M176 236 q0 -24 24 -24 q24 0 24 24 v94 h-48z', 'M108 212 h50 v50 h-50z', 'M242 212 h50 v50 h-50z', 'M200 116 a22 22 0 1 0 .1 0z', 'M60 40 a28 28 0 1 0 .1 0z', 'M334 250 q-26 0 -26 26 q0 26 26 26 q34 0 34 -26 q0 -26 -34 -26z'], l: '<path d="M133 212 v50 M108 237 h50 M267 212 v50 M242 237 h50"/><circle cx="214" cy="284" r="4" fill="#333b47"/><path d="M338 302 v26"/>' },
    { id: 'cat', name: 'Котёнок', f: ['M120 260 q0 -70 80 -70 q80 0 80 70 v60 q0 40 -80 40 q-80 0 -80 -40z', 'M276 330 q90 0 70 -90 q-6 -22 -24 -12 q-10 8 -4 24 q8 46 -40 44z', 'M104 60 L150 96 Q200 76 250 96 L296 60 Q312 130 296 170 Q276 224 200 224 Q124 224 104 170 Q88 130 104 60Z', 'M116 82 L142 102 L118 122Z', 'M284 82 L258 102 L282 122Z', 'M160 262 q0 -30 40 -30 q40 0 40 30 q0 60 -40 60 q-40 0 -40 -60z', 'M130 330 a26 20 0 1 0 60 0 a30 24 0 0 0 -60 0z', 'M210 330 a26 20 0 1 0 60 0 a30 24 0 0 0 -60 0z', 'M176 222 h48 l-10 20 h-28z'], l: '<circle cx="164" cy="146" r="10" fill="#333b47"/><circle cx="236" cy="146" r="10" fill="#333b47"/><circle cx="167" cy="142" r="3.5" fill="#fff" stroke="none"/><circle cx="239" cy="142" r="3.5" fill="#fff" stroke="none"/><path d="M192 172 h16 l-8 9z" fill="#ff8ab5"/><path d="M200 182 Q188 200 176 188 M200 182 Q212 200 224 188 M136 172 L96 164 M136 182 L98 188 M264 172 L304 164 M264 182 L302 188"/>' },
    { id: 'rocket', name: 'Ракета', f: ['M200 30 Q262 100 262 200 V270 H138 V200 Q138 100 200 30Z', 'M200 30 Q234 68 250 118 H150 Q166 68 200 30Z', 'M138 200 L84 262 V318 L138 284Z', 'M262 200 L316 262 V318 L262 284Z', 'M200 142 a32 32 0 1 0 .1 0z', 'M150 270 h100 v22 h-100z', 'M162 292 h76 Q230 352 200 384 Q170 352 162 292Z', 'M182 292 h36 Q214 330 200 348 Q186 330 182 292Z', 'M62 70 l9 20 l22 2 l-16 15 l5 22 l-20 -12 l-19 12 l5 -22 l-17 -15 l22 -2z', 'M334 120 l9 20 l22 2 l-16 15 l5 22 l-20 -12 l-19 12 l5 -22 l-17 -15 l22 -2z'], l: '<path d="M186 164 Q194 156 204 158" stroke="#fff"/>' },
    { id: 'castle', name: 'Замок', f: ['M20 330 Q200 296 380 330 V390 H20Z', 'M60 170 h64 v170 h-64z', 'M276 170 h64 v170 h-64z', 'M48 172 L92 84 L136 172Z', 'M264 172 L308 84 L352 172Z', 'M124 220 h152 v120 h-152z', 'M160 130 h80 v90 h-80z', 'M146 132 L200 36 L254 132Z', 'M176 290 q0 -28 24 -28 q24 0 24 28 v50 h-48z', 'M200 152 a16 18 0 1 0 .1 0z', 'M80 210 q0 -14 12 -14 q12 0 12 14 v24 h-24z', 'M296 210 q0 -14 12 -14 q12 0 12 14 v24 h-24z', 'M200 36 V8 L236 18 L200 28Z'], l: '' },
    { id: 'dino', name: 'Динозаврик', f: ['M20 340 Q200 312 380 340 V390 H20Z', 'M120 200 L132 150 L156 186 L176 136 L200 178 L226 136 L240 186Z', 'M70 300 Q30 290 26 240 Q60 270 96 240 Q120 180 200 176 Q250 176 262 150 Q240 120 262 84 Q286 50 336 66 Q380 84 366 124 Q350 150 308 148 Q316 210 280 270 L276 336 h-44 l-6 -44 q-30 8 -60 0 l-8 44 h-44 l-6 -56 Q90 306 70 300Z', 'M150 262 q50 34 104 -4 q-4 -46 -44 -50 q-46 2 -60 54z', 'M296 200 q28 2 32 22 q-18 8 -36 0z'], l: '<circle cx="302" cy="92" r="9" fill="#333b47"/><circle cx="305" cy="89" r="3" fill="#fff" stroke="none"/><path d="M322 126 Q344 130 358 114 M342 90 v1 M352 94 v1"/>' },
    { id: 'icecream', name: 'Мороженое', f: ['M138 200 h124 L204 376 q-4 8 -8 0z', 'M200 40 a74 74 0 0 1 74 74 q0 26 -20 26 h-108 q-20 0 -20 -26 a74 74 0 0 1 74 -74z', 'M112 142 q0 -26 30 -26 h116 q30 0 30 26 q0 44 -30 40 q-14 26 -30 2 q-16 22 -32 0 q-16 26 -32 0 q-20 18 -28 -4 q-24 0 -24 -38z', 'M200 14 a20 20 0 1 0 .1 0z', 'M168 74 l22 -10 l6 12 l-22 10z', 'M224 84 l20 14 l-8 11 l-20 -14z', 'M146 150 l24 2 l-1 13 l-24 -2z', 'M222 146 l22 -8 l5 12 l-22 8z'], l: '<path d="M152 236 L240 262 M166 284 L226 304 M248 236 L164 262 M236 282 L178 302" stroke-width="4"/>' },
    { id: 'flowerp', name: 'Цветок', f: ['M192 220 h16 v130 h-16z', 'M192 300 Q110 300 96 232 Q178 226 192 300Z', 'M208 280 Q290 280 304 212 Q222 206 208 280Z', 'M200 24 q36 0 36 44 q0 40 -36 60 q-36 -20 -36 -60 q0 -44 36 -44z', 'M298 84 q22 30 -14 56 q-32 24 -70 12 q-6 -40 26 -64 q36 -26 58 -4z', 'M284 214 q-28 26 -58 -2 q-28 -28 -18 -64 q40 0 64 28 q30 24 12 38z', 'M116 214 q28 26 58 -2 q28 -28 18 -64 q-40 0 -64 28 q-30 24 -12 38z', 'M102 84 q-22 30 14 56 q32 24 70 12 q6 -40 -26 -64 q-36 -26 -58 -4z', 'M200 110 a34 34 0 1 0 .1 0z', 'M130 338 h140 l-16 50 h-108z'], l: '<circle cx="190" cy="138" r="4" fill="#333b47"/><circle cx="210" cy="138" r="4" fill="#333b47"/><path d="M188 152 Q200 162 212 152"/>' }
  ];
  const picSvg = (p, fills) => `<svg viewBox="0 0 400 400"><defs><linearGradient id="rb${p.id}" x1="0" y1="0" x2="1" y2="1">${['#ff5a5a', '#ffb02e', '#ffe14a', '#5fd36b', '#4fb8ff', '#a37bff'].map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join('')}</linearGradient></defs><g stroke="#3a4350" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">${p.f.map((d, i) => `<path d="${d}" data-i="${i}" fill="${fills && fills[i] ? (fills[i] === 'rainbow' ? `url(#rb${p.id})` : fills[i]) : '#fff'}"/>`).join('')}<g fill="none" pointer-events="none">${p.l}</g></g></svg>`;
  T.PAINT_PICS = PICS;

  T.sections.paint = {
    tokens: false, scene: 'playroom', host: true,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen paint' }); root.appendChild(sc);
      const saved = (await ctx.w(T.store.kvGet('paint'))) || {};
      if (!params.pic) {
        T.ui.question(sc, 'Что раскрасим?', () => T.say('Что раскрасим?'));
        const box = el('div', { class: 'pt-grid' }); PICS.forEach((p, i) => { const b = el('button', { class: 'pt-card pop-in', style: { animationDelay: i * 0.05 + 's' }, html: picSvg(p, saved[p.id]) + `<span>${p.name}</span>` }); b.onclick = () => { T.sfx.open(); T.app.go('paint', { pic: p.id }); }; box.appendChild(b); }); sc.appendChild(box);
        await ctx.sleep(400); T.say('Что раскрасим?'); return;
      }
      const p = PICS.find(x => x.id === params.pic) || PICS[0], fills = (saved[p.id] || []).slice(); let color = COLORS[0], cheered = fills.filter(Boolean).length >= p.f.length;
      T.host.show(false);
      const board = el('div', { class: 'pt-board pop-in', html: picSvg(p, fills) }), pal = el('div', { class: 'pt-pal' });
      COLORS.filter(c => c !== '#ffffff').forEach((c, i) => { const b = el('button', { class: 'pen' + (c === 'rainbow' ? ' rainbow' : '') + (i ? '' : ' sel'), style: { '--c': c }, 'aria-label': NAMES[c] }); b.onclick = () => { color = c; T.$$('.sel', pal).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); T.sfx.pop(); T.say(NAMES[c] + '!'); }; pal.appendChild(b); });
      const live = el('button', { class: 'pad-ok', html: T.STUDIO_ICONS.magic + '<span>Оживить!</span>' }), again = el('button', { class: 'pt-new', html: IC.clear + '<span>Заново</span>' }), more = el('button', { class: 'pt-new two', html: T.STUDIO_ICONS.where + '<span>Другая</span>' });
      sc.append(board, pal, again, more, live); live.classList.toggle('off', !fills.some(Boolean));
      const store = () => { saved[p.id] = fills; T.store.kvSet('paint', saved); };
      board.addEventListener('pointerdown', e => {
        const n = e.target.closest('path[data-i]'); if (!n) return; const i = +n.dataset.i; if (fills[i] === color) return;
        fills[i] = color; n.setAttribute('fill', color === 'rainbow' ? `url(#rb${p.id})` : color); T.sfx.note(i, 'bell'); live.classList.remove('off');
        if (n.animate && !T.lessMotion()) { n.style.transformBox = 'fill-box'; n.style.transformOrigin = 'center'; n.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.09)' }, { transform: 'scale(.97)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' }); }
        T.fx.burst(e.clientX, e.clientY, 9, { color: color === 'rainbow' ? null : color, size: 0.9 }); store();
        if (!cheered && fills.filter(Boolean).length >= p.f.length) { cheered = true; T.sfx.fanfare(); T.confetti(60); T.fx.plop(board, 1); T.aba.skill('paint_make'); T.aba.record('paint_make', { errors: 0, level: 0 }); T.say(T.praise() + ' Как красиво!'); const pr = new T.Prompter({ pulse: [live] }); pr.pulse(); ctx.onKill(() => pr.stop()); }
      });
      again.onclick = () => { fills.length = 0; cheered = false; T.sfx.pageTurn(); board.innerHTML = picSvg(p); live.classList.add('off'); store(); };
      more.onclick = () => { T.sfx.open(); T.app.go('paint', {}); };
      live.onclick = async () => {
        if (live.classList.contains('off')) return; T.sfx.chime();
        const im = new Image(); im.src = svgUrl(picSvg(p, fills)); await ctx.w(im.decode ? im.decode().catch(() => {}) : T.sleep(300));
        const c = document.createElement('canvas'); c.width = c.height = 800; c.getContext('2d').drawImage(im, 0, 0, 800, 800); const b = await ctx.w(Promise.resolve(sticker(c)));
        if (b) await T.stories.addDrawing(b); T.app.go('draw', {});
      };
      await ctx.sleep(500); T.say('Выбери цвет и нажимай на картинку!');
    }
  };
})(window.T);
