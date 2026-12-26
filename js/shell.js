/* Оболочка: каталог игр и миров, ведущий, главное меню (3D-остров), первый запуск, миры, настройки */
(function (T) {
  'use strict';
  const el = T.el;

  // ---------------- Каталог игр ----------------
  // m — 3D-модель для иконки, col — светлый / основной / тень
  T.GAMES = {
    family:   { name: 'Моя семья', world: 'family', m: 'mom', col: ['#ffc2d9', '#ff6fa1', '#d94b80'] },
    peekaboo: { name: 'Кто в домике?', world: 'family', m: 'house2', col: ['#ffd0b8', '#ff7a59', '#d4573a'] },
    whois:    { name: 'Посылка', world: 'family', m: 'deliveryvan', col: ['#ffe39a', '#ffb21e', '#d98d0b'] },
    feelings: { name: 'Чувства', world: 'family', m: 'heart3', col: ['#ffd6e0', '#ff8fa8', '#d9667f'] },
    breath:   { name: 'Подыши со мной', world: 'family', m: 'balloon', col: ['#c9f3f0', '#4fc9c2', '#2b9f98'] },
    requests: { name: 'Просьбы', world: 'family', m: 'grandma', col: ['#ffd6b8', '#ff8a3d', '#d9681f'] },
    schedule: { name: 'Мой день', world: 'family', m: 'bed', col: ['#fff1a8', '#ffcf33', '#d9a90f'] },
    garage:   { name: 'Гараж', world: 'cars', m: 'tractor', col: ['#ffc9b8', '#e8665a', '#b9473d'] },
    cars:     { name: 'Кто едет?', world: 'cars', m: 'firetruck', col: ['#ffcfc4', '#ff5a4a', '#c83a2d'] },
    colors:   { name: 'Цвета', world: 'cars', m: 'race', mo: { color: 'purple' }, col: ['#dccbff', '#9b6bff', '#7447d6'] },
    wash:     { name: 'Мойка', world: 'cars', m: 'suv', mo: { decorate: 'soapy', color: 'red' }, col: ['#bff2f7', '#3cc6d6', '#1f9aa8'] },
    traffic:  { name: 'Светофор', world: 'cars', m: 'light3', col: ['#cfe0f0', '#6f8ba8', '#4e6884'] },
    field:    { name: 'Поле', world: 'cars', m: 'bulldozer', col: ['#e6f6b0', '#a6d64a', '#7cad26'] },
    dressup:  { name: 'Наряди принцессу', world: 'princess', m: 'princess', mo: { decorate: 'princess' }, col: ['#ffd1ec', '#ff6fc4', '#d64a9f'] },
    teaparty: { name: 'Чаепитие', world: 'princess', m: 'cake', col: ['#ffe2c7', '#ffa76b', '#d9804a'] },
    bedtime:  { name: 'Спокойной ночи', world: 'princess', m: 'bed', col: ['#cfd6ff', '#7c8cff', '#5563d6'] },
    animals:  { name: 'Кто как говорит?', world: 'animals', m: 'dog', col: ['#c8f3b0', '#5cc15a', '#3c9a3c'] },
    feed:     { name: 'Покорми зверят', world: 'animals', m: 'panda', col: ['#ffe7a8', '#ffc53d', '#d99d12'] },
    shadow:   { name: 'Чья тень?', world: 'animals', m: 'giraffe', mo: { decorate: 'shadow' }, col: ['#d9dcf5', '#8a93d6', '#646db0'] },
    memory:   { name: 'Найди пару', world: 'animals', m: 'cat', col: ['#e3d4ff', '#a37bff', '#7c55d9'] },
    shapes:   { name: 'Формы', world: 'learn', m: 'shapes3', col: ['#c4ecff', '#3fb4f2', '#1f8cc9'] },
    sort:     { name: 'Разложи по местам', world: 'learn', m: 'boxOpen', col: ['#ffe2c2', '#ff9f45', '#d97c24'] },
    sizes:    { name: 'Большой и маленький', world: 'learn', m: 'giraffe', col: ['#fff0a6', '#f7c325', '#cf9c0a'] },
    count:    { name: 'Считаем', world: 'learn', m: 'apple', col: ['#ffd4cc', '#ff6b5a', '#d34a3a'] },
    pattern:  { name: 'Паровозик', world: 'learn', m: 'engine3', col: ['#cfe9ff', '#4aa8ff', '#2a7fd6'] },
    puzzle:   { name: 'Пазлы', world: 'learn', m: 'pz3', col: ['#d5f7d0', '#58c867', '#379e47'] },
    letters:  { name: 'Буквы', world: 'learn', m: 'abc3', col: ['#ffd1ec', '#ff7fc0', '#d9579b'] },
    imitate:  { name: 'Повторяй за мной', world: 'learn', m: 'hostAuto', col: ['#e4dcff', '#9c86f5', '#7460cf'] },
    studio:   { name: 'Мои истории', world: 'stories', m: 'dragon', col: ['#ffd3f0', '#f56cc6', '#c9469d'] },
    social:   { name: 'Как это бывает', world: 'stories', m: 'doctor', col: ['#c8f5ec', '#3fc4ac', '#23917d'] },
    seq:      { name: 'Что сначала?', world: 'stories', m: 'sprout', col: ['#e2f7b8', '#8fce3f', '#6aa51f'] },
    cartoons: { name: 'Мультики', world: 'stories', m: 'tv3', col: ['#cbd2ff', '#6b7bff', '#4a58d6'] },
    draw:     { name: 'Рисую', world: 'art', m: 'pencil3', col: ['#fff0a6', '#ffc53d', '#d99d12'] },
    paint:    { name: 'Раскраски', world: 'art', m: 'palette3', col: ['#ffd4cc', '#ff7d6b', '#d9553f'] },
    build:    { name: 'Построй сам', world: 'art', m: 'bld3', col: ['#cfe9ff', '#4aa8ff', '#2a7fd6'] },
    music:    { name: 'Музыка', world: 'art', m: 'drum3', col: ['#e3d4ff', '#a37bff', '#7c55d9'] },
    trace:    { name: 'Дорожки', world: 'art', m: 'kart', col: ['#d5f7d0', '#58c867', '#379e47'] }
  };
  // place — 3D-место на заднем плане экрана мира (снимок собирает tools/snaps.mjs)
  T.WORLDS = [
    { id: 'family', name: 'Семья', m: 'mom', col: ['#ffc2d9', '#ff6fa1', '#d94b80'], scene: 'home' },
    { id: 'cars', name: 'Машинки', m: 'tractor', col: ['#ffd0b0', '#ff7a33', '#d95a1a'], scene: 'road' },
    { id: 'princess', name: 'Принцессы', m: 'princess', mo: { decorate: 'princess' }, col: ['#ffd1ec', '#ff6fc4', '#d64a9f'], scene: 'castle' },
    { id: 'animals', name: 'Зверята', m: 'dog', col: ['#c8f3b0', '#5cc15a', '#3c9a3c'], scene: 'forest' },
    { id: 'learn', name: 'Учимся', m: 'giraffe', col: ['#c2e2ff', '#4aa8ff', '#2a7fd6'], scene: 'meadow' },
    { id: 'stories', name: 'Истории', m: 'book3', col: ['#e3d4ff', '#a37bff', '#7c55d9'], scene: 'sea' },
    { id: 'art', name: 'Творчество', m: 'rainbow', col: ['#fff0a6', '#ffb927', '#d98d0b'], scene: 'playroom' }
  ];
  T.gameOn = id => !!T.sections[id] && T.settings.sections[id] !== false && (id !== 'cartoons' || T.settings.cartoonsInMenu !== false);
  /** Игры мира, которые включены */
  T.worldGames = w => Object.keys(T.GAMES).filter(id => T.GAMES[id].world === w && T.gameOn(id));
  T.hostModel = () => (T.settings.host === 'boy' ? 'hostBoy' : 'hostGirl');

  // ---------------- «Моя машинка» (гараж, награды) ----------------
  /** Машинки, которые открываются наградами, по порядку */
  T.UNLOCK3D = ['tractor', 'firetruck', 'ambulance', 'police', 'bulldozer', 'race', 'garbage', 'taxi', 'truck', 'monster'];
  /** Модели, которые можно перекрасить (у спецмашин свой цвет) */
  T.COLORABLE = new Set(['tractor', 'bulldozer', 'race', 'sedan', 'suv', 'van', 'truck']);
  T.myCar = function () {
    const S = T.settings;
    const id = S.car3d && T.M3D[S.car3d] ? S.car3d : 'tractor';
    return { id, color: T.COLORABLE.has(id) ? (S.carColor || 'red') : undefined };
  };
  /** Живая 3D-машинка ребёнка в блоке */
  T.myCarEl = function (cls, o) {
    const d = el('div', { class: 'mycar ' + (cls || '') });
    const c = T.myCar();
    if (T.g3d.ok) d._live = T.live.attach(d, c.id, Object.assign({ color: c.color, yaw: -0.6, tilt: 0.28, fit: 0.95 }, o || {}));
    else d.innerHTML = T.art.myTractor();
    return d;
  };
  T.hostName = () => (T.settings.host === 'boy' ? 'Миша' : 'Соня');

  /** Похвала с учётом пола ребёнка */
  T.praise = function () {
    const n = T.childName();
    const g = T.settings.gender;
    const base = ['Молодец!', 'Отлично!', 'Здорово!', 'Ура! Получилось!', 'Вот это да!', 'Супер!'];
    if (g === 'girl') base.push('Умница!', 'Ты умничка!');
    if (g === 'boy') base.push('Ты молодчина!', 'Какой ты молодец!');
    const p = T.pick(base);
    // имя — отдельным предложением: частые имена записаны тем же голосом ведущего
    return n && Math.random() < 0.35 ? n + '! ' + p : p;
  };

  // ---------------- Иконки ----------------
  const SVG_ICONS = {
    tv: () => T.art.tv(),
    shapes: () => `<svg viewBox="0 0 120 120"><defs><linearGradient id="shA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8f8f"/><stop offset="1" stop-color="#e5453d"/></linearGradient><linearGradient id="shB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#ffbf1f"/></linearGradient><linearGradient id="shC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#3f8fe8"/></linearGradient></defs><circle cx="38" cy="40" r="26" fill="url(#shA)"/><rect x="62" y="16" width="46" height="46" rx="8" fill="url(#shC)"/><path d="M60 64 L92 112 L28 112Z" fill="url(#shB)" stroke="#ffbf1f" stroke-width="6" stroke-linejoin="round"/><circle cx="30" cy="30" r="7" fill="#fff" opacity=".5"/><rect x="70" y="22" width="14" height="8" rx="4" fill="#fff" opacity=".5"/></svg>`
  };
  /** Иконка игры/мира: 3D-снимок модели или SVG */
  T.icon = function (spec, cls) {
    const box = el('div', { class: 'gicon ' + (cls || '') });
    let m = spec.m;
    if (m === 'hostAuto') m = T.hostModel();
    if (m && T.g3d.ok) box.appendChild(T.g3d.img(m, Object.assign({ px: 256 }, spec.mo || {})));
    else box.innerHTML = spec.svg && SVG_ICONS[spec.svg] ? SVG_ICONS[spec.svg]() : (T.art.animal ? T.art.animal('dog') : '');
    return box;
  };

  // ---------------- Ведущий (3D в углу + облачко речи) ----------------
  const H = T.host = { visible: false, handle: null, model: null };
  H.init = function () {
    H.el = el('div', { id: 'host', 'aria-hidden': 'true' });
    H.bubble = el('div', { id: 'hostBubble' });
    H.tap = el('button', { id: 'hostTap', 'aria-label': 'Ведущий' });
    H.tap.addEventListener('click', () => { H.cheer(); if (H.last) T.say(H.last); });
    document.body.append(H.el, H.tap, H.bubble);
    let hideT = null;
    T.onSpeech(text => {
      if (text) {
        H.last = text;
        clearTimeout(hideT);
        H.bubble.textContent = text.length > 90 ? text.slice(0, 88) + '…' : text;
        H.bubble.classList.toggle('show', H.visible);
        H.el.classList.add('talk');
        if (H.handle && H.handle.h && H.handle.h.actions['emote-yes'] && Math.random() < 0.5) H.handle.play('emote-yes', { once: true, then: 'idle' });
      } else {
        H.el.classList.remove('talk');
        hideT = setTimeout(() => H.bubble.classList.remove('show'), 900);
      }
    });
  };
  H.show = function (on) {
    H.visible = !!on;
    document.body.classList.toggle('host-on', H.visible);
    if (!H.visible) { H.bubble.classList.remove('show'); return; }
    const want = T.hostModel();
    if (H.model !== want || !H.handle || !H.handle.el.isConnected) {
      if (H.handle) H.handle.detach();
      H.model = want;
      H.handle = T.live.attach(H.el, want, { yaw: 0.35, tilt: 0.12, fit: 0.95, ay: 0.97 });
    }
  };
  H.cheer = function () { if (H.handle) H.handle.jump(); };

  // ===================== ГЛАВНОЕ МЕНЮ (3D-остров) =====================
  // Сцена меню остаётся в памяти: домой возвращаемся мгновенно. Неподвижное (still) не пересчитываем.
  async function buildIsland(api) {
    const THREE = window.THREE, g = T.g3d;
    const { scene, camera } = api;
    camera.position.set(0, 6.4, 17.5); camera.lookAt(-1.2, 1.0, 0);
    scene.add(g.island(8.2));
    // дорожка
    const path = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40), new THREE.MeshStandardMaterial({ color: 0xe9cf9a, roughness: 1 }));
    path.rotation.x = -Math.PI / 2; path.position.set(-1.6, 0.01, 1.6); path.scale.set(1.5, 0.75, 1); path.receiveShadow = true; scene.add(path);
    // пруд
    const pond = new THREE.Mesh(new THREE.CircleGeometry(1.15, 40), new THREE.MeshStandardMaterial({ color: 0x6fd0ff, roughness: 0.12, metalness: 0.1 }));
    pond.rotation.x = -Math.PI / 2; pond.position.set(4.7, 0.015, 3.3); pond.scale.set(1.3, 0.72, 1); scene.add(pond);
    const add = (id, p) => api.add(id, p).catch(() => null), deco = (id, p) => add(id, Object.assign({ still: true }, p));
    const [tractor, host, dog, cat, chick] = await Promise.all([
      add(T.myCar().id, { x: -2.6, z: 1.4, ry: 0.55, size: 3.0, color: T.myCar().color }),
      add(T.hostModel(), { x: 1.2, z: 2.6, ry: -0.25, size: 1.9 }),
      add('dog', { x: 3.6, z: 1.6, ry: -0.6, size: 1.0 }),
      add('cat', { x: -5.2, z: 2.2, ry: 0.7, size: 0.9 }),
      add('chick', { x: 0.2, z: 4.4, ry: 0.2, size: 0.55 })
    ]);
    const [, , , , hot] = await Promise.all([
      deco('house2', { x: 2.6, z: -3.6, ry: -0.35, size: 5.2 }),
      deco('treeOak', { x: -5.3, z: -2.9, size: 4.6 }), deco('treeFat', { x: 6.0, z: -1.2, size: 3.6 }), deco('tree', { x: -2.0, z: -5.2, size: 4.2 }),
      add('hotair', { x: 1, y: 5.4, z: -9, ry: 0.4, size: 2.6 }),
      deco('bush', { x: 5.6, z: 1.7, size: 1.2 }), deco('bushS', { x: -6.6, z: 0.4, size: 1.0 }), deco('bush', { x: -0.4, z: -4.0, size: 1.2 }),
      deco('flowerR', { x: -3.6, z: 4.4, size: 0.7 }), deco('flowerY', { x: 2.4, z: 5.0, size: 0.7 }), deco('flowerP', { x: 3.1, z: 4.4, size: 0.7 }),
      deco('flowerY', { x: -6.0, z: 3.4, size: 0.6 }), deco('flowerR', { x: 6.6, z: 0.8, size: 0.6 }), deco('mushroom', { x: -4.4, z: -0.6, size: 0.6 }),
      deco('fence', { x: -1.4, z: -2.7, ry: 0.05, size: 1.6 }), deco('fence', { x: 0.2, z: -2.75, ry: -0.02, size: 1.6 }),
      deco('rock', { x: 5.0, z: -3.2, size: 0.9 }), deco('lily', { x: 4.4, z: 3.4, size: 0.5 }), deco('lily', { x: 5.2, z: 3.0, ry: 2, size: 0.38 })
    ]);
    const clouds = [];
    for (let i = 0; i < 5; i++) { const c = g.cloud(); c.position.set(-14 + i * 7, 7 + (i % 2) * 1.4, -9 - (i % 3) * 3); c.scale.setScalar(0.9 + (i % 3) * 0.35); scene.add(c); clouds.push(c); }
    const sun = new THREE.Mesh(new THREE.SphereGeometry(1.6, 32, 20), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
    sun.position.set(11, 10, -16); scene.add(sun);
    // касания: каждый на острове отвечает (маленький сюрприз, без заданий)
    let drive = null, hop = 0;
    if (tractor) api.onPick(tractor.root, () => {
      if (drive) return;
      T.sfx.beep(); T.sfx.engine(1.4);
      const t0 = performance.now(), x0 = tractor.root.position.x;
      drive = t => { const k = Math.min(1, (t - t0) / 1600); tractor.root.position.x = x0 + Math.sin(k * Math.PI) * 1.4; tractor.wheels.forEach(w => { w.rotation.x += 0.25 * Math.cos(k * Math.PI); }); if (k >= 1) drive = null; };
    });
    if (host) api.onPick(host.root, () => { host.play('jump', { once: true, then: 'idle' }); T.say(T.pick(['Привет!', 'Давай играть!', 'Нажми «Играть»!'])); });
    if (dog) api.onPick(dog.root, () => { dog.play('gesture-positive', { once: true, then: 'walk' }); T.say('Гав-гав!'); });
    if (cat) api.onPick(cat.root, () => { cat.play('gesture-positive', { once: true, then: 'idle' }); T.say('Мяу!'); });
    if (chick) api.onPick(chick.root, () => { hop = 1; chick.play('gesture-positive', { once: true, then: 'idle' }); T.say('Пи-пи-пи!'); });
    if (hot) api.onPick(hot.root, () => { T.sfx.whoosh ? T.sfx.whoosh() : T.sfx.pop(); T.confetti(24); });
    if (dog) dog.play('walk');
    // остров чуть поворачивается вслед за пальцем или мышкой
    let ang = 0, px = 0, want = 0;
    const calm = () => T.settings.lessMotion;
    addEventListener('pointermove', e => { want = (e.clientX / innerWidth - 0.5) * 2; }, { passive: true });
    return {
      update(dt, t) {
        px += ((calm() ? 0 : want) - px) * Math.min(1, dt * 2.2);
        camera.position.x = (calm() ? 0 : Math.sin(t * 0.15) * 1.1) + px * 1.5; camera.lookAt(-1.2, 1.0, 0);
        clouds.forEach((c, i) => { c.position.x += dt * (0.35 + i * 0.05); if (c.position.x > 18) c.position.x = -18; });
        if (hot) { hot.root.position.x += dt * 0.28; if (hot.root.position.x > 19) hot.root.position.x = -19; hot.root.position.y = 5.4 + Math.sin(t * 0.5) * 0.4; }
        if (dog) { ang += dt * 0.35; dog.root.position.set(2.6 + Math.cos(ang) * 1.5, 0, 0.9 + Math.sin(ang) * 0.9); dog.root.rotation.y = -ang + Math.PI; }
        hop = Math.max(0, hop - dt); if (chick) chick.root.position.y = Math.abs(Math.sin(t * 3)) * (0.12 + hop * 0.5);
        if (drive) drive(t * 1000);
      }
    };
  }

  T.sections.menu = {
    tokens: false, host: false, scene: 'meadow', world: true,
    async enter(root, ctx) {
      if (!T.settings.profileDone) { T.app.go('hello'); return; }
      const sc = el('div', { class: 'screen menu3d' });
      root.appendChild(sc);
      const name = T.childName();
      sc.appendChild(el('div', { class: 'logo3d' }, el('span', { class: 'l1' }, 'Тракторёнок'), el('span', { class: 'l2' }, name ? 'Привет, ' + name + '!' : 'Играем и учимся')));
      const play = el('button', { class: 'play-big' }, el('span', { class: 'pb-ico', html: T.art.playWhite() }), el('span', { class: 'pb-txt' }, 'Играть'));
      play.addEventListener('click', () => { T.unlockAudio(); T.sfx.pop(); T.app.play(); });
      const settings = el('button', { class: 'set-btn', html: T.art.gear() + '<span>Настройки</span>' });
      settings.addEventListener('click', () => { T.sfx.click(); T.app.go('settings'); });
      sc.append(play, settings);
      const dock = el('div', { class: 'world-dock' });
      T.WORLDS.forEach((w, i) => {
        if (!T.worldGames(w.id).length) return;
        const b = el('button', { class: 'world-tile', style: { '--l': w.col[0], '--c': w.col[1], '--d': w.col[2], animationDelay: (0.15 + i * 0.07) + 's' } },
          T.icon(w), el('span', { class: 'wt-name' }, w.name));
        b.addEventListener('click', () => { T.unlockAudio(); T.sfx.pop(); T.app.go('world', { id: w.id }); });
        dock.appendChild(b);
      });
      sc.appendChild(dock);
      const ok = T.g3d.ok ? await ctx.w(T.world.show(buildIsland, { fogNear: 22, fogFar: 60, key: [T.myCar().id, T.myCar().color, T.hostModel()].join('|') })) : null;
      if (!ok) sc.classList.add('no3d');
      if (!T.app._greeted) {
        T.app._greeted = true;
        await ctx.sleep(500);
        T.say(name ? `Привет! ${name}! Я ${T.hostName()}. Давай играть!` : `Привет! Я ${T.hostName()}. Давай играть!`);
      }
    }
  };

  // ===================== ПЕРВЫЙ ЗАПУСК =====================
  T.sections.hello = {
    tokens: false, host: false, scene: 'meadow',
    async enter(root, ctx) {
      const S = T.settings;
      const sc = el('div', { class: 'screen hello' });
      root.appendChild(sc);
      const title = el('div', { class: 'hello-title' });
      const row = el('div', { class: 'hello-row' });
      const foot = el('div', { class: 'hello-foot' });
      sc.append(title, row, foot);
      const step = async (n) => {
        row.innerHTML = ''; foot.innerHTML = '';
        if (n === 1) {
          title.textContent = 'Кто будет играть?';
          [['boy', 'Мальчик', 'boy'], ['girl', 'Девочка', 'girl']].forEach(([id, label, model], i) => {
            const card = el('button', { class: 'pick-card' + (S.gender === id ? ' sel' : ''), style: { animationDelay: i * .1 + 's' } }, el('div', { class: 'pc-stage' }), el('span', {}, label));
            row.appendChild(card);
            T.live.attach(card.firstChild, model, { yaw: i ? -0.35 : 0.35, anim: 'idle', fit: 0.9 });
            card.onclick = () => { T.unlockAudio(); T.sfx.pop(); S.gender = id; T.saveSettings(); step(2).catch(() => {}); };
          });
          await ctx.w(T.say('Привет! Кто будет играть? Мальчик или девочка?'));
        } else if (n === 2) {
          title.textContent = 'Выбери друга!';
          [['boy', 'Миша', 'hostBoy'], ['girl', 'Соня', 'hostGirl']].forEach(([id, label, model], i) => {
            const card = el('button', { class: 'pick-card' + (S.host === id ? ' sel' : ''), style: { animationDelay: i * .1 + 's' } }, el('div', { class: 'pc-stage' }), el('span', {}, label));
            row.appendChild(card);
            const h = T.live.attach(card.firstChild, model, { yaw: i ? -0.35 : 0.35, anim: 'idle', fit: 0.9 });
            card.onclick = async () => {
              T.sfx.pop(); S.host = id; T.saveSettings(); T.pickVoice(); T.loadPhrases();
              row.querySelectorAll('.pick-card').forEach(c => c.classList.toggle('sel', c === card));
              h.jump();
              await T.say(`Привет! Я ${label}! Будем играть вместе!`);
              if (ctx.alive) step(3).catch(() => {});
            };
          });
          await ctx.w(T.say('Выбери друга! Миша или Соня?'));
        } else {
          title.textContent = 'Как зовут ребёнка?';
          const inp = el('input', { class: 'name-input', type: 'text', placeholder: 'Имя (для взрослых)', maxlength: '20', value: S.childName || '' });
          const go = el('button', { class: 'b3d green big-go' }, 'Начать!');
          row.appendChild(el('div', { class: 'name-box' }, inp, el('div', { class: 'help' }, 'Ведущий будет звать ребёнка по имени. Можно пропустить.')));
          foot.appendChild(go);
          go.onclick = () => {
            S.childName = inp.value.trim(); S.profileDone = true; T.saveSettings();
            T.sfx.win(); T.app._greeted = false; T.app.go('menu');
          };
        }
      };
      step(1).catch(() => {});
    }
  };

  // ===================== МИР: список игр =====================
  T.sections.world = {
    tokens: false, host: true,
    get scene() { const w = T.WORLDS.find(x => x.id === (T.app._world || '')); return (w && w.scene) || 'meadow'; },
    async enter(root, ctx, params) {
      const w = T.WORLDS.find(x => x.id === params.id) || T.WORLDS[0];
      T.app._world = w.id;
      const sc = el('div', { class: 'screen world-screen', style: { '--l': w.col[0], '--c': w.col[1], '--d': w.col[2] } });
      root.appendChild(sc);
      sc.appendChild(el('div', { class: 'world-head' }, T.icon(w, 'wh-ico'), el('span', {}, w.name)));
      const ids = T.worldGames(w.id), cols = ids.length <= 4 ? Math.max(2, ids.length) : Math.ceil(ids.length / 2);
      const grid = el('div', { class: 'game-grid' + (ids.length > 4 ? ' two' : ''), style: { '--n': cols } });
      ids.forEach((id, i) => {
        const gm = T.GAMES[id];
        const stars = T.app.stars(id);
        const card = el('button', { class: 'game-card', style: { '--l': gm.col[0], '--c': gm.col[1], '--d': gm.col[2], animationDelay: 0.05 + i * 0.045 + 's' } },
          T.icon(gm, 'gc-ico'), el('span', { class: 'gc-name' }, gm.name),
          el('span', { class: 'gc-stars' }, [0, 1, 2].map(k => el('i', { class: k < stars ? 'on' : '' }))));
        card.addEventListener('click', () => { T.sfx.pop(); T.app.go(id); T.app.back = w.id; });
        grid.appendChild(card);
      });
      sc.appendChild(grid);
      T.say(w.name + '! Во что поиграем?');
    }
  };

  // ===================== НАСТРОЙКИ (как в играх) =====================
  function gate(root, onOk, onCancel) {
    const a = T.randInt(2, 6), b = T.randInt(2, 5);
    const wrap = el('div', { class: 'gate' });
    const box = el('div', { class: 'gate-box' }, el('div', { class: 'gate-t' }, 'Для взрослых'), el('div', { class: 'gate-q' }, `${a} + ${b} = ?`));
    const keys = el('div', { class: 'gate-keys' });
    T.shuffle([a + b, a + b + 1, a + b - 1, a + b + 2].filter(x => x > 0)).slice(0, 4).forEach(v => {
      const k = el('button', { class: 'b3d' }, String(v));
      k.onclick = () => { if (v === a + b) { T.sfx.ok ? T.sfx.ok() : T.sfx.click(); wrap.remove(); onOk(); } else { T.sfx.neutral(); wrap.remove(); onCancel(); } };
      keys.appendChild(k);
    });
    const cancel = el('button', { class: 'gate-cancel' }, 'Назад');
    cancel.onclick = () => { wrap.remove(); onCancel(); };
    box.append(keys, cancel); wrap.appendChild(box); root.appendChild(wrap);
  }
  T.sections.settings = {
    tokens: false, host: false, scene: 'meadow',
    enter(root, ctx) {
      const sc = el('div', { class: 'screen set-screen' });
      root.appendChild(sc);
      gate(sc, () => draw(), () => T.app.go('menu'));
      function draw() {
        const S = T.settings;
        const panel = el('div', { class: 'set-panel' });
        sc.appendChild(panel);
        panel.appendChild(el('div', { class: 'set-title' }, 'Настройки'));
        const sec = (title, ...kids) => el('div', { class: 'set-sec' }, el('div', { class: 'set-h' }, title), ...kids);
        // кто играет
        const genderRow = el('div', { class: 'seg' });
        [['boy', 'Мальчик'], ['girl', 'Девочка']].forEach(([id, t]) => {
          const b = el('button', { class: 'seg-b' + (S.gender === id ? ' sel' : '') }, t);
          b.onclick = () => { S.gender = id; T.saveSettings(); genderRow.querySelectorAll('.seg-b').forEach(x => x.classList.toggle('sel', x === b)); T.sfx.click(); };
          genderRow.appendChild(b);
        });
        const nameInp = el('input', { class: 'set-input', type: 'text', value: S.childName || '', placeholder: 'Имя ребёнка', maxlength: '20' });
        nameInp.oninput = () => { S.childName = nameInp.value.trim(); T.saveSettings(); };
        // ведущий
        const hostRow = el('div', { class: 'host-pick' });
        [['boy', 'Миша', 'hostBoy'], ['girl', 'Соня', 'hostGirl']].forEach(([id, t, m]) => {
          const b = el('button', { class: 'hp-card' + (S.host === id ? ' sel' : '') }, el('div', { class: 'hp-stage' }), el('span', {}, t));
          hostRow.appendChild(b);
          const h = T.live.attach(b.firstChild, m, { yaw: id === 'boy' ? 0.35 : -0.35, fit: 0.9 });
          b.onclick = () => { S.host = id; S.voiceName = ''; T.saveSettings(); T.pickVoice(); T.loadPhrases(); hostRow.querySelectorAll('.hp-card').forEach(x => x.classList.toggle('sel', x === b)); h.jump(); T.say('Привет! Я ' + t + '!'); };
        });
        // голос
        const vSel = el('select', { class: 'set-input' });
        const fillV = () => {
          vSel.innerHTML = '';
          vSel.appendChild(el('option', { value: '' }, 'Автоматически (лучший)'));
          T.ruVoices().forEach(v => { const o = el('option', { value: v.name }, v.name + (T.voiceGender(v) === 'm' ? ' · муж.' : T.voiceGender(v) === 'f' ? ' · жен.' : '')); if (v.name === S.voiceName) o.selected = true; vSel.appendChild(o); });
        };
        fillV(); if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', fillV);
        vSel.onchange = () => { S.voiceName = vSel.value; T.saveSettings(); T.pickVoice(); T.say('Привет! Так я говорю.'); };
        const listen = el('button', { class: 'b3d yellow small-btn' }, 'Послушать');
        listen.onclick = () => { T.unlockAudio(); T.say('Привет! Кто говорит гав-гав? ' + T.praise()); };
        // звук
        const slider = (key, label) => {
          const r = el('input', { type: 'range', min: 0, max: 1, step: 0.05, value: S.vol[key] });
          r.oninput = () => { S.vol[key] = +r.value; T.saveSettings(); };
          r.onchange = () => { if (key === 'sfx') T.sfx.pop(); if (key === 'music') T.sfx.win(); if (key === 'voice') T.say('Вот так.'); };
          return el('label', { class: 'slider' }, el('span', {}, label), r);
        };
        const toggle = (obj, key, label, after) => {
          const b = el('button', { class: 'tgl' + (obj[key] ? ' on' : '') }, el('i'), el('span', {}, label));
          b.onclick = () => { obj[key] = !obj[key]; b.classList.toggle('on', !!obj[key]); T.saveSettings(); T.sfx.click(); if (after) after(); };
          return b;
        };
        const sess = el('div', { class: 'seg' });
        [[5, '5 мин'], [7, '7 мин'], [10, '10 мин'], [15, '15 мин']].forEach(([v, t]) => {
          const b = el('button', { class: 'seg-b' + (S.sessionMin === v ? ' sel' : '') }, t);
          b.onclick = () => { S.sessionMin = v; T.saveSettings(); sess.querySelectorAll('.seg-b').forEach(x => x.classList.toggle('sel', x === b)); T.sfx.click(); };
          sess.appendChild(b);
        });
        const adv = (label, tab) => { const b = el('button', { class: 'b3d adv-btn' }, label); b.onclick = () => { T.sfx.click(); T.parent.openTab(tab); }; return b; };
        const col1 = el('div', { class: 'set-col' },
          sec('Кто играет', genderRow, nameInp),
          sec('Друг-ведущий', hostRow),
          sec('Голос', vSel, listen));
        const col2 = el('div', { class: 'set-col' },
          sec('Звук', slider('voice', 'Голос'), slider('sfx', 'Звуки'), slider('music', 'Музыка')),
          sec('Занятие', sess, toggle(S, 'lessMotion', 'Спокойный режим (меньше движения)', () => T.app.applySettings())),
          sec('Для взрослых', el('div', { class: 'adv-row' }, adv('Фото и голоса семьи', 'family'), adv('Игры', 'settings'), adv('Прогресс', 'progress'), adv('Помощь', 'help'))));
        panel.append(el('div', { class: 'set-cols' }, col1, col2));
        const done = el('button', { class: 'b3d green set-done' }, 'Готово');
        done.onclick = () => { T.sfx.pop(); T.app.go('menu'); };
        panel.appendChild(done);
      }
    }
  };
})(window.T);
