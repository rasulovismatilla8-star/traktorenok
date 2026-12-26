/* Родительский режим: семья, фото, голоса, настройки, прогресс, видео. Всё хранится только на устройстве. */
(function (T) {
  'use strict';
  const el = T.el;
  let root, main, tab = 'family', returnTo = 'menu', rec = null;

  const P = T.parent = {
    open() {
      returnTo = ['splash', 'goodnight'].includes(T.app.current) ? T.app.current : 'menu';
      if (T.app.ctx) T.app.ctx.kill();
      T.stopAudio(); T.music.stop();
      T.$$('.prompt-arrow,.prompt-hand').forEach(n => n.remove());
      if (!root) build();
      root.classList.add('open');
      lock();
    },
    /** Открыть сразу нужную вкладку (из игровых «Настроек», где уже пройдена проверка) */
    openTab(t) {
      returnTo = 'settings_back';
      if (T.app.ctx) T.app.ctx.kill();
      T.stopAudio();
      if (!root) build();
      root.classList.add('open');
      tab = t || 'family';
      render();
    },
    close() {
      if (rec) try { rec.stop(); } catch (e) {}
      root.classList.remove('open');
      T.saveSettings(); T.app.applySettings(); T.tokens.render();
      T.app.go(returnTo === 'goodnight' ? 'menu' : returnTo === 'settings_back' ? 'menu' : returnTo);
    }
  };

  function build() {
    root = el('div', { id: 'parent' });
    document.body.appendChild(root);
  }

  // ---------- Замок: решить пример ----------
  function lock() {
    root.innerHTML = '';
    const a = T.randInt(4, 9), b = T.randInt(3, 9);
    const inp = el('input', { type: 'text', inputmode: 'numeric', readonly: true });
    const msg = el('div', { class: 'help' }, ' ');
    const keys = el('div', { class: 'keys' });
    [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, 'OK'].forEach(k => {
      const btn = el('button', {}, String(k));
      btn.onclick = () => {
        if (k === '⌫') inp.value = inp.value.slice(0, -1);
        else if (k === 'OK') { if (+inp.value === a + b) render(); else { msg.textContent = 'Неверно, попробуйте ещё раз.'; inp.value = ''; } }
        else if (inp.value.length < 3) inp.value += k;
      };
      keys.appendChild(btn);
    });
    const cancel = el('button', { class: 'btn', style: { marginTop: '16px' } }, 'Назад к игре');
    cancel.onclick = () => P.close();
    root.appendChild(el('div', { class: 'lock' }, el('h2', {}, 'Для взрослых'), el('div', { class: 'help' }, 'Решите пример:'), el('div', { class: 'q' }, `${a} + ${b} = ?`), inp, keys, msg, cancel));
  }

  // ---------- Каркас ----------
  const TABS = [['family', 'Семья'], ['child', 'Ребёнок'], ['settings', 'Настройки'], ['progress', 'Прогресс'], ['videos', 'Видео и мультики'], ['help', 'Материалы и помощь']];
  function render() {
    root.innerHTML = '';
    const nav = el('nav');
    TABS.forEach(([id, name]) => { const b = el('button', { class: id === tab ? 'sel' : '' }, name); b.onclick = () => { tab = id; render(); }; nav.appendChild(b); });
    const close = el('button', { class: 'close' }, 'Вернуться в игру');
    close.onclick = () => P.close();
    main = el('main');
    root.append(el('header', {}, el('h1', {}, 'Тракторёнок · для взрослых'), nav, close), main);
    ({ family: family, child: child, settings: settings, progress: progress, videos: videos, help: help })[tab]();
  }

  // ---------- Помощники ----------
  function pickFile(accept) {
    return new Promise(res => {
      const i = el('input', { type: 'file', accept, style: { display: 'none' } });
      i.onchange = () => { res(i.files && i.files[0] || null); i.remove(); };
      document.body.appendChild(i); i.click();
    });
  }
  function field(label, control, hint) {
    return el('label', { class: 'f' }, el('span', {}, label), control, hint ? el('span', { class: 'help' }, hint) : null);
  }
  function range(obj, key, min, max, step, fmt, onchange) {
    const out = el('span', { class: 'help' });
    const r = el('input', { type: 'range', min, max, step, value: obj[key] });
    const show = () => { out.textContent = fmt ? fmt(+r.value) : r.value; };
    r.oninput = () => { obj[key] = +r.value; show(); T.saveSettings(); if (onchange) onchange(); };
    show();
    return el('span', {}, r, ' ', out);
  }
  function check(obj, key, onchange) {
    const c = el('input', { type: 'checkbox' }); c.checked = obj[key] !== false && !!obj[key];
    c.onchange = () => { obj[key] = c.checked; T.saveSettings(); if (onchange) onchange(); };
    return c;
  }
  function select(obj, key, options, onchange) {
    const s = el('select');
    options.forEach(([v, t]) => { const o = el('option', { value: v }, t); if (String(obj[key]) === String(v)) o.selected = true; s.appendChild(o); });
    s.onchange = () => { const v = s.value; obj[key] = /^\d+$/.test(v) ? +v : v; T.saveSettings(); if (onchange) onchange(); };
    return s;
  }

  /** Слот фото */
  function photoSlot(label, url, source, onSet) {
    const s = el('div', { class: 'slot', title: 'Нажмите, чтобы загрузить фото' }, label);
    if (url) {
      s.appendChild(el('img', { src: url }));
      if (source) s.appendChild(el('span', { class: 'src' }, source));
      if (source !== 'из папки') {
        const x = el('button', { class: 'x', title: 'Удалить' }, '×');
        x.onclick = e => { e.stopPropagation(); if (confirm('Удалить фото?')) onSet(null); };
        s.appendChild(x);
      }
    }
    s.onclick = async () => { const f = await pickFile('image/*'); if (f) onSet(await T.downscale(f, 1024)); };
    return s;
  }

  /** Строка голосовой записи */
  function voiceRow(label, blob, assetUrl, onSet) {
    const status = blob ? 'записано' : assetUrl ? 'файл из папки' : 'нет (синтез речи)';
    const st = el('span', { class: 'st' }, status);
    const recBtn = el('button', { class: 'btn rec' }, '● Записать');
    const play = el('button', { class: 'btn', disabled: !(blob || assetUrl) }, '▶');
    const file = el('button', { class: 'btn' }, 'Файл…');
    const del = el('button', { class: 'btn warn', disabled: !blob }, '✕');
    play.onclick = () => T.playUrl(blob ? T.blobUrl(blob) : assetUrl);
    file.onclick = async () => { const f = await pickFile('audio/*'); if (f) onSet(f); };
    del.onclick = () => { if (confirm('Удалить запись?')) onSet(null); };
    recBtn.onclick = async () => {
      if (rec) { rec.stop(); return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) { alert('Запись с микрофона недоступна в этом браузере. Загрузите аудиофайл кнопкой «Файл…».'); return; }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mr = new MediaRecorder(stream); const chunks = [];
        mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
        mr.onstop = () => {
          stream.getTracks().forEach(t => t.stop()); rec = null; clearTimeout(auto);
          if (chunks.length) onSet(new Blob(chunks, { type: mr.mimeType || 'audio/webm' }));
        };
        mr.start(); rec = mr;
        recBtn.classList.add('on'); recBtn.textContent = '■ Стоп'; st.textContent = 'идёт запись…';
        const auto = setTimeout(() => { if (rec === mr) mr.stop(); }, 12000);
      } catch (e) {
        alert('Нет доступа к микрофону. Разрешите микрофон в браузере или загрузите аудиофайл кнопкой «Файл…».\n(Запись работает, когда игра открыта по https:// или с localhost.)');
      }
    };
    return el('div', { class: 'voice-row' }, el('span', { class: 'lbl' }, label), st, recBtn, play, file, del);
  }

  // ---------- Семья ----------
  function family() {
    main.appendChild(el('h2', {}, 'Родственники'));
    main.appendChild(el('p', { class: 'help' }, 'Нажмите на карточку, чтобы добавить 3–5 фото и записать голос. Включённые люди участвуют в играх. Пока фото нет, вместо родного в игре нарисованный 3D-герой, поэтому начать можно сразу, но с настоящими фото игра учит узнавать именно вашу семью.'));
    const grid = el('div', { class: 'people' });
    T.people.forEach(p => {
      const u = T.mainPhoto(p);
      const c = el('div', { class: 'pcard' + (p.enabled ? '' : ' off') },
        el('div', { class: 'ph' }, u ? el('img', { src: u }) : 'Загрузите фото: ' + p.name),
        el('b', {}, p.name), el('div', { class: 'help' }, `${T.photoList(p).length} фото · ${p.enabled ? 'в игре' : 'выключен'}`));
      c.onclick = () => person(p);
      grid.appendChild(c);
    });
    const add = el('div', { class: 'pcard' }, el('div', { class: 'ph', style: { fontSize: '50px' } }, '+'), el('b', {}, 'Добавить человека'));
    add.onclick = async () => { const p = T.newPerson(); T.people.push(p); await T.savePerson(p); person(p); };
    grid.appendChild(add);
    main.appendChild(grid);
  }

  function person(p) {
    main.innerHTML = '';
    const save = async () => { await T.savePerson(p); };
    const back = el('button', { class: 'btn' }, '← Все родственники');
    back.onclick = () => { main.innerHTML = ''; family(); };
    main.append(back, el('h2', {}, p.name));

    const name = el('input', { type: 'text', value: p.name });
    name.onchange = () => { p.name = name.value.trim() || p.name; save(); };
    const role = el('select'); T.ROLES.forEach(r => { const o = el('option', { value: r }, r); if (r === p.role) o.selected = true; role.appendChild(o); });
    role.onchange = () => { p.role = role.value; save(); };
    const en = el('input', { type: 'checkbox' }); en.checked = p.enabled;
    en.onchange = () => { p.enabled = en.checked; save(); };
    const del = el('button', { class: 'btn warn' }, 'Удалить человека');
    del.onclick = async () => { if (confirm('Удалить ' + p.name + ' и все его фото и записи?')) { await T.deletePerson(p); main.innerHTML = ''; family(); } };
    main.appendChild(el('div', { class: 'card' },
      field('Как ребёнок его называет', name, 'например: Мама, Баба Люба, Дедушка Коля'),
      field('Кто это', role), field('Участвует в играх', en), del));

    // фото
    const rerender = () => person(p);
    const slots = el('div', { class: 'slots' });
    for (let i = 0; i < 5; i++) {
      slots.appendChild(photoSlot(i === 0 ? 'Главное фото (лицо крупно)' : `Фото ${i + 1}: другая одежда, профиль, издалека`, T.photoUrl(p, i), T.photoSource(p, i), async blob => { p.photos[i] = blob; await save(); rerender(); }));
    }
    main.appendChild(el('div', { class: 'card' }, el('h3', {}, 'Фото (3–5 штук)'),
      el('p', { class: 'help' }, 'Первое фото — лицо крупно, на светлом фоне. Остальные — разные: в другой одежде, в профиль, издалека (для уровня «обобщение»).'), slots));

    // голос
    const child = T.childName() || 'Имя ребёнка';
    const vc = el('div', { class: 'card' }, el('h3', {}, 'Голос'), el('p', { class: 'help' }, 'Запись до 12 секунд. Говорите спокойно и ласково, как обычно говорите с ребёнком. Если записи нет — используется синтез речи.'));
    const setV = k => async blob => { p.voices[k] = blob; await save(); rerender(); };
    vc.appendChild(voiceRow(`Зовёт по имени: «${child}!»`, p.voices.name, T.asset(`${p.id}:voice:name`), setV('name')));
    vc.appendChild(voiceRow('«Привет!»', p.voices.hello, T.asset(`${p.id}:voice:hello`), setV('hello')));
    vc.appendChild(voiceRow(`«Спасибо, ${child}!»`, p.voices.thanks, T.asset(`${p.id}:voice:thanks`), setV('thanks')));
    main.appendChild(vc);

    const rc = el('div', { class: 'card' }, el('h3', {}, 'Просьбы'), el('p', { class: 'help' }, 'Запишите те же слова, которыми вы просите ребёнка в жизни.'));
    T.REQUESTS.forEach(r => rc.appendChild(voiceRow('«' + (T.childName() ? r.say(T.childName()) : r.text + '!') + '»', p.requests[r.id], T.asset(`${p.id}:req:${r.id}`), async blob => { p.requests[r.id] = blob; await save(); rerender(); })));
    main.appendChild(rc);

    const ec = el('div', { class: 'slots' });
    T.EMOTIONS.forEach(e => ec.appendChild(photoSlot(p.name + ' ' + e.label, T.emoUrl(p, e.id), p.emotions[e.id] ? 'загружено' : T.asset(`${p.id}:emo:${e.id}`) ? 'из папки' : null, async blob => { p.emotions[e.id] = blob; await save(); rerender(); })));
    main.appendChild(el('div', { class: 'card' }, el('h3', {}, 'Эмоции (для раздела «Эмоции семьи», необязательно)'), ec));
  }

  // ---------- Ребёнок ----------
  function child() {
    const S = T.settings;
    const name = el('input', { type: 'text', value: S.childName, placeholder: 'Имя ребёнка' });
    name.onchange = () => { S.childName = name.value.trim(); T.saveSettings(); };
    const callerOpts = T.people.map(p => [p.id, p.name]);
    main.append(el('h2', {}, 'Ребёнок'), el('div', { class: 'card' },
      field('Имя (как к нему обращаются)', name, 'Используется в фразах: «Саша, иди ко мне!»'),
      field('Речь', select(S, 'speech', [['none', 'не говорит'], ['words', 'отдельные слова'], ['phrases', 'фразы']]), 'Для говорящих детей включается уровень 5 «Кто это?» — назвать вслух.'),
      field('Кто зовёт по имени в «Гараже»', select(S, 'callerId', callerOpts)),
      el('h3', {}, 'Фото ребёнка'), el('p', { class: 'help' }, 'Ребёнок «сидит за рулём» трактора.'),
      photoSlot('Фото ребёнка', T.childPhotoUrl(), T.childPhoto ? 'загружено' : (T.childPhotoUrl() ? 'из папки' : null), async blob => { T.childPhoto = blob; await T.store.kvSet('childPhoto', blob); main.innerHTML = ''; child(); })));
  }

  // ---------- Настройки ----------
  function settings() {
    const S = T.settings;
    main.appendChild(el('h2', {}, 'Занятие'));
    main.appendChild(el('div', { class: 'card' },
      field('Длина сессии', range(S, 'sessionMin', 3, 15, 1, v => v + ' мин'), 'Потом мягкое завершение: «Трактор едет спать в гараж».'),
      field('Жетонов до большой награды', range(S, 'tokenGoal', 3, 10, 1, v => v + ' шт.')),
      field('Длительность награды (Поле / видео)', range(S, 'rewardMin', 1, 5, 1, v => v + ' мин')),
      field('Максимум вариантов выбора', select(S, 'choicesMax', [[2, '2'], [3, '3'], [4, '4']]), 'Число вариантов растёт само: 2 → 3 → 4, но не больше этого значения.'),
      field('Уровень «Кто это?»', select(S, 'whoisLevel', [['auto', 'авто (по успехам)'], ['1', '1 — фото к фото'], ['2', '2 — имя к фото'], ['3', '3 — разные фото'], ['4', '4 — голос к фото'], ['5', '5 — назвать вслух']])),
      field('Сколько раз звать по имени в «Гараже»', range(S, 'nameCallTrials', 1, 5, 1))));

    main.appendChild(el('h2', {}, 'Разделы'));
    const sec = el('div', { class: 'card' });
sec.appendChild(el('p', { class: 'help' }, 'Выключенная игра пропадает из меню и занятий. В скобках — чему учит.'));
    const WHAT = { family: 'кто это? — назвать', peekaboo: 'узнаём родных', whois: 'кто это? — выбрать фото', feelings: 'радость, грусть, злость и почему', breath: 'успокоиться дыханием', requests: 'понимать и выполнять просьбы', schedule: 'расписание, сначала — потом', garage: 'отклик на имя', cars: 'названия и звуки машин', colors: 'цвета', wash: 'причина и следствие', traffic: 'стоп, ждать, ехать', field: 'награда',
      dressup: 'цвета и одежда', teaparty: 'сюжетная игра', bedtime: 'порядок действий', animals: 'кто как говорит', feed: 'кто что ест', shadow: 'зрительное внимание', memory: 'память', shapes: 'фигуры', sort: 'цвет и группы предметов', sizes: 'размер и количество', count: 'счёт 1–5', pattern: 'закономерности', puzzle: 'часть и целое', letters: 'буквы и своё имя', imitate: 'подражание',
      studio: 'придумать и рассказать самому', social: 'доктор, стрижка, садик…', seq: 'что сначала, что потом', cartoons: 'слово — звук — действие', draw: 'рисование', paint: 'цвет, аккуратность', build: 'по образцу и свободно', music: 'слух и ритм', trace: 'рука, подготовка к письму' };
    T.WORLDS.forEach(w => { const grid = el('div', { class: 'tg-grid' }); sec.append(el('h3', { class: 'sec-w' }, w.name), grid); Object.keys(T.GAMES).filter(id => T.GAMES[id].world === w.id).forEach(k => { if (S.sections[k] === undefined) S.sections[k] = true; grid.appendChild(field(T.GAMES[k].name + (WHAT[k] ? ' (' + WHAT[k] + ')' : ''), check(S.sections, k))); }); });
    sec.appendChild(field('Запись голоса в «Моих историях»', check(S, 'storyMic'), 'Ребёнок сам рассказывает историю, игра записывает голос. Запись хранится только на этом устройстве.'));
    sec.appendChild(field('Мультики доступны из меню', check(S, 'cartoonsInMenu'), 'Если выключить — мультики только как награда после жетонов.'));
    main.appendChild(sec);

    main.appendChild(el('h2', {}, 'Просьбы в игре'));
    const rq = el('div', { class: 'card' }, el('p', { class: 'help' }, 'Идут по порядку от простого к сложному; освоенные смешиваются с новыми.'));
    T.REQUESTS.forEach(r => rq.appendChild(field(r.text, check(S.reqEnabled, r.id))));
    main.appendChild(rq);

    main.appendChild(el('h2', {}, 'Звук и движение'));
    const test = el('button', { class: 'btn' }, 'Проверить звук');
    test.onclick = () => { T.unlockAudio(); T.sfx.beep(); T.say('Привет! Я трактор.'); };
    main.appendChild(el('div', { class: 'card' },
      field('Музыка', range(S.vol, 'music', 0, 1, 0.05, v => Math.round(v * 100) + '%')),
      field('Звуки', range(S.vol, 'sfx', 0, 1, 0.05, v => Math.round(v * 100) + '%')),
      field('Голос', range(S.vol, 'voice', 0, 1, 0.05, v => Math.round(v * 100) + '%')),
      field('Меньше движения', check(S, 'lessMotion', () => T.app.applySettings()), 'Без пульсации, подпрыгиваний и искорок.'),
      test));

    main.appendChild(el('h2', {}, 'Голос игры'));
    main.appendChild(voicePicker(S));

    main.appendChild(el('h2', {}, 'Расписание «Мой день»'));
    const day = el('div', { class: 'card' }, el('p', { class: 'help' }, 'Отметьте карточки дня (до 7). Фото для карточек можно положить в assets/home/ (kitchen.jpg, bathroom.jpg, toys.jpg, bedroom.jpg…).'));
    const draw = () => {
      day.querySelectorAll('.f,.addrow').forEach(n => n.remove());
      T.allDayItems().forEach(it => {
        const c = el('input', { type: 'checkbox' }); c.checked = S.day.includes(it.id);
        c.onchange = () => {
          const order = T.allDayItems().map(x => x.id);
          if (c.checked) S.day.push(it.id); else S.day = S.day.filter(x => x !== it.id);
          S.day = order.filter(id => S.day.includes(id)).slice(0, 7);
          T.saveSettings(); draw();
        };
        day.appendChild(field(it.e + ' ' + it.label, c));
      });
      const lbl = el('input', { type: 'text', placeholder: 'Свой пункт, например «Логопед»' });
      const em = el('input', { type: 'text', placeholder: 'значок', style: { minWidth: '70px', width: '70px' }, value: '⭐' });
      const add = el('button', { class: 'btn' }, 'Добавить');
      add.onclick = () => { if (!lbl.value.trim()) return; S.customDay.push({ id: 'c' + T.uid(), label: lbl.value.trim(), e: em.value || '⭐' }); T.saveSettings(); draw(); };
      day.appendChild(el('div', { class: 'addrow f' }, lbl, em, add));
    };
    draw();
    main.appendChild(day);

    main.appendChild(el('h2', {}, 'Награды'));
    const un = S.unlocked3d || (S.unlocked3d = ['tractor']);
    const setUn = v => { S.unlocked3d = v; if (!v.includes(S.car3d)) S.car3d = 'tractor'; T.saveSettings(); main.innerHTML = ''; settings(); };
    const resetUnl = el('button', { class: 'btn warn' }, 'Начать собирать заново');
    resetUnl.onclick = () => { if (confirm('Оставить в гараже только трактор?')) setUn(['tractor']); };
    const unlockAll = el('button', { class: 'btn' }, 'Открыть все машины');
    unlockAll.onclick = () => setUn(T.UNLOCK3D.slice());
    main.appendChild(el('div', { class: 'card' }, el('p', { class: 'help' }, `Машин в гараже: ${un.length} из ${T.UNLOCK3D.length}. Новая машина приезжает, когда собраны все колёса.`), resetUnl, ' ', unlockAll));
  }

  // ---------- Прогресс ----------
  const STAGE_TXT = ['подсказка сразу', 'подсказка через 3 с', 'подсказка через 5 с', 'без подсказки'];
  function bars(hist) {
    const h = hist.slice(-12);
    if (!h.length) return el('span', { class: 'help' }, 'нет данных');
    const w = 16, H = 44;
    let s = `<svg width="${h.length * (w + 4) + 4}" height="${H + 4}" viewBox="0 0 ${h.length * (w + 4) + 4} ${H + 4}">`;
    s += `<line x1="0" x2="${h.length * (w + 4) + 4}" y1="${H - H * 0.8 + 2}" y2="${H - H * 0.8 + 2}" stroke="#9aa" stroke-dasharray="3 3"/>`;
    h.forEach((x, i) => { const bh = Math.max(2, H * x.pct / 100); s += `<rect x="${4 + i * (w + 4)}" y="${H - bh + 2}" width="${w}" height="${bh}" rx="3" fill="${x.pct >= 80 ? '#6cc35a' : '#8ecae6'}"><title>${x.date}: ${x.pct}% без подсказок (${x.n} проб)</title></rect>`; });
    return el('span', { html: s + '</svg>' });
  }
  function progress() {
    T.aba.skill('name_call');   // гарантирует текущую сессию
    const sk = T.progress.skills;
    const ids = Object.keys(sk).sort();
    main.append(el('h2', {}, 'Прогресс по навыкам'),
      el('p', { class: 'help' }, 'Столбики — % правильных ответов БЕЗ подсказки по сессиям (пунктир — 80%). Навык освоен при 80% без подсказок в 3 сессиях подряд (минимум 5 проб). Освоенные навыки повторяются: ~30% освоенного, ~70% нового. Подкрепление на освоенных — нерегулярное.'));
    const tbl = el('table');
    tbl.appendChild(el('tr', {}, ...['Навык', 'Сегодня', 'Сессии', 'Подсказка', 'Вариантов', 'Статус', ''].map(t => el('th', {}, t))));
    ids.forEach(id => {
      const s = sk[id];
      const cnt = T.isCount(id);
      const c = cnt ? (s.cur && s.cur.n ? s.cur.n + ' раз' : '—') : s.cur && s.cur.n ? `${s.cur.n} проб · ${Math.round(100 * s.cur.okNoPrompt / s.cur.n)}% без подск. · ${s.cur.prompts} с подск.` : '—';
      const status = cnt ? el('span', { class: 'badge grey' }, 'всего ' + T.aba.times(id)) : s.mastered ? el('span', { class: 'badge' }, 'освоен') : el('span', { class: 'badge grey' }, `в работе · серия ${s.msStreak}/3`);
      const act = el('button', { class: 'btn' }, s.mastered ? 'Вернуть в работу' : 'Отметить освоенным');
      act.onclick = () => { s.mastered = !s.mastered; s.msStreak = s.mastered ? 3 : 0; T.saveProgress(); main.innerHTML = ''; progress(); };
      const rst = el('button', { class: 'btn warn' }, 'Сброс');
      rst.onclick = () => { if (confirm('Сбросить навык «' + T.skillLabel(id) + '»?')) { delete sk[id]; T.saveProgress(); main.innerHTML = ''; progress(); } };
      tbl.appendChild(el('tr', {}, el('td', {}, T.skillLabel(id)), el('td', {}, c), el('td', {}, cnt ? el('span', { class: 'help' }, s.history.slice(-12).map(h => h.n).join(' · ') || '—') : bars(s.history)),
        el('td', {}, cnt ? '' : id.startsWith('traffic_wait') ? `ждём ${[2, 5, 10][s.waitIdx || 0]} с` : STAGE_TXT[s.stage] || ''), el('td', {}, cnt ? '' : String(s.nChoices)), el('td', {}, status), el('td', {}, cnt ? null : act, ' ', rst)));
    });
    main.appendChild(el('div', { class: 'card' }, ids.length ? tbl : el('p', { class: 'help' }, 'Пока нет данных — поиграйте!')));

    const sess = T.progress.sessions;
    main.appendChild(el('div', { class: 'card' }, el('b', {}, 'Сессий: ' + sess.length), sess.length ? el('span', { class: 'help' }, ' · последняя: ' + new Date(sess[sess.length - 1].start).toLocaleString('ru-RU')) : null));

    const csv = el('button', { class: 'btn primary' }, 'Экспорт для специалиста (CSV)');
    csv.onclick = () => {
      const rows = [['Дата', 'Навык', 'Проб', 'Правильно с 1-й попытки', 'Без подсказки', 'С подсказкой', '% без подсказки']];
      for (const id of ids) {
        const s = sk[id];
        const h = s.history.slice(); if (s.cur && s.cur.n) h.push(Object.assign({ pct: Math.round(100 * s.cur.okNoPrompt / s.cur.n) }, s.cur));
        h.forEach(x => rows.push([x.date, T.skillLabel(id), x.n, x.ok, x.okNoPrompt, x.prompts, x.pct]));
      }
      const text = '﻿' + rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(';')).join('\r\n');
      T.download('traktorenok-progress-' + T.today() + '.csv', text, 'text/csv;charset=utf-8');
    };
    const json = el('button', { class: 'btn' }, 'Экспорт полный (JSON)');
    json.onclick = () => T.download('traktorenok-progress-' + T.today() + '.json', JSON.stringify({ exported: new Date().toISOString(), child: T.settings.childName, settings: T.settings, progress: T.progress }, null, 2), 'application/json');
    const reset = el('button', { class: 'btn warn' }, 'Сбросить весь прогресс');
    reset.onclick = () => { if (confirm('Удалить весь прогресс? Это нельзя отменить.')) { T.progress = { skills: {}, sessions: [] }; T.saveProgress(); main.innerHTML = ''; progress(); } };
    main.appendChild(el('div', { class: 'card' }, csv, ' ', json, ' ', reset));
  }

  // ---------- Видео ----------
  async function videos() {
    main.append(el('h2', {}, 'Мультики'),
      el('p', { class: 'help' }, 'Встроенные мультики про трактор нарисованы в игре и сами подставляют фото и голоса семьи: «В гости к родным», «Трактор моет руки», «Красный — стоп!», «Друзья трактора», «Урожай», «Спокойной ночи» (показывается в конце сессии).'),
      el('h2', {}, 'Свои видео'),
      el('p', { class: 'help' }, 'Короткие ролики (30–90 секунд), где близкий человек сам показывает действие: моет руки, убирает игрушки, надевает обувь (видеомоделирование). Можно добавить и любимые ролики, которые у вас есть. Видео хранятся только на этом устройстве. Ещё можно положить файлы в assets/videos/video_1.mp4 … video_6.mp4.'));
    const title = el('input', { type: 'text', placeholder: 'Название, например «Мама моет руки»' });
    const add = el('button', { class: 'btn primary' }, 'Выбрать видео…');
    add.onclick = async () => {
      const f = await pickFile('video/*'); if (!f) return;
      await T.store.put('videos', { id: 'v' + T.uid(), title: title.value.trim() || f.name.replace(/\.[^.]+$/, ''), blob: f, added: Date.now() });
      main.innerHTML = ''; videos();
    };
    main.appendChild(el('div', { class: 'card' }, title, ' ', add));
    const list = (await T.store.all('videos')) || [];
    const card = el('div', { class: 'card' });
    if (!list.length) card.appendChild(el('p', { class: 'help' }, 'Пока нет своих видео.'));
    list.forEach(v => {
      const del = el('button', { class: 'btn warn' }, 'Удалить');
      del.onclick = async () => { if (confirm('Удалить видео?')) { await T.store.del('videos', v.id); main.innerHTML = ''; videos(); } };
      card.appendChild(el('div', { class: 'voice-row' }, el('span', { class: 'lbl' }, '🎬 ' + v.title), el('span', { class: 'st' }, (v.blob.size / 1048576).toFixed(1) + ' МБ'), del));
    });
    main.appendChild(card);
  }

  // ---------- Помощь ----------
  /** Выбор синтезированного голоса: список русских голосов устройства, лучшие — первыми */
  function voicePicker(S) {
    const card = el('div', { class: 'card' });
    const sel = el('select');
    const info = el('p', { class: 'help' });
    const fill = () => {
      const list = T.ruVoices();
      sel.innerHTML = '';
      sel.appendChild(el('option', { value: '' }, 'Автоматически (лучший на устройстве)'));
      list.forEach(v => { const o = el('option', { value: v.name }, v.name + (v.localService ? '' : ' · онлайн')); if (v.name === S.voiceName) o.selected = true; sel.appendChild(o); });
      const cur = T.pickVoice();
      info.textContent = list.length
        ? `Русских голосов на устройстве: ${list.length}. Сейчас звучит: ${cur ? cur.name : '—'}.`
        : 'На устройстве не найден русский голос. Установите его в настройках системы (см. ниже).';
    };
    fill();
    if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', fill);
    sel.onchange = () => { S.voiceName = sel.value; T.saveSettings(); T.pickVoice(); fill(); T.say('Привет! Я трактор. Поехали!'); };
    const rate = select(S, 'voiceRate', [[0, 'авто'], [0.75, 'очень медленно'], [0.85, 'медленно'], [0.95, 'обычно'], [1.05, 'быстрее']], () => { S.voiceRate = +S.voiceRate || 0; T.saveSettings(); T.say('Вот так я говорю.'); });
    const test = el('button', { class: 'btn' }, 'Послушать');
    test.onclick = () => { T.unlockAudio(); T.say('Привет! Кто говорит «гав-гав»? Молодец!'); };
    card.append(
      field('Голос', sel), info,
      field('Скорость речи', rate, '«авто» — чуть медленнее обычного, удобно для ребёнка.'),
      test,
      el('p', { class: 'help' }, 'Самые живые голоса помечены Natural / Online / Neural (Microsoft Edge — например «Svetlana», «Dmitry») или Google. '
        + 'Android: Настройки → Специальные возможности → Синтез речи → Google, скачайте русский голос высокого качества. '
        + 'iPad: Настройки → Универсальный доступ → Устный контент → Голоса → Русский → «Милена (улучшенный)». '
        + 'Windows: откройте игру в Microsoft Edge — там есть естественные голоса. '
        + 'Лучше всего — записать голоса родных в разделе «Семья».'));
    return card;
  }

  function help() {
    main.innerHTML = `
<h2>Как пользоваться</h2>
<div class="card help">
<p><b>Вход для взрослых:</b> зажмите шестерёнку в правом верхнем углу на 3 секунды и решите пример.</p>
<p><b>С чего начать:</b> «Семья» → добавьте фото (3–5 на человека) и запишите голоса → «Ребёнок» → имя и фото → «Настройки» → длина занятия. Лишние игры выключите галочками: чем меньше картинок в меню, тем спокойнее ребёнку.</p>
<p><b>Занятие (кнопка «Играть»):</b> отклик на имя → ребёнок сам выбирает награду → задания из разных игр → за ответ колесо или гайка → собрал все → награда → когда время вышло, трактор «едет спать». Новые, более сложные игры появляются в занятии сами, после первых успехов в простых.</p>
<p><b>Свободная игра:</b> миры внизу меню. Там можно заходить в любую игру и выходить когда угодно.</p>
<p><b>Ошибки:</b> красных крестиков и проигрышей нет. После ошибки звучит нейтральный звук, и задание повторяется с подсказкой.</p>
<p><b>Подсказки</b> (сами угасают): пульсация правильного ответа → стрелка → рука показывает → игра отвечает сама и повторяет задание.</p>
<p>Игра дополняет занятия со специалистом и не заменяет их. Показывайте специалисту экспорт прогресса.</p>
</div>
<h2>Мои истории: ребёнок придумывает сам</h2>
<div class="card help">
<p><b>Как это работает:</b> ребёнок выбирает место («Где?»), героев («Кто?»), вещи, чувства и чудеса и расставляет их пальцем. Потом нажимает красную кнопку «Снимаем!», двигает героев и рассказывает, а в конце жмёт «Стоп!» (до 45 секунд на страницу). Получается мультик, который можно смотреть сколько угодно.</p>
<p><b>Запись голоса:</b> для неё устройство один раз спросит разрешение на микрофон. Запись остаётся на этом устройстве. Если голос записывать не хотите, снимите галочку «Запись голоса в «Моих историях»» в «Настройках»: движение героев всё равно запишется.</p>
<p><b>Как помочь:</b> играйте рядом. Назовите то, что ребёнок уже сделал («Собака на луне!»), и подождите 5–10 секунд. Не поправляйте сюжет: здесь нет правильного ответа. Если ребёнок не говорит, расскажите историю вы, а он пусть двигает героев.</p>
<p><b>Рисунок оживает:</b> всё, что нарисовано в «Рисую», и постройки из «Построй сам» можно поселить в историю.</p>
</div>
<h2>Как это бывает: доктор, стрижка, садик…</h2>
<div class="card help">
<p>Короткие истории о том, что будет и что можно делать. Читайте их спокойно <b>за несколько дней</b> до события и ещё раз в этот день, а не в минуту, когда ребёнок уже расстроен.</p>
<p><b>Под своего ребёнка:</b> откройте историю и удерживайте внизу «Взрослым: удерживайте, чтобы изменить». Можно заменить текст на каждой странице и поставить фото вашего врача, парикмахера или садика.</p>
<p>Пишите, что происходит и что помогает («Можно держать маму за руку»), а не «нельзя» и «ты должен». Одним детям такие истории помогают заметно, другим мало; смотрите на своего.</p>
</div>
<h2>Дыхание и чувства</h2>
<div class="card help">
<p><b>«Подыши со мной»</b> учите в спокойные минуты: тогда ребёнок сможет вспомнить это, когда злится. В момент сильной истерики сначала тишина, меньше слов и безопасное место, а игра потом.</p>
<p><b>Если ребёнку слишком ярко или громко:</b> включите «Спокойный режим» в игровых настройках и убавьте музыку.</p>
</div>
<h2>Материалы в папке assets/ (необязательно)</h2>
<div class="card help">
<p>Всё можно загрузить прямо здесь, в родительском режиме. Если удобнее, положите файлы в папку игры, и они подхватятся сами. Загруженное здесь важнее файлов.</p>
<pre style="white-space:pre-wrap;font-size:14px">assets/family/mama_1.jpg … mama_5.jpg
assets/family/mama_voice_name.mp3 · mama_voice_hello.mp3 · mama_voice_thanks.mp3
assets/family/mama_voice_requests/come.mp3, give.mp3, take.mp3, sit.mp3, stop.mp3, home.mp3, wash.mp3, tidy.mp3, shoes.mp3
assets/family/mama_happy.jpg, mama_sad.jpg, mama_surprised.jpg, mama_angry.jpg
(то же для papa_, babushka_, dedushka_, brat_, sestra_)
assets/child_1.jpg — фото ребёнка
assets/vehicles/tractor_main.png — любимый трактор (появится в Гараже как вариант)
assets/vehicles/combine.png, excavator.png, truck.png, firetruck.png, bus.png
assets/home/kitchen.jpg, bathroom.jpg, toys.jpg, bedroom.jpg, lesson.jpg, walk.jpg
assets/videos/video_1.mp4 … video_6.mp4
assets/animals/dog.mp3, cat.mp3, cow.mp3, pig.mp3, sheep.mp3, duck.mp3, horse.mp3, rooster.mp3 — настоящие звуки животных
assets/animals/dog.png (или .jpg) … — фото животных вместо рисунков
assets/voice/index.json + mp3 — готовые записи фраз игры: {"Кто это?": "kto_eto.mp3", …}</pre>
</div>
<h2>Конфиденциальность</h2>
<div class="card help">
<p>Все фото, голоса, видео и прогресс хранятся <b>только на этом устройстве</b> (в памяти браузера). Ничего не отправляется в интернет, нет регистрации, рекламы, покупок, ссылок наружу и чатов.</p>
<p>Хранилище: ${T.store.persistent() ? 'постоянное (IndexedDB)' : '<b>временное</b>: браузер не дал сохранить данные, они пропадут после закрытия. Откройте игру по http://localhost или установите её как приложение.'}</p>
</div>`;
  }
})(window.T);
