/* Плавность и «тактильность»: частицы на одном холсте, пружинный отклик на касание,
   мягкая занавеска между экранами, перетаскивание с инерцией.
   Всё движется через transform/opacity (без перерасчёта вёрстки) и уважает «Спокойный режим». */
(function (T) {
  'use strict';
  const el = T.el;
  const fx = T.fx = {};
  const calm = () => T.lessMotion();

  // =====================================================================
  //  ЧАСТИЦЫ: один холст, один цикл; цикл спит, когда частиц нет
  // =====================================================================
  let cv = null, g = null, dpr = 1, W = 0, H = 0, raf = 0, last = 0;
  const parts = [];
  const MAX = 240;
  const P = {};   // фигуры радиуса 1
  function shapes() {
    const star = new Path2D(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.46 : 1; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } star.closePath();
    const twinkle = new Path2D('M0 -1 Q.12 -.12 1 0 Q.12 .12 0 1 Q-.12 .12 -1 0 Q-.12 -.12 0 -1Z');
    const heart = new Path2D('M0 .9 C-1.3 0 -1 -.9 -.45 -.9 C-.15 -.9 0 -.65 0 -.45 C0 -.65 .15 -.9 .45 -.9 C1 -.9 1.3 0 0 .9Z');
    const dot = new Path2D(); dot.arc(0, 0, 1, 0, 7);
    const rect = new Path2D(); rect.rect(-0.6, -1, 1.2, 2);
    const note = new Path2D(); note.ellipse(-0.25, 0.65, 0.42, 0.3, -0.4, 0, 7); note.rect(0.08, -0.95, 0.16, 1.6); note.rect(0.08, -0.95, 0.7, 0.26);
    const drop = new Path2D('M0 -1 C.5 -.2 .6 .2 .6 .45 A.6 .6 0 0 1 -.6 .45 C-.6 .2 -.5 -.2 0 -1Z');
    Object.assign(P, { star, twinkle, heart, dot, rect, note, drop });
  }
  function size() { dpr = Math.min(1.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  function ensure() {
    if (cv) return;
    cv = el('canvas', { id: 'fx' }); document.body.appendChild(cv); g = cv.getContext('2d'); shapes(); size();
    addEventListener('resize', size);
  }
  function loop(t) {
    const dt = Math.min(0.04, (t - (last || t)) / 1000); last = t;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      if (p.wait > 0) { p.wait -= dt; continue; }
      p.age += dt;
      const k = p.age / p.life;
      if (k >= 1 || p.y > H + 60) { parts.splice(i, 1); continue; }
      const dr = Math.exp(-p.drag * dt); p.vx *= dr; p.vy = p.vy * dr + p.gr * dt;
      p.x += (p.vx + (p.sway ? Math.sin(p.age * 3 + p.seed) * p.sway : 0)) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      // появление — быстрый «пых», уход — мягкое таяние
      const inn = Math.min(1, k / 0.12), out = k > 0.62 ? 1 - (k - 0.62) / 0.38 : 1;
      if (p.shape === 'bubble') {
        // мыльный пузырь: растёт, плывёт, блестит и тихо лопается
        const r = p.r * Math.min(1, 0.25 + k * 4) * (1 + Math.sin(p.age * 5 + p.seed) * 0.03), pop = k > 0.94 ? 1 - (k - 0.94) / 0.06 : 1, x = p.x;
        g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 0.95 * pop;
        const q = g.createRadialGradient(x - r * 0.3, p.y - r * 0.35, r * 0.1, x, p.y, r * (2 - pop)); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(0.55, 'rgba(255,255,255,.12)'); q.addColorStop(0.88, p.c); q.addColorStop(1, 'rgba(255,255,255,.95)');
        g.fillStyle = q; g.beginPath(); g.arc(x, p.y, r * (2 - pop), 0, 6.283); g.fill();
        g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(x - r * 0.38, p.y - r * 0.42, r * 0.2, r * 0.12, -0.7, 0, 6.283); g.fill();
        continue;
      }
      if (p.shape === 'ring') {
        const r = p.r + (p.r2 - p.r) * (1 - Math.pow(1 - k, 3));
        g.setTransform(dpr, 0, 0, dpr, p.x * dpr, p.y * dpr); g.globalAlpha = (1 - k) * p.a; g.strokeStyle = p.c; g.lineWidth = Math.max(0.5, p.lw * (1 - k)); g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
        continue;
      }
      const s = p.r * inn * (p.shrink ? out : 1), flip = p.flip ? Math.cos(p.age * p.flip + p.seed) : 1;
      const c = Math.cos(p.rot) * s * dpr, sn = Math.sin(p.rot) * s * dpr;
      g.setTransform(c * flip, sn * flip, -sn, c, p.x * dpr, p.y * dpr);
      g.globalAlpha = out * p.a; g.fillStyle = p.c; g.fill(P[p.shape]);
    }
    if (parts.length) raf = requestAnimationFrame(loop); else { raf = 0; last = 0; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); }
  }
  /** Одна частица: {shape, x, y, vx, vy, r, c, life, gr, drag, vr, wait, sway, flip} */
  fx.emit = function (o) {
    if (calm()) return;
    ensure(); if (parts.length >= MAX) return;
    parts.push(Object.assign({ shape: 'dot', vx: 0, vy: 0, r: 8, r2: 60, lw: 6, c: '#ffd23f', a: 1, life: 0.9, age: 0, gr: 0, drag: 0, rot: 0, vr: 0, wait: 0, sway: 0, flip: 0, shrink: true, seed: Math.random() * 6 }, o));
    if (!raf) { last = 0; raf = requestAnimationFrame(loop); }
  };
  const COL = ['#ffd23f', '#ff8ab5', '#6cc3ff', '#7ddf7a', '#ffa14a', '#b08bff'];
  /** Салют из точки */
  fx.burst = function (x, y, n, o) {
    o = o || {};
    n = n || 12;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + T.rand(-0.2, 0.2), v = T.rand(240, 460) * (o.power || 1);
      fx.emit({ shape: o.shape || (i % 3 === 0 ? 'star' : i % 3 === 1 ? 'twinkle' : 'dot'), x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, r: T.rand(7, 13) * (o.size || 1), c: o.color || COL[i % COL.length], life: T.rand(0.7, 1.1), drag: 3.2, gr: 420, vr: T.rand(-5, 5) });
    }
  };
  fx.burstAt = function (node, n, o) { if (!node) return; const r = node.getBoundingClientRect(); fx.burst(r.left + r.width / 2, r.top + r.height / 2, n, o); };
  /** Поднимающиеся частицы (сердечки, ноты, пузырьки) */
  fx.rise = function (x, y, shape, n, color) {
    for (let i = 0; i < (n || 5); i++) fx.emit({ shape: shape || 'heart', x: x + T.rand(-24, 24), y, vx: T.rand(-20, 20), vy: T.rand(-150, -90), r: T.rand(10, 17), c: color || COL[(i + 1) % COL.length], life: T.rand(1.1, 1.6), drag: 0.6, sway: 40, wait: i * 0.09 });
  };
  T.sparkle = (node, n) => fx.burstAt(node, n || 12);
  T.confetti = function (n) {
    n = Math.min(90, n || 40);
    for (let i = 0; i < n; i++) fx.emit({ shape: i % 5 === 0 ? 'star' : i % 5 === 1 ? 'dot' : 'rect', x: Math.random() * innerWidth, y: -20, vy: T.rand(170, 330), vx: T.rand(-30, 30), r: T.rand(7, 11), c: COL[i % COL.length], life: T.rand(2.8, 4), wait: Math.random() * 0.7, sway: T.rand(20, 60), flip: T.rand(3, 7), vr: T.rand(-2, 2), shrink: false });
  };

  // =====================================================================
  //  КАСАНИЕ: пружинное нажатие + мягкое кольцо под пальцем
  // =====================================================================
  const PRESS = 'button, .card-choice, .mem-card, .house, .leaf, .peek-house, [data-press]';
  let pressed = null;
  function press(n) {
    if (!n.animate) return;
    n._sq && n._sq.cancel();
    n._sq = n.animate([{ scale: '1' }, { scale: '.93' }], { duration: 90, easing: 'ease-out', fill: 'forwards' });
    pressed = n;
  }
  function release() {
    const n = pressed; pressed = null; if (!n) return;
    n._sq && n._sq.cancel();
    n._sq = n.animate([{ scale: '.93', easing: 'ease-out' }, { scale: '1.055', offset: 0.32, easing: 'ease-in-out' }, { scale: '.985', offset: 0.6, easing: 'ease-in-out' }, { scale: '1.006', offset: 0.82 }, { scale: '1' }], { duration: 430 });
  }
  document.addEventListener('pointerdown', e => {
    const n = e.target.closest && e.target.closest(PRESS);
    if (n && !n.closest('#parent') && !n.hasAttribute('data-nopress') && !calm()) press(n);
    if (!e.target.closest || !e.target.closest('#parent, .set-panel, .gate')) {
      fx.emit({ shape: 'ring', x: e.clientX, y: e.clientY, r: 10, r2: 58, c: '#ffffff', a: 0.85, lw: 7, life: 0.45 });
      for (let i = 0; i < 4; i++) { const a = Math.random() * 7; fx.emit({ shape: 'dot', x: e.clientX, y: e.clientY, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, r: T.rand(3, 6), c: i % 2 ? '#fff' : '#ffe27a', life: 0.42, drag: 4 }); }
    }
  }, true);
  ['pointerup', 'pointercancel'].forEach(ev => document.addEventListener(ev, release, true));

  // =====================================================================
  //  ПРУЖИНА и ПОЛЁТ
  // =====================================================================
  /** Критически мягкая пружина: шаг для {x, v} к цели */
  fx.spring = function (s, goal, k, d, dt) { const a = (goal - s.x) * k - s.v * d; s.v += a * dt; s.x += s.v * dt; return s.x; };
  /** Кадры полёта по дуге (сглаженные) */
  fx.fly = function (node, to, o) {
    o = Object.assign({ ms: 620, arc: 90, scale: 1, spin: 0 }, o || {});
    const a = node.getBoundingClientRect(), b = to.getBoundingClientRect ? to.getBoundingClientRect() : to;
    const cur = new DOMMatrix(getComputedStyle(node).transform);
    const dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    const s0 = Math.hypot(cur.a, cur.b) || 1, end = `translate(${cur.e + dx}px, ${cur.f + dy}px) scale(${o.scale})`;
    if (calm() || !node.animate) { node.style.transform = end; return T.sleep(120); }
    const fr = [], N = 14;
    for (let i = 0; i <= N; i++) {
      const t = i / N, e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      fr.push({ transform: `translate(${cur.e + dx * e}px, ${cur.f + dy * e - Math.sin(Math.PI * e) * o.arc}px) rotate(${o.spin * e}deg) scale(${s0 + (o.scale - s0) * e + Math.sin(Math.PI * e) * 0.12})` });
    }
    node.style.transform = end;
    const an = node.animate(fr, { duration: o.ms, easing: 'linear' });
    return an.finished.catch(() => {});
  };
  /** Пружинный «плюх» элемента */
  fx.plop = function (node, k) {
    if (!node || !node.animate || calm()) return;
    k = k || 1;
    node.animate([{ scale: `${1 + 0.16 * k} ${1 - 0.16 * k}` }, { scale: `${1 - 0.09 * k} ${1 + 0.1 * k}`, offset: 0.3 }, { scale: `${1 + 0.045 * k} ${1 - 0.045 * k}`, offset: 0.58 }, { scale: '.99 1.01', offset: 0.8 }, { scale: '1 1' }], { duration: 560, easing: 'ease-in-out' });
  };
  /** Мягкое «нет-нет» (без красного и без громких звуков) */
  fx.nudge = function (node) {
    if (!node || !node.animate || calm()) return;
    node.animate([{ translate: '0' }, { translate: '-10px' }, { translate: '9px' }, { translate: '-6px' }, { translate: '3px' }, { translate: '0' }], { duration: 460, easing: 'ease-in-out' });
  };
  /** Плавная перестановка: измерить → изменить DOM → доехать */
  fx.flip = function (nodes, mutate, ms) {
    const a = nodes.map(n => n.getBoundingClientRect()); mutate();
    if (calm()) return;
    nodes.forEach((n, i) => { const b = n.getBoundingClientRect(); const dx = a[i].left - b.left, dy = a[i].top - b.top; if (dx || dy) n.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { duration: ms || 420, easing: 'cubic-bezier(.2,.9,.3,1.12)' }); });
  };

  /**
   * Перетаскивание «на резинке»: предмет догоняет палец, наклоняется от скорости, пружинит домой.
   * o = { start(), move(x,y), end(x,y) → true (принято: остаётся там, куда положит игра) | false, tap(), off() }
   */
  fx.drag = function (node, o) {
    const S = { x: { x: 0, v: 0 }, y: { x: 0, v: 0 } }, goal = { x: 0, y: 0 };
    let st = null, raf = 0, last = 0, held = false, lift = { x: 1, v: 0 };
    node.style.touchAction = 'none';
    const draw = () => { const tilt = Math.max(-14, Math.min(14, S.x.v * 0.011)); node.style.transform = `translate3d(${S.x.x.toFixed(2)}px,${S.y.x.toFixed(2)}px,0) rotate(${tilt.toFixed(2)}deg) scale(${lift.x.toFixed(3)})`; };
    const tick = t => {
      let dt = Math.min(0.034, (t - (last || t - 16)) / 1000); last = t;
      const k = held ? 900 : 210, d = held ? 58 : 21;
      for (let i = 0; i < 2; i++) { fx.spring(S.x, goal.x, k, d, dt / 2); fx.spring(S.y, goal.y, k, d, dt / 2); fx.spring(lift, held ? 1.1 : 1, 320, 20, dt / 2); }
      draw();
      const rest = !held && Math.abs(S.x.x - goal.x) < 0.3 && Math.abs(S.y.x - goal.y) < 0.3 && Math.abs(S.x.v) + Math.abs(S.y.v) < 6 && Math.abs(lift.x - 1) < 0.004;
      if (rest) { S.x.x = goal.x; S.y.x = goal.y; S.x.v = S.y.v = 0; lift.x = 1; lift.v = 0; raf = 0; last = 0; if (goal.x || goal.y) draw(); else node.style.transform = ''; return; }
      raf = requestAnimationFrame(tick);
    };
    const run = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
    const ctl = {
      node, locked: false,
      home() { goal.x = goal.y = 0; run(); },
      /** приехать на середину другого элемента и остаться там */
      settle(to, scale) { held = false; cancelAnimationFrame(raf); raf = 0; const r = node.getBoundingClientRect(), b = to.getBoundingClientRect(); goal.x = S.x.x + (b.left + b.width / 2) - (r.left + r.width / 2); goal.y = S.y.x + (b.top + b.height / 2) - (r.top + r.height / 2); node.classList.remove('dragging'); run(); return T.sleep(330); },
      reset() { cancelAnimationFrame(raf); raf = 0; goal.x = goal.y = 0; S.x = { x: 0, v: 0 }; S.y = { x: 0, v: 0 }; lift = { x: 1, v: 0 }; node.style.transform = ''; ctl.locked = false; }
    };
    node.addEventListener('pointerdown', e => {
      if (ctl.locked || (o.off && o.off())) return;
      e.preventDefault(); try { node.setPointerCapture(e.pointerId); } catch (er) {}
      st = { id: e.pointerId, x0: e.clientX - goal.x, y0: e.clientY - goal.y, sx: e.clientX, sy: e.clientY, moved: false };
      held = true; node.classList.add('dragging'); T.sfx.click(); if (o.start) o.start(); run();
    });
    node.addEventListener('pointermove', e => {
      if (!st || e.pointerId !== st.id) return;
      goal.x = e.clientX - st.x0; goal.y = e.clientY - st.y0;
      if (Math.hypot(e.clientX - st.sx, e.clientY - st.sy) > 12) st.moved = true;
      if (o.move) o.move(e.clientX, e.clientY);
    });
    const up = e => {
      if (!st || e.pointerId !== st.id) return;
      const s = st; st = null; held = false; node.classList.remove('dragging');
      if (!s.moved && o.tap) { ctl.home(); o.tap(); return; }
      if (e.type === 'pointercancel' || !o.end || !o.end(e.clientX, e.clientY)) ctl.home();
    };
    node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
    return ctl;
  };
  /** Попала ли точка в элемент (с запасом для маленьких пальчиков) */
  fx.over = function (x, y, node, pad) { const r = node.getBoundingClientRect(); pad = pad == null ? 40 : pad; return x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad; };

  // =====================================================================
  //  ЗАНАВЕСКА МЕЖДУ ЭКРАНАМИ
  //  Раскрывается из точки касания цветом игры, показывает, ЧТО БУДЕТ ДАЛЬШЕ
  //  (картинка + название — зрительная опора при переходе), и мягко уходит.
  // =====================================================================
  let veil = null, state = 'off', coverP = null, lastTap = { x: 0, y: 0, t: 0 };
  document.addEventListener('pointerdown', e => { lastTap = { x: e.clientX, y: e.clientY, t: performance.now() }; }, true);
  fx.veilState = () => state;
  fx.cover = function (o) {
    o = o || {};
    if (state === 'on' || state === 'covering') return coverP;
    if (!veil) { veil = el('div', { id: 'veil', 'aria-hidden': 'true' }); document.body.appendChild(veil); }
    const c = o.col || ['#bfe6ff', '#6cc3ff', '#3f9fe0'];
    veil.innerHTML = '';
    veil.style.background = `radial-gradient(circle at 50% 42%, ${c[0]}, ${c[1]} 75%)`;
    if (o.icon || o.name) veil.appendChild(el('div', { class: 'veil-in' }, o.icon ? el('div', { class: 'veil-ico' }, o.icon) : null, o.name ? el('div', { class: 'veil-name' }, o.name) : null));
    const near = performance.now() - lastTap.t < 900;
    const x = near ? lastTap.x : innerWidth / 2, y = near ? lastTap.y : innerHeight / 2;
    const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
    veil.style.display = 'block'; state = 'covering';
    veil.getAnimations && veil.getAnimations().forEach(a => a.cancel());
    const an = calm() ? veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, fill: 'forwards' })
      : veil.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }], { duration: 430, easing: 'cubic-bezier(.55,.05,.25,1)', fill: 'forwards' });
    coverP = Promise.race([an.finished.catch(() => {}), T.sleep(700)]).then(() => { state = 'on'; });
    return coverP;
  };
  fx.reveal = function () {
    if (state === 'off' || !veil) return Promise.resolve();
    state = 'revealing';
    veil.getAnimations().forEach(a => a.cancel());
    const cx = innerWidth / 2, cy = innerHeight * 0.5, R = Math.hypot(cx, cy) + 20;
    const an = calm() ? veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' })
      : veil.animate([{ clipPath: `circle(${R}px at ${cx}px ${cy}px)` }, { clipPath: `circle(0px at ${cx}px ${cy}px)` }], { duration: 460, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' });
    return Promise.race([an.finished.catch(() => {}), T.sleep(800)]).then(() => { if (state === 'revealing') { state = 'off'; veil.style.display = 'none'; veil.innerHTML = ''; } });
  };
})(window.T);
