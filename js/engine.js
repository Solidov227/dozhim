import { EX } from './data.js';
import * as S from './strength.js';

/* ---------- справочники ---------- */
export const GROUPS = {
  chest: 'Грудь', back: 'Спина', shoulders: 'Плечи', biceps: 'Бицепс', triceps: 'Трицепс',
  quads: 'Передняя часть бедра', hams: 'Ягодицы и задняя часть бедра', calves: 'Икры', abs: 'Пресс',
  traps: 'Трапеции', forearms: 'Предплечья', lowerback: 'Поясница'
};
export const EQUIP = { bb: 'Штанга', db: 'Гантели', cb: 'Блок', mc: 'Тренажёр', bw: 'Свой вес', ez: 'EZ-гриф', kb: 'Гиря', ot: 'Снаряд' };
// Верх диапазона — не больше 12 повторов: выше 12 растёт выносливость, а не сила и масса,
// и формулы оценки максимума там уже врут. Больше 12 остаётся только прессу, икрам и своему весу.
export const MAX_PLAN_REPS = 12;
export const GOALS = {
  lose:     { name: 'Похудение',              c: [3, 10, 12], i: [3, 10, 12], rest: 60 },
  mass:     { name: 'Набор массы',            c: [4, 8, 10],  i: [3, 10, 12], rest: 90 },
  strength: { name: 'Сила',                   c: [5, 5, 6],   i: [3, 8, 10],  rest: 150 },
  tone:     { name: 'Рельеф и выносливость',  c: [3, 10, 12], i: [3, 10, 12], rest: 45 },
  keep:     { name: 'Поддержание формы',      c: [3, 10, 12], i: [3, 10, 12], rest: 75 },
};
export const LEVELS = { b: 'Новичок (до полугода)', i: 'Средний (0,5–2 года)', e: 'Опытный (2+ года)' };
export const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
export const DAYS_FULL = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];

export const exById = {};
for (const e of EX) {
  exById[e[0]] = { id: e[0], name: e[1], g: e[2], eq: e[3], mech: e[4] === 'i' ? 'i' : 'c', lvl: e[5], staple: !!e[6], flags: e[7], sec: e[8] ? e[8].split(',') : [] };
}
// исправляем разметку исходной базы: классический жим лёжа — это грудь
for (const [id, g] of [['Bench_Press_-_Powerlifting', 'chest'], ['Wide-Grip_Barbell_Bench_Press', 'chest']]) if (exById[id]) exById[id].g = g;
export const ALL = Object.values(exById);

/* ---------- свои упражнения ---------- */
// def: {id, name, g, eq, mech, bw, photos, pool, by}
export function registerCustom(defs, mine) {
  for (const d of Object.values(defs || {})) {
    if (!d?.id) continue;
    const e = Object.assign(exById[d.id] || {}, { id: d.id, name: d.name, g: d.g, eq: d.eq || 'ot', mech: d.mech === 'i' ? 'i' : 'c', lvl: 'b', staple: false, flags: '', sec: [], custom: true, by: d.by, bwOnly: !!d.bw, photos: d.photos || [] });
    exById[d.id] = e;
    const k = ALL.indexOf(e);
    if (mine && d.pool !== false && !d.deleted) { if (k < 0) ALL.push(e); }
    else if (k >= 0) ALL.splice(k, 1);
  }
}

