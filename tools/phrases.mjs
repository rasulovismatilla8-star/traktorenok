// Собирает все фразы, которые произносит ведущий, в tools/phrases.json. Запуск из папки игры: node tools/phrases.mjs
// 1) строки из кода; 2) фразы, которые игры составляют на ходу; 3) сценарии мультиков, историй и сценок.
// Имя ребёнка сюда не попадает: ниже просто список частых имён, одинаковый для всех.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const read = f => readFileSync(f, 'utf8');
const files = ['util', 'app', 'shell', 'aba', 'g3d', 'models', 'stage3d', 'director', 'kit', 'storage'].map(f => `js/${f}.js`).concat(readdirSync('js/sections').map(f => 'js/sections/' + f));
const set = new Set();
const split = t => t.split(/(?<=[!?.…])\s+/).map(s => s.trim()).filter(Boolean);
const add = (...ts) => { for (const t of ts.flat(9)) for (const s of split(t)) if (/[а-яё]/i.test(s) && /[!?.…»]$/.test(s) && s.length < 170 && !/\$\{| \+ /.test(s)) set.add(s); };
const cap = s => s[0].toUpperCase() + s.slice(1), low = s => s[0].toLowerCase() + s.slice(1);
/** Достать из файла массив или объект с данными по его началу */
function data(file, start) {
  const src = read(file), i = src.indexOf(start); if (i < 0) throw new Error(file + ': нет ' + start);
  let k = src.slice(i + start.length).search(/[\[{]/) + i + start.length, d = 0, q = null, j = k;
  for (; j < src.length; j++) { const c = src[j]; if (q) { if (c === '\\') j++; else if (c === q) q = null; } else if ('\'"`'.includes(c)) q = c; else if ('[{('.includes(c)) d++; else if (']})'.includes(c) && --d === 0) break; }
  return new Function('T', 'svg', 'HILLS', 'return (' + src.slice(k, j + 1) + ')')({ art: {} }, () => '', () => []);
}

// ---------- 1. строки ----------
const names = new Set();
for (const f of files) {
  const src = read(f);
  for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'|`([^`$]*)`/g)) add((m[1] ?? m[2] ?? '').replace(/\\'/g, "'"));
  for (const m of src.matchAll(/name: '([^']+)'/g)) names.add(m[1]);
  for (const m of src.matchAll(/'[\w-]+', '([А-ЯЁ][а-яё -]+)'\]/g)) names.add(m[1]);
}
for (const n of names) if (!n.endsWith('?')) add(cap(n) + '!');

