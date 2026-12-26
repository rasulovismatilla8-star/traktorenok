/* 3D-движок Тракторёнка: модели (Kenney, CC0), анимации, перекраска машин,
   живой слой поверх карточек (T.live) и 3D-сцена на весь экран (T.world). */
(function (T) {
  'use strict';
  const BASE = 'assets/3d/';
  const g = T.g3d = { ok: false };
  try {
    const c = document.createElement('canvas');
    const gl = window.THREE && (c.getContext('webgl2') || c.getContext('webgl'));
    g.ok = !!gl;
    if (gl) { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
  } catch (e) { g.ok = false; }
  const THREE = window.THREE;

  // ---------------- Каталог моделей ----------------
  const M = T.M3D = {
    // машины
    tractor:   { p: 'car-kit/tractor', kind: 'car', name: 'Трактор', sound: 'Др-др-др!' },
    bulldozer: { p: 'car-kit/tractor-shovel', kind: 'car', name: 'Бульдозер', sound: 'Др-р-р!' },
    firetruck: { p: 'car-kit/firetruck', kind: 'car', name: 'Пожарная машина', sound: 'Иу-иу-иу!' },
    ambulance: { p: 'car-kit/ambulance', kind: 'car', name: 'Скорая помощь', sound: 'Уи-уи-уи!' },
    police:    { p: 'car-kit/police', kind: 'car', name: 'Полиция', sound: 'Виу-виу!' },
    garbage:   { p: 'car-kit/garbage-truck', kind: 'car', name: 'Мусоровоз', sound: 'Бу-у-у!' },
    taxi:      { p: 'car-kit/taxi', kind: 'car', name: 'Такси', sound: 'Би-би!' },
    truck:     { p: 'car-kit/truck', kind: 'car', name: 'Грузовик', sound: 'Ту-ту!' },
    van:       { p: 'car-kit/van', kind: 'car', name: 'Фургон', sound: 'Би-би!' },
    sedan:     { p: 'car-kit/sedan', kind: 'car', name: 'Машина', sound: 'Би-би!' },
    suv:       { p: 'car-kit/suv', kind: 'car', name: 'Джип', sound: 'Би-би!' },
    race:      { p: 'car-kit/race', kind: 'car', name: 'Гоночная машина', sound: 'Вж-ж-ж!' },
    monster:   { p: 'toy-car-kit/vehicle-monster-truck', kind: 'car', name: 'Монстр-трак', sound: 'Р-р-р!' },
    racer:     { p: 'toy-car-kit/vehicle-vintage-racer', kind: 'car', name: 'Гоночная машинка', sound: 'Вж-ж-ж!' },
    // зверята
    dog:      { p: 'cube-pets/animal-dog', kind: 'pet', name: 'Собака' },
    cat:      { p: 'cube-pets/animal-cat', kind: 'pet', name: 'Кошка' },
    cow:      { p: 'cube-pets/animal-cow', kind: 'pet', name: 'Корова' },
    pig:      { p: 'cube-pets/animal-pig', kind: 'pet', name: 'Свинья' },
    chick:    { p: 'cube-pets/animal-chick', kind: 'pet', name: 'Цыплёнок' },
    bunny:    { p: 'cube-pets/animal-bunny', kind: 'pet', name: 'Зайчик' },
    fox:      { p: 'cube-pets/animal-fox', kind: 'pet', name: 'Лиса' },
    elephant: { p: 'cube-pets/animal-elephant', kind: 'pet', name: 'Слон' },
    lion:     { p: 'cube-pets/animal-lion', kind: 'pet', name: 'Лев' },
    monkey:   { p: 'cube-pets/animal-monkey', kind: 'pet', name: 'Обезьянка' },
    panda:    { p: 'cube-pets/animal-panda', kind: 'pet', name: 'Панда' },
    penguin:  { p: 'cube-pets/animal-penguin', kind: 'pet', name: 'Пингвин' },
    giraffe:  { p: 'cube-pets/animal-giraffe', kind: 'pet', name: 'Жираф' },
    tiger:    { p: 'cube-pets/animal-tiger', kind: 'pet', name: 'Тигр' },
    parrot:   { p: 'cube-pets/animal-parrot', kind: 'pet', name: 'Попугай' },
    fish:     { p: 'cube-pets/animal-fish', kind: 'pet', name: 'Рыбка' },
    bee:      { p: 'cube-pets/animal-bee', kind: 'pet', name: 'Пчёлка' },
    deer:     { p: 'cube-pets/animal-deer', kind: 'pet', name: 'Олень' },
    // человечки
    hostBoy:  { p: 'mini-characters/character-worker', kind: 'char', name: 'Миша' },
    hostGirl: { p: 'mini-characters/character-female-f', kind: 'char', name: 'Соня' },
    princess: { p: 'mini-characters/character-female-b', kind: 'char', name: 'Принцесса' },
    doll:     { p: 'mini-characters/character-female-c', kind: 'char', name: 'Кукла' },
    mom:      { p: 'mini-characters/character-female-e', kind: 'char', name: 'Мама' },
    dad:      { p: 'mini-characters/character-male-d', kind: 'char', name: 'Папа' },
    grandma:  { p: 'mini-characters/character-female-d', kind: 'char', name: 'Бабушка' },
    grandpa:  { p: 'mini-characters/character-male-b', kind: 'char', name: 'Дедушка' },
    boy:      { p: 'mini-characters/character-male-a', kind: 'char', name: 'Мальчик' },
    girl:     { p: 'mini-characters/character-female-b', kind: 'char', name: 'Девочка' },
    // предметы
    bear:     { p: 'furniture-kit/bear', kind: 'prop', name: 'Мишка' },
    bed:      { p: 'furniture-kit/bedSingle', kind: 'prop', name: 'Кроватка' },
    table:    { p: 'furniture-kit/tableRound', kind: 'prop', name: 'Стол' },
    chair:    { p: 'furniture-kit/chairRounded', kind: 'prop', name: 'Стул' },
    bathtub:  { p: 'furniture-kit/bathtub', kind: 'prop', name: 'Ванна' },
    lamp:     { p: 'furniture-kit/lampRoundTable', kind: 'prop', name: 'Лампа' },
    pillow:   { p: 'furniture-kit/pillow', kind: 'prop', name: 'Подушка' },
    rug:      { p: 'furniture-kit/rugRound', kind: 'prop', name: 'Коврик' },
    plant:    { p: 'furniture-kit/pottedPlant', kind: 'prop', name: 'Цветок' },
    cup:      { p: 'food-kit/cup-saucer', kind: 'prop', name: 'Чашка' },
    teacup:   { p: 'food-kit/cup-tea', kind: 'prop', name: 'Чашка' },
    mug:      { p: 'food-kit/mug', kind: 'prop', name: 'Кружка' },
    plate:    { p: 'food-kit/plate', kind: 'prop', name: 'Тарелка' },
    cake:     { p: 'food-kit/cake-birthday', kind: 'prop', name: 'Торт' },
    cupcake:  { p: 'food-kit/cupcake', kind: 'prop', name: 'Пирожное' },
    cookie:   { p: 'food-kit/cookie', kind: 'prop', name: 'Печенье' },
    donut:    { p: 'food-kit/donut-sprinkles', kind: 'prop', name: 'Пончик' },
    apple:    { p: 'food-kit/apple', kind: 'prop', name: 'Яблоко' },
    banana:   { p: 'food-kit/banana', kind: 'prop', name: 'Банан' },
    carrot:   { p: 'food-kit/carrot', kind: 'prop', name: 'Морковка' },
    strawberry: { p: 'food-kit/strawberry', kind: 'prop', name: 'Клубника' },
    watermelon: { p: 'food-kit/watermelon', kind: 'prop', name: 'Арбуз' },
    orange:   { p: 'food-kit/orange', kind: 'prop', name: 'Апельсин' },
    pear:     { p: 'food-kit/pear', kind: 'prop', name: 'Груша' },
    cheese:   { p: 'food-kit/cheese', kind: 'prop', name: 'Сыр' },
    bread:    { p: 'food-kit/bread', kind: 'prop', name: 'Хлеб' },
    lollypop: { p: 'food-kit/lollypop', kind: 'prop', name: 'Леденец' },
    icecream: { p: 'food-kit/ice-cream', kind: 'prop', name: 'Мороженое' },
    grapes:   { p: 'food-kit/grapes', kind: 'prop', name: 'Виноград' },
    corn:     { p: 'food-kit/corn', kind: 'prop', name: 'Кукуруза' },
    fishfood: { p: 'food-kit/fish', kind: 'prop', name: 'Рыбка' },
    coin:     { p: 'toy-car-kit/item-coin-gold', kind: 'prop', name: 'Монетка' },
    cone:     { p: 'car-kit/cone', kind: 'prop', name: 'Конус' },
    // природа и дома
    treeOak:  { p: 'nature-kit/tree_oak', kind: 'prop' },
    treeFat:  { p: 'nature-kit/tree_fat', kind: 'prop' },
    tree:     { p: 'nature-kit/tree_default', kind: 'prop' },
    bush:     { p: 'nature-kit/plant_bushLarge', kind: 'prop' },
    bushS:    { p: 'nature-kit/plant_bush', kind: 'prop' },
    flowerR:  { p: 'nature-kit/flower_redA', kind: 'prop' },
    flowerY:  { p: 'nature-kit/flower_yellowA', kind: 'prop' },
    flowerP:  { p: 'nature-kit/flower_purpleA', kind: 'prop' },
    rock:     { p: 'nature-kit/rock_smallA', kind: 'prop' },
    mushroom: { p: 'nature-kit/mushroom_red', kind: 'prop' },
    fence:    { p: 'nature-kit/fence_simple', kind: 'prop' },
    pumpkin:  { p: 'nature-kit/crop_pumpkin', kind: 'prop' },
    grass:    { p: 'nature-kit/grass_large', kind: 'prop' },
    house1:   { p: 'city-kit-suburban/building-type-a', kind: 'prop', name: 'Домик' },
    house2:   { p: 'city-kit-suburban/building-type-c', kind: 'prop', name: 'Домик' },
    house3:   { p: 'city-kit-suburban/building-type-f', kind: 'prop', name: 'Домик' },
    house4:   { p: 'city-kit-suburban/building-type-k', kind: 'prop', name: 'Домик' },
    house5:   { p: 'city-kit-suburban/building-type-o', kind: 'prop', name: 'Домик' },
    tower:    { p: 'castle-kit/tower-square-base', kind: 'prop' },
    towerMid: { p: 'castle-kit/tower-square-mid-windows', kind: 'prop' },
    towerTop: { p: 'castle-kit/tower-square-top-roof-rounded', kind: 'prop' },
    towerHexB:{ p: 'castle-kit/tower-hexagon-base', kind: 'prop' },
    towerHexM:{ p: 'castle-kit/tower-hexagon-mid', kind: 'prop' },
    towerHexR:{ p: 'castle-kit/tower-hexagon-roof', kind: 'prop' },
    castleWall: { p: 'castle-kit/wall', kind: 'prop' },
    castleGate: { p: 'castle-kit/gate', kind: 'prop' },
    pennant:  { p: 'castle-kit/flag-pennant', kind: 'prop' }
  };
  T.CARS = ['tractor', 'bulldozer', 'firetruck', 'ambulance', 'police', 'garbage', 'taxi', 'truck', 'race', 'monster', 'suv', 'van'];
  T.PETS = ['dog', 'cat', 'cow', 'pig', 'chick', 'bunny', 'fox', 'elephant', 'lion', 'monkey', 'panda', 'penguin', 'giraffe', 'tiger', 'parrot', 'bee'];

  // ---------------- Загрузка и кэш ----------------
  const cache = new Map();
  const TINT = { leafsGreen: 0x63c94c, grass: 0x74d25a, woodBark: 0xb07448, leafsDark: 0x3f9b3a, wood: 0xdb9a5b, woodDark: 0xa8703f, carpet: 0xf0646c, carpetDarker: 0xc9535c, plant: 0x55c05a, metal: 0xc3d2dc };
  let loader = null;
  g.load = function (id) {
    const m = M[id]; if (!m) return Promise.reject(new Error('Нет модели ' + id));
    if (!g.ok) return Promise.reject(new Error('Нет WebGL'));
    if (m.build) {
      if (!cache.has(id)) cache.set(id, Promise.resolve().then(() => {
        const sc = new THREE.Group(); sc.add(m.build(THREE)); sc.updateMatrixWorld(true);
        sc.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.geometry.userData.shared = true; } });
        return { scene: sc, animations: m.clips ? m.clips(THREE) : [], _box: new THREE.Box3().setFromObject(sc) };
      }));
      return cache.get(id);
    }
    if (!cache.has(m.p)) {
      if (!loader) loader = new THREE.GLTFLoader();
      cache.set(m.p, loader.loadAsync(BASE + m.p + '.glb').then(gltf => {
        const sc = gltf.scene;
        sc.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(sc);
        gltf._box = box;
        sc.traverse(o => {
          if (!o.isMesh) return;
          o.castShadow = true; o.receiveShadow = true; o.geometry.userData.shared = true;
          // природа: сочная зелень вместо бирюзы
          const mm = Array.isArray(o.material) ? o.material : [o.material];
          mm.forEach(mt => { const t = (m.tint || TINT)[mt.name] || TINT[mt.name]; if (t) mt.color.set(t); });
        });
        return gltf;
      }));
    }
    return cache.get(m.p);
  };
  /** Сколько моделей ещё грузится: занавеска ждёт их, чтобы экран открывался уже собранным */
  let pending = 0; const waiters = [];
  const track = p => { pending++; const f = () => { if (--pending === 0) waiters.splice(0).forEach(r => r()); }; p.then(f, f); return p; };
  g.settled = maxMs => pending === 0 ? Promise.resolve() : Promise.race([new Promise(r => waiters.push(r)), T.sleep(maxMs || 1200)]);
  g.preload = ids => Promise.all(ids.map(id => g.load(id).catch(() => null)));

  // ---------------- Перекраска машин (палитра car-kit: блоки 64×128) ----------------
  const CELLS = {
    red: [128, 384], orange: [320, 128], yellow: [64, 384], green: [192, 128], teal: [256, 384],
    blue: [192, 384], purple: [64, 0], pink: [448, 384], white: [384, 256], lilac: [320, 384], gold: [384, 384]
  };
  T.CAR_COLORS = [
    { id: 'red', name: 'красный', gen: 'красную', css: '#e5453d' }, { id: 'orange', name: 'оранжевый', gen: 'оранжевую', css: '#ff8a3d' },
    { id: 'yellow', name: 'жёлтый', gen: 'жёлтую', css: '#ffcc2e' }, { id: 'green', name: 'зелёный', gen: 'зелёную', css: '#4fc27a' },
    { id: 'blue', name: 'синий', gen: 'синюю', css: '#3f6fd8' }, { id: 'purple', name: 'фиолетовый', gen: 'фиолетовую', css: '#9a62e0' },
    { id: 'pink', name: 'розовый', gen: 'розовую', css: '#ff7fae' }
  ];
  const NEUTRAL_BLOCKS = new Set(['0,0', '0,3', '0,1', '1,1', '2,1']); // стекло, белый, коричневый, кожа, крем
  function blockOf(u, v) { return [Math.floor(u * 8), Math.floor(v * 4)]; }
  function recolor(root, color) {
    const tgt = CELLS[color]; if (!tgt) return;
    const meshes = []; root.traverse(o => { if (o.isMesh && o.geometry.attributes.uv) meshes.push(o); });
    const count = {};
    for (const m of meshes) {
      const uv = m.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        const [bx, by] = blockOf(uv.getX(i), uv.getY(i)); const k = bx + ',' + by;
        if (by === 2 || NEUTRAL_BLOCKS.has(k)) continue;
        count[k] = (count[k] || 0) + 1;
      }
    }
    const best = Object.keys(count).sort((a, b) => count[b] - count[a])[0]; if (!best) return;
    const [sbx, sby] = best.split(',').map(Number);
    const du = tgt[0] / 512 - sbx / 8, dv = tgt[1] / 512 - sby / 4;
    for (const m of meshes) {
      m.geometry = m.geometry.clone();
      const uv = m.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        const [bx, by] = blockOf(uv.getX(i), uv.getY(i));
        if (bx === sbx && by === sby) uv.setXY(i, uv.getX(i) + du, uv.getY(i) + dv);
      }
      uv.needsUpdate = true;
    }
  }

  // ---------------- Экземпляр модели ----------------
  /**
   * g.make(id, {color}) → Promise<Holder>
   * Holder: {root (Group, низ на y=0, высота/длина = 1), size, play(name), update(dt), wheels[] }
   */
  g.make = async function (id, opts) {
    opts = opts || {};
    const m = M[id];
    const gltf = await g.load(id);
    const inner = THREE.SkeletonUtils.clone(gltf.scene);
    const b = gltf._box, size = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
    inner.position.set(-c.x, -b.min.y, -c.z);
    const root = new THREE.Group(); root.add(inner);
    const norm = (m.kind === 'char' || m.kind === 'pet') ? size.y : Math.max(size.x, size.y, size.z);
    const s = 1 / norm; inner.scale.setScalar(1); root.userData.norm = s;
    const holder = { id, root, inner, scale: s, size: size.clone().multiplyScalar(s), mixer: null, actions: {}, cur: null, wheels: [] };
    // свои материалы у каждого экземпляра (для прозрачности)
    inner.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); } });
    inner.position.multiplyScalar(s); inner.scale.setScalar(s);
    if (opts.color && m.kind === 'car' && m.p.startsWith('car-kit')) recolor(inner, opts.color);
    inner.traverse(o => { if (/^wheel/.test(o.name)) holder.wheels.push(o); });
    if (gltf.animations && gltf.animations.length) {
      holder.mixer = new THREE.AnimationMixer(inner);
      gltf.animations.forEach(a => { holder.actions[a.name] = holder.mixer.clipAction(a); });
    }
    holder.play = function (name, o2) {
      o2 = o2 || {};
      const a = holder.actions[name]; if (!a) return;
      const prev = holder.cur;
      a.reset(); a.enabled = true;
      a.setLoop(o2.once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
      a.clampWhenFinished = !!o2.once;
      a.timeScale = o2.speed || 1;
      if (prev && prev !== a) a.crossFadeFrom(prev, o2.fade == null ? 0.25 : o2.fade, false);
      a.play(); holder.cur = a;
      if (o2.once && o2.then) {
        const fn = e => { if (e.action === a) { holder.mixer.removeEventListener('finished', fn); holder.play(o2.then); } };
        holder.mixer.addEventListener('finished', fn);
      }
    };
    holder.update = function (dt) { if (holder.mixer) holder.mixer.update(dt); };
    holder.setOpacity = function (op) {
      inner.traverse(o => { if (o.isMesh) { o.material.transparent = op < 0.999; o.material.opacity = op; o.material.depthWrite = op > 0.5; } });
    };
    if (opts.decorate && g.decorators[opts.decorate]) g.decorators[opts.decorate](holder);
    if (holder.actions.idle && opts.anim !== false) holder.play(opts.anim || 'idle');
    else if (opts.anim && holder.actions[opts.anim]) holder.play(opts.anim);
    return holder;
  };

  // ---------------- Наряды для человечков (корона, платье, палочка…) ----------------
  const DRESS_COLORS = { pink: 0xff7ec1, purple: 0xa77bff, blue: 0x5aa6ff, yellow: 0xffd23f, red: 0xff5a5a, green: 0x5fd38a, white: 0xfdfbff };
  T.DRESS_COLORS = [
    { id: 'pink', name: 'розовое', css: '#ff7ec1' }, { id: 'purple', name: 'фиолетовое', css: '#a77bff' }, { id: 'blue', name: 'голубое', css: '#5aa6ff' },
    { id: 'yellow', name: 'жёлтое', css: '#ffd23f' }, { id: 'red', name: 'красное', css: '#ff5a5a' }, { id: 'green', name: 'зелёное', css: '#5fd38a' }
  ];
  const mat = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.35, metalness: 0.1 }, o || {}));
  const gold = () => mat(0xffc93c, { metalness: 0.6, roughness: 0.25, emissive: 0x553300, emissiveIntensity: 0.25 });
  const ACC = {
    crown() {
      const g = new THREE.Group(); const m = gold();
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.07, 24, 1, true), m); ring.material.side = THREE.DoubleSide; g.add(ring);
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * Math.PI * 2;
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.09, 8), m); sp.position.set(Math.cos(a) * 0.145, 0.075, Math.sin(a) * 0.145); g.add(sp);
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), m); ball.position.set(Math.cos(a) * 0.145, 0.125, Math.sin(a) * 0.145); g.add(ball);
      }
      [[0, 0xff4d8d], [Math.PI / 2, 0x4dc3ff], [-Math.PI / 2, 0x7bff8a]].forEach(([a, c]) => {
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.028), mat(c, { roughness: 0.1, emissive: c, emissiveIntensity: 0.3 }));
        gem.position.set(Math.sin(a) * 0.16, 0.005, Math.cos(a) * 0.16); g.add(gem);
      });
      g.position.set(0, 0.395, 0.0); g.userData.bone = 'head';
      return g;
    },
    dress(color) {
      const g = new THREE.Group();
      const c = DRESS_COLORS[color] || DRESS_COLORS.pink;
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.3, 0.2, 28, 1, true), mat(c, { roughness: 0.5, side: THREE.DoubleSide }));
      skirt.position.y = -0.05; g.add(skirt);
      const hem = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.018, 8, 36), mat(0xffffff, { roughness: 0.6 }));
      hem.rotation.x = Math.PI / 2; hem.position.y = -0.15; g.add(hem);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.035, 24), mat(0xffffff, { roughness: 0.5 }));
      belt.position.y = 0.05; g.add(belt);
      const bodice = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.13, 0.2), mat(c, { roughness: 0.5 }));
      bodice.position.set(0, 0.125, 0.0); g.add(bodice);
      g.userData.bone = 'torso';
      return g;
    },
    necklace() {
      const g = new THREE.Group(); const m = mat(0xffffff, { roughness: 0.15, metalness: 0.2 });
      for (let i = 0; i < 12; i++) { const a = -Math.PI * 0.05 + i / 11 * Math.PI * 1.1; const b = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), m); b.position.set(Math.cos(a) * 0.11, 0.185 - Math.sin(a) * 0.03, Math.sin(a) * 0.1 + 0.02); g.add(b); }
      g.userData.bone = 'torso';
      return g;
    },
    bow(color) {
      const g = new THREE.Group(); const m = mat(DRESS_COLORS[color] || 0xff4d8d, { roughness: 0.4 });
      const l = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.1, 4), m); l.rotation.z = Math.PI / 2; l.position.x = -0.05;
      const r = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.1, 4), m); r.rotation.z = -Math.PI / 2; r.position.x = 0.05;
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), m);
      g.add(l, r, k); g.position.set(0.17, 0.36, 0.05); g.rotation.z = -0.3; g.userData.bone = 'head';
      return g;
    },
    wand() {
      const g = new THREE.Group();
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 8), mat(0xffffff));
      stick.position.y = 0.1; g.add(stick);
      const shape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 0.025 : 0.055; shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, -Math.sin(a) * r); }
      const star = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.015, bevelEnabled: false }), gold()); star.position.y = 0.22; g.add(star);
      g.position.set(-0.13, -0.02, 0.06); g.rotation.z = 0.2; g.userData.bone = 'arm-right';
      return g;
    },
    /** белый халат с красным крестиком */
    coat() {
      const g = new THREE.Group(); const w = mat(0xffffff, { roughness: 0.7, side: THREE.DoubleSide }), r = mat(0xff4d4d);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.285, 0.2, 0.215), w); body.position.y = 0.09; g.add(body);
      const low = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.2, 0.16, 24, 1, true), w); low.position.y = -0.06; g.add(low);
      [[0.06, 0.02], [0.02, 0.06]].forEach(([a, b]) => { const c = new THREE.Mesh(new THREE.BoxGeometry(a, b, 0.012), r); c.position.set(0.07, 0.12, 0.112); g.add(c); });
      g.userData.bone = 'torso'; return g;
    },
    apron(color) {
      const g = new THREE.Group(); const m = mat(DRESS_COLORS[color] || 0xa77bff, { roughness: 0.6 });
      const a = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.02), m); a.position.set(0, 0.03, 0.115); g.add(a);
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.155, 0.03, 20), mat(0xffffff)); b.position.y = 0.02; g.add(b);
      g.userData.bone = 'torso'; return g;
    },
    /** красный колпак с помпоном */
    santa() {
      const g = new THREE.Group(); const r = mat(0xf0484e, { roughness: 0.7 }), w = mat(0xffffff, { roughness: 0.9 });
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.32, 20), r); c.position.y = 0.17; c.rotation.z = -0.15; g.add(c);
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 10, 28), w); t.rotation.x = Math.PI / 2; g.add(t);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), w); p.position.set(0.05, 0.34, 0); g.add(p);
      g.position.set(0, 0.36, 0); g.userData.bone = 'head'; return g;
    },
    /** красная шуба с белой опушкой */
    robe() {
      const g = new THREE.Group(); const r = mat(0xf0484e, { roughness: 0.75, side: THREE.DoubleSide }), w = mat(0xffffff, { roughness: 0.95 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.2, 0.22), r); body.position.y = 0.09; g.add(body);
      const low = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 0.2, 26, 1, true), r); low.position.y = -0.06; g.add(low);
      const hem = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.03, 10, 34), w); hem.rotation.x = Math.PI / 2; hem.position.y = -0.15; g.add(hem);
      const fr = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.02), w); fr.position.set(0, 0.03, 0.13); fr.rotation.x = -0.12; g.add(fr);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.172, 0.04, 26), mat(0x4a3428)); belt.position.y = 0.015; g.add(belt);
      g.userData.bone = 'torso'; return g;
    },
    beard() {
      const g = new THREE.Group(); const w = mat(0xffffff, { roughness: 0.95 });
      [[0, 0.02, 0.085], [-0.07, 0.05, 0.06], [0.07, 0.05, 0.06], [0, -0.06, 0.07], [-0.045, -0.02, 0.06], [0.045, -0.02, 0.06]].forEach(([x, y, r]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), w); m.scale.z = 0.5; m.position.set(x, y, 0); g.add(m); });
      g.position.set(0, 0.05, 0.17); g.userData.bone = 'head'; return g;
    },
    sleeveL(c) { return sleeve(c, 'arm-left', 1); },
    sleeveR(c) { return sleeve(c, 'arm-right', -1); },
    cape(color) {
      const g = new THREE.Group();
      const cape = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.3, 20, 1, true, Math.PI * 0.6, Math.PI * 0.8), mat(DRESS_COLORS[color] || 0xa77bff, { side: THREE.DoubleSide, roughness: 0.6 }));
      cape.position.set(0, 0.03, -0.02); g.add(cape);
      g.userData.bone = 'torso';
      return g;
    }
  };
  /** рукав: чуть шире руки, поэтому закрывает её целиком */
  function sleeve(c, bone, s) {
    const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.115, 0.125), mat(c, { roughness: 0.8 })); b.position.set(s * 0.055, -0.03, 0); b.rotation.z = -s * 0.6; g.add(b); g.userData.bone = bone; return g;
  }
  /** Надеть/снять вещь: g.wear(holder, 'crown'|'dress'|'necklace'|'bow'|'wand'|'cape', colorOrFalse) */
  g.wear = function (h, kind, arg) {
    h.acc = h.acc || {};
    if (h.acc[kind]) { h.acc[kind].parent && h.acc[kind].parent.remove(h.acc[kind]); delete h.acc[kind]; }
    if (arg === false) return null;
    const obj = ACC[kind](arg);
    let bone = null; h.inner.traverse(o => { if (!bone && o.name === obj.userData.bone) bone = o; });
    (bone || h.inner).add(obj);
    obj.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
    h.acc[kind] = obj;
    return obj;
  };
  g.decorators = {
    princess(h) { g.wear(h, 'crown'); g.wear(h, 'dress', 'pink'); g.wear(h, 'necklace'); },
    doll(h) { g.wear(h, 'dress', 'blue'); g.wear(h, 'bow', 'pink'); },
    doctor(h) { g.wear(h, 'coat'); g.wear(h, 'sleeveL', 0xffffff); g.wear(h, 'sleeveR', 0xffffff); },
    barber(h) { g.wear(h, 'apron', 'purple'); },
    muddy(h) { T.mud(h, 46); },
    shadow(h) { const m = new THREE.MeshBasicMaterial({ color: 0x4b4f8c }); h.root.traverse(x => { if (x.isMesh) x.material = m; }); },
    foamy(h) { T.mud(h, 60, true); },
    soapy(h) { T.mud(h, 20, true); },
    wizard(h) { g.wear(h, 'cape', 'purple'); g.wear(h, 'wand'); g.wear(h, 'crown'); },
    santa(h) { g.wear(h, 'santa'); g.wear(h, 'robe'); g.wear(h, 'beard'); g.wear(h, 'sleeveL', 0xf0484e); g.wear(h, 'sleeveR', 0xf0484e); }
  };

  // ---------------- Качество под устройство ----------------
  // Если кадры не успевают, понемногу снижаем разрешение 3D (плавность важнее чёткости).
  const Q = g.q = { k: 1, sum: 0, n: 0, renderers: [] };
  g.tune = function (ms) {
    if (ms > 120 || ms <= 0) return;
    Q.sum += ms; if (++Q.n < 50) return;
    const avg = Q.sum / Q.n; Q.sum = Q.n = 0;
    if (avg > 23 && Q.k > 0.55) { Q.k = Math.max(0.55, Q.k - 0.15); Q.renderers.forEach(r => { r.setPixelRatio(r.userData.dpr * Q.k); }); }
  };
  // ---------------- Рендерер и свет ----------------
  g.renderer = function (canvas, o) {
    o = o || {};
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.keep });
    const base = Math.min(window.devicePixelRatio || 1, o.dpr || 1.75);
    r.setPixelRatio(o.keep ? 1 : base * Q.k);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NeutralToneMapping || THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = o.exposure || 1.0;
    if (o.shadows) { r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; }
    const pm = new THREE.PMREMGenerator(r);
    r.userData = { env: pm.fromScene(new THREE.RoomEnvironment(), 0.04).texture, dpr: base };
    if (!o.keep) Q.renderers.push(r);
    return r;
  };
  g.lights = function (scene, o) {
    o = o || {};
    const hemi = new THREE.HemisphereLight(0xe6f4ff, 0xffe2b8, o.hemi == null ? 1.1 : o.hemi); scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff6e8, o.sun == null ? 2.2 : o.sun);
    sun.position.set(o.sx || 3, o.sy || 6, o.sz || 4);
    if (o.shadows) {
      sun.castShadow = true; sun.shadow.mapSize.set(o.shadowMap || 2048, o.shadowMap || 2048); sun.shadow.radius = 4; sun.shadow.bias = -0.0005;
      const sc = sun.shadow.camera, S = o.shadowSize || 8; sc.left = -S; sc.right = S; sc.top = S; sc.bottom = -S; sc.near = 0.5; sc.far = 40;
    }
    scene.add(sun); scene.add(sun.target);
    return { hemi, sun };
  };

  // мягкая тень-эллипс
  let shadowTex = null;
  g.shadowTexture = function () {
    if (shadowTex) return shadowTex;
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(40,50,70,.55)'); gr.addColorStop(0.6, 'rgba(40,50,70,.18)'); gr.addColorStop(1, 'rgba(40,50,70,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    shadowTex = new THREE.CanvasTexture(c); shadowTex.colorSpace = THREE.SRGBColorSpace;
    return shadowTex;
  };
  g.blobShadow = function (w, d) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: g.shadowTexture(), transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.scale.set(w, d, 1); m.position.y = 0.005; m.renderOrder = -1;
    return m;
  };

  // ---------------- Снимок модели в картинку (иконки) ----------------
  // Готовые иконки лежат в assets/snaps (собирает tools/snaps.mjs); чего там нет — рисуем на ходу по одной за кадр.
  const snapCache = new Map(); let PACK = {}, snapQ = Promise.resolve();
  let snapR = null, snapScene = null, snapCam = null;
  g.loadPack = () => fetch('assets/snaps/index.json').then(r => r.ok ? r.json() : {}).then(j => { PACK = j; }).catch(() => {});
  g.snapKey = (id, o) => { o = o || {}; return id + '|' + (o.color || '') + '|' + (o.yaw == null ? '' : +(+o.yaw).toFixed(2)) + '|' + (o.anim || '') + '|' + (o.px || 256) + '|' + (o.decorate || ''); };
  g.snapKeys = () => [...snapCache.keys()];
  g.packFile = key => PACK[key] ? 'assets/snaps/' + PACK[key] : null;
  /** Готовый адрес снимка сразу (без ожидания) или null */
  g.snapNow = (id, o) => { const k = g.snapKey(id, o); return PACK[k] ? 'assets/snaps/' + PACK[k] : (snapCache.get(k) || {}).url || null; };
  g.snap = function (id, o) {
    o = o || {};
    const key = g.snapKey(id, o);
    if (PACK[key]) return Promise.resolve('assets/snaps/' + PACK[key]);
    if (snapCache.has(key)) return snapCache.get(key);
    const p = snapQ = snapQ.then(() => new Promise(r => requestAnimationFrame(() => r()))).then(() => shoot(id, o)).then(u => { p.url = u; return u; }).catch(e => { console.warn('snap', id, e && e.message); return null; });
    snapCache.set(key, p);
    return p;
  };
  async function shoot(id, o) {
    const px = o.px || 256;
    if (!snapR) {
      const cv = document.createElement('canvas');
      snapR = g.renderer(cv, { keep: true, dpr: 1 });
      snapScene = new THREE.Scene(); snapScene.environment = snapR.userData.env; snapScene.environmentIntensity = 0.5;
      g.lights(snapScene, { sun: 2.5, hemi: 0.75 });
      snapCam = new THREE.PerspectiveCamera(26, 1, 0.05, 50);
    }
    const h = await g.make(id, { color: o.color, anim: o.anim || 'idle', decorate: o.decorate });
    snapR.setSize(px, px, false);
    if (h.mixer) h.mixer.update(o.t == null ? 0.35 : o.t);
    const grp = new THREE.Group(); grp.add(h.root);
    h.root.rotation.y = o.yaw == null ? -0.55 : o.yaw;
    snapScene.add(grp);
    // кадрирование по габаритам
    grp.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(grp);
    const sz = box.getSize(new THREE.Vector3()), ct = box.getCenter(new THREE.Vector3());
    const r = Math.max(sz.x, sz.y * 1.05, sz.z) * 0.62;
    const dist = r / Math.tan(THREE.MathUtils.degToRad(13));
    snapCam.position.set(ct.x, ct.y + dist * 0.32, ct.z + dist * 0.95);
    snapCam.lookAt(ct.x, ct.y, ct.z);
    snapR.setClearColor(0x000000, 0);
    snapR.render(snapScene, snapCam);
    snapScene.remove(grp);
    return new Promise(res => snapR.domElement.toBlob(b => res(b ? URL.createObjectURL(b) : null), 'image/webp', 0.92));
  }
  /** <img> со снимком модели (до готовности — прозрачная) */
  g.img = function (id, o, cls) {
    const im = T.el('img', { class: 'm3d-img ' + (cls || ''), alt: (M[id] && M[id].name) || '', draggable: 'false' });
    const now = g.snapNow(id, o);
    const show = u => { if (!u) return; im.decoding = 'async'; im.onload = () => im.classList.add('ready'); im.src = u; };
    if (now) show(now); else if (g.ok) g.snap(id, o).then(show);
    return im;
  };

  // =====================================================================
  //  ЖИВОЙ СЛОЙ: 3D-модель «приклеена» к DOM-элементу (карточке)
  // =====================================================================
  const L = T.live = { items: new Set(), running: false };
  let lr = null, lscene = null, lcam = null, lcanvas = null, lastT = 0;
  let seq = 0;
  function liveInit() {
    if (lr) return true;
    if (!g.ok) return false;
    lcanvas = T.el('canvas', { id: 'live3d' });
    document.body.appendChild(lcanvas);
    lr = g.renderer(lcanvas, { dpr: 1.5 });
    lscene = new THREE.Scene(); lscene.environment = lr.userData.env; lscene.environmentIntensity = 0.5;
    g.lights(lscene, { sun: 2.4, hemi: 0.8, sx: -2, sy: 5, sz: 6 });
    lcam = new THREE.OrthographicCamera(0, 1, 0, -1, -5000, 5000);
    lcam.position.set(0, 0, 1000);
    const rs = () => { lr.setSize(innerWidth, innerHeight, false); lcam.left = 0; lcam.right = innerWidth; lcam.top = 0; lcam.bottom = -innerHeight; lcam.updateProjectionMatrix(); };
    rs(); addEventListener('resize', rs);
    return true;
  }
  /** Прозрачность по цепочке родителей (дорого — поэтому не каждый кадр) */
  function effOpacity(el) {
    let op = 1, n = el, k = 0;
    while (n && n.id !== 'stage' && n !== document.body && k < 6) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden') return 0;
      op *= +cs.opacity; n = n.parentElement; k++;
    }
    return op;
  }
  let frame = 0;
  function liveLoop(t) {
    if (!L.items.size) { L.running = false; if (lr) lr.clear(); return; }
    const gap = t - (lastT || t), dt = Math.min(0.05, gap / 1000); lastT = t; frame++;
    g.tune(gap);
    // сначала всё читаем из вёрстки, потом меняем 3D
    for (const it of L.items) {
      if (!it.el.isConnected) { it.dispose(); continue; }
      if (!it.h) continue;
      it.r = it.el.getBoundingClientRect();
      if (t < it.hot || (frame + it.n) % 8 === 0) it.opGoal = effOpacity(it.el);
    }
    for (const it of L.items) {
      if (!it.h || !it.r) continue;
      const r = it.r, o = it.o;
      it.op = t < it.hot || Math.abs(it.opGoal - it.op) < 0.02 ? it.opGoal : it.op + (it.opGoal - it.op) * Math.min(1, dt * 14);
      if (it.leaving) { it.fade -= dt * 6; if (it.fade <= 0) { it.dispose(); continue; } }
      const op = r.width < 2 || r.right < -40 || r.left > innerWidth + 40 || r.bottom < -40 || r.top > innerHeight + 40 ? 0 : it.op * it.fade;
      it.grp.visible = op > 0.02;
      if (!it.grp.visible) continue;
      if (op !== it.lastOp && (op === 1 || Math.abs(op - it.lastOp) > 0.01)) { it.h.setOpacity(op); it.sh.material.opacity = op; it.lastOp = op; }
      // габариты модели в 3/4 ракурсе
      const yaw = it.yaw, sz = it.h.size;
      const pw = Math.abs(sz.x * Math.cos(yaw)) + Math.abs(sz.z * Math.sin(yaw));
      const ph = sz.y + sz.z * Math.sin(o.tilt) * 0.9;
      const s = Math.min(r.width * o.fit / pw, r.height * o.fit / ph);
      // пружина «плюх»: модель сплющивается и вытягивается, объём сохраняется
      if (it.sqV || it.sq !== 1) { const a = (1 - it.sq) * 420 - it.sqV * 15; it.sqV += a * dt; it.sq += it.sqV * dt; if (Math.abs(it.sq - 1) < 0.002 && Math.abs(it.sqV) < 0.02) { it.sq = 1; it.sqV = 0; } }
      const sy = it.sq, sx = 1 / Math.sqrt(Math.max(0.4, sy));
      it.grp.scale.set(s * sx, s * sy, s * sx);
      it.grp.position.set(r.left + r.width * o.ax, -(r.top + r.height * o.ay), it.z);
      it.h.root.rotation.y = yaw;
      if (o.spin) it.yaw += o.spin * dt;
      if (o.bob) it.h.root.position.y = Math.max(0, Math.sin(t / 380 + it.seed) * 0.04);
      if (it.wheelSpin) it.h.wheels.forEach(w => { w.rotation.x += it.wheelSpin * dt; });
      it.h.update(dt * (o.speed || 1));
      if (it.tick) it.tick(dt, t);
    }
    lr.render(lscene, lcam);
    requestAnimationFrame(liveLoop);
  }
  /**
   * T.live.attach(el, id, {color, anim, yaw, tilt, fit, ax, ay, spin, bob})
   * → handle {ready: Promise<holder>, play(name,o), detach(), jump()}
   */
  L.attach = function (el, id, o) {
    o = Object.assign({ yaw: -0.5, tilt: 0.28, fit: 0.86, ax: 0.5, ay: 0.93, anim: 'idle' }, o || {});
    const it = { el, o, yaw: o.yaw, z: (L.items.size % 50) * 10, seed: Math.random() * 6, lastOp: -1, h: null, n: (seq++) % 8, hot: 0, op: 0, opGoal: 1, fade: 1, sq: 1, sqV: 0 };
    if (!liveInit()) {
      // запасной вариант: картинка
      it.ready = Promise.resolve(null);
      it.play = () => {}; it.detach = () => {}; it.jump = () => {}; it.plop = () => {};
      return it;
    }
    it.grp = new THREE.Group(); it.grp.rotation.x = o.tilt;
    it.sh = g.blobShadow(1, 0.5); it.sh.material.opacity = 1;
    it.dispose = function () { L.items.delete(it); lscene.remove(it.grp); };
    it.detach = it.dispose;
    it.play = (name, po) => { if (it.h) it.h.play(name, po); };
    /** пружинный «плюх» (сила 0..1) */
    it.plop = function (k) { it.sqV = -(k == null ? 1 : k) * 5.5; };
    it.jump = function () {
      if (!it.h) return;
      const back = { once: true, then: o.anim || 'idle' };
      if (it.h.actions['gesture-positive']) it.h.play('gesture-positive', back);
      else if (it.h.actions.jump) it.h.play('jump', back);
      else if (it.h.actions['emote-yes']) it.h.play('emote-yes', back);
      it.plop(1);
    };
    it.ready = track(g.make(id, { color: o.color, anim: o.anim, decorate: o.decorate })).then(h => {
      it.h = h; it.hot = performance.now() + 1300; it.plop(0.7);
      const sz = h.size;
      it.sh.scale.set(Math.max(sz.x, sz.z) * 1.25, Math.max(sz.x, sz.z) * 0.9, 1);
      it.grp.add(it.sh, h.root);
      lscene.add(it.grp);
      L.items.add(it);
      if (!L.running) { L.running = true; lastT = 0; requestAnimationFrame(liveLoop); }
      return h;
    }).catch(e => { console.warn('live', id, e && e.message); return null; });
    return it;
  };
  /** Плавно убрать модели уходящего экрана */
  L.leave = function (root) { for (const it of L.items) if (root.contains(it.el)) it.leaving = true; };
  L.clear = function () { for (const it of [...L.items]) it.dispose(); };

  // =====================================================================
  //  3D-МИР на весь экран (меню, гараж, дорога, мойка)
  // =====================================================================
  const W = T.world = { active: null };
  let wr = null, wcanvas = null, wRaf = 0;
  function worldInit() {
    if (wr) return true;
    if (!g.ok) return false;
    wcanvas = W.canvas = T.el('canvas', { id: 'world3d' });
    const app = T.$('#app'); app.insertBefore(wcanvas, T.$('#stage'));
    wr = g.renderer(wcanvas, { shadows: true, dpr: 1.5 });
    wr.shadowMap.autoUpdate = false;
    addEventListener('resize', () => { if (W.active) W.resize(); });
    wcanvas.addEventListener('pointerdown', e => { if (W.active && W.active.pick) W.pick(e); });
    return true;
  }
  W.resize = function (viewOnly) {
    const a = W.active; if (!a) return;
    if (!viewOnly) wr.setSize(innerWidth, innerHeight, false);
    const c = a.camera; c.aspect = innerWidth / innerHeight;
    // сдвиг кадра под панели интерфейса (доли экрана)
    const v = a.api.shift; if (v[0] || v[1]) c.setViewOffset(innerWidth, innerHeight, -v[0] * innerWidth, v[1] * innerHeight, innerWidth, innerHeight); else c.clearViewOffset();
    // на узких экранах отъезжаем, чтобы сцена помещалась
    c.fov = a.fov * Math.max(1, Math.min(1.5, 1.6 / c.aspect)); c.updateProjectionMatrix();
  };
  /** Небо-градиент */
  g.skyTexture = function (top, bottom) {
    const c = document.createElement('canvas'); c.width = 4; c.height = 256;
    const x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, top || '#5fb8f5'); gr.addColorStop(0.7, bottom || '#d8f0ff'); gr.addColorStop(1, bottom || '#eaf7ff');
    x.fillStyle = gr; x.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  /**
   * T.world.show(async (api) => ({update(dt,t), pick:[{obj, fn}]}))
   * api: {scene, camera, renderer, add(id, opts) → holder}
   */
  // o.key — сцену можно оставить в памяти и вернуть мгновенно (главное меню)
  let kept = null;
  W.show = async function (build, o) {
    o = o || {};
    if (!worldInit()) return null;
    W.hide();
    const token = {};
    W._token = token;
    if (o.key && kept && kept.key === o.key) return run(kept);
    const scene = new THREE.Scene();
    scene.environment = wr.userData.env; scene.environmentIntensity = o.env == null ? 0.55 : o.env;
    scene.background = g.skyTexture(o.skyTop, o.skyBottom);
    if (o.fog !== false) scene.fog = new THREE.Fog(o.fogColor || 0xdff1ff, o.fogNear || 18, o.fogFar || 46);
    const camera = new THREE.PerspectiveCamera(o.fov || 38, innerWidth / innerHeight, 0.1, 200);
    const holders = [];
    const api = {
      scene, camera, renderer: wr, holders, picks: [], shift: [0, 0],
      lights: g.lights(scene, Object.assign({ shadows: true, shadowSize: o.shadowSize || 12, sx: 6, sy: 12, sz: 8 }, o.lights || {})),
      /** p.still — неподвижный предмет: не пересчитываем его матрицы каждый кадр */
      async add(id, p) {
        p = p || {};
        const h = await track(g.make(id, { color: p.color, anim: p.anim, decorate: p.decorate }));
        h.root.scale.setScalar(p.size || 1);
        h.root.position.set(p.x || 0, p.y || 0, p.z || 0);
        h.root.rotation.y = p.ry || 0;
        if (p.shadow === false) h.root.traverse(m => { if (m.isMesh) m.castShadow = false; });
        (p.parent || scene).add(h.root); holders.push(h);
        if (p.still) g.freeze(h.root);
        return h;
      },
      remove(h) { const i = holders.indexOf(h); if (i >= 0) holders.splice(i, 1); if (h.root.parent) h.root.parent.remove(h.root); h.root.traverse(m => { if (m.isMesh) m.material.dispose(); }); },
      onPick(obj, fn) { api.picks.push({ obj, fn }); },
      resize: v => W.resize(v)
    };
    const a = { scene, camera, api, update: null, pick: true, key: o.key, fov: o.fov || 38 };
    const res = await build(api);
    if (W._token !== token) { drop(a); return null; }   // пока строили — ушли с экрана
    a.update = res && res.update;
    return run(a);
  };
  g.freeze = root => { root.updateMatrixWorld(true); root.traverse(m => { m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false; }); };
  function run(a) {
    W.active = a;
    W.resize();
    wcanvas.classList.add('on'); document.body.classList.add('world-on');
    let last = 0, n = 0;
    const loop = t => {
      if (W.active !== a) return;
      const gap = t - (last || t), dt = Math.min(0.05, gap / 1000); last = t;
      if (!L.items.size) g.tune(gap);
      const hs = a.api.holders; for (let i = 0; i < hs.length; i++) if (hs[i].mixer) hs[i].update(dt);
      if (a.update) a.update(dt, t / 1000);
      if (n++ % 2 === 0) wr.shadowMap.needsUpdate = true;
      wr.render(a.scene, a.camera);
      wRaf = requestAnimationFrame(loop);
    };
    wRaf = requestAnimationFrame(loop);
    return a.api;
  }
  function drop(a) {
    a.scene.traverse(o => {
      if (!o.isMesh && !o.isSprite && !o.isPoints) return;
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
      (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m && m.dispose) m.dispose(); });
    });
    if (a.scene.background && a.scene.background.dispose) a.scene.background.dispose();
  }
  W.hide = function () {
    W._token = null;
    if (wRaf) cancelAnimationFrame(wRaf);
    const a = W.active; W.active = null;
    if (a) { if (a.key) { if (kept && kept !== a) drop(kept); kept = a; } else drop(a); }
    if (wcanvas) wcanvas.classList.remove('on'); document.body.classList.remove('world-on');
  };
  const ray = THREE ? new THREE.Raycaster() : null;
  /** Луч из точки касания */
  W.ray = function (e) {
    const r = wcanvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), W.active.camera);
    return ray;
  };
  W.pick = function (e) {
    const a = W.active; if (!a || !a.api.picks.length) return;
    W.ray(e);
    const objs = a.api.picks.map(p => p.obj);
    const hit = ray.intersectObjects(objs, true)[0];
    if (!hit) return;
    let n = hit.object;
    while (n) { const p = a.api.picks.find(q => q.obj === n); if (p) { p.fn(e); return; } n = n.parent; }
  };

  /** Остров с травой (для меню и гаража) */
  g.island = function (radius, color) {
    const grp = new THREE.Group();
    const top = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.97, 0.5, 64), new THREE.MeshStandardMaterial({ color: color || 0x7fd36b, roughness: 0.9 }));
    top.position.y = -0.25; top.receiveShadow = true;
    const dirt = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.97, radius * 0.75, 1.6, 64), new THREE.MeshStandardMaterial({ color: 0xc98d5a, roughness: 1 }));
    dirt.position.y = -1.3;
    grp.add(top, dirt);
    return grp;
  };
  /** Облако из шаров */
  g.cloud = function () {
    const grp = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.25 });
    [[0, 0, 0, 1], [1, -0.1, 0.1, 0.8], [-1, -0.15, 0, 0.75], [0.45, 0.45, 0, 0.7], [-0.5, 0.35, 0.1, 0.6]].forEach(([x, y, z, r]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat); m.position.set(x, y, z); grp.add(m);
    });
    return grp;
  };
})(window.T);
