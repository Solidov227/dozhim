import { EX } from './data.js';

/* ---------- справочники ---------- */
export const GROUPS = {
  chest: 'Грудь', back: 'Спина', shoulders: 'Плечи', biceps: 'Бицепс', triceps: 'Трицепс',
  quads: 'Передняя часть бедра', hams: 'Ягодицы и задняя часть бедра', calves: 'Икры', abs: 'Пресс',
  traps: 'Трапеции', forearms: 'Предплечья', lowerback: 'Поясница'
};
export const EQUIP = { bb: 'Штанга', db: 'Гантели', cb: 'Блок', mc: 'Тренажёр', bw: 'Свой вес', ez: 'EZ-гриф', kb: 'Гиря', ot: 'Снаряд' };
export const GOALS = {
  lose:     { name: 'Похудение',              c: [3, 12, 15], i: [3, 12, 15], rest: 60 },
  mass:     { name: 'Набор массы',            c: [4, 8, 10],  i: [3, 10, 12], rest: 90 },
  strength: { name: 'Сила',                   c: [5, 5, 6],   i: [3, 8, 10],  rest: 150 },
  tone:     { name: 'Рельеф и выносливость',  c: [3, 15, 20], i: [3, 15, 20], rest: 45 },
  keep:     { name: 'Поддержание формы',      c: [3, 10, 12], i: [3, 10, 12], rest: 75 },
};
export const LEVELS = { b: 'Новичок (до полугода)', i: 'Средний (0,5–2 года)', e: 'Опытный (2+ года)' };
export const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
export const DAYS_FULL = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];

export const exById = {};
for (const e of EX) {
  exById[e[0]] = { id: e[0], name: e[1], g: e[2], eq: e[3], mech: e[4] === 'i' ? 'i' : 'c', lvl: e[5], staple: !!e[6], flags: e[7], sec: e[8] ? e[8].split(',') : [] };
}
export const ALL = Object.values(exById);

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

