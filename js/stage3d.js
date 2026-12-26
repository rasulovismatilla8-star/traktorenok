/* «Сцена» — живая 3D-декорация с героями. На ней работают: студия историй ребёнка,
   истории «про меня» (социальные истории), мультики и «что было сначала».
     const st = await T.Stage.open(ctx, 'forest', { shift:[0, .08] });
     const fox = await st.add({ k:'fox', x:-3, z:1 });
     await st.go(fox, 2, 1); st.act(fox, 'joy'); st.mood(fox, 'happy'); st.fx('snow');
   Места вырастают из земли, как в книжке-раскладушке. */
(function (T) {
  'use strict';
  const THREE = window.THREE;

  // ---------------- Места ----------------
  // props: [модель, x, z, размер, поворот, y]; зона игры: x −5…5, z −1…3 — остаётся свободной
  const HILLS = (a, b) => [[-11, -15, 9, 3.6, a], [2, -19, 13, 4.6, b], [13, -15, 9, 3.2, a]];
  const PLACES = T.PLACES = {
    meadow: { name: 'Полянка', loc: 'на полянке', icon: 'bigflower', sky: ['#58b8f7', '#d9f2ff'], ground: 0x86d66a, hills: HILLS(0xa5e07c, 0x93d673), clouds: 3,
      props: [['treeOak', -6.6, -3.2, 4.6], ['treeFat', 7.0, -3.4, 4.0], ['tree', -9.2, -5.4, 4.4], ['bush', 4.8, -3.6, 1.4], ['bushS', -4.2, -3.6, 1.1], ['fence', -1.8, -4.4, 1.7], ['fence', 0, -4.4, 1.7], ['fence', 1.8, -4.4, 1.7], ['flowerR', -5.4, 1.2, 0.8], ['flowerY', 5.6, 0.8, 0.8], ['flowerP', -6.2, 2.8, 0.8], ['flowerY', 3.2, -2.6, 0.7], ['mushroom', 6.4, 2.6, 0.7], ['grass', -3.2, -2.4, 0.7], ['grass', 6.6, -1.2, 0.8], ['rock', -7.4, 0, 0.9]] },
    forest: { name: 'Лес', loc: 'в лесу', icon: 'pine', sky: ['#4fa9d8', '#d6f2dd'], ground: 0x5fb858, hills: HILLS(0x4fa552, 0x459848),
      props: [['pine', -6.4, -2.6, 4.8], ['pineTall', -4.0, -4.6, 5.2], ['treeOak', -9, -5, 5.2], ['pine', 4.4, -4.2, 5.0], ['treeFat', 7.2, -2.4, 4.6], ['pineTall', 9.4, -5.4, 5.6], ['pine', 0.4, -6.4, 5.4], ['treeCone', -1.8, -5.0, 4.2], ['stump', 5.6, 0.6, 1.1], ['log', -5.6, 1.6, 1.7, 0.6], ['mushrooms', 6.2, 2.6, 0.8], ['mushroomT', -6.6, 0.2, 0.6], ['bush', 2.6, -3.0, 1.2], ['leafs', -3.0, -2.6, 0.7], ['rockL', -7.6, 2.6, 1.2]] },
    village: { name: 'Деревня', loc: 'в деревне', icon: 'house2', sky: ['#5fbcf6', '#fff0d2'], ground: 0x9bd86c, hills: HILLS(0xb6e384, 0xa8dc78), clouds: 2, path: 0xe3c48d,
      props: [['house2', -5.8, -4.2, 5.0, 0.35], ['house4', 5.8, -4.6, 5.0, -0.35], ['treeOak', 0.2, -5.6, 4.6], ['fence', -2.4, -3.4, 1.6], ['fence', -0.8, -3.4, 1.6], ['fence', 0.8, -3.4, 1.6], ['fence', 2.4, -3.4, 1.6], ['wheat', -7.6, 0.4, 1.3], ['wheat', -7.2, 1.7, 1.3], ['wheat', -8.4, 1.1, 1.3], ['pumpkin', 6.6, 1.0, 0.9], ['pumpkin', 7.4, 2.0, 0.7], ['bush', 3.4, -4.0, 1.2], ['flowerR', -5.4, 2.8, 0.8], ['flowerY', 5.6, 3.0, 0.8]] },
    city: { name: 'Город', loc: 'в городе', icon: 'house4', sky: ['#61b3ee', '#e9f4ff'], ground: 0xa9d98c, clouds: 2, road: true,
      props: [['house1', -7.6, -5.4, 4.8], ['house3', -2.6, -6.0, 5.2], ['house5', 2.8, -6.0, 5.2], ['house4', 7.8, -5.4, 4.8], ['treeFat', -5.2, -3.4, 2.7], ['treeFat', 0.1, -3.6, 2.7], ['treeFat', 5.4, -3.4, 2.7], ['bench', 2.6, -2.9, 1.3], ['cone', -6.8, 3.0, 0.7], ['signpost', 7.4, -1.9, 1.3]] },
    sea: { name: 'Море', loc: 'на море', icon: 'palm', sky: ['#38b6f2', '#d8f7ff'], ground: 0xf6dd9f, water: true, clouds: 2,
      props: [['palm', -6.6, -1.6, 5.0], ['palm', 7.0, -1.2, 5.4, 1], ['umbrella', 5.0, 0.6, 2.6], ['sandcastle', -5.0, 1.6, 1.5], ['rockL', 8.4, 1.8, 1.3], ['boat', 2.6, -7.0, 2.6, 0.3], ['rockL2', -9, -3.4, 2.0]] },
    home: { name: 'Дом', loc: 'дома', icon: 'sofa', sky: ['#ffe9d2', '#fff4e4'], room: { wall: 0xffe2c2, floor: 0xdca873, trim: 0xffffff, window: true },
      props: [['sofa', -4.6, -2.9, 3.0], ['bookcase', 6.4, -3.4, 2.9], ['tvset', 3.4, -3.3, 1.3, 0, 0.75], ['shelfLow', 3.4, -3.4, 2.0], ['floorLamp', -7.2, -3.0, 2.8], ['plant', 7.4, -1.6, 1.4], ['rugR', 0, 1.2, 5.2]] },
    kitchen: { name: 'Кухня', loc: 'на кухне', icon: 'stove', sky: ['#e7f7ee', '#f5fff8'], room: { wall: 0xcfeeda, floor: 0xe8c9a0, trim: 0xffffff, window: true },
      props: [['fridge', -6.6, -3.3, 3.0], ['cabinet', -4.7, -3.4, 1.7], ['stove', -3.0, -3.4, 1.7], ['ksink', -1.3, -3.4, 1.7], ['table', 4.6, -1.8, 2.4], ['chair', 6.6, -1.6, 1.9, -1.2], ['plantS', 4.6, -1.8, 0.6, 0, 1.0]] },
    bedroom: { name: 'Спальня', loc: 'в спальне', icon: 'bed', sky: ['#d9dcff', '#eef0ff'], room: { wall: 0xc9ceff, floor: 0xd9b58a, trim: 0xffffff, window: true },
      props: [['bed', -5.0, -2.4, 3.6, 0], ['lamp', -7.3, -3.2, 0.9, 0, 0.9], ['coffeeTable', -7.3, -3.2, 1.2], ['bookcase', 6.4, -3.4, 2.8], ['panda', 4.4, -2.9, 1.0, -0.2], ['rugRound', 0.4, 1.2, 4.4], ['ball', 5.6, -1.2, 0.8]] },
    bath: { name: 'Ванная', loc: 'в ванной', icon: 'bathtub', sky: ['#d8f3ff', '#eefaff'], room: { wall: 0xbfe8f7, floor: 0xe4eef4, trim: 0xffffff, tiles: true },
      props: [['bathtub', -5.0, -2.8, 3.2], ['sink', 2.8, -3.3, 1.9], ['mirror', 2.8, -3.75, 1.5, 0, 2.2], ['toilet', 6.2, -3.0, 1.7], ['washer', -1.4, -3.3, 1.8], ['rugRound', 1.6, 1.0, 3.0]] },
    castle: { name: 'Замок', loc: 'у замка', icon: 'towerHigh', sky: ['#8fa8ff', '#ffe3f3'], ground: 0x9fdc88, hills: HILLS(0xc9b7ff, 0xb7a4f5), clouds: 3, path: 0xf0dcc0, castle: true,
      props: [['treeFat', -8.6, -2.2, 3.6], ['treeFat', 8.6, -2.2, 3.6], ['flowerP', -5.8, 1.6, 0.9], ['flowerR', 5.8, 1.6, 0.9], ['flowerY', -6.8, 0, 0.9], ['bush', 6.8, -0.4, 1.3], ['flowerR', -5.0, 3.0, 0.8]] },
    winter: { name: 'Зима', loc: 'зимой в лесу', icon: 'snowman', sky: ['#7cc3ee', '#f2faff'], ground: 0xf7fbff, hills: HILLS(0xe6f2fc, 0xdcecf9), snowy: true, fx: 'snow',
      props: [['pine', -6.6, -2.8, 4.8], ['pineTall', -3.8, -5.0, 5.4], ['pine', 7.0, -3.4, 5.0], ['pineTall', 9.4, -5.4, 5.6], ['pine', 0.8, -6.6, 5.4], ['igloo', 4.2, -3.6, 2.8], ['log', -6.4, 1.6, 1.6, 0.4], ['rockL', 7.0, 1.6, 1.2]] },
    moon: { name: 'Космос', loc: 'в космосе', icon: 'rocket', sky: ['#171a45', '#4a3f8f'], ground: 0xb9b4d8, space: true, night: true,
      props: [['rockL', -6.6, -1.6, 1.8], ['rockL2', 7.0, -2.4, 2.2], ['rock', -5.2, 2.6, 0.9], ['rock', 5.8, 2.4, 0.8], ['rockL2', -9.2, -5, 3.0]] },
    clinic: { name: 'Больница', loc: 'у доктора', icon: 'ambulance', sky: ['#e2f6f2', '#f6fffd'], room: { wall: 0xcdeee6, floor: 0xe9eef0, trim: 0xffffff, window: true, cross: true },
      props: [['desk', 5.2, -2.8, 2.6], ['deskChair', 5.4, -3.6, 1.5, 0], ['bed', -5.4, -2.9, 3.2], ['cabinet', 1.9, -3.5, 1.5], ['plant', -7.7, -1.4, 1.4], ['books', 5.8, -2.8, 0.5, 0.2, 1.02]] },
    barber: { name: 'Парикмахерская', loc: 'в парикмахерской', icon: 'mirror', sky: ['#fdebf6', '#fff7fc'], room: { wall: 0xffd6ea, floor: 0xf1e4d3, trim: 0xffffff },
      props: [['mirror', -1.2, -3.7, 2.3, 0, 0.9], ['shelfLow', -1.2, -3.5, 1.8], ['mirror', 3.4, -3.7, 2.3, 0, 0.9], ['shelfLow', 3.4, -3.5, 1.8], ['plant', 7.2, -2.0, 1.6], ['coatRack', -6.8, -3.0, 2.6], ['radio', -4.8, -3.4, 0.9, 0, 0.0]] },
    garden: { name: 'Детский сад', loc: 'в детском саду', icon: 'cube_yellow', sky: ['#fff3d0', '#fffbe9'], room: { wall: 0xffe9a8, floor: 0xcfe6a8, trim: 0xffffff, window: true, dots: true },
      props: [['bunk', -6.4, -3.0, 3.2], ['shelfLow', 2.2, -3.5, 2.4], ['books', 1.8, -3.5, 0.6, 0.2, 0.92], ['ball', 2.9, -3.4, 0.5, 0, 0.92], ['table', 6.2, -2.2, 2.2], ['cube_red', 5.4, 0.2, 0.6, 0.3], ['cube_blue', 6.2, 0.4, 0.6, -0.2], ['cube_yellow', 5.8, 0.3, 0.6, 0.6, 0.6], ['rugR', 0, 1.2, 4.6]] },
    shop: { name: 'Магазин', loc: 'в магазине', icon: 'apple', sky: ['#e6f4ff', '#f7fcff'], room: { wall: 0xd6ebff, floor: 0xf0ead8, trim: 0xffffff },
      props: [['shelfLow', -6.2, -3.4, 2.8], ['shelfLow', -3.2, -3.4, 2.8], ['shelfLow', -0.2, -3.4, 2.8], ['fridge', 2.6, -3.3, 2.9], ['desk', 6.0, -2.0, 2.8], ['paperbag', 6.6, -2.0, 0.8, 0, 1.1],
        ['apple', -7.0, -3.2, 0.55, 0, 1.08], ['pear', -6.4, -3.2, 0.6, 0, 1.08], ['orange', -5.8, -3.2, 0.55, 0, 1.08], ['banana', -5.2, -3.2, 0.7, 0, 1.08], ['tomato', -4.0, -3.2, 0.55, 0, 1.08], ['broccoli', -3.4, -3.2, 0.6, 0, 1.08], ['corn', -2.8, -3.2, 0.75, 0, 1.08], ['cabbage', -2.2, -3.2, 0.6, 0, 1.08],
        ['milk', -1.0, -3.2, 0.7, 0, 1.08], ['cheese', -0.4, -3.2, 0.6, 0, 1.08], ['bread', 0.3, -3.2, 0.7, 0, 1.08], ['honey', 0.9, -3.2, 0.5, 0, 1.08], ['pineapple', -4.6, -3.2, 0.9, 0, 1.08]] }
  };
  /** Места, которые ребёнок выбирает в студии (порядок показа) */
  T.STORY_PLACES = ['meadow', 'forest', 'sea', 'home', 'castle', 'winter', 'moon', 'city', 'village', 'bedroom', 'kitchen', 'shop', 'garden', 'clinic'];

  // ---------------- Размеры героев ----------------
  const SIZE = { char: 2.1, pet: 1.7, car: 2.9, prop: 1.4 };
  const PSIZE = { cake: 1.2, apple: 0.7, banana: 0.9, carrot: 1.0, cookie: 0.7, donut: 0.8, icecream: 1.1, watermelon: 1.1, pizza: 1.4, strawberry: 0.7, teacup: 0.7, ball: 0.9, gift: 1.1, balloon: 2.2, hotair: 4.0, rocket: 3.0, boat: 2.6, xmastree: 2.8, chest: 1.5, key3: 1.0, book3: 1.1, bed: 3.0, table: 2.0, chair: 1.6, sofa: 2.6, tent: 2.8, campfire: 1.3, sandcastle: 1.4, umbrella: 2.6, snowman: 2.1, dragon: 2.4, sunny: 1.8, moon3: 1.6, star3: 1.2, heart3: 1.0, rainbow: 6.0, trophy: 1.2, drum3: 1.0, bigflower: 1.6, crown: 0.8, suitcase: 1.0, engine3: 2.6, igloo: 2.8, castleP: 4, mushroom: 1.0, treeOak: 4.2, pine: 4.2, palm: 4.6, house2: 4.6, bee: 1.1, chick: 1.1, crab: 1.2, elephant: 2.2, giraffe: 2.3, caterpillar: 1.3 };
  /** Кто умеет летать: стоит в воздухе и покачивается */
  const FLY = { bee: 1.3, parrot: 1.2, balloon: 0.5, hotair: 0.9, sunny: 3.4, moon3: 3.6, star3: 3.2, rainbow: 2.6, heart3: 1.6 };
  const CARSFX = { firetruck: () => T.sfx.siren('fire'), ambulance: () => T.sfx.siren('amb'), police: () => T.sfx.siren('police'), garbage: () => T.sfx.honk(), truck: () => T.sfx.honk() };

  // ---------------- Облачко с чувством ----------------
  const moodTex = {};
  function moodTexture(kind) {
    if (moodTex[kind]) return moodTex[kind];
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; moodTex[kind] = t;
    g.fillStyle = '#fff'; g.shadowColor = 'rgba(40,60,90,.28)'; g.shadowBlur = 14; g.shadowOffsetY = 5;
    g.beginPath(); g.arc(128, 112, 96, 0, 7); g.fill(); g.beginPath(); g.moveTo(98, 196); g.lineTo(128, 240); g.lineTo(156, 194); g.fill(); g.shadowColor = 'transparent';
    const im = new Image(); im.onload = () => { g.drawImage(im, 44, 28, 168, 168); t.needsUpdate = true; };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(T.moodSvg(kind).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="168" height="168" '));
    return t;
  }
  const MOOD_EXTRA = {
    love: '<path d="M50 86 C18 62 8 46 8 32 C8 18 19 10 30 10 C40 10 46 16 50 24 C54 16 60 10 70 10 C81 10 92 18 92 32 C92 46 82 62 50 86Z" fill="#ff5a7a"/><path d="M26 22 Q18 26 18 36" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8"/>',
    idea: '<circle cx="50" cy="40" r="28" fill="#ffd23f"/><path d="M36 60 h28 v10 h-28z" fill="#ffb21e"/><rect x="38" y="72" width="24" height="7" rx="3" fill="#8a97a6"/><rect x="41" y="81" width="18" height="6" rx="3" fill="#8a97a6"/><path d="M50 2 v7 M14 16 l6 5 M86 16 l-6 5 M6 44 h8 M86 44 h8" stroke="#ffb21e" stroke-width="6" stroke-linecap="round"/><path d="M38 30 Q42 22 50 22" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>',
    question: '<path d="M30 34 Q30 12 51 12 Q72 12 72 32 Q72 45 59 51 Q52 55 52 64" stroke="#4aa8ff" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="52" cy="85" r="8.5" fill="#4aa8ff"/>',
    zzz: '<g fill="none" stroke="#7c8cff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 56 h26 l-26 30 h26"/><path d="M46 30 h20 l-20 24 h20"/><path d="M74 10 h14 l-14 17 h14"/></g>',
    note: '<path d="M34 78 V22 L78 12 V66" stroke="#a37bff" stroke-width="9" fill="none" stroke-linejoin="round"/><ellipse cx="24" cy="78" rx="14" ry="11" fill="#a37bff"/><ellipse cx="68" cy="67" rx="14" ry="11" fill="#a37bff"/>'
  };
  T.moodSvg = kind => MOOD_EXTRA[kind] ? `<svg viewBox="0 0 100 100">${MOOD_EXTRA[kind]}</svg>` : T.feelSvg(kind);

  // =====================================================================
  class Actor {
    constructor(st, spec) {
      this.st = st; this.spec = spec; this.id = spec.id || T.uid();
      this.g = new THREE.Group(); this.sq = { x: 1, v: 0 }; this.lift = { x: 0, v: 0 }; this.liftTo = 0;
      this.x = this.tx = spec.x || 0; this.z = this.tz = spec.z || 0; this.vx = this.vz = 0;
      this.home = spec.r == null ? null : spec.r; this.head = spec.r || 0; this.speed = 7; this.idleT = 0; this.seed = Math.random() * 9;
      this.g.position.set(this.x, 0, this.z);
    }
    async build() {
      const s = this.spec, st = this.st;
      if (s.pic) this.h = puppet(s);
      else this.h = await T.g3d.make(s.k, { color: s.c, decorate: s.d, anim: 'idle' });
      const kind = this.kind = s.pic ? 'pic' : T.M3D[s.k].kind;
      this.size = s.abs ? s.abs : (s.s || 1) * (s.pic ? 1 : PSIZE[s.k] || (/^(cube|tube|roof|cone|arch)_/.test(s.k) ? 0.85 : 0) || SIZE[kind] || 1.4);
      this.h.root.scale.setScalar(this.size);
      this.h.root.traverse(m => { if (m.isMesh) m.castShadow = true; });
      this.fly = s.fly == null ? (s.pic ? 0 : FLY[s.k] || 0) : s.fly;
      this.g.add(this.h.root);
      const sz = this.h.size, w = Math.max(sz.x, sz.z, 0.5) * this.size, hh = sz.y * this.size;
      this.height = hh; this.width = w;
      // невидимая зона касания — крупнее модели: маленьким пальчикам легче
      this.hit = new THREE.Mesh(new THREE.BoxGeometry(Math.max(1.5, w * 1.1), Math.max(1.5, hh * 1.1), Math.max(1.2, w)), new THREE.MeshBasicMaterial());
      this.hit.position.y = hh / 2; this.hit.visible = false; this.hit.userData.actor = this; this.g.add(this.hit);
      if (this.home == null) this.home = this.head = kind === 'car' ? (this.x > 0 ? -1.15 : 1.15) : kind === 'char' || kind === 'pet' ? -this.x * 0.06 : 0;
      this.g.rotation.y = this.head;
      this.sq.x = 0.05; this.sq.v = 5;
      if (s.mood) this.mood(s.mood);
      return this;
    }
    update(dt, t) {
      if (!this.h) return;
      const s0 = this.spec, dx = this.tx - this.x, dz = this.tz - this.z, d = Math.hypot(dx, dz);
      let sp = 0;
      if (d > 0.02) {
        // с замедлением у цели; под пальцем — быстрее
        const max = this.held ? 26 : this.speed, want = Math.min(max, d * (this.held ? 16 : 5) + (this.held ? 0 : 0.35)), step = Math.min(d, want * dt);
        this.x += dx / d * step; this.z += dz / d * step; sp = step / Math.max(dt, 0.001);
        if (sp > 0.5) { const a = Math.atan2(dx, dz); this.faceTo = this.kind === 'pic' ? 0 : this.spec.turn === false ? this.home : a; this.idleT = 0; }
      } else {
        if (this.arrive) { const f = this.arrive; this.arrive = null; f(); }
        this.idleT += dt; if (this.idleT > 0.35 && !this.held) this.faceTo = this.kind === 'car' && this.moved ? this.head : this.home;
      }
      if (sp > 0.5) this.moved = true;
      if (this.faceTo != null) { let a = this.faceTo - this.head; a = Math.atan2(Math.sin(a), Math.cos(a)); this.head += a * Math.min(1, dt * 9); }
      this.sp = sp;
      // походка
      const acts = this.h.actions, walking = sp > 0.6;
      if (walking !== this.walking) {
        this.walking = walking;
        if (!this.busy && (acts.walk || acts.sprint)) this.h.play(walking ? (acts.walk ? 'walk' : 'sprint') : this.rest || 'idle', { fade: 0.18, speed: walking ? 1.25 : 1 });
      }
      if (this.h.wheels && this.h.wheels.length) this.h.wheels.forEach(w => { w.rotation.x += sp * dt * 2.2; });
      // пружины: подъём и «плюх»
      T.fx.spring(this.lift, this.held ? 0.55 : this.liftTo, 190, this.held ? 20 : 13, dt); if (this.lift.x < 0) { this.lift.x = 0; if (this.lift.v < -2.2) { this.sq.v = -5; this.st.puff(this.x, this.z); } this.lift.v = 0; }
      T.fx.spring(this.sq, 1, 330, 13, dt); const sy = Math.max(0.05, this.sq.x), sx = 1 / Math.sqrt(Math.max(0.25, sy));
      const hop = walking && !acts.walk && this.kind !== 'car' ? Math.abs(Math.sin(t * 9 + this.seed)) * 0.22 : 0;
      const air = this.fly ? this.fly + (s0.still ? 0 : Math.sin(t * 1.7 + this.seed) * 0.14) : 0;
      this.g.position.set(this.x, this.lift.x + hop + air, this.z);
      this.g.scale.set(sx, sy, sx);
      let lean = 0; if (this.kind === 'pic') lean = Math.sin(t * (walking ? 11 : 2) + this.seed) * (walking ? 0.13 : 0.03);
      this.g.rotation.set(0, this.head + (this.spin ? this.spin * 6.283 : 0), lean);
      if (this.spin) { this.spin -= dt * 1.35; if (this.spin <= 0) this.spin = 0; }
      if (this.h.mixer) this.h.update(dt);
      if (this.bub) { T.fx.spring(this.bubS, 1, 260, 14, dt); const k = Math.max(0.01, this.bubS.x) * 1.15; this.bub.scale.set(k / sx, k / sy, 1); this.bub.position.y = this.height + 0.85 + Math.sin(t * 2.2 + this.seed) * 0.06; }
    }
    /** чувство в облачке над головой (null — убрать) */
    mood(kind) {
      if (this.bub) { this.g.remove(this.bub); this.bub.material.dispose(); this.bub = null; }
      this.moodId = kind || null; if (!kind) return;
      this.bub = new THREE.Sprite(new THREE.SpriteMaterial({ map: moodTexture(kind), depthTest: false, fog: false })); this.bub.renderOrder = 5; this.bubS = { x: 0, v: 0 }; this.bub.scale.set(0.01, 0.01, 1); this.g.add(this.bub);
    }
  }

  /** Бумажная кукла на палочке: фото родного человека или рисунок ребёнка */
  function puppet(s) {
    const root = new THREE.Group(), round = s.pic.kind !== 'art', H = round ? 2.1 : 2.2;
    const tex = new THREE.TextureLoader().load(s.pic.url, t => {
      const a = t.image.width / t.image.height;
      if (round) { if (a > 1) { t.repeat.set(1 / a, 1); t.offset.x = (1 - 1 / a) / 2; } else { t.repeat.set(1, a); t.offset.y = (1 - a) * 0.6; } }
      else plate.scale.x = a;
    }); tex.colorSpace = THREE.SRGBColorSpace;
    const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6 }, o || {}));
    let plate;
    if (round) {
      plate = new THREE.Mesh(new THREE.CircleGeometry(0.72, 48), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); plate.position.set(0, 1.35, 0.061);
      const back = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.12, 48), std(0xffffff)); back.rotation.x = Math.PI / 2; back.position.y = 1.35; root.add(back);
    } else { plate = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.75), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, toneMapped: false })); plate.position.set(0, 1.12, 0.02); }
    root.add(plate);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, round ? 0.7 : 0.5, 10), std(0xd9a05a)); stick.position.set(0, round ? 0.32 : 0.2, -0.03);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.14, 32), std(s.pic.col || 0xff8ab5)); base.position.y = 0.07;
    root.add(stick, base);
    return { root, size: { x: 1.6 / 1, y: H, z: 0.6 }, actions: {}, wheels: [], play() {}, update() {} };
  }

  // =====================================================================
  class Stage {
    constructor(api) {
      this.api = api; this.actors = []; this.props = []; this.fxs = {}; this.t = 0; this.cam = null; this.night = 0; this.nightTo = 0; this.trailers = [];
      this.base = { x: 0, y: 4.0, z: 12.6, lx: 0, ly: 1.45, lz: 0 }; this.c = Object.assign({}, this.base); this.sway = 1;
      this.set = new THREE.Group(); api.scene.add(this.set);
      this.puffs = []; this.ticks = [];
    }
    /** Открыть сцену. o: {shift:[x,y] — сдвиг кадра под панели, night} */
    static async open(ctx, place, o) {
      o = o || {};
      let st = null;
      const api = await ctx.w(T.world.show(async a => {
        a.shift = o.shift || [0, 0];
        st = new Stage(a);
        await st.place(place, { first: true });
        return { update: (dt, t) => st.update(dt, t) };
      }, { fov: 34, fogNear: 20, fogFar: 52, shadowSize: 11 }));
      if (!api || !st) return null;
      ctx.onKill(() => { st.dead = true; });
      if (o.cam) { Object.assign(st.base, o.cam); Object.assign(st.c, o.cam); }
      return st;
    }

    // ---------- декорации ----------
    async place(id, o) {
      o = o || {};
      const p = PLACES[id] || PLACES.meadow, token = this._pl = {};
      const hs = await Promise.all(p.props.map(a => T.g3d.make(a[0], { anim: false }).catch(() => null)));
      if (this._pl !== token || this.dead) return;
      const { scene } = this.api, old = this.set, G = new THREE.Group();
      this.placeId = id; this.p = p;
      const std = (c, k) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.95 }, k || {}));
      const flat = (geo, m, y) => { const q = new THREE.Mesh(geo, m); q.rotation.x = -Math.PI / 2; q.position.y = y || 0; q.receiveShadow = true; G.add(q); return q; };
      this.props = []; this.water = null; this.spin = [];
      if (p.room) {
        const R = p.room;
        const fl = flat(new THREE.PlaneGeometry(34, 22), std(R.floor), 0); fl.position.z = 4;
        if (!R.tiles) for (let i = -8; i <= 8; i++) { const l = flat(new THREE.PlaneGeometry(0.05, 22), std(0x000000, { transparent: true, opacity: 0.07 }), 0.004); l.position.set(i * 2, 0.004, 4); }
        const wall = new THREE.Mesh(new THREE.PlaneGeometry(34, 12), std(R.wall)); wall.position.set(0, 6, -4.4); wall.receiveShadow = true; G.add(wall);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(34, 0.34, 0.12), std(R.trim)); trim.position.set(0, 0.17, -4.32); G.add(trim);
        if (R.tiles || R.dots) { const tx = pattern(R.tiles ? 'tiles' : 'dots', R.wall); wall.material = std(0xffffff, { map: tx }); }
        if (R.window) {
          const w = new THREE.Group(); w.position.set(0.2, 4.0, -4.3);
          const sky = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.0), new THREE.MeshBasicMaterial({ color: 0x9adcff, fog: false })); w.add(sky); this.winSky = sky;
          const hill = new THREE.Mesh(new THREE.CircleGeometry(1.5, 32, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0x8fd36b })); hill.scale.set(0.82, 0.4, 1); hill.position.set(0, -1.0, 0.01); w.add(hill);
          [[0, 1.05, 2.9, 0.16], [0, -1.05, 3.1, 0.2], [-1.35, 0, 0.16, 2.2], [1.35, 0, 0.16, 2.2], [0, 0, 0.1, 2.0], [0, 0.1, 2.6, 0.1]].forEach(([x, y, a, b]) => { const f = new THREE.Mesh(new THREE.BoxGeometry(a, b, 0.14), std(0xffffff)); f.position.set(x, y, 0.04); w.add(f); });
          G.add(w);
        } else this.winSky = null;
        if (R.cross) [[1.3, 0.42], [0.42, 1.3]].forEach(([a, b]) => { const c = new THREE.Mesh(new THREE.BoxGeometry(a, b, 0.1), std(0xff5a5a)); c.position.set(5.2, 4.2, -4.3); G.add(c); });
      } else {
        flat(new THREE.CircleGeometry(46, 48), std(p.ground), 0);
        if (p.path) { const c = flat(new THREE.CircleGeometry(4.6, 40), std(p.path), 0.006); c.scale.set(1.35, 0.5, 1); c.position.z = 1.2; }
        if (p.road) { const r = flat(new THREE.PlaneGeometry(70, 3.4), std(0x6e7784), 0.008); r.position.z = 1.0;[-0.85, 2.85].forEach(z => { const e = flat(new THREE.PlaneGeometry(70, 0.22), std(0xf2f4f6), 0.012); e.position.z = z; }); for (let i = -9; i <= 9; i++) { const d = flat(new THREE.PlaneGeometry(1.3, 0.16), std(0xffffff), 0.013); d.position.set(i * 2.6, 0.013, 1.0); } }
        if (p.water) { const w = this.water = flat(new THREE.PlaneGeometry(90, 26, 40, 10), std(0x38bdf0, { roughness: 0.25, metalness: 0.05 }), 0.26); w.position.z = -16.6; const foam = this.foam = flat(new THREE.PlaneGeometry(90, 0.5), std(0xffffff, { transparent: true, opacity: 0.85 }), 0.05); foam.position.z = -3.6; }
        (p.hills || []).forEach(([x, z, r, h, c]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), std(c)); m.scale.set(r, h, r * 0.6); m.position.set(x, -0.3, z); G.add(m); });
        if (p.space) {
          for (let i = 0; i < 7; i++) { const c = flat(new THREE.CircleGeometry(T.rand(0.5, 1.2), 28), std(0x9c97c2), 0.006); c.position.set([-7, -3.6, 1.2, 6.8, 9, -9.6, 3.4][i], 0.006, [2.6, -2.6, -3.4, 0.6, -4, -2, 3.4][i]); c.scale.y = 0.7; }
          const planet = new THREE.Mesh(new THREE.SphereGeometry(2.4, 36, 24), new THREE.MeshStandardMaterial({ color: 0x4aa8ff, emissive: 0x1d4f8f, emissiveIntensity: 0.5, fog: false })); planet.position.set(6.5, 6.4, -20); G.add(planet);
          [[0.6, 0.5, 2.1, 1.2], [-0.9, -0.5, 2.0, 0.9]].forEach(([x, y, z, r]) => { const l = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshStandardMaterial({ color: 0x6fd07a, emissive: 0x2f6f3a, emissiveIntensity: 0.5, fog: false })); l.position.set(6.5 + x, 6.4 + y, -20 + z * 0.62); G.add(l); });
          this.spin.push(planet);
        }
        if (p.castle) await this.castle(G);
      }
      if (this._pl !== token || this.dead) return;
      hs.forEach((h, i) => {
        if (!h) return; const a = p.props[i], g = new THREE.Group();
        h.root.scale.setScalar(a[3]); h.root.rotation.y = a[4] || 0; g.position.set(a[1], a[5] || 0, a[2]); g.add(h.root); g.scale.setScalar(0.001); G.add(g);
        if (p.space) h.root.traverse(m => { if (m.isMesh) m.material.color.set(0x9f98cc); });
        if (p.snowy && /pine|log|rock/i.test(a[0])) h.root.traverse(m => { if (m.isMesh && /leaf|grass|dirt/i.test(m.material.name)) m.material.color.lerp(new THREE.Color(0xffffff), 0.45); });
        this.props.push({ g, s: { x: 0, v: 0 }, wait: 0.05 + i * 0.035 + (o.first ? 0.25 : 0) });
      });
      for (let i = 0; i < (p.clouds || 0); i++) { const c = T.g3d.cloud(); c.position.set(-13 + i * 11, 7.4 + (i % 2) * 1.6, -12 - i * 1.5); c.scale.setScalar(0.95 + i * 0.2); c.traverse(m => { m.castShadow = false; }); G.add(c); this.spin.push({ cloud: c, v: 0.3 + i * 0.1 }); }
      scene.remove(old); old.traverse(m => { if (m.isMesh && !m.geometry.userData.shared) m.geometry.dispose(); });
      scene.add(G); this.set = G;
      this.api.lights.sun.shadow.needsUpdate = true;
      this.nightTo = p.night ? 1 : o.night ? 1 : 0; this.night = this.nightTo; this.sky(true);
      if (this.autoFx) { this.fx(this.autoFx, false); this.autoFx = null; }
      if (p.fx && !this.fxs[p.fx]) { this.fx(p.fx, true); this.autoFx = p.fx; }
    }
    async castle(G) {
      const put = async (id, x, y, z, s, ry) => { const h = await T.g3d.make(id, { anim: false }); h.root.scale.setScalar(s); h.root.position.set(x, y, z); h.root.rotation.y = ry || 0; G.add(h.root); };
      const tw = async (x, z, s) => { await put('tower', x, 0, z, s); await put('towerMid', x, s * 0.98, z, s); await put('towerTop', x, s * 1.96, z, s * 1.55); };
      await Promise.all([tw(-4.2, -6.4, 1.9), tw(4.2, -6.4, 1.9), tw(0, -8.2, 2.3), put('castleWall', -2.4, 0, -6.5, 2.0), put('castleWall', 2.4, 0, -6.5, 2.0), put('castleGate', 0, 0, -6.3, 2.4)]).catch(() => {});
    }
    sky(force) {
      const p = this.p, n = this.night;
      if (!force && Math.abs(n - (this._sn == null ? -1 : this._sn)) < 0.02) return;
      this._sn = n;
      const mix = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), n);
      const top = p.night ? new THREE.Color(p.sky[0]) : mix(p.sky[0], '#1b2352'), bot = p.night ? new THREE.Color(p.sky[1]) : mix(p.sky[1], '#5a6bb4');
      const { scene, lights } = this.api;
      if (!this.skyC) { this.skyC = document.createElement('canvas'); this.skyC.width = 4; this.skyC.height = 128; this.skyT = new THREE.CanvasTexture(this.skyC); this.skyT.colorSpace = THREE.SRGBColorSpace; if (scene.background && scene.background.dispose) scene.background.dispose(); scene.background = this.skyT; }
      const g = this.skyC.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#' + top.getHexString()); gr.addColorStop(0.62, '#' + bot.getHexString()); gr.addColorStop(1, '#' + bot.getHexString());
      g.fillStyle = gr; g.fillRect(0, 0, 4, 128); this.skyT.needsUpdate = true;
      scene.fog.color.copy(bot);
      const sp = p.space ? 0.55 : 1;
      lights.sun.intensity = 2.2 * (1 - n * 0.72 * sp); lights.hemi.intensity = 0.95 * (1 - n * 0.35 * sp); scene.environmentIntensity = 0.55 * (1 - n * 0.55 * sp);
      lights.sun.color.set(0xfff6e8).lerp(new THREE.Color(0x9fb4ff), n * sp);
      if (this.winSky) this.winSky.material.color.set(0x9adcff).lerp(new THREE.Color(0x27336f), n);
      if ((n > 0.5 || p.space) !== !!this.stars) this.starSky(n > 0.5 || p.space);
    }
    starSky(on) {
      if (this.stars) { this.api.scene.remove(this.stars); this.stars.geometry.dispose(); this.stars.material.dispose(); this.stars = null; }
      if (!on || this.p.room) return;
      const v = []; for (let i = 0; i < 130; i++) v.push(T.rand(-34, 34), T.rand(4, 24), T.rand(-34, -24));
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      this.stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xfff6cf, size: 0.34, map: T.g3d.dotTexture(), transparent: true, depthWrite: false, fog: false })); this.api.scene.add(this.stars);
    }
    setNight(on) { this.nightTo = on || this.p.night ? 1 : 0; }

    // ---------- чудеса: снег, дождь, сердечки, пузыри, салют ----------
    fx(kind, on) {
      if (on === false) { const f = this.fxs[kind]; if (f) f.stop = true; return; }
      if (this.fxs[kind]) { this.fxs[kind].stop = false; return; }
      const D = { snow: [110, 0xffffff, 0.075, -1.1], rain: [130, 0x8fd0ff, 0.05, -9], hearts: [34, 0xff6f91, 0.2, 0.9], bubbles: [36, 0xcdf3ff, 0.2, 0.8], leaves: [44, 0xffa53d, 0.16, -1.0], stars: [44, 0xffe066, 0.15, -0.9] }[kind];
      if (!D) return;
      const N = T.lessMotion() ? D[0] >> 2 : D[0];
      let geo; if (kind === 'rain') geo = new THREE.CylinderGeometry(0.35, 0.35, 8, 5); else if (kind === 'hearts') geo = heartGeo(); else if (kind === 'stars') geo = new THREE.OctahedronGeometry(1); else if (kind === 'leaves') geo = new THREE.SphereGeometry(1, 6, 4).scale(1, 0.12, 0.6); else geo = new THREE.SphereGeometry(1, 10, 8);
      const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: D[1], roughness: 0.3, transparent: kind === 'bubbles' || kind === 'rain', opacity: kind === 'bubbles' ? 0.5 : kind === 'rain' ? 0.75 : 1, emissive: D[1], emissiveIntensity: kind === 'bubbles' ? 0.1 : 0.3 }), N);
      m.frustumCulled = false;
      const up = D[3] > 0, a = []; for (let i = 0; i < N; i++) a.push({ x: T.rand(-9, 9), y: up ? T.rand(-1, 7) : T.rand(0, 10), z: T.rand(-5, 6), s: D[2] * T.rand(0.6, 1.3), v: D[3] * T.rand(0.7, 1.3), p: T.rand(0, 6) });
      this.api.scene.add(m); this.fxs[kind] = { m, a, up, k: 0, kind };
      this._o = this._o || new THREE.Object3D();
    }
    fxTick(dt, t) {
      for (const kind in this.fxs) {
        const f = this.fxs[kind], o = this._o;
        f.k += ((f.stop ? 0 : 1) - f.k) * Math.min(1, dt * 3);
        if (f.stop && f.k < 0.02) { this.api.scene.remove(f.m); f.m.geometry.dispose(); f.m.material.dispose(); delete this.fxs[kind]; continue; }
        for (let i = 0; i < f.a.length; i++) {
          const p = f.a[i]; p.y += p.v * dt; if (f.up ? p.y > 8 : p.y < 0) { p.y = f.up ? -0.5 : 9 + Math.random(); p.x = T.rand(-9, 9); }
          const sw = kind === 'rain' ? 0 : Math.sin(t * 1.1 + p.p) * 0.5; o.position.set(p.x + sw, p.y, p.z); o.scale.setScalar(p.s * f.k);
          if (kind !== 'snow' && kind !== 'rain' && kind !== 'bubbles') o.rotation.set(kind === 'leaves' ? t + p.p : 0, t * 1.3 + p.p, Math.sin(t + p.p) * 0.5); else o.rotation.set(0, 0, 0);
          o.updateMatrix(); f.m.setMatrixAt(i, o.matrix);
        }
        f.m.instanceMatrix.needsUpdate = true;
      }
    }
    /** пыль при приземлении */
    puff(x, z) {
      if (T.lessMotion()) return;
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * 6.28; const m = this._pf && this._pf.pop() || new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, roughness: 1 }));
        m.position.set(x + Math.cos(a) * 0.4, 0.08, z + Math.sin(a) * 0.3); this.api.scene.add(m); this.puffs.push({ m, vx: Math.cos(a) * 1.9, vz: Math.sin(a) * 1.3, t: 0 });
      }
    }
    /** искры на экране в точке героя */
    screen(a, dy) { const v = new THREE.Vector3(a.x, a.g.position.y + (dy == null ? a.height * 0.6 : dy), a.z).project(this.api.camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; }

    // ---------- герои ----------
    async add(spec) {
      const a = new Actor(this, spec);
      await a.build(); if (this.dead) return a;
      this.actors.push(a); this.api.scene.add(a.g); return a;
    }
    remove(a) { const i = this.actors.indexOf(a); if (i < 0) return; this.actors.splice(i, 1); this.api.scene.remove(a.g); a.g.traverse(m => { if (m.isMesh && m.material.dispose) m.material.dispose(); }); }
    clear() { [...this.actors].forEach(a => this.remove(a)); }
    get(id) { return this.actors.find(a => a.id === id); }
    /** дойти до точки; o.speed */
    go(a, x, z, o) {
      a.speed = (o && o.speed) || (a.kind === 'car' ? 6 : 3.4); a.tx = x; if (z != null) a.tz = z;
      if (a.kind === 'car') T.sfx.engine(Math.min(3, Math.hypot(a.tx - a.x, a.tz - a.z) / a.speed + 0.4));
      return Promise.race([new Promise(r => { a.arrive = r; }), T.sleep(9000)]);
    }
    /** Действие: joy | jump | dance | yes | no | sit | stand | spin | eat | beep | wave | sleep */
    act(a, name) {
      if (!a || !a.h) return;
      const A = a.h.actions, once = (n, sp) => { a.busy = true; a.h.play(n, { once: true, then: a.rest || 'idle', speed: sp || 1 }); clearTimeout(a._b); a._b = setTimeout(() => { a.busy = false; }, 1000); };
      if (name === 'sit') { a.rest = A.sit ? 'sit' : 'idle'; if (A.sit) a.h.play('sit'); return; }
      if (name === 'stand') { a.rest = 'idle'; if (A.idle) a.h.play('idle'); return; }
      if (name === 'sleep') { a.mood('zzz'); if (A.sit) { a.rest = 'sit'; a.h.play('sit'); } return; }
      if (name === 'beep' || (name === 'joy' && a.kind === 'car')) { (CARSFX[a.spec.k] || T.sfx.beep)(); a.lift.v = 3.4; a.sq.v = -2.5; return; }
      if (name === 'yes') { if (A['emote-yes']) once('emote-yes'); else if (A['gesture-positive']) once('gesture-positive'); a.sq.v = -2; return; }
      if (name === 'no') { if (A['emote-no']) once('emote-no'); else if (A['gesture-negative']) once('gesture-negative'); return; }
      if (name === 'wave') { if (A['interact-right']) once('interact-right'); else if (A['gesture-positive']) once('gesture-positive'); return; }
      if (name === 'eat') { if (A.eat) once('eat'); else if (A['pick-up']) once('pick-up'); T.sfx.munch(); return; }
      if (name === 'dance') { if (A.dance) { a.busy = true; a.h.play('dance'); clearTimeout(a._b); a._b = setTimeout(() => { a.busy = false; a.h.play(a.rest || 'idle'); }, 2400); } else { if (A.jump) once('jump'); a.spin = 1; } a.lift.v = 3; return; }
      if (name === 'spin') { a.spin = 1; a.lift.v = 3; return; }
      // jump | joy
      if (A.jump) once('jump'); else if (A['gesture-positive']) once('gesture-positive');
      a.lift.v = 5; a.sq.v = 3.5;
    }
    mood(a, kind) { a.mood(kind); }
    /** Камера: {x,y,z,lx,ly} за ms */
    camTo(o, ms) { this.cam = { from: Object.assign({}, this.c), to: Object.assign({}, this.base, o || {}), t: 0, ms: ms || 1400 }; return T.sleep(ms || 1400); }
    /** Плавно сдвинуть кадр (когда панель уезжает или приезжает) */
    shiftTo(y, ms) { this.sh = { a: this.api.shift[1], b: y, t: 0, ms: ms || 450 }; }
    /** Крупный план на героя */
    focus(a, ms, k) { k = k || 0.62; return this.camTo({ x: a.x * 0.75, y: 1.9 + a.height * 0.4, z: this.base.z * k + a.z * 0.4, lx: a.x, ly: a.height * (a.bub ? 0.82 : 0.66) + (a.fly || 0), lz: a.z }, ms); }

    // ---------- запись движений и повтор ----------
    recStart() { this.rec = { t0: this.t, ev: [], tr: {} }; this.actors.forEach(a => { this.rec.tr[a.id] = [0, +a.x.toFixed(2), +a.z.toFixed(2)]; }); }
    recEvent(e) { if (this.rec) this.rec.ev.push(Object.assign({ t: +(this.t - this.rec.t0).toFixed(2) }, e)); }
    recStop() { const r = this.rec; this.rec = null; if (!r) return null; return { d: +(this.t - r.t0).toFixed(2), ev: r.ev, tr: r.tr }; }
    recTick() {
      const r = this.rec, t = this.t - r.t0; if (t - (r.last || -1) < 0.07) return; r.last = t;
      for (const a of this.actors) { const q = r.tr[a.id] || (r.tr[a.id] = []); const n = q.length; const x = +a.x.toFixed(2), z = +a.z.toFixed(2); if (!n || Math.abs(q[n - 2] - x) + Math.abs(q[n - 1] - z) > 0.03) { if (n && t - q[n - 3] > 0.2) q.push(+(t - 0.07).toFixed(2), q[n - 2], q[n - 1]); q.push(+t.toFixed(2), x, z); } }
    }
    /** Повторить запись; onEvent(e) — действия, чувства, чудеса */
    play(rec, onEvent) { return new Promise(res => { this.pl = { rec, t: 0, i: {}, e: 0, onEvent, res }; }); }
    playTick(dt) {
      const p = this.pl; p.t += dt;
      for (const a of this.actors) {
        const q = p.rec.tr[a.id]; if (!q || q.length < 3) continue;
        let i = p.i[a.id] || 0; while (i + 3 < q.length && q[i + 3] <= p.t) i += 3; p.i[a.id] = i;
        let x = q[i + 1], z = q[i + 2]; if (i + 3 < q.length) { const k = Math.max(0, Math.min(1, (p.t - q[i]) / Math.max(0.01, q[i + 3] - q[i]))); x += (q[i + 4] - x) * k; z += (q[i + 5] - z) * k; }
        a.tx = x; a.tz = z; a.speed = 14;
      }
      while (p.e < p.rec.ev.length && p.rec.ev[p.e].t <= p.t) p.onEvent && p.onEvent(p.rec.ev[p.e++]);
      if (p.t >= p.rec.d) { this.pl = null; p.res(); }
    }

    update(dt, t) {
      if (this.hold) return;   // пауза мультика
      this.t += dt;
      for (const p of this.props) { if (p.wait > 0) { p.wait -= dt; continue; } if (p.done) continue; T.fx.spring(p.s, 1, 150, 12, dt); p.g.scale.set(p.s.x, Math.max(0.001, p.s.x * 2 - 1 > 0 ? p.s.x : p.s.x), p.s.x); if (Math.abs(p.s.x - 1) < 0.002 && Math.abs(p.s.v) < 0.01) { p.g.scale.setScalar(1); p.done = true; T.g3d.freeze(p.g); } }
      if (this.pl) this.playTick(dt);
      for (const a of this.actors) a.update(dt, t);
      if (this.rec) this.recTick();
      for (const f of this.ticks) f(dt, t);
      this.fxTick(dt, t);
      for (let i = this.puffs.length - 1; i >= 0; i--) { const q = this.puffs[i]; q.t += dt * 2.2; q.m.position.x += q.vx * dt; q.m.position.z += q.vz * dt; q.m.position.y += dt * 0.5; q.vx *= 0.93; q.vz *= 0.93; q.m.scale.setScalar(1 + q.t); q.m.material.opacity = 0.7 * (1 - q.t); if (q.t >= 1) { this.api.scene.remove(q.m); (this._pf = this._pf || []).push(q.m); this.puffs.splice(i, 1); } }
      if (Math.abs(this.night - this.nightTo) > 0.004) { this.night += (this.nightTo - this.night) * Math.min(1, dt * 2.4); this.sky(); }
      for (const s of this.spin || []) { if (s.cloud) { s.cloud.position.x += s.v * dt; if (s.cloud.position.x > 20) s.cloud.position.x = -20; } else s.rotation.y += dt * 0.08; }
      if (this.foam) this.foam.position.z = -3.7 + Math.sin(t * 0.9) * 0.28;
      if (this.water) { const q = this.water.geometry.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, Math.sin(q.getX(i) * 0.7 + t * 1.3) * 0.09 + Math.cos(q.getY(i) * 0.9 + t) * 0.07); q.needsUpdate = true; }
      if (this.sh) { const s = this.sh; s.t += dt * 1000; const k = Math.min(1, s.t / s.ms); this.api.shift[1] = s.a + (s.b - s.a) * (1 - Math.pow(1 - k, 3)); this.api.resize(true); if (k >= 1) this.sh = null; }
      // камера: плавные переезды и лёгкое «дыхание»
      const c = this.c; if (this.cam) { const m = this.cam; m.t += dt * 1000; const k = Math.min(1, m.t / m.ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; for (const q in c) c[q] = m.from[q] + (m.to[q] - m.from[q]) * e; if (k >= 1) this.cam = null; }
      const sw = T.lessMotion() ? 0 : this.sway; this.api.camera.position.set(c.x + Math.sin(t * 0.22) * 0.35 * sw, c.y + Math.sin(t * 0.31) * 0.08 * sw, c.z); this.api.camera.lookAt(c.lx, c.ly, c.lz);
    }

    // ---------- пальцы: таскать героев по земле ----------
    /** o = { tap(actor), drop(actor, e), start(actor), ground(x,z,e), canDrag:()=>bool } */
    control(ctx, o) {
      const cv = T.world.canvas, plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hold = new Map(), v = new THREE.Vector3();
      const at = e => T.world.ray(e).ray.intersectPlane(plane, v) ? { x: Math.max(-6.4, Math.min(6.4, v.x)), z: Math.max(-2.6, Math.min(3.8, v.z)) } : null;
      this.at = at;
      const down = e => {
        if (!T.world.active) return;
        const hit = T.world.ray(e).intersectObjects(this.actors.map(a => a.hit), false)[0];
        if (!hit) { const p = at(e); if (p && o.ground) o.ground(p.x, p.z, e); return; }
        e.preventDefault(); this.grab(hit.object.userData.actor, e, o);
      };
      this.grab = (a, e) => {
        try { cv.setPointerCapture(e.pointerId); } catch (er) {}
        const p = at(e) || { x: a.x, z: a.z };
        hold.set(e.pointerId, { a, ox: a.x - p.x, oz: a.z - p.z, x0: e.clientX, y0: e.clientY, moved: false }); a.sq.v = 2.2; if (o.start) o.start(a);
      };
      const move = e => {
        const h = hold.get(e.pointerId); if (!h) return;
        if (!h.moved && Math.hypot(e.clientX - h.x0, e.clientY - h.y0) > 10) { h.moved = true; h.a.held = true; h.a.idleT = 0; T.sfx.pop(); }
        if (!h.moved || (o.canDrag && !o.canDrag())) return;
        const p = at(e); if (p) { h.a.tx = Math.max(-6.4, Math.min(6.4, p.x + h.ox)); h.a.tz = Math.max(-2.6, Math.min(3.8, p.z + h.oz)); }
        if (o.move) o.move(h.a, e);
      };
      const up = e => {
        const h = hold.get(e.pointerId); if (!h) return; hold.delete(e.pointerId);
        h.a.held = false; if (!h.moved) { if (o.tap) o.tap(h.a, e); } else { T.sfx.drop(); if (o.drop) o.drop(h.a, e); }
      };
      cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      ctx.onKill(() => { cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up); });
    }
    /** снимок сцены (обложка истории) */
    shot(w) {
      const { renderer, scene, camera } = this.api; renderer.render(scene, camera);
      const c = document.createElement('canvas'); c.width = w || 480; c.height = Math.round(c.width * 0.625); const s = renderer.domElement;
      const a = c.width / c.height, sw = Math.min(s.width, s.height * a), sh = sw / a;
      c.getContext('2d').drawImage(s, (s.width - sw) / 2, Math.max(0, (s.height - sh) * 0.35), sw, sh, 0, 0, c.width, c.height);
      return new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
    }
  }
  T.Stage = Stage;

  // ---------------- мелочи ----------------
  let hg = null;
  const heartGeo = () => { if (!hg) { const s = new THREE.Shape(); s.moveTo(0, -0.9); s.bezierCurveTo(-1.5, 0.1, -1, 1.2, -0.45, 1.05); s.bezierCurveTo(-0.15, 0.95, 0, 0.7, 0, 0.55); s.bezierCurveTo(0, 0.7, 0.15, 0.95, 0.45, 1.05); s.bezierCurveTo(1, 1.2, 1.5, 0.1, 0, -0.9); hg = new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2, curveSegments: 8 }); } return hg.clone(); };
  let dt0 = null;
  T.g3d.dotTexture = () => { if (!dt0) { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 1, 16, 16, 15); r.addColorStop(0, '#fff'); r.addColorStop(0.5, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); dt0 = new THREE.CanvasTexture(c); } return dt0; };
  function pattern(kind, col) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#' + new THREE.Color(col).getHexString(); g.fillRect(0, 0, 128, 128);
    g.strokeStyle = g.fillStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5;
    if (kind === 'tiles') g.strokeRect(0, 0, 128, 128); else { [[32, 32], [96, 96]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); }); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(kind === 'tiles' ? 26 : 17, kind === 'tiles' ? 9 : 6); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  // ---------------- Чувства: лица, нарисованные для игры ----------------
  // Крупные брови, глаза и рот — без мелких деталей: так выражение легче прочитать.
  const FEEL = {
    happy: { c: ['#fff2a0', '#ffc93c'], b: 'M24 30 Q32 22 40 28 M60 28 Q68 22 76 30', m: '<path d="M28 58 Q50 86 72 58 Z" fill="#7a2b2b" stroke="#5a3b1a" stroke-width="3.5" stroke-linejoin="round"/><path d="M38 71 Q50 80 62 71 Q50 66 38 71Z" fill="#ff7f8f"/>', cheek: 1 },
    sad: { c: ['#cfe6ff', '#7db8f0'], b: 'M22 34 Q30 26 40 24 M60 24 Q70 26 78 34', m: '<path d="M32 74 Q50 56 68 74" fill="none" stroke="#2b4a6a" stroke-width="5" stroke-linecap="round"/>', tear: 1, py: 3 },
    angry: { c: ['#ffb8a0', '#ff6b4a'], b: 'M20 22 L42 34 M80 22 L58 34', m: '<path d="M32 72 Q50 58 68 72" fill="none" stroke="#6a1f12" stroke-width="5.5" stroke-linecap="round"/>', bw: 7 },
    scared: { c: ['#ead9ff', '#b79bf0'], b: 'M22 22 Q32 14 42 20 M58 20 Q68 14 78 22', m: '<path d="M30 70 Q35 62 40 70 Q45 78 50 70 Q55 62 60 70 Q65 78 70 70" fill="none" stroke="#4a3377" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>', big: 1.18, small: 0.55 },
    surprised: { c: ['#ffe0c0', '#ffa95c'], b: 'M22 20 Q32 11 42 18 M58 18 Q68 11 78 20', m: '<ellipse cx="50" cy="71" rx="9" ry="12" fill="#7a3b1a"/>', big: 1.15, small: 0.8 },
    sleepy: { c: ['#dfe4ff', '#a3aef5'], b: 'M24 32 Q32 28 40 32 M60 32 Q68 28 76 32', m: '<ellipse cx="52" cy="70" rx="6" ry="7" fill="#4a4f8a"/>', shut: 1 },
    calm: { c: ['#d9f7d4', '#86d68c'], b: 'M24 30 Q32 25 40 29 M60 29 Q68 25 76 30', m: '<path d="M34 64 Q50 76 66 64" fill="none" stroke="#235c33" stroke-width="5" stroke-linecap="round"/>', cheek: 1 }
  };
  T.FEELS = [
    { id: 'happy', name: 'Радость', adj: 'радуется', m: 'рад', f: 'рада' }, { id: 'sad', name: 'Грусть', adj: 'грустит' }, { id: 'angry', name: 'Злость', adj: 'злится' },
    { id: 'scared', name: 'Страх', adj: 'боится' }, { id: 'surprised', name: 'Удивление', adj: 'удивляется' }, { id: 'sleepy', name: 'Сон', adj: 'хочет спать' }, { id: 'calm', name: 'Спокойствие', adj: 'отдыхает' }
  ];
  let fid = 0;
  T.feelSvg = function (k) {
    const f = FEEL[k] || FEEL.happy, id = 'fe' + (fid++), rx = 9.5 * (f.big || 1), ry = 11.5 * (f.big || 1), pr = 6.4 * (f.small || 1), py = f.py || 0;
    const eye = x => f.shut ? `<path d="M${x - 9} 45 Q${x} 53 ${x + 9} 45" fill="none" stroke="#2b3340" stroke-width="4.5" stroke-linecap="round"/>` : `<ellipse cx="${x}" cy="45" rx="${rx}" ry="${ry}" fill="#fff" stroke="#2b3340" stroke-width="1.6"/><circle cx="${x}" cy="${45 + py}" r="${pr}" fill="#2b3340"/><circle cx="${x + 2.2}" cy="${42.6 + py}" r="${pr * 0.36}" fill="#fff"/>`;
    return `<svg viewBox="0 0 100 100"><defs><radialGradient id="${id}" cx=".4" cy=".32" r=".75"><stop offset="0" stop-color="${f.c[0]}"/><stop offset="1" stop-color="${f.c[1]}"/></radialGradient></defs><circle cx="50" cy="51" r="46" fill="rgba(0,0,0,.08)"/><circle cx="50" cy="49" r="46" fill="url(#${id})"/><ellipse cx="36" cy="17" rx="14" ry="6" fill="#fff" opacity=".45" transform="rotate(-24 36 17)"/>`
      + (f.cheek ? '<ellipse cx="20" cy="60" rx="7" ry="5" fill="#ff8f7a" opacity=".55"/><ellipse cx="80" cy="60" rx="7" ry="5" fill="#ff8f7a" opacity=".55"/>' : '') + eye(33) + eye(67) + `<path d="${f.b}" fill="none" stroke="#2b3340" stroke-width="${f.bw || 5}" stroke-linecap="round"/>${f.m}` + (f.tear ? '<path d="M25 60 Q18 70 25 75 Q32 70 25 60Z" fill="#fff" stroke="#4a90d9" stroke-width="2"/>' : '') + '</svg>';
  };
})(window.T);
