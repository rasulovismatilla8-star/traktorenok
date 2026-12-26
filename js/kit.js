/* Набор для игр: карточки-снимки, «горячие места» поверх 3D-сцены, выбор ответа, подсказка рукой. */
(function (T) {
  'use strict';
  const el = T.el, THREE = window.THREE;
  const ui = T.ui = T.ui || {};

  /** Карточка со снимком 3D-модели (лёгкая: можно поверх живой сцены). o: {color, yaw, decorate, label, html} */
  ui.pcard = function (id, o, cls) {
    o = o || {};
    const pic = el('div', { class: 'pc-pic' });
    if (o.html) pic.innerHTML = o.html; else pic.appendChild(T.g3d.img(id, { color: o.color, yaw: o.yaw, decorate: o.decorate }));
    return el('button', { class: 'card-choice pcard pop-in ' + (cls || '') }, pic, o.label ? el('span', { class: 'pc-lbl' }, o.label) : null);
  };
  /** Ряд карточек с поочерёдным появлением */
  ui.row = function (cards, cls) { cards.forEach((c, i) => { c.style.animationDelay = i * 0.08 + 's'; }); return el('div', { class: 'choices ' + (cls || '') }, ...cards); };

  /** Слушать касания узлов: bind для T.aba.trial */
  ui.taps = (nodes, isRight) => respond => {
    const hs = nodes.map(n => { const f = e => { e.preventDefault(); respond(isRight(n), n); }; n.addEventListener('pointerdown', f); return () => n.removeEventListener('pointerdown', f); });
    return () => hs.forEach(u => u());
  };

  /**
   * «Горячее место» поверх героя на 3D-сцене: невидимая кнопка, которая ездит за ним.
   * Нужна, чтобы подсказки (сияние, стрелка, рука) работали и в 3D.
   */
  ui.spot = function (ctx, st, root, actors, cls) {
    const list = Array.isArray(actors) ? actors : [actors];
    const d = el('button', { class: 'spot ' + (cls || ''), 'data-nopress': '1' });
    d._a = list[0]; d._all = list; root.appendChild(d);
    const v = new THREE.Vector3();
    d.place = () => {
      const cam = st.api.camera; let l = 1e9, r = -1e9, t = 1e9, b = -1e9;
      cam.updateMatrixWorld();
      for (const a of list) {
        const y0 = a.fly || 0, w = a.width / 2;
        for (const [x, y] of [[-w, y0], [w, y0], [-w, y0 + a.height], [w, y0 + a.height]]) {
          v.set(a.x + x, y, a.z).project(cam); const X = (v.x + 1) / 2 * innerWidth, Y = (1 - v.y) / 2 * innerHeight;
          l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
        }
      }
      const pad = 14, W = Math.max(110, r - l + pad * 2), H = Math.max(110, b - t + pad * 2), cx = (l + r) / 2, cy = (t + b) / 2;
      d.style.left = cx - W / 2 + 'px'; d.style.top = cy - H / 2 + 'px'; d.style.width = W + 'px'; d.style.height = H + 'px';
    };
    d.place(); ctx.interval(() => { if (d.isConnected) d.place(); }, 220);
    return d;
  };

  /** Рука-подсказка, которая ведёт по точкам экрана [{x,y}…] */
  ui.guide = function (pts, ms) {
    const h = el('div', { class: 'prompt-hand guide', html: T.art.hand() }); document.body.appendChild(h);
    h.style.left = h.style.top = '0px';
    const fr = pts.map(p => ({ transform: `translate(${p.x - 40}px, ${p.y - 10}px)` }));
    const an = h.animate([Object.assign({ opacity: 0 }, fr[0]), ...fr, Object.assign({ opacity: 0 }, fr[fr.length - 1])], { duration: ms || 1800, easing: 'ease-in-out' });
    const rm = () => h.remove(); an.finished.then(rm, rm);
    return { stop() { an.cancel(); h.remove(); } };
  };

  /** Круглая кнопка поверх сцены */
  ui.round = (cls, html, label, fn) => { const b = el('button', { class: 'rbtn ' + cls, 'aria-label': label, html: html + (label ? '<span>' + label + '</span>' : '') }); b.addEventListener('click', () => { T.sfx.click(); fn(b); }); return b; };

  // ---------------- 3D-картинка строкой html (для старых экранов, которые собирают разметку текстом) ----------------
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; let pn = 0;
  T.pic3 = function (id, o, cls) {
    const now = T.g3d.snapNow(id, o), k = 'p3-' + (pn++);
    if (!now) T.g3d.snap(id, o).then(u => { if (u) T.$$('[data-p3="' + k + '"]').forEach(i => { i.src = u; }); });
    return `<img class="pic3 ${cls || ''}" data-p3="${k}" src="${now || BLANK}" alt="" draggable="false">`;
  };
  /** Машинка ребёнка вместо рисованного трактора: {dirty, trailer, load, mood, yaw} */
  if (T.g3d.ok) {
    const A = T.art, kid = () => T.settings.gender === 'girl' ? 'girl' : 'boy';
    A.myTractor = o => {
      o = o || {}; const c = T.myCar(), car = T.pic3(c.id, { color: c.color, yaw: o.yaw == null ? 1.05 : o.yaw, decorate: o.dirty ? 'muddy' : undefined }, 'car');
      const cart = o.trailer === 'cart' ? `<span class="p3-cart">${T.pic3('wagon_yellow', { yaw: -0.45 })}${o.load ? T.pic3('cube_red', { yaw: -0.4 }, 'load') : ''}</span>` : '';
      return `<span class="p3-car${cart ? ' two' : ''}">${cart}${car}${o.mood === 'think' ? '<i class="p3-q">?</i>' : ''}</span>`;
    };
    A.wheelToken = () => T.pic3('wheel3', { yaw: -0.45 }); A.nut = () => T.pic3('nut3', { yaw: -0.45 });
    A.ball = () => T.pic3('ball'); A.cube = () => T.pic3('cube_red', { yaw: -0.4 }); A.toy = () => T.pic3('drum3'); A.cup = () => T.pic3('teacup'); A.child = () => T.pic3(kid(), { yaw: 0.2 }); A.house = () => T.pic3('house2', { yaw: -0.35 }); A.sink = () => T.pic3('sink', { yaw: -0.3 }); A.box = () => T.pic3('chest', { yaw: -0.35 });
  }

  /** Строчная первая буква */
  T.low = s => s.charAt(0).toLowerCase() + s.slice(1);
  /** Сколько раз навык уже удался (для плавного усложнения в свободных играх) */
  T.steps = (id, max, every) => { const s = T.aba.skill(id); return Math.min(max, Math.floor((s.wins || 0) / (every || 2))); };
  T.stepUp = id => { const s = T.aba.skill(id); s.wins = (s.wins || 0) + 1; T.saveProgress(); };
})(window.T);