/* ---------- блоки дней ---------- */
// слот: [группа, механика c/i/null]
const B = (title, slots) => ({ title, slots });
export const BLOCKS = {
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
  chest:      B('Грудь',                   [['chest','c'],['chest','c'],['chest',null],['chest','i'],['chest','i'],['abs',null],['abs',null],['chest',null]]),
  back:       B('Спина',                   [['back','c'],['back','c'],['back','c'],['back',null],['traps',null],['lowerback',null],['back','i'],['traps',null]]),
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

export function exercisesPerDay(duration) { return { 45: 5, 60: 6, 75: 7, 90: 8 }[duration] || 6; }

/* ---------- профиль → неделя ---------- */
export function buildWeek(profile, wk, uid) {
  const days = [...profile.days].sort((a, b) => a - b);
  const n = exercisesPerDay(profile.duration);
  const wnum = weekNum(wk);
  let blocks, comboTitle;
  if (profile.split === 'full') {
    blocks = days.map((_, i) => FULL_CYCLE[(i + wnum) % 3]);
    comboTitle = 'Всё тело каждую тренировку';
  } else {
    const cnt = Math.min(days.length, 6);
    const opts = SPLIT_COMBOS[cnt] || SPLIT_COMBOS[3];
    blocks = [...opts[wnum % opts.length]];
    if (days.length === 7) blocks.push('recovery');
    comboTitle = null;
  }
  // расставляем блоки по дням так, чтобы соседние дни не грузили одни и те же мышцы
  let best = blocks, bestScore = Infinity;
  const perms = blocks.length <= 7 ? permutations(blocks) : [blocks];
  for (const p of perms) {
    let s = 0;
    for (let i = 0; i < days.length; i++) {
      const j = (i + 1) % days.length; if (i === j) continue;
      const gap = (days[j] - days[i] + 7) % 7;
      if (gap === 1) s += overlap(p[i], p[j], n) * (j === 0 ? 0.5 : 1);
    }
    if (s < bestScore) { bestScore = s; best = p; }
  }
  const week = { key: wk, n, plan: {}, ex: {}, repl: {}, res: {} };
  days.forEach((d, i) => { week.plan[d] = best[i]; });
  for (const d of days) week.ex[d] = pickDay(profile, best[days.indexOf(d)], n, `${uid}|${wk}|${d}`);
  if (!comboTitle) comboTitle = days.map(d => BLOCKS[week.plan[d]].title).join(' · ');
  week.title = comboTitle;
  return week;
}

/* ---------- подбор упражнений ---------- */
const LEVEL_OK = { b: ['b'], i: ['b', 'i'], e: ['b', 'i', 'e'] };
const EQ_WEIGHT = { bb: 2.2, db: 2.2, cb: 2, mc: 2, ez: 1.4, bw: 1.2, ot: 0.9, kb: 0.45 };
function avoidFlags(profile) { return (profile.injuries || []).map(x => ({ knees: 'k', back: 'b', shoulders: 's', elbows: 'e' }[x])).filter(Boolean); }
export function preferredPool(profile, group, mech) {
  const av = avoidFlags(profile);
  return ALL.filter(e => e.g === group && LEVEL_OK[profile.level || 'b'].includes(e.lvl) && !av.some(f => e.flags.includes(f)) && (!mech || e.mech === mech));
}
function pattern(e) { const m = e.id.match(/Squat|Deadlift|Bench_Press|Chest_Press|Leg_Press|Lunge/); return m ? m[0] : null; }
function slotPick(profile, group, mech, used, r) {
  const pats = new Set([...used].map(id => pattern(exById[id])).filter(Boolean));
  const fresh = l => { const f = l.filter(e => !pattern(e) || !pats.has(pattern(e))); return f.length ? f : l; };
  let pool = fresh(preferredPool(profile, group, mech).filter(e => !used.has(e.id)));
  if (!pool.length) pool = preferredPool(profile, group, null).filter(e => !used.has(e.id));
  if (!pool.length) pool = ALL.filter(e => e.g === group && !used.has(e.id));
  if (!pool.length) return null;
  const first = used.size < 2;
  return pickWeighted(pool, e => (e.staple ? (first ? 10 : 5) : 1) * eqWeight(e), r).id;
}
function eqWeight(e) {
  if (e.eq === 'bw') return { abs: 1.5, back: 1.2, triceps: 0.8, chest: 0.5 }[e.g] ?? 0.25;
  return EQ_WEIGHT[e.eq] || 1;
}
export function pickDay(profile, block, n, seed) {
  const r = rng(seed); const used = new Set(); const out = [];
  for (const [g, m] of BLOCKS[block].slots.slice(0, n)) { const id = slotPick(profile, g, m, used, r); if (id) { used.add(id); out.push(id); } }
  return out;
}

/* Замена: сначала новые подходящие, потом вообще любые на эту группу,
   и только когда всё перебрано — по кругу возвращаются отменённые. */
export function replaceExercise(profile, week, day, slot) {
  const cur = week.ex[day][slot]; const g = exById[cur].g;
  const st = week.repl[day]?.[slot] || { seen: [cur], rej: [] };
  if (!st.seen.includes(cur)) st.seen.push(cur);
  if (!st.rej.includes(cur)) st.rej.push(cur);
  const others = new Set(week.ex[day].filter((_, i) => i !== slot));
  const seen = new Set(st.seen);
  const r = Math.random;
  let fate = false;
  let pool = preferredPool(profile, g, null).filter(e => !seen.has(e.id) && !others.has(e.id));
  if (!pool.length) pool = ALL.filter(e => e.g === g && !seen.has(e.id) && !others.has(e.id));
  if (!pool.length) {
    fate = true;
    pool = st.rej.filter(id => id !== cur && !others.has(id)).map(id => exById[id]);
    if (!pool.length) pool = ALL.filter(e => e.g === g && e.id !== cur && !others.has(e.id));
    if (!pool.length) return { id: cur, fate: true };
  }
  const next = pickWeighted(pool, e => (e.staple ? 3 : 1) * eqWeight(e), r).id;
  if (!st.seen.includes(next)) st.seen.push(next);
  week.repl[day] = week.repl[day] || {}; week.repl[day][slot] = st;
  week.ex[day][slot] = next;
  if (week.res[day]) delete week.res[day][slot];
  return { id: next, fate };
}

/* ---------- подходы, повторы, веса ---------- */
export function isBodyweight(e) { return e.eq === 'bw' || (e.eq === 'ot' && !/Trap_Bar|Plate|Weighted_Bench|Svend/.test(e.id)); }
export function isTimed(e) { return e.flags.includes('t'); }
export function prescription(profile, e, exState) {
  const G = GOALS[profile.goal] || GOALS.keep;
  let [sets, lo, hi] = e.mech === 'c' && e.g !== 'abs' && e.g !== 'calves' ? G.c : G.i;
  if (e.g === 'abs' || e.g === 'calves' || e.g === 'forearms') { lo = Math.max(lo, 12); hi = Math.max(hi, 20); sets = Math.min(sets, 3); }
  if (isTimed(e)) return { sets: 3, time: true, lo: 30, hi: 60, target: Math.min(90, 30 + (exState?.bonus || 0) * 5), rest: 45 };
  if (isBodyweight(e)) {
    const b = exState?.bonus || 0;
    const lv = profile.level || 'b';
    const base = (e.g === 'abs' || e.g === 'calves') ? 15 : (e.g === 'back' || e.g === 'lats') ? { b: 5, i: 8, e: 12 }[lv] : { b: 8, i: 12, e: 15 }[lv];
    const t = Math.max(5, Math.min(30, Math.round(Math.min(hi, base) + b)));
    return { sets, lo: t, hi: t, target: t, bw: true, rest: G.rest };
  }
  return { sets, lo, hi, target: Math.round((lo + hi) / 2), rest: G.rest };
}
const RATIO = {
  bb: { c: { quads: 1.0, hams: 1.0, lowerback: 1.0, chest: 0.75, back: 0.65, shoulders: 0.5, triceps: 0.6, traps: 1.0, calves: 1.0, biceps: 0.35, abs: 0.3, forearms: 0.3 }, i: { biceps: 0.33, triceps: 0.3, shoulders: 0.22, chest: 0.3, forearms: 0.3, calves: 1.0, traps: 1.0, abs: 0.3, back: 0.4, hams: 0.6, quads: 0.6, lowerback: 0.6 } },
  db: { c: { chest: 0.3, shoulders: 0.2, back: 0.3, quads: 0.25, hams: 0.3, triceps: 0.25, traps: 0.4, biceps: 0.15, calves: 0.3, abs: 0.15, lowerback: 0.3, forearms: 0.12 }, i: { biceps: 0.14, triceps: 0.12, shoulders: 0.08, chest: 0.13, traps: 0.4, calves: 0.3, forearms: 0.12, abs: 0.15, back: 0.2, hams: 0.2, quads: 0.2 } },
  mc: { c: { quads: 1.5, hams: 0.8, chest: 0.7, back: 0.7, shoulders: 0.5, triceps: 0.6, traps: 1.0, calves: 1.6, biceps: 0.35, abs: 0.4, lowerback: 0.8 }, i: { quads: 0.5, hams: 0.4, chest: 0.45, shoulders: 0.3, biceps: 0.3, triceps: 0.35, calves: 1.2, abs: 0.4, traps: 1.0, back: 0.5 } },
  cb: { c: { back: 0.6, chest: 0.4, shoulders: 0.3, triceps: 0.35, biceps: 0.3, quads: 0.6, hams: 0.4, abs: 0.4, traps: 0.6 }, i: { triceps: 0.3, biceps: 0.25, shoulders: 0.08, chest: 0.15, back: 0.4, abs: 0.4, forearms: 0.2, traps: 0.5, hams: 0.15, quads: 0.15 } },
  ez: { c: { triceps: 0.5, biceps: 0.33 }, i: { biceps: 0.3, triceps: 0.27 } },
  kb: { c: {}, i: {} },
  ot: { c: {}, i: {} },
};
export function strengthBase(p) {
  const lvl = { b: 1.0, i: 1.35, e: 1.7 }[p.level || 'b'];
  const sex = p.sex === 'f' ? 0.6 : 1.0;
  const age = p.age < 16 ? 0.7 : p.age > 55 ? 0.8 : p.age > 40 ? 0.9 : 1.0;
  return (p.weight || 70) * lvl * sex * age;
}
export function estimate1RM(p, e) {
  if (/Trap_Bar/.test(e.id)) return strengthBase(p) * 1.1;
  if (/Plate/.test(e.id)) return strengthBase(p) * 0.12;
  const isoLike = /Fl(y|ye|yes)|Raise|Curl|Extension|Kickback|Crossover|Pullover|Lateral|Butterfly/.test(e.id);
  const mech = isoLike ? 'i' : e.mech;
  const eq = /Smith/.test(e.id) ? 'bb' : e.eq;
  const t = RATIO[eq] || RATIO.ot; let r = (t[mech] || t.c)[e.g];
  if (/Smith/.test(e.id) && r) r *= 0.9;
  const dflt = { kb: mech === 'c' ? 0.25 : 0.15, ot: 0.3 }[e.eq] ?? (mech === 'c' ? 0.35 : 0.2);
  return strengthBase(p) * (r ?? dflt);
}
export function roundW(w, eq) {
  if (eq === 'kb') { const k = [4, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32, 40, 48]; return k.reduce((a, b) => Math.abs(b - w) < Math.abs(a - w) ? b : a); }
  if (eq === 'db') { if (w <= 10) return Math.max(1, Math.round(w)); return Math.round(w / 2) * 2; }
  if (eq === 'bb') return Math.max(20, Math.round(w / 2.5) * 2.5);
  if (eq === 'ez') return Math.max(10, Math.round(w / 2.5) * 2.5);
  return Math.max(2.5, Math.round(w / 2.5) * 2.5);
}
export function epley(w, r) { return w * (1 + r / 30); }
export function suggestWeight(p, e, exState, reps) {
  if (isBodyweight(e) || isTimed(e)) return 0;
  if (exState?.e1rm) return roundW(exState.e1rm / (1 + reps / 30), e.eq);
  return roundW(estimate1RM(p, e) / (1 + reps / 30) * 0.85, e.eq);
}
export function isCalibrated(exState) { return (exState?.n || 0) >= 2; }

/* после записи результата пересчитываем силу на упражнении */
export function applyResult(exState, e, sets, status, feel, rx) {
  const s = { ...(exState || { n: 0, bonus: 0 }) };
  if (status === 'skip') return s;
  s.n = (s.n || 0) + 1;
  const bw = isBodyweight(e) || isTimed(e);
  if (bw) {
    const allHit = status === 'done';
    if (allHit) s.bonus = Math.min(12, (s.bonus || 0) + ({ easy: 2, ok: 1, hard: 0 }[feel] ?? 1));
    else s.bonus = Math.max(-4, (s.bonus || 0) - 1);
    return s;
  }
  const vals = sets.filter(x => x.w > 0 && x.r > 0).map(x => epley(x.w, x.r));
  if (!vals.length) return s;
  // всё сделал — берём лучший подход; не всё — среднее по подходам, чтобы вес честно снизился
  const best = status === 'done' ? Math.max(...vals) : vals.reduce((a, b) => a + b, 0) / vals.length;
  const prev = s.e1rm || 0;
  if (status === 'done') {
    const bump = { easy: 1.05, ok: 1.025, hard: 1.0 }[feel] ?? 1.02;
    s.e1rm = prev ? Math.max(prev, best) * bump : best * (feel === 'easy' ? 1.05 : 1);
  } else {
    s.e1rm = prev ? Math.min(prev, Math.max(best, prev * 0.95)) : best * (feel === 'hard' ? 0.95 : 1);
  }
  s.e1rm = Math.round(s.e1rm * 10) / 10;
  return s;
}

export function fmtW(w) { return (Math.round(w * 10) / 10).toString().replace('.', ','); }
export function repsText(rx) { if (rx.time) return `${rx.target} сек`; return rx.lo === rx.hi ? `${rx.lo}` : `${rx.lo}–${rx.hi}`; }
export function workoutMinutes(n, rest) { return Math.round(n * (3.5 * (rest + 45) / 60) + 8); }
