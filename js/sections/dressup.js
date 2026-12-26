/* «Наряди принцессу»: 3D-принцесса просит надеть вещь или платье нужного цвета.
   Навыки: dress_item (назвать/найти вещь), dress_color (цвет платья). */
(function (T) {
  'use strict';
  const el = T.el;

  const ITEMS = [
    { id: 'crown', name: 'корону', nom: 'Корона', praise: 'Какая красивая корона!' },
    { id: 'necklace', name: 'бусы', nom: 'Бусы', praise: 'Красивые бусы!' },
    { id: 'wand', name: 'волшебную палочку', nom: 'Палочка', praise: 'Волшебная палочка! Пиу-пиу!' },
    { id: 'bow', name: 'бантик', nom: 'Бантик', praise: 'Какой бантик!' },
    { id: 'cape', name: 'плащ', nom: 'Плащ', praise: 'Королевский плащ!' }
  ];

  // SVG-иконки вещей
  const ICON = {
    crown: () => `<svg viewBox="0 0 120 100"><defs><linearGradient id="dgc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset=".5" stop-color="#ffc93c"/><stop offset="1" stop-color="#e09a12"/></linearGradient></defs><path d="M14 78 L8 26 L36 50 L60 14 L84 50 L112 26 L106 78Z" fill="url(#dgc)" stroke="#c98200" stroke-width="4" stroke-linejoin="round"/><rect x="12" y="76" width="96" height="14" rx="5" fill="url(#dgc)" stroke="#c98200" stroke-width="4"/><circle cx="60" cy="60" r="8" fill="#ff4d8d"/><circle cx="34" cy="64" r="6" fill="#4dc3ff"/><circle cx="86" cy="64" r="6" fill="#7bff8a"/><circle cx="8" cy="24" r="6" fill="#ffc93c"/><circle cx="60" cy="12" r="6" fill="#ffc93c"/><circle cx="112" cy="24" r="6" fill="#ffc93c"/></svg>`,
    necklace: () => `<svg viewBox="0 0 120 100"><path d="M20 14 Q60 110 100 14" fill="none" stroke="#e3d9f5" stroke-width="3"/>${Array.from({ length: 11 }, (_, i) => { const t = i / 10, x = 20 + t * 80, y = 14 + Math.sin(t * Math.PI) * 62; return `<circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="#d6c9ef" stroke-width="2"/><circle cx="${x - 2}" cy="${y - 3}" r="2.5" fill="#fff"/>`; }).join('')}<circle cx="60" cy="84" r="11" fill="#ff7ec1" stroke="#d94b9a" stroke-width="3"/></svg>`,
    wand: () => `<svg viewBox="0 0 120 100"><rect x="24" y="44" width="10" height="62" rx="5" transform="rotate(-35 29 75)" fill="#fff" stroke="#d6c9ef" stroke-width="3"/><path d="M80 6 L88 28 L112 28 L93 42 L100 66 L80 52 L60 66 L67 42 L48 28 L72 28Z" fill="#ffd23f" stroke="#e09a12" stroke-width="4" stroke-linejoin="round"/><circle cx="104" cy="70" r="4" fill="#ffe680"/><circle cx="54" cy="12" r="3" fill="#ffe680"/></svg>`,
    bow: () => `<svg viewBox="0 0 120 100"><path d="M60 50 L16 20 Q6 50 16 80Z" fill="#ff4d8d" stroke="#c92f6c" stroke-width="4" stroke-linejoin="round"/><path d="M60 50 L104 20 Q114 50 104 80Z" fill="#ff4d8d" stroke="#c92f6c" stroke-width="4" stroke-linejoin="round"/><circle cx="60" cy="50" r="14" fill="#ff7ab0" stroke="#c92f6c" stroke-width="4"/></svg>`,
    cape: () => `<svg viewBox="0 0 120 100"><path d="M40 8 L80 8 L104 92 Q60 100 16 92Z" fill="#a77bff" stroke="#7a52d6" stroke-width="4" stroke-linejoin="round"/><path d="M40 8 L80 8 L76 20 L44 20Z" fill="#ffd23f"/></svg>`,
    dress: c => `<svg viewBox="0 0 120 100"><path d="M46 6 L74 6 L78 34 L104 94 L16 94 L42 34Z" fill="${c}" stroke="rgba(0,0,0,.18)" stroke-width="4" stroke-linejoin="round"/><rect x="40" y="30" width="40" height="8" rx="4" fill="#fff"/><path d="M16 94 L104 94" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="18" r="4" fill="#fff"/></svg>`
  };

  T.sections.dressup = {
    tokens: true, scene: 'castle', host: true,
    async enter(root, ctx, params) {
      const sc = el('div', { class: 'screen dressup' });
      root.appendChild(sc);
      // замок на фоне + подиум
      const podium = el('div', { class: 'podium' });
      const stage = el('div', { class: 'princess-stage' });
      sc.append(podium, stage);
      const models = ['princess', 'doll', 'girl'];
      let mi = 0;
      let live = null, worn = {};
      const dressReset = async (model) => {
        if (live) live.detach();
        worn = {};
        live = T.live.attach(stage, model, { yaw: 0.2, tilt: 0.1, fit: 0.96, ay: 0.97 });
        await live.ready;
      };
      const wear = (kind, arg) => { if (live && live.h) { T.g3d.wear(live.h, kind, arg); worn[kind] = arg || true; } };
      await dressReset(models[0]);
      const side = el('div', { class: 'wardrobe' });
      sc.appendChild(side);
      const q = { bar: null };

      while (true) {
        // по кругу: платье → корона → остальное; потом новая кукла
        const todo = ['dress', 'crown', ...T.shuffle(['necklace', 'wand', 'bow', 'cape']).slice(0, 2)];
        for (const kind of todo) {
          await T.app.checkpoint(ctx, params);
          const skill = kind === 'dress' ? 'dress_color' : 'dress_item';
          const s = T.aba.skill(skill);
          const k = Math.max(2, Math.min(s.nChoices, T.settings.choicesMax || 4, 3));
          side.innerHTML = ''; if (q.bar) q.bar.remove();
          let target, opts, text, say;
          if (kind === 'dress') {
            const colors = T.DRESS_COLORS.slice(0, s.mastered ? 6 : 4);
            target = T.pick(colors);
            opts = T.shuffle([target, ...T.shuffle(colors.filter(c => c !== target)).slice(0, k - 1)]);
            text = say = `Надень ${target.name} платье!`;
          } else {
            target = ITEMS.find(i => i.id === kind);
            const others = ITEMS.filter(i => i.id !== kind && !worn[i.id]);
            opts = T.shuffle([target, ...T.shuffle(others).slice(0, k - 1)]);
            text = `Надень ${target.name}!`;
            say = text;
          }
          q.bar = T.ui.question(sc, text, () => T.say(say));
          const cards = opts.map((o, i) => {
            const c = el('button', { class: 'ward-card pop-in', style: { animationDelay: i * 0.08 + 's' }, html: kind === 'dress' ? ICON.dress(o.css) : ICON[o.id]() });
            c._o = o; side.appendChild(c); return c;
          });
          const correct = cards[opts.indexOf(target)];
          await ctx.sleep(400);
          await T.aba.trial({
            ctx, skill,
            instruct: () => T.say(say),
            prompts: () => ({ pulse: [correct], arrow: correct, hand: correct }),
            bind: respond => {
              const hs = cards.map(c => { const f = () => respond(c === correct, c); c.addEventListener('pointerdown', f); return () => c.removeEventListener('pointerdown', f); });
              return () => hs.forEach(u => u());
            },
            onCorrect: async () => {
              correct.classList.add('fly-out');
              T.sfx.sparkleS(); T.sparkle(stage, 18);
              if (kind === 'dress') wear('dress', target.id); else wear(kind, kind === 'bow' ? 'pink' : kind === 'cape' ? 'purple' : undefined);
              if (live) live.jump();
              cards.forEach(c => { if (c !== correct) c.classList.add('dim'); });
              await T.say(kind === 'dress' ? T.pick(['Какое красивое платье!', 'Ой, как красиво!']) : target.praise);
            },
            onWrong: async c => { if (c) T.replay(c, 'thinking', 1000); },
            reset: () => {
              cards.forEach(c => c.classList.remove('dim', 'fly-out'));
              if (live && live.h) { T.g3d.wear(live.h, kind, false); delete worn[kind]; }
            },
            tokenFrom: () => stage
          });
        }
        // принцесса готова
        side.innerHTML = ''; if (q.bar) q.bar.remove();
        T.sfx.bigWin(); T.confetti(40); if (live) live.jump();
        await ctx.w(T.say(T.pick(['Принцесса готова! Какая красивая!', 'Ура! Самая красивая принцесса!'])));
        await ctx.sleep(900);
        mi = (mi + 1) % models.length;
        await dressReset(models[mi]);
      }
    }
  };
})(window.T);
