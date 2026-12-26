/* Режим «Кто в домике?»: тук-тук → ребёнок открывает двери → родственник или животное.
   Совместное внимание и причинно-следственная связь, без ошибок. */
(function (T) {
  'use strict';
  const el = T.el;

  /** Колода гостей: родные вперемешку со зверятами */
  const guests = () => { const ppl = T.activePeople(); return T.shuffle([...ppl.map(p => ({ p })), ...T.shuffle(T.g3d.ok ? T.ZOO : T.ANIMALS).slice(0, Math.max(3, ppl.length)).map(a => ({ a }))]); };

  async function play(root, ctx, params) {
    const sc = el('div', { class: 'screen peek-game' }), cap = el('div', { class: 'toon-cap peek-cap' }); root.appendChild(sc);
    const st = await T.Stage.open(ctx, 'farmland', { cam: { y: 3.4, z: 12.8, ly: 2.35 } }); if (!st) return T.app.go('menu');
    st.sway = 0.4;
    const barn = await ctx.w(st.add({ k: 'barn3', x: 0, z: -0.9, abs: 5, turn: false, r: 0 }));
    const L = barn.h.root.getObjectByName('doorL'), Rr = barn.h.root.getObjectByName('doorR'), hinge = { x: 0, v: 0 }; let open = 0;
    st.ticks.push(dt => { T.fx.spring(hinge, open, 60, 9, dt); if (hinge.x < 0) { hinge.x = 0; hinge.v *= -0.3; } L.rotation.y = -hinge.x * 1.95; Rr.rotation.y = hinge.x * 1.95; });
    const knock = () => { T.sfx.knock(); [0, 260].forEach(ms => setTimeout(() => { barn.sq.v = -1.1; }, ms)); };
    let deck = [], n = 0;
    while (true) {
      await T.app.checkpoint(ctx, params);
      if (!deck.length) deck = guests();
      const it = deck.shift(), name = it.p ? it.p.name : it.a.name;
      sc.innerHTML = ''; sc.appendChild(cap); cap.classList.remove('on');
      const who = it.p ? T.personSpec(it.p) : { k: it.a.id }, photo = !!who.pic;   // есть фото — выходит табличка с настоящим лицом
      const g = await ctx.w(st.add(Object.assign(who, { x: 0, z: -1.3, abs: photo ? 1.05 : it.p ? 2.3 : 1.85, r: 0, fly: 0, id: 'guest' })));
      const ask = 'Кто в домике?', instruct = async () => { knock(); await T.sleep(600); await T.say('Тук-тук! Кто в домике?'); };
      T.ui.question(sc, ask, instruct);
      const spot = T.ui.spot(ctx, st, sc, barn);
      await T.aba.trial({
        ctx, skill: 'peek', noToken: true, repeatAfterAuto: false, instruct, prompts: () => ({ pulse: [spot], arrow: spot, hand: spot }),
        bind: respond => { const f = () => respond(true, spot); spot.addEventListener('pointerdown', f); return () => spot.removeEventListener('pointerdown', f); },
        onCorrect: async () => {
          spot.remove(); const q = T.$('.q-bar', sc); if (q) q.remove();
          open = 1; T.sfx.door(); await ctx.sleep(520);
          st.camTo(photo ? { y: 2.3, z: 7.2, ly: 1.05 } : { y: 2.7, z: 10.2, ly: 1.75 }, 900);
          await ctx.w(st.go(g, 0, 1.5, { speed: 4 }));
          T.sfx.boing(); st.act(g, 'jump'); { const q2 = st.screen(g); T.fx.burst(q2.x, q2.y, 14); } cap.textContent = name + '!'; cap.classList.add('on');
          if (it.p) {
            await T.say('Ку-ку! Это ' + it.p.name.toLowerCase() + '!');
            const h = T.voiceUrl(it.p, 'hello'); if (h) await T.playUrl(h);
          } else { await T.animalVoice(it.a); await T.say('Это ' + it.a.name.toLowerCase() + '!'); }
        }
      });
      if (++n % 2 === 0) await ctx.w(T.tokens.add(cap));
      await ctx.sleep(900);
      cap.classList.remove('on'); st.camTo({}, 900);
      await ctx.w(st.go(g, 0, -1.3, { speed: 4.6 })); open = 0; T.sfx.door(); await ctx.sleep(700); st.remove(g);
      await ctx.sleep(300);
    }
  }

  T.sections.peekaboo = {
    tokens: true, host: false, scene: 'farm', world: true,
    async enter(root, ctx, params) {
      if (T.g3d.ok) return play(root, ctx, params);
      // без 3D: рисованный домик
      const sc = el('div', { class: 'screen' });
      const house = el('div', { class: 'peek-house', html: T.art.barn() });
      const doorway = el('div', { class: 'peek-doorway' });
      const surprise = el('div', { class: 'peek-surprise' });
      doorway.append(surprise, el('div', { class: 'door l' }, el('i', { class: 'knob l' })), el('div', { class: 'door r' }, el('i', { class: 'knob r' })));
      house.appendChild(doorway);
      const nameBox = el('div', { class: 'peek-name' });
      sc.append(house, nameBox);
      root.appendChild(sc);

      const ppl = T.activePeople();
      let turn = 0, opened = 0;
      let deck = [];
      const nextItem = () => {
        if (!deck.length) deck = T.shuffle([...ppl.map(p => ({ p })), ...T.shuffle(T.g3d.ok ? T.ZOO : T.ANIMALS).slice(0, Math.max(3, ppl.length)).map(a => ({ a }))]);
        return deck.shift();
      };

      while (true) {
        await T.app.checkpoint(ctx, params);
        const it = nextItem(); turn++;
        surprise.innerHTML = ''; nameBox.innerHTML = '';
        surprise.appendChild(it.p ? T.photoEl(it.p, T.photoList(it.p).length ? T.pick(T.photoList(it.p)).i : 0) : (T.g3d.ok && T.M3D[it.a.id] ? T.g3d.img(it.a.id, { yaw: -0.35, px: 320 }, 'peek-3d') : el('div', { style: { width: '92%' }, html: T.art.animal(it.a.id) })));
        await T.aba.trial({
          ctx, skill: 'peek', noToken: true, repeatAfterAuto: false,
          instruct: async () => { T.sfx.knock(); await T.sleep(600); await T.say('Тук-тук! Кто в домике?'); },
          prompts: () => ({ pulse: [house], arrow: doorway, hand: doorway }),
          bind: respond => { const f = () => respond(true, house); house.addEventListener('pointerdown', f); return () => house.removeEventListener('pointerdown', f); },
          onCorrect: async () => {
            house.classList.add('open'); T.sfx.door();
            await T.sleep(350);
            surprise.classList.add('show'); T.sfx.boing(); T.sparkle(doorway, 14);
            const nm = it.p ? it.p.name : it.a.name;
            nameBox.appendChild(el('div', { class: 'bubble' }, nm + '!'));
            if (it.p) {
              await T.say('Ку-ку! Это ' + it.p.name.toLowerCase() + '!');
              const h = T.voiceUrl(it.p, 'hello'); if (h) await T.playUrl(h);
            } else {
              await T.animalVoice(it.a);
              await T.say('Это ' + it.a.name.toLowerCase() + '!');
            }
          }
        });
        opened++;
        if (opened % 2 === 0) await ctx.w(T.tokens.add(doorway));
        await ctx.sleep(1200);
        surprise.classList.remove('show');
        await ctx.sleep(250);
        house.classList.remove('open'); T.sfx.door();
        nameBox.innerHTML = '';
        await ctx.sleep(1100);
      }
    }
  };
})(window.T);
