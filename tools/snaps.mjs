// Заранее рисует значки 3D-моделей и фоны экранов в assets/snaps, чтобы на планшете они появлялись сразу.
// Запуск из папки игры:  node tools/snaps.mjs [bg|icons]     (нужен установленный Chrome; интернет не нужен)
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'assets/snaps'), only = process.argv[2];
const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p));
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.glb': 'model/gltf-binary', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (p === '/sw.js' || p.startsWith('/assets/snaps') || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'snaps-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + prof, '--no-first-run', '--mute-audio', '--enable-gpu', 'about:blank'], { stdio: 'ignore' });
let dbg = 0; for (let i = 0; i < 80 && !dbg; i++) { try { dbg = +fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch (e) { await sleep(200); } }
const page = (await (await fetch(`http://127.0.0.1:${dbg}/json`)).json()).find(x => x.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let n = 0; const pend = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if (pend[d.id]) { pend[d.id](d); delete pend[d.id]; } };
const send = (method, params = {}) => new Promise(r => { pend[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'eval'); return r.result.result.value; };
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1000, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `http://localhost:${srv.address().port}/index.html` }); await sleep(2500);
await ev(`(async()=>{T.settings.profileDone=true;T.say=async()=>{};T.speak=async()=>{};await document.fonts.load('900 98px Nunito','АБВ');await document.fonts.load('900 98px Nunito','A')})()`);
const idxFile = path.join(OUT, 'index.json'), old = fs.existsSync(idxFile) ? JSON.parse(fs.readFileSync(idxFile, 'utf8')) : {}, idx = {};
const keep = pre => { for (const k in old) if (k.startsWith('bg|') === pre) idx[k] = old[k]; };

if (only !== 'icons') {
  await ev(`(()=>{const s=document.createElement('style');s.textContent='#stage,#btnHome,#btnNext,#tokenBar,#btnParent,#host,#hostTap,#hostBubble,#live3d,#veil,#rotate{display:none!important}#world3d{filter:blur(2.2px) saturate(1.05);transform:scale(1.02)}';document.head.append(s)})()`);
  for (const [id, [place, night, cam]] of Object.entries(await ev('T.BACKDROPS'))) {
    await ev(`(async()=>{window.__c&&__c.kill();window.__c=new T.Ctx();const st=await T.Stage.open(__c,'${place}',{cam:${JSON.stringify(cam || { y: 4.4, z: 14.2, ly: 2.1 })}});st.sway=0;${night ? 'st.setNight&&st.setNight(1,true);st.night=st.nightTo=1;st.sky(true);' : ''}await T.sleep(700)})()`);
    const r = await send('Page.captureScreenshot', { format: 'webp', quality: 82 }), f = 'bg-' + id + '.webp';
    fs.writeFileSync(path.join(OUT, f), Buffer.from(r.result.data, 'base64')); idx['bg|' + id] = f;
  }
} else keep(true);

if (only !== 'bg') {
  // всё, что игра просит сама (обходим экраны), плюс каждая модель и цвета машинок
  await ev(`(async()=>{T.app.checkpoint=async()=>{};for(const s of Object.keys(T.sections)){if(['reward','goodnight','lessonStep','lessonDone','choose','splash'].includes(s))continue;try{T.app.go(s,{id:'learn'});}catch(e){}await T.sleep(1500);}for(const w of T.WORLDS){T.app.go('world',{id:w.id});await T.sleep(900);}T.app.go('choose');await T.sleep(700)})()`).catch(e => console.warn('crawl', e.message));
  const keys = await ev(`(()=>{const k=new Set(T.g3d.snapKeys());const add=(id,o)=>k.add(T.g3d.snapKey(id,o));Object.keys(T.M3D).forEach(i=>add(i));(T.CAR_COLORS||[]).forEach(c=>T.COLORABLE.forEach(i=>add(i,{color:c.id||c})));
    T.puzzlePics().forEach(p=>add(p.m,{px:512,decorate:p.d}));return [...k]})()`);
  let bytes = 0, bad = [];
  const uniq = [...new Set([...keys, ...Object.keys(old).filter(k => !k.startsWith('bg|'))])];   // обход экранов случайный, поэтому прежние ключи тоже оставляем
  for (let i = 0; i < uniq.length; i += 12) {
    const part = uniq.slice(i, i + 12);
    const res = await ev(`Promise.all(${JSON.stringify(part)}.map(async k=>{const [id,color,yaw,anim,px,decorate]=k.split('|');if(!T.M3D[id])return null;const u=await T.g3d.snap(id,{color:color||undefined,yaw:yaw===''?undefined:+yaw,anim:anim||undefined,px:+px,decorate:decorate||undefined});if(!u)return null;const b=new Uint8Array(await (await fetch(u)).arrayBuffer());let s='';for(const x of b)s+=String.fromCharCode(x);return btoa(s)}))`);
    part.forEach((k, j) => { if (!res[j]) { bad.push(k); return; } const f = k.replace(/\|/g, '_').replace(/[^\w.-]/g, '').replace(/_+$/, '') + '.webp', b = Buffer.from(res[j], 'base64'); fs.writeFileSync(path.join(OUT, f), b); idx[k] = f; bytes += b.length; });
  }
  console.log('icons', uniq.length - bad.length, (bytes / 1048576).toFixed(2) + ' MB', bad.length ? 'no picture: ' + bad.join(' ') : '');
} else keep(false);
fs.writeFileSync(idxFile, JSON.stringify(idx));
const used = new Set([...Object.values(idx), 'index.json']), extra = fs.readdirSync(OUT).filter(f => !used.has(f));
console.log('files', used.size, 'not in index:', extra.length ? extra.join(' ') : 0);
ws.close(); chrome.kill(); srv.close(); process.exit(0);