/* ---------- даты ---------- */
export function today() { return ymd(new Date()); }
export function ymd(d) { const z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; }
export function dayIdx(d = new Date()) { return (d.getDay() + 6) % 7; }
export function mondayOf(d = new Date()) { const m = new Date(d); m.setHours(12, 0, 0, 0); m.setDate(m.getDate() - dayIdx(m)); return m; }
export function weekKey(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dn = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dn);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const w = Math.ceil(((t - y0) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(w).padStart(2, '0')}`;
}
export function weekNum(key) { return +key.split('-W')[1]; }
export function dateOfDay(key, i) {
  // дата i-го дня (0=пн) недели key
  const [y, w] = key.split('-W').map(Number);
  const jan4 = new Date(y, 0, 4, 12); const mon = mondayOf(jan4);
  mon.setDate(mon.getDate() + (w - 1) * 7 + i); return mon;
}

/* ---------- случайность с зерном ---------- */
function hash(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return (h ^= h >>> 16) >>> 0; }; }
export function rng(seed) { let a = hash(String(seed))(); return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function pickWeighted(list, wfn, r) {
  const ws = list.map(wfn); const sum = ws.reduce((a, b) => a + b, 0);
  if (!sum) return list[Math.floor(r() * list.length)];
  let x = r() * sum; for (let i = 0; i < list.length; i++) { x -= ws[i]; if (x <= 0) return list[i]; } return list[list.length - 1];
}

/* ---------- зоны внутри группы мышц ----------
   Одна группа — не одно движение: верх/середина/низ груди, передняя/средняя/задняя дельта,
   широчайшие/середина спины, длинная/короткая головка бицепса и т.д.
   Зона выводится из названия упражнения, поэтому работает и для всей базы, и для своих упражнений. */
const ZONES = {
  chest: [[/Incline/i, 'up', 'верх груди'], [/Decline/i, 'low', 'низ груди'], [/Fly|Crossover|Pec_Deck|Butterfly/i, 'mid', 'середина груди (разводка)']],
  shoulders: [[/Rear|Reverse|Face_Pull|Bent-Over_Lateral|Rear_Delt/i, 'rear', 'задняя дельта'], [/Lateral|Side_Raise|Side-Lateral/i, 'side', 'средняя дельта'], [/Front_Raise|Front_Plate|Arnold|Front_Delt/i, 'front', 'передняя дельта']],
  back: [[/Pulldown|Pullup|Pull-Up|Chin-Up|Chinups|Straight-Arm|Pullover/i, 'lats', 'широчайшие (ширина)'], [/Row|T-Bar|T_Bar|Rack_Pull/i, 'mid', 'середина спины (толщина)'], [/Deadlift|Hyperextension|Back_Extension/i, 'low', 'низ спины']],
  biceps: [[/Incline/i, 'long', 'длинная головка'], [/Preacher|Concentration|Spider/i, 'short', 'короткая головка'], [/Hammer|Reverse|Zottman/i, 'brach', 'брахиалис']],
  triceps: [[/Overhead|French|Skull|Lying_Triceps|Extension/i, 'long', 'длинная головка'], [/Pushdown|Kickback|Pressdown/i, 'lat', 'латеральная головка'], [/Close-Grip|CGBP|Bench_Dip|Dips_-_Triceps|Parallel_Bar/i, 'med', 'медиальная головка']],
  quads: [[/Extension/i, 'iso', 'прямая мышца (изоляция)'], [/Hack|Leg_Press|Smith/i, 'press', 'жим ногами / гакк'], [/Squat|Lunge|Split/i, 'squat', 'присед']],
  hams: [[/Curl/i, 'curl', 'сгибание (изоляция)'], [/Deadlift|Good_Morning|Stiff|RDL|Romanian/i, 'hinge', 'тазобедренный шарнир'], [/Thrust|Bridge|Kickback/i, 'glute', 'ягодицы']],
  abs: [[/Leg_Raise|Hanging|Reverse_Crunch|Knee_Raise|Lying_Leg/i, 'low', 'низ пресса'], [/Oblique|Russian|Side_Bend|Twist|Woodchopper/i, 'obl', 'косые'], [/Crunch|Sit-Up|Cable_Crunch|Ab_Roller/i, 'up', 'верх пресса']],
  calves: [[/Seated/i, 'soleus', 'камбаловидная (сидя)']],
  forearms: [[/Wrist|Reverse|Grip|Farmer/i, 'grip', 'хват и предплечье']],
};
export function zoneOf(e) {
  if (!e || !e.g) return null;
  for (const [re, k, t] of ZONES[e.g] || []) if (re.test(e.id)) return { k, t };
  const base = { chest: ['mid', 'середина груди'], shoulders: ['front', 'передняя/средняя дельта'], back: ['mid', 'середина спины'], biceps: ['all', 'бицепс'], triceps: ['all', 'трицепс'], quads: ['squat', 'квадрицепс'], hams: ['hinge', 'задняя поверхность бедра'], abs: ['all', 'пресс'], calves: ['gastroc', 'икры стоя'], forearms: ['all', 'предплечье'] }[e.g];
  return base ? { k: base[0], t: base[1] } : null;
}

/* ---------- блоки дней ---------- */
// какие зоны тела затронуты упражнением (для карты мышц)
const BODY_ZONE = {
  chest: { up: ['chest_up'], low: ['chest_low'], mid: ['chest_up', 'chest_low'] },
  shoulders: { front: ['delt_front'], side: ['delt_front'], rear: ['delt_rear'], all: ['delt_front'] },
  back: { lats: ['lats'], mid: ['lats'], low: ['lowerback'], all: ['lats'] },
  biceps: { long: ['biceps'], short: ['biceps'], brach: ['biceps'], all: ['biceps'] },
  triceps: { long: ['triceps_long'], lat: ['triceps_lat'], med: ['triceps_lat'], all: ['triceps_long', 'triceps_lat'] },
  abs: { up: ['abs_up'], low: ['abs_low'], obl: ['obliques'], all: ['abs_up', 'abs_low'] },
  quads: { squat: ['quad_lat', 'quad_rf', 'quad_med'], press: ['quad_lat', 'quad_rf'], iso: ['quad_rf'] },
  hams: { hinge: ['hams_bf', 'hams_st', 'glute'], curl: ['hams_bf', 'hams_st'], glute: ['glute'] },
  calves: { gastroc: ['calves'], soleus: ['calves_deep'], all: ['calves'] },
  forearms: { grip: ['forearm'], all: ['forearm'] },
  traps: { all: ['traps'] },
  lowerback: { all: ['lowerback'] },
};
const GROUP_DEFAULT = {
  chest: ['chest_up', 'chest_low'], shoulders: ['delt_front'], back: ['lats'], biceps: ['biceps'],
  triceps: ['triceps_long', 'triceps_lat'], abs: ['abs_up', 'abs_low'], quads: ['quad_lat', 'quad_rf', 'quad_med'],
  hams: ['hams_bf', 'hams_st'], glute: ['glute'], calves: ['calves', 'calves_deep'], forearms: ['forearm'],
  traps: ['traps'], lowerback: ['lowerback'],
};
export function zonesOf(e) {
  if (!e?.g) return [];
  const out = new Set();
  const primary = BODY_ZONE[e.g];
  if (primary) { const k = zoneOf(e)?.k || 'all'; for (const z of (primary[k] || primary.all || [])) out.add(z); }
  for (const g of (e.sec || [])) for (const z of (GROUP_DEFAULT[g] || [])) out.add(z);
  return [...out];
}

/* ---------- блоки дней ---------- */
// слот: [группа, механика c/i/null]
const B = (title, slots) => ({ title, slots });
export const BLOCKS = {
  custom:     B('Своя тренировка', []),
  push:       B('Грудь + плечи + трицепс', [['chest','c'],['chest','c'],['shoulders','c'],['chest','i'],['shoulders','i'],['triceps','i'],['triceps',null],['shoulders','i']]),
  pull:       B('Спина + бицепс',          [['back','c'],['back','c'],['back',null],['traps',null],['biceps',null],['biceps','i'],['lowerback',null],['forearms',null]]),
  legs:       B('Ноги + пресс',            [['quads','c'],['hams','c'],['quads',null],['hams',null],['quads','i'],['calves',null],['abs',null],['abs',null]]),
  chest_tri:  B('Грудь + трицепс',         [['chest','c'],['chest','c'],['chest','i'],['triceps','c'],['triceps','i'],['chest',null],['triceps','i'],['abs',null]]),
  back_bi:    B('Спина + бицепс',          [['back','c'],['back','c'],['back',null],['biceps',null],['traps',null],['biceps','i'],['lowerback',null],['biceps',null]]),
  legs_sh:    B('Ноги + плечи',            [['quads','c'],['hams','c'],['shoulders','c'],['quads',null],['shoulders','i'],['calves',null],['shoulders','i'],['abs',null]]),
  chest_back: B('Грудь + спина',           [['chest','c'],['back','c'],['chest','c'],['back','c'],['chest','i'],['back',null],['abs',null],['abs',null]]),
  sh_arms:    B('Плечи + руки',            [['shoulders','c'],['shoulders','i'],['biceps',null],['triceps',null],['shoulders','i'],['biceps','i'],['triceps','i'],['forearms',null]]),
  chest_bi:   B('Грудь + бицепс',          [['chest','c'],['chest','c'],['chest','i'],['biceps',null],['biceps','i'],['chest',null],['biceps',null],['abs',null]]),
  back_sh_tri:B('Спина + плечи + трицепс', [['back','c'],['shoulders','c'],['back','c'],['triceps',null],['shoulders','i'],['triceps','i'],['back',null],['traps',null]]),
  legs_abs:   B('Ноги + пресс',            [['quads','c'],['hams','c'],['quads',null],['hams',null],['calves',null],['abs',null],['abs',null],['abs',null]]),
  upper_a:    B('Верх тела: акцент грудь', [['chest','c'],['back','c'],['shoulders','c'],['chest','i'],['back',null],['triceps',null],['biceps',null],['shoulders','i']]),
  upper_b:    B('Верх тела: акцент спина', [['back','c'],['chest','c'],['back','c'],['shoulders','i'],['chest',null],['biceps',null],['triceps',null],['traps',null]]),
  lower_a:    B('Низ тела: акцент квадрицепс', [['quads','c'],['hams','c'],['quads',null],['quads','i'],['calves',null],['abs',null],['hams',null],['abs',null]]),
  lower_b:    B('Низ тела: акцент ягодицы', [['hams','c'],['quads','c'],['hams',null],['hams','i'],['quads',null],['calves',null],['abs',null],['lowerback',null]]),
  chest:      B('Грудь + плечи + трицепс', [['chest','c'],['chest','c'],['chest','i'],['shoulders','i'],['triceps','i'],['abs',null],['abs',null],['shoulders','i']]),
  back:       B('Спина + бицепс', [['back','c'],['back','c'],['back',null],['traps',null],['lowerback',null],['biceps','i'],['biceps',null],['forearms',null]]),
  shoulders:  B('Плечи',                   [['shoulders','c'],['shoulders','i'],['shoulders','i'],['shoulders',null],['traps',null],['abs',null],['shoulders','i'],['abs',null]]),
  arms:       B('Руки',                    [['biceps','c'],['triceps','c'],['biceps','i'],['triceps','i'],['biceps',null],['triceps',null],['forearms',null],['forearms',null]]),
  full_a:     B('Всё тело A',              [['quads','c'],['chest','c'],['back','c'],['shoulders','c'],['hams',null],['biceps',null],['triceps',null],['abs',null]]),
  full_b:     B('Всё тело B',              [['hams','c'],['back','c'],['chest','c'],['shoulders','i'],['quads',null],['triceps',null],['biceps',null],['abs',null]]),
  full_c:     B('Всё тело C',              [['quads','c'],['back',null],['chest',null],['shoulders','c'],['hams','c'],['abs',null],['calves',null],['biceps',null]]),
  recovery:   B('Лёгкий день: пресс и мелкие мышцы', [['abs',null],['abs',null],['calves',null],['forearms',null],['lowerback',null],['shoulders','i']]),
};
const SPLIT_COMBOS = {
  1: [['full_a'], ['full_b'], ['full_c']],
  2: [['upper_a', 'lower_a'], ['upper_b', 'lower_b'], ['full_a', 'full_b']],
  3: [['push', 'pull', 'legs'], ['chest_tri', 'back_bi', 'legs_sh'], ['chest_back', 'legs_abs', 'sh_arms'], ['chest_bi', 'legs_abs', 'back_sh_tri']],
  4: [['upper_a', 'lower_a', 'upper_b', 'lower_b'], ['chest_tri', 'back_bi', 'legs_abs', 'sh_arms'], ['chest_back', 'lower_a', 'sh_arms', 'lower_b']],
  5: [['chest', 'back', 'legs', 'shoulders', 'arms'], ['push', 'pull', 'legs', 'upper_a', 'lower_b'], ['chest_tri', 'back_bi', 'legs_abs', 'sh_arms', 'full_c']],
  6: [['push', 'pull', 'legs', 'push', 'pull', 'legs'], ['chest_tri', 'back_bi', 'legs_abs', 'sh_arms', 'chest_back', 'lower_b'], ['upper_a', 'lower_a', 'upper_b', 'lower_b', 'push', 'pull']],
};
const FULL_CYCLE = ['full_a', 'full_b', 'full_c'];

const RELATED = { chest: ['triceps', 'shoulders'], triceps: ['chest', 'shoulders'], shoulders: ['chest', 'triceps', 'traps'], back: ['biceps', 'lowerback', 'traps'], biceps: ['back', 'forearms'], quads: ['hams', 'lowerback'], hams: ['quads', 'lowerback'], lowerback: ['hams', 'back'], traps: ['back', 'shoulders'] };
function mainGroups(block, n) { return new Set(BLOCKS[block].slots.slice(0, n).map(s => s[0]).filter(g => g !== 'abs' && g !== 'calves' && g !== 'forearms')); }
function overlap(a, b, n) {
  const A = mainGroups(a, n), Bs = mainGroups(b, n); let s = 0;
  for (const g of A) { if (Bs.has(g)) s += 3; else if ((RELATED[g] || []).some(x => Bs.has(x))) s += 1; }
  return s;
}
function permutations(arr) {
  if (arr.length <= 1) return [arr];
  const out = []; arr.forEach((x, i) => permutations(arr.slice(0, i).concat(arr.slice(i + 1))).forEach(p => out.push([x, ...p]))); return out;
}

/* Сколько упражнений влезает в твоё время в зале.
   Разминка ~10 мин + на каждое упражнение: подходы × (≈45 сек работы + отдых) + минута на переход. */
export function planFit(profile) {
  const M = Math.max(20, Math.min(240, +profile.duration || 60));
  const G = GOALS[profile.goal] || GOALS.keep;
  const perEx = sets => sets * (45 + G.rest) / 60 + 1;
  const avgSets = (G.c[0] + G.i[0]) / 2;
  let cut = 0, n = Math.floor((M - 10) / perEx(avgSets));
  while (n < 4 && cut < 2 && avgSets - cut > 2) { cut++; n = Math.floor((M - 10) / perEx(avgSets - cut)); }
  return { n: Math.max(3, Math.min(10, n)), cut, minutes: M };
}
export function exercisesPerDay(duration, profile = {}) { return planFit({ ...profile, duration }).n; }

/* ---------- профиль → неделя ---------- */
export const GROUP_ORDER = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'hams', 'calves', 'abs', 'traps', 'forearms', 'lowerback'];
export const GROUP_SHORT = { chest: 'Грудь', back: 'Спина', shoulders: 'Плечи', biceps: 'Бицепс', triceps: 'Трицепс', quads: 'Квадрицепс', hams: 'Ягодицы', calves: 'Икры', abs: 'Пресс', traps: 'Трапеции', forearms: 'Предплечья', lowerback: 'Поясница' };
const BIG = new Set(['chest', 'back', 'quads', 'hams', 'shoulders']);
// «Спина» — это ещё трапеции и поясница: считаем их одной семьёй, чтобы за день не выходило 5 упражнений на спину.
const FAMILY = { back: 'back', traps: 'back', lowerback: 'back', chest: 'chest', shoulders: 'shoulders', quads: 'legs', hams: 'legs', calves: 'legs', glute: 'legs', biceps: 'arms', triceps: 'arms', forearms: 'arms', abs: 'abs' };
const FAMILY_CAP = { back: 3, chest: 3, shoulders: 3, legs: 4, arms: 4, abs: 3 };
const famOf = g => FAMILY[g] || g;
const famCap = g => FAMILY_CAP[famOf(g)] || 3;
// из выбранных групп собираем слоты: сначала по базовому на каждую группу, потом по кругу.
// Не больше 3 упражнений на одну группу за тренировку — 5 жимов на грудь за день это перебор.
export function slotsFromGroups(groups, n) {
  const gs = GROUP_ORDER.filter(g => groups.includes(g)); if (!gs.length) return [];
  const slots = []; const cnt = {};
  const add = (g, m) => { if (slots.length >= n) return false; const f = famOf(g);
    if ((cnt[f] || 0) >= famCap(g)) return false;
    if ((cnt['g:' + g] || 0) >= 3) return false;
    slots.push([g, m]); cnt[f] = (cnt[f] || 0) + 1; cnt['g:' + g] = (cnt['g:' + g] || 0) + 1; return true; };
  for (const g of gs) add(g, BIG.has(g) ? 'c' : null);
  const cyc = [...gs, ...gs.flatMap(g => RELATED[g] || []), ...gs, 'abs', 'calves', 'forearms'];
  let i = 0; while (slots.length < n && i < 80) { add(cyc[i % cyc.length], 'i'); i++; }
  for (const g of ['abs', 'calves', 'forearms', 'biceps', 'triceps']) add(g, null);
  // крупные группы вперёд, мелкие (пресс, икры, предплечья) в конец
  return slots.slice(0, n).sort((a, b) => (BIG.has(b[0]) ? 1 : 0) - (BIG.has(a[0]) ? 1 : 0));
}
export function groupsTitle(groups) { return GROUP_ORDER.filter(g => groups.includes(g)).map(g => GROUP_SHORT[g]).join(' + '); }

/* opts: { plans — сохранённые планы, goals — цели } */
export function buildWeek(profile, wk, uid, opts = {}) {
  const days = [...profile.days].sort((a, b) => a - b);
  const n = planFit(profile).n;
  const wnum = weekNum(wk);
  // упражнения держим одни и те же 6 недель (цикл), чтобы по ним успевал расти вес; потом — новые
  const cyc = `${uid}|c${Math.floor((+wk.slice(0, 4) * 53 + wnum) / 6)}`;
  const week = { key: wk, n, plan: {}, ex: {}, repl: {}, res: {}, titles: {} };
  const mode = profile.planMode || 'auto';
  const plans = opts.plans || [];
  const salt = opts.reroll ? '|' + opts.reroll : ''; // пересборка «только оставшихся дней» — новый набор, но якоря (базовые) остаются
  // 1) мой план / чередование планов
  if (mode === 'fixed' || mode === 'alt') {
    const ids = profile.planIds || [];
    const pid = mode === 'alt' && ids.length > 1 ? ids[wnum % 2] : ids[0];
    const pl = plans.find(x => x.id === pid && x.kind === 'week');
    if (pl) {
      const keys = Object.keys(pl.days).map(Number).sort((a, b) => a - b);
      const map = keys.every(k => days.includes(k)) ? keys.map(k => [k, k]) : keys.map((k, i) => [k, days[i]]).filter(x => x[1] != null);
      for (const [from, to] of map) { week.plan[to] = 'custom'; week.titles[to] = pl.days[from].title; week.ex[to] = pl.days[from].ex.filter(id => exById[id]); }
      week.title = `${pl.name}`; week.mode = mode;
      applyGoalPins(week, opts.goals);
      return week;
    }
  }
  // 2) сам выбираю группы мышц по дням
  if (mode === 'groups' && profile.dayGroups) {
    for (const d of days) {
      const gs = profile.dayGroups[d] || [];
      if (!gs.length) continue;
      week.plan[d] = 'custom'; week.titles[d] = groupsTitle(gs);
      week.ex[d] = pickSlots(profile, slotsFromGroups(gs, n), `${uid}|${wk}|${d}${salt}`, cyc);
    }
    week.title = 'Мои группы мышц'; week.mode = mode;
    applyGoalPins(week, opts.goals);
    return week;
  }
  // 3) авто
  let blocks, comboTitle;
  if (profile.split === 'full') {
    blocks = days.map((_, i) => FULL_CYCLE[(i + wnum) % 3]);
    comboTitle = 'Всё тело каждую тренировку';
  } else {
    const cnt = Math.min(days.length, 6);
    const o = SPLIT_COMBOS[cnt] || SPLIT_COMBOS[3];
    blocks = [...o[wnum % o.length]];
    if (days.length === 7) blocks.push('recovery');
    comboTitle = null;
  }
  // расставляем блоки по дням так, чтобы соседние дни не грузили одни и те же мышцы
  let best = blocks, bestScore = Infinity;
  const perms = blocks.length <= 7 ? permutations(blocks) : [blocks];
  for (const p of perms) {
    let sc = 0;
    for (let i = 0; i < days.length; i++) {
      const j = (i + 1) % days.length; if (i === j) continue;
      const gap = (days[j] - days[i] + 7) % 7;
      if (gap === 1) sc += overlap(p[i], p[j], n) * (j === 0 ? 0.5 : 1);
    }
    if (sc < bestScore) { bestScore = sc; best = p; }
  }
  days.forEach((d, i) => { week.plan[d] = best[i]; });
  for (const d of days) week.ex[d] = pickDay(profile, best[days.indexOf(d)], n, `${uid}|${wk}|${d}${salt}`, cyc);
  if (!comboTitle) comboTitle = days.map(d => BLOCKS[week.plan[d]].title).join(' · ');
  week.title = comboTitle; week.mode = 'auto';
  applyGoalPins(week, opts.goals);
  return week;
}
export function dayTitle(w, d) { return w.titles?.[d] || BLOCKS[w.plan[d]]?.title || 'Тренировка'; }
export function dayGroups(w, d) { return new Set((w.ex[d] || []).slice(0, 4).map(id => exById[id]?.g).filter(g => g && !['abs', 'calves', 'forearms'].includes(g))); }

/* Цели «поднять X кг»: упражнение цели обязательно попадает в неделю */
export function applyGoalPins(week, goals) {
  for (const g of (goals || []).filter(x => x.type === 'lift' && !x.doneAt && exById[x.ex])) {
    const id = g.ex; const e = exById[id];
    const days = Object.keys(week.ex).map(Number).sort((a, b) => a - b);
    if (!days.length || days.some(d => week.ex[d].includes(id))) continue;
    let target = days.find(d => week.ex[d].some(x => exById[x]?.g === e.g));
    if (target != null) { const k = week.ex[target].findIndex(x => exById[x]?.g === e.g); week.ex[target][k] = id; if (week.res?.[target]) delete week.res[target][k]; }
    else { target = days[0]; week.ex[target].unshift(id); }
    week.pins = week.pins || {}; (week.pins[target] = week.pins[target] || []).push(id);
  }
}

/* ---------- подбор упражнений ---------- */
const LEVEL_OK = { b: ['b'], i: ['b', 'i'], e: ['b', 'i', 'e'] };
const EQ_WEIGHT = { bb: 2.2, db: 2.2, cb: 2, mc: 2, ez: 1.4, bw: 1.2, ot: 0.9, kb: 0.45 };
const INJ_FLAG = { knees: 'k', back: 'b', shoulders: 's', elbows: 'e' };
const INJ_GROUPS = { shoulders: ['shoulders'], back: ['lowerback'], knees: [], elbows: [] };
export function tmpInjActive(profile) { const t = profile.tmpInj; return t && t.until >= today() ? t.areas || [] : []; }
function avoidFlags(profile) { return [...(profile.injuries || []), ...tmpInjActive(profile)].map(x => INJ_FLAG[x]).filter(Boolean); }
export function bannedGroups(profile) { return new Set(tmpInjActive(profile).flatMap(a => INJ_GROUPS[a] || [])); }
/* мой зал: что есть в зале */
export function eqKind(e) { if (/Smith/.test(e.id)) return 'smith'; if (/Leverage/.test(e.id)) return 'lever'; return e.eq; }
export function gymOk(profile, e) {
  const g = profile.gym; if (!g || e.custom) return true;
  const k = eqKind(e); return g[k] !== false;
}
/* можно ли вообще предлагать упражнение этому человеку */
export function allowed(profile, e, strict = true) {
  if ((profile.ban || []).includes(e.id)) return false;
  if (!gymOk(profile, e)) return false;
  if (bannedGroups(profile).has(e.g)) return false;
  if (strict) { const av = avoidFlags(profile); if (av.some(f => (e.flags || '').includes(f))) return false; }
  return true;
}
export function preferredPool(profile, group, mech) {
  return ALL.filter(e => e.g === group && LEVEL_OK[profile.level || 'b'].includes(e.lvl) && allowed(profile, e) && (!mech || e.mech === mech));
}
function prefWeight(profile, e) {
  let k = 1; if ((profile.fav || []).includes(e.id)) k *= 4;
  if ((profile.swapc?.[e.id] || 0) >= 3) k *= 0.15; // постоянно заменяет — почти не предлагаем
  return k;
}
function pattern(e) { const m = e.id.match(/Squat|Deadlift|Bench_Press|Chest_Press|Leg_Press|Lunge/); return m ? m[0] : null; }
function barTooHeavy(profile, e) {
  if (e.eq !== 'bb' && e.eq !== 'ez') return false; if (!profile.weight) return false;
  const w = S.weightFor(estimate1RM(profile, e) * 0.85, 12); return w < roundW(0, e.eq) * 0.85;
}
function tooHeavyNow(profile, e) { const d = profile.tooHeavy?.[e.id] || profile.outgrown?.[e.id]; return !!d && (new Date(profile._today || today()) - new Date(d)) / 864e5 < 56; }
function slotPick(profile, group, mech, used, r, zused) {
  const ok = e => !used.has(e.id) && !barTooHeavy(profile, e) && !tooHeavyNow(profile, e);
  const pats = new Set([...used].map(id => pattern(exById[id])).filter(Boolean));
  const fresh = l => { const f = l.filter(e => !pattern(e) || !pats.has(pattern(e))); return f.length ? f : l; };
  let pool = fresh(preferredPool(profile, group, mech).filter(ok));
  if (!pool.length) pool = preferredPool(profile, group, null).filter(ok);
  if (!pool.length) pool = preferredPool(profile, group, null).filter(e => !used.has(e.id));
  if (!pool.length) pool = ALL.filter(e => e.g === group && !used.has(e.id) && allowed(profile, e, false));
  if (!pool.length) return null;
  const first = used.size < 2;
  // базовые упражнения с нормами силы — чаще: по ним виден прогресс и уровень в рейтинге
  // зона, которая в этом дне уже есть, берётся реже: грудь = верх + середина + низ, а не три жима лёжа
  const zk = e => { const z = zoneOf(e); return z ? group + ':' + z.k : ''; };
  return pickWeighted(pool, e => (e.staple ? (first ? 10 : 5) : 1) * (S.isControl(e.id) ? 2.5 : 1) * eqWeight(e) * prefWeight(profile, e) * (zused && zused.has(zk(e)) ? 0.3 : 1), r).id;
}
function eqWeight(e) {
  if (e.eq === 'bw') return { abs: 1.5, back: 1.2, triceps: 0.8, chest: 0.5 }[e.g] ?? 0.25;
  return EQ_WEIGHT[e.eq] || 1;
}
export function pickDay(profile, block, n, seed, cyc) {
  const bg = bannedGroups(profile);
  let base = BLOCKS[block].slots.filter(x => !bg.has(x[0])); if (!base.length) base = BLOCKS[block].slots;
  const slots = []; const cnt = {};
  const add = ([g, m]) => { if (slots.length >= n) return false; const f = famOf(g);
    if ((cnt[f] || 0) >= famCap(g)) return false;
    if ((cnt['g:' + g] || 0) >= 3) return false;
    slots.push([g, m]); cnt[f] = (cnt[f] || 0) + 1; cnt['g:' + g] = (cnt['g:' + g] || 0) + 1; return true; };
  for (const s of base) if (slots.length < n) add(s);
  let i = 0; while (slots.length < n && i < 60) { add([base[i % base.length][0], 'i']); i++; }
  for (const g of ['abs', 'calves', 'forearms', 'biceps', 'triceps']) { if (slots.length >= n) break; add([g, null]); }
  return pickSlots(profile, slots, seed, cyc);
}
/* cyc — ключ цикла: тогда «первое базовое на грудь», «второе на грудь» и т.д. одинаковы во всех днях цикла */
export function pickSlots(profile, slots, seed, cyc) {
  const r = rng(seed); const used = new Set(); const out = []; const nth = {}; const zused = new Set();
  const bg = bannedGroups(profile); const list = slots.filter(x => !bg.has(x[0]));
  // свои упражнения с галочкой «подбирать» ставим всегда, когда в дне есть их группа мышц
  // (сначала в слот того же типа — базовое/изолирующее, иначе в любой слот этой группы)
  const fixed = new Array(list.length).fill(null);
  const mine = ALL.filter(e => e.custom && allowed(profile, e));
  for (const pass of [0, 1]) for (const c of mine) {
    if (fixed.includes(c.id)) continue;
    const i = list.findIndex(([g, m], j) => !fixed[j] && g === c.g && (pass || m === c.mech)); if (i >= 0) fixed[i] = c.id;
  }
  fixed.forEach(id => id && used.add(id));
  // разнообразие «смешанное»: первые 1–2 базовых упражнения дня держим весь цикл (6 недель) — по ним виден рост веса;
  // остальные каждую тренировку новые (для них есть «Тест»)
  list.forEach(([g, m], j) => {
    const k = nth[g + m] = (nth[g + m] || 0) + 1;
    const anchor = cyc && j < 2 && m === 'c' && k === 1;
    const id = fixed[j] || slotPick(profile, g, m, used, anchor ? rng(`${cyc}|${g}|${m}|${k}`) : r, zused); if (id) { used.add(id); out.push(id); const z = zoneOf(exById[id]); if (z) zused.add(g + ':' + z.k); }
  });
  return out;
}
/* поиск по названию для «Добавить упражнение» */
export function searchExercises(q, group, extra = []) {
  const t = q.trim().toLowerCase().replace(/ё/g, 'е');
  const pool = [...new Set([...extra.map(id => exById[id]).filter(Boolean), ...ALL])];
  return pool.filter(e => (!group || e.g === group) && (!t || e.name.toLowerCase().replace(/ё/g, 'е').includes(t)))
    .sort((a, b) => (b.custom ? 2 : 0) + (b.staple ? 1 : 0) - (a.custom ? 2 : 0) - (a.staple ? 1 : 0)).slice(0, 60);
}

/* Замена: сначала новые подходящие, потом вообще любые на эту группу,
   и только когда всё перебрано — по кругу возвращаются отменённые. */
export function replaceExercise(profile, week, day, slot, opts = {}) {
  const cur = week.ex[day][slot]; const g = exById[cur].g; const ck = eqKind(exById[cur]);
  const eqf = e => !opts.otherEq || eqKind(e) !== ck; // «тренажёр занят» — только другой снаряд
  const st = week.repl[day]?.[slot] || { seen: [cur], rej: [] };
  if (!st.seen.includes(cur)) st.seen.push(cur);
  if (!st.rej.includes(cur)) st.rej.push(cur);
  const others = new Set(week.ex[day].filter((_, i) => i !== slot));
  const seen = new Set(st.seen);
  const r = Math.random;
  let fate = false;
  let pool = preferredPool(profile, g, null).filter(e => !seen.has(e.id) && !others.has(e.id) && eqf(e));
  if (!pool.length) pool = ALL.filter(e => e.g === g && !seen.has(e.id) && !others.has(e.id) && eqf(e) && allowed(profile, e, false));
  if (!pool.length) {
    fate = true;
    pool = st.rej.filter(id => id !== cur && !others.has(id)).map(id => exById[id]).filter(e => e && eqf(e));
    if (!pool.length) pool = ALL.filter(e => e.g === g && e.id !== cur && !others.has(e.id) && eqf(e));
    if (!pool.length) return { id: cur, fate: true, none: true };
  }
  const next = pickWeighted(pool, e => (e.staple ? 3 : 1) * eqWeight(e) * prefWeight(profile, e), r).id;
  if (!st.seen.includes(next)) st.seen.push(next);
  week.repl[day] = week.repl[day] || {}; week.repl[day][slot] = st;
  week.ex[day][slot] = next;
  if (week.res[day]) delete week.res[day][slot];
  return { id: next, fate };
}

/* ---------- подходы, повторы, веса ---------- */
export function isBodyweight(e) { return e.eq === 'bw' || (e.eq === 'ot' && !/Trap_Bar|Plate|Weighted_Bench|Svend/.test(e.id)) || !!e.bwOnly; }
export function isTimed(e) { return (e.flags || '').includes('t'); }
export function ageOf(p) {
  if (p.birth) { const b = new Date(p.birth + 'T12:00'), n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--; return a; }
  return p.age || 25;
}
export function isBirthday(p) { if (!p.birth) return false; const n = new Date(); return p.birth.slice(5) === ymd(n).slice(5); }

/* Двойная прогрессия: в диапазоне повторов (например 8–10) сначала добираем повторы,
   дошли до верха — прибавляем вес и снова начинаем с низа диапазона. */
export function prescription(profile, e, st, ctx = {}) {
  const G = GOALS[profile.goal] || GOALS.keep;
  let [sets, lo, hi] = e.mech === 'c' && e.g !== 'abs' && e.g !== 'calves' ? G.c : G.i;
  if (e.g === 'abs' || e.g === 'calves' || e.g === 'forearms') { lo = Math.max(lo, 12); hi = Math.max(lo, Math.min(MAX_PLAN_REPS + 3, 15)); sets = Math.min(sets, 3); }
  if (isTimed(e)) return { sets: 3, time: true, lo: 30, hi: 60, target: Math.min(90, 30 + (st?.bonus || 0) * 5), rest: 45 };
  if (isBodyweight(e)) {
    const b = st?.bonus || 0; const lv = profile.level || 'b';
    const base = (e.g === 'abs' || e.g === 'calves') ? 15 : (e.g === 'back') ? { b: 5, i: 8, e: 12 }[lv] : { b: 8, i: 12, e: 15 }[lv];
    const t = Math.max(3, Math.min(30, Math.round(Math.min(hi, base) + b)));
    return { sets, lo: t, hi: t, target: t, bw: true, rest: G.rest };
  }
  // после неудачи цель может быть на 1–2 ниже диапазона: закрепляемся на весе и растём от реального результата
  // цель может быть чуть ниже диапазона (после неудачи) или выше (когда шаг веса слишком большой для лёгких гантелей)
  const target = st?.reps ? Math.max(Math.max(1, lo - 2), Math.min(hi, st.reps)) : lo;
  sets = Math.max(2, sets - planFit(profile).cut - (ctx.deload ? 1 : 0));
  return { sets, lo, hi, target, rest: G.rest, dp: lo !== hi };
}
// доли «силовой базы» для максимума на 1 раз; сверено с нормами силы для среднего уровня (0,5–2 года)
const RATIO = {
  bb: { c: { quads: 1.15, hams: 1.0, lowerback: 1.35, chest: 0.85, back: 0.75, shoulders: 0.54, triceps: 0.7, traps: 1.3, calves: 1.0, biceps: 0.42, abs: 0.3, forearms: 0.35 }, i: { biceps: 0.40, triceps: 0.37, shoulders: 0.28, chest: 0.3, forearms: 0.35, calves: 1.0, traps: 1.3, abs: 0.3, back: 0.7, hams: 0.6, quads: 0.6, lowerback: 0.6 } },
  db: { c: { chest: 0.35, shoulders: 0.30, back: 0.37, quads: 0.3, hams: 0.35, triceps: 0.25, traps: 0.42, biceps: 0.18, calves: 0.3, abs: 0.15, lowerback: 0.35, forearms: 0.15 }, i: { biceps: 0.18, triceps: 0.22, shoulders: 0.14, chest: 0.2, traps: 0.42, calves: 0.3, forearms: 0.18, abs: 0.15, back: 0.25, hams: 0.25, quads: 0.22 } },
  mc: { c: { quads: 1.5, hams: 0.8, chest: 0.7, back: 0.7, shoulders: 0.5, triceps: 0.6, traps: 1.0, calves: 1.6, biceps: 0.35, abs: 0.4, lowerback: 0.8 }, i: { quads: 0.5, hams: 0.4, chest: 0.45, shoulders: 0.3, biceps: 0.3, triceps: 0.35, calves: 1.2, abs: 0.4, traps: 1.0, back: 0.5 } },
  cb: { c: { back: 0.6, chest: 0.4, shoulders: 0.3, triceps: 0.35, biceps: 0.3, quads: 0.6, hams: 0.4, abs: 0.4, traps: 0.6 }, i: { triceps: 0.3, biceps: 0.25, shoulders: 0.08, chest: 0.15, back: 0.4, abs: 0.4, forearms: 0.2, traps: 0.5, hams: 0.15, quads: 0.15 } },
  ez: { c: { triceps: 0.6, biceps: 0.37 }, i: { biceps: 0.37, triceps: 0.37 } },
  kb: { c: {}, i: {} },
  ot: { c: {}, i: {} },
};
const LOWER = new Set(['quads', 'hams', 'calves', 'lowerback']);
/* Стаж из анкеты → точка на шкале норм Strength Level:
   до полугода — между «Новичком» и «Начинающим», 0,5–2 года — почти «Средний», 2+ — между «Средним» и «Продвинутым». */
export const LEVEL_SCORE = { b: 1.3, i: 2.8, e: 3.7 };
/* «база» группы мышц — по нормам жима лёжа (верх) и приседа (низ) для твоего веса, пола и возраста */
export function strengthBase(p, g, level = p.level) {
  const s = LEVEL_SCORE[level || 'b'] || LEVEL_SCORE.b; const pp = { ...p, weight: +p.weight || 70 };
  return LOWER.has(g) ? S.baseKgAt('squat', pp, s) / 1.15 : S.baseKgAt('bench', pp, s) / 0.85;
}
export function estimate1RM(p, e, level) {
  // контрольные упражнения — прямо по таблице норм
  const lv = level || p.level || 'b';
  const direct = S.kgAt(e.id, { ...p, weight: +p.weight || 70 }, LEVEL_SCORE[lv] || LEVEL_SCORE.b);
  if (direct) return direct;
  const base = strengthBase(p, e.g, lv);
  if (/Sumo_Deadlift|Trap_Bar/.test(e.id)) return base * 1.15;
  if (/Plate/.test(e.id)) return base * 0.12;
  const isoLike = /Fl(y|ye|yes)|Raise|Curl|Extension|Kickback|Crossover|Pullover|Lateral|Butterfly/.test(e.id);
  const mech = isoLike ? 'i' : e.mech;
  const eq = /Smith/.test(e.id) ? 'bb' : e.eq;
  const t = RATIO[eq] || RATIO.ot; let r = (t[mech] || t.c)[e.g];
  if (/Smith/.test(e.id) && r) r *= 0.9;
  if (/Stiff|Romanian/.test(e.id) && r) r *= 0.85;
  if (e.g === 'biceps' && r) { if (/Hammer/.test(e.id)) r *= 1.1; else if (/Concentration|Preacher|Spider|Incline/.test(e.id)) r *= 0.85; }
  const dflt = { kb: mech === 'c' ? 0.25 : 0.15, ot: 0.3 }[e.eq] ?? (mech === 'c' ? 0.35 : 0.2);
  return base * (r ?? dflt);
}
const KB = [4, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32, 40, 48];
export function roundW(w, eq) {
  if (eq === 'kb') return KB.reduce((a, b) => Math.abs(b - w) < Math.abs(a - w) ? b : a);
  if (eq === 'db') { if (w <= 10) return Math.max(1, Math.round(w)); return Math.round(w / 2) * 2; }
  if (eq === 'bb') return Math.max(20, Math.round(w / 2.5) * 2.5);
  if (eq === 'ez') return Math.max(10, Math.round(w / 2.5) * 2.5);
  return Math.max(2.5, Math.round(w / 2.5) * 2.5);
}
/* ближайший доступный вес не тяжелее w */
export function floorW(w, eq) {
  if (eq === 'kb') return [...KB].reverse().find(k => k <= w + 1e-9) || KB[0];
  let r = roundW(w, eq); const st = eq === 'db' ? (w <= 10 ? 1 : 2) : 2.5;
  while (r > w + 1e-9 && r - st >= roundW(0, eq)) r = roundW(r - st, eq);
  return r;
}
export function stepUp(w, eq) {
  if (eq === 'kb') return KB.find(k => k > w) || w + 4;
  if (eq === 'db') return w < 10 ? w + 1 : w + 2;
  if (eq === 'mc' || eq === 'cb') return w < 50 ? w + 2.5 : w + 5;
  return w + 2.5;
}
/* максимум на 1 раз: среднее Эпли и Бжицки (до 12 повторов), дальше — Эпли */
export function epley(w, r) { return S.e1rm(w, r); }
export const e1rm = S.e1rm;
/* сколько реально поднято за подход (для тоннажа): гантели и гири — две руки, плюс вес платформы.
   Одной рукой/одним снарядом: гоблет, турецкий подъём, мельница, «восьмёрка» и подобное — не удваиваем. */
const ONE_HAND = /One-Arm|One_Arm|Single|One-Legged|One Arm|Alternat|Goblet|Turkish_Get-Up|Windmill|Figure_8|Pass_Between|Pistol|Seated_Press_Kettlebell|Kettlebell_Seated|Kettlebell_Dead_Clean|Hang_Clean|Sumo_High_Pull|Bottoms_Up/i;
export function liftMult(e) { if (!e) return 1; if ((e.eq === 'db' || e.eq === 'kb') && !ONE_HAND.test(e.id)) return 2; return 1; }
export const PLATFORM = /Leg_Press|Hack_Squat|Calf_Press|Calf-Machine|Standing_Calf_Raises|Seated_Calf_Raise|Lying_Machine_Squat|Smith|Sled|Chair_Squat/;
export function isPlatform(e) { return !!e && e.eq === 'mc' && PLATFORM.test(e.id) || /Smith/.test(e?.id || ''); }
/* плиты на штангу: что вешать на каждую сторону */
export function plates(total, bar = 20) {
  let side = Math.max(0, (total - bar) / 2); const out = [];
  for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) { while (side >= p - 1e-9) { out.push(p); side = Math.round((side - p) * 100) / 100; } }
  return { per: out, left: side };
}

/* Сила из похожих упражнений: насколько ты сильнее/слабее «нормы» в этой группе мышц */
export function groupFactor(p, g, exs) {
  const rs = [];
  for (const [id, st] of Object.entries(exs || {})) {
    const e = exById[id]; if (!e || (g && e.g !== g) || isBodyweight(e) || !(st?.n >= 1) || !st.e1rm) continue;
    rs.push(st.e1rm / estimate1RM(p, e));
  }
  if (!rs.length) return null;
  rs.sort((a, b) => a - b); const m = rs[Math.floor(rs.length / 2)];
  return Math.max(0.5, Math.min(2, m));
}
/* ctx: { exs — все состояния упражнений, brk — множитель после перерыва } */
export function suggestWeight(p, e, st, reps, ctx = {}) {
  if (isBodyweight(e) || isTimed(e)) return 0;
  const fat = ctx.fat || 1; let w;
  if (st?.w) {
    // вес из прошлого раза; если сейчас упражнение стоит в другом месте тренировки (другая усталость) — пересчитываем
    const ratio = fat / (st.fat || 1); w = Math.abs(ratio - 1) > 0.03 ? st.w * ratio : st.w;
  } else if (st?.e1rm) w = S.weightFor(st.e1rm, reps) * fat;
  else {
    // первый раз — с запасом: есть упражнения на эту мышцу — от них (×0.9); нет — нормы: базовые 85%, тренажёры и прочее 78%
    const f = groupFactor(p, e.g, ctx.exs);
    w = S.weightFor(estimate1RM(p, e) * (f ? f * 0.9 : S.isControl(e.id) ? 0.85 : 0.78), reps) * fat;
  }
  const k = (ctx.brk || 1) * (ctx.deload ? 0.9 : 1) * (ctx.feel || 1) * (ctx.heal || 1);
  w = roundW(w * k, e.eq);
  if (e.eq === 'db' && ctx.dbMax && w > ctx.dbMax) w = ctx.dbMax;
  return w;
}
export function isCalibrated(st) { return (st?.n || 0) >= 2 || !!st?.tested; }

/* После тренировки: решаем, что будет в следующий раз.
   Возвращает новое состояние; поле note — что изменилось (для подсказки). */
const RIR = { easy: 3, ok: 1, hard: 0 };
export function applyResult(prev, e, sets, status, feel, rx, rirIn) {
  const s = { ...(prev || { n: 0, bonus: 0 }) }; delete s.note;
  if (status === 'skip') return s;
  const first = !(s.n > 0);
  s.n = (s.n || 0) + 1;
  if (isBodyweight(e) || isTimed(e)) {
    if (status === 'done') s.bonus = Math.min(12, (s.bonus || 0) + ({ easy: 2, ok: 1, hard: 0 }[feel] ?? 1));
    else s.bonus = Math.max(-4, (s.bonus || 0) - 1);
    return s;
  }
  // усталость: подход после другого упражнения на ту же мышцу (или на следующий день) делался уставшим.
  // Веса в состоянии — реальные для такого же положения в тренировке (s.fat), а максимум (e1rm) храним «на свежую голову»
  const rawW = Math.max(0, ...sets.map(x => x.w || 0)); const atFloor = rawW > 0 && rawW <= roundW(0, e.eq) * 1.001;
  const fat = rx.fat || 1;
  const ws = sets.filter(x => x.w > 0 && x.r > 0);
  if (!ws.length) {
    // ни одного повтора с весом — снижаем на 20%; если это уже пустой гриф — подсказываем замену
    const w0 = Math.max(0, ...sets.map(x => x.w || 0)); if (!(w0 > 0)) return s;
    const nw = roundW(w0 * 0.8, e.eq); s.w = nw; s.reps = rx.lo; s.fails = 0; s.note = nw >= w0 ? 'floor' : 'down';
    return s;
  }
  const { lo, hi } = rx; const target = rx.target;
  // максимум считаем с учётом «запаса»: на «Легко» ты сделал бы ещё ~3 повтора, на «Нормально» ~1;
  // в режиме для опытных берём RIR, который ввёл человек
  const rir = status === 'done' ? (Number.isFinite(rirIn) ? Math.max(0, Math.min(5, rirIn)) : (RIR[feel] ?? 1)) : 0;
  const vals = ws.map(x => S.e1rm(x.w, x.r + (x.r >= target ? rir : 0)));
  const usedW = Math.max(...ws.map(x => x.w));
  const main = ws.filter(x => x.w >= usedW * 0.95);
  const minR = Math.min(...main.map(x => x.r)), maxR = Math.max(...main.map(x => x.r));
  const e1 = status === 'done' ? Math.max(...vals) : vals.reduce((a, b) => a + b, 0) / vals.length; // сегодняшний максимум (с усталостью)
  s.e1rm = Math.round(e1 / fat * 10) / 10; s.fat = fat;
  s.best = Math.max(s.best || 0, Math.round(Math.max(...ws.map(x => S.e1rm(x.w, x.r))) / fat * 10) / 10);
  s.w = usedW;
  // засчитываем, если цель сделана в лучшем подходе, а в худшем не больше чем на 1 меньше:
  // обычное падение повторов к последним подходам не должно запирать прогресс навсегда
  const hit = status === 'done' && maxR >= target && minR >= target - 1;
  if (hit) {
    s.fails = 0; s.okW = usedW;
    const extra = maxR - target;
    let nw = null, reps = target;
    if (feel === 'easy' || extra >= 3) {
      // «Легко» или сделал на 3+ повтора больше плана → вес мал: прибавляем (~7,5%, второй раз подряд / первый раз ~15%),
      // но не больше, чем позволяет запас: после прибавки должен остаться хотя бы 1 повтор в запасе.
      // Чем дольше подряд «Легко», тем больший запас предполагаем (3, 5, 7… повторов)
      const run = (prev?.easy || 0); const big = first || run >= 1;
      const cool = (prev?.cool || 0) > 0 && maxR < hi; // недавно сорвались на большем весе — сначала доберём повторы
      const guess = S.e1rm(usedW, maxR + 3 + 2 * Math.min(5, run));
      const cap = S.weightFor(guess, target + 1);
      nw = cool ? null : floorW(Math.min(usedW * (big ? 1.15 : 1.075), cap), e.eq);
      if (!cool && !(nw > usedW)) nw = stepUp(usedW, e.eq) <= cap * 1.01 ? stepUp(usedW, e.eq) : null;
      // ближайший вес больше запаса (лёгкие гантели, блоки) — сначала повторы; упёрлись в потолок повторов или 3 раза подряд «Легко» — всё равно шаг веса
      // (но не если следующий вес больше на треть и более — тогда остаёмся на потолке повторов)
      if (!nw && (maxR >= hi || run >= 2) && stepUp(usedW, e.eq) <= usedW * 1.35) nw = stepUp(usedW, e.eq);
      if (!nw) { reps = maxR + 2; if (reps > hi) { reps = hi; s.note = 'ceil'; } } // упёрлись: повторы на потолке, а шаг веса огромный
    } else if (feel === 'hard') {
      reps = Math.min(hi, Math.max(target, maxR)); // тяжело, но сделал — закрепляем
    } else {
      // «Нормально» → +1 повтор, дошли до верха диапазона — вес
      reps = Math.max(target, maxR) + 1;
      if (reps > hi) nw = stepUp(usedW, e.eq);
    }
    s.easy = feel === 'easy' ? (prev?.easy || 0) + 1 : 0; s.cool = Math.max(0, (prev?.cool || 0) - 1);
    if (nw) {
      // сколько повторов реально выйдет с новым весом; на «Легко» прыгаем всегда,
      // на «Нормально» у верха диапазона — только если выйдет хотя бы низ диапазона − 2
      const can = Math.floor(S.repsAt(e1, nw));
      if (feel === 'easy' || extra >= 3) { s.w = nw; s.reps = Math.max(lo - 2, Math.min(target, can)); s.note = 'up'; }
      else if (can >= lo - 1) { s.w = nw; s.reps = Math.max(lo - 2, Math.min(target, can)); s.note = 'up'; }
      else { s.reps = Math.min(hi, Math.max(target, maxR) + 1); } // шаг веса слишком большой (лёгкие гантели) — сначала добираем повторы
    } else s.reps = Math.min(hi, reps);
  } else if (first || maxR < lo - 2) {
    // сильно мимо даже в лучшем подходе — вес правда велик: снижаем под реальную силу (не больше чем на 15%, кроме первого раза)
    let nw = floorW(S.weightFor(e1, lo) * 0.93, e.eq); if (!first) nw = Math.max(nw, floorW(usedW * 0.85, e.eq));
    s.w = Math.min(nw, usedW); s.reps = lo; s.fails = 0; s.note = s.w < usedW ? 'down' : null;
    if (prev?.okW && usedW > prev.okW) { s.w = Math.min(s.w, prev.okW); s.cool = 3; } // только что прибавили и сорвались — назад к проверенному весу
    if (atFloor && s.w <= roundW(0, e.eq)) s.note = 'floor'; // меньше пустого грифа / первой плитки не бывает
  } else {
    // не добрал в последних подходах — это усталость, вес оставляем и растим повторы от того, что получилось
    s.fails = (s.fails || 0) + 1;
    s.reps = Math.max(lo - 2, Math.min(target, Math.round((minR + maxR) / 2)));
    if (s.fails >= 3) { s.w = floorW(usedW * 0.9, e.eq); s.reps = lo; s.fails = 0; s.note = 'deload'; }
    if (s.fails >= 2 && atFloor) s.note = 'floor';
  }
  return s;
}

/* ---------- тест упражнения ----------
   Пробные подходы по 8 повторов: после «Легко» шагаем на ~20% (новичкам 12%), после «Нормально» на ~8% (5%),
   на «Тяжело» (ещё 1–2 повтора мог бы) — стоп. Не больше 5 подходов. */
export const TEST_REPS = 8, TEST_MAX = 5;
// рабочий вес = ~90% от веса «до отказа» на нужные повторы: в первом подходе запас 2–3 повтора, к последнему — 0–1
const WORK_K = 0.9;
const TEST_RIR = { easy: 4, ok: 2, hard: 1 };
export function fatigueK(sameBefore, yesterday) { return Math.pow(0.94, Math.min(2, sameBefore || 0)) * (yesterday ? 0.95 : 1); }
export function testStart(p, e, st, ctx = {}) {
  const f = groupFactor(p, e.g, ctx.exs);
  const one = st?.e1rm || estimate1RM(p, e) * (f || 1);
  return roundW(S.weightFor(one, TEST_REPS) * 0.6 * (ctx.fat || 1), e.eq);
}
export function testNext(p, e, steps) {
  const last = steps[steps.length - 1]; if (!last || last.f === 'hard' || steps.length >= TEST_MAX) return null;
  const nov = (p.level || 'b') === 'b';
  const k = last.f === 'easy' ? (nov ? 1.12 : 1.2) : (nov ? 1.05 : 1.08);
  let w = Math.max(stepUp(last.w, e.eq), roundW(last.w * k, e.eq));
  // после «Нормально» не перепрыгиваем предел: не тяжелее веса, с которым выйдет ещё r+1 повтор
  // («Легко» — запас неизвестен и может быть большим, там шагаем смело)
  if (last.f === 'ok') { const one = S.e1rm(last.w, last.r + TEST_RIR.ok); w = Math.min(w, Math.max(stepUp(last.w, e.eq), roundW(S.weightFor(one, last.r + 1), e.eq))); }
  return w;
}
/* итог теста: максимум с учётом запаса и усталости от предыдущих пробных подходов */
export function testResult(p, e, steps, rx, fat = 1) {
  let best = 0;
  steps.forEach((x, i) => {
    if (!(x.w > 0 && x.r > 0)) return;
    const heavy = steps.slice(0, i).filter(y => y.w >= x.w * 0.75).length;
    best = Math.max(best, S.e1rm(x.w / fat, x.r + (TEST_RIR[x.f] ?? 2)) * (1 + 0.015 * heavy));
  });
  if (!best) return null;
  const w = roundW(S.weightFor(best, rx.target) * WORK_K * fat, e.eq);
  return { e1rm: Math.round(best * 10) / 10, w };
}
/* состояние упражнения после теста или «знаю свой вес» */
export function seedState(prev, e, e1rm, rx, fat = 1) {
  const w = roundW(S.weightFor(e1rm, rx.target) * WORK_K, e.eq);
  return { ...(prev || { bonus: 0 }), n: Math.max(1, prev?.n || 0), e1rm, best: Math.max(prev?.best || 0, e1rm), w, reps: rx.target, okW: w, fails: 0, easy: 0, tested: today() };
}
/* «Знаю свой рабочий вес»: это и есть вес, от которого идём; если повторы сильно другие — пересчитываем */
export function knownState(prev, e, w, r, rx) {
  const one = Math.round(S.e1rm(w, r + 1) * 10) / 10; const st = seedState(prev, e, one, rx);
  if (Math.abs(r - rx.target) <= 2) { st.w = w; st.okW = w; st.reps = Math.max(rx.lo - 2, Math.min(rx.hi, r)); }
  else st.w = st.okW = roundW(S.weightFor(one, rx.target) * 0.95, e.eq);
  return st;
}

/* ---------- разминка ---------- */
const WARM_UPPER = [['Arm_Circles', 'Круги руками', '20 раз'], ['Shoulder_Circles', 'Круги плечами', '15 раз'], ['Cat_Stretch', 'Кошка', '8 раз'], ['Inchworm', 'Гусеница', '5 раз']];
const WARM_LOWER = [['Standing_Hip_Circles', 'Круги тазом', '10 в каждую сторону'], ['Knee_Circles', 'Круги коленями', '10 раз'], ['Worlds_Greatest_Stretch', 'Лучшая растяжка в мире', '4 на ногу'], ['Bodyweight_Squat', 'Приседания без веса', '15 раз']];
export function warmup(profile, exIds, getState, ctx) {
  const gs = new Set(exIds.map(id => exById[id]?.g));
  const lower = ['quads', 'hams', 'calves', 'lowerback'].some(g => gs.has(g));
  const upper = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'traps'].some(g => gs.has(g));
  let moves = [];
  if (upper) moves = moves.concat(WARM_UPPER);
  if (lower) moves = moves.concat(WARM_LOWER);
  if (!moves.length) moves = WARM_UPPER.slice(0, 2).concat(WARM_LOWER.slice(0, 2));
  if (upper && lower) moves = [WARM_UPPER[0], WARM_UPPER[1], WARM_UPPER[3], WARM_LOWER[0], WARM_LOWER[2], WARM_LOWER[3]];
  // разминочные подходы перед первым упражнением с весом
  let sets = null, first = null;
  for (const id of exIds) {
    const e = exById[id]; if (!e || isBodyweight(e) || isTimed(e)) continue;
    const st = getState(id); const rx = prescription(profile, e, st); const w = suggestWeight(profile, e, st, rx.target, ctx);
    if (w < 10) break;
    first = e;
    const pts = profile.goal === 'strength' ? [[0.4, 10], [0.6, 5], [0.8, 3], [0.9, 1]] : w >= 40 ? [[0.4, 10], [0.6, 6], [0.8, 3]] : [[0.5, 10], [0.75, 5]];
    sets = pts.map(([k, r]) => ({ w: roundW(Math.max(k * w, e.eq === 'bb' ? 20 : 0), e.eq), r, pct: Math.round(k * 100) }));
    sets = sets.filter((x, i) => i === 0 || x.w > sets[i - 1].w);
    break;
  }
  return { cardio: 'Дорожка, велосипед или эллипс — 5 минут в лёгком темпе', moves, sets, first };
}

/* номер недели с момента регистрации: «Неделя 1», «Неделя 2»… */
export function userWeekNo(createdAt, wk) {
  const start = mondayOf(new Date(createdAt || Date.now()));
  const cur = dateOfDay(wk, 0);
  return Math.max(1, Math.round((cur - start) / (7 * 86400000)) + 1);
}

export function fmtW(w) { return (Math.round(w * 10) / 10).toString().replace('.', ','); }
export function repsText(rx) { if (rx.time) return `${rx.target} сек`; if (rx.dp) return String(rx.target); return rx.lo === rx.hi ? `${rx.lo}` : `${rx.lo}–${rx.hi}`; }
export function workoutMinutes(n, rest) { return Math.round(n * (3.5 * (rest + 45) / 60) + 8); }

/* ================= аналитика для опытных ================= */

// недельный объём: сколько рабочих подходов на группу — и в каких пределах норма
export const VOLUME_NORMS = {
  chest: [10, 20], back: [10, 20], quads: [10, 20], hams: [8, 16], shoulders: [8, 16],
  biceps: [6, 14], triceps: [6, 14], calves: [6, 16], abs: [6, 16], traps: [4, 12], forearms: [4, 12], lowerback: [4, 12],
};
export function weekVolume(logs, wk) {
  const out = {};
  for (const l of logs || []) {
    if (l.st === 'skip' || l.wk !== wk) continue;
    const e = exById[l.ex]; if (!e) continue;
    const n = (l.s || []).length;
    out[e.g] = (out[e.g] || 0) + n;
  }
  return out;
}
export function volumeGrade(g, n) {
  const [lo, hi] = VOLUME_NORMS[g] || [6, 16];
  if (!n) return 'none';
  if (n < lo) return 'low';
  if (n > hi) return 'high';
  return 'ok';
}
/* лучший подход по расчётному максимуму — для рекордов */
export function prs(logs) {
  const best = {};
  for (const l of logs || []) {
    if (l.st === 'skip') continue;
    for (const [w, r] of l.s || []) {
      if (!(r > 0) || r > 12) continue;
      const v = w > 0 ? epley(w, r) : r;
      const cur = best[l.ex];
      if (!cur || v > cur.v) best[l.ex] = { ex: l.ex, v, w, r, d: l.d };
    }
  }
  return best;
}
/* рекорды за всё время + насколько побит предыдущий */
export function prHistory(logs) {
  const by = {};
  for (const l of logs || []) {
    if (l.st === 'skip') continue;
    for (const [w, r] of l.s || []) {
      if (!(r > 0) || r > 12) continue;
      const v = w > 0 ? epley(w, r) : r;
      (by[l.ex] = by[l.ex] || []).push({ v, w, r, d: l.d });
    }
  }
  const out = {};
  for (const [ex, arr] of Object.entries(by)) {
    arr.sort((a, b) => b.v - a.v || a.d.localeCompare(b.d));
    const top = arr[0];
    const prev = arr.find(x => x.d < top.d);
    out[ex] = { ...top, prev: prev?.v || 0, gain: prev ? Math.round((top.v - prev.v) * 10) / 10 : 0 };
  }
  return out;
}
/* дневник: что делали в конкретный день */
export function diary(logs, d) {
  return (logs || []).filter(l => l.d === d && l.st !== 'skip');
}
/* текстовый разбор недели: рост, застой, объём */
export function weekReview(logs, wk, profile) {
  const lines = [];
  const vol = weekVolume(logs, wk);
  const groups = Object.keys(vol).sort((a, b) => vol[b] - vol[a]);
  const low = groups.filter(g => volumeGrade(g, vol[g]) === 'low');
  const ok = groups.filter(g => volumeGrade(g, vol[g]) === 'ok');
  if (groups.length) {
    const top = groups.slice(0, 3).map(g => `${GROUP_SHORT[g]} ${vol[g]}`).join(', ');
    lines.push(`Объём за неделю: ${top}${ok.length ? '' : ''}.`);
    if (low.length) lines.push(`Мало подходов: ${low.map(g => GROUP_SHORT[g]).join(', ')} — добавь 2–3 подхода.`);
  } else lines.push('На этой неделе ещё нет отмеченных подходов.');
  // застой: упражнение не растёт 3 недели при 3+ тренировках
  const byEx = {};
  for (const l of logs || []) { if (l.st === 'skip') continue; (byEx[l.ex] = byEx[l.ex] || []).push(l); }
  let stale = 0;
  for (const [id, ls] of Object.entries(byEx)) {
    if (ls.length < 3) continue;
    const recent = ls.filter(l => l.wk === wk || weekDiff(l.wk, wk) <= 3);
    if (recent.length < 3) continue;
    const bests = recent.map(l => Math.max(0, ...(l.s || []).map(([w, r]) => w > 0 ? epley(w, r) : r)));
    if (Math.max(...bests) - Math.min(...bests) < 0.6 && stale < 2) { stale++; lines.push(`${exById[id]?.name || id}: три недели без роста — смени вес или диапазон.`); }
  }
  return lines;
}
function weekDiff(a, b) { return Math.abs(weekNum(a) - weekNum(b)) + Math.abs(+a.slice(0, 4) - +b.slice(0, 4)) * 53; }
