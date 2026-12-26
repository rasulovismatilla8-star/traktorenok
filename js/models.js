/* Свои 3D-модели (собраны кодом, в одном игрушечном стиле): для историй, строителя и новых игр.
   Плюс регистрация дополнительных моделей Kenney (CC0). Всё попадает в общий каталог T.M3D. */
(function (T) {
  'use strict';
  const THREE = window.THREE, M = T.M3D;
  if (!THREE) return;
  const matCache = {};
  const mat = (c, o) => { const k = c + JSON.stringify(o || 0); return matCache[k] || (matCache[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0 }, o || {}))); };
  const mesh = (g, c, x, y, z, o) => { const m = new THREE.Mesh(g, typeof c === 'number' ? mat(c, o) : c); m.position.set(x || 0, y || 0, z || 0); return m; };
  const box = (w, h, d, c, x, y, z, r) => mesh(THREE.RoundedBoxGeometry ? new THREE.RoundedBoxGeometry(w, h, d, 4, r == null ? Math.min(w, h, d) * 0.18 : r) : new THREE.BoxGeometry(w, h, d), c, x, y, z);
  const ball = (r, c, x, y, z, o) => mesh(new THREE.SphereGeometry(r, 28, 20), c, x, y, z, o);
  const cyl = (r1, r2, h, c, x, y, z, seg) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg || 28), c, x, y, z);
  const cone = (r, h, c, x, y, z, seg) => mesh(new THREE.ConeGeometry(r, h, seg || 28), c, x, y, z);
  const tor = (r, t, c, x, y, z, arc) => mesh(new THREE.TorusGeometry(r, t, 12, 40, arc || Math.PI * 2), c, x, y, z);
  const lathe = (pts, c, x, y, z) => mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 36), c, x, y, z);
  const grp = (...k) => { const g = new THREE.Group(); k.flat().forEach(m => m && g.add(m)); return g; };
  const rot = (m, x, y, z) => { m.rotation.set(x || 0, y || 0, z || 0); return m; };
  const scl = (m, x, y, z) => { m.scale.set(x, y == null ? x : y, z == null ? x : z); return m; };
  const nm = (m, n) => { m.name = n; return m; };
  const starShape = (R, r, n) => { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, -Math.sin(a) * q); } return s; };
  const extr = (shape, d, c, b) => { const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelThickness: b || 0.04, bevelSize: b || 0.04, bevelSegments: 3, curveSegments: 20 }); g.translate(0, 0, -d / 2); return mesh(g, c); };
  /** глазки с бликом: как у игрушек */
  const eyes = (gap, y, z, r) => [-1, 1].map(s => { const e = nm(grp(ball(r, 0x2b3340, 0, 0, 0, { roughness: 0.2 }), ball(r * 0.36, 0xffffff, r * 0.3, r * 0.36, r * 0.8, { roughness: 0.2 })), 'eye'); e.position.set(s * gap, y, z); return e; });

  // ---------------- анимации для своих моделей ----------------
  const V = (n, t, v) => new THREE.VectorKeyframeTrack(n, t, v.flat());
  const Qz = (n, t, ang, ax) => { const v = []; const a = new THREE.Vector3(...(ax || [0, 0, 1])); ang.forEach(q => { const k = new THREE.Quaternion().setFromAxisAngle(a, q); v.push(k.x, k.y, k.z, k.w); }); return new THREE.QuaternionKeyframeTrack(n, t, v); };
  const clip = (n, d, tr) => new THREE.AnimationClip(n, d, tr);

  const SK = 0xffffff;
  const own = {
    rocket: { name: 'Ракета', build() {
      const g = grp(
        lathe([[0, 0], [0.34, 0.02], [0.44, 0.5], [0.42, 1.0], [0.28, 1.45], [0.02, 1.8]], 0xfdfbff),
        lathe([[0.285, 1.44], [0.17, 1.63], [0.0, 1.86]], 0xff5a5a), tor(0.43, 0.05, 0xff5a5a, 0, 0.42, 0).rotateX(Math.PI / 2),
        rot(cyl(0.2, 0.2, 0.1, 0xffc93c, 0, 1.02, 0.36), Math.PI / 2), rot(cyl(0.15, 0.15, 0.12, 0x5ec8ff, 0, 1.02, 0.37), Math.PI / 2), cyl(0.2, 0.28, 0.16, 0x7a8696, 0, -0.06, 0));
      for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + 0.5; const f = box(0.1, 0.5, 0.36, 0xff5a5a, Math.sin(a) * 0.5, 0.12, Math.cos(a) * 0.5, 0.05); f.rotation.y = a; g.add(f); }
      const fl = nm(grp(rot(cone(0.2, 0.5, 0xffa62b, 0, 0, 0), Math.PI), rot(cone(0.11, 0.34, 0xffe66b, 0, 0.03, 0.06), Math.PI)), 'flame'); fl.position.y = -0.36; g.add(fl);
      return g;
    }, clips: () => [clip('idle', 0.4, [V('flame.scale', [0, 0.1, 0.2, 0.3, 0.4], [[1, 1, 1], [0.85, 1.25, 0.85], [1.05, 0.9, 1.05], [0.9, 1.15, 0.9], [1, 1, 1]])])] },
    boat: { name: 'Кораблик', build() {
      const h = new THREE.Shape(); h.moveTo(-0.9, 0.42); h.lineTo(0.95, 0.42); h.quadraticCurveTo(0.75, 0, 0.45, 0); h.lineTo(-0.55, 0); h.quadraticCurveTo(-0.85, 0.05, -0.9, 0.42);
      const s1 = new THREE.Shape(); s1.moveTo(0.05, 0); s1.lineTo(0.75, 0); s1.quadraticCurveTo(0.6, 0.7, 0.05, 1.15);
      const s2 = new THREE.Shape(); s2.moveTo(-0.05, 0); s2.lineTo(-0.55, 0); s2.quadraticCurveTo(-0.4, 0.55, -0.05, 0.9);
      const a = extr(h, 0.55, 0xe8564b, 0.07), b = extr(s1, 0.03, 0xffffff, 0.02), c = extr(s2, 0.03, 0xffd23f, 0.02); b.position.y = c.position.y = 0.62;
      return grp(a, box(1.7, 0.1, 0.72, 0xfff3dc, 0, 0.47, 0), cyl(0.045, 0.045, 1.5, 0xb9834f, 0, 1.12, 0), b, c, box(0.3, 0.16, 0.03, 0x4aa8ff, 0.15, 1.83, 0));
    } },
    snowman: { name: 'Снеговик', build() {
      const hat = grp(cyl(0.26, 0.26, 0.3, 0x3b4a66, 0, 0.18, 0), cyl(0.38, 0.38, 0.05, 0x3b4a66, 0, 0.03, 0), cyl(0.268, 0.268, 0.08, 0xff5a5a, 0, 0.09, 0)); hat.position.y = 1.86; hat.rotation.z = -0.12;
      const arm = s => { const a = rot(cyl(0.035, 0.03, 0.6, 0x8a5a32), 0, 0, s * 1.0); a.position.set(s * 0.6, 1.12, 0); return nm(a, s > 0 ? 'armL' : 'armR'); };
      return grp(ball(0.56, SK, 0, 0.5, 0), ball(0.42, SK, 0, 1.16, 0), ball(0.33, SK, 0, 1.68, 0), hat, eyes(0.12, 1.74, 0.29, 0.045), rot(cone(0.06, 0.32, 0xff8a3d, 0, 1.65, 0.42), Math.PI / 2),
        [0.95, 1.15, 1.35].map(y => ball(0.045, 0x3b4a66, 0, y, 0.41 - Math.abs(y - 1.15) * 0.18)), tor(0.3, 0.08, 0xff5a5a, 0, 1.45, 0).rotateX(Math.PI / 2), box(0.14, 0.34, 0.07, 0xff5a5a, 0.18, 1.28, 0.34), arm(1), arm(-1));
    }, clips: () => [clip('idle', 2.4, [Qz('armL.quaternion', [0, 1.2, 2.4], [1.0, 1.25, 1.0]), Qz('armR.quaternion', [0, 1.2, 2.4], [-1.0, -1.25, -1.0])]), clip('jump', 0.9, [Qz('armL.quaternion', [0, 0.25, 0.5, 0.9], [1, 2.2, 1.2, 1]), Qz('armR.quaternion', [0, 0.25, 0.5, 0.9], [-1, -2.2, -1.2, -1])])] },
    xmastree: { name: 'Ёлочка', build() {
      const g = grp(cyl(0.13, 0.16, 0.4, 0xa8713f, 0, 0.2, 0));
      [[0.75, 0.8, 0.66], [0.6, 0.72, 1.1], [0.43, 0.66, 1.5]].forEach(([r, h, y], i) => g.add(cone(r, h, [0x37a34a, 0x40b356, 0x4cc363][i], 0, y, 0, 12)));
      const cs = [0xff5a5a, 0xffd23f, 0x5ec8ff, 0xff8ac6, 0xffa14a]; for (let i = 0; i < 14; i++) { const k = i / 14, a = i * 2.4, r = 0.68 - k * 0.5; g.add(ball(0.07, cs[i % 5], Math.sin(a) * r, 0.44 + k * 1.15, Math.cos(a) * r, { roughness: 0.2, metalness: 0.2 })); }
      const st = extr(starShape(0.2, 0.09, 5), 0.05, mat(0xffd23f, { emissive: 0xffb000, emissiveIntensity: 0.5 }), 0.03); st.position.y = 1.95; g.add(st); return g;
    } },
    gift: { name: 'Подарок', build: () => grp(box(0.9, 0.72, 0.9, 0xff6fa1, 0, 0.36, 0, 0.06), box(0.98, 0.2, 0.98, 0xff8ab5, 0, 0.78, 0, 0.05), box(0.18, 0.93, 1.0, 0xffe27a, 0, 0.455, 0, 0.02), box(1.0, 0.93, 0.18, 0xffe27a, 0, 0.455, 0, 0.02), rot(scl(tor(0.16, 0.05, 0xffe27a, 0.16, 1.0, 0), 1, 0.8, 1), 0, 0, 0.5), rot(scl(tor(0.16, 0.05, 0xffe27a, -0.16, 1.0, 0), 1, 0.8, 1), 0, 0, -0.5), ball(0.08, 0xffd23f, 0, 0.93, 0)) },
    balloon: { name: 'Шарик', build() { const b = nm(grp(scl(ball(0.42, mat(0xff5a7a, { roughness: 0.15 }), 0, 1.5, 0), 1, 1.18, 1), cone(0.08, 0.1, 0xff5a7a, 0, 0.98, 0), cyl(0.012, 0.012, 0.95, 0xffffff, 0, 0.47, 0, 6)), 'b'); return grp(b); }, clips: () => [clip('idle', 3, [Qz('b.quaternion', [0, 0.75, 1.5, 2.25, 3], [0, 0.07, 0, -0.07, 0])])] },
    hotair: { name: 'Воздушный шар', build() {
      const g = grp(); const cs = [0xff6b5a, 0xffd23f, 0x5ec8ff, 0xffffff];
      for (let i = 0; i < 12; i++) g.add(mesh(new THREE.SphereGeometry(0.8, 8, 20, i / 12 * 6.283, 0.53, 0, 2.5), cs[i % 4], 0, 1.75, 0));
      g.add(box(0.44, 0.34, 0.44, 0xc88a52, 0, 0.2, 0, 0.06), box(0.5, 0.08, 0.5, 0xa86a37, 0, 0.38, 0, 0.03)); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([x, z]) => { const r = cyl(0.014, 0.014, 0.75, 0x8a5a32, x * 0.29, 0.75, z * 0.29, 6); r.rotation.set(z * 0.24, 0, -x * 0.24); g.add(r); }); return g;
    } },
    ball: { name: 'Мячик', build() { const g = grp(); const cs = [0xff5a5a, 0xffffff, 0x3fa2ff, 0xffffff, 0xffd23f, 0xffffff]; for (let i = 0; i < 6; i++) g.add(mesh(new THREE.SphereGeometry(0.5, 10, 24, i / 6 * 6.283, 1.0472), cs[i], 0, 0.5, 0)); g.rotation.z = 0.35; return grp(g); } },
    dragon: { name: 'Дракончик', build() {
      const A = 0x63cf7a, B = 0xd9f7c4, C = 0xffb84d;
      const leg = (x, z, n) => { const p = nm(grp(box(0.24, 0.3, 0.26, 0x55bd6c, 0, -0.13, 0)), n); p.position.set(x, 0.3, z); return p; };
      const wing = s => { const h = new THREE.Shape(); h.moveTo(0, 0); h.quadraticCurveTo(0.3, 0.55, 0.75, 0.5); h.quadraticCurveTo(0.6, 0.3, 0.62, 0.12); h.quadraticCurveTo(0.45, 0.12, 0.38, -0.08); h.quadraticCurveTo(0.2, 0, 0, -0.12); const m = extr(h, 0.03, C, 0.025); if (s < 0) m.scale.x = -1; const w = nm(grp(m), s > 0 ? 'wingL' : 'wingR'); w.position.set(s * 0.33, 0.85, -0.18); w.rotation.y = s * 0.5; return w; };
      const head = nm(grp(box(0.74, 0.62, 0.62, A, 0, 0.28, 0.02, 0.16), box(0.5, 0.28, 0.26, B, 0, 0.14, 0.36, 0.1), eyes(0.2, 0.4, 0.33, 0.085), [-1, 1].map(s => ball(0.03, 0x3f8f52, s * 0.1, 0.2, 0.49)), [-1, 1].map(s => rot(cone(0.07, 0.24, 0xfff0c8, s * 0.2, 0.66, -0.05), -0.25, 0, -s * 0.25))), 'head'); head.position.set(0, 1.05, 0.12);
      const tail = nm(grp(box(0.3, 0.26, 0.4, A, 0, 0, -0.18), box(0.2, 0.18, 0.34, A, 0, 0.05, -0.48), rot(cone(0.14, 0.22, C, 0, 0.1, -0.74, 4), -Math.PI / 2)), 'tail'); tail.position.set(0, 0.42, -0.3);
      const spikes = [0, 1, 2].map(i => cone(0.09, 0.18, C, 0, 1.0 - i * 0.24, -0.36 - i * 0.02, 4));
      const arm = s => { const a = nm(grp(box(0.15, 0.28, 0.16, 0x55bd6c, 0, -0.1, 0.04)), s > 0 ? 'handL' : 'handR'); a.position.set(s * 0.37, 0.82, 0.14); a.rotation.x = -0.7; return a; };
      return nm(grp(box(0.66, 0.78, 0.6, A, 0, 0.65, 0, 0.2), box(0.44, 0.6, 0.1, B, 0, 0.62, 0.29, 0.05), head, tail, spikes, leg(0.2, 0.05, 'legL'), leg(-0.2, 0.05, 'legR'), wing(1), wing(-1), arm(1), arm(-1)), 'body');
    }, clips() {
      const Y = [0, 1, 0], X = [1, 0, 0];
      return [
        clip('idle', 2.4, [Qz('wingL.quaternion', [0, 1.2, 2.4], [0.5, 0.2, 0.5], Y), Qz('wingR.quaternion', [0, 1.2, 2.4], [-0.5, -0.2, -0.5], Y), Qz('tail.quaternion', [0, 0.6, 1.8, 2.4], [0, 0.35, -0.35, 0], Y), Qz('head.quaternion', [0, 1.2, 2.4], [0, 0.07, 0], X)]),
        clip('walk', 0.7, [Qz('legL.quaternion', [0, 0.175, 0.525, 0.7], [0, 0.7, -0.7, 0], X), Qz('legR.quaternion', [0, 0.175, 0.525, 0.7], [0, -0.7, 0.7, 0], X), Qz('tail.quaternion', [0, 0.35, 0.7], [0.3, -0.3, 0.3], Y), Qz('wingL.quaternion', [0, 0.35, 0.7], [0.5, 0.1, 0.5], Y), Qz('wingR.quaternion', [0, 0.35, 0.7], [-0.5, -0.1, -0.5], Y)]),
        clip('dance', 0.8, [Qz('head.quaternion', [0, 0.2, 0.6, 0.8], [0, 0.22, -0.22, 0]), Qz('handL.quaternion', [0, 0.4, 0.8], [-0.7, -2.2, -0.7], X), Qz('handR.quaternion', [0, 0.4, 0.8], [-2.2, -0.7, -2.2], X), Qz('wingL.quaternion', [0, 0.2, 0.4, 0.6, 0.8], [0.5, -0.3, 0.5, -0.3, 0.5], Y), Qz('wingR.quaternion', [0, 0.2, 0.4, 0.6, 0.8], [-0.5, 0.3, -0.5, 0.3, -0.5], Y)]),
        clip('gesture-positive', 1.0, [Qz('head.quaternion', [0, 0.2, 0.4, 0.6, 1], [0, 0.35, -0.1, 0.3, 0], X), Qz('wingL.quaternion', [0, 0.15, 0.3, 0.45, 0.6, 1], [0.5, -0.4, 0.5, -0.4, 0.5, 0.5], Y), Qz('wingR.quaternion', [0, 0.15, 0.3, 0.45, 0.6, 1], [-0.5, 0.4, -0.5, 0.4, -0.5, -0.5], Y)])];
    } },
    sunny: { name: 'Солнышко', build() { const m = mat(0xffd23f, { emissive: 0xffa800, emissiveIntensity: 0.45 }); const rays = nm(grp(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283; const c = cone(0.12, 0.3, m, Math.cos(a) * 0.72, Math.sin(a) * 0.72, -0.05); c.rotation.z = a - Math.PI / 2; return c; })), 'rays'); const g = grp(ball(0.52, m), rays, eyes(0.17, 0.08, 0.47, 0.06)); const s = tor(0.15, 0.026, 0xb35a00, 0, -0.08, 0.49, Math.PI); s.rotation.z = Math.PI; g.add(s); g.position.y = 0.9; return grp(g); }, clips: () => [clip('idle', 12, [Qz('rays.quaternion', [0, 4, 8, 12], [0, 2.094, 4.188, 6.283])])] },
    moon3: { name: 'Месяц', build() { const s = new THREE.Shape(); s.absarc(0, 0, 0.7, 0.9, 5.4, false); s.absarc(0.34, 0.0, 0.56, 5.0, 1.28, true); const m = extr(s, 0.16, mat(0xfff0a8, { emissive: 0xffd76b, emissiveIntensity: 0.4 }), 0.05); m.position.y = 0.8; return grp(m); } },
    star3: { name: 'Звёздочка', build() { const m = extr(starShape(0.6, 0.29, 5), 0.16, mat(0xffd23f, { emissive: 0xffa800, emissiveIntensity: 0.35, roughness: 0.3 }), 0.08); m.position.y = 0.62; return grp(m); } },
    heart3: { name: 'Сердечко', build() { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.9, 0.05, -0.6, 0.72, -0.28, 0.62); s.bezierCurveTo(-0.1, 0.56, 0, 0.4, 0, 0.32); s.bezierCurveTo(0, 0.4, 0.1, 0.56, 0.28, 0.62); s.bezierCurveTo(0.6, 0.72, 0.9, 0.05, 0, -0.5); const m = extr(s, 0.18, mat(0xff5a7a, { roughness: 0.25 }), 0.09); m.position.y = 0.6; return grp(m); } },
    rainbow: { name: 'Радуга', build: () => grp([0xff5a5a, 0xffa14a, 0xffd23f, 0x63cf7a, 0x5ec8ff, 0xa77bff].map((c, i) => tor(1.9 - i * 0.16, 0.085, mat(c, { roughness: 0.5, emissive: c, emissiveIntensity: 0.12 }), 0, 0, 0, Math.PI)), [-1.5, 1.5].map(x => grp(ball(0.36, SK, x, 0.12, 0.05), ball(0.27, SK, x + 0.32, 0.06, 0.1), ball(0.27, SK, x - 0.32, 0.06, 0.1)))) },
    chest: { name: 'Сундук', build: () => { const lid = rot(mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.1, 24, 1, false, 0, Math.PI), 0xb06a34), 0, 0, Math.PI / 2); lid.rotation.set(0, 0, Math.PI / 2); lid.position.set(0, 0.55, 0); return grp(box(1.1, 0.55, 0.72, 0xc98246, 0, 0.275, 0, 0.05), lid, [-0.38, 0.38].map(x => box(0.1, 0.6, 0.76, 0xffc93c, x, 0.29, 0, 0.02)), box(0.2, 0.24, 0.08, 0xffc93c, 0, 0.5, 0.38, 0.03)); } },
    key3: { name: 'Ключик', build: () => { const m = mat(0xffc93c, { metalness: 0.45, roughness: 0.25 }); return grp(tor(0.26, 0.08, m, 0, 1.15, 0), cyl(0.07, 0.07, 0.9, m, 0, 0.45, 0), box(0.26, 0.1, 0.1, m, 0.14, 0.1, 0), box(0.2, 0.1, 0.1, m, 0.11, 0.3, 0)); } },
    book3: { name: 'Книжка', build: () => { const g = grp(box(1.0, 1.3, 0.1, 0x7c55d9, 0, 0.65, 0.14, 0.04), box(1.0, 1.3, 0.1, 0x7c55d9, 0, 0.65, -0.14, 0.04), box(0.94, 1.2, 0.2, 0xfffaf0, 0.03, 0.65, 0, 0.02), box(0.1, 1.3, 0.36, 0x6a45c4, -0.5, 0.65, 0, 0.04)); const s = extr(starShape(0.28, 0.13, 5), 0.03, 0xffd23f, 0.02); s.position.set(0.04, 0.72, 0.22); g.add(s); return g; } },
    pencil3: { name: 'Карандаш', build: () => rot(grp(cyl(0.16, 0.16, 1.2, 0xffc93c, 0, 0.95, 0, 6), cone(0.16, 0.3, 0xffe2b8, 0, 0.2, 0, 6).rotateX(Math.PI), cone(0.06, 0.12, 0x4aa8ff, 0, 0.11, 0, 6).rotateX(Math.PI), cyl(0.165, 0.165, 0.12, 0xcfd8e3, 0, 1.6, 0, 6), cyl(0.15, 0.15, 0.2, 0xff7f9f, 0, 1.75, 0)), 0, 0, -0.35) },
    drum3: { name: 'Барабан', build: () => { const g = grp(cyl(0.55, 0.55, 0.6, 0xff5a5a, 0, 0.35, 0), tor(0.55, 0.05, 0xffd23f, 0, 0.65, 0).rotateX(Math.PI / 2), tor(0.55, 0.05, 0xffd23f, 0, 0.06, 0).rotateX(Math.PI / 2), cyl(0.52, 0.52, 0.04, 0xfff8ea, 0, 0.66, 0)); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; const r = cyl(0.02, 0.02, 0.62, 0xffffff, Math.sin(a) * 0.56, 0.35, Math.cos(a) * 0.56, 6); r.rotation.z = i % 2 ? 0.25 : -0.25; g.add(r); } return g; } },
    umbrella: { name: 'Зонтик', build: () => { const g = grp(cyl(0.025, 0.025, 1.5, 0x8a5a32, 0, 0.75, 0, 8)); const cs = [0xff6fa1, 0xffffff]; for (let i = 0; i < 8; i++) g.add(mesh(new THREE.SphereGeometry(0.8, 6, 12, i / 8 * 6.283, 0.786, 0, 1.25), new THREE.MeshStandardMaterial({ color: cs[i % 2], side: THREE.DoubleSide, roughness: 0.6 }), 0, 0.95, 0)); g.add(ball(0.05, 0xffd23f, 0, 1.77, 0)); return g; } },
    seed3: { name: 'Семечко', build: () => grp(scl(ball(0.4, 0xd9a05a, 0, 0.45, 0), 0.75, 1.1, 0.6), scl(ball(0.1, 0xfff0d0, -0.08, 0.62, 0.2), 1, 1.6, 0.5)) },
    sprout: { name: 'Росток', build: () => { const l = (s) => { const h = new THREE.Shape(); h.moveTo(0, 0); h.quadraticCurveTo(0.25, 0.4, 0.75, 0.32); h.quadraticCurveTo(0.6, -0.05, 0, 0); const m = extr(h, 0.03, 0x63c94c, 0.03); if (s < 0) m.scale.x = -1; m.position.y = 0.75; return m; }; return grp(scl(ball(0.55, 0x9a6b3d, 0, 0.05, 0), 1, 0.45, 1), cyl(0.05, 0.06, 0.7, 0x55b544, 0, 0.45, 0), l(1), l(-1)); } },
    bigflower: { name: 'Цветок', build: () => { const g = grp(scl(ball(0.5, 0x9a6b3d, 0, 0.02, 0), 1, 0.4, 1), cyl(0.05, 0.06, 1.3, 0x55b544, 0, 0.7, 0)); const h = nm(grp(ball(0.2, 0xffd23f, 0, 0, 0.06)), 'fl'); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; const p = scl(ball(0.2, 0xff6fa1, Math.cos(a) * 0.33, Math.sin(a) * 0.33, 0), 1, 1, 0.5); h.add(p); } h.position.y = 1.42; g.add(h); [1, -1].forEach(s => { const p = rot(scl(ball(0.22, 0x63c94c, s * 0.25, 0.55, 0), 1.2, 0.4, 0.5), 0, 0, s * 0.5); g.add(p); }); return g; } },
    igloo: { name: 'Иглу', build: () => { const g = grp(mesh(new THREE.SphereGeometry(1.1, 32, 18, 0, 6.283, 0, Math.PI / 2), 0xf3faff), rot(cyl(0.5, 0.5, 0.7, 0xe3f2ff, 0, 0.12, 1.05), Math.PI / 2), rot(cyl(0.36, 0.36, 0.72, 0x4b6b94, 0, 0.1, 1.06), Math.PI / 2)); [0.35, 0.7].forEach(y => { const r = Math.sqrt(1.21 - y * y); const t = tor(r + 0.005, 0.014, 0xc7dff2, 0, y, 0); t.rotation.x = Math.PI / 2; g.add(t); }); return g; } },
    sandcastle: { name: 'Песочный замок', build: () => { const c = 0xf0cf8a, t = (x, z, h) => grp(cyl(0.24, 0.3, h, c, x, h / 2, z), cone(0.3, 0.32, 0xe2b566, x, h + 0.16, z)); return grp(box(1.2, 0.5, 0.9, c, 0, 0.25, 0, 0.06), t(-0.55, 0.35, 0.8), t(0.55, 0.35, 0.8), t(0, -0.2, 1.15), rot(cyl(0.16, 0.16, 0.1, 0xa87c3c, 0, 0.18, 0.46), Math.PI / 2), cyl(0.012, 0.012, 0.35, 0xffffff, 0, 1.6, -0.2, 6), box(0.22, 0.13, 0.02, 0xff5a5a, 0.12, 1.7, -0.2, 0.01)); } },
    engine3: { name: 'Паровозик', kind: 'car', build: () => { const w = (x, z, r) => nm(rot(grp(cyl(r, r, 0.12, 0x3b4a66), cyl(r * 0.5, r * 0.5, 0.14, 0xffd23f)), 0, 0, Math.PI / 2), 'wheel'); const W = (x, z, r) => { const p = nm(new THREE.Group(), 'wheelP'); const q = w(0, 0, r); p.add(q); p.position.set(x, r, z); return p; }; return grp(rot(cyl(0.34, 0.34, 1.0, 0xe8564b, 0, 0.78, 0.35), Math.PI / 2), box(0.86, 0.9, 0.62, 0x4aa8ff, 0, 0.92, -0.5, 0.06), box(1.0, 0.1, 0.76, 0xffd23f, 0, 1.42, -0.5, 0.04), box(0.56, 0.34, 0.66, 0xdff3ff, 0, 1.08, -0.5, 0.03), cyl(0.13, 0.1, 0.4, 0x3b4a66, 0, 1.28, 0.62), cyl(0.18, 0.13, 0.14, 0xffd23f, 0, 1.5, 0.62), ball(0.12, 0xffd23f, 0, 1.12, 0.25), rot(cyl(0.3, 0.3, 0.06, 0xfff3dc, 0, 0.78, 0.87), Math.PI / 2), eyes(0.11, 0.85, 0.91, 0.05), box(0.8, 0.14, 1.7, 0x3b4a66, 0, 0.4, 0, 0.04), [[0.4, 0.55, 0.22], [-0.4, 0.55, 0.22], [0.4, 0.02, 0.22], [-0.4, 0.02, 0.22], [0.4, -0.55, 0.28], [-0.4, -0.55, 0.28]].map(a => W(...a))); } },
    baby: { name: 'Яичко', build: () => { const g = grp(lathe([[0, 0], [0.3, 0.05], [0.44, 0.35], [0.4, 0.72], [0.22, 1.02], [0, 1.12]], 0xfff6e6)); [[0.25, 0.5, 0.3], [-0.2, 0.75, 0.3], [0.05, 0.3, 0.41], [-0.33, 0.4, 0.2]].forEach(([x, y, z], i) => g.add(scl(ball(0.08, [0xff8ac6, 0x5ec8ff, 0xffd23f, 0x7ddf7a][i], x, y, z), 1, 1, 0.6))); return g; } }
  };
  // картинки «что сначала»: снеговик по комкам, домик по кубикам, яичко с птенцом
  own.snow1 = { name: 'Снежный ком', build: () => grp(ball(0.56, SK, 0, 0.5, 0)) };
  own.snow2 = { name: 'Два кома', build: () => grp(ball(0.56, SK, 0, 0.5, 0), ball(0.42, SK, 0, 1.24, 0)) };
  own.bld1 = { name: 'Кубик', build: () => box(1, 1, 1, 0xffcb2e, 0, 0.5, 0, 0.12) };
  own.bld2 = { name: 'Два кубика', build: () => grp(box(1, 1, 1, 0xffcb2e, 0, 0.5, 0, 0.12), box(1, 1, 1, 0x3fa2ff, 0, 1.5, 0, 0.12)) };
  own.bld3 = { name: 'Домик', build: () => { const s = new THREE.Shape(); s.moveTo(-0.62, 0.05); s.lineTo(0.62, 0.05); s.lineTo(0, 0.85); s.closePath(); const r = extr(s, 0.98, 0xff5a5a, 0.07); r.position.y = 2; return grp(box(1, 1, 1, 0xffcb2e, 0, 0.5, 0, 0.12), box(1, 1, 1, 0x3fa2ff, 0, 1.5, 0, 0.12), r); } };
  own.egg2 = { name: 'Птенец в яичке', build() {
    const g = grp(lathe([[0, 0], [0.3, 0.05], [0.45, 0.32], [0.46, 0.5]], mat(0xfff6e6, { side: THREE.DoubleSide })), ball(0.38, 0xffd23f, 0, 0.62, 0), eyes(0.13, 0.74, 0.33, 0.05), rot(cone(0.07, 0.16, 0xff8a3d, 0, 0.63, 0.42), Math.PI / 2));
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, c = cone(0.17, 0.16, 0xfff6e6, Math.sin(a) * 0.43, 0.56, Math.cos(a) * 0.43, 3); c.rotation.y = a; c.scale.z = 0.35; g.add(c); }
    return g;
  } };
  // торт со свечками: огоньки гаснут по одному (имена fl0…fl4)
  own.bcake = { name: 'Торт', build() {
    const g = grp(cyl(1.15, 1.15, 0.08, 0xffffff, 0, 0.04, 0, 48), cyl(0.95, 0.95, 0.55, 0xffc7dd, 0, 0.36, 0, 48), cyl(0.97, 0.97, 0.14, 0xfffaf2, 0, 0.62, 0, 48), cyl(0.62, 0.62, 0.42, 0xffb1cf, 0, 0.9, 0, 40), cyl(0.64, 0.64, 0.12, 0xfffaf2, 0, 1.12, 0, 40));
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.add(ball(0.09, 0xfffaf2, Math.sin(a) * 0.94, 0.55, Math.cos(a) * 0.94)); if (i % 2) g.add(ball(0.08, 0xff4d6d, Math.sin(a) * 0.8, 0.72, Math.cos(a) * 0.8)); }
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.24, z = 0.12 - Math.abs(i - 2) * 0.05; g.add(cyl(0.035, 0.035, 0.36, [0x5ec8ff, 0xffd23f, 0x7ddf7a, 0xff8ab5, 0xa77bff][i], x, 1.34, z, 10)); const f = nm(scl(ball(0.06, mat(0xffc02e, { emissive: 0xff9a00, emissiveIntensity: 1 }), 0, 0, 0), 1, 1.7, 1), 'fl' + i); f.position.set(x, 1.6, z); g.add(f); }
    return g;
  } };
  // ---- значки игр и наград (в историях их нет) ----
  const letterBox = (ch, c, x, y, ry, w) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const q = cv.getContext('2d');
    q.fillStyle = '#fffaf0'; q.fillRect(0, 0, 128, 128); q.fillStyle = c; q.font = '900 98px Nunito, "Trebuchet MS", sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(ch, 64, 70);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const col = new THREE.Color(c).getHex(), face = mesh(new THREE.PlaneGeometry(0.72 * w, 0.72 * w), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), 0, 0, w / 2 + 0.006), side = face.clone();
    side.rotation.y = -Math.PI / 2; side.position.set(-w / 2 - 0.006, 0, 0);
    const g = grp(box(w, w, w, col, 0, 0, 0, w * 0.12), face, side); g.position.set(x, y, 0); g.rotation.y = ry; return g;
  };
  own.abc3 = { name: 'Буквы', build: () => grp(letterBox('А', '#ff5a5a', -0.56, 0.5, 0.12, 1), letterBox('Б', '#3fa2ff', 0.58, 0.5, -0.1, 1), letterBox('В', '#4cc363', 0.02, 1.5, 0.22, 1)) };
  own.shapes3 = { name: 'Фигуры', build: () => grp(box(0.95, 0.95, 0.95, 0x3fa2ff, -0.62, 0.475, 0, 0.12), ball(0.54, 0xff5a5a, 0.55, 0.54, 0.15), cone(0.6, 1.05, 0xffcb2e, 0, 1.5, -0.12)) };
  own.tv3 = { name: 'Телевизор', build: () => {
    const tri = new THREE.Shape(); tri.moveTo(-0.2, -0.26); tri.lineTo(0.28, 0); tri.lineTo(-0.2, 0.26); tri.closePath(); const pl = extr(tri, 0.06, 0xffffff, 0.05); pl.position.set(-0.16, 0.86, 0.42);
    return grp(box(1.9, 1.35, 0.7, 0xff8a3d, 0, 0.86, 0, 0.2), box(1.4, 1.02, 0.08, mat(0x5ec8ff, { emissive: 0x2f9be0, emissiveIntensity: 0.4 }), -0.14, 0.86, 0.34, 0.04), pl, [1.1, 0.8].map(y => rot(cyl(0.08, 0.08, 0.1, 0xfff3dc, 0.77, y, 0.36), Math.PI / 2)),
      [-1, 1].map(s => cyl(0.06, 0.08, 0.24, 0x8a5a32, s * 0.55, 0.1, 0)), [-1, 1].map(s => rot(cyl(0.025, 0.025, 0.6, 0x3b4a66, s * 0.2, 1.78, 0), 0, 0, -s * 0.5)), [-1, 1].map(s => ball(0.07, 0xffd23f, s * 0.35, 2.05, 0)));
  } };
  // сарай с настоящими дверями: створки doorL и doorR открывает игра «Кто в домике?»
  own.barn3 = { name: 'Домик', build: () => {
    const RED = 0xe8504f, DARK = 0xa8343c, W = 0xfff6e6, wood = 0x7a5238;
    const face = notch => { const q = new THREE.Shape(); q.moveTo(-1.5, 0); [[-1.5, 1.72], [-1.1, 2.6], [0, 3.12], [1.1, 2.6], [1.5, 1.72], [1.5, 0]].forEach(k => q.lineTo(...k)); if (notch) [[0.86, 0], [0.86, 1.78], [-0.86, 1.78], [-0.86, 0]].forEach(k => q.lineTo(...k)); q.closePath(); return q; };
    const front = extr(face(1), 0.1, RED, 0.02), back = extr(face(0), 0.1, wood, 0.02); front.position.z = 1.1; back.position.z = -1.1;
    const slab = (x1, y1, x2, y2, c, t, d, z) => { const l = Math.hypot(x2 - x1, y2 - y1) + 0.1, b = box(l, t, d, c, (x1 + x2) / 2, (y1 + y2) / 2, z, 0.04); b.rotation.z = Math.atan2(y2 - y1, x2 - x1); return b; };
    const P = [[-1.72, 1.62], [-1.2, 2.72], [0, 3.3], [1.2, 2.72], [1.72, 1.62]], roof = [], trim = [];
    for (let i = 0; i < 4; i++) { roof.push(slab(...P[i], ...P[i + 1], DARK, 0.14, 2.7, 0)); trim.push(slab(P[i][0], P[i][1] - 0.1, P[i + 1][0], P[i + 1][1] - 0.1, W, 0.13, 0.1, 1.3)); }
    const planks = [-1.28, -1.07, 1.07, 1.28].map(x => box(0.025, 1.7, 0.02, DARK, x, 0.86, 1.185, 0.005));
    const win = grp(rot(cyl(0.34, 0.34, 0.08, W, 0, 2.36, 1.19), Math.PI / 2), rot(cyl(0.25, 0.25, 0.1, 0xffe08a, 0, 2.36, 1.2), Math.PI / 2), box(0.5, 0.06, 0.05, W, 0, 2.36, 1.27, 0.01), box(0.06, 0.5, 0.05, W, 0, 2.36, 1.27, 0.01));
    const door = s => {
      const w = 0.84, h = 1.74, g = nm(new THREE.Group(), s < 0 ? 'doorL' : 'doorR'), c = -s * w / 2, d = Math.hypot(w - 0.2, h - 0.2);
      g.add(box(w, h, 0.08, 0xfff3dc, c, h / 2 + 0.02, 0, 0.03), box(w - 0.04, 0.12, 0.05, RED, c, 0.12, 0.05, 0.02), box(w - 0.04, 0.12, 0.05, RED, c, h - 0.08, 0.05, 0.02), box(0.12, h - 0.06, 0.05, RED, c - (w / 2 - 0.08), h / 2 + 0.02, 0.05, 0.02), box(0.12, h - 0.06, 0.05, RED, c + (w / 2 - 0.08), h / 2 + 0.02, 0.05, 0.02),
        rot(box(0.1, d, 0.04, RED, c, h / 2 + 0.02, 0.05, 0.02), 0, 0, s * Math.atan2(w - 0.2, h - 0.2)), ball(0.075, 0xffc93c, -s * (w - 0.17), h * 0.5, 0.13, { roughness: 0.25 }));
      g.position.set(s * 0.86, 0, 1.18); return g;
    };
    const hay = (x, z, r) => { const g = grp(box(0.78, 0.5, 0.5, 0xf2c14b, 0, 0.25, 0, 0.08), [-0.2, 0.2].map(q => box(0.06, 0.52, 0.52, 0xd99a3a, q, 0.25, 0, 0.02))); g.position.set(x, 0, z); g.rotation.y = r; return g; };
    return grp(front, back, [-1, 1].map(s => box(0.12, 1.75, 2.2, RED, s * 1.46, 0.875, 0, 0.03)), roof, trim, planks, win, box(2.8, 0.04, 2.1, 0xc9995c, 0, 0.02, 0, 0.01),
      box(0.1, 1.82, 0.08, W, -0.92, 0.91, 1.19, 0.02), box(0.1, 1.82, 0.08, W, 0.92, 0.91, 1.19, 0.02), box(1.94, 0.12, 0.08, W, 0, 1.84, 1.19, 0.02), door(-1), door(1), hay(2.0, 0.9, 0.25), hay(-2.0, 0.9, -0.25));
  } };
  own.palette3 = { name: 'Краски', build: () => {
    const s = new THREE.Shape(); s.absellipse(0, 0, 1.0, 0.8, 0, 6.283); const h = new THREE.Path(); h.absarc(0.48, -0.34, 0.17, 0, 6.283); s.holes.push(h); const p = extr(s, 0.1, 0xe0a466, 0.05);
    const cs = [0xff5a5a, 0xffcb2e, 0x4cc363, 0x3fa2ff, 0xa77bff], dabs = cs.map((c, i) => { const a = 0.55 + i * 0.72; return scl(ball(0.19, mat(c, { roughness: 0.2 }), Math.cos(a) * 0.63, Math.sin(a) * 0.47, 0.1), 1, 1, 0.5); });
    const br = grp(cyl(0.05, 0.035, 1.5, 0x4aa8ff, 0, 0, 0), cyl(0.065, 0.065, 0.2, 0xd8dee8, 0, 0.8, 0), scl(ball(0.1, 0xff5a5a, 0, 1.02, 0), 0.9, 1.9, 0.9)); br.position.set(0.55, 0.1, 0.34); br.rotation.z = -0.65;
    const g = grp(p, dabs, br); g.rotation.x = -0.35; g.position.y = 0.95; return grp(g);
  } };
  own.pz3 = { name: 'Пазл', build: () => {
    const pc = (c, x, y, rz) => { const s = new THREE.Shape(); s.moveTo(-0.5, -0.5); s.lineTo(0.5, -0.5); s.lineTo(0.5, -0.12); s.absarc(0.62, 0, 0.17, -2.36, 2.36, false); s.lineTo(0.5, 0.12); s.lineTo(0.5, 0.5); s.lineTo(0.12, 0.5); s.absarc(0, 0.62, 0.17, -0.78, 3.93, false); s.lineTo(-0.12, 0.5); s.lineTo(-0.5, 0.5); s.closePath(); const m = extr(s, 0.2, c, 0.05); m.position.set(x, y, 0); m.rotation.z = rz; return m; };
    return grp(pc(0x3fa2ff, -0.58, 0.62, 0.06), pc(0xffcb2e, 0.66, 0.6, 1.5), pc(0xff5a5a, 0.1, 1.8, -0.22));
  } };
  own.wheel3 = { name: 'Колесо', build: () => { const g = grp(tor(0.72, 0.28, 0x39424f, 0, 0, 0), rot(cyl(0.6, 0.6, 0.3, 0xffcb2e, 0, 0, 0), Math.PI / 2), rot(cyl(0.2, 0.2, 0.4, 0xff8a3d, 0, 0, 0), Math.PI / 2)); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; g.add(rot(box(0.2, 0.1, 0.5, 0x2c343f, Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0, 0.03), 0, 0, a + 1.57)); } for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; g.add(ball(0.07, 0xfffaf0, Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0.15)); } g.position.y = 1; return grp(g); } };
  own.nut3 = { name: 'Гайка', build: () => { const s = new THREE.Shape(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 0.9, Math.sin(a) * 0.9); } s.closePath(); const h = new THREE.Path(); h.absarc(0, 0, 0.42, 0, 6.283); s.holes.push(h); const m = extr(s, 0.42, mat(0xffc22e, { metalness: 0.35, roughness: 0.28 }), 0.08); m.position.y = 1; return grp(m); } };
  // груша из набора еды на картинке похожа на авокадо, поэтому своя
  own.pear = { name: 'Груша', build: () => { const l = new THREE.Shape(); l.moveTo(0, 0); l.quadraticCurveTo(0.2, 0.3, 0.6, 0.2); l.quadraticCurveTo(0.42, -0.1, 0, 0); const f = extr(l, 0.02, 0x4cb04a, 0.02); f.position.set(0.03, 1.5, 0); return grp(lathe([[0, 0], [0.26, 0.02], [0.5, 0.2], [0.56, 0.46], [0.46, 0.76], [0.3, 1.02], [0.24, 1.24], [0.14, 1.38], [0, 1.42]], 0xd6d23a), rot(cyl(0.035, 0.03, 0.3, 0x8a5a32, 0.02, 1.52, 0), 0, 0, -0.15), f); } };
  for (const k in own) M[k] = Object.assign({ p: 'own/' + k, kind: 'prop' }, own[k]);
  M.dragon.kind = 'pet'; M.snowman.kind = 'pet';

  // вагончики и кубики разных цветов
  T.TOY = { red: 0xff5a5a, blue: 0x3fa2ff, yellow: 0xffcb2e, green: 0x5fce6b, purple: 0xa77bff, orange: 0xff9a3d, pink: 0xff8ac6, white: 0xfdfbff, brown: 0xc98d5a };
  T.TOY_NAMES = { red: 'красный', blue: 'синий', yellow: 'жёлтый', green: 'зелёный', purple: 'фиолетовый', orange: 'оранжевый', pink: 'розовый' };
  for (const c in T.TOY) {
    const col = T.TOY[c];
    M['wagon_' + c] = { p: 'own/wagon_' + c, kind: 'prop', name: 'Вагончик', build: () => grp(box(1.3, 0.62, 0.8, col, 0, 0.62, 0, 0.1), box(1.14, 0.3, 0.64, 0x5b4636, 0, 0.82, 0, 0.04), box(1.4, 0.1, 0.5, 0x3b4a66, 0, 0.32, 0, 0.03), [[-0.42, 0.42], [0.42, 0.42], [-0.42, -0.42], [0.42, -0.42]].map(([x, z]) => rot(grp(cyl(0.2, 0.2, 0.1, 0x3b4a66), cyl(0.09, 0.09, 0.12, 0xffd23f)), Math.PI / 2)).map((w, i) => { w.position.set(i % 2 ? 0.42 : -0.42, 0.2, i < 2 ? 0.42 : -0.42); return w; })) };
    M['cube_' + c] = { p: 'own/cube_' + c, kind: 'prop', name: 'Кубик', build: () => box(1, 1, 1, col, 0, 0.5, 0, 0.12) };
    M['tube_' + c] = { p: 'own/tube_' + c, kind: 'prop', name: 'Столбик', build: () => cyl(0.46, 0.46, 1, col, 0, 0.5, 0) };
    M['roof_' + c] = { p: 'own/roof_' + c, kind: 'prop', name: 'Крыша', build: () => { const s = new THREE.Shape(); s.moveTo(-0.5, 0.05); s.lineTo(0.5, 0.05); s.lineTo(0, 0.78); s.closePath(); return grp(extr(s, 0.86, col, 0.07)); } };
    M['cone_' + c] = { p: 'own/cone_' + c, kind: 'prop', name: 'Башенка', build: () => cone(0.52, 1, col, 0, 0.5, 0) };
    M['arch_' + c] = { p: 'own/arch_' + c, kind: 'prop', name: 'Арка', build: () => { const s = new THREE.Shape(); s.moveTo(-0.95, 0.05); s.lineTo(-0.95, 0.95); s.lineTo(0.95, 0.95); s.lineTo(0.95, 0.05); s.lineTo(0.48, 0.05); s.absarc(0, 0.05, 0.48, 0, Math.PI, false); s.lineTo(-0.95, 0.05); return grp(extr(s, 0.88, col, 0.05)); } };
  }

  // ---------------- Дополнительные модели Kenney ----------------
  const add = (kit, kind, list) => { for (const id in list) { const v = list[id]; M[id] = { p: kit + '/' + v[0], kind, name: v[1] }; } };
  add('cube-pets', 'pet', { hog: ['animal-hog', 'Кабанчик'], koala: ['animal-koala', 'Коала'], polar: ['animal-polar', 'Белый мишка'], crab: ['animal-crab', 'Крабик'], beaver: ['animal-beaver', 'Бобёр'], caterpillar: ['animal-caterpillar', 'Гусеница'] });
  add('mini-characters', 'char', { robot: ['character-robot', 'Робот'], alien: ['character-alien', 'Инопланетянин'], doctor: ['character-male-e', 'Доктор'], barber: ['character-female-c', 'Парикмахер'], teacher: ['character-female-c', 'Воспитатель'], cop: ['character-male-c', 'Полицейский'], friend: ['character-male-d', 'Друг'] });
  add('mini-characters', 'prop', { suitcase: ['item-luggage', 'Чемодан'], glasses: ['aid-glasses', 'Очки'] });
  add('nature-kit', 'prop', { palm: ['tree_palm', 'Пальма'], pine: ['tree_pineRoundA', 'Ёлка'], pineTall: ['tree_pineTallA', 'Ёлка'], treeCone: ['tree_cone', 'Дерево'], tent: ['tent_smallOpen', 'Палатка'], campfire: ['campfire_logs', 'Костёр'], canoe: ['canoe', 'Лодка'], log: ['log', 'Бревно'], stump: ['stump_round', 'Пенёк'], stumpOld: ['stump_old', 'Пенёк'], lily: ['lily_large', 'Кувшинка'], cactus: ['cactus_tall', 'Кактус'], wheatS: ['crops_wheatStageA', 'Росток'], wheat: ['crops_wheatStageB', 'Пшеница'], leafs: ['crops_leafsStageA', 'Листики'], rockL: ['rock_largeA', 'Камень'], rockL2: ['rock_largeB', 'Камень'], mushroomT: ['mushroom_tan', 'Гриб'], mushrooms: ['mushroom_redGroup', 'Грибы'], signpost: ['sign', 'Указатель'], bridge: ['bridge_wood', 'Мостик'] });
  add('furniture-kit', 'prop', { sofa: ['loungeSofa', 'Диван'], tvset: ['televisionVintage', 'Телевизор'], fridge: ['kitchenFridge', 'Холодильник'], stove: ['kitchenStove', 'Плита'], ksink: ['kitchenSink', 'Раковина'], toilet: ['toilet', 'Горшок'], sink: ['bathroomSink', 'Умывальник'], mirror: ['bathroomMirror', 'Зеркало'], desk: ['desk', 'Стол'], deskChair: ['chairDesk', 'Кресло'], books: ['books', 'Книги'], boxOpen: ['cardboardBoxOpen', 'Коробка'], boxClosed: ['cardboardBoxClosed', 'Коробка'], bookcase: ['bookcaseOpen', 'Полка'], floorLamp: ['lampRoundFloor', 'Лампа'], armchair: ['loungeChair', 'Кресло'], woodTable: ['tableCross', 'Стол'], bench: ['bench', 'Лавочка'], coffeeTable: ['tableCoffee', 'Столик'], plantS: ['plantSmall1', 'Цветок'], coatRack: ['coatRackStanding', 'Вешалка'], trashcan: ['trashcan', 'Мусорка'], washer: ['washer', 'Стиральная машина'], bunk: ['bedBunk', 'Кроватка'], rugR: ['rugRounded', 'Коврик'], shower: ['showerRound', 'Душ'], stool: ['stoolBar', 'Стульчик'], cabinet: ['kitchenCabinet', 'Шкафчик'], radio: ['radio', 'Радио'], shelfLow: ['bookcaseOpenLow', 'Полка'] });
  add('food-kit', 'prop', { pizza: ['pizza', 'Пицца'], sandwich: ['sandwich', 'Бутерброд'], soup: ['bowl-soup', 'Суп'], egg: ['egg-cooked', 'Яичница'], broccoli: ['broccoli', 'Брокколи'], tomato: ['tomato', 'Помидор'], lemon: ['lemon', 'Лимон'], cherries: ['cherries', 'Вишня'], pineapple: ['pineapple', 'Ананас'], popsicle: ['popsicle', 'Мороженое'], spoon: ['utensil-spoon', 'Ложка'], honey: ['honey', 'Мёд'], cabbage: ['cabbage', 'Капуста'], eggplant: ['eggplant', 'Баклажан'], pancakes: ['pancakes', 'Блинчики'], milk: ['carton', 'Молоко'], barrel: ['barrel', 'Бочка'], paperbag: ['bag', 'Пакет'], croissant: ['croissant', 'Булочка'], gingerbread: ['ginger-bread', 'Пряник'], pie: ['pie', 'Пирог'] });
  M.wheat.tint = { woodInner: 0xf2c14b, wood: 0xf2c14b, grass: 0xe0b040 };
  add('mini-arena', 'prop', { trophy: ['trophy', 'Кубок'] });
  add('toy-car-kit', 'prop', { finish: ['gate-finish', 'Финиш'], itembox: ['item-box', 'Сюрприз'], pineToy: ['tree-pine', 'Ёлка'] });
  add('castle-kit', 'prop', { towerHigh: ['tower-square-top-roof-high', 'Башня'], castleFlag: ['flag', 'Флаг'], castleWallH: ['wall-half', 'Стена'], castleDoor: ['wall-doorway', 'Ворота'] });
  add('car-kit', 'car', { hatch: ['hatchback-sports', 'Машинка'], kart: ['kart-oobi', 'Карт'], deliveryvan: ['delivery', 'Грузовик'] });
})(window.T);
