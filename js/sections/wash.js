/* «Мойка»: приезжает грязная машинка (или приходит чумазый зверёк) — трём пальцем, грязь смывается,
   летит пена, потом душ и блеск. Сенсорная игра без ошибок; она же — награда (params.reward). */
(function (T) {
  'use strict';
  const el = T.el, THREE = window.THREE;
  const DIRTY = T.WASH = [['*', 'Машинка испачкалась! Помой её!'], ['pig', 'Свинка вся в грязи! Помой её!'], ['firetruck', 'Пожарная машина грязная! Помой её!'], ['elephant', 'Слон испачкался! Помой его!'], ['race', 'Гоночная машина грязная! Помой её!'], ['dog', 'Собака испачкалась! Помой её!'], ['bulldozer', 'Бульдозер в грязи! Помой его!'], ['bus', ''], ['garbage', 'Мусоровоз грязный! Помой его!'], ['panda', 'Панда испачкалась! Помой её!']].filter(x => x[1]);
  if (T.PLACES) T.PLACES.carwash = { name: 'Мойка', loc: 'на мойке', sky: ['#bfeaf7', '#f0fcff'], room: { wall: 0x9fe0f2, floor: 0xd7e6ee, trim: 0xffffff, tiles: true }, props: [] };

  T.sections.wash = {
    tokens: true, host: false, world: true,
    async enter(root, ctx, params) {
      params = params || {};
      const sc = el('div', { class: 'screen washing' }); root.appendChild(sc);
      const st = await T.Stage.open(ctx, 'carwash', { cam: { y: 4.0, z: 11.2, ly: 1.5 } }); if (!st) return T.app.go('menu');
      st.sway = 0.25;
      // круглая площадка и две полосатые щётки
      const G = new THREE.Group(); st.set.add(G); const m = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6 }, o || {}));
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 3.05, 0.16, 56), m(0xf4fbff)); disc.position.set(0, 0.05, 0.6); disc.receiveShadow = true; const rim = new THREE.Mesh(new THREE.TorusGeometry(2.92, 0.07, 10, 60), m(0x3fa2ff)); rim.rotation.x = Math.PI / 2; rim.position.set(0, 0.13, 0.6); G.add(disc, rim);
      const brushes = [-4.6, 4.6].map((x, i) => { const g = new THREE.Group(); for (let j = 0; j < 9; j++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.62 - (j % 2) * 0.12, 0.62 - (j % 2) * 0.12, 0.42, 14), m([0xff6fa1, 0xffffff, 0x3fa2ff][j % 3], { roughness: 0.95 })); d.position.y = 0.4 + j * 0.42; d.castShadow = true; g.add(d); } g.position.set(x, 0, -1.7); G.add(g); return g; });
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 9.4, 16), m(0xb9c7d3, { metalness: 0.4, roughness: 0.3 })); pipe.rotation.z = Math.PI / 2; pipe.position.set(0, 4.5, -1.7); G.add(pipe);
      let bv = 0; st.ticks.push(dt => { brushes.forEach((b, i) => { b.rotation.y += dt * bv * (i ? -1 : 1); }); bv += ((st.busy ? 7 : 0.4) - bv) * Math.min(1, dt * 3); });
      const meter = el('div', { class: 'wash-meter' }, el('i')); sc.appendChild(meter);
      let q = [], n = 0;
      while (true) {
        if (!params.reward) await T.app.checkpoint(ctx, params);
        if (!q.length) q = [DIRTY[0], ...T.shuffle(DIRTY.slice(1))];
        await one(sc, ctx, st, q.shift(), meter, !params.reward, n++);
        const btn = el('button', { class: 'b3d ' + (params.reward ? 'green' : 'yellow') + ' next-big pop-in', html: params.reward ? T.art.next() : T.art.replay() }); sc.appendChild(btn);
        await ctx.w(new Promise(r => btn.addEventListener('click', () => { T.sfx.click(); r(); }, { once: true }))); btn.remove();
        if (params.reward) { T.app.go('choose', params.back || {}); return; }
      }
    }
  };

  async function one(sc, ctx, st, [id, say], meter, giveToken, n) {
    st.clear(); const fill = meter.firstChild; fill.style.width = '0%'; meter.style.opacity = 1;
    const mine = id === '*', c = T.myCar(), k = mine ? c.id : id, isCar = T.M3D[k].kind === 'car', face = isCar ? -0.75 : 0;
    const a = await ctx.w(st.add({ k, c: mine ? c.color : undefined, x: -9, z: 0.6, abs: isCar ? 4.0 : 2.9, r: face })); a.spec.turn = true;
    a.g.rotation.y = 0; const mud = T.mud(a.h, 64); const P = mud.map(o => ({ o, s: o.scale.clone(), hp: 1, foam: 0 })); a.g.rotation.y = a.head;
    if (isCar) T.sfx.engine(1.6); await ctx.w(st.go(a, 0, 0.6, { speed: 7 })); a.moved = false; a.home = face; T.say(say);
    // видимая сторона — та, что повёрнута к камере
    const v = new THREE.Vector3(), nr = new THREE.Vector3(), cam = st.api.camera, foamM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }), foamG = new THREE.SphereGeometry(1, 12, 9), foams = [];
    const seen = p => { p.o.getWorldPosition(v); nr.set(0, 0, 1).transformDirection(p.o.matrixWorld); return nr.dot(cam.position.clone().sub(v).normalize()) > -0.04; };
    let idle = 0, hand = null, turn = 0; const stopHand = () => { if (hand) { hand.stop(); hand = null; } }; ctx.onKill(stopHand);
    await ctx.w(new Promise(done => {
      const cv = T.world.canvas; let down = false, lx = 0, ly = 0, snd = 0, fin = false;
      const left = () => P.filter(p => p.hp > 0).length;
      const rub = (x, y) => {
        if (fin) return; idle = 0; stopHand(); st.busy = true; const R = Math.max(62, innerHeight * 0.095), sp = Math.min(1, Math.hypot(x - lx, y - ly) / 26); let any = false;
        for (const p of P) {
          if (p.hp <= 0 || !seen(p)) continue; p.o.getWorldPosition(v); v.project(cam); const X = (v.x + 1) / 2 * innerWidth, Y = (1 - v.y) / 2 * innerHeight; if (Math.hypot(X - x, Y - y) > R) continue; any = true;
          p.hp -= 0.12 + sp * 0.28; const h = Math.max(0, p.hp); p.o.scale.copy(p.s).multiplyScalar(Math.max(0.001, 0.35 + h * 0.65)); if (p.hp <= 0) { p.o.visible = false; T.fx.emit({ shape: 'dot', x: X, y: Y, vx: T.rand(-80, 80), vy: -60, r: 8, c: '#8a5a34', gr: 700, life: 0.7 }); }
          if (foams.length < 46 && Math.random() < 0.3) { const f = new THREE.Mesh(foamG, foamM); const s = p.s.x * T.rand(0.55, 1.1); f.scale.set(s, s, s); f.position.copy(p.o.position).add(new THREE.Vector3(T.rand(-0.04, 0.04), T.rand(-0.02, 0.05), T.rand(-0.04, 0.04))); a.h.root.add(f); foams.push(f); }
        }
        if (sp > 0.1) for (let i = 0; i < 2; i++) T.fx.emit({ shape: 'dot', x: x + T.rand(-28, 28), y: y + T.rand(-22, 22), vx: T.rand(-40, 40), vy: T.rand(-90, -20), r: T.rand(6, 17), c: T.pick(['#ffffff', '#e3f6ff', '#ffe9f4']), a: 0.85, life: T.rand(0.6, 1.2), sway: 24 });
        const now = performance.now(); if (now - snd > 130 && sp > 0.08) { snd = now; T.sfx.bubble(); if (any) a.sq.v += 0.5; } lx = x; ly = y; const k = 1 - left() / P.length; fill.style.width = Math.min(100, k / 0.94 * 100) + '%';
      };
      const dn = e => { down = true; lx = e.clientX; ly = e.clientY; rub(e.clientX, e.clientY); try { cv.setPointerCapture(e.pointerId); } catch (er) {} }, mv = e => { if (down) rub(e.clientX, e.clientY); }, up = () => { down = false; st.busy = false; };
      const evs = [['pointerdown', dn], ['pointermove', mv], ['pointerup', up], ['pointercancel', up]]; evs.forEach(([q, f]) => cv.addEventListener(q, f)); const off = () => evs.forEach(([q, f]) => cv.removeEventListener(q, f)); ctx.onKill(off);
      const watch = ctx.interval(() => {
        idle += 250; if (fin) return; const l = left();
        if (l <= P.length * 0.05 || turn > 6) { fin = true; clearInterval(watch); off(); stopHand(); st.busy = false; P.forEach(p => { p.o.visible = false; p.hp = 0; }); fill.style.width = '100%'; done(); return; }
        // с этой стороны чисто — сама поворачивается другим боком
        if (P.filter(p => p.hp > 0 && seen(p)).length <= 1 && idle >= 250) { turn++; a.home += Math.PI * 0.62; a.faceTo = a.home; a.idleT = 1; T.sfx.whoosh(); if (turn === 1 && n === 0) T.say('А теперь с другой стороны!'); idle = -900; return; }
        if (idle >= 4500) { idle = -1500; const p = P.find(q => q.hp > 0 && seen(q)); if (p) { p.o.getWorldPosition(v); v.project(cam); const X = (v.x + 1) / 2 * innerWidth, Y = (1 - v.y) / 2 * innerHeight; stopHand(); hand = T.ui.guide([[-60, 0], [60, -12], [-60, -24], [60, -36]].map(([x, y]) => ({ x: X + x, y: Y + y })), 1900); } }
      }, 250);
    }));
    // душ смывает пену
    st.fx('rain', true); T.sfx.exhale(); st.busy = true; for (let i = 0; i < 14; i++) { await ctx.sleep(110); foams.splice(0, 4).forEach(f => a.h.root.remove(f)); T.sfx.bubble(); } foams.splice(0).forEach(f => a.h.root.remove(f)); st.fx('rain', false); st.busy = false;
    a.home = face + (isCar ? Math.PI * 2 * Math.round((a.home - face) / (Math.PI * 2)) : 0); a.spin = 1; T.sfx.tada(); T.confetti(30); meter.style.opacity = 0; st.act(a, 'joy');
    for (let i = 0; i < 9; i++) ctx.timeout(() => { const p = st.screen(a, a.height * T.rand(0.25, 0.95)); T.fx.emit({ shape: 'twinkle', x: p.x + T.rand(-130, 130), y: p.y, r: T.rand(14, 26), c: '#ffffff', life: 0.7, vr: 2 }); T.sfx.sparkleS(); }, 250 + i * 170);
    await ctx.w(T.say(T.pick(['Как чисто! Молодец!', 'Блестит! Ура!', 'Чисто-чисто! Вот это работа!'])));
    if (giveToken) { const p = st.screen(a), h = el('div', { style: { position: 'absolute', left: p.x + 'px', top: p.y + 'px', width: '1px', height: '1px' } }); sc.appendChild(h); await ctx.w(T.tokens.add(h)); h.remove(); }
  }
})(window.T);