// ---------- 2. составные фразы ----------
const S = 'js/sections/';
for (const w of ['один', 'два', 'три', 'четыре', 'пять']) { set.add(w); set.add(cap(w) + '!'); }
for (const a of data(S + 'animals.js', 'T.ZOO =')) { add(`Где ${low(a.name)}?`, `Это ${low(a.name)}!`); if (a.says) add(`Кто говорит ${a.says}?`); }
for (const v of data(S + 'cars.js', 'T.VEH =')) add(`Где ${v.name}?`, `Это ${v.name}.`, v.fact);
for (const c of data(S + 'colors.js', 'T.COLORS =')) add(`Где ${c.name} трактор?`, `${cap(c.name)} трактор!`);
for (const c of data('js/g3d.js', 'T.CAR_COLORS =')) add(cap(c.name) + '!');
const W = ['', 'Один', 'Два', 'Три', 'Четыре', 'Пять'], num = (it, n) => n === 1 && it.g ? { f: 'Одна', n: 'Одно' }[it.g] : n === 2 && it.g === 'f' ? 'Две' : W[n];
for (const it of data(S + 'count.js', 'const ITEMS =')) { add(`Сколько тут ${it.g5}?`); for (let n = 1; n < 6; n++) add(`${num(it, n)} ${n === 1 ? it.g1 : n < 5 ? it.g2 : it.g5}!`); }
for (const c of data('js/g3d.js', 'T.DRESS_COLORS =')) add(`Надень ${c.name} платье!`);
for (const i of data(S + 'dressup.js', 'const ITEMS =')) add(`Надень ${i.name}!`, i.praise);
for (const d of data(S + 'feed.js', 'const DIET =')) add(`${d.who} хочет кушать!`, `Дай ${d.fname}!`, `${d.who} кушает!`, `${d.who} не ест это.`);
for (const s of data(S + 'shapes.js', 'const SH =')) add(`Найди ${s.gen}!`, `Это ${s.name}!`, `Это ${s.name}.`);
for (const t of data(S + 'teaparty.js', 'const TREATS =')) for (const g of data(S + 'teaparty.js', 'const GUESTS =')) add(`Дай ${g.dat} ${t.name}!`, `${g.nom} ${t.after}`, `Это ${t.name.replace(/у$/, 'а')}.`);
for (const b of data('js/storage.js', 'const BUILTIN =')) add(`Где ${low(b.name)}?`, `Это ${low(b.name)}!`, `${b.name}!`);
const DAY = [...read('js/storage.js').matchAll(/label: '([^']+)', +e:/g)].map(m => m[1]);
for (const l of DAY) add(`Сейчас — ${low(l)}.`, `${l} — готово!`, `Теперь — ${low(l)}.`, `Теперь — ${low(l)}!`, `Сначала — ${low(l)}.`, `Потом — ${low(l)}.`, `${l}!`);
const G = data('js/shell.js', 'T.GAMES ='), pool = JSON.parse(/const LESSON_POOL = (\[[^\]]+\])/.exec(read('js/app.js'))[1].replace(/'/g, '"'));
for (const id of ['family', 'peekaboo', ...pool]) { const n = G[id].name.toLowerCase().replace('?', ''); add(`Сначала — ${n}.`, `Дальше — ${n}!`); }
for (const w of data('js/shell.js', 'T.WORLDS =')) add(w.name + '!');
for (const m of read('js/app.js').matchAll(/id: '(?:field|cartoon|vehicle|wash)', name: '([^']+)'/g)) add(`Потом — ${m[1].toLowerCase()}!`);
// думаем
const SO = data(S + 'think.js', 'const KINDS ='), COL = data(S + 'think.js', 'const COL ='), REQ = data('js/storage.js', 'T.REQUESTS =');
for (const k in SO) add(SO[k].say, `Тут ${low(SO[k].name)}.`); for (const k in COL) add(COL[k].name + '.', COL[k].name + '!', `Тут ${low(COL[k].name)}.`);
for (const r of REQ) add(r.text + '!');
const TOY = { red: 'красный', blue: 'синий', yellow: 'жёлтый', green: 'зелёный', purple: 'фиолетовый', orange: 'оранжевый', pink: 'розовый' };
for (const k in TOY) add(cap(TOY[k]) + '.', cap(TOY[k]) + ' вагончик!', cap(TOY[k]) + '!');
const F = data(S + 'think.js', 'const FORMS =');
for (const [, w, g] of data(S + 'think.js', 'const BIG =')) for (const i of [0, 1]) for (const sup of ['', { m: 'самый ', f: 'самая ', n: 'самое ' }[g]]) add(`Где ${sup}${F[g][i]} ${w}?`, `Вот ${sup}${F[g][i]} ${w}!`, `Это ${F[g][i]} ${w}.`);
for (const [, w] of data(S + 'think.js', 'const MANY =')) for (const q of ['много', 'мало']) add(`Где ${q} ${w}?`, `Вот тут ${q} ${w}!`, `Тут ${q}.`);
for (const q of ['высокая', 'низкая']) add(`Эта башня ${q}.`, ...['', 'самая '].flatMap(s => [`Где ${s}${q} башня?`, `Вот ${s}${q} башня!`]));
const NAME = {}; for (const f of ['js/g3d.js', 'js/models.js']) { for (const m of read(f).matchAll(/(\w+): +\{[^{}]*?name: '([^']+)'/g)) NAME[m[1]] ??= m[2]; for (const m of read(f).matchAll(/own\.(\w+) = \{ name: '([^']+)'/g)) NAME[m[1]] = m[2]; for (const m of read(f).matchAll(/(\w+): \['[^']+', '([^']+)'\]/g)) NAME[m[1]] ??= m[2]; }
for (const id of data(S + 'think.js', 'const SHADOWS =').flat()) { const n = NAME[id]; if (!n) console.warn('без имени:', id); else add(`Это ${low(n)}!`, `Это ${low(n)}.`); }
for (const k in SO) for (const id of SO[k].items) if (NAME[id]) add(NAME[id] + '.');
for (const [l, , w] of data(S + 'think.js', 'const ABC =')) add(`Буква ${l}.`, `Это буква ${l}.`, `Где буква ${l}?`, `${cap(w)}!`, `${cap(w)}.`);
set.add('Кто говорит');
add('Какая первая буква?', 'Это твоё имя!', 'Молодец!', 'Верно!', 'Тень другая.');
// чувства
const FE = data('js/stage3d.js', 'T.FEELS ='); for (const f of Array.isArray(FE) ? FE : Object.values(FE)) if (f.name) add(f.name + '!', `Это ${low(f.name)}.`, `Где ${low(f.name)}?`);
const SC = data(S + 'emotions.js', 'T.FEEL_SCENES ='); for (const s of SC) add(`Что чувствует ${s.name}?`);
// делаю сам
for (const [, w] of data(S + 'make.js', 'T.TRACE_FRIENDS =')) add(`Отвези машинку ${w}!`); add('Веди пальчиком по дорожке.');
const PL = data(S + 'make.js', 'T.PLANS ='), KN = data(S + 'make.js', 'T.BLOCK_NAMES ='), GEN = data(S + 'make.js', 'const GEN =');
for (const p of PL) { add(`Смотри на картинку: ${low(p.name)}.`, p.ok); for (const [k, c] of p.b) { const m = k === 'cube' || k === 'tube'; add(`${m ? 'Нужен' : 'Нужна'} ${GEN[m ? 'm' : 'f'][c]} ${KN[k]}!`); } }
for (const k in KN) for (const c in GEN.m) add(`Это ${GEN[k === 'cube' || k === 'tube' ? 'm' : 'f'][c]} ${KN[k]}.`);
for (const [, n] of data(S + 'traffic.js', 'const WALK =')) add(`${n} переходит дорогу.`); add('Ждём.');
// истории
for (const m of read('js/stage3d.js').matchAll(/name: '([^']+)', loc: '([^']+)'/g)) add(m[1] + '!', `Это случилось ${m[2]}.`);
for (const [, t] of data(S + 'studio.js', 'const MOODS =')) add(t);
for (const n of Object.values(data(S + 'draw.js', 'const NAMES ='))) add(n + '!');
add('Жили-были…', 'Однажды…', 'И вот…', 'А потом…', 'Мои истории!');

// ---------- 3. сценарии ----------
const lines = src => src.split('\n').map(l => l.trim().replace(/^&\s*/, '')).map(l => /^:\s*(.+)$/.exec(l) || /^\?\s*\w+\s+(.+)$/.exec(l) || /^\w+>\s*(.+)$/.exec(l)).filter(Boolean).map(m => m[1].trim());
for (const f of ['cartoons', 'social', 'emotions']) for (const m of read(S + f + '.js').matchAll(/`([^`]*)`|'((?:[^'\\]|\\.)*)'/g)) add(lines((m[1] ?? m[2]).replace(/\\n/g, '\n')));
for (const m of read(S + 'social.js').matchAll(/ t: '([^']+)'/g)) add(m[1]);

// ---------- частые имена: чтобы ведущий мог позвать по имени тем же голосом ----------
const KIDS = 'Аня Настя Маша Даша Саша Катя Соня Полина Алина Вика Лиза Ксюша Лера Арина Варя Ева Милана Кира Вероника Ульяна Василиса Таисия Мира Злата Диана Яна Карина Марьям Амина Алиса Анна Мария София Дарья Ариана Амира Аиша Фатима Хадиджа Сафия Самира Камила Айша Малика Патимат Зарина Лейла Мадина Аделина Эмилия Стефания Маргарита Рита Надя Оля Таня Юля Света Лена Наташа Ира Женя Валя Люба Нина Зоя Вера Майя Мила Рада Есения Агата Миша Дима Артём Максим Иван Ваня Никита Егор Илья Кирилл Матвей Тимофей Роман Рома Владимир Вова Даниил Даня Андрей Лёша Алексей Сергей Серёжа Коля Николай Паша Павел Петя Костя Глеб Марк Лев Лёва Фёдор Федя Степан Стёпа Арсений Сеня Тимур Руслан Рустам Амир Али Ислам Магомед Мухаммад Магамед Ахмед Омар Умар Юсуф Ибрагим Абдулла Хасан Хусейн Расул Мурад Шамиль Гаджи Халид Саид Алихан Дамир Ренат Марат Эмиль Самир Карим Рамазан Адам Давид Мирон Богдан Захар Платон Семён Гриша Вася Толя Юра Витя Влад Слава Денис Антон Олег Игорь Стас Ярослав Елисей Савелий Савва Назар Демид Герман Георгий Гоша Лука Данил'.split(' ');
for (const n of KIDS) set.add(n + '!');

for (const l of Object.values(data('js/aba.js', 'T.SKILL_LABELS ='))) { set.delete(l); set.delete(l + '!'); }   // подписи для взрослых вслух не говорим
const out = [...set].filter(s => !/[{}();=<>·\n\[\]_|\/']/.test(s) && /^[А-ЯЁа-яё«]/.test(s) && !/[a-z]{2,}/i.test(s) && !/^(Пишите|Измените|Всё хранится|Взросл|Загрузите|Задание|Звук |Голос |Меньше|Без пульсации|Ребёнок сам рассказывает)/.test(s)).sort();
const old = new Set(JSON.parse(read('tools/phrases.json')));
writeFileSync('tools/phrases.json', JSON.stringify(out, null, 1));
console.log('фраз', out.length, 'новых', out.filter(s => !old.has(s)).length);
if (process.argv[2] === 'new') console.log(out.filter(s => !old.has(s)).join('\n'));
