/* Живой фон: небо, солнце, плывущие облака, холмы, деревья. Общий для всех экранов. */
(function (T) {
  'use strict';
  let bg = null, current = null;

  function hills(kind) {
    const night = kind === 'night';
    const sky = night ? ['#1f2a5c', '#3b4c8f', '#6c6fa8'] : ['#6ec3f0', '#b6e3fa', '#fff3d6'];
    const far = night ? ['#4c6a6e', '#3e5a5e'] : ['#c4ea9e', '#a6da82'];
    const mid = night ? ['#3e6a4a', '#2f573a'] : ['#97d46f', '#74bd4f'];
    const near = night ? ['#335c3c', '#264a2f'] : ['#86cc5c', '#5aad3e'];
    const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="-10" width="12" height="40" rx="4" fill="${night ? '#4a3a2a' : '#8a5a32'}"/><circle cx="0" cy="-30" r="34" fill="${night ? '#2f5b3a' : '#5cbc47'}"/><circle cx="-20" cy="-14" r="22" fill="${night ? '#2a5234' : '#4fae3e'}"/><circle cx="20" cy="-14" r="22" fill="${night ? '#2a5234' : '#4fae3e'}"/><circle cx="-10" cy="-42" r="10" fill="#fff" opacity="${night ? 0 : .16}"/></g>`;
    const flower = (x, y, c) => `<g transform="translate(${x} ${y})"><circle r="6" fill="${c}"/><circle r="2.6" fill="#fff6c2"/></g>`;
    let s = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg"><defs>
      <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".6" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>
      <linearGradient id="farG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${far[0]}"/><stop offset="1" stop-color="${far[1]}"/></linearGradient>
      <linearGradient id="midG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mid[0]}"/><stop offset="1" stop-color="${mid[1]}"/></linearGradient>
      <linearGradient id="nearG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${near[0]}"/><stop offset="1" stop-color="${near[1]}"/></linearGradient>
      <radialGradient id="glowG"><stop offset="0" stop-color="#fff6c8" stop-opacity=".9"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></radialGradient>
    </defs><rect width="1600" height="900" fill="url(#skyG)"/>`;
    if (night) {
      for (let i = 0; i < 40; i++) s += `<circle cx="${(i * 397) % 1600}" cy="${(i * 173) % 420}" r="${1.5 + (i % 3)}" fill="#fff" opacity="${.4 + (i % 5) / 10}"/>`;
      s += `<mask id="moonMask"><rect x="1100" y="0" width="400" height="400" fill="#fff"/><circle cx="1312" cy="138" r="62" fill="#000"/></mask><circle cx="1280" cy="160" r="70" fill="#fff3b0" mask="url(#moonMask)"/>`;
    } else {
      s += `<circle cx="1330" cy="150" r="230" fill="url(#glowG)"/>`;
    }
    s += `<path d="M0 560 Q180 470 380 520 Q560 560 760 480 Q980 400 1200 500 Q1400 570 1600 480 L1600 900 L0 900Z" fill="url(#farG)"/>`;
    if (kind === 'village') s += [[300, 500, '#ff7a59'], [470, 515, '#4aa8ff'], [1150, 492, '#9b6bff']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><rect x="-30" y="-36" width="60" height="44" fill="#fff6e6"/><path d="M-40 -32 L0 -66 L40 -32Z" fill="${c}"/><rect x="-8" y="-18" width="16" height="26" fill="#a7744a"/></g>`).join('');
    s += `<path d="M0 640 Q260 560 520 610 Q760 660 1000 590 Q1260 520 1600 610 L1600 900 L0 900Z" fill="url(#midG)"/>`;
    s += tree(120, 610, 1) + tree(1480, 620, .9) + tree(700, 630, .7) + tree(980, 600, .6);
    if (kind === 'farm') {
      s += `<g transform="translate(180 660) scale(.9)"><path d="M0 -150 L40 -200 L130 -230 L220 -200 L260 -150 L260 0 L0 0Z" fill="#e5484d"/><path d="M-10 -146 L36 -206 L130 -240 L224 -206 L270 -146" stroke="#9b2f33" stroke-width="14" fill="none" stroke-linejoin="round"/><rect x="80" y="-110" width="100" height="110" fill="#fff8ea"/><path d="M80 -110 L180 0 M180 -110 L80 0" stroke="#e5484d" stroke-width="8"/><circle cx="130" cy="-170" r="18" fill="#fff8ea"/></g>`;
      s += `<g transform="translate(1340 700)"><circle r="44" fill="#f7da74"/><circle r="28" fill="none" stroke="#dcb547" stroke-width="5"/></g>`;
    }
    s += `<path d="M0 720 Q400 660 800 700 Q1200 740 1600 690 L1600 900 L0 900Z" fill="url(#nearG)"/>`;
    if (kind === 'road' || kind === 'village') {
      s += `<path d="M0 760 L1600 760 L1600 860 L0 860Z" fill="${kind === 'road' ? '#8f949a' : '#d8c3a0'}"/><path d="M0 760 L1600 760" stroke="${kind === 'road' ? '#d8c3a0' : '#c2a97f'}" stroke-width="10"/><path d="M0 860 L1600 860" stroke="${kind === 'road' ? '#d8c3a0' : '#c2a97f'}" stroke-width="10"/>`;
      if (kind === 'road') s += `<path d="M0 810 L1600 810" stroke="#fff" stroke-width="8" stroke-dasharray="70 60"/>`;
    }
    if (kind === 'farm' || kind === 'meadow' || kind === 'village') {
      s += `<g stroke="#c9935a" stroke-width="8" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => `<path d="M${900 + i * 60} 740 L${900 + i * 60} 690"/>`).join('')}<path d="M890 702 L1580 702 M890 724 L1580 724"/></g>`;
    }
    if (!night) {
      const cs = ['#ff6fa1', '#ffc93c', '#fff', '#9b6bff', '#ff8a3d'];
      for (let i = 0; i < 26; i++) s += flower(40 + (i * 613) % 1560, 790 + (i * 47) % 100, cs[i % cs.length]);
    }
    return s + `</svg>`;
  }

  // Фон обычных экранов — снимок 3D-места (assets/snaps, собирает tools/snaps.mjs): выглядит как вся игра и ничего не стоит по скорости.
  // Нет снимка — рисованный холмик, как запасной вариант.
  T.BACKDROPS = { meadow: ['meadow'], farm: ['farmland'], village: ['village'], yard: ['village', 0, { y: 7.6, z: 13.5, ly: 0.9 }], road: ['street'], night: ['meadow', 1], castle: ['castle'], forest: ['forest'], sea: ['sea'], playroom: ['garden'], bedroom: ['bedroom', 1], home: ['home'], kitchen: ['kitchen'], winter: ['winter'] };
  T.scene = {
    init() {
      bg = T.el('div', { id: 'bg' });
      document.getElementById('app').prepend(bg);
      T.scene.set('meadow');
    },
    /** пока на экране 3D-мир, плоский фон не рисуем и не анимируем */
    pause(on) { if (bg) bg.style.display = on ? 'none' : ''; },
    /** ключ из T.BACKDROPS */
    set(kind) {
      kind = kind || 'meadow';
      const src = T.g3d && T.g3d.packFile ? T.g3d.packFile('bg|' + kind) : null, id = kind + (src ? '*' : '');
      if (!bg || id === current) return;
      current = id;
      const layer = T.el('div', { class: 'scene-layer' });
      if (src) {
        const im = T.el('img', { class: 'land-3d', src, alt: '', draggable: 'false', decoding: 'async' });
        layer.append(im, T.el('div', { class: 'land-soft' }));
        const on = () => layer.classList.add('on'); im.complete ? requestAnimationFrame(on) : im.onload = im.onerror = on;
      } else {
        const night = kind === 'night' || kind === 'bedroom', known = ['meadow', 'farm', 'village', 'road', 'night'].includes(kind);
        const clouds = T.el('div', { class: 'clouds' });
        if (!night) [[8, 0, 1], [22, -40, .7], [14, -70, .85]].forEach(([top, delay, sc]) => {
          clouds.appendChild(T.el('div', { class: 'cloud', style: { top: top + '%', animationDelay: delay + 's', width: (16 * sc) + 'vw' }, html: T.art.cloud() }));
        });
        layer.append(T.el('div', { class: 'land', html: hills(night ? 'night' : known ? kind : 'meadow') }), night ? '' : T.el('div', { class: 'scene-sun', html: T.art.sun() }), clouds);
        requestAnimationFrame(() => layer.classList.add('on'));
      }
      const old = Array.from(bg.children);
      bg.appendChild(layer);
      setTimeout(() => old.forEach(o => o.remove()), 900);
    }
  };
})(window.T);
