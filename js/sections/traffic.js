/* «Светофор» — стоп / иди и ожидание на живой 3D-улице.
   Держи палец на педали — едем. Красный — отпусти: через дорогу идут зверята, и мы их ждём.
   Ожидание растёт понемногу: 2 → 5 → 10 секунд. Навыки: traffic_go, traffic_stop, traffic_wait. */
(function (T) {
  'use strict';
  const el = T.el;
  const WAITS = [2, 5, 10];
  const WALK = [['chick', 'Цыплёнок'], ['cat', 'Киска'], ['dog', 'Собачка'], ['bunny', 'Зайчик'], ['pig', 'Свинка'], ['penguin', 'Пингвин'], ['fox', 'Лисичка']];
  if (T.PLACES) T.PLACES.street = { name: 'Улица', loc: 'на улице', sky: ['#61b3ee', '#e9f4ff'], ground: 0x9fdc88, clouds: 3, road: true, hills: [[-11, -17, 9, 3.6, 0xa5e07c], [3, -20, 13, 4.4, 0x93d673], [14, -17, 9, 3.2, 0xa5e07c]], props: [] };

  T.sections.traffic = {
    tokens: true, host: false, world: true,
    async enter(root, ctx, params) {
      params = params || {};
      const THREE = window.THREE;
      const sc = el('div', { class: 'screen street' }); root.appendChild(sc);
      const st = await T.Stage.open(ctx, 'street', { cam: { x: 0.6, y: 3.9, z: 12.8, lx: 0.6, ly: 1.35 }, shift: [0, 0.05] }); if (!st) return T.app.go('menu');
      st.sway = 0.4; const RZ = 1.0, CX = -2.1;
      // ---- улица едет мимо: дома, деревья, цветы по кругу ----
      const SPAN = 40, row = [], G = new THREE.Group(); st.api.scene.add(G);
      const line = [['house1', 4.6, -3.6], ['treeOak', 4.0, -3.0], ['house3', 5.0, -3.8], ['bush', 1.3, -2.2], ['treeFat', 3.6, -3.2], ['house5', 4.8, -3.7], ['tree', 3.8, -2.9], ['house2', 5.2, -3.8], ['bush', 1.4, -2.3], ['treeOak', 4.4, -3.3], ['house4', 4.8, -3.6], ['tree', 3.6, -3.0]];
      const near = [['flowerR', 0.6, 3.9], ['flowerY', 0.6, 4.1], ['bushS', 0.9, 4.0], ['flowerP', 0.6, 3.8], ['flowerR', 0.6, 4.2], ['bushS', 0.9, 4.1], ['flowerY', 0.6, 3.9]];
      const plant = async (list, span) => Promise.all(list.map(async ([m, s, z], i) => { const h = await T.g3d.make(m, { anim: false }).catch(() => null); if (!h) return; h.root.scale.setScalar(s); G.add(h.root); row.push({ o: h.root, x: i * span / list.length, z, span }); }));
      await ctx.w(Promise.all([plant(line, SPAN), plant(near, SPAN)]));
      // разметка едет вместе с дорогой
      const dash = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.3, 0.16), new THREE.MeshStandardMaterial({ color: 0xffffff }), 17), o = new THREE.Object3D(); G.add(dash); dash.frustumCulled = false; dash.receiveShadow = true;
      const cover = new THREE.Mesh(new THREE.PlaneGeometry(70, 0.3), new THREE.MeshStandardMaterial({ color: 0x6e7784, roughness: 0.95 })); cover.rotation.x = -Math.PI / 2; cover.position.set(0, 0.014, RZ); cover.receiveShadow = true; G.add(cover);
      // перекрёсток: светофор + «зебра»
      const cross = new THREE.Group(); G.add(cross); const lamp = await ctx.w(T.g3d.make('light3', { anim: false })); lamp.root.scale.setScalar(4.1); lamp.root.position.set(0.2, 0, -1.55); lamp.root.rotation.y = -0.18; cross.add(lamp.root); lamp.root.traverse(m => { if (m.isMesh) m.castShadow = true; });
      for (let i = 0; i < 6; i++) { const z = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.32), new THREE.MeshStandardMaterial({ color: 0xffffff })); z.rotation.x = -Math.PI / 2; z.position.set(0, 0.02, -0.45 + i * 0.58); z.receiveShadow = true; cross.add(z); }
      const c = T.myCar(), car = await ctx.w(st.add({ k: c.id, c: c.color, x: CX, z: RZ + 0.1, abs: 2.7, r: Math.PI / 2 - 0.12 }));
      const lead = el('div', { class: 'tl-spot' }), pedal = el('button', { class: 'pedal', 'aria-label': 'Ехать', html: T.art.next() + '<span>Ехать</span>' });
      const wait = el('div', { class: 'wait-bar hidden' }, el('div', {}, 'Ждём, пока зверята перейдут'), el('div', { class: 'track' }, el('div', { class: 'fill' }))), fill = wait.querySelector('.fill');
      sc.append(lead, pedal, wait);

      let holding = false;
      pedal.addEventListener('pointerdown', e => { e.preventDefault(); holding = true; pedal.classList.add('down'); try { pedal.setPointerCapture(e.pointerId); } catch (er) {} });
      ['pointerup', 'pointercancel'].forEach(ev => pedal.addEventListener(ev, () => { holding = false; pedal.classList.remove('down'); }));

      let dist = 0, speed = 0, stopAt = 0, brake = true, crossAt = 3.1; const GAP = 3.1;   // GAP: от машины до «зебры»
      const eng = T.sfx.engineLoop(); ctx.onKill(() => eng.stop());
      let color = 'green'; const light = k => { color = k; T.setLight(lamp, k); }; light('red');
      const v = new THREE.Vector3();
      const tick = dt => {
        const left = stopAt - dist; let want = holding && !(brake && left <= 0.02) ? 6.2 : 0;
        if (brake) { if (color !== 'green' && left > 0.02) want = Math.max(want, Math.min(2.2, left * 1.6)); want = Math.min(want, Math.max(0, left * 2.1)); }   // сама плавно доезжает до линии
        speed += (want - speed) * Math.min(1, dt * (want < speed ? 5.5 : 2.6)); if (speed < 0.02) speed = 0; if (brake && left < 0.03) speed = 0;
        const d = speed * dt; dist += d; eng.set(Math.min(1, speed / 6));
        car.h.wheels.forEach(w => { w.rotation.x += d * 1.7; }); if (speed > 0.5) car.sq.v += Math.sin(dist * 5) * dt * 5;
        for (const p of row) { let x = (p.x - dist) % p.span; if (x < -p.span / 2) x += p.span; if (x > p.span / 2) x -= p.span; p.o.position.set(x, 0, p.z); }
        const k = dist % 2.6; for (let i = 0; i < 17; i++) { o.position.set(-20.8 + i * 2.6 - k, 0.017, RZ); o.rotation.x = -Math.PI / 2; o.updateMatrix(); dash.setMatrixAt(i, o.matrix); } dash.instanceMatrix.needsUpdate = true;
        cross.position.x = CX + crossAt - dist; cross.visible = Math.abs(cross.position.x) < 16;
        if (speed > 3 && Math.random() < dt * 9) { const q = st.screen(car, 0.2); T.fx.emit({ shape: 'dot', x: q.x - 110, y: q.y + 14, vx: -120, vy: T.rand(-40, -10), r: T.rand(5, 10), c: '#ffffff', a: 0.55, life: 0.6 }); }
        v.set(cross.position.x + 0.2, 3.1, -1.5).project(st.api.camera); lead.style.left = (v.x + 1) / 2 * innerWidth + 'px'; lead.style.top = (1 - v.y) / 2 * innerHeight + 'px';
      };
      st.ticks.push(tick); tick(0.01);
      const until = f => ctx.w(new Promise(r => { const i = ctx.interval(() => { if (f()) { clearInterval(i); r(); } }, 60); }));
      const hold = want => respond => { const i = setInterval(() => { if (holding === want) respond(true, want ? pedal : lead); }, 80); return () => clearInterval(i); };

      await ctx.sleep(500);
      while (true) {
        await T.app.checkpoint(ctx, params);
        // ===== ЗЕЛЁНЫЙ =====
        light('green'); T.sfx.chime(); brake = false;
        await T.aba.trial({
          ctx, skill: 'traffic_go', noToken: true, repeatAfterAuto: false, instruct: () => T.say('Зелёный! Поехали! Нажми и держи.'),
          prompts: () => ({ pulse: [pedal], arrow: pedal, hand: pedal }), bind: hold(true), autoDo: async () => {}, onCorrect: async () => { T.sfx.beep(); car.sq.v = -2; }
        });
        // едем: следующий светофор появляется, когда проехали достаточно
        const from = dist, need = T.rand(11, 17); let idle = 0;
        await until(() => { if (!holding) idle += 60; return dist - from > need || (idle > 9000 && dist - from > 3); });
        crossAt = dist + 17; stopAt = crossAt - GAP; light('green');
        await until(() => { if (!holding) idle += 60; if (idle > 9000 && !holding) dist += 0.05; return stopAt - dist < 9.5; });
        // ===== ЖЁЛТЫЙ → КРАСНЫЙ =====
        brake = true; light('yellow'); T.sfx.tick(1); await until(() => stopAt - dist < 5.2 || (!holding && stopAt - dist < 9)); light('red');
        await T.aba.trial({
          ctx, skill: 'traffic_stop', repeatAfterAuto: false, instruct: () => T.say('Красный! Стоп! Убери пальчик.'),
          prompts: () => ({ pulse: [lead], arrow: lead, hand: pedal }), bind: hold(false), autoDo: async () => {}, onCorrect: async () => { await Promise.race([new Promise(r => { const i = ctx.interval(() => { if (stopAt - dist < 0.05) { clearInterval(i); r(); } }, 60); }), T.sleep(5000)]); T.sfx.beep(); }, tokenFrom: () => lead
        });
        // ===== ЖДЁМ: зверята переходят дорогу =====
        const ws = T.aba.skill('traffic_wait'), secs = WAITS[Math.max(0, Math.min(WAITS.length - 1, ws.waitIdx || 0))];
        wait.classList.remove('hidden'); fill.style.width = '0%';
        const who = T.shuffle([...WALK]).slice(0, secs > 5 ? 3 : secs > 2 ? 2 : 1), X = CX + crossAt - dist;
        const team = await ctx.w(Promise.all(who.map(([k], i) => st.add({ k, x: X, z: -2.4 - i * 1.25, abs: 1.15, r: 0 }))));
        T.say(who.length > 1 ? 'Ждём. Зверята переходят дорогу.' : who[0][1] + ' переходит дорогу. Ждём.');
        const total = (secs + 1.4) * 1000, zEnd = 4.6; team.forEach((a, i) => { a.idleT = 0; a.speed = (zEnd + 2.4 + i * 1.25) / (total / 1000 - 0.2); a.tz = zEnd + (i % 2) * 0.4; a.steps = 1; });
        let t = 0, inter = 0, was = false;
        while (t < total) {
          await ctx.sleep(100);
          if (holding) { if (!was) { inter++; T.say('Ждём…'); team.forEach(a => { a.tz = a.z; }); } was = true; continue; }   // полоска ждёт вместе с нами
          if (was) team.forEach((a, i) => { a.tz = zEnd + (i % 2) * 0.4; }); was = false; t += 100; fill.style.width = Math.min(100, t / total * 100) + '%';
          if (t % 600 === 0) T.sfx.step();
        }
        wait.classList.add('hidden'); team.forEach(a => { a.home = 0; st.act(a, 'joy'); });
        const r = { errors: inter ? 1 : 0, level: 0 }; T.aba.record('traffic_wait', r);
        if (!inter) { ws.waitRun = (ws.waitRun || 0) + 1; ws.waitFail = 0; if (ws.waitRun >= 3 && (ws.waitIdx || 0) < WAITS.length - 1) { ws.waitIdx = (ws.waitIdx || 0) + 1; ws.waitRun = 0; } }
        else { ws.waitFail = (ws.waitFail || 0) + 1; ws.waitRun = 0; if (ws.waitFail >= 2 && ws.waitIdx > 0) { ws.waitIdx--; ws.waitFail = 0; } }
        T.saveProgress(); await ctx.w(T.say(T.settings.gender === 'girl' ? 'Перешли! Ты хорошо подождала!' : 'Перешли! Ты хорошо подождал!'));
        await ctx.w(T.aba.reinforce('traffic_wait', r, lead)); team.forEach(a => { a.tz = 9; a.speed = 3; }); ctx.timeout(() => team.forEach(a => st.remove(a)), 1500); await ctx.sleep(500);
      }
    }
  };
})(window.T);
