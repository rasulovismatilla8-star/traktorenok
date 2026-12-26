/* «Поле» — свободная 3D-игра и награда: пахать, сеять, собирать урожай, катать тюки сена.
   Трактор едет за пальцем; что посеяли — растёт прямо на глазах. */
(function (T) {
  'use strict';
  const el = T.el, THREE = window.THREE;
  if (!THREE) return;
  const M = T.M3D, std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o || {}));
  const at = (g, x, y, z, rx, rz) => { if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x || 0, y || 0, z || 0); return g; };
  /** Склеить простые формы в одну: сотни растений рисуются одним махом */
  function merge(list) {
    const P = [], N = []; list.forEach(g => { const q = g.index ? g.toNonIndexed() : g; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g;
  }
  const bale = () => at(new THREE.CylinderGeometry(0.42, 0.42, 0.62, 22), 0, 0.42, 0, 0, Math.PI / 2);
  M.hay3 = { p: 'own/hay3', kind: 'prop', name: 'Сено', build() { const g = new THREE.Group(); g.add(new THREE.Mesh(bale(), std(0xf0c84a))); [-0.18, 0.18].forEach(x => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.425, 0.02, 8, 28), std(0xd49a22)); t.rotation.y = Math.PI / 2; t.position.set(x, 0.42, 0); g.add(t); }); return g; } };
  const furrows = () => merge([0, 1, 2].map(i => at(new THREE.CapsuleGeometry(0.11, 0.74, 3, 8), 0, 0.03, -0.3 + i * 0.3, 0, Math.PI / 2)));
  M.soil3 = { p: 'own/soil3', kind: 'prop', name: 'Земля', build() { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(1, 0.16, 1), std(0x9a6b3d)), f = new THREE.Mesh(furrows(), std(0x845832)); b.position.y = 0.08; f.position.y = 0.15; g.add(b, f); return g; } };

  // состояния клетки: 0 трава, 1 вспахано, 2 семена, 3 росток, 4 пшеница, 5 стерня, 6 тюк
  const TOOLS = [
    { id: 'plow', from: [0, 5], to: 1, m: 'soil3', say: 'Пашем!' }, { id: 'seed', from: [1], to: 2, m: 'seed3', say: 'Сеем!' },
    { id: 'harvest', from: [4], to: 5, m: 'wheat', say: 'Собираем урожай!' }, { id: 'hay', from: [5], to: 6, m: 'hay3', say: 'Делаем сено!' }
  ];
  if (T.PLACES) T.PLACES.farmland = { name: 'Поле', loc: 'в поле', sky: ['#5fbcf6', '#fff0d2'], ground: 0x8fd76a, clouds: 2, hills: [], props: [['house2', -7.6, -5.4, 4.6, 0.4], ['treeOak', 7.6, -5.2, 4.4], ['treeFat', -3.4, -6.6, 3.8], ['tree', 3.2, -6.4, 3.8], ['fence', -1.8, -5.0, 1.7], ['fence', 0, -5.0, 1.7], ['fence', 1.8, -5.0, 1.7], ['pumpkin', 6.6, -3.9, 0.9], ['pumpkin', 5.7, -4.1, 0.7]] };

  T.sections.field = {
    host: false, world: true,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen fieldgame' }); root.appendChild(sc);
      const st = await T.Stage.open(ctx, 'farmland', { cam: { y: 9.8, z: 10.4, ly: 0, lz: 0.2 }, shift: [0, -0.03] }); if (!st) return T.app.go('menu');
      st.sway = 0.2;
      const tools = el('div', { class: 'ftools' }), count = el('div', { class: 'fcount' }, T.g3d.img('wheat'), el('span', {}, '0')); sc.append(tools, count); let tool = TOOLS[0];
      TOOLS.forEach(t => { const b = el('button', { class: 'ft' + (t === tool ? ' sel' : ''), 'aria-label': t.say }, T.g3d.img(t.m)); b.onclick = () => { tool = t; T.$$('.ft', tools).forEach(x => x.classList.toggle('sel', x === b)); T.sfx.pop(); T.say(t.say); }; t.b = b; tools.appendChild(b); });

      // ---- поле из клеток ----
      const C = 15, R = 8, S = 0.82, X0 = -(C - 1) / 2 * S, Z0 = -2.9, N = C * R, cell = new Uint8Array(N), born = new Float32Array(N), grow = new Float32Array(N).fill(1), jit = Array.from({ length: N }, () => [T.rand(-0.06, 0.06), T.rand(0, 6.28), T.rand(0.88, 1.15)]);
      const G = new THREE.Group(); st.api.scene.add(G); const inst = (geo, mat, cast) => { const m = new THREE.InstancedMesh(geo, mat, N); m.castShadow = !!cast; m.receiveShadow = true; m.frustumCulled = false; G.add(m); return m; };
      const soil = inst(new THREE.BoxGeometry(S * 1.005, 0.08, S * 1.005), std(0x9a6b3d)), rows = inst(furrows().scale(S, S, S), std(0x845832)), stub = inst(merge(Array.from({ length: 7 }, (_, i) => at(new THREE.CylinderGeometry(0.02, 0.025, 0.14, 5), Math.cos(i * 2.4) * 0.26, 0.11, Math.sin(i * 2.4) * 0.26))), std(0xe8c65a));
      const seeds = inst(merge(Array.from({ length: 6 }, (_, i) => at(new THREE.SphereGeometry(0.05, 7, 5), -0.26 + (i % 3) * 0.26, 0.17, i < 3 ? -0.15 : 0.15))), std(0xffe6a0));
      const spr = inst(merge([[-0.2, -0.15], [0.2, -0.1], [0, 0.18], [-0.24, 0.24], [0.25, 0.25]].flatMap(([x, z]) => [at(new THREE.ConeGeometry(0.05, 0.26, 5), x - 0.04, 0.2, z, 0, 0.45), at(new THREE.ConeGeometry(0.05, 0.26, 5), x + 0.04, 0.2, z, 0, -0.45)])), std(0x59c94f), true);
      const ear = [], stem = []; for (let i = 0; i < 9; i++) { const x = -0.27 + (i % 3) * 0.27 + ((i * 37) % 7) * 0.012, z = -0.27 + Math.floor(i / 3) * 0.27; stem.push(at(new THREE.CylinderGeometry(0.018, 0.022, 0.62, 5), x, 0.35, z)); ear.push(at(new THREE.SphereGeometry(0.075, 7, 6).scale(1, 2.1, 1), x, 0.72, z)); }
      const wStem = inst(merge(stem), std(0xd9b344)), wEar = inst(merge(ear), std(0xf7c531), true), hay = inst(bale(), std(0xf0c84a), true);
      const zero = new THREE.Matrix4().makeScale(0, 0, 0), o = new THREE.Object3D(), dirty = new Set();
      const show = (m, i, on, y, rot, sc2) => { if (!on) { m.setMatrixAt(i, zero); return; } o.position.set(X0 + (i % C) * S, y || 0, Z0 + Math.floor(i / C) * S); o.rotation.set(0, rot || 0, 0); if (typeof sc2 === 'number' || sc2 == null) o.scale.setScalar(sc2 == null ? 1 : sc2); else o.scale.set(...sc2); o.updateMatrix(); m.setMatrixAt(i, o.matrix); };
      const paint = i => { const v = cell[i], [j, r, s] = jit[i], g = grow[i]; show(soil, i, v > 0); show(rows, i, v === 1 || v === 2 || v === 3, 0.03); show(stub, i, v === 5 || v === 6, 0, r); show(seeds, i, v === 2, 0, 0, g); show(spr, i, v === 3, 0, r, [s, s * g, s]); show(wStem, i, v === 4, 0, j, [1, s * g, 1]); show(wEar, i, v === 4, 0, j, [1, s * g, 1]); show(hay, i, v === 6, 0, r, g * 1.05); };
      const all = [soil, rows, stub, seeds, spr, wStem, wEar, hay], flush = () => all.forEach(m => { m.instanceMatrix.needsUpdate = true; });
      // сразу есть что собрать: готовая полоска пшеницы
      for (let i = 0; i < N; i++) { const c = i % C, r = Math.floor(i / C); if (c > 9 && r > 1 && r < 6) cell[i] = 4; else if (c > 5 && c <= 9 && r > 1 && r < 6) cell[i] = 1; paint(i); } flush();

      const car = await ctx.w(st.add({ k: 'tractor', c: T.settings.carColor || 'red', x: -3.4, z: 0.6, abs: 2.05, r: 1.2 })); car.moved = true;
      const goal = { x: -3.4, z: 0.6 }; let down = false, vel = 0, harvested = 0, snd = 0, idle = 0, guide = null, told = {};
      const eng = T.sfx.engineLoop(); ctx.onKill(() => { eng.stop(); if (guide) guide.stop(); }); const cv = T.world.canvas, pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v = new THREE.Vector3();
      const aim = e => { if (T.world.active && T.world.ray(e).ray.intersectPlane(pl, v)) { goal.x = Math.max(-5.9, Math.min(5.9, v.x)); goal.z = Math.max(-3.1, Math.min(3.3, v.z)); idle = 0; if (guide) { guide.stop(); guide = null; } } };
      const evs = [['pointerdown', e => { down = true; aim(e); try { cv.setPointerCapture(e.pointerId); } catch (er) {} }], ['pointermove', e => { if (down) aim(e); }], ['pointerup', () => { down = false; }], ['pointercancel', () => { down = false; }]]; evs.forEach(([k, f]) => cv.addEventListener(k, f)); ctx.onKill(() => evs.forEach(([k, f]) => cv.removeEventListener(k, f)));
      const work = () => {
        let hit = 0; for (let i = 0; i < N; i++) { const x = X0 + (i % C) * S, z = Z0 + Math.floor(i / C) * S; if (Math.hypot(x - car.x, z - car.z) > 0.92 || !tool.from.includes(cell[i])) continue; cell[i] = tool.to; born[i] = 0; grow[i] = 0.05; dirty.add(i); hit++; if (tool.id === 'harvest') harvested++; }
        if (!hit) return; if (tool.id === 'harvest') { count.lastChild.textContent = harvested; T.fx.plop(count, 0.5); }
        if (performance.now() - snd > 130) { snd = performance.now(); if (tool.id === 'plow') T.sfx.step(); else if (tool.id === 'harvest') { T.sfx.note(harvested % 8); } else T.sfx.pop(); }
        const p = st.screen(car, 0.4); for (let i = 0; i < 3; i++) T.fx.emit({ shape: tool.id === 'harvest' ? 'twinkle' : 'dot', x: p.x + T.rand(-40, 40), y: p.y + 10, vx: T.rand(-90, 90), vy: T.rand(-200, -80), gr: 520, r: T.rand(4, 9), c: tool.id === 'plow' ? '#8a5a34' : '#ffd23f', life: 0.7 });
      };
      st.ticks.push((dt, t) => {
        const dx = goal.x - car.x, dz = goal.z - car.z, d = Math.hypot(dx, dz), want = d > 0.12 ? Math.min(5.4, d * 3.4) : 0; vel += (want - vel) * Math.min(1, dt * 7);
        if (vel > 0.05 && d > 0.05) { const a = Math.atan2(dx, dz), q = Math.atan2(Math.sin(a - car.head), Math.cos(a - car.head)); car.head += q * Math.min(1, dt * 7); const k = Math.max(0.25, Math.cos(q)); car.x += dx / d * Math.min(d, vel * dt * k); car.z += dz / d * Math.min(d, vel * dt * k); car.h.wheels.forEach(w => { w.rotation.x += vel * dt * 1.6; }); work(); }
        car.tx = car.x; car.tz = car.z; car.faceTo = null; car.idleT = 0; eng.set(Math.min(1, vel / 5));
        // рост: семена → росток (3 с) → пшеница (ещё 5 с)
        for (let i = 0; i < N; i++) { const c = cell[i]; if (!c) continue; if (grow[i] < 1) { grow[i] = Math.min(1, grow[i] + dt * (c === 4 ? 0.8 : 2.6)); dirty.add(i); } if (c === 2 || c === 3) { born[i] += dt; if (born[i] > (c === 2 ? 3 : 5) + jit[i][1] * 0.18) { cell[i] = c + 1; born[i] = 0; grow[i] = 0.12; dirty.add(i); } } }
        if (dirty.size) { dirty.forEach(paint); dirty.clear(); flush(); }
        wEar.position.x = Math.sin(t * 1.3) * 0.025; idle += dt;
        if (idle > 6 && !down) { idle = -4; const c = [...Array(N).keys()].filter(i => tool.from.includes(cell[i])); if (c.length) { const i = c[Math.floor(c.length / 2)], w = new THREE.Vector3(X0 + (i % C) * S, 0.2, Z0 + Math.floor(i / C) * S).project(st.api.camera), p = st.screen(car); guide = T.ui.guide([p, { x: (w.x + 1) / 2 * innerWidth, y: (1 - w.y) / 2 * innerHeight }], 1700); } else { const nx = TOOLS.find(q => [...cell].some(c2 => q.from.includes(c2))); if (nx && !told[nx.id]) { told[nx.id] = 1; T.fx.plop(nx.b, 1.4); } else if (nx) T.fx.plop(nx.b, 1); told = {}; } }
      });
      T.music.start();
      await ctx.w(T.say('Поле! Веди пальчиком, и трактор поедет.'));
      if (params.reward) {
        // награда по времени: предупредили — мягко закончили
        const ms = Math.max(1, T.settings.rewardMin || 2) * 60000; await ctx.sleep(Math.max(5000, ms - 30000));
        await ctx.w(T.say('Ещё чуть-чуть поиграем, и поедем дальше.')); await ctx.sleep(30000); await ctx.w(T.say('Трактор отдохнул! Поехали дальше.')); await ctx.sleep(800); T.app.go(params.back || 'choose');
      }
    }
  };
})(window.T);
