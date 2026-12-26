/* «Режиссёр»: читает короткий сценарий и разыгрывает его на 3D-сцене (мультики, истории «про меня»).
   Каждая строка — одно действие:
     @ place [night]           сменить место (страница переворачивается)
     + id model x z [mood] [d=наряд s=размер r=поворот c=цвет fly=высота]
     - id                      герой уходит
     : Текст                   говорит рассказчик
     id> Текст                 говорит герой
     id -> x z [speed]         идёт (ждём);  & в начале строки — не ждать
     id ! joy|jump|dance|yes|no|sit|stand|spin|eat|beep|wave|sleep
     id ~ mood                 чувство в облачке; «-» убрать
     fx kind on|off · night · day · wait ms · sfx имя · look id [k] · wide [ms]
     ? id Текст                просим ребёнка нажать на героя (сам продолжит, если не нажали)
   Строкой может быть и функция: async (D) => {} */
(function (T) {
  'use strict';
  const el = T.el, THREE = window.THREE;

  // ---------------- Светофор и грязь — общие для мультиков и игр ----------------
  if (THREE) {
    const M = T.M3D, std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5 }, o || {}));
    M.light3 = { p: 'own/light3', kind: 'prop', name: 'Светофор', build() {
      const g = new THREE.Group(), add = (geo, m, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); g.add(q); return q; };
      add(new THREE.CylinderGeometry(0.09, 0.11, 1.5, 18), std(0x5b6b7c), 0, 0.75, 0); add(new THREE.CylinderGeometry(0.34, 0.4, 0.14, 24), std(0x4a5868), 0, 0.07, 0);
      add(new THREE.RoundedBoxGeometry(0.78, 2.0, 0.5, 5, 0.16), std(0x333f4d), 0, 2.45, 0);
      [['L_red', 0x5a2622, 3.07], ['L_yellow', 0x5c4a1c, 2.45], ['L_green', 0x1f4a2c, 1.83]].forEach(([n, c, y]) => { const b = add(new THREE.SphereGeometry(0.25, 28, 20), std(c, { roughness: 0.25 }), 0, y, 0.2); b.name = n; const v = add(new THREE.CylinderGeometry(0.31, 0.31, 0.24, 28, 1, true, Math.PI * 0.5, Math.PI), std(0x26303b, { side: THREE.DoubleSide }), 0, y, 0.33); v.rotation.x = Math.PI / 2; v.rotation.y = 0; });
      return g;
    } };
    const LC = { L_red: [0x5a2622, 0xff3b30], L_yellow: [0x5c4a1c, 0xffc21f], L_green: [0x1f4a2c, 0x35d45a] };
    /** включить лампу: red | yellow | green | null */
    T.setLight = (h, c) => h.root.traverse(m => { const L = LC[m.name]; if (!L) return; const on = m.name === 'L_' + c; m.material.color.set(on ? L[1] : L[0]); m.material.emissive.set(on ? L[1] : 0); m.material.emissiveIntensity = on ? 0.9 : 0; });

    /** Прилепить комочки грязи на поверхность модели → массив шаров {mesh}; убрать — T.unmud(list, i) */
    T.mud = function (h, n, foam) {
      const ray = new THREE.Raycaster(), out = [], root = h.root; root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root), c = box.getCenter(new THREE.Vector3()), R = box.getSize(new THREE.Vector3()).length();
      const meshes = []; root.traverse(m => { if (m.isMesh && !m.userData.mud) meshes.push(m); });
      const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), k = 1 / (root.getWorldScale(new THREE.Vector3()).x || 1);
      for (let i = 0, t = 0; i < n && t < n * 8; t++) {
        const a = T.rand(0, 6.283), e = T.rand(0.05, 1.25), d = new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e));
        const target = c.clone().add(new THREE.Vector3(T.rand(-0.3, 0.3) * (box.max.x - box.min.x), T.rand(-0.35, 0.3) * (box.max.y - box.min.y), T.rand(-0.3, 0.3) * (box.max.z - box.min.z)));
        ray.set(target.clone().addScaledVector(d, R), d.clone().negate()); const hit = ray.intersectObjects(meshes, false)[0]; if (!hit || !hit.face) continue;
        const nrm = hit.face.normal.clone().transformDirection(hit.object.matrixWorld), r = R * T.rand(0.035, 0.062);
        const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), std(foam ? T.pick([0xffffff, 0xeaf7ff, 0xdff2ff]) : T.pick([0x7a4f2c, 0x8a5a34, 0x6b4425]), { roughness: foam ? 0.35 : 0.9 })); m.userData.mud = true;
        m.position.copy(hit.point).applyMatrix4(inv); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nrm.transformDirection(inv)); m.scale.set(r * k * T.rand(0.9, 1.4), r * k, r * k * (foam ? 0.9 : 0.36)); m.castShadow = false;
        root.add(m); out.push(m); i++;
      }
      return out;
    };
  }

  const ROLE = { 'мама': 'mom', 'папа': 'dad', 'бабушка': 'grandma', 'дедушка': 'grandpa', 'брат': 'boy', 'сестра': 'girl', 'тётя': 'teacher', 'дядя': 'friend', 'няня': 'teacher' };
  /** Человек семьи на сцене: фото-кукла или герой по роли */
  T.personSpec = p => { const u = T.mainPhoto(p); return u ? { k: 'mom', pic: { kind: 'photo', url: u, col: 0xffb84d } } : { k: ROLE[p.role] || 'mom' }; };
  T.meSpec = () => { const u = T.childPhotoUrl(); return u ? { k: 'boy', pic: { kind: 'photo', url: u, col: 0x63cf7a } } : { k: T.settings.gender === 'girl' ? 'girl' : 'boy' }; };

  // =====================================================================
  class Director {
    /** o: {caption: элемент подписи, special: {имя модели → spec}} */
    constructor(ctx, st, o) { this.ctx = ctx; this.st = st; this.o = o || {}; this.a = {}; this.paused = false; this.want = null; st.control(ctx, { canDrag: () => false, tap: a => this.tapped(a) }); }
    tapped(a) { const s = this.st.screen(a, a.height); T.fx.rise(s.x, s.y, a.kind === 'car' ? 'note' : 'heart', 4); this.st.act(a, 'joy'); T.sfx.boingSoft(); if (this.want && this.want.a === a) this.want.ok(); }
    pause(on) { this.paused = on; this.st.hold = on; try { on ? speechSynthesis.pause() : speechSynthesis.resume(); } catch (e) {} if (!on && this._r) { const r = this._r; this._r = null; r(); } }
    async gate() { while (this.paused) await this.ctx.w(new Promise(r => { this._r = r; })); }
    cap(t) { const c = this.o.caption; if (c) { c.textContent = t || ''; c.classList.toggle('on', !!t); } }
    async say(t, url) { await this.gate(); this.cap(t); await this.ctx.w(url ? T.speak(url, t) : T.say(t)); await this.ctx.sleep(260); }
    async add(id, k, x, z, o) {
      const sp = this.o.special && this.o.special[k] ? this.o.special[k]() : k === 'me' ? T.meSpec() : k === 'kid' ? { k: T.settings.gender === 'girl' ? 'boy' : 'girl' } : k === 'mycar' ? { k: T.myCar().id, c: T.myCar().color } : k.startsWith('role:') ? T.personSpec(T.activePeople().find(p => p.role === k.slice(5)) || { role: k.slice(5) }) : { k };
      if (this.a[id]) this.st.remove(this.a[id]);
      const a = this.a[id] = await this.ctx.w(this.st.add(Object.assign({ x: +x || 0, z: z == null ? 1 : +z, id }, sp, o || {}))); return a;
    }
    /** страница переворачивается: занавеска цвета бумаги */
    async place(id, night, first) {
      if (first) { await this.ctx.w(this.st.place(id, { night, first: true })); return; }
      T.sfx.pageTurn(); await this.ctx.w(T.fx.cover({ col: ['#fffaf0', '#ffeec4', '#ffdc8a'] })); this.st.clear(); this.a = {}; for (const f of Object.keys(this.st.fxs)) this.st.fx(f, false);
      this.st.cam = null; this.st.c = Object.assign({}, this.st.base); await this.ctx.w(this.st.place(id, { night, first: true })); this._open = true;
    }
    open() { if (this._open) { this._open = false; T.fx.reveal(); return this.ctx.sleep(380); } }
    async ask(a, text) {
      this.cap(text); let ok = false; const st = this.st;
      T.say(text);
      const hop = this.ctx.interval(() => { if (!ok) { a.sq.v = -2.6; } }, 1300);
      let hand = null; const show = () => { if (ok) return; const s = st.screen(a); hand = el('div', { class: 'prompt-hand tap', html: T.art.hand() }); hand.style.left = s.x - 40 + 'px'; hand.style.top = s.y - 10 + 'px'; document.body.appendChild(hand); };
      const t1 = this.ctx.timeout(show, 3200);
      await this.ctx.w(Promise.race([new Promise(r => { this.want = { a, ok: r }; }), T.sleep(11000)])); ok = true; this.want = null; clearInterval(hop); clearTimeout(t1); if (hand) hand.remove(); T.sfx.chime(); T.stopAudio();
      const s = st.screen(a); T.fx.burst(s.x, s.y, 12); await this.ctx.sleep(420);
    }
    async line(l) {
      await this.gate();
      if (typeof l === 'function') { await this.open(); return this.ctx.w(Promise.resolve(l(this))); }
      l = l.trim(); if (!l) return; let bg = false; if (l[0] === '&') { bg = true; l = l.slice(1).trim(); }
      const st = this.st, w = l.split(/\s+/); let m;
      if (w[0] === '@') return this.place(w[1], w[2] === 'night', !this._started && (this._started = true));
      this._started = true;
      if (w[0] === '+') { const o = {}; let mood = null; w.slice(5).forEach(q => { const e = q.split('='); if (e.length > 1) o[e[0]] = isNaN(+e[1]) ? e[1] : +e[1]; else mood = q; }); if (mood) o.mood = mood; await this.add(w[1], w[2], w[3], w[4], o); return; }
      if (w[0] === '-') { const a = this.a[w[1]]; if (a) { const s = st.screen(a); T.fx.burst(s.x, s.y, 8); st.remove(a); delete this.a[w[1]]; } return; }
      await this.open();
      if (w[0] === ':') return this.say(l.slice(1).trim());
      if (w[0] === '?') { const a = this.a[w[1]]; if (a) return this.ask(a, w.slice(2).join(' ')); return; }
      if ((m = /^(\w+)>\s*(.+)$/.exec(l))) { const a = this.a[m[1]]; if (a) { a.sq.v = -2.4; if (a.kind !== 'car') st.act(a, 'yes'); } return this.say(m[2]); }
      if ((m = /^(\w+)\s*->\s*(-?[\d.]+)\s+(-?[\d.]+)\s*([\d.]+)?$/.exec(l))) { const a = this.a[m[1]]; if (!a) return; const p = st.go(a, +m[2], +m[3], m[4] ? { speed: +m[4] } : null); return bg ? undefined : this.ctx.w(p); }
      if ((m = /^(\w+)\s*!\s*(\w+)$/.exec(l))) { const a = this.a[m[1]]; if (m[1] === 'all') { st.actors.forEach((q, i) => setTimeout(() => st.act(q, m[2]), i * 120)); } else if (a) st.act(a, m[2]); return this.ctx.sleep(bg ? 0 : 520); }
      if ((m = /^(\w+)\s*~\s*(\S+)$/.exec(l))) { const a = this.a[m[1]]; if (a) { a.mood(m[2] === '-' ? null : m[2]); T.sfx.pop(); } return this.ctx.sleep(bg ? 0 : 420); }
      if (w[0] === 'fx') { st.fx(w[1], w[2] !== 'off'); return; }
      if (w[0] === 'night' || w[0] === 'day') { st.setNight(w[0] === 'night'); return this.ctx.sleep(900); }
      if (w[0] === 'wait') return this.ctx.sleep(+w[1]);
      if (w[0] === 'sfx') { const f = T.sfx[w[1]]; if (f) f(w[2]); return; }
      if (w[0] === 'look') { const a = this.a[w[1]]; if (a) { const p = st.focus(a, 900, +w[2] || 0.66); return bg ? undefined : this.ctx.w(p); } return; }
      if (w[0] === 'wide') { const p = st.camTo({}, +w[1] || 900); return bg ? undefined : this.ctx.w(p); }
      console.warn('сценарий: непонятная строка', l);
    }
    async run(script) { const L = Array.isArray(script) ? script.flatMap(x => typeof x === 'string' ? x.split('\n') : [x]) : script.split('\n'); for (const l of L) await this.line(l); }
  }
  T.Director = Director;
  /** Все произносимые фразы сценария — для озвучки */
  T.scriptPhrases = script => (Array.isArray(script) ? script : [script]).flatMap(x => typeof x === 'string' ? x.split('\n') : []).map(l => l.trim().replace(/^&\s*/, '')).map(l => /^:\s*(.+)$/.exec(l) || /^\?\s*\w+\s+(.+)$/.exec(l) || /^\w+>\s*(.+)$/.exec(l)).filter(Boolean).map(m => m[1].trim());
})(window.T);
