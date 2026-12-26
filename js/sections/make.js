/* «Делаю сам»: дорожка для машинки (рука и глаз), стройка из кубиков, музыкальная полянка, «дышим с мишкой».
   Здесь нельзя ошибиться «плохо»: предмет просто ждёт, пока ребёнок попробует ещё. */
(function (T) {
  'use strict';
  const el = T.el, THREE = window.THREE;
  if (!THREE) return;
  const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75 }, o || {}));
  const scr = (st, x, y, z) => { const v = new THREE.Vector3(x, y, z).project(st.api.camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; };

  // =====================================================================
  //  ДОРОЖКА: веди машинку пальцем
  // =====================================================================
  // точки пути [x, z]; от простого к сложному: прямая → дуга → волна → зигзаг → петля → круг → улитка
  const PATHS = T.PATHS = [
    { id: 'line', p: [[-4.7, 0.8], [0, 0.8], [4.7, 0.8]] },
    { id: 'arc', p: [[-4.6, 2.6], [-3.2, 0.2], [0, -0.9], [3.2, 0.2], [4.6, 2.6]] },
    { id: 'wave', p: [[-4.9, 1], [-3.4, -0.7], [-1.6, 1.0], [0, 2.6], [1.6, 1.0], [3.3, -0.7], [4.9, 1]] },
    { id: 'zig', p: [[-4.9, 2.6], [-3, -0.6], [-1, 2.4], [1, -0.6], [3, 2.4], [4.8, -0.4]] },
    { id: 's', p: [[4.0, -0.9], [0, -1.3], [-3.4, -0.7], [-2.4, 0.8], [2.4, 1.0], [3.6, 2.4], [0, 3.1], [-4.2, 2.8]] },
    { id: 'loop', p: [[-4.9, 2.6], [-1.6, 2.5], [1.8, 1.4], [1.4, -0.9], [-0.9, -0.9], [-1.2, 1.4], [1.6, 2.5], [4.9, 2.5]] },
    { id: 'round', p: [[0.4, 2.9], [-3.2, 2.3], [-3.8, 0.4], [-1.6, -1.2], [1.8, -1.2], [3.8, 0.4], [3.4, 2.2]] },
    { id: 'snail', p: [[-4.7, 2.9], [0, 3.1], [3.9, 2.0], [3.4, -0.7], [0, -1.4], [-2.6, -0.4], [-2.2, 1.3], [0, 1.6], [1.5, 0.7]] }
  ];
  const FRIENDS = T.TRACE_FRIENDS = [['bunny', 'к зайчику'], ['dog', 'к собаке'], ['cat', 'к кошке'], ['panda', 'к панде'], ['elephant', 'к слону'], ['fox', 'к лисе'], ['giraffe', 'к жирафу'], ['penguin', 'к пингвину']];
  function ribbon(curve, w, y, mat, n) {
    const N = n || 140, pos = [], idx = [], nor = [];
    for (let i = 0; i <= N; i++) { const p = curve.getPointAt(i / N), t = curve.getTangentAt(i / N); const nx = -t.z, nz = t.x; pos.push(p.x + nx * w / 2, y, p.z + nz * w / 2, p.x - nx * w / 2, y, p.z - nz * w / 2); nor.push(0, 1, 0, 0, 1, 0); if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    mat.side = THREE.DoubleSide; const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.userData.N = N; return m;
  }
  T.sections.trace = {
    tokens: true, host: false, world: true,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen trace-game' }); root.appendChild(sc);
      const st = await T.Stage.open(ctx, 'meadow', { cam: { y: 10.9, z: 9.9, ly: 0, lz: 0.5 }, shift: [0, -0.045] }); if (!st) return T.app.go('menu');
      st.sway = 0; let fr = T.shuffle([...FRIENDS]), n = 0;
      while (true) {
        await T.app.checkpoint(ctx, params);
        const max = 2 + T.steps('trace', PATHS.length - 2, 2), lvl = Math.random() < 0.6 ? max - 1 : T.randInt(0, max - 1);
        const P = PATHS[lvl]; if (!fr.length) fr = T.shuffle([...FRIENDS]); const [fid, where] = fr.pop();
        await round(st, sc, ctx, P, fid, where, n++);
      }
    }
  };
  async function round(st, sc, ctx, P, fid, where, n) {
    sc.innerHTML = ''; st.clear();
    const curve = new THREE.CatmullRomCurve3(P.p.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'catmullrom', 0.5); const L = curve.getLength();
    const G = new THREE.Group(); st.api.scene.add(G);
    const edge = ribbon(curve, 1.62, 0.018, std(0xffffff)), road = ribbon(curve, 1.36, 0.024, std(0x77818f)), done = ribbon(curve, 1.36, 0.03, std(0x6fd97c)); done.geometry.setDrawRange(0, 0);
    G.add(edge, road, done);
    [0, 1].forEach(u => { const p = curve.getPointAt(u); [[0.81, 0.018, 0xffffff], [0.68, u ? 0.024 : 0.03, u ? 0x77818f : 0x6fd97c]].forEach(([r, y, c]) => { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 32), std(c)); d.rotation.x = -Math.PI / 2; d.position.set(p.x, y - 0.001, p.z); d.receiveShadow = true; G.add(d); }); });
    const nd = Math.round(L / 0.75), dash = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.01, 0.34), std(0xffffff), nd), o = new THREE.Object3D();
    for (let i = 0; i < nd; i++) { const u = (i + 0.5) / nd, p = curve.getPointAt(u), t = curve.getTangentAt(u); o.position.set(p.x, 0.036, p.z); o.rotation.y = Math.atan2(t.x, t.z); o.updateMatrix(); dash.setMatrixAt(i, o.matrix); } G.add(dash);
    // звёздочки по дороге: собираем по одной, каждая — нота выше
    const NS = Math.max(4, Math.min(8, Math.round(L / 1.7))), stars = [];
    await ctx.w(Promise.all(Array.from({ length: NS }, async (_, i) => { const u = (i + 1) / (NS + 1), p = curve.getPointAt(u), h = await T.g3d.make('star3', { anim: false }); h.root.scale.setScalar(0.62); h.root.position.set(p.x, 0.28, p.z); G.add(h.root); stars[i] = { u, h, on: true }; })));
    const c = T.myCar(), p0 = curve.getPointAt(0), t0 = curve.getTangentAt(0), pe = curve.getPointAt(1), te = curve.getTangentAt(1);
    const car = await ctx.w(st.add({ k: c.id, c: c.color, x: p0.x, z: p0.z, abs: 1.65, r: Math.atan2(t0.x, t0.z) }));
    // друг ждёт в конце дороги, не на ней
    const side = pe.x > 3.4 || pe.x < -3.4 ? 0 : 1, fx = side ? pe.x + te.x * 1.5 : pe.x, fz = side ? pe.z + te.z * 1.5 : pe.z + (pe.z > 1.2 ? -1.75 : 1.75);
    const friend = await ctx.w(st.add({ k: fid, x: Math.max(-6, Math.min(6, fx)), z: fz, abs: 1.35, r: 0.0001 }));
    if (n) T.fx.reveal();
    let u = 0, goal = 0, down = false, idle = 0, guide = null, hints = 0, fin = null, spd = 0;
    const eng = T.sfx.engineLoop(); ctx.onKill(() => { eng.stop(); if (guide) guide.stop(); });
    const pose = () => { const p = curve.getPointAt(u), t = curve.getTangentAt(Math.min(0.999, u + 0.004)); car.x = car.tx = p.x; car.z = car.tz = p.z; car.moved = true; car.head = Math.atan2(t.x, t.z); car.faceTo = null; car.idleT = 0; };
    const cv = T.world.canvas, plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v = new THREE.Vector3();
    const near = e => {
      if (!T.world.active || !T.world.ray(e).ray.intersectPlane(plane, v)) return;
      // ищем ближайшую точку дороги, но только немного впереди: перепрыгнуть петлю нельзя
      let best = null, bd = 1.75; const from = Math.max(0, goal - 0.6 / L), to = Math.min(1, u + 3.1 / L);
      for (let i = 0; i <= 26; i++) { const q = from + (to - from) * i / 26, p = curve.getPointAt(q), d = Math.hypot(p.x - v.x, p.z - v.z); if (d < bd) { bd = d; best = q; } }
      if (best != null && best > goal) goal = best;
      if (best != null) idle = 0;
    };
    const dn = e => { if (e.isPrimary === false) return; down = true; idle = 0; if (guide) { guide.stop(); guide = null; } near(e); try { cv.setPointerCapture(e.pointerId); } catch (er) {} };
    const mv = e => { if (down) near(e); }, up = () => { down = false; };
    const evs = [['pointerdown', dn], ['pointermove', mv], ['pointerup', up], ['pointercancel', up]]; evs.forEach(([k, f]) => cv.addEventListener(k, f)); const off = () => evs.forEach(([k, f]) => cv.removeEventListener(k, f)); ctx.onKill(off);
    const showHand = () => { hints++; const a = Math.max(u, 0.001), pts = Array.from({ length: 7 }, (_, i) => { const p = curve.getPointAt(Math.min(1, a + i * 0.45 / L * 1.6)); return scr(st, p.x, 0.1, p.z); }); if (guide) guide.stop(); guide = T.ui.guide(pts, 2100); };
    const tick = (dt, t) => {
      stars.forEach(s => { if (s.on) { s.h.root.rotation.set(-0.85, Math.sin(t * 2.2 + s.u * 9) * 0.7, 0); } });
      if (u >= 1) return;
      const want = (goal - u) * L * 7, v2 = Math.min(want, 7.5); spd += (v2 - spd) * Math.min(1, dt * 12); u = Math.min(1, u + spd * dt / L); if (goal > 0.985 && u > 0.985) u = 1;
      pose(); eng.set(Math.min(1, spd / 5)); car.h.wheels.forEach(w => { w.rotation.x += spd * dt * 2; }); if (spd > 1 && Math.random() < dt * 7) st.puff && T.fx.emit(Object.assign({ shape: 'dot', r: 6, c: '#ffffff', a: 0.7, vy: -30, life: 0.6 }, scr(st, car.x - Math.sin(car.head) * 0.9, 0.2, car.z - Math.cos(car.head) * 0.9)));
      done.geometry.setDrawRange(0, Math.floor(u * done.userData.N) * 6);
      stars.forEach((s, i) => { if (s.on && u >= s.u - 0.35 / L) { s.on = false; s.h.root.visible = false; T.sfx.note(i, 'bell'); const q = scr(st, s.h.root.position.x, 0.6, s.h.root.position.z); T.fx.burst(q.x, q.y, 8, { size: 0.8 }); } });
      idle += dt; if (idle > (n ? 5 : 3.4) && !down) { idle = -3; showHand(); }
      if (u >= 1 && fin) fin();
    };
    st.ticks.push(tick); pose();
    const ask = `Отвези машинку ${where}!`; T.ui.question(sc, ask, () => T.say(ask + ' Веди пальчиком по дорожке.'));
    T.say(ask + (n ? '' : ' Веди пальчиком по дорожке.'));
    await ctx.w(new Promise(r => { fin = r; })); off(); eng.set(0); eng.stop(); if (guide) guide.stop();
    T.sfx.beep(); st.act(friend, 'joy'); car.sq.v = -3; const q = st.screen(friend); T.fx.burst(q.x, q.y, 18); T.fx.rise(q.x, q.y, 'heart', 5); T.confetti(20);
    await ctx.w(T.say(T.pick(['Приехали! Ура!', 'Приехали! Друг очень рад!', 'Вот это водитель! Молодец!'])));
    T.stepUp('trace'); const r = { errors: 0, level: hints > 1 ? 1 : 0 }; T.aba.record('trace', r); const holder = el('div', { style: { position: 'absolute', left: q.x + 'px', top: q.y + 'px', width: '1px', height: '1px' } }); sc.appendChild(holder);
    await ctx.w(T.aba.reinforce('trace', r, holder)); await ctx.sleep(900);
    st.ticks.splice(st.ticks.indexOf(tick), 1); st.api.scene.remove(G); G.traverse(m => { if (m.isMesh && !m.geometry.userData.shared) m.geometry.dispose(); });
  }

  // =====================================================================
  //  СТРОЙКА
  // =====================================================================
  // блок: [вид, цвет, x, y]; x и y — в кубиках
  const PLANS = T.PLANS = [
    { id: 'house', name: 'Дом', ok: 'Дом готов!', b: [['cube', 'yellow', 0, 0], ['roof', 'red', 0, 1]] },
    { id: 'tower', name: 'Башня', ok: 'Башня готова!', b: [['cube', 'blue', 0, 0], ['cube', 'green', 0, 1], ['cone', 'red', 0, 2]] },
    { id: 'rocket', name: 'Ракета', ok: 'Ракета готова! Полетели!', b: [['cube', 'orange', 0, 0], ['tube', 'white', 0, 1], ['tube', 'white', 0, 2], ['cone', 'red', 0, 3]] },
    { id: 'gate', name: 'Ворота', ok: 'Ворота готовы!', b: [['tube', 'blue', -0.72, 0], ['tube', 'blue', 0.72, 0], ['arch', 'yellow', 0, 1], ['roof', 'red', 0, 2]] },
    { id: 'robot', name: 'Робот', ok: 'Робот готов! Привет, робот!', b: [['tube', 'purple', -0.52, 0], ['tube', 'purple', 0.52, 0], ['cube', 'blue', -0.5, 1], ['cube', 'blue', 0.5, 1], ['cube', 'yellow', 0, 2], ['cone', 'red', 0, 3]] },
    { id: 'castle', name: 'Замок', ok: 'Замок готов! Какой красивый!', b: [['cube', 'pink', -1.5, 0], ['arch', 'purple', 0, 0], ['cube', 'pink', 1.5, 0], ['tube', 'pink', -1.5, 1], ['cube', 'purple', 0, 1], ['tube', 'pink', 1.5, 1], ['cone', 'blue', -1.5, 2], ['roof', 'yellow', 0, 2], ['cone', 'blue', 1.5, 2]] }
  ];
  const KN = T.BLOCK_NAMES = { cube: 'кубик', tube: 'столбик', roof: 'крыша', cone: 'башенка', arch: 'арка' };
  const GEN = { m: { red: 'красный', blue: 'синий', yellow: 'жёлтый', green: 'зелёный', purple: 'фиолетовый', orange: 'оранжевый', pink: 'розовый', white: 'белый' }, f: { red: 'красная', blue: 'синяя', yellow: 'жёлтая', green: 'зелёная', purple: 'фиолетовая', orange: 'оранжевая', pink: 'розовая', white: 'белая' } };
  T.blockName = (k, c) => GEN[k === 'cube' || k === 'tube' ? 'm' : 'f'][c] + ' ' + KN[k];
  const WID = { cube: 1, tube: 0.92, roof: 1, cone: 1, arch: 1.9 }, HEI = { cube: 1, tube: 1, roof: 0.85, cone: 1.05, arch: 1 };
  const U = 1.12, BZ = 0.6;

  /** Площадка: блоки падают с пружинкой */
  class Yard {
    constructor(ctx, st) { this.st = st; this.g = new THREE.Group(); st.api.scene.add(this.g); this.list = []; st.ticks.push((dt, t) => this.tick(dt, t)); }
    async make(k, c, x, y, ghost) {
      const h = await T.g3d.make(k + '_' + c, { anim: false }), g = new THREE.Group(); h.root.scale.setScalar(U / h.root.userData.norm); g.add(h.root); g.position.set(x * U, y * U, BZ); this.g.add(g);
      const b = { k, c, x, y, h, g, drop: 0, vy: 0, s: { x: 1, v: 0 }, ghost }; if (ghost) { h.setOpacity(0.24); h.root.traverse(m => { m.castShadow = false; m.renderOrder = 2; }); }
      return b;
    }
    async put(k, c, x, y) { const b = await this.make(k, c, x, y); b.drop = 5.5; this.list.push(b); return b; }
    remove(b) { const i = this.list.indexOf(b); if (i >= 0) this.list.splice(i, 1); this.g.remove(b.g); }
    clear() { [...this.list].forEach(b => this.remove(b)); }
    /** на какую высоту ляжет блок шириной w в столбце x */
    top(x, w) { let y = 0; for (const b of this.list) if (Math.abs(b.x - x) < (WID[b.k] + w) / 2 - 0.12) y = Math.max(y, b.y + (b.k === 'roof' ? 0.85 : 1)); return y; }
    tick(dt, t) {
      for (const b of this.list) {
        if (b.drop > 0) { b.vy += 34 * dt; b.drop -= b.vy * dt; if (b.drop <= 0) { b.drop = 0; b.vy = 0; b.s.v = -4.2; T.sfx.drop(); this.st.puff(b.x * U, BZ); this.list.forEach(q => { if (q !== b && Math.abs(q.x - b.x) < 0.8) q.s.v = -1.6; }); if (b.land) b.land(); } }
        T.fx.spring(b.s, 1, 360, 15, dt); const y = b.s.x; b.g.scale.set(1 / Math.sqrt(Math.max(0.4, y)), y, 1 / Math.sqrt(Math.max(0.4, y))); b.g.position.y = b.y * U + b.drop;
      }
      if (this.hint) { const k = 0.34 + Math.sin(t * 4) * 0.16; this.hint.h.setOpacity(k); }
    }
    jump() { this.list.forEach(b => setTimeout(() => { b.s.v = 4; }, b.y * 90)); }
  }
  T.sections.build = {
    tokens: false, host: false, world: true,
    async enter(root, ctx, params) {
      if (params.lesson) params.mode = 'copy';
      if (params.mode === 'copy') { T.app.chrome({ home: true, tokens: true }); return copy(root, ctx, params); }
      if (params.mode === 'free') return free(root, ctx, params);
      const sc = el('div', { class: 'screen build-pick' }); root.appendChild(sc);
      const st = await T.Stage.open(ctx, 'meadow', { shift: [0, 0.16] }); if (!st) return T.app.go('menu');
      const y = new Yard(ctx, st); PLANS[5].b.forEach(([k, c, x, h], i) => ctx.timeout(() => y.put(k, c, x, h), 200 + i * 170));
      const big = (cls, ico, t, mode) => el('button', { class: 'mode-big ' + cls, onclick: () => { T.sfx.pop(); T.app.go('build', { mode }); } }, el('div', { class: 'mb-i' }, ico), el('span', {}, t));
      sc.appendChild(el('div', { class: 'mode-row' }, big('c', T.g3d.img('bld3'), 'По картинке', 'copy'), big('f', T.g3d.img('cube_red'), 'Строю сам', 'free')));
      await ctx.w(T.say('Построим по картинке или сам придумаешь?'));
    }
  };
  async function copy(root, ctx, params) {
    const sc = el('div', { class: 'screen build-game' }); root.appendChild(sc);
    const st = await T.Stage.open(ctx, 'meadow', { shift: [0, 0.15], cam: { y: 3.6, z: 11.6, ly: 1.9 } }); if (!st) return T.app.go('menu');
    st.sway = 0.4; const Y = new Yard(ctx, st); let n = 0, last = -1;
    while (true) {
      const max = 2 + T.steps('build_copy', PLANS.length - 2, 2); let i = n === 0 ? max - 1 : T.randInt(0, max - 1); if (i === last) i = (i + 1) % max; last = i; n++;
      const P = PLANS[i]; Y.clear(); st.clear(); sc.innerHTML = '';
      const ghosts = await ctx.w(Promise.all(P.b.map(([k, c, x, y]) => Y.make(k, c, x, y, true))));
      const picture = el('div', { class: 'bp-pic pop-in' }, plan(P)); sc.appendChild(picture);
      const row = el('div', { class: 'choices low blocks' }); sc.appendChild(row);
      await ctx.w(T.say(`Построим! Смотри на картинку: ${T.low(P.name)}.`));
      let q = null;
      for (let j = 0; j < P.b.length; j++) {
        await T.app.checkpoint(ctx, params);
        const [k, c, x, y] = P.b[j], s = T.aba.skill('build_copy'), cnt = Math.max(2, Math.min(4, s.nChoices));
        const G = ghosts[j]; Y.hint = G;
        // отвлекающие: другой цвет, другая форма
        const alt = T.shuffle([...Object.keys(KN).filter(a => a !== k).map(a => [a, c]), ...['red', 'blue', 'yellow', 'green'].filter(a => a !== c).map(a => [k, a])]).slice(0, cnt - 1);
        const opts = T.shuffle([[k, c], ...alt]), cards = opts.map(([a, b]) => { const d = T.ui.pcard(a + '_' + b, {}); d._k = a; d._c = b; return d; }), right = cards.find(d => d._k === k && d._c === c);
        row.innerHTML = ''; cards.forEach((d, z) => { d.style.animationDelay = z * 0.07 + 's'; row.appendChild(d); });
        const nm = T.blockName(k, c), ask = `${k === 'cube' || k === 'tube' ? 'Нужен' : 'Нужна'} ${nm}!`, instruct = () => T.say(ask); if (q) q.remove(); q = T.ui.question(sc, ask, instruct);
        const spot = T.ui.spot(ctx, st, sc, { x: x * U, z: BZ, fly: y * U, height: U * HEI[k], width: U * WID[k] }, 'ghosty'); let b = null;
        await T.aba.trial({
          ctx, skill: 'build_copy', instruct, prompts: () => ({ pulse: [right], arrow: right, hand: right, handTo: spot }), bind: T.ui.taps(cards, d => d === right),
          onCorrect: async () => {
            cards.forEach(d => { if (d !== right) d.classList.add('dim'); }); right.firstChild.style.opacity = 0; T.sfx.whoosh();
            b = await Y.put(k, c, x, y); G.g.visible = false; await new Promise(r => { b.land = r; setTimeout(r, 1500); }); const p = scr(st, x * U, y * U + 0.5, BZ); T.fx.burst(p.x, p.y, 8); await T.sleep(260);
          },
          onWrong: async d => { if (d) { T.fx.nudge(d); await T.say('Это ' + T.blockName(d._k, d._c) + '.'); } },
          reset: () => { if (b) { Y.remove(b); b = null; } G.g.visible = true; right.firstChild.style.opacity = ''; cards.forEach(d => d.classList.remove('dim')); },
          tokenFrom: () => spot
        });
        spot.remove();
      }
      Y.hint = null; ghosts.forEach(g => Y.g.remove(g.g)); if (q) q.remove(); row.innerHTML = '';
      const who = await ctx.w(st.add({ k: T.pick(['bunny', 'panda', 'fox', 'cat', 'elephant']), x: 6, z: 1.6, abs: 1.9 })); T.confetti(40); T.sfx.win(); Y.jump();
      st.go(who, 2.9, 1.6); await ctx.w(T.say(P.ok)); st.act(who, 'dance'); if (P.id === 'rocket') { T.sfx.whoosh(); let v = 0; const f = dt => { v += dt * 5; Y.list.forEach(b => { b.y += v * dt; }); }; st.ticks.push(f); await ctx.sleep(2200); st.ticks.splice(st.ticks.indexOf(f), 1); }
      T.stepUp('build_copy'); await ctx.sleep(1500);
    }
  }
  /** Картинка-образец из снимков блоков */
  function plan(P) {
    const w = Math.max(...P.b.map(b => b[2] + WID[b[0]] / 2)), h = Math.max(...P.b.map(b => b[3])) + 1, S = 100 / Math.max(2 * w, h, 2.4), d = el('div', { class: 'bp-in' });
    P.b.forEach(([k, c, x, y]) => { const s = document.createElement('i'); s.className = 'bk ' + k; const W = WID[k] * S, H = HEI[k] * S; Object.assign(s.style, { left: 50 + x * S - W / 2 + '%', bottom: 4 + y * S * 0.96 + '%', width: W + '%', height: H + '%', '--c': '' }); s.style.setProperty('--c', '#' + T.TOY[c].toString(16).padStart(6, '0')); d.appendChild(s); });
    return d;
  }
  async function free(root, ctx) {
    const sc = el('div', { class: 'screen build-free' }); root.appendChild(sc);
    const st = await T.Stage.open(ctx, 'meadow', { shift: [0, 0.15], cam: { y: 3.9, z: 13, ly: 2.2 } }); if (!st) return T.app.go('menu');
    st.sway = 0.4; const Y = new Yard(ctx, st); let kind = 'cube', col = 'red', busy = false, guests = [];
    // башня растёт — камера плавно отъезжает
    const fit = () => { const h = Math.max(0, ...Y.list.map(b => b.y + 1)) - 3; if (Math.abs(Math.max(0, h) - (Y.far || 0)) < 0.4) return; Y.far = Math.max(0, h); st.camTo({ y: 3.9 + Y.far * 0.5, z: 13 + Y.far * 2.5, ly: 2.2 + Y.far * 0.62 }, 700); };
    const save = () => T.store.kvSet('build', Y.list.map(b => [b.k, b.c, b.x, b.y]));
    const old = await ctx.w(T.store.kvGet('build')); if (old) old.slice(0, 60).forEach(([k, c, x, y], i) => ctx.timeout(() => Y.put(k, c, x, y).then(fit), 60 + i * 60));
    // ------- поднос: формы, цвета, кнопки -------
    const kinds = el('div', { class: 'bf-kinds' }), cols = el('div', { class: 'bf-cols' });
    const drawK = () => { kinds.innerHTML = ''; Object.keys(KN).forEach(k => { const b = el('button', { class: 'bf-k' + (k === kind ? ' sel' : '') }, T.g3d.img(k + '_' + col)); b._k = k; grabbable(b, k); kinds.appendChild(b); }); };
    ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'white'].forEach(c => { const b = el('button', { class: 'bf-c' + (c === col ? ' sel' : ''), style: { '--c': '#' + T.TOY[c].toString(16).padStart(6, '0') }, 'aria-label': c }); b.onclick = () => { col = c; T.$$('.bf-c', cols).forEach(x => x.classList.toggle('sel', x === b)); T.sfx.pop(); drawK(); }; cols.appendChild(b); });
    const place = async e => { const p = groundX(e); if (p == null || busy) return; if (Y.list.length >= 60) { T.say('Ого, как много кубиков! Хватит.'); return; } busy = true; const x = Math.round(p / U * 2) / 2, y = Y.top(x, WID[kind]); if (y > 5.4) { T.sfx.neutral(); busy = false; return; } await Y.put(kind, col, x, y); fit(); guests.forEach(a => st.act(a, 'yes')); busy = false; save(); };
    const vp = new THREE.Plane(new THREE.Vector3(0, 0, 1), -BZ), v = new THREE.Vector3();
    const groundX = e => T.world.active && T.world.ray(e).ray.intersectPlane(vp, v) ? Math.max(-5.2, Math.min(5.2, v.x)) : null;
    /** блок можно и перетащить с подноса, и выбрать касанием */
    function grabbable(b, k) {
      let g = null, s = null;
      b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (er) {} s = { x: e.clientX, y: e.clientY }; kind = k; T.$$('.bf-k', kinds).forEach(x => x.classList.toggle('sel', x === b)); T.sfx.click(); });
      b.addEventListener('pointermove', e => { if (!s) return; if (!g && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 14) { g = b.firstChild.cloneNode(); g.classList.add('st-ghost'); document.body.appendChild(g); } if (g) g.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -60%)`; });
      const up = e => { if (g) { g.remove(); g = null; if (e.type === 'pointerup' && e.clientY < innerHeight * 0.72) place(e); } s = null; }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); ctx.onKill(() => { if (g) g.remove(); });
    }
    const cv = T.world.canvas, tap = e => { const hit = T.world.active && T.world.ray(e).intersectObjects(guests.map(a => a.hit), false)[0]; if (hit) { st.act(hit.object.userData.actor, 'joy'); T.sfx.boingSoft(); return; } place(e); }; cv.addEventListener('pointerdown', tap); ctx.onKill(() => cv.removeEventListener('pointerdown', tap));
    const I = T.STUDIO_ICONS || {};
    const undo = T.ui.round('b-undo', '<svg viewBox="0 0 48 48"><path d="M18 10 L8 20 L18 30 M9 20 H28 Q39 20 39 30 Q39 38 30 38 H20" fill="none" stroke="#4a5b6d" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>', 'Назад', () => { const b = Y.list[Y.list.length - 1]; if (b) { const p = scr(st, b.x * U, b.y * U + 0.5, BZ); T.fx.burst(p.x, p.y, 8); Y.remove(b); fit(); save(); } });
    const wipe = T.ui.round('b-wipe', '<svg viewBox="0 0 48 48"><path d="M24 6 L29 19 L43 19 L32 28 L36 42 L24 33 L12 42 L16 28 L5 19 L19 19Z" fill="#ffd23f" stroke="#e0a414" stroke-width="3" stroke-linejoin="round"/></svg>', 'Заново', () => { if (!Y.list.length) return; T.sfx.whoosh(); Y.list.slice().forEach((b, i) => ctx.timeout(() => { const p = scr(st, b.x * U, b.y * U + 0.5, BZ); T.fx.burst(p.x, p.y, 5); Y.remove(b); if (!Y.list.length) { save(); fit(); } }, i * 35)); });
    const party = T.ui.round('b-party', '', 'Гости', async () => { if (guests.length >= 4) { guests.forEach((a, i) => ctx.timeout(() => st.act(a, 'dance'), i * 150)); T.sfx.win(); return; } const k = T.pick(['bunny', 'panda', 'fox', 'cat', 'elephant', 'dragon', 'penguin', 'dog'].filter(x => !guests.some(a => a.spec.k === x))), left = guests.length % 2 === 0; const a = await st.add({ k, x: left ? -8 : 8, z: 2.2, abs: 1.45 }); guests.push(a); await st.go(a, (left ? -1 : 1) * (2.4 + guests.length * 0.55), 2.3); st.act(a, 'joy'); });
    party.prepend(T.g3d.img('bunny'));
    const tale = T.ui.round('b-tale', I.book || '<svg viewBox="0 0 48 48"><path d="M24 12 Q14 6 5 9 V38 Q14 35 24 41 Q34 35 43 38 V9 Q34 6 24 12Z" fill="#fff" stroke="#fff" stroke-width="2"/><path d="M24 12 V41" stroke="#8258e6" stroke-width="3"/></svg>', 'В историю!', async () => {
      if (!Y.list.length) { T.say('Сначала построй что-нибудь!'); return; }
      const b = await photo(st, Y); if (!b || !ctx.alive) return; await T.stories.addDrawing(b); T.sfx.fanfare(); T.confetti(30); await T.say('Готово! Теперь это есть в твоих историях!');
    });
    sc.append(el('div', { class: 'bf-tray' }, cols, kinds), undo, wipe, party, tale); drawK();
    await ctx.w(T.say('Строй что хочешь! Выбери кубик и нажми на полянку.'));
    await ctx.w(new Promise(() => {}));
  }
  /** Постройка на прозрачном фоне → наклейка для историй */
  async function photo(st, Y) {
    const W = 512, r = T.world.active.api.renderer, sc = new THREE.Scene(); sc.environment = st.api.scene.environment; sc.environmentIntensity = 0.55; T.g3d.lights(sc, { sun: 2.2, hemi: 0.95 });
    const par = Y.g.parent; sc.add(Y.g); const box = new THREE.Box3().setFromObject(Y.g), c = box.getCenter(new THREE.Vector3()), z = box.getSize(new THREE.Vector3()), R = Math.max(z.x, z.y) * 0.56, cam = new THREE.PerspectiveCamera(26, 1, 0.1, 100), D = R / Math.tan(0.2269) + z.z / 2;
    cam.position.set(c.x + D * 0.12, c.y + D * 0.16, c.z + D); cam.lookAt(c);
    const size = r.getSize(new THREE.Vector2()), pr = r.getPixelRatio(), sm = r.shadowMap.enabled; r.setPixelRatio(1); r.setSize(W, W, false); r.setClearColor(0, 0); r.render(sc, cam);
    const cv = document.createElement('canvas'); cv.width = cv.height = W; cv.getContext('2d').drawImage(r.domElement, 0, 0); par.add(Y.g); r.shadowMap.enabled = sm; r.setPixelRatio(pr); r.setSize(size.x, size.y, false);
    return T.stickerOf ? T.stickerOf(cv) : new Promise(q => cv.toBlob(q, 'image/png'));
  }

  // =====================================================================
  //  МУЗЫКАЛЬНАЯ ПОЛЯНКА
  // =====================================================================
  const BAND = [['bunny', 'red'], ['cat', 'orange'], ['chick', 'yellow'], ['fox', 'green'], ['elephant', 'blue'], ['panda', 'purple'], ['pig', 'pink']];
  const INSTR = [['bell', 'Колокольчики'], ['flute', 'Дудочка'], ['drum', 'Барабан'], ['shaker', 'Маракас']];
  const IS = { bell: '<path d="M24 6 Q12 8 12 26 L8 34 H40 L36 26 Q36 8 24 6Z" fill="#ffc93c"/><circle cx="24" cy="39" r="5" fill="#e0a414"/>', flute: '<g transform="rotate(-35 24 24)"><rect x="4" y="19" width="40" height="10" rx="5" fill="#c98d4d"/><circle cx="16" cy="24" r="2.4" fill="#5b3a1a"/><circle cx="24" cy="24" r="2.4" fill="#5b3a1a"/><circle cx="32" cy="24" r="2.4" fill="#5b3a1a"/></g>', drum: '<rect x="7" y="16" width="34" height="23" rx="4" fill="#ff5a5a"/><ellipse cx="24" cy="16" rx="17" ry="6" fill="#fff8ea" stroke="#ffc93c" stroke-width="3"/>', shaker: '<g transform="rotate(35 24 24)"><ellipse cx="24" cy="15" rx="11" ry="13" fill="#5fce6b"/><path d="M14 13 H34" stroke="#fff" stroke-width="3"/><rect x="21" y="27" width="6" height="19" rx="3" fill="#c98d4d"/></g>' };
  T.sections.music = {
    tokens: false, host: false, world: true,
    async enter(root, ctx) {
      const sc = el('div', { class: 'screen music-game' }); root.appendChild(sc);
      const st = await T.Stage.open(ctx, 'meadow', { cam: { y: 4.4, z: 13.2, ly: 1.2 }, shift: [0, 0.06] }); if (!st) return T.app.go('menu');
      st.sway = 0.3; let kind = 'bell', mode = 'free', rec = null, song = await ctx.w(T.store.kvGet('song')) || null, want = null;
      const band = await ctx.w(Promise.all(BAND.map(async ([k, c], i) => {
        const a = (i - 3) / 3, x = a * 4.75, z = 0.9 + Math.abs(a) * 0.9; const pad = await st.add({ k: 'tube_' + c, x, z, s: 1.0, turn: false, r: 0 }); pad.base = 1; pad.h.root.scale.set(1.55, 0.42, 1.55); pad.height = 0.45;
        const h = await st.add({ k, x, z, abs: 1.5, fly: 0, r: -a * 0.35 }); h.liftTo = 0.42; h.lift.x = 0.42; return { h, pad, i };
      })));
      const play = (i, quiet) => { const b = band[i]; T.sfx.note(i, kind); b.pad.sq.v = -5; b.h.sq.v = -3; if (b.h.lift.v < 2) b.h.lift.v = 3.4; const p = st.screen(b.h, b.h.height + 0.4); T.fx.rise(p.x, p.y, 'note', quiet ? 1 : 2, '#' + T.TOY[BAND[i][1]].toString(16).padStart(6, '0')); };
      const cv = T.world.canvas, tap = e => { if (!T.world.active) return; const hit = T.world.ray(e).intersectObjects(st.actors.map(a => a.hit), false)[0]; if (!hit) return; const i = band.findIndex(b => b.h === hit.object.userData.actor || b.pad === hit.object.userData.actor); if (i < 0 || mode === 'show') return; play(i); if (rec) rec.push([performance.now(), i, kind]); if (want) want(i); };
      cv.addEventListener('pointerdown', tap); ctx.onKill(() => cv.removeEventListener('pointerdown', tap));
      // ------- кнопки -------
      const insts = el('div', { class: 'mu-ins' }, INSTR.map(([id, n]) => { const b = el('button', { class: 'mu-i' + (id === kind ? ' sel' : ''), 'aria-label': n, html: `<svg viewBox="0 0 48 48">${IS[id]}</svg>` }); b.onclick = () => { kind = id; T.$$('.mu-i', insts).forEach(x => x.classList.toggle('sel', x === b)); T.sfx.note(2, id); T.say(n); }; return b; }));
      const bar = el('div', { class: 'mu-bar' }); sc.append(insts, bar);
      const btn = (cls, ico, t, fn) => { const b = el('button', { class: 'mu-b ' + cls }, el('i', { html: ico }), el('span', {}, t)); b.onclick = () => { T.sfx.click(); fn(b); }; return b; };
      const REC = '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" fill="#fff"/></svg>', STOP = '<svg viewBox="0 0 48 48"><rect x="11" y="11" width="26" height="26" rx="6" fill="#fff"/></svg>', PLAY = T.art.playWhite(), EAR = '<svg viewBox="0 0 48 48"><path d="M10 26 A14 14 0 1 1 24 40" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M4 22 L10 30 L18 24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      const draw = () => { bar.innerHTML = ''; if (rec) { bar.append(btn('stop', STOP, 'Готово', finish)); return; } if (mode !== 'free') { bar.append(btn('free', T.art.note ? T.art.note() : PLAY, 'Играю сам', () => { mode = 'free'; if (gameCtx) gameCtx.off = true; if (want) want(-1); draw(); })); return; } bar.append(btn('rec', REC, 'Сочинить песенку', start)); if (song) bar.append(btn('play', PLAY, 'Моя песенка', () => replay(song))); bar.append(btn('sim', EAR, 'Повтори за нами', () => { simon().catch(e => { if (!e || !e.isAbort) console.error(e); }); })); };
      const start = () => { rec = []; draw(); sc.classList.add('recording'); T.say('Играй! Я запоминаю.'); };
      const finish = async () => { const r = rec; rec = null; sc.classList.remove('recording'); if (r.length) { const t0 = r[0][0]; song = r.slice(0, 120).map(([t, i, k]) => [Math.round(t - t0), i, k]); T.store.kvSet('song', song); draw(); T.confetti(20); await ctx.w(T.say('Вот твоя песенка!')); await replay(song); } else draw(); };
      const replay = async s => { mode = 'show'; draw(); bar.innerHTML = ''; const k0 = kind; let t = 0; for (const [at, i, k] of s) { const w = Math.min(1600, at - t); t = at; if (w > 0) await ctx.sleep(w); kind = k; play(i); } kind = k0; await ctx.sleep(600); band.forEach((b, i) => setTimeout(() => st.act(b.h, 'dance'), i * 80)); T.sfx.clap(); T.sfx.win(); await ctx.sleep(1800); mode = 'free'; draw(); };
      // ------- «Повтори за нами»: цепочка растёт по одной ноте -------
      let gameCtx = null;
      const simon = async () => {
        const G = gameCtx = { off: false }; mode = 'sim'; draw(); await ctx.w(T.say('Послушай и повтори!'));
        let len = Math.max(1, Math.min(5, 1 + T.steps('music_repeat', 4, 2)));
        while (!G.off) {
          const few = [1, 3, 5], pool = len < 3 ? few : [0, 1, 2, 3, 4, 5, 6], seq = Array.from({ length: len }, () => T.pick(pool)); let errs = 0, ok = false, hints = 0;
          while (!ok && !G.off) {
            mode = 'show'; await ctx.sleep(500); for (const i of seq) { if (G.off) break; play(i); await ctx.sleep(720); } if (G.off) break; mode = 'sim'; T.say('Теперь ты!'); ok = true;
            for (const i of seq) {
              let hop = null; const id = ctx.timeout(() => { hints++; hop = ctx.interval(() => { band[i].h.lift.v = 2.4; band[i].pad.sq.v = -3; }, 900); }, errs ? 1200 : 4200);
              const got = await ctx.w(new Promise(r => { want = r; })); want = null; clearTimeout(id); if (hop) clearInterval(hop);
              if (got < 0) { G.off = true; break; } if (got !== i) { errs++; ok = false; await ctx.sleep(450); T.sfx.neutral(); await ctx.w(T.say('Послушай ещё раз.')); break; }
            }
          }
          if (G.off) break;
          await ctx.sleep(500); T.sfx.win(); band.forEach((b, i) => setTimeout(() => st.act(b.h, 'joy'), i * 60)); T.confetti(18);
          const r = { errors: errs ? 1 : 0, level: hints ? 1 : 0 }; T.aba.record('music_repeat', r); if (!errs) { T.stepUp('music_repeat'); if (len < 5 && !hints) len++; } else if (len > 1) len--;
          await ctx.w(T.say(T.praise())); await ctx.sleep(600);
        }
        want = null; mode = 'free'; draw();
      };
      draw(); await ctx.w(T.say('Музыкальная полянка! Нажимай на зверят.'));
      await ctx.w(new Promise(() => {}));
    }
  };

  // =====================================================================
  //  ДЫШИМ С МИШКОЙ
  // =====================================================================
  T.sections.breath = {
    tokens: false, host: false, world: true,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen breath-game' }); root.appendChild(sc);
      const st = await T.Stage.open(ctx, 'meadow', { cam: { y: 3.2, z: 10.4, ly: 1.7 }, shift: [0, 0.02] }); if (!st) return T.app.go('menu');
      st.sway = 0.5; const T_IN = 3000, T_OUT = 4200, N = 5;
      while (true) {
        sc.innerHTML = ''; st.clear();
        const bear = await ctx.w(st.add({ k: 'panda', x: -1.9, z: 0.8, abs: 3.0, r: 0.25 }));
        const pick = await choose(sc, ctx);
        const ring = el('div', { class: 'br-ring' }, el('i'), el('b', {}, '')); sc.appendChild(ring); const txt = ring.lastChild;
        const dots = el('div', { class: 'br-dots' }, Array.from({ length: N }, () => el('i'))); sc.appendChild(dots);
        // мишка дышит: животик растёт и опускается
        const S = { k: 0, to: 0, ms: 1 }; let thing = null, flames = [];
        if (pick === 'balloon') thing = await ctx.w(st.add({ k: 'balloon', x: 1.7, z: 0.9, s: 1.2, fly: 0.2 }));
        if (pick === 'cake') { thing = await ctx.w(st.add({ k: 'bcake', x: 1.7, z: 1.1, s: 2.1, turn: false, r: 0 })); thing.h.root.traverse(m => { if (/^fl\d/.test(m.name)) flames.push(m); }); }
        const tick = (dt, t) => {
          S.k += Math.sign(S.to - S.k) * Math.min(Math.abs(S.to - S.k), dt * 1000 / S.ms); const e = S.k * S.k * (3 - 2 * S.k);
          bear.h.root.scale.set(bear.size * (1 + e * 0.13), bear.size * (1 + e * 0.05), bear.size * (1 + e * 0.2));
          ring.style.setProperty('--k', e.toFixed(3)); if (pick === 'balloon' && thing && !thing.gone) { const q = thing.size * (0.55 + thing.lvl * 0.16 + e * 0.1); thing.h.root.scale.setScalar(q); }
          flames.forEach((f, i) => { if (f.visible) f.scale.set(1 + Math.sin(t * 9 + i) * 0.1, 1.7 + Math.sin(t * 11 + i * 2) * 0.2 - (S.to === 0 && S.k > 0 ? 0.5 : 0), 1); });
        };
        if (thing) thing.lvl = 0; st.ticks.push(tick);
        await ctx.w(T.say('Подышим вместе с мишкой. Тихо и спокойно.', { rate: 0.88 }));
        for (let i = 0; i < N; i++) {
          txt.textContent = 'Вдох'; ring.classList.remove('out'); S.to = 1; S.ms = T_IN; if (i < 2) T.say('Вдыхаем носиком.', { rate: 0.85 }); await ctx.sleep(T_IN + 350);
          txt.textContent = 'Выдох'; ring.classList.add('out'); S.to = 0; S.ms = T_OUT; T.sfx.exhale && T.sfx.exhale(); if (i < 2) T.say('Выдыхаем ротиком.', { rate: 0.85 });
          if (pick === 'bubbles') for (let j = 0; j < 11; j++) ctx.timeout(() => { const p = st.screen(bear, bear.height * 0.36), u = innerHeight / 100; T.fx.emit({ shape: 'bubble', x: p.x + 9 * u, y: p.y, vx: T.rand(26, 78) * u, vy: T.rand(-20, -3) * u, r: T.rand(2.6, 6.4) * u, c: T.pick(['rgba(120,200,255,.75)', 'rgba(255,150,215,.7)', 'rgba(150,235,170,.7)', 'rgba(255,220,110,.7)', 'rgba(190,160,255,.7)']), life: T.rand(3, 4.2), drag: 0.75, sway: 34 }); }, 150 + j * 300);
          if (pick === 'cake' && flames[i]) ctx.timeout(() => { flames[i].visible = false; const p = st.screen(thing, thing.height * 0.95); T.fx.rise(p.x + (i - 2) * 20, p.y, 'dot', 3, '#e9eef4'); T.sfx.note(4 - i); }, 1500);
          if (pick === 'balloon') { thing.lvl = i + 1; T.sfx.note(i); }
          await ctx.sleep(T_OUT + 500); dots.children[i].classList.add('on'); T.sfx.chime();
        }
        st.ticks.splice(st.ticks.indexOf(tick), 1); ring.remove();
        if (pick === 'balloon') { T.sfx.whoosh(); thing.liftTo = 10; } if (pick === 'cake') { T.sfx.win(); st.act(bear, 'joy'); }
        T.aba.record('breath', { errors: 0, level: 0 }); st.act(bear, 'yes');
        await ctx.w(T.say(pick === 'cake' ? 'Все свечки задули! Стало спокойно и хорошо.' : pick === 'balloon' ? 'Шарик улетел! Стало спокойно и хорошо.' : 'Сколько пузырей! Стало спокойно и хорошо.', { rate: 0.92 }));
        await ctx.sleep(1400); if (params.lesson) { T.app.nextLesson(); return; }
      }
    }
  };
  async function choose(sc, ctx) {
    const mk = (id, m, html, t) => { const c = T.ui.pcard(m, { label: t, html }); c._id = id; return c; };
    const cards = [mk('balloon', 'balloon', null, 'Шарик'), mk('cake', 'bcake', null, 'Свечки'), mk('bubbles', null, '<svg viewBox="0 0 100 100"><g fill="#d6f1ff" stroke="#8fd3f7" stroke-width="3"><circle cx="38" cy="58" r="27"/><circle cx="72" cy="34" r="18"/><circle cx="76" cy="74" r="12"/><circle cx="30" cy="20" r="9"/></g><g fill="#fff"><ellipse cx="28" cy="48" rx="8" ry="5" transform="rotate(-35 28 48)"/><ellipse cx="66" cy="28" rx="5" ry="3" transform="rotate(-35 66 28)"/></g></svg>', 'Пузыри')];
    const row = T.ui.row(cards, 'low'); const q = T.ui.question(sc, 'Что будем надувать?', () => T.say('Шарик, свечки или пузыри?')); sc.appendChild(row); q.querySelector('.txt').textContent = 'Подуем вместе! Что выберешь?';
    T.say('Подуем вместе! Что выберешь?');
    const c = await ctx.w(new Promise(r => cards.forEach(x => x.addEventListener('click', () => r(x))))); T.sfx.pop(); row.remove(); q.remove(); return c._id;
  }
})(window.T);
