/* Тракторёнок — утилиты: DOM, звук, речь */
window.T = window.T || {};
(function (T) {
  'use strict';

  // ---------- DOM ----------
  T.$ = (s, r) => (r || document).querySelector(s);
  T.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /** el('div', {class:'x', onclick: fn, html:'<b>'}, child1, 'text') */
  T.el = function (tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        const v = attrs[k];
        if (v == null || v === false) continue;
        if (k === 'class') e.className = v;
        else if (k === 'html') e.innerHTML = v;
        else if (k === 'text') e.textContent = v;
        else if (k === 'style' && typeof v === 'object') { for (const sk in v) { if (sk.startsWith('--')) e.style.setProperty(sk, v[sk]); else e.style[sk] = v[sk]; } }
        else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
        else e.setAttribute(k, v === true ? '' : v);
      }
    }
    for (const k of kids.flat()) {
      if (k == null || k === false) continue;
      e.appendChild(typeof k === 'string' || typeof k === 'number' ? document.createTextNode(String(k)) : k);
    }
    return e;
  };

  T.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  T.sleep = ms => new Promise(r => setTimeout(r, ms));
  T.rand = (a, b) => a + Math.random() * (b - a);
  T.randInt = (a, b) => Math.floor(T.rand(a, b + 1));
  T.pick = arr => arr[Math.floor(Math.random() * arr.length)];
  T.shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  T.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  T.today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  T.lessMotion = () => !!(T.settings && T.settings.lessMotion);

  /** Исключение для прерывания раздела при уходе с экрана */
  T.Abort = class Abort extends Error { constructor() { super('abort'); this.isAbort = true; } };

  /** Контекст раздела: всё асинхронное ждём через ctx.w(), чтобы выход с экрана всё останавливал. */
  T.Ctx = class Ctx {
    constructor() {
      this.alive = true;
      this.cleanups = [];
      this._p = new Promise((_, rej) => { this._rej = rej; });
      this._p.catch(() => {});
    }
    w(p) { if (!this.alive) return Promise.reject(new T.Abort()); return Promise.race([p, this._p]); }
    sleep(ms) { return this.w(T.sleep(ms)); }
    onKill(fn) { this.cleanups.push(fn); }
    timeout(fn, ms) { const id = setTimeout(() => { if (this.alive) fn(); }, ms); this.onKill(() => clearTimeout(id)); return id; }
    interval(fn, ms) { const id = setInterval(() => { if (this.alive) fn(); }, ms); this.onKill(() => clearInterval(id)); return id; }
    kill() {
      if (!this.alive) return;
      this.alive = false;
      this._rej(new T.Abort());
      for (const f of this.cleanups) { try { f(); } catch (e) { console.warn(e); } }
      this.cleanups = [];
    }
  };

  // ---------- Звук (синтез, без файлов, мягкий) ----------
  let actx = null, master = null;
  function ac() {
    if (!actx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      actx = new C();
      master = actx.createGain();
      master.gain.value = 0.9;
      // мягкий лимитер, чтобы не было резких пиков
      const comp = actx.createDynamicsCompressor();
      comp.threshold.value = -18; comp.ratio.value = 6;
      master.connect(comp); comp.connect(actx.destination);
    }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  T.unlockAudio = () => { ac(); if (T.preloadSfx) T.preloadSfx(); try { if ('speechSynthesis' in window) speechSynthesis.getVoices(); } catch (e) {} };

  const vol = kind => {
    const v = (T.settings && T.settings.vol) || { music: .25, sfx: .6, voice: 1 };
    return v[kind] == null ? 1 : v[kind];
  };

  function tone(freq, dur, opts) {
    const c = ac(); if (!c) return;
    opts = opts || {};
    const g0 = (opts.gain == null ? 0.18 : opts.gain) * vol(opts.kind || 'sfx');
    if (g0 <= 0.0001) return;
    const t = c.currentTime + (opts.when || 0);
    const o = c.createOscillator(); const g = c.createGain();
    o.type = opts.type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (opts.slide) o.frequency.exponentialRampToValueAtTime(opts.slide, t + dur);
    const a = opts.attack || 0.02;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(g0, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let out = g;
    if (opts.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = opts.lp; g.connect(f); out = f; }
    o.connect(g); out.connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  let nbuf = null;
  const noiseBuf = c => { if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return nbuf; };
  /** Мягкий шорох: f0→f1 — движение фильтра */
  function noise(dur, o) {
    const c = ac(); if (!c) return; const g0 = (o.gain || .1) * vol('sfx'); if (g0 <= 0.0001) return;
    const t = c.currentTime + (o.when || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf(c); s.loop = true; f.type = 'bandpass'; f.Q.value = o.q || .8; f.frequency.setValueAtTime(o.f0 || 900, t); f.frequency.exponentialRampToValueAtTime(o.f1 || o.f0 || 900, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(g0, t + (o.attack || dur * .3)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + .05);
  }

  // ---------- Записанные звуки (assets/sfx/*.ogg, Kenney CC0); синтез — запасной вариант ----------
  const buffers = {}, loading = {};
  function loadSample(name) {
    if (buffers[name] || loading[name]) return loading[name];
    const c = ac(); if (!c || !/^https?:|^capacitor:/.test(location.protocol)) return null;
    loading[name] = fetch('assets/sfx/' + name + '.ogg').then(r => r.ok ? r.arrayBuffer() : Promise.reject())
      .then(b => new Promise((res, rej) => c.decodeAudioData(b, res, rej))).then(buf => { buffers[name] = buf; return buf; }).catch(() => null);
    return loading[name];
  }
  T.preloadSfx = function () {
    ['tap', 'pop', 'drop', 'open', 'close', 'token', 'ok', 'sparkle', 'pluck', 'knock', 'door', 'snap', 'soft', 'bell', 'tink', 'step',
      'win_pizzi00', 'win_pizzi01', 'win_pizzi03', 'win_pizzi05', 'win_pizzi08', 'win_steel01', 'win_steel04', 'win_steel07', 'win_steel10', 'fanfare'].forEach(loadSample);
  };
  /** Проиграть записанный звук; false — если его нет (тогда звучит синтез) */
  T.sample = function (name, o) {
    o = o || {};
    const c = ac(); const b = buffers[name];
    if (!c || !b) { loadSample(name); return false; }
    const v = vol(o.kind || 'sfx') * (o.gain == null ? 0.8 : o.gain); if (v <= 0.001) return true;
    const src = c.createBufferSource(); src.buffer = b; src.playbackRate.value = o.rate || 1;
    const g = c.createGain(); g.gain.value = v; src.connect(g); g.connect(master);
    src.start(c.currentTime + (o.when || 0));
    return true;
  };
  const S = (name, o) => T.sample(name, o);

  T.sfx = {
    /** Мягкая сирена: kind = fire | amb | police */
    siren(kind) {
      const seq = kind === 'police' ? [[660, 880], [880, 660], [660, 880], [880, 660]] : kind === 'amb' ? [[740, 740], [560, 560], [740, 740], [560, 560]] : [[520, 820], [820, 520], [520, 820]];
      seq.forEach(([a, b], i) => tone(a, .36, { type: 'triangle', gain: .07, when: i * .38, slide: b, lp: 1800, attack: .05 }));
    },
    horn() { tone(392, .22, { type: 'square', gain: .05, lp: 1200 }); tone(392, .3, { type: 'square', gain: .05, lp: 1200, when: .3 }); },
    honk() { tone(196, .5, { type: 'sawtooth', gain: .05, lp: 700 }); tone(247, .5, { type: 'sawtooth', gain: .04, lp: 700 }); },
    munch() { for (let i = 0; i < 3; i++) if (!S('snap', { gain: .35, rate: 1.4 + i * .1, when: i * .18 })) tone(300, .06, { type: 'triangle', gain: .08, when: i * .18 }); },
    pop() { if (!S('pop', { gain: .7 })) tone(660, .12, { type: 'sine', gain: .15, slide: 880 }); },
    click() { if (!S('tap', { gain: .6 })) tone(520, .07, { type: 'triangle', gain: .08 }); },
    open() { if (!S('open', { gain: .55 })) tone(500, .2, { type: 'sine', gain: .08, slide: 800 }); },
    drop() { if (!S('drop', { gain: .7 })) tone(400, .1, { type: 'sine', gain: .1 }); },
    win() { if (!S(T.pick(['win_pizzi00', 'win_pizzi01', 'win_pizzi03', 'win_pizzi05', 'win_pizzi08']), { gain: .55, kind: 'music' })) T.sfx.yay(); },
    bigWin() { if (!S(T.pick(['win_steel01', 'win_steel04', 'win_steel07', 'win_steel10']), { gain: .6, kind: 'music' })) T.sfx.tada(); },
    sparkleS() { S('sparkle', { gain: .35 }); },
    step() { S('step', { gain: .4, rate: T.rand(.9, 1.15) }); },
    /** «бип-бип» — мягкий клаксон */
    beep() {
      tone(392, .22, { type: 'triangle', gain: .16, lp: 1500 }); tone(494, .22, { type: 'triangle', gain: .1, lp: 1500 });
      tone(392, .22, { type: 'triangle', gain: .16, lp: 1500, when: .32 }); tone(494, .22, { type: 'triangle', gain: .1, lp: 1500, when: .32 });
    },
    /** короткое урчание мотора */
    engine(dur) {
      dur = dur || 1.2;
      const c = ac(); if (!c) return;
      const g0 = .12 * vol('sfx'); if (g0 <= 0.0001) return;
      const t = c.currentTime;
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 55;
      const lfo = c.createOscillator(); lfo.frequency.value = 9; const lg = c.createGain(); lg.gain.value = 10;
      lfo.connect(lg); lg.connect(o.frequency);
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380;
      const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(g0, t + .2); g.gain.setValueAtTime(g0, t + dur - .3); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(f); f.connect(g); g.connect(master);
      o.start(t); lfo.start(t); o.stop(t + dur + .05); lfo.stop(t + dur + .05);
    },
    /** непрерывный мотор: возвращает {set(speed0..1), stop()} */
    engineLoop() {
      const c = ac(); if (!c) return { set() {}, stop() {} };
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 50;
      const lfo = c.createOscillator(); lfo.frequency.value = 8; const lg = c.createGain(); lg.gain.value = 8;
      lfo.connect(lg); lg.connect(o.frequency);
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320;
      const g = c.createGain(); g.gain.value = 0.0001;
      o.connect(f); f.connect(g); g.connect(master); o.start(); lfo.start();
      let stopped = false;
      return {
        set(sp) {
          if (stopped) return;
          const t = c.currentTime; const v = vol('sfx');
          g.gain.setTargetAtTime(Math.max(0.0001, (0.03 + sp * 0.08) * v), t, .15);
          o.frequency.setTargetAtTime(48 + sp * 30, t, .2); lfo.frequency.setTargetAtTime(7 + sp * 6, t, .2);
        },
        stop() { if (stopped) return; stopped = true; const t = c.currentTime; g.gain.setTargetAtTime(0.0001, t, .1); o.stop(t + .5); lfo.stop(t + .5); }
      };
    },
    /** «ура!» — мягкое восходящее арпеджио */
    yay() { if (S(T.pick(['win_pizzi00', 'win_pizzi01', 'win_pizzi03', 'win_pizzi05', 'win_pizzi08']), { gain: .55, kind: 'music' })) return; [523, 659, 784, 1046].forEach((f, i) => tone(f, .35, { type: 'triangle', gain: .12, when: i * .11, lp: 2500 })); },
    /** нейтральный звук ошибки — без «грустных» интонаций */
    neutral() { tone(440, .25, { type: 'sine', gain: .09 }); },
    think() { tone(392, .18, { type: 'sine', gain: .07 }); tone(440, .18, { type: 'sine', gain: .07, when: .22 }); },
    token() { if (!S('token', { gain: .6 })) { tone(880, .15, { type: 'triangle', gain: .1 }); tone(1175, .25, { type: 'triangle', gain: .1, when: .1 }); } },
    chime() { if (S('sparkle', { gain: .5 })) return; [784, 988, 1175].forEach((f, i) => tone(f, .6, { type: 'sine', gain: .08, when: i * .18 })); },
    whoosh() { tone(300, .4, { type: 'sine', gain: .06, slide: 600 }); },
    bubble() { tone(T.rand(500, 900), .1, { type: 'sine', gain: .06, slide: T.rand(900, 1300) }); },
    sleep() { [523, 440, 392, 330].forEach((f, i) => tone(f, .6, { type: 'sine', gain: .08, when: i * .35 })); },
    /** «тук-тук» в дверь */
    knock() { if (S('knock', { gain: 1 })) { S('knock', { gain: 1, when: .28 }); return; } [0, .28].forEach(w => { tone(180, .12, { type: 'triangle', gain: .22, when: w, lp: 900 }); tone(120, .14, { type: 'sine', gain: .18, when: w }); }); },
    /** короткий упругий «бульк» — касание героя */
    boingSoft() { const f = T.pick([330, 370, 415, 494]); tone(f, .22, { type: 'sine', gain: .1, slide: f * 1.55 }); },
    /** отсчёт перед съёмкой: 3, 2, 1 */
    tick(n) { if (!S('tink', { gain: .5, rate: 1.3 - n * .12 })) tone(700 - n * 80, .12, { type: 'triangle', gain: .12 }); },
    /** киношная хлопушка */
    clap() { noise(.09, { f0: 1800, f1: 900, gain: .5, attack: .004 }); tone(210, .1, { type: 'triangle', gain: .16, lp: 900 }); },
    fanfare() { if (!S('fanfare', { gain: .6, kind: 'music' })) T.sfx.tada(); },
    /** тихий выдох */
    exhale() { noise(3.2, { f0: 620, f1: 260, gain: .07, q: .5, attack: .5 }); },
    curtain() { noise(1.1, { f0: 300, f1: 1300, gain: .16, q: .6 }); },
    pageTurn() { noise(.34, { f0: 900, f1: 3400, gain: .16, q: .7 }); noise(.2, { f0: 2600, f1: 1200, gain: .08, when: .22 }); },
    /** нота колокольчика (музыкальная полянка): номер ступени пентатоники */
    note(i, kind) {
      const f = 261.63 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][((i % 10) + 10) % 10] / 12);
      if (kind === 'drum') { tone(150, .22, { type: 'sine', gain: .3, slide: 62, attack: .004 }); noise(.05, { f0: 500, gain: .16, attack: .003 }); return; }
      if (kind === 'shaker') { noise(.09, { f0: 6200, gain: .2, q: .5, attack: .008 }); return; }
      if (kind === 'flute') { tone(f * 2, .5, { type: 'sine', gain: .13, attack: .06 }); tone(f * 4, .4, { type: 'sine', gain: .02, attack: .06 }); return; }
      tone(f * 2, .9, { type: 'sine', gain: .17, attack: .004 }); tone(f * 6.2, .22, { type: 'sine', gain: .035, attack: .003 });
    },
    /** шорох фломастера: {set(скорость 0..1), stop()} */
    pencil() {
      const c = ac(); if (!c || vol('sfx') <= .01) return { set() {}, stop() {} };
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = noiseBuf(c); s.loop = true; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .7; g.gain.value = .0001; s.connect(f); f.connect(g); g.connect(master); s.start(); let on = true;
      return { set(k) { if (!on) return; const t = c.currentTime; g.gain.setTargetAtTime(Math.max(.0001, k * .075 * vol('sfx')), t, .04); f.frequency.setTargetAtTime(1200 + k * 1300, t, .05); }, stop() { if (!on) return; on = false; g.gain.setTargetAtTime(.0001, c.currentTime, .05); s.stop(c.currentTime + .3); } };
    },
    boing() { tone(220, .5, { type: 'sine', gain: .12, slide: 520 }); },
    door() { if (S('door', { gain: .6 })) return; tone(300, .6, { type: 'triangle', gain: .05, slide: 180, lp: 800 }); },
    snap() { if (S('snap', { gain: .7 })) return; tone(760, .08, { type: 'triangle', gain: .12 }); tone(1140, .12, { type: 'sine', gain: .08, when: .06 }); },
    tada() { if (T.sfx.bigWinOnce()) return; [523, 659, 784].forEach((f, i) => tone(f, .18, { type: 'triangle', gain: .11, when: i * .09, lp: 2600 })); tone(1046, .7, { type: 'triangle', gain: .12, when: .3, lp: 2600 }); tone(784, .7, { type: 'sine', gain: .08, when: .3 }); },
    bigWinOnce() { return S(T.pick(['win_steel01', 'win_steel04', 'win_steel07', 'win_steel10']), { gain: .6, kind: 'music' }); },
    get ctx() { return ac(); }
  };

  // ---------- Тихая фоновая музыка (пентатоника) ----------
  let musicTimer = null;
  T.music = {
    start() {
      if (musicTimer || vol('music') <= 0.01) return;
      const notes = [392, 440, 523, 587, 659, 784];
      let i = 0;
      musicTimer = setInterval(() => {
        if (vol('music') <= 0.01) return;
        const f = notes[(i * 3 + (i % 4)) % notes.length]; i++;
        tone(f, 1.1, { type: 'sine', gain: .05, kind: 'music', attack: .15 });
        if (i % 4 === 0) tone(f / 2, 1.6, { type: 'sine', gain: .04, kind: 'music', attack: .2 });
      }, 700);
    },
    stop() { clearInterval(musicTimer); musicTimer = null; }
  };

  // ---------- Речь ----------
  let curAudio = null;
  let ruVoice = null;
  /** Оценка качества голоса: нейросетевые (Natural/Online/Neural), Google и т.п. — лучше */
  function voiceScore(v) {
    let s = 0;
    if (/natural|neural|online/i.test(v.name)) s += 100;
    if (/google/i.test(v.name)) s += 60;
    if (/svetlana|dariya|milena|katya|alena|anna|irina|жен|female/i.test(v.name)) s += 20;
    if (/enhanced|premium|siri/i.test(v.name)) s += 40;
    if (/pavel|dmitry|yuri|male/i.test(v.name) && !/female/i.test(v.name)) s -= 10;
    return s;
  }
  T.ruVoices = function () {
    if (!('speechSynthesis' in window)) return [];
    return speechSynthesis.getVoices().filter(v => /^ru/i.test(v.lang)).sort((a, b) => voiceScore(b) - voiceScore(a));
  };
  const FEMALE = /svetlana|dariya|milena|katya|alena|anna|irina|elena|tatyana|female|жен|-ruc-|-rue-|-rub-/i;
  const MALE = /dmitry|pavel|yuri|maxim|denis|ruslan|male|муж|-rud-|-ruf-/i;
  T.voiceGender = v => (MALE.test(v.name) && !/female/i.test(v.name)) ? 'm' : FEMALE.test(v.name) ? 'f' : '?';
  function pickVoice() {
    const vs = T.ruVoices();
    const want = T.settings && T.settings.voiceName;
    if (want) { const v = vs.find(x => x.name === want); if (v) return (ruVoice = v); }
    const host = (T.settings && T.settings.host) || 'girl';
    const g = host === 'boy' ? 'm' : 'f';
    const best = vs[0] || null;
    const same = vs.filter(v => T.voiceGender(v) === g).sort((a, b) => voiceScore(b) - voiceScore(a))[0];
    // свой пол, если качество не сильно хуже лучшего
    ruVoice = same && (!best || voiceScore(same) >= voiceScore(best) - 60) ? same : best;
    return ruVoice;
  }
  T.pickVoice = function () { if (T.resetNativeVoice) T.resetNativeVoice(); return pickVoice(); };
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

  // ---------- Готовая озвучка: assets/voice/index.json {"фраза": "файл.mp3"} ----------
  let phrases = {};
  const norm = s => String(s).toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]+/g, ' ').trim();
  T.loadPhrases = async function () {
    phrases = {};
    const host = (T.settings && T.settings.host) || 'girl';
    for (const dir of ['assets/voice/', 'assets/voice/' + host + '/']) {
      try {
        const r = await fetch(dir + 'index.json');
        if (!r.ok) continue;
        const j = await r.json();
        for (const k in j) phrases[norm(k)] = dir + j[k];
      } catch (e) { /* нет озвучки — используем синтез */ }
    }
  };
  T.phraseUrl = text => phrases[norm(text)] || null;

  T.stopAudio = function () {
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
    try { const C = window.Capacitor; if (C && C.Plugins && C.Plugins.TextToSpeech) C.Plugins.TextToSpeech.stop(); } catch (e) {}
    if (curAudio) { try { curAudio.pause(); } catch (e) {} curAudio = null; }
  };

  /** Синтез речи. Возвращает промис, который точно разрешится (даже если речи нет). */
  /** Подписка на речь ведущего: T.onSpeech(fn(text|null)) */
  const speechSubs = [];
  T.onSpeech = fn => speechSubs.push(fn);
  const emitSpeech = t => speechSubs.forEach(f => { try { f(t); } catch (e) {} });
  let sayId = 0;
  T.say = function (text, opts) {
    opts = opts || {};
    const id = ++sayId;
    if (text && !opts.silentHost) emitSpeech(text);
    const end = () => { if (id === sayId) emitSpeech(null); };
    // записанная фраза целиком, или все её предложения по отдельности (иначе — синтез целиком, чтобы голоса не смешивались)
    let recs = null;
    if (text && !opts.pitch) {
      const whole = T.phraseUrl(text);
      if (whole) recs = [whole];
      else {
        const parts = String(text).split(/(?<=[!?.…])\s+/).filter(Boolean);
        const urls = parts.map(s => T.phraseUrl(s));
        if (parts.length > 1 && urls.every(Boolean)) recs = urls;
      }
    }
    const playAll = async () => { for (const u of recs) { if (id !== sayId) return true; if (!(await T.playUrl(u))) return false; } return true; };
    const p = recs ? playAll().then(ok => ok ? undefined : sayTTS(text, opts)) : sayTTS(text, opts);
    return p.then(end, end);
  };
  // В APK (Android WebView) нет speechSynthesis — говорим через системный голос Android (офлайн)
  const nativeTTS = () => { const C = window.Capacitor; return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.TextToSpeech; };
  let nativeVoice;  // индекс русского голоса нужного пола (или null)
  async function pickNativeVoice(tts) {
    if (nativeVoice !== undefined) return nativeVoice;
    nativeVoice = null;
    try {
      const { voices } = await tts.getSupportedVoices();
      const ru = (voices || []).map((v, i) => Object.assign({ i }, v)).filter(v => /^ru/i.test(v.lang || ''));
      const host = (T.settings && T.settings.host) || 'girl';
      // у голосов Google в имени бывает «#male»/«#female» или коды: rud/ruf — мужские, ruc/rue — женские
      const male = v => /#male|-rud-|-ruf-|dmitr|pavel|yuri|(^|[^e])male/i.test(v.name + ' ' + v.voiceURI) && !/female/i.test(v.name + ' ' + v.voiceURI);
      const local = v => v.localService !== false;
      const want = ru.filter(v => (host === 'boy') === male(v));
      const pick = want.find(local) || want[0] || ru.find(local) || ru[0];
      if (pick) nativeVoice = pick.i;
    } catch (e) {}
    return nativeVoice;
  }
  T.resetNativeVoice = () => { nativeVoice = undefined; };
  function sayNative(tts, text, opts) {
    return new Promise(async resolve => {
      const maxMs = 2500 + text.length * 140;
      let done = false; const fin = () => { if (!done) { done = true; resolve(); } };
      setTimeout(fin, maxMs);
      try {
        const host = (T.settings && T.settings.host) || 'girl';
        const v = await pickNativeVoice(tts);
        const o = { text, lang: 'ru-RU', rate: opts.rate || (T.settings && T.settings.voiceRate) || 0.95, pitch: opts.pitch || (host === 'boy' ? 1.12 : 1.1), volume: vol('voice'), category: 'playback' };
        if (v != null) o.voice = v;
        try { await tts.stop(); } catch (e) {}
        await tts.speak(o);
      } catch (e) {}
      fin();
    });
  }
  function sayTTS(text, opts) {
    const tts = text && vol('voice') > 0.01 && nativeTTS();
    if (tts) return sayNative(tts, text, opts);
    return new Promise(resolve => {
      if (!text) return resolve();
      const maxMs = 1500 + text.length * 110;
      let done = false;
      const fin = () => { if (!done) { done = true; resolve(); } };
      if (!('speechSynthesis' in window) || vol('voice') <= 0.01) { setTimeout(fin, Math.min(maxMs, 400 + text.length * 60)); return; }
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ru-RU'; if (ruVoice || pickVoice()) u.voice = ruVoice;
        const natural = ruVoice && voiceScore(ruVoice) >= 60;
        const host = (T.settings && T.settings.host) || 'girl';
        u.rate = opts.rate || (T.settings && T.settings.voiceRate) || (natural ? 0.95 : 0.9);
        // ведущий — ребёнок: голос чуть выше
        u.pitch = opts.pitch || (host === 'boy' ? 1.12 : 1.1);
        u.volume = vol('voice');
        u.onend = fin; u.onerror = fin;
        speechSynthesis.speak(u);
      } catch (e) { fin(); }
      setTimeout(fin, maxMs);
    });
  }

  /** Проигрывает аудио (URL). Промис разрешается по окончании или ошибке. */
  T.playUrl = function (url) {
    return new Promise(resolve => {
      if (!url) return resolve(false);
      T.stopAudio();
      const a = new Audio(url); curAudio = a;
      a.volume = Math.min(1, vol('voice'));
      let done = false;
      const fin = ok => { if (!done) { done = true; resolve(ok); } };
      a.onended = () => fin(true); a.onerror = () => fin(false); a.onpause = () => { if (!a.ended) fin(true); };
      a.play().catch(() => fin(false));
      setTimeout(() => fin(true), 20000);
    });
  };

  /** Голос родственника, если записан, иначе синтез речи. */
  T.speak = async function (url, fallbackText, opts) {
    if (url) { const ok = await T.playUrl(url); if (ok) return; }
    await T.say(fallbackText, opts);
  };

  // ---------- Картинки ----------
  /** Уменьшает фото до maxSide и возвращает JPEG Blob */
  T.downscale = function (file, maxSide) {
    maxSide = maxSide || 1024;
    return new Promise(resolve => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, maxSide / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(b => resolve(b || file), 'image/jpeg', 0.86);
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  };

  // T.sparkle и T.confetti — в js/fx.js (частицы на одном холсте)

  /** Перезапуск CSS-анимации класса */
  T.replay = function (node, cls, ms) {
    if (!node) return;
    node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls);
    setTimeout(() => node.classList.remove(cls), ms || 1000);
  };

  /** Кнопка «зажми и держи» (для взрослых) */
  T.holdButton = function (node, ms, onDone) {
    let t = null;
    const start = e => { e.preventDefault(); node.classList.add('holding'); t = setTimeout(() => { node.classList.remove('holding'); onDone(); }, ms); };
    const stop = () => { node.classList.remove('holding'); clearTimeout(t); };
    node.addEventListener('pointerdown', start);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => node.addEventListener(ev, stop));
  };

  /** Скачать файл */
  T.download = function (name, data, type) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: type || 'text/plain;charset=utf-8' });
    const a = T.el('a', { href: URL.createObjectURL(blob), download: name });
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  };
})(window.T);
