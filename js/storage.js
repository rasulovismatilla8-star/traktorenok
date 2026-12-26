/* Тракторёнок — хранилище (IndexedDB, только на устройстве) и материалы */
(function (T) {
  'use strict';

  // ---------- Справочники ----------
  T.REQUESTS = [
    // от простого к сложному
    { id: 'come',  text: 'Иди ко мне',            say: n => `${n}, иди ко мне!`,           thing: 'child',   target: 'person' },
    { id: 'give',  text: 'Дай мячик',             say: n => `${n}, дай мячик!`,            thing: 'ball',    target: 'person' },
    { id: 'take',  text: 'Положи кубик в прицеп', say: n => `${n}, положи кубик в прицеп!`, thing: 'cube',    target: 'trailer' },
    { id: 'sit',   text: 'Сядь',                  say: n => `${n}, сядь в трактор!`,       thing: 'child',   target: 'seat' },
    { id: 'stop',  text: 'Стоп',                  say: n => `${n}, стоп!`,                 thing: 'stop',    target: null },
    { id: 'home',  text: 'Поехали домой',         say: n => `${n}, поехали домой!`,        thing: 'tractor', target: 'house' },
    { id: 'wash',  text: 'Помой руки',            say: n => `${n}, помой руки!`,           thing: 'child',   target: 'sink' },
    { id: 'tidy',  text: 'Убери игрушку',         say: n => `${n}, убери игрушку!`,        thing: 'toy',     target: 'box' },
    { id: 'shoes', text: 'Надень обувь',          say: n => `${n}, надень обувь!`,         thing: 'shoes',   target: 'child' }
  ];

  T.ROLES = ['мама', 'папа', 'бабушка', 'дедушка', 'брат', 'сестра', 'тётя', 'дядя', 'няня', 'другое'];

  T.DAY_ITEMS = [
    { id: 'wake',      label: 'Подъём',          e: '☀️', m: 'sunny', img: 'bedroom' },
    { id: 'wash',      label: 'Помыть руки',     e: '🧼', m: 'sink', img: 'bathroom' },
    { id: 'breakfast', label: 'Завтрак',         e: '🥣', m: 'pancakes', img: 'kitchen' },
    { id: 'lesson',    label: 'Занятие',         e: '🧩', m: 'book3', img: 'lesson' },
    { id: 'walk',      label: 'Прогулка',        e: '🌳', m: 'treeOak', img: 'walk' },
    { id: 'lunch',     label: 'Обед',            e: '🍲', m: 'soup', img: 'kitchen' },
    { id: 'toys',      label: 'Убрать игрушки',  e: '🧸', m: 'ball', img: 'toys' },
    { id: 'tractor',   label: 'Трактор',         e: '🚜', img: null },
    { id: 'bath',      label: 'Купание',         e: '🛁', m: 'bathtub', img: 'bathroom' },
    { id: 'dinner',    label: 'Ужин',            e: '🍽️', m: 'pizza', img: 'kitchen' },
    { id: 'sleep',     label: 'Сон',             e: '🌙', m: 'bed', img: 'bedroom' }
  ];

  T.EMOTIONS = [
    { id: 'happy', label: 'радуется', adj: 'рад' },
    { id: 'sad', label: 'грустит', adj: 'грустный' },
    { id: 'surprised', label: 'удивляется', adj: 'удивлён' },
    { id: 'angry', label: 'сердится', adj: 'сердитый' }
  ];

  T.DEFAULT_SETTINGS = {
    childName: '',
    profileDone: false,        // первый запуск пройден
    gender: '',                // boy | girl
    host: 'girl',              // ведущий: girl (Соня) | boy (Миша)
    carColor: 'red',
    car3d: 'tractor',          // моя 3D-машинка (гараж)
    unlocked3d: ['tractor'],   // открытые наградами 3D-машинки           // цвет 3D-трактора
    speech: 'none',            // none | words | phrases
    choicesMax: 4,
    sessionMin: 7,
    rewardMin: 2,
    tokenGoal: 5,
    lessMotion: false,
    vol: { music: 0.2, sfx: 0.6, voice: 1 },
    sections: {},              // выключенные игры: { id: false }
    storyMic: true,            // запись голоса в «Моих историях»
    voiceName: '',
    voiceRate: 0,
    cartoonsInMenu: true,
    whoisLevel: 'auto',
    nameCallTrials: 3,
    callerId: 'mama',
    tractorColor: '#d9402b',
    trailer: 'cart',
    vehicle: 'tractor',
    unlocked: ['tractor'],
    parts: [],
    reqEnabled: { come: true, give: true, take: true, sit: true, stop: true, home: true, wash: true, tidy: true, shoes: true },
    day: ['wake', 'wash', 'breakfast', 'lesson', 'walk', 'sleep'],
    customDay: [],
    firstThen: { first: 'wash', then: 'tractor' }
  };

  const BUILTIN = [
    { id: 'mama', name: 'Мама', role: 'мама', enabled: true },
    { id: 'papa', name: 'Папа', role: 'папа', enabled: true },
    { id: 'babushka', name: 'Бабушка', role: 'бабушка', enabled: true },
    { id: 'dedushka', name: 'Дедушка', role: 'дедушка', enabled: true },
    { id: 'brat', name: 'Брат', role: 'брат', enabled: false },
    { id: 'sestra', name: 'Сестра', role: 'сестра', enabled: false }
  ];

  function blankPerson(p) {
    return Object.assign({ id: 'p' + T.uid(), name: 'Новый человек', role: 'другое', enabled: true, builtIn: false, photos: [null, null, null, null, null], voices: { name: null, hello: null, thanks: null }, requests: {}, emotions: {} }, p);
  }

  // ---------- IndexedDB (с запасным вариантом в памяти) ----------
  let db = null;
  const mem = { kv: new Map(), people: new Map(), videos: new Map() };

  function openDB() {
    return new Promise(resolve => {
      if (!('indexedDB' in window)) return resolve(null);
      let req;
      try { req = indexedDB.open('traktorenok', 1); } catch (e) { return resolve(null); }
      req.onupgradeneeded = () => {
        const d = req.result;
        if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv');
        if (!d.objectStoreNames.contains('people')) d.createObjectStore('people', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('videos')) d.createObjectStore('videos', { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    });
  }

  function run(store, mode, fn) {
    if (!db) return Promise.resolve(fn(null));
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, mode);
      const st = tx.objectStore(store);
      let out;
      const r = fn(st);
      if (r && 'onsuccess' in r) r.onsuccess = () => { out = r.result; };
      tx.oncomplete = () => resolve(out);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  }

  const S = T.store = {
    async kvGet(key) { if (!db) return mem.kv.get(key); return run('kv', 'readonly', st => st.get(key)); },
    async kvSet(key, val) { if (!db) { mem.kv.set(key, val); return; } return run('kv', 'readwrite', st => st.put(val, key)); },
    async all(store) { if (!db) return Array.from(mem[store].values()); return run(store, 'readonly', st => st.getAll()); },
    async put(store, obj) { if (!db) { mem[store].set(obj.id, obj); return; } return run(store, 'readwrite', st => st.put(obj)); },
    async del(store, id) { if (!db) { mem[store].delete(id); return; } return run(store, 'readwrite', st => st.delete(id)); },
    persistent: () => !!db
  };

  // ---------- Загрузка ----------
  T.loadAll = async function () {
    db = await openDB();
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}

    const s = (await S.kvGet('settings')) || {};
    T.settings = deepMerge(JSON.parse(JSON.stringify(T.DEFAULT_SETTINGS)), s);

    let people = (await S.all('people')) || [];
    if (!people.length) {
      people = BUILTIN.map((p, i) => blankPerson(Object.assign({}, p, { builtIn: true, order: i })));
      for (const p of people) await S.put('people', p);
    }
    people.forEach(p => { p.photos = p.photos || [null, null, null, null, null]; p.voices = p.voices || {}; p.requests = p.requests || {}; p.emotions = p.emotions || {}; });
    T.people = people.sort((a, b) => (a.order || 0) - (b.order || 0));

    T.progress = (await S.kvGet('progress')) || { skills: {}, sessions: [] };
    T.childPhoto = (await S.kvGet('childPhoto')) || null;
    T.tokens.count = 0;
  };

  function deepMerge(base, add) {
    for (const k in add) {
      if (add[k] && typeof add[k] === 'object' && !Array.isArray(add[k]) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) deepMerge(base[k], add[k]);
      else base[k] = add[k];
    }
    return base;
  }

  T.saveSettings = () => S.kvSet('settings', JSON.parse(JSON.stringify(T.settings)));
  T.saveProgress = () => S.kvSet('progress', T.progress);
  T.savePerson = p => S.put('people', p);
  T.newPerson = () => blankPerson({ order: T.people.length });
  T.deletePerson = async p => { await S.del('people', p.id); T.people = T.people.filter(x => x !== p); };

  T.childName = () => (T.settings.childName || '').trim();
  T.activePeople = () => T.people.filter(p => p.enabled);

  // =====================================================================
  //  Материалы: загруженные в родительском режиме (Blob) ИЛИ файлы в assets/
  // =====================================================================
  const urlCache = new WeakMap();
  T.blobUrl = b => { if (!b) return null; if (typeof b === 'string') return b; let u = urlCache.get(b); if (!u) { u = URL.createObjectURL(b); urlCache.set(b, u); } return u; };

  const found = {};   // path -> true/false
  function probeImg(path) {
    if (path in found) return Promise.resolve(found[path]);
    return new Promise(res => {
      const i = new Image();
      const t = setTimeout(() => { found[path] = false; res(false); }, 3000);
      i.onload = () => { clearTimeout(t); found[path] = true; res(true); };
      i.onerror = () => { clearTimeout(t); found[path] = false; res(false); };
      i.src = path;
    });
  }
  function probeMedia(path, kind) {
    if (path in found) return Promise.resolve(found[path]);
    return new Promise(res => {
      const a = document.createElement(kind || 'audio');
      a.preload = 'metadata'; a.muted = true;
      const t = setTimeout(() => { found[path] = false; res(false); }, 3000);
      a.onloadedmetadata = () => { clearTimeout(t); found[path] = true; res(true); };
      a.onerror = () => { clearTimeout(t); found[path] = false; res(false); };
      a.src = path;
    });
  }
  async function probeAny(base, exts, kind) {
    for (const e of exts) {
      const p = base + '.' + e;
      const ok = kind === 'img' ? await probeImg(p) : await probeMedia(p, kind);
      if (ok) return p;
    }
    return null;
  }
  const assetPath = {};   // ключ -> найденный путь

  /** Фоновая проверка файлов в папке assets/ (не задерживает старт) */
  T.probeAssets = async function () {
    const jobs = [];
    const img = (key, base) => jobs.push(probeAny(base, ['jpg', 'jpeg', 'png', 'webp'], 'img').then(p => { if (p) assetPath[key] = p; }));
    const snd = (key, base) => jobs.push(probeAny(base, ['mp3', 'm4a', 'ogg', 'wav'], 'audio').then(p => { if (p) assetPath[key] = p; }));
    for (const p of BUILTIN) {
      for (let i = 1; i <= 5; i++) img(`${p.id}:photo:${i - 1}`, `assets/family/${p.id}_${i}`);
      snd(`${p.id}:voice:name`, `assets/family/${p.id}_voice_name`);
      snd(`${p.id}:voice:hello`, `assets/family/${p.id}_voice_hello`);
      snd(`${p.id}:voice:thanks`, `assets/family/${p.id}_voice_thanks`);
      for (const r of T.REQUESTS) snd(`${p.id}:req:${r.id}`, `assets/family/${p.id}_voice_requests/${r.id}`);
      for (const e of T.EMOTIONS) img(`${p.id}:emo:${e.id}`, `assets/family/${p.id}_${e.id}`);
    }
    img('child', 'assets/child_1'); img('child2', 'assets/family/child_1');
    for (const v of ['tractor_main', 'tractor_2', 'tractor_3', 'tractor_4', 'tractor_5', 'combine', 'excavator', 'truck', 'firetruck', 'bus'])
      jobs.push(probeAny(`assets/vehicles/${v}`, ['png', 'webp', 'jpg'], 'img').then(p => { if (p) assetPath['veh:' + v] = p; }));
    for (const h of ['house', 'kitchen', 'bathroom', 'toys', 'bedroom', 'lesson', 'walk', 'ball', 'cup', 'shoes', 'cube'])
      img('home:' + h, `assets/home/${h}`);
    for (const a of ['dog', 'cat', 'cow', 'pig', 'duck', 'sheep', 'horse', 'rooster']) {
      snd('animalSound:' + a, `assets/animals/${a}`);
      img('animal:' + a, `assets/animals/${a}`);
    }
    for (let i = 1; i <= 6; i++)
      jobs.push(probeAny(`assets/videos/video_${i}`, ['mp4', 'webm', 'mov'], 'video').then(p => { if (p) assetPath['video:' + i] = p; }));
    await Promise.all(jobs);
    T.assetsReady = true;
  };
  T.asset = key => assetPath[key] || null;

  /** URL фото человека (индекс 0..4) или null */
  T.photoUrl = (p, i) => {
    if (!p) return null;
    if (p.photos && p.photos[i]) return T.blobUrl(p.photos[i]);
    return assetPath[`${p.id}:photo:${i}`] || null;
  };
  /** Все доступные фото человека: [{i, url}] */
  T.photoList = p => { const out = []; for (let i = 0; i < 5; i++) { const u = T.photoUrl(p, i); if (u) out.push({ i, url: u }); } return out; };
  T.mainPhoto = p => { const l = T.photoList(p); return l.length ? l[0].url : null; };
  T.voiceUrl = (p, kind) => p ? (p.voices && p.voices[kind] ? T.blobUrl(p.voices[kind]) : assetPath[`${p.id}:voice:${kind}`] || null) : null;
  T.reqUrl = (p, id) => p ? (p.requests && p.requests[id] ? T.blobUrl(p.requests[id]) : assetPath[`${p.id}:req:${id}`] || null) : null;
  T.emoUrl = (p, id) => p ? (p.emotions && p.emotions[id] ? T.blobUrl(p.emotions[id]) : assetPath[`${p.id}:emo:${id}`] || null) : null;
  T.childPhotoUrl = () => T.childPhoto ? T.blobUrl(T.childPhoto) : (assetPath.child || assetPath.child2 || null);
  T.homeImg = k => k ? assetPath['home:' + k] || null : null;
  T.vehicleImg = k => assetPath['veh:' + k] || null;
  T.assetVideos = () => { const out = []; for (let i = 1; i <= 6; i++) if (assetPath['video:' + i]) out.push({ id: 'asset' + i, title: 'Видео ' + i, url: assetPath['video:' + i] }); return out; };

  /** Источник фото для родительского режима: 'загружено' / 'файл' / null */
  T.photoSource = (p, i) => (p.photos && p.photos[i]) ? 'загружено' : (assetPath[`${p.id}:photo:${i}`] ? 'из папки' : null);

  /** Нет фото — улыбчивый 3D-портрет, чтобы играть можно было сразу */
  const FACE = { 'мама': ['mom', '#ffd9e6', '#ffb3cd'], 'папа': ['dad', '#d3e8ff', '#a3ccff'], 'бабушка': ['grandma', '#e8dcff', '#cbb5fb'], 'дедушка': ['grandpa', '#d8f3d2', '#aee0a4'], 'брат': ['boy', '#d2f3f0', '#9fdfd9'], 'сестра': ['girl', '#fff0c2', '#ffdc85'] };
  T.faceEl = function (p, cls) {
    const f = FACE[(p && p.role) || ''] || ['teacher', '#ffe6cf', '#ffc99a'];
    return T.el('div', { class: 'face3 ' + (cls || ''), style: { background: `linear-gradient(170deg, ${f[1]}, ${f[2]})` } }, T.g3d.img(f[0], { px: 512, yaw: -0.22 }));
  };
  /** Фото как HTML-элемент */
  T.photoEl = function (p, idx, cls) {
    const url = p ? T.photoUrl(p, idx == null ? 0 : idx) || (idx ? T.mainPhoto(p) : null) : null;
    if (url) return T.el('div', { class: 'photo ' + (cls || '') }, T.el('img', { src: url, alt: p.name, draggable: 'false' }));
    if (p && T.g3d.ok) return T.el('div', { class: 'photo ' + (cls || '') }, T.faceEl(p));
    return T.el('div', { class: 'photo placeholder ' + (cls || '') }, p ? p.name : '…');
  };

  // ---------- Жетоны ----------
  T.tokens = { count: 0 };
})(window.T);
