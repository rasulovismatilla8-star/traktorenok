/* Тракторёнок — графика (SVG, нарисовано кодом): объём, градиенты, мягкие тени, живые лица.
   Если в assets/ есть файл — используется он. */
(function (T) {
  'use strict';
  let n = 0;
  const uid = () => 'a' + (++n).toString(36) + Math.random().toString(36).slice(2, 5);

  function rgb(hex) {
    const h = hex.replace('#', '');
    const v = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    return [v >> 16, (v >> 8) & 255, v & 255];
  }
  /** k<0 — темнее, k>0 — светлее */
  function shade(hex, k) {
    const f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
    return '#' + rgb(hex).map(f).map(v => v.toString(16).padStart(2, '0')).join('');
  }
  T.shade = shade;
  const stops = s => s.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('');
  const lg = (id, s, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(s)}</linearGradient>`;
  const rg = (id, s, cx = .5, cy = .5, r = .5, fx, fy) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"${fx != null ? ` fx="${fx}" fy="${fy}"` : ''}>${stops(s)}</radialGradient>`;
  /** объёмная заливка цвета: светлый верх → цвет → тёмный низ */
  const vol = (id, c) => lg(id, [[0, shade(c, .38)], [.45, c], [1, shade(c, -.2)]]);
  const groundShadow = (cx, cy, rx, ry) => { const id = uid(); return `<defs>${rg(id, [[0, '#000', .22], [1, '#000', 0]])}</defs><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`; };

  const INK = '#2b3a4a';

  // ===================== ЛИЦО =====================
  /** Лицо: большие глаза с бликами, брови, рот, румянец. (x,y) — точка между глаз */
  function face(x, y, mood, s, opt) {
    s = s || 1; opt = opt || {};
    const gap = (opt.gap || 15) * s, rx = 10.5 * s, ry = 12.5 * s;
    const id = uid();
    let px = 1.5 * s, py = 2 * s;
    if (mood === 'sad') py = 4 * s;
    if (mood === 'think') { px = -3 * s; py = -4 * s; }
    let out = `<defs>${rg(id, [[0, '#fff'], [.75, '#fff'], [1, '#dfe8f0']], .45, .4, .6)}</defs>`;
    if (mood === 'sleep') {
      out += `<g stroke="${INK}" stroke-width="${3.6 * s}" fill="none" stroke-linecap="round">`
        + `<path d="M${x - gap - 9 * s} ${y + 2 * s} Q${x - gap} ${y + 9 * s} ${x - gap + 9 * s} ${y + 2 * s}"/><path d="M${x + gap - 9 * s} ${y + 2 * s} Q${x + gap} ${y + 9 * s} ${x + gap + 9 * s} ${y + 2 * s}"/>`
        + `<path d="M${x - 7 * s} ${y + 26 * s} Q${x} ${y + 31 * s} ${x + 7 * s} ${y + 26 * s}"/></g>`;
    } else {
      out += `<g class="eyes">`;
      for (const sx of [-1, 1]) {
        const ex = x + sx * gap;
        out += `<ellipse cx="${ex}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})" stroke="${shade(INK, .1)}" stroke-width="${1.8 * s}"/>`;
        const pr = mood === 'surprised' ? 4.2 * s : 6.4 * s;
        out += `<circle cx="${ex + px}" cy="${y + py}" r="${pr}" fill="${INK}"/>`
          + `<circle cx="${ex + px + 2.2 * s}" cy="${y + py - 2.6 * s}" r="${2.3 * s}" fill="#fff"/>`
          + `<circle cx="${ex + px - 2 * s}" cy="${y + py + 2.4 * s}" r="${1 * s}" fill="#fff" opacity=".8"/>`;
      }
      out += `</g>`;
    }
    // брови
    const by = y - 17 * s;
    if (mood === 'sad') out += `<path d="M${x - gap - 8 * s} ${by + 2 * s} L${x - gap + 7 * s} ${by - 3 * s} M${x + gap + 8 * s} ${by + 2 * s} L${x + gap - 7 * s} ${by - 3 * s}" stroke="${INK}" stroke-width="${3 * s}" stroke-linecap="round"/>`;
    if (mood === 'angry') out += `<path d="M${x - gap - 9 * s} ${by - 4 * s} L${x - gap + 8 * s} ${by + 4 * s} M${x + gap + 9 * s} ${by - 4 * s} L${x + gap - 8 * s} ${by + 4 * s}" stroke="${INK}" stroke-width="${3.6 * s}" stroke-linecap="round"/>`;
    if (mood === 'surprised') out += `<path d="M${x - gap - 8 * s} ${by - 2 * s} Q${x - gap} ${by - 8 * s} ${x - gap + 8 * s} ${by - 2 * s} M${x + gap - 8 * s} ${by - 2 * s} Q${x + gap} ${by - 8 * s} ${x + gap + 8 * s} ${by - 2 * s}" stroke="${INK}" stroke-width="${3 * s}" fill="none" stroke-linecap="round"/>`;
    // румянец
    if (mood !== 'angry' && mood !== 'sad') out += `<ellipse cx="${x - gap - 4 * s}" cy="${y + 17 * s}" rx="${6 * s}" ry="${3.6 * s}" fill="#ff7b8a" opacity=".45"/><ellipse cx="${x + gap + 4 * s}" cy="${y + 17 * s}" rx="${6 * s}" ry="${3.6 * s}" fill="#ff7b8a" opacity=".45"/>`;
    // рот
    const my = y + 22 * s;
    if (mood === 'sleep') { /* уже нарисован */ }
    else if (mood === 'sad') out += `<path d="M${x - 11 * s} ${my + 7 * s} Q${x} ${my - 4 * s} ${x + 11 * s} ${my + 7 * s}" stroke="${INK}" stroke-width="${3.6 * s}" fill="none" stroke-linecap="round"/>`;
    else if (mood === 'surprised') out += `<ellipse cx="${x}" cy="${my + 3 * s}" rx="${6 * s}" ry="${7.5 * s}" fill="#7a2b2b"/><ellipse cx="${x}" cy="${my + 6 * s}" rx="${3.6 * s}" ry="${2.6 * s}" fill="#ff8f9a"/>`;
    else if (mood === 'angry') out += `<path d="M${x - 10 * s} ${my + 4 * s} Q${x} ${my} ${x + 10 * s} ${my + 4 * s}" stroke="${INK}" stroke-width="${3.6 * s}" fill="none" stroke-linecap="round"/>`;
    else if (mood === 'think') out += `<path d="M${x - 6 * s} ${my + 4 * s} Q${x + 4 * s} ${my + 1 * s} ${x + 11 * s} ${my - 1 * s}" stroke="${INK}" stroke-width="${3.6 * s}" fill="none" stroke-linecap="round"/>`;
    else out += `<path d="M${x - 13 * s} ${my - 1 * s} Q${x} ${my + 17 * s} ${x + 13 * s} ${my - 1 * s} Q${x} ${my + 5 * s} ${x - 13 * s} ${my - 1 * s}Z" fill="#7a2b2b"/><path d="M${x - 6 * s} ${my + 8.5 * s} Q${x} ${my + 4 * s} ${x + 6 * s} ${my + 8.5 * s} Q${x} ${my + 12 * s} ${x - 6 * s} ${my + 8.5 * s}Z" fill="#ff8f9a"/>`;
    return out;
  }
  T.art = { face, shade };

  /** Колесо: покрышка с протектором, жёлтый диск, болты. Крутится при .driving */
  function wheel(cx, cy, r, rimColor) {
    const t = uid(), m = uid();
    let tread = '';
    for (let a = 0; a < 360; a += 24) tread += `<rect x="${-r * .1}" y="${-r - r * .04}" width="${r * .2}" height="${r * .2}" rx="${r * .05}" fill="#2a2d31" transform="rotate(${a})"/>`;
    let bolts = '';
    for (let a = 0; a < 360; a += 72) bolts += `<circle cx="0" cy="${-r * .3}" r="${r * .055}" fill="${shade(rimColor || '#f6b93b', -.35)}" transform="rotate(${a})"/>`;
    return `<g transform="translate(${cx},${cy})"><defs>${rg(t, [[0, '#4a4f55'], [.7, '#3a3e43'], [1, '#202326']], .4, .35, .7)}${rg(m, [[0, shade(rimColor || '#f6b93b', .55)], [.6, rimColor || '#f6b93b'], [1, shade(rimColor || '#f6b93b', -.25)]], .4, .35, .7)}</defs>`
      + `<g class="wheel">${tread}<circle r="${r}" fill="url(#${t})"/><circle r="${r * .8}" fill="none" stroke="#2a2d31" stroke-width="${r * .06}" opacity=".6"/>`
      + `<circle r="${r * .54}" fill="url(#${m})"/><circle r="${r * .54}" fill="none" stroke="${shade(rimColor || '#f6b93b', -.3)}" stroke-width="${r * .04}"/>`
      + bolts + `<circle r="${r * .15}" fill="${shade(rimColor || '#f6b93b', -.3)}"/><circle r="${r * .07}" cx="${-r * .03}" cy="${-r * .03}" fill="${shade(rimColor || '#f6b93b', .5)}"/>`
      + `<path d="M${-r * .38} ${-r * .3} A${r * .48} ${r * .48} 0 0 1 ${r * .1} ${-r * .48}" stroke="#fff" stroke-width="${r * .06}" fill="none" opacity=".45" stroke-linecap="round"/></g></g>`;
  }

  function smoke(x, y) {
    return `<g class="smoke">${[0, 1, 2].map(i => `<circle cx="${x}" cy="${y}" r="${7 + i * 2}" fill="#fff" opacity=".0" style="animation-delay:${i * .9}s"/>`).join('')}</g>`;
  }

  // ===================== ТРАКТОР =====================
  /**
   * opts: color, mood, photo (ребёнок в кабине), trailer ('none'|'cart'|'hay'|'bucket'),
   *       parts ([...]), load (svg в прицепе), dirty, noSmoke
   */
  T.art.tractor = function (o) {
    o = o || {};
    const c = o.color || '#e8453c';
    const id = uid();
    const B = 'b' + id, G = 'g' + id, CH = 'c' + id, FP = 'f' + id, HL = 'h' + id;
    const trailer = o.trailer || 'none';
    const hasTrailer = trailer === 'cart' || trailer === 'hay';
    const vb = hasTrailer ? '-150 -50 500 300' : (trailer === 'bucket' ? '0 -50 380 300' : '10 -50 340 300');
    const parts = o.parts || [];
    const dk = shade(c, -.3);
    let s = `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg"><defs>${vol(B, c)}`
      + lg(G, [[0, '#f4fdff'], [.5, '#bfe9fb'], [1, '#86cdea']], 0, 0, 1, 1)
      + lg(CH, [[0, '#f5f7f8'], [.5, '#c3ccd2'], [1, '#8f9aa1']], 0, 0, 1, 0)
      + lg(FP, [[0, '#fff8ea'], [1, '#ffe3b8']])
      + lg(HL, [[0, '#fff', .7], [1, '#fff', 0]])
      + `<clipPath id="w${id}"><rect x="66" y="46" width="88" height="66" rx="16"/></clipPath></defs>`;
    s += groundShadow(hasTrailer ? 90 : 185, 238, hasTrailer ? 240 : 160, 14);
    if (hasTrailer) {
      const T1 = uid();
      s += `<defs>${lg(T1, [[0, '#ffd27a'], [1, '#e9a23b']])}</defs>`;
      s += `<rect x="-20" y="168" width="70" height="10" rx="5" fill="#5b6168"/>`;
      s += `<g class="trailer"><path d="M-140 110 Q-140 100 -130 100 L-22 100 Q-12 100 -12 110 L-16 170 Q-16 178 -26 178 L-126 178 Q-136 178 -136 170Z" fill="url(#${T1})"/>`
        + `<path d="M-136 122 L-14 122 M-136 144 L-14 144" stroke="#d48d2c" stroke-width="5" opacity=".7"/>`
        + `<rect x="-140" y="96" width="132" height="12" rx="6" fill="#f3b04f"/><rect x="-136" y="98" width="124" height="4" rx="2" fill="#fff" opacity=".5"/>`;
      if (trailer === 'hay') s += [[-130, 62], [-74, 62], [-102, 26]].map(([x, y]) => `<g><rect x="${x}" y="${y}" width="54" height="40" rx="12" fill="#f7da74"/><rect x="${x}" y="${y}" width="54" height="40" rx="12" fill="none" stroke="#dcb547" stroke-width="3"/><path d="M${x + 10} ${y + 14} l12 -4 M${x + 28} ${y + 26} l12 -4 M${x + 14} ${y + 30} l8 -3" stroke="#d6ad3a" stroke-width="3" stroke-linecap="round"/></g>`).join('');
      if (o.load) s += `<g class="load">${o.load}</g>`;
      s += wheel(-74, 190, 28, '#e9eef2') + `</g>`;
    }
    // выхлопная труба + дымок
    s += `<rect x="232" y="44" width="16" height="58" rx="6" fill="url(#${CH})"/><rect x="228" y="36" width="24" height="14" rx="6" fill="#7d878e"/>`;
    if (!o.noSmoke) s += smoke(240, 30);
    // кабина
    s += `<path d="M46 60 Q46 30 76 30 L146 30 Q176 30 176 60 L176 150 L46 150Z" fill="url(#${B})"/>`;
    s += `<path d="M36 34 Q36 18 54 18 L168 18 Q186 18 186 34 L186 38 L36 38Z" fill="${dk}"/><path d="M44 22 L178 22" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>`;
    s += `<rect x="66" y="46" width="88" height="66" rx="16" fill="url(#${G})"/>`;
    if (o.photo) s += `<image href="${T.esc(o.photo)}" x="66" y="40" width="88" height="76" preserveAspectRatio="xMidYMid slice" clip-path="url(#w${id})"/>`;
    s += `<path d="M74 104 L104 50 L122 50 L90 104Z" fill="#fff" opacity="${o.photo ? .18 : .55}" clip-path="url(#w${id})"/>`;
    s += `<rect x="66" y="46" width="88" height="66" rx="16" fill="none" stroke="${dk}" stroke-width="5"/>`;
    // капот
    s += `<path d="M160 102 Q160 88 176 88 L282 88 Q308 88 308 114 L308 166 L160 166Z" fill="url(#${B})"/>`;
    s += `<rect x="172" y="94" width="104" height="12" rx="6" fill="url(#${HL})"/>`;
    s += `<path d="M184 120 L250 120 M184 132 L250 132 M184 144 L250 144" stroke="${dk}" stroke-width="4" stroke-linecap="round" opacity=".45"/>`;
    // лицо-решётка
    s += `<rect x="262" y="80" width="74" height="96" rx="28" fill="url(#${FP})" stroke="${dk}" stroke-width="5"/>`;
    s += `<g class="face">${face(299, 112, o.mood || 'happy', 1.02)}</g>`;
    // фара сбоку
    s += `<circle cx="262" cy="98" r="9" fill="#fff3b0" stroke="${dk}" stroke-width="3"/><circle cx="260" cy="96" r="3" fill="#fff"/>`;
    // крылья над колёсами
    s += `<path d="M34 160 Q34 92 112 92 Q190 92 190 160" fill="none" stroke="${dk}" stroke-width="18" stroke-linecap="round"/><path d="M42 150 Q46 102 112 100" fill="none" stroke="#fff" stroke-width="4" opacity=".3" stroke-linecap="round"/>`;
    s += `<path d="M240 178 Q240 140 284 140 Q328 140 328 178" fill="none" stroke="${dk}" stroke-width="12" stroke-linecap="round"/>`;
    // колёса
    s += wheel(112, 178, 60) + wheel(284, 200, 38);
    // ступенька
    s += `<rect x="160" y="168" width="34" height="8" rx="4" fill="#5b6168"/>`;
    // ковш
    if (trailer === 'bucket') s += `<path d="M300 130 L338 160" stroke="#6c757d" stroke-width="12" stroke-linecap="round"/><path d="M328 118 L376 118 L370 188 L330 188 Q322 150 328 118Z" fill="url(#${CH})" stroke="#6c757d" stroke-width="5"/>`;
    // детали-награды
    if (parts.includes('beacon')) s += `<rect x="96" y="6" width="30" height="14" rx="4" fill="#7d878e"/><path d="M98 8 Q111 -18 124 8Z" fill="#ffad33"/><path d="M104 2 Q108 -8 114 -4" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>`;
    if (parts.includes('flag')) s += `<rect x="48" y="-34" width="5" height="54" rx="2" fill="#7d878e"/><path d="M53 -34 Q72 -30 92 -22 Q72 -14 53 -10Z" fill="#4aa8ff"/>`;
    if (parts.includes('antenna')) s += `<path d="M170 18 L184 -30" stroke="#5b6168" stroke-width="4" stroke-linecap="round"/><circle cx="185" cy="-32" r="7" fill="#ff6fa1"/>`;
    if (parts.includes('horn')) s += `<path d="M178 52 L204 40 L204 70 Z" fill="#ffc93c" stroke="#d99a16" stroke-width="3"/>`;
    if (parts.includes('stars')) s += star(200, 152, 11, '#fff36b') + star(130, 134, 9, '#fff36b');
    if (parts.includes('bell')) s += `<circle cx="38" cy="78" r="11" fill="#ffc93c" stroke="#d99a16" stroke-width="3"/>`;
    if (o.dirty) s += `<g class="mud" fill="#8a5a2b" opacity=".9"><ellipse cx="96" cy="132" rx="20" ry="11"/><ellipse cx="208" cy="140" rx="24" ry="10"/><ellipse cx="282" cy="160" rx="12" ry="8"/><ellipse cx="62" cy="70" rx="10" ry="7"/><circle cx="140" cy="60" r="6"/><circle cx="250" cy="106" r="7"/></g>`;
    s += `</svg>`;
    return s;
  };

  function star(x, y, r, fill) {
    let p = '';
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const rr = i % 2 ? r * 0.48 : r; p += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1); }
    return `<path d="${p}Z" fill="${fill}" stroke="${shade(fill, -.25)}" stroke-width="1.5" stroke-linejoin="round"/>`;
  }
  T.art.star = (fill) => `<svg viewBox="0 0 40 40">${star(20, 21, 18, fill || '#ffc93c')}</svg>`;

  // ===================== ДРУГИЕ МАШИНЫ =====================
  function cabWindow(x, y, w, h, dk) {
    const g = uid();
    return `<defs>${lg(g, [[0, '#f4fdff'], [.5, '#bfe9fb'], [1, '#86cdea']], 0, 0, 1, 1)}</defs><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="url(#${g})" stroke="${dk}" stroke-width="5"/><path d="M${x + 8} ${y + h - 6} L${x + w * .45} ${y + 6} L${x + w * .6} ${y + 6} L${x + 18} ${y + h - 6}Z" fill="#fff" opacity=".5"/>`;
  }
  function facePlate(x, y, w, h, c, mood, s) {
    const g = uid(), dk = shade(c, -.3);
    return `<defs>${lg(g, [[0, '#fff8ea'], [1, '#ffe3b8']])}</defs><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) * .38}" fill="url(#${g})" stroke="${dk}" stroke-width="4"/><g class="face">${face(x + w / 2, y + h * .36, mood, s)}</g>`;
  }
  const VB = '0 -50 330 300';
  T.art.combine = o => {
    o = o || {}; const c = o.color || '#43b649', dk = shade(c, -.3), b = uid();
    return `<svg viewBox="-10 -50 350 300"><defs>${vol(b, c)}</defs>` + groundShadow(160, 236, 160, 14)
      + `<path d="M40 70 L28 10 L56 10 L64 70Z" fill="${dk}"/><rect x="22" y="2" width="76" height="16" rx="7" fill="${dk}"/>`
      + `<rect x="16" y="70" width="210" height="104" rx="24" fill="url(#${b})"/><rect x="30" y="80" width="120" height="10" rx="5" fill="#fff" opacity=".35"/>`
      + `<rect x="150" y="14" width="92" height="94" rx="18" fill="url(#${b})"/>` + cabWindow(162, 26, 68, 44, dk)
      + facePlate(236, 90, 76, 76, c, o.mood, .9)
      + `<rect x="256" y="168" width="78" height="44" rx="12" fill="#ffc93c" stroke="#d99a16" stroke-width="4"/>` + [180, 192, 204].map(y => `<path d="M262 ${y} L328 ${y}" stroke="#d99a16" stroke-width="3"/>`).join('')
      + wheel(86, 176, 52) + wheel(210, 196, 34) + `</svg>`;
  };
  T.art.excavator = o => {
    o = o || {}; const c = o.color || '#ffb21e', dk = shade(c, -.3), b = uid();
    return `<svg viewBox="${VB}"><defs>${vol(b, c)}</defs>` + groundShadow(150, 236, 150, 14)
      + `<rect x="16" y="170" width="226" height="52" rx="26" fill="#4a4f55"/><rect x="24" y="176" width="210" height="8" rx="4" fill="#6c737a"/>` + [46, 98, 150, 210].map(x => wheel(x, 196, 18, '#c3ccd2')).join('')
      + `<rect x="24" y="100" width="206" height="68" rx="18" fill="url(#${b})"/>`
      + `<rect x="122" y="30" width="104" height="96" rx="20" fill="url(#${b})"/>` + cabWindow(134, 42, 64, 48, dk)
      + `<path d="M218 70 L272 18 L310 92" fill="none" stroke="${dk}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><path d="M218 70 L272 18 L310 92" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<path d="M288 88 L326 88 L318 138 L284 130Z" fill="#aab4bb" stroke="#6c757d" stroke-width="4" stroke-linejoin="round"/>`
      + facePlate(30, 106, 92, 56, c, o.mood, .78) + `</svg>`;
  };
  T.art.truck = o => {
    o = o || {}; const c = o.color || '#3d8bfd', dk = shade(c, -.3), b = uid(), k = uid();
    return `<svg viewBox="${VB}"><defs>${vol(b, c)}${vol(k, '#ff8a3d')}</defs>` + groundShadow(160, 236, 160, 14)
      + `<rect x="0" y="58" width="190" height="120" rx="16" fill="url(#${k})"/>` + [86, 116, 146].map(y => `<path d="M14 ${y} L176 ${y}" stroke="#d96a22" stroke-width="4" opacity=".7"/>`).join('')
      + `<rect x="194" y="52" width="118" height="128" rx="24" fill="url(#${b})"/>` + cabWindow(206, 64, 62, 46, dk)
      + facePlate(254, 106, 66, 70, c, o.mood, .8)
      + wheel(60, 192, 34) + wheel(144, 192, 34) + wheel(254, 192, 34) + `</svg>`;
  };
  T.art.firetruck = o => {
    o = o || {}; const c = o.color || '#e8453c', dk = shade(c, -.3), b = uid();
    return `<svg viewBox="${VB}"><defs>${vol(b, c)}</defs>` + groundShadow(160, 236, 160, 14)
      + `<rect x="0" y="66" width="320" height="112" rx="22" fill="url(#${b})"/>`
      + `<rect x="10" y="36" width="200" height="16" rx="6" fill="#d7dde1"/>` + [30, 70, 110, 150, 190].map(x => `<rect x="${x - 4}" y="36" width="8" height="16" fill="#9aa4ab"/>`).join('')
      + `<path d="M40 52 L40 66 M190 52 L190 66" stroke="#9aa4ab" stroke-width="8"/>`
      + `<rect x="228" y="44" width="44" height="16" rx="7" fill="#4aa8ff"/><rect x="234" y="46" width="14" height="5" rx="2" fill="#fff" opacity=".7"/>`
      + cabWindow(208, 78, 56, 42, dk) + `<rect x="16" y="88" width="170" height="12" rx="6" fill="#fff" opacity=".85"/><rect x="16" y="116" width="170" height="6" rx="3" fill="#fff" opacity=".5"/>`
      + facePlate(262, 104, 62, 68, c, o.mood, .78)
      + wheel(64, 192, 34) + wheel(156, 192, 34) + wheel(262, 192, 34) + `</svg>`;
  };
  T.art.bus = o => {
    o = o || {}; const c = o.color || '#ffc61a', dk = shade(c, -.3), b = uid();
    return `<svg viewBox="${VB}"><defs>${vol(b, c)}</defs>` + groundShadow(160, 236, 160, 14)
      + `<rect x="0" y="34" width="320" height="148" rx="32" fill="url(#${b})"/>`
      + [16, 74, 132, 190].map(x => cabWindow(x, 54, 48, 48, dk)).join('')
      + `<rect x="0" y="122" width="320" height="10" fill="${dk}" opacity=".35"/>`
      + facePlate(250, 50, 66, 116, c, o.mood, .85)
      + wheel(64, 192, 34) + wheel(244, 192, 34) + `</svg>`;
  };

  T.VEHICLES = [
    { id: 'tractor', name: 'Трактор', art: 'tractor' },
    { id: 'combine', name: 'Комбайн', art: 'combine' },
    { id: 'excavator', name: 'Экскаватор', art: 'excavator' },
    { id: 'truck', name: 'Грузовик', art: 'truck' },
    { id: 'firetruck', name: 'Пожарная машина', art: 'firetruck' },
    { id: 'bus', name: 'Автобус', art: 'bus' },
    { id: 'tractor_blue', name: 'Синий трактор', art: 'tractor', color: '#3d8bfd' },
    { id: 'tractor_green', name: 'Зелёный трактор', art: 'tractor', color: '#43b649' }
  ];
  T.PARTS = [
    { id: 'beacon', name: 'мигалка' }, { id: 'flag', name: 'флажок' }, { id: 'horn', name: 'гудок' },
    { id: 'stars', name: 'звёздочки' }, { id: 'antenna', name: 'антенна' }, { id: 'bell', name: 'колокольчик' }
  ];
  T.TRACTOR_COLORS = ['#e8453c', '#3d8bfd', '#43b649', '#ffb21e', '#ff6fae', '#9b6bff'];

  /** Главный трактор ребёнка (с настройками из Гаража) */
  T.art.myTractor = function (o) {
    o = Object.assign({}, o || {});
    for (const k in o) if (o[k] === undefined) delete o[k];
    const S = T.settings;
    if (S.tractorColor === 'photo' && T.vehicleImg('tractor_main') && !o.forceSvg) return `<img src="${T.vehicleImg('tractor_main')}" alt="трактор">`;
    return T.art.tractor(Object.assign({ color: S.tractorColor === 'photo' || S.tractorColor === '#d9402b' ? '#e8453c' : S.tractorColor, trailer: S.trailer, parts: S.parts, photo: T.childPhotoUrl() }, o));
  };
  T.art.vehicle = function (id, o) {
    const v = T.VEHICLES.find(x => x.id === id) || T.VEHICLES[0];
    if (v.id === 'tractor') return T.art.myTractor(o);
    const img = v.art === 'tractor' ? null : T.vehicleImg(v.id);
    if (img) return `<img src="${img}" alt="${v.name}">`;
    return T.art[v.art](Object.assign({ color: v.color }, o || {}));
  };
  T.vehicleNode = function (html, cls) { return T.el('div', { class: 'vehicle ' + (cls || ''), html }); };

  // ===================== ЖИВОТНЫЕ =====================
  const glossyEye = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.15}" fill="#22272e"/><circle cx="${x + r * .35}" cy="${y - r * .4}" r="${r * .38}" fill="#fff"/><circle cx="${x - r * .3}" cy="${y + r * .4}" r="${r * .16}" fill="#fff" opacity=".8"/>`;
  const cheeks = (x1, x2, y, r) => `<ellipse cx="${x1}" cy="${y}" rx="${r}" ry="${r * .6}" fill="#ff7b8a" opacity=".45"/><ellipse cx="${x2}" cy="${y}" rx="${r}" ry="${r * .6}" fill="#ff7b8a" opacity=".45"/>`;
  const smile = (x, y, w) => `<path d="M${x - w} ${y} Q${x - w / 2} ${y + w * .7} ${x} ${y} Q${x + w / 2} ${y + w * .7} ${x + w} ${y}" stroke="#22272e" stroke-width="4" fill="none" stroke-linecap="round"/>`;

  const ANIMAL_ART = {
    dog() {
      const b = uid(), e = uid();
      return `<defs>${vol(b, '#d99a5b')}${vol(e, '#8a5a32')}</defs>`
        + `<path d="M150 150 Q178 120 170 100" stroke="#c2844a" stroke-width="14" fill="none" stroke-linecap="round" class="tail"/>`
        + `<ellipse cx="110" cy="158" rx="58" ry="40" fill="url(#${b})"/><ellipse cx="110" cy="170" rx="34" ry="22" fill="#f6dcb8"/>`
        + `<rect x="70" y="170" width="22" height="34" rx="11" fill="url(#${b})"/><rect x="126" y="170" width="22" height="34" rx="11" fill="url(#${b})"/>`
        + `<ellipse cx="100" cy="90" rx="56" ry="50" fill="url(#${b})"/>`
        + `<path d="M50 62 Q30 70 36 118 Q48 130 60 112 Q66 84 58 64Z" fill="url(#${e})"/><path d="M150 62 Q170 70 164 118 Q152 130 140 112 Q134 84 142 64Z" fill="url(#${e})"/>`
        + `<ellipse cx="124" cy="78" rx="18" ry="16" fill="#8a5a32" opacity=".55"/>`
        + `<ellipse cx="100" cy="112" rx="30" ry="22" fill="#f6dcb8"/>`
        + glossyEye(80, 84, 8) + glossyEye(120, 84, 8)
        + `<ellipse cx="100" cy="102" rx="11" ry="8" fill="#22272e"/><ellipse cx="97" cy="99" rx="4" ry="2.5" fill="#fff" opacity=".7"/>`
        + `<path d="M100 110 L100 118" stroke="#22272e" stroke-width="3.5"/>` + smile(100, 118, 12)
        + `<path d="M94 124 Q100 140 106 124Z" fill="#ff7b8a"/>` + cheeks(70, 130, 108, 8)
        + `<rect x="74" y="132" width="52" height="9" rx="4.5" fill="#e8453c"/><circle cx="100" cy="144" r="6" fill="#ffc93c"/>`;
    },
    cat() {
      const b = uid();
      return `<defs>${vol(b, '#ffa64d')}</defs>`
        + `<path d="M150 170 Q190 160 178 120 Q172 104 160 112" stroke="#f08f30" stroke-width="14" fill="none" stroke-linecap="round" class="tail"/>`
        + `<ellipse cx="108" cy="160" rx="52" ry="40" fill="url(#${b})"/><ellipse cx="108" cy="172" rx="28" ry="22" fill="#fff1dc"/>`
        + `<rect x="74" y="172" width="20" height="32" rx="10" fill="url(#${b})"/><rect x="122" y="172" width="20" height="32" rx="10" fill="url(#${b})"/>`
        + `<path d="M56 64 L52 22 L88 46Z" fill="url(#${b})"/><path d="M144 64 L148 22 L112 46Z" fill="url(#${b})"/><path d="M60 56 L58 32 L80 46Z" fill="#ffc7c7"/><path d="M140 56 L142 32 L120 46Z" fill="#ffc7c7"/>`
        + `<ellipse cx="100" cy="92" rx="56" ry="48" fill="url(#${b})"/>`
        + `<path d="M88 50 L92 66 M100 46 L100 64 M112 50 L108 66" stroke="#e07d22" stroke-width="5" stroke-linecap="round"/>`
        + `<ellipse cx="100" cy="114" rx="26" ry="18" fill="#fff1dc"/>`
        + glossyEye(78, 88, 9) + glossyEye(122, 88, 9)
        + `<path d="M94 104 L106 104 L100 111Z" fill="#ff7b8a"/>` + smile(100, 112, 9)
        + `<path d="M70 108 L40 102 M70 114 L40 116 M130 108 L160 102 M130 114 L160 116" stroke="#8a6a50" stroke-width="2.5" stroke-linecap="round"/>` + cheeks(72, 128, 106, 7);
    },
    cow() {
      const b = uid();
      return `<defs>${lg(b, [[0, '#ffffff'], [1, '#e7e9ee']])}</defs>`
        + `<ellipse cx="112" cy="160" rx="62" ry="40" fill="url(#${b})"/><ellipse cx="90" cy="150" rx="18" ry="14" fill="#3a3f47"/><ellipse cx="140" cy="166" rx="14" ry="11" fill="#3a3f47"/>`
        + `<rect x="68" y="172" width="22" height="34" rx="9" fill="url(#${b})"/><rect x="130" y="172" width="22" height="34" rx="9" fill="url(#${b})"/><rect x="68" y="196" width="22" height="10" rx="4" fill="#5b4636"/><rect x="130" y="196" width="22" height="10" rx="4" fill="#5b4636"/>`
        + `<path d="M58 54 Q40 40 46 26 Q58 40 70 46Z" fill="#f2e3c4"/><path d="M142 54 Q160 40 154 26 Q142 40 130 46Z" fill="#f2e3c4"/>`
        + `<ellipse cx="42" cy="74" rx="20" ry="11" fill="#e7e9ee" transform="rotate(-20 42 74)"/><ellipse cx="158" cy="74" rx="20" ry="11" fill="#e7e9ee" transform="rotate(20 158 74)"/>`
        + `<ellipse cx="100" cy="86" rx="52" ry="48" fill="url(#${b})"/><ellipse cx="124" cy="66" rx="16" ry="13" fill="#3a3f47"/>`
        + `<ellipse cx="100" cy="118" rx="38" ry="24" fill="#ffb3c1"/><ellipse cx="86" cy="116" rx="6" ry="4.5" fill="#d9788c"/><ellipse cx="114" cy="116" rx="6" ry="4.5" fill="#d9788c"/>`
        + glossyEye(78, 82, 8) + glossyEye(122, 82, 8) + smile(100, 128, 10)
        + `<path d="M84 140 L116 140 L108 152 L92 152Z" fill="#ffc93c" stroke="#d99a16" stroke-width="2"/>`;
    },
    pig() {
      const b = uid();
      return `<defs>${vol(b, '#ff9fb4')}</defs>`
        + `<path d="M168 146 q12 -6 6 -14 q-8 -6 -10 4 q-2 10 10 8" stroke="#f0839b" stroke-width="5" fill="none" stroke-linecap="round" class="tail"/>`
        + `<ellipse cx="110" cy="158" rx="62" ry="44" fill="url(#${b})"/>`
        + `<rect x="70" y="176" width="20" height="28" rx="9" fill="url(#${b})"/><rect x="130" y="176" width="20" height="28" rx="9" fill="url(#${b})"/>`
        + `<path d="M54 56 L46 20 L84 42Z" fill="#f78aa3"/><path d="M146 56 L154 20 L116 42Z" fill="#f78aa3"/>`
        + `<ellipse cx="100" cy="90" rx="56" ry="50" fill="url(#${b})"/>`
        + `<ellipse cx="100" cy="112" rx="24" ry="17" fill="#ff8aa3" stroke="#e6708b" stroke-width="3"/><ellipse cx="92" cy="112" rx="4.5" ry="6" fill="#b04a62"/><ellipse cx="108" cy="112" rx="4.5" ry="6" fill="#b04a62"/>`
        + glossyEye(76, 80, 8) + glossyEye(124, 80, 8) + smile(100, 134, 10) + cheeks(64, 136, 104, 9);
    },
    sheep() {
      const b = uid(), f = uid();
      const puff = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${b})"/>`;
      return `<defs>${rg(b, [[0, '#ffffff'], [1, '#e3e6ec']], .4, .35, .7)}${vol(f, '#4a4f57')}</defs>`
        + `<rect x="74" y="176" width="16" height="30" rx="7" fill="#4a4f57"/><rect x="132" y="176" width="16" height="30" rx="7" fill="#4a4f57"/>`
        + [[70, 150, 30], [100, 140, 34], [134, 146, 32], [150, 168, 26], [110, 172, 30], [76, 172, 26], [118, 126, 26]].map(a => puff(...a)).join('')
        + `<ellipse cx="54" cy="96" rx="18" ry="9" fill="#4a4f57" transform="rotate(-25 54 96)"/><ellipse cx="146" cy="96" rx="18" ry="9" fill="#4a4f57" transform="rotate(25 146 96)"/>`
        + `<ellipse cx="100" cy="100" rx="38" ry="44" fill="url(#${f})"/>`
        + [[80, 62, 18], [100, 54, 20], [120, 62, 18]].map(a => puff(...a)).join('')
        + glossyEye(86, 96, 7).replace(/#22272e/g, '#fff').replace('fill="#fff"', 'fill="#22272e"') + glossyEye(86, 96, 5) + glossyEye(114, 96, 5)
        + `<ellipse cx="100" cy="122" rx="8" ry="5" fill="#2a2e35"/>` + smile(100, 130, 8).replace('#22272e', '#fff') + cheeks(78, 122, 112, 7);
    },
    duck() {
      const b = uid();
      return `<defs>${vol(b, '#ffd93d')}</defs>`
        + `<path d="M84 198 L72 206 L96 206Z M124 198 L112 206 L136 206Z" fill="#ff9f1c"/><rect x="82" y="180" width="6" height="22" fill="#ff9f1c"/><rect x="122" y="180" width="6" height="22" fill="#ff9f1c"/>`
        + `<ellipse cx="112" cy="156" rx="60" ry="38" fill="url(#${b})"/><path d="M160 140 Q186 126 180 150 Q172 162 160 160Z" fill="url(#${b})"/>`
        + `<path d="M84 150 Q112 136 140 152 Q112 176 84 150Z" fill="#f5c518"/>`
        + `<circle cx="94" cy="90" r="46" fill="url(#${b})"/><path d="M90 46 Q96 30 104 46" stroke="#f5c518" stroke-width="6" fill="none" stroke-linecap="round"/>`
        + glossyEye(80, 84, 8) + glossyEye(112, 84, 8)
        + `<path d="M64 104 Q96 92 128 104 Q118 124 96 124 Q72 124 64 104Z" fill="#ff9f1c"/><path d="M70 106 Q96 112 122 106" stroke="#e0820f" stroke-width="3" fill="none"/>` + cheeks(66, 126, 98, 7);
    },
    horse() {
      const b = uid(), m = uid();
      return `<defs>${vol(b, '#b9773f')}${vol(m, '#5a3a22')}</defs>`
        + `<path d="M162 142 Q190 150 182 190" stroke="#5a3a22" stroke-width="16" fill="none" stroke-linecap="round" class="tail"/>`
        + `<ellipse cx="116" cy="152" rx="58" ry="38" fill="url(#${b})"/>`
        + `<rect x="72" y="168" width="18" height="38" rx="8" fill="url(#${b})"/><rect x="138" y="168" width="18" height="38" rx="8" fill="url(#${b})"/><rect x="72" y="196" width="18" height="10" rx="3" fill="#3a2a1c"/><rect x="138" y="196" width="18" height="10" rx="3" fill="#3a2a1c"/>`
        + `<path d="M70 126 Q62 70 86 44 L118 56 Q120 100 112 140Z" fill="url(#${b})"/>`
        + `<path d="M84 40 Q70 52 72 90 Q76 120 70 134 Q60 110 62 76 Q64 44 84 40Z" fill="url(#${m})"/><path d="M90 30 Q100 24 112 34 Q104 40 96 40Z" fill="url(#${m})"/>`
        + `<path d="M80 42 L78 20 L96 36Z" fill="url(#${b})"/><path d="M104 42 L112 22 L118 42Z" fill="url(#${b})"/>`
        + `<ellipse cx="98" cy="70" rx="36" ry="32" fill="url(#${b})"/><ellipse cx="102" cy="100" rx="30" ry="22" fill="#e8b98a"/>`
        + `<ellipse cx="92" cy="100" rx="4" ry="5.5" fill="#5a3a22"/><ellipse cx="112" cy="100" rx="4" ry="5.5" fill="#5a3a22"/>`
        + glossyEye(84, 64, 7) + glossyEye(114, 64, 7) + smile(102, 112, 9);
    },
    rooster() {
      const b = uid();
      return `<defs>${vol(b, '#fff4e6')}</defs>`
        + `<path d="M150 140 Q190 90 176 64 Q170 110 150 120Z" fill="#43b649"/><path d="M150 146 Q196 120 190 92 Q176 130 150 134Z" fill="#3d8bfd"/><path d="M148 152 Q186 150 188 126 Q170 148 146 142Z" fill="#e8453c"/>`
        + `<path d="M92 196 L84 206 L102 206Z M122 196 L114 206 L132 206Z" fill="#ff9f1c"/><rect x="90" y="176" width="6" height="24" fill="#ff9f1c"/><rect x="120" y="176" width="6" height="24" fill="#ff9f1c"/>`
        + `<ellipse cx="112" cy="148" rx="48" ry="40" fill="url(#${b})"/><path d="M90 146 Q112 132 134 148 Q112 168 90 146Z" fill="#f0d9b8"/>`
        + `<ellipse cx="96" cy="92" rx="34" ry="38" fill="url(#${b})"/>`
        + `<path d="M76 58 Q78 36 90 50 Q94 30 104 48 Q112 32 118 56Z" fill="#e8453c"/>`
        + `<path d="M120 92 L144 100 L120 108Z" fill="#ffb21e"/><path d="M116 108 Q124 118 118 128 Q110 124 112 110Z" fill="#e8453c"/>`
        + glossyEye(98, 84, 7) + cheeks(84, 116, 98, 6);
    }
  };
  T.ANIMALS = [
    { id: 'dog', name: 'Собака', gen: 'собака', sound: 'Гав-гав!', says: 'гав-гав' },
    { id: 'cat', name: 'Кошка', gen: 'кошка', sound: 'Мяу-мяу!', says: 'мяу-мяу' },
    { id: 'cow', name: 'Корова', gen: 'корова', sound: 'Му-у-у!', says: 'му-у' },
    { id: 'pig', name: 'Свинка', gen: 'свинка', sound: 'Хрю-хрю!', says: 'хрю-хрю' },
    { id: 'duck', name: 'Уточка', gen: 'уточка', sound: 'Кря-кря!', says: 'кря-кря' },
    { id: 'sheep', name: 'Овечка', gen: 'овечка', sound: 'Бе-е-е!', says: 'бе-е' },
    { id: 'horse', name: 'Лошадка', gen: 'лошадка', sound: 'И-го-го!', says: 'и-го-го' },
    { id: 'rooster', name: 'Петушок', gen: 'петушок', sound: 'Ку-ка-ре-ку!', says: 'ку-ка-ре-ку' }
  ];
  T.art.animal = id => {
    const img = T.asset && T.asset('animal:' + id);
    if (img) return `<img src="${img}" alt="">`;
    return `<svg viewBox="0 0 210 220" class="animal-svg animal-${id}">${groundShadow(110, 210, 80, 9)}${ANIMAL_ART[id] ? ANIMAL_ART[id]() : ''}</svg>`;
  };

  // ===================== ПРЕДМЕТЫ =====================
  T.art.ball = () => { const g = uid(); return `<svg viewBox="0 0 100 100"><defs>${rg(g, [[0, '#ff8f80'], [.6, '#f2483a'], [1, '#c22d22']], .38, .32, .7)}</defs><circle cx="50" cy="52" r="42" fill="url(#${g})"/><path d="M8 52 Q50 22 92 52" stroke="#fff" stroke-width="9" fill="none"/><path d="M8 52 Q50 82 92 52" stroke="#4aa8ff" stroke-width="9" fill="none"/><ellipse cx="34" cy="30" rx="10" ry="6" fill="#fff" opacity=".55" transform="rotate(-30 34 30)"/></svg>`; };
  T.art.cube = () => `<svg viewBox="0 0 100 100"><path d="M50 8 L90 28 L50 48 L10 28Z" fill="#ffe08a"/><path d="M10 28 L50 48 L50 94 L10 74Z" fill="#ffc93c"/><path d="M90 28 L50 48 L50 94 L90 74Z" fill="#e8a816"/><text x="30" y="72" font-size="26" font-weight="900" fill="#fff" font-family="Nunito,sans-serif">А</text></svg>`;
  T.art.cup = () => { const g = uid(); return `<svg viewBox="0 0 100 100"><defs>${vol(g, '#4aa8ff')}</defs><path d="M80 38 Q100 40 96 58 Q92 72 76 70" stroke="#2f83d6" stroke-width="8" fill="none"/><path d="M18 22 L82 22 L74 90 Q50 96 26 90Z" fill="url(#${g})"/><ellipse cx="50" cy="22" rx="32" ry="7" fill="#9fd1ff"/><rect x="30" y="40" width="8" height="34" rx="4" fill="#fff" opacity=".5"/></svg>`; };
  T.art.shoes = () => { const g = uid(); return `<svg viewBox="0 0 120 100"><defs>${vol(g, '#ff6b5a')}</defs><path d="M8 72 L10 38 Q10 32 18 32 L38 32 Q46 52 66 56 L100 62 Q116 66 114 84 L8 84Z" fill="url(#${g})"/><rect x="6" y="80" width="110" height="12" rx="6" fill="#fff" stroke="#d7dde1" stroke-width="2"/><path d="M28 42 L46 52 M32 36 L50 46" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`; };
  T.art.toy = () => { const g = uid(); return `<svg viewBox="0 0 100 100"><defs>${vol(g, '#c98b52')}</defs><circle cx="26" cy="22" r="14" fill="url(#${g})"/><circle cx="74" cy="22" r="14" fill="url(#${g})"/><circle cx="26" cy="22" r="7" fill="#f0c9a0"/><circle cx="74" cy="22" r="7" fill="#f0c9a0"/><ellipse cx="50" cy="80" rx="30" ry="20" fill="url(#${g})"/><circle cx="50" cy="44" r="29" fill="url(#${g})"/>${glossyEye(39, 40, 4)}${glossyEye(61, 40, 4)}<ellipse cx="50" cy="55" rx="11" ry="8" fill="#f0c9a0"/><circle cx="50" cy="52" r="4" fill="#22272e"/></svg>`; };
  T.art.sink = () => { const g = uid(); return `<svg viewBox="0 0 140 120"><defs>${lg(g, [[0, '#ffffff'], [1, '#d6e6ef']])}</defs><rect x="40" y="6" width="12" height="40" rx="5" fill="#aab4bb"/><path d="M46 10 L86 10 L86 26" stroke="#aab4bb" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M86 32 L86 46" stroke="#7cc8f0" stroke-width="6" stroke-dasharray="5 4"/><path d="M8 50 L132 50 L120 92 Q70 106 20 92Z" fill="url(#${g})" stroke="#aab4bb" stroke-width="4"/><rect x="60" y="94" width="20" height="24" fill="#aab4bb"/><circle cx="104" cy="66" r="9" fill="#fff" stroke="#7cc8f0" stroke-width="3"/><circle cx="118" cy="58" r="6" fill="#fff" stroke="#7cc8f0" stroke-width="3"/></svg>`; };
  T.art.box = () => { const g = uid(); return `<svg viewBox="0 0 140 120"><defs>${vol(g, '#5cc15a')}</defs><path d="M12 40 L128 40 L118 112 L22 112Z" fill="url(#${g})"/><path d="M4 30 L136 30 L130 46 L10 46Z" fill="#8fdc8c"/>${star(70, 78, 16, '#fff36b')}</svg>`; };

  /** Домик с фото в окошке */
  T.art.house = (color, photo) => {
    const id = uid(), w = uid(), r = uid();
    color = color || '#ff7a59';
    return `<svg viewBox="0 0 220 220"><defs>${lg(w, [[0, '#fffaf0'], [1, '#f6e6c8']])}${vol(r, color)}<clipPath id="p${id}"><circle cx="110" cy="128" r="40"/></clipPath></defs>`
      + groundShadow(110, 212, 96, 8)
      + `<rect x="150" y="22" width="22" height="44" rx="4" fill="#b5653e"/><rect x="146" y="16" width="30" height="10" rx="4" fill="#8f4e2e"/>`
      + `<rect x="32" y="84" width="156" height="124" rx="10" fill="url(#${w})"/>`
      + `<path d="M14 96 L110 18 L206 96 Q210 102 202 104 L18 104 Q10 102 14 96Z" fill="url(#${r})"/><path d="M40 86 L110 30 L180 86" stroke="#fff" stroke-width="4" fill="none" opacity=".35" stroke-linecap="round"/>`
      + `<circle cx="110" cy="128" r="46" fill="#fff" stroke="${shade(color, -.25)}" stroke-width="5"/>`
      + (photo ? `<image href="${T.esc(photo)}" x="70" y="88" width="80" height="80" preserveAspectRatio="xMidYMid slice" clip-path="url(#p${id})"/>` : `<circle cx="110" cy="128" r="40" fill="#cfe9f7"/><path d="M110 88 L110 168 M70 128 L150 128" stroke="#fff" stroke-width="5"/>`)
      + `<rect x="46" y="186" width="20" height="22" rx="4" fill="#5cc15a"/><circle cx="56" cy="184" r="8" fill="#ff6fae"/><rect x="154" y="186" width="20" height="22" rx="4" fill="#5cc15a"/><circle cx="164" cy="184" r="8" fill="#ffc93c"/>`
      + `</svg>`;
  };
  T.art.child = () => {
    const u = T.childPhotoUrl();
    if (u) return `<div class="photo round" style="width:100%;aspect-ratio:1"><img src="${T.esc(u)}"></div>`;
    const g = uid();
    return `<svg viewBox="0 0 100 120"><defs>${vol(g, '#4aa8ff')}</defs><rect x="24" y="58" width="52" height="46" rx="18" fill="url(#${g})"/><circle cx="50" cy="34" r="25" fill="#f6cfa8"/><path d="M25 30 Q50 0 75 30 Q64 18 50 20 Q36 18 25 30Z" fill="#7a4a2a"/>${glossyEye(41, 36, 3.6)}${glossyEye(59, 36, 3.6)}${smile(50, 46, 7)}<rect x="28" y="100" width="18" height="16" rx="6" fill="#55606e"/><rect x="54" y="100" width="18" height="16" rx="6" fill="#55606e"/></svg>`;
  };

  // ===================== СЦЕНА (элементы) =====================
  T.art.sun = () => { const g = uid(), h = uid(); return `<svg viewBox="0 0 200 200"><defs>${rg(h, [[0, '#fff3b0', .9], [.5, '#ffe27a', .35], [1, '#ffe27a', 0]])}${rg(g, [[0, '#fff6c2'], [.7, '#ffd23f'], [1, '#ffb81c']], .4, .4, .6)}</defs><circle cx="100" cy="100" r="98" fill="url(#${h})"/><g class="sun-rays">${Array.from({ length: 12 }, (_, i) => `<rect x="96" y="14" width="8" height="22" rx="4" fill="#ffd23f" opacity=".8" transform="rotate(${i * 30} 100 100)"/>`).join('')}</g><circle cx="100" cy="100" r="46" fill="url(#${g})"/>${face(100, 96, 'happy', 1.05, { gap: 14 })}</svg>`; };
  T.art.cloud = () => { const g = uid(); return `<svg viewBox="0 0 200 100"><defs>${lg(g, [[0, '#ffffff'], [1, '#e8f4fb']])}</defs><path d="M30 80 Q8 80 10 62 Q12 44 34 46 Q38 20 66 22 Q86 4 110 20 Q138 10 150 36 Q180 34 186 58 Q190 80 166 80Z" fill="url(#${g})"/></svg>`; };
  T.art.tree = () => { const g = uid(), t = uid(); return `<svg viewBox="0 0 120 160"><defs>${rg(g, [[0, '#9fe27c'], [.7, '#5cbc47'], [1, '#3f9a36']], .4, .3, .8)}${lg(t, [[0, '#a8713f'], [1, '#7d4f2a']], 0, 0, 1, 0)}</defs><path d="M54 90 L50 156 L72 156 L66 90Z" fill="url(#${t})"/><circle cx="60" cy="58" r="44" fill="url(#${g})"/><circle cx="34" cy="80" r="26" fill="url(#${g})"/><circle cx="86" cy="80" r="26" fill="url(#${g})"/><circle cx="42" cy="44" r="10" fill="#fff" opacity=".18"/><circle cx="74" cy="66" r="5" fill="#ff5a5a"/><circle cx="46" cy="86" r="5" fill="#ff5a5a"/><circle cx="90" cy="88" r="5" fill="#ff5a5a"/></svg>`; };
  T.art.moon = () => `<svg viewBox="0 0 100 100"><path d="M64 10 A40 40 0 1 0 90 70 A32 32 0 1 1 64 10Z" fill="#fff3b0"/><circle cx="40" cy="60" r="4" fill="#f3dc85"/></svg>`;
  T.art.garage = () => { const w = uid(), r = uid(), d = uid(); return `<svg viewBox="0 0 320 260"><defs>${lg(w, [[0, '#fff3dd'], [1, '#f2d9ad']])}${vol(r, '#e05a3a')}${lg(d, [[0, '#c3ccd2'], [1, '#98a3ab']])}</defs>` + groundShadow(160, 252, 150, 10)
    + `<rect x="18" y="74" width="284" height="178" rx="10" fill="url(#${w})"/><path d="M4 84 L160 4 L316 84 Q320 92 310 92 L10 92 Q0 92 4 84Z" fill="url(#${r})"/>`
    + `<rect x="50" y="104" width="220" height="148" rx="8" fill="#4b3b30"/>`
    + `<g class="garage-door"><rect x="50" y="104" width="220" height="148" rx="8" fill="url(#${d})"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="50" y="${110 + i * 24}" width="220" height="5" fill="#86919a" opacity=".7"/>`).join('')}<rect x="140" y="220" width="40" height="10" rx="5" fill="#6c757d"/></g>`
    + `<text x="160" y="64" text-anchor="middle" font-size="28" font-weight="900" fill="#fff" font-family="Nunito,sans-serif">ГАРАЖ</text></svg>`; };
  T.art.barn = () => { const w = uid(), r = uid(); return `<svg viewBox="0 0 320 280"><defs>${vol(w, '#e5484d')}${vol(r, '#9b2f33')}</defs>` + groundShadow(160, 272, 150, 10)
    + `<path d="M24 120 L60 60 L160 20 L260 60 L296 120 L296 270 L24 270Z" fill="url(#${w})"/>`
    + `<path d="M10 124 L58 52 L160 8 L262 52 L310 124" stroke="url(#${r})" stroke-width="18" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`
    + `<path d="M10 124 L58 52 L160 8 L262 52 L310 124" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round" opacity=".5"/>`
    + `<circle cx="160" cy="76" r="22" fill="#fff8ea" stroke="#fff" stroke-width="6"/><path d="M160 58 L160 94 M142 76 L178 76" stroke="#e5484d" stroke-width="4"/>`
    + `<rect x="92" y="140" width="136" height="130" fill="#fff8ea"/></svg>`; };
  T.art.trafficLight = state => {
    const on = { red: '#ff4d4d', yellow: '#ffcc33', green: '#3ddc84' }, off = '#3d4448';
    const g = uid();
    const lamp = (cy, k) => `<circle cx="60" cy="${cy}" r="30" fill="${state === k ? on[k] : off}"/>` + (state === k ? `<circle cx="60" cy="${cy}" r="44" fill="${on[k]}" opacity=".22"/><circle cx="52" cy="${cy - 9}" r="8" fill="#fff" opacity=".6"/>` : `<circle cx="52" cy="${cy - 9}" r="6" fill="#fff" opacity=".08"/>`);
    return `<svg viewBox="0 0 120 300"><defs>${lg(g, [[0, '#4b5257'], [1, '#2c3236']], 0, 0, 1, 0)}</defs><rect x="52" y="226" width="16" height="74" rx="4" fill="#6c757d"/><rect x="12" y="6" width="96" height="224" rx="32" fill="url(#${g})"/>`
      + lamp(56, 'red') + lamp(118, 'yellow') + lamp(180, 'green') + `</svg>`;
  };

  // ===================== ЗНАЧКИ =====================
  T.art.wheelToken = () => `<svg viewBox="-50 -50 100 100">${wheel(0, 0, 44)}</svg>`;
  T.art.nut = () => { const g = uid(); return `<svg viewBox="0 0 100 100"><defs>${lg(g, [[0, '#eef2f4'], [1, '#9aa4ab']], 0, 0, 1, 1)}</defs><path d="M50 6 L88 28 L88 72 L50 94 L12 72 L12 28Z" fill="url(#${g})" stroke="#7d878e" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="50" r="17" fill="#d7dde1" stroke="#7d878e" stroke-width="5"/></svg>`; };
  T.art.emptySlot = () => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" fill="none" stroke="#c9cfd6" stroke-width="6" stroke-dasharray="11 9"/></svg>`;
  T.art.check = () => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#43c15a" stroke="#fff" stroke-width="7"/><path d="M28 52 L44 68 L74 36" stroke="#fff" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  T.art.home = () => `<svg viewBox="0 0 100 100"><path d="M14 50 L50 18 L86 50" stroke="${INK}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 46 L26 84 Q26 88 30 88 L70 88 Q74 88 74 84 L74 46" fill="#ffc93c" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><rect x="42" y="60" width="16" height="28" rx="3" fill="${INK}"/></svg>`;
  T.art.next = () => `<svg viewBox="0 0 100 100"><path d="M20 50 L78 50 M56 26 L80 50 L56 74" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  T.art.prev = () => `<svg viewBox="0 0 100 100"><path d="M80 50 L22 50 M44 26 L20 50 L44 74" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  T.art.gear = () => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="16" fill="none" stroke="${INK}" stroke-width="9"/>${Array.from({ length: 8 }, (_, i) => `<rect x="45" y="8" width="10" height="18" rx="3" fill="${INK}" transform="rotate(${i * 45} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="28" fill="none" stroke="${INK}" stroke-width="8"/></svg>`;
  T.art.speaker = () => `<svg viewBox="0 0 100 100"><path d="M14 38 L34 38 L56 18 L56 82 L34 62 L14 62Z" fill="#ffc93c" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M68 34 Q80 50 68 66 M78 24 Q98 50 78 76" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`;
  T.art.play = () => `<svg viewBox="0 0 100 100"><path d="M32 20 Q32 14 38 17 L80 45 Q86 50 80 55 L38 83 Q32 86 32 80Z" fill="${INK}"/></svg>`;
  T.art.playWhite = () => `<svg viewBox="0 0 100 100"><path d="M34 20 Q34 14 40 17 L82 45 Q88 50 82 55 L40 83 Q34 86 34 80Z" fill="#fff"/></svg>`;
  T.art.pause = () => `<svg viewBox="0 0 100 100"><rect x="24" y="18" width="18" height="64" rx="6" fill="${INK}"/><rect x="58" y="18" width="18" height="64" rx="6" fill="${INK}"/></svg>`;
  T.art.replay = () => `<svg viewBox="0 0 100 100"><path d="M76 50 A26 26 0 1 1 64 28" stroke="${INK}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M56 14 L76 26 L58 42Z" fill="${INK}"/></svg>`;
  T.art.arrowDown = () => `<svg viewBox="0 0 90 110"><path d="M30 6 Q30 2 34 2 L56 2 Q60 2 60 6 L60 54 L80 54 Q86 54 82 60 L48 102 Q45 106 42 102 L8 60 Q4 54 10 54 L30 54Z" fill="#ffc93c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></svg>`;
  T.art.hand = () => `<svg viewBox="0 0 110 110"><path d="M40 12 Q40 4 48 4 Q56 4 56 12 L56 50 L60 50 Q60 42 67 42 Q74 42 74 50 L74 54 Q74 46 81 46 Q88 46 88 54 L88 58 Q88 52 94 52 Q100 52 100 60 L100 80 Q100 104 74 106 L58 106 Q44 106 34 92 L14 66 Q10 58 16 54 Q22 50 28 56 L40 70Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></svg>`;
  T.art.parcel = () => `<svg viewBox="0 0 100 90"><rect x="6" y="14" width="88" height="70" rx="10" fill="#dba367"/><rect x="6" y="14" width="88" height="20" rx="8" fill="#e9b97f"/><rect x="44" y="14" width="12" height="70" fill="#ffd166"/><path d="M50 14 Q34 0 30 12 Q34 20 50 14 Q66 0 70 12 Q66 20 50 14" fill="#ffd166" stroke="#e0aa2e" stroke-width="3"/></svg>`;
  T.art.wheat = () => `<svg viewBox="0 0 100 100"><path d="M50 96 L50 30" stroke="#d9a21b" stroke-width="5" stroke-linecap="round"/>${[0, 1, 2, 3].map(i => `<ellipse cx="40" cy="${36 + i * 13}" rx="9" ry="6" fill="#ffc93c" transform="rotate(-30 40 ${36 + i * 13})"/><ellipse cx="60" cy="${36 + i * 13}" rx="9" ry="6" fill="#ffc93c" transform="rotate(30 60 ${36 + i * 13})"/>`).join('')}<ellipse cx="50" cy="22" rx="7" ry="10" fill="#ffc93c"/></svg>`;
  T.art.plow = () => `<svg viewBox="0 0 100 100"><rect x="6" y="56" width="88" height="38" rx="12" fill="#b98a5a"/>${[0, 1, 2, 3].map(i => `<path d="M${16 + i * 22} 62 L${16 + i * 22} 88" stroke="#8a5f38" stroke-width="7" stroke-linecap="round"/>`).join('')}<path d="M24 50 L44 16 L56 16 L76 50" fill="#aab4bb" stroke="#6c757d" stroke-width="5" stroke-linejoin="round"/></svg>`;
  T.art.seeds = () => `<svg viewBox="0 0 100 100"><rect x="6" y="62" width="88" height="32" rx="12" fill="#b98a5a"/><path d="M30 60 Q30 40 44 36 Q44 52 30 60" fill="#5cc15a"/><path d="M70 60 Q70 34 54 30 Q54 50 70 60" fill="#5cc15a"/>${[20, 38, 56, 74].map(x => `<ellipse cx="${x + 4}" cy="78" rx="5" ry="3.5" fill="#f6e3a1"/>`).join('')}</svg>`;
  T.art.bale = () => `<svg viewBox="0 0 100 100"><circle cx="50" cy="56" r="38" fill="#f7da74" stroke="#dcb547" stroke-width="5"/><circle cx="50" cy="56" r="24" fill="none" stroke="#dcb547" stroke-width="4"/><circle cx="50" cy="56" r="10" fill="none" stroke="#dcb547" stroke-width="4"/></svg>`;
  T.art.tv = inner => `<svg viewBox="0 0 120 100"><path d="M44 6 L60 18 L76 6" stroke="#55606e" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="6" y="16" width="108" height="72" rx="18" fill="#55606e"/><rect x="14" y="24" width="92" height="56" rx="10" fill="#bfe9fb"/><path d="M14 62 Q40 52 60 60 Q84 70 106 58 L106 70 Q106 80 96 80 L24 80 Q14 80 14 70Z" fill="#7cc45a"/><circle cx="90" cy="38" r="8" fill="#ffd23f"/>${inner || ''}<path d="M34 88 L28 98 M86 88 L92 98" stroke="#55606e" stroke-width="6" stroke-linecap="round"/></svg>`;
  T.art.faceIcon = mood => { const g = uid(); return `<svg viewBox="0 0 100 100"><defs>${rg(g, [[0, '#fff1a8'], [1, '#ffc93c']], .4, .35, .7)}</defs><circle cx="50" cy="50" r="44" fill="url(#${g})"/>${face(50, 42, mood || 'happy', 1)}</svg>`; };
  T.art.calendar = () => `<svg viewBox="0 0 100 100"><rect x="8" y="14" width="84" height="78" rx="16" fill="#fff" stroke="#d7dde1" stroke-width="3"/><path d="M8 30 Q8 14 24 14 L76 14 Q92 14 92 30 L92 34 L8 34Z" fill="#ff6b5a"/><rect x="26" y="6" width="8" height="18" rx="4" fill="#55606e"/><rect x="66" y="6" width="8" height="18" rx="4" fill="#55606e"/>${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${20 + c * 24}" y="${44 + r * 16}" width="14" height="10" rx="3" fill="${r === 1 && c === 1 ? '#43c15a' : '#e3e8ec'}"/>`).join('')).join('')}</svg>`;
  T.art.talk = () => `<svg viewBox="0 0 100 100"><path d="M12 14 L88 14 Q96 14 96 22 L96 60 Q96 68 88 68 L44 68 L24 88 L28 68 L12 68 Q4 68 4 60 L4 22 Q4 14 12 14Z" fill="#fff" stroke="#d7dde1" stroke-width="3"/>${T.art.ball().replace(/<svg[^>]*>/, '<g transform="translate(30 17) scale(.4)">').replace('</svg>', '</g>')}</svg>`;
  T.art.who = () => `<svg viewBox="0 0 100 100"><g transform="translate(4 30) scale(.6)">${T.art.parcel().replace(/<\/?svg[^>]*>/g, '')}</g><circle cx="74" cy="34" r="18" fill="#f6cfa8"/><path d="M56 30 Q74 6 92 30 Q84 22 74 23 Q64 22 56 30Z" fill="#7a4a2a"/><path d="M50 94 Q74 50 98 94Z" fill="#4aa8ff"/>${glossyEye(68, 35, 2.6)}${glossyEye(80, 35, 2.6)}</svg>`;
  T.art.family = () => `<svg viewBox="0 0 120 100"><g transform="rotate(-8 34 54)"><rect x="8" y="22" width="52" height="62" rx="6" fill="#fff" stroke="#e3e8ec" stroke-width="2"/><rect x="14" y="28" width="40" height="40" rx="4" fill="#ffd6a5"/><circle cx="34" cy="44" r="9" fill="#f6cfa8"/><path d="M20 68 Q34 50 48 68Z" fill="#ff6b5a"/></g><g transform="rotate(7 84 52)"><rect x="58" y="16" width="54" height="64" rx="6" fill="#fff" stroke="#e3e8ec" stroke-width="2"/><rect x="64" y="22" width="42" height="42" rx="4" fill="#bde0fe"/><circle cx="85" cy="38" r="9" fill="#f6cfa8"/><path d="M70 64 Q85 46 100 64Z" fill="#4aa8ff"/></g><path d="M58 92 Q60 84 66 86 Q72 84 72 92 Q72 98 65 102 Q58 98 58 92Z" fill="#ff6fa1"/></svg>`;
  T.art.palette = () => `<svg viewBox="0 0 100 100"><path d="M50 8 Q92 8 94 46 Q96 70 72 66 Q58 64 62 80 Q64 94 46 92 Q8 88 8 50 Q8 8 50 8Z" fill="#fff4e0" stroke="#e8d2ad" stroke-width="3"/><circle cx="30" cy="38" r="9" fill="#e8453c"/><circle cx="50" cy="24" r="9" fill="#ffc61a"/><circle cx="72" cy="34" r="9" fill="#43b649"/><circle cx="28" cy="62" r="9" fill="#3d8bfd"/><circle cx="76" cy="50" r="5" fill="#9b6bff"/></svg>`;
  T.art.puzzle = () => `<svg viewBox="0 0 100 100"><path d="M10 20 L40 20 Q38 8 50 8 Q62 8 60 20 L90 20 L90 50 Q78 48 78 60 Q78 72 90 70 L90 92 L10 92 L10 70 Q22 72 22 60 Q22 48 10 50Z" fill="#4aa8ff"/><path d="M10 50 Q22 48 22 60 Q22 72 10 70 L10 92 L50 92 L50 56 L10 56Z" fill="#ffc93c" opacity=".95"/><path d="M50 56 L90 56 L90 70 Q78 72 78 60 Q78 50 90 50 L90 56" fill="none"/></svg>`;
  T.art.washIcon = () => `<svg viewBox="0 0 100 100"><g transform="translate(6 34) scale(.27)">${T.art.tractor({ noSmoke: true }).replace(/<\/?svg[^>]*>/g, '')}</g>${[[20, 24, 10], [40, 14, 7], [62, 22, 11], [82, 16, 6], [76, 36, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e8f7ff" stroke="#7cc8f0" stroke-width="3"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .25}" fill="#fff"/>`).join('')}</svg>`;
  T.art.peek = () => `<svg viewBox="0 0 100 100"><rect x="14" y="30" width="72" height="64" rx="6" fill="#e5484d"/><path d="M6 36 L50 6 L94 36" stroke="#9b2f33" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="28" y="46" width="44" height="48" fill="#4b3b30"/><rect x="28" y="46" width="20" height="48" fill="#fff8ea" transform="skewY(-8) translate(0 5)"/>${glossyEye(58, 64, 4)}${glossyEye(68, 64, 4)}</svg>`;
  T.art.lesson = () => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#fff" opacity=".25"/><path d="M38 28 Q38 22 44 25 L74 45 Q80 50 74 55 L44 75 Q38 78 38 72Z" fill="#fff"/></svg>`;
  T.art.animalsIcon = () => `<svg viewBox="0 0 210 220">${ANIMAL_ART.dog()}</svg>`;
})(window.T);
