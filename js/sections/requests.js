/* Раздел 3. «Мама просит» — выполнение просьб родственников (в игре и в жизни) */
(function (T) {
  'use strict';
  const el = T.el;

  const THINGS = { ball: () => T.art.ball(), cube: () => T.art.cube(), toy: () => T.art.toy(), shoes: () => T.art.shoes(), cup: () => T.art.cup(), child: () => T.art.child() };

  function reqText(r) {
    const n = T.childName();
    return n ? r.say(n) : r.text + '!';
  }
  function askerFor(r) {
    const ppl = T.activePeople();
    const rec = ppl.filter(p => T.reqUrl(p, r.id));
    if (rec.length) return T.pick(rec);
    const withPhoto = ppl.filter(p => T.mainPhoto(p));
    return T.pick(withPhoto.length ? withPhoto : ppl);
  }

  /** перетаскивание + «нажми предмет, потом цель» */
  function draggable(node, area, onDrop) {
    let drag = null;
    node.addEventListener('pointerdown', e => {
      e.preventDefault();
      try { node.setPointerCapture(e.pointerId); } catch (er) {}
      const r = node.getBoundingClientRect();
      drag = { ox: e.clientX - r.left, oy: e.clientY - r.top, x0: e.clientX, y0: e.clientY, moved: false };
      node.classList.add('dragging');
    });
    node.addEventListener('pointermove', e => {
      if (!drag) return;
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 12) drag.moved = true;
      const a = area.getBoundingClientRect();
      node.style.left = (e.clientX - drag.ox - a.left) + 'px';
      node.style.top = (e.clientY - drag.oy - a.top) + 'px';
    });
    const up = () => {
      if (!drag) return;
      const moved = drag.moved; drag = null;
      node.classList.remove('dragging');
      if (!moved) { snapHome(node); T.sfx.click(); T.$$('.req-thing.selected').forEach(n => n !== node && n.classList.remove('selected')); node.classList.toggle('selected'); return; }
      if (!onDrop(node)) snapHome(node);
    };
    node.addEventListener('pointerup', up);
    node.addEventListener('pointercancel', up);
  }
  function snapHome(node) { node.style.left = node.dataset.hx; node.style.top = node.dataset.hy; }
  function overlaps(a, b, pad) {
    const r = a.getBoundingClientRect(), t = b.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    return cx > t.left - pad && cx < t.right + pad && cy > t.top - pad && cy < t.bottom + pad;
  }
  function moveOnto(node, target, area) {
    const a = area.getBoundingClientRect(), t = target.getBoundingClientRect(), r = node.getBoundingClientRect();
    node.style.left = (t.left - a.left + t.width / 2 - r.width / 2) + 'px';
    node.style.top = (t.top - a.top + t.height / 2 - r.height / 2) + 'px';
  }

  T.sections.requests = {
    tokens: true, scene: 'home',
    async enter(root, ctx, params) {
      params = params || {};
      const sc = el('div', { class: 'screen' });
      root.appendChild(sc);
      const left = el('div', { class: 'req-person' });
      const area = el('div', { class: 'req-area' });
      const realBtn = el('button', { class: 'big-btn real-btn' }, 'Задание в реальности');
      realBtn.onclick = () => realTask(sc);
      sc.append(left, area, realBtn);

      const enabled = T.REQUESTS.filter(r => T.settings.reqEnabled[r.id] !== false);
      if (!enabled.length || !T.activePeople().length) { area.appendChild(el('div', { class: 'subtitle' }, 'Взрослым: включите просьбы и родственников в настройках.')); return; }

      while (true) {
        await T.app.checkpoint(ctx, params);
        const id = T.aba.pickLevel(enabled.map(r => 'req_' + r.id));
        const r = T.REQUESTS.find(x => 'req_' + x.id === id);
        const s = T.aba.skill(id);
        const person = askerFor(r);
        left.innerHTML = ''; area.innerHTML = '';
        const ph = T.photoEl(person, 0);
        const bubble = el('div', { class: 'bubble' }, r.text + '!');
        left.append(bubble, ph);
        const say = () => T.speak(T.reqUrl(person, r.id), reqText(r));
        bubble.onclick = () => say();

        if (r.id === 'stop') { await stopTrial(ctx, area, r, say); continue; }

        // ---- сцена ----
        let target = null, thing;
        const tractorOpts = { photo: r.id === 'sit' ? null : undefined };
        if (r.thing === 'tractor') {
          thing = el('div', { class: 'req-thing vehicle', style: { width: '260px' }, html: T.art.myTractor(tractorOpts) });
        } else {
          thing = el('div', { class: 'req-thing', style: { width: r.thing === 'child' ? 'min(190px, 15vw)' : '150px' }, html: THINGS[r.thing]() });
        }
        thing.dataset.hx = '4%'; thing.dataset.hy = r.thing === 'tractor' ? '52%' : '58%';
        snapHome(thing);

        let tractorTarget = null;
        if (r.target === 'person') target = ph;
        else if (r.target === 'trailer' || r.target === 'seat') {
          tractorTarget = el('div', { class: 'req-target vehicle', style: { left: '42%', top: '18%', width: '52%' }, html: T.art.myTractor({ photo: r.target === 'seat' ? null : undefined, trailer: r.target === 'trailer' ? 'cart' : T.settings.trailer }) });
          target = tractorTarget;
        } else {
          const html = { house: T.art.house('#e46f4f'), sink: T.art.sink(), box: T.art.box(), child: T.art.child() }[r.target];
          target = el('div', { class: 'req-target', style: { left: '62%', top: '8%', width: r.target === 'child' ? '20%' : '30%' }, html });
        }
        if (target !== ph) area.appendChild(target);
        area.appendChild(thing);

        // отвлекающий предмет на продвинутых ступенях
        let distractor = null;
        if (r.thing !== 'tractor' && r.thing !== 'child' && s.stage >= 2) {
          const other = T.pick(['ball', 'cube', 'toy', 'cup', 'shoes'].filter(k => k !== r.thing));
          distractor = el('div', { class: 'req-thing', style: { width: '150px' }, html: THINGS[other]() });
          distractor.dataset.hx = '4%'; distractor.dataset.hy = '14%';
          if (Math.random() < .5) { distractor.dataset.hy = '58%'; thing.dataset.hy = '14%'; snapHome(thing); }
          snapHome(distractor);
          area.appendChild(distractor);
        }
        await ctx.sleep(400);
        const thingHtml = thing.innerHTML, targetHtml = tractorTarget ? tractorTarget.innerHTML : null;
        const reset = () => {
          thing.innerHTML = thingHtml; thing.style.opacity = '1'; snapHome(thing);
          if (distractor) snapHome(distractor);
          if (tractorTarget) tractorTarget.innerHTML = targetHtml;
        };

        // обработчики перетаскивания вешаем один раз; проба лишь подменяет «куда отвечать»
        let dropHandler = () => false;
        draggable(thing, area, n => dropHandler(n));
        if (distractor) draggable(distractor, area, n => dropHandler(n));

        await T.aba.trial({
          ctx, skill: id,
          instruct: () => say(),
          prompts: () => ({ pulse: [thing], arrow: thing, hand: thing, handTo: target }),
          bind: respond => {
            let on = true;
            dropHandler = node => {
              if (!on) return false;
              if (overlaps(node, target, 40)) { respond(node === thing, node); return node === thing; }
              return false;
            };
            // «нажми предмет, потом цель»
            const tapTarget = () => { const sel = T.$('.req-thing.selected'); if (sel && on) { sel.classList.remove('selected'); moveOnto(sel, target, area); setTimeout(() => { if (on) { respond(sel === thing, sel); if (sel !== thing) snapHome(sel); } }, 600); } };
            target.addEventListener('pointerdown', tapTarget);
            return () => { on = false; dropHandler = () => false; target.removeEventListener('pointerdown', tapTarget); };
          },
          autoDo: async () => { moveOnto(thing, target, area); await T.sleep(700); },
          reset,
          onCorrect: async (node, auto) => {
            moveOnto(thing, target, area);
            T.sfx.pop(); await T.sleep(600);
            await effect(r, thing, target, person, tractorTarget);
            T.sparkle(target, 12);
            await T.say(auto ? 'Вот так!' : 'Молодец!');
          },
          onWrong: async node => { T.sfx.think(); if (node) snapHome(node); await T.sleep(500); },
          tokenFrom: () => target
        });
      }
    }
  };

  async function effect(r, thing, target, person, tractorTarget) {
    switch (r.target) {
      case 'person':
        thing.style.opacity = '0'; T.replay(target, 'wobble', 2000);
        await T.speak(T.voiceUrl(person, 'thanks'), 'Спасибо' + (T.childName() ? ', ' + T.childName() : '') + '!');
        break;
      case 'trailer':
        thing.style.opacity = '0';
        tractorTarget.innerHTML = T.art.myTractor({ trailer: 'cart', load: '<g transform="translate(-112 40) scale(.8)">' + T.art.cube().replace(/<\/?svg[^>]*>/g, '') + '</g>' });
        T.replay(tractorTarget, 'bounce', 900); T.sfx.engine(1);
        break;
      case 'seat':
        thing.style.opacity = '0';
        tractorTarget.innerHTML = T.art.myTractor();
        T.replay(tractorTarget, 'bounce', 900); T.sfx.beep();
        break;
      case 'sink':
        for (let i = 0; i < 6; i++) { T.sfx.bubble(); await T.sleep(160); }
        thing.innerHTML = THINGS.child();
        T.replay(thing, 'bounce', 900);
        break;
      case 'house': T.sfx.beep(); thing.style.opacity = '.0'; T.replay(target, 'wobble', 2000); break;
      case 'box': thing.style.opacity = '0'; T.replay(target, 'bounce', 900); break;
      case 'child': thing.style.opacity = '0'; T.replay(target, 'bounce', 900); break;
    }
    await T.sleep(500);
  }

  /** «Стоп!» — трактор едет, нужно нажать на него, чтобы остановить */
  async function stopTrial(ctx, area, r, say) {
    const tr = el('div', { class: 'req-target vehicle driving', style: { width: '260px', left: '0%', top: '40%', transition: 'left 7s linear' }, html: T.art.myTractor() });
    area.appendChild(tr);
    let stopped = false;
    await T.aba.trial({
      ctx, skill: 'req_stop', repeatAfterAuto: false,
      instruct: async attempt => {
        if (attempt === 0) { T.sfx.engine(2); await T.sleep(50); tr.style.left = '68%'; await T.sleep(800); }
        await say();
      },
      prompts: () => ({ pulse: [tr], arrow: tr, hand: tr }),
      bind: respond => { const f = () => respond(true, tr); tr.addEventListener('pointerdown', f); return () => tr.removeEventListener('pointerdown', f); },
      autoDo: async () => {},
      onCorrect: async () => {
        if (!stopped) { stopped = true; const cur = getComputedStyle(tr).left; tr.style.transition = 'none'; tr.style.left = cur; tr.classList.remove('driving'); }
        T.sfx.beep(); T.replay(tr, 'bounce', 900); await T.say('Стоп! Молодец!');
      },
      tokenFrom: () => tr
    });
  }

  // ---------- Задание в реальности (взрослый) ----------
  function realTask(sc) {
    const card = el('div', { class: 'real-card' });
    const ppl = T.activePeople();
    let person = ppl[0], req = T.REQUESTS[0];
    const render = () => {
      card.innerHTML = '';
      card.appendChild(el('div', { class: 'subtitle' }, 'Взрослый: дайте эту просьбу вживую, потом отметьте результат.'));
      const pl = el('div', { class: 'real-list' });
      ppl.forEach(p => { const b = el('button', { class: p === person ? 'sel' : '' }, p.name); b.onclick = () => { person = p; render(); }; pl.appendChild(b); });
      const rl = el('div', { class: 'real-list' });
      T.REQUESTS.forEach(r => { const b = el('button', { class: r === req ? 'sel' : '' }, r.text); b.onclick = () => { req = r; render(); }; rl.appendChild(b); });
      const ph = T.photoEl(person, 0);
      const row = el('div', { class: 'row' }, ph, el('div', { class: 'bubble' }, reqText(req)));
      const play = el('button', { class: 'big-btn' }, '▶ Сказать');
      play.onclick = () => T.speak(T.reqUrl(person, req.id), reqText(req));
      const did = el('button', { class: 'big-btn green' }, 'Сделал(а)!');
      const help = el('button', { class: 'big-btn' }, 'С помощью');
      const close = el('button', { class: 'big-btn' }, 'Закрыть');
      did.onclick = async () => {
        T.aba.record('real_' + req.id, { errors: 0, level: 0 });
        card.remove();
        T.sfx.yay(); T.confetti(30); await T.tokens.add(null);
        await T.say('Молодец! Получилось по-настоящему!');
      };
      help.onclick = async () => { T.aba.record('real_' + req.id, { errors: 0, level: 2 }); card.remove(); T.sfx.chime(); await T.say('Хорошо!'); };
      close.onclick = () => card.remove();
      card.append(pl, rl, row, el('div', { class: 'row' }, play, did, help, close));
    };
    render();
    sc.appendChild(card);
  }
})(window.T);
