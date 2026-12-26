/* Раздел 5. «Мой день» — визуальное расписание и «Сначала → Потом» */
(function (T) {
  'use strict';
  const el = T.el;

  T.dayItem = id => T.DAY_ITEMS.find(d => d.id === id) || (T.settings.customDay || []).find(d => d.id === id) || { id, label: id, e: '⭐' };
  T.allDayItems = () => T.DAY_ITEMS.concat(T.settings.customDay || []);
  function picHtml(it) {
    if (it.id === 'tractor') return T.art.myTractor();
    const img = T.homeImg(it.img);
    return img ? `<img src="${img}" alt="">` : it.m && T.g3d.ok ? T.pic3(it.m) : `<span>${it.e}</span>`;
  }

  T.sections.schedule = {
    scene: 'meadow', host: false,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen' });
      root.appendChild(sc);
      const tabs = el('div', { class: 'tabs' });
      const bDay = el('button', {}, 'Мой день'), bFT = el('button', {}, 'Сначала → Потом');
      tabs.append(bDay, bFT);
      const body = el('div');
      sc.append(tabs, body);
      const show = m => { bDay.classList.toggle('sel', m === 'day'); bFT.classList.toggle('sel', m === 'ft'); body.innerHTML = ''; (m === 'day' ? dayView : ftView)(body, ctx); };
      bDay.onclick = () => { T.sfx.click(); show('day'); };
      bFT.onclick = () => { T.sfx.click(); show('ft'); };
      show(params.mode || 'day');
    }
  };

  // ---------- Расписание дня ----------
  async function dayView(body, ctx) {
    const items = (T.settings.day || []).map(T.dayItem).slice(0, 7);
    const key = 'day:' + T.today();
    const st = (await T.store.kvGet(key)) || { done: [] };
    const road = el('div', { class: 'day-road' });
    const tractor = el('div', { class: 'day-tractor vehicle', html: T.art.myTractor() });
    body.append(el('div', { class: 'menu-road' }), road, tractor);

    const cards = items.map(it => {
      const c = el('button', { class: 'day-card' }, el('div', { class: 'pic', html: picHtml(it) }), el('div', { class: 'lbl' }, it.label));
      road.appendChild(c);
      return c;
    });
    function curIdx() { return items.findIndex(it => !st.done.includes(it.id)); }
    function draw(animate) {
      const ci = curIdx();
      cards.forEach((c, i) => {
        c.classList.toggle('done', st.done.includes(items[i].id));
        c.classList.toggle('cur', i === ci);
        const old = c.querySelector('.check'); if (old) old.remove();
        if (st.done.includes(items[i].id)) c.appendChild(el('div', { class: 'check', html: T.art.check() }));
      });
      const target = cards[ci >= 0 ? ci : cards.length - 1];
      if (target) {
        const tr = target.getBoundingClientRect();
        tractor.classList.toggle('driving', !!animate);
        tractor.style.left = (tr.left + tr.width / 2 - tractor.offsetWidth / 2) + 'px';
        if (animate) setTimeout(() => tractor.classList.remove('driving'), 2000);
      }
    }
    requestAnimationFrame(() => draw(false));
    const ci = curIdx();
    if (ci >= 0) T.say('Сейчас — ' + items[ci].label.toLowerCase() + '.');

    cards.forEach((c, i) => c.addEventListener('click', async () => {
      const it = items[i];
      if (i === curIdx()) {
        st.done.push(it.id); await T.store.kvSet(key, st);
        T.sfx.yay(); T.sparkle(c, 10); T.sfx.engine(1.8);
        draw(true);
        T.aba.record('day_steps', { errors: 0, level: 0 });
        const n = curIdx();
        await T.say(it.label + ' — готово!' + (n >= 0 ? ' Теперь — ' + items[n].label.toLowerCase() + '.' : ' Всё сделали! Ура!'));
      } else {
        T.sfx.click(); T.say(it.label);
      }
    }));
    const reset = el('button', { class: 'ft-edit' }, 'Взрослым: начать день заново');
    reset.onclick = async () => { st.done = []; await T.store.kvSet(key, st); draw(false); };
    body.appendChild(reset);
  }

  // ---------- Сначала → Потом ----------
  function ftView(body) {
    const ft = T.settings.firstThen;
    let firstDone = false;
    const board = el('div', { class: 'ft-board' });
    body.appendChild(board);
    const draw = () => {
      board.innerHTML = '';
      const a = T.dayItem(ft.first), b = T.dayItem(ft.then);
      const s1 = el('button', { class: 'ft-slot' + (firstDone ? ' done' : ' active') }, el('div', { class: 'hdr' }, 'Сначала'), el('div', { class: 'pic', html: picHtml(a) }), el('div', { class: 'lbl' }, a.label));
      const s2 = el('button', { class: 'ft-slot' + (firstDone ? ' active' : '') }, el('div', { class: 'hdr' }, 'Потом'), el('div', { class: 'pic', html: picHtml(b) }), el('div', { class: 'lbl' }, b.label));
      if (firstDone) s1.appendChild(el('div', { class: 'check', html: T.art.check() }));
      board.append(s1, el('div', { class: 'ft-big-arrow' }, '→'), s2);
      s1.onclick = async () => {
        if (firstDone) return T.say(a.label);
        firstDone = true; T.sfx.yay(); draw(); T.sparkle(s1, 10);
        await T.say(a.label + ' — готово! Теперь — ' + b.label.toLowerCase() + '!');
      };
      s2.onclick = () => {
        if (!firstDone) { T.sfx.click(); return T.say('Сначала — ' + a.label.toLowerCase() + '. Потом — ' + b.label.toLowerCase() + '.'); }
        T.sfx.pop();
        if (b.id === 'tractor' && T.settings.sections.field !== false) T.app.go('field', { reward: true, back: 'schedule' });
        else T.say(b.label + '!');
      };
    };
    draw();
    T.say('Сначала — ' + T.dayItem(ft.first).label.toLowerCase() + '. Потом — ' + T.dayItem(ft.then).label.toLowerCase() + '.');

    const edit = el('button', { class: 'ft-edit' }, 'Взрослым: выбрать карточки');
    edit.onclick = () => chooser(body, 'Что сначала?', id => { ft.first = id; chooser(body, 'Что потом?', id2 => { ft.then = id2; T.saveSettings(); firstDone = false; draw(); }); });
    body.appendChild(edit);
  }

  function chooser(body, title, onPick) {
    const ov = el('div', { class: 'chooser' }, el('div', { class: 'title' }, title));
    const grid = el('div', { class: 'grid' });
    T.allDayItems().forEach(it => {
      const b = el('button', {}, el('div', { class: 'e' }, it.id === 'tractor' ? '🚜' : it.e), it.label);
      b.onclick = () => { ov.remove(); onPick(it.id); };
      grid.appendChild(b);
    });
    ov.appendChild(grid);
    body.appendChild(ov);
  }
})(window.T);
