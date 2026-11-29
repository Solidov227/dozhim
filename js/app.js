import { store } from './store.js';
import { PHRASES } from './phrases.js';
import { HOME } from './home.js';
import * as E from './engine.js';

const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IMG_REMOTE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
const img = (id, k = 0, cls = '') => {
  const e = E.exById[id];
  if (e?.custom) {
    const ph = (e.photos || [])[k] ?? (k > 0 ? null : null);
    if (!ph) return k === 0 ? `<span class="noimg ${cls}">${ic('dumbbell')}<small>${esc(E.GROUP_SHORT[e.g] || '')}</small></span>` : '';
    if (ph.startsWith('data:')) return `<img class="${cls}" src="${ph}" alt="">`;
    return `<img class="${cls}" data-media="${esc(ph.slice(2))}" alt="">`;
  }
  return `<img class="${cls}" src="img/ex/${id}/${k}.jpg" data-rid="${id}/${k}" alt="" loading="lazy" decoding="async">`;
};
const mediaFrames = e => e.custom && (e.photos || []).length < 2 ? img(e.id, 0, 'f0 solo') : img(e.id, 0, 'f0') + img(e.id, 1, 'f1');
// если картинок нет на нашем хостинге — берём из открытой базы
document.addEventListener('error', e => { const t = e.target; if (t.tagName === 'IMG' && t.dataset.rid && !t.dataset.tried) { t.dataset.tried = 1; t.src = IMG_REMOTE + t.dataset.rid + '.jpg'; } }, true);

/* ---------- иконки ---------- */
const I = {
  check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
  half: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  shuffle: '<path d="M4 7h3.5c2 0 3.2 1 4.3 2.6l1.4 2.2c1.1 1.6 2.3 2.7 4.3 2.7H20M17 12l3 2.5-3 2.5M4 17h3.5c1.3 0 2.2-.4 3-1.2M13.2 8.2c.8-.8 1.7-1.2 3-1.2H20M17 4.5L20 7l-3 2.5"/>',
  move: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4M10 15h5m-2-2l2 2-2 2"/>',
  timer: '<circle cx="12" cy="13.5" r="7"/><path d="M12 10v3.5l2.2 1.6M9.5 3h5"/>',
  week: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  house: '<path d="M4 11l8-6.5 8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z"/>',
  chart: '<path d="M4 19h16M7 15l3.5-4 3 2.5L18 8"/>',
  users: '<circle cx="9" cy="9" r="3.2"/><path d="M3.5 19c.6-3 2.8-4.6 5.5-4.6s4.9 1.6 5.5 4.6"/><circle cx="16.5" cy="8.5" r="2.6"/><path d="M15.5 13.6c2.4-.2 4.4 1.2 5 3.9"/>',
  user: '<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6"/>',
  minus: '<path d="M6 12h12"/>', plus: '<path d="M12 6v12M6 12h12"/>',
  back: '<path d="M14.5 6l-6 6 6 6"/>', chev: '<path d="M9.5 6l6 6-6 6"/>',
  undo: '<path d="M9 7L5 11l4 4"/><path d="M5 11h9a5 5 0 0 1 0 10h-2"/>',
  chat: '<path d="M5 6.5h14v9H10l-4 3v-3H5z"/>',
  send: '<path d="M4.5 12l15-7-5 15-2.5-6z"/>',
  pin: '<path d="M9 4h6l-1 5 3 3H7l3-3zM12 15v5"/>',
  list: '<path d="M8 7h11M8 12h11M8 17h11M4.5 7h.01M4.5 12h.01M4.5 17h.01"/>',
  dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6" fill="currentColor"/>',
  camera: '<rect x="3.5" y="7" width="17" height="12" rx="3"/><circle cx="12" cy="13" r="3.2"/><path d="M9 7l1.5-2.5h3L15 7"/>',
  flame: '<path d="M12 3c.5 3.5 4.5 5.5 4.5 10a4.5 4.5 0 0 1-9 0c0-2.2 1.2-3.6 2.3-4.6.2 1.4.9 2.4 1.9 2.9C11 9 11 6 12 3z"/>',
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

/* ---------- состояние ---------- */
const ui = { tab: 'week', day: E.dayIdx(), sub: null, timer: null };
let U = null; // store.user

function toast(msg, ms = 2600) {
  if (toastMute) return;
  let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.append(t); }
  t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), ms);
}
function save() { store.save(); }

/* ---------- мотивация ---------- */
function splash() {
  const phrase = PHRASES[Math.floor(Math.random() * PHRASES.length)];
  const el = document.createElement('div'); el.className = 'splash';
  el.innerHTML = `<button class="splash-x" aria-label="Закрыть">${ic('x')}</button><p class="splash-txt">${esc(phrase)}</p><div class="splash-bar"><i></i></div>`;
  document.body.append(el);
  const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 350); };
  el.addEventListener('click', close);
  setTimeout(close, 3200);
}

/* ---------- вход ---------- */
function renderLogin(err = '') {
  app.innerHTML = `<main class="login">
    <div class="logo-big">${logoSVG()}</div>
    <h1 class="brand">Дожим</h1>
    <p class="lead">Тренировки в зале с планом на неделю. Вход по имени и PIN, без почты.</p>
    <form id="loginForm" class="stack" autocomplete="off">
      ${store.remote?.needsTeam ? `<label class="field"><span>Код компании</span><input name="team" autocapitalize="off" autocorrect="off" value="${esc(store.team)}" placeholder="его даёт тот, кто позвал тебя" required></label>` : ''}
      <label class="field"><span>Имя</span><input name="name" maxlength="30" placeholder="Например, Дима" required></label>
      <label class="field"><span>PIN из 4 цифр</span><input name="pin" inputmode="numeric" pattern="\\d{4}" maxlength="4" placeholder="••••" required></label>
      ${err ? `<p class="err">${esc(err)}</p>` : ''}
      <button class="btn primary big" type="submit">Войти</button>
      <p class="hint">Новое имя — создаём профиль. Уже есть — входим с этим PIN.${store.remote ? '' : ' Общая база друзей пока не подключена, данные хранятся на этом телефоне.'}</p>
    </form></main>`;
  $('#loginForm').addEventListener('submit', async ev => {
    ev.preventDefault(); const f = new FormData(ev.target);
    const b = ev.target.querySelector('button'); b.disabled = true; b.textContent = 'Входим…';
    try { const r = await store.login(f.get('name'), f.get('pin'), f.get('team')); U = store.user; normalizeUser(); firstAch(); watchChat(); r.created || !U.profile ? startOnboarding() : renderMain(); }
    catch (e) { renderLogin(e.message); }
  });
}
function logoSVG() {
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="29" width="52" height="6" rx="3" fill="currentColor"/><rect x="11" y="17" width="9" height="30" rx="3" fill="currentColor"/><rect x="44" y="17" width="9" height="30" rx="3" fill="currentColor"/><rect x="3" y="23" width="5" height="18" rx="2" fill="currentColor"/><rect x="56" y="23" width="5" height="18" rx="2" fill="currentColor"/></svg>`;
}

/* ---------- анкета ---------- */
const STEPS = [
  { key: 'basic', title: 'Немного о тебе', render: p => `
    <div class="seg" data-name="sex">${[['m', 'Мужчина'], ['f', 'Женщина']].map(([v, t]) => `<button type="button" data-v="${v}" class="${p.sex === v ? 'on' : ''}">${t}</button>`).join('')}</div>
    <label class="field"><span>Дата рождения</span><input name="birth" type="date" max="${E.today()}" value="${p.birth ?? ''}"></label>
    <p class="hint">Возраст будет считаться сам. И в день рождения тебя ждёт сюрприз.</p>`,
    ok: p => p.sex && p.birth && E.ageOf(p) >= 10 && E.ageOf(p) <= 95 },
  { key: 'body', title: 'Рост и вес', render: p => `
    <label class="field"><span>Рост, см</span><input name="height" type="number" inputmode="numeric" min="120" max="230" value="${p.height ?? ''}"></label>
    <label class="field"><span>Вес, кг</span><input name="weight" type="number" inputmode="decimal" min="30" max="250" step="0.1" value="${p.weight ?? ''}"></label>`,
    ok: p => p.height >= 120 && p.weight >= 30 },
  { key: 'level', title: 'Опыт в зале', render: p => choice('level', Object.entries(E.LEVELS), p.level), ok: p => !!p.level },
  { key: 'goal', title: 'Какая цель', render: p => choice('goal', Object.entries(E.GOALS).map(([k, g]) => [k, g.name]), p.goal), ok: p => !!p.goal },
  { key: 'days', title: 'В какие дни ходишь в зал', render: p => `
    <div class="days-pick">${E.DAYS.map((d, i) => `<button type="button" data-day="${i}" class="${(p.days || []).includes(i) ? 'on' : ''}">${d}</button>`).join('')}</div>
    <p class="hint">Выбери от 1 до 7 дней. План раскидает нагрузку так, чтобы мышцы успевали отдыхать.</p>`,
    ok: p => (p.days || []).length >= 1 },
  { key: 'duration', title: 'Сколько длится тренировка', render: p => choice('duration', [[45, '45 минут'], [60, '1 час'], [75, '1 час 15 минут'], [90, '1,5 часа']], p.duration), ok: p => !!p.duration },
  { key: 'split', title: 'Как делить нагрузку', render: p => choice('split', [['groups', 'По группам мышц: каждый день своё, за неделю — всё тело'], ['full', 'Всё тело на каждой тренировке']], p.split), ok: p => !!p.split },
  { key: 'injuries', title: 'Есть ограничения?', render: p => `
    <div class="chips" data-multi="injuries">${[['knees', 'Колени'], ['back', 'Спина'], ['shoulders', 'Плечи'], ['elbows', 'Локти и запястья']].map(([v, t]) => `<button type="button" data-v="${v}" class="${(p.injuries || []).includes(v) ? 'on' : ''}">${t}</button>`).join('')}</div>
    <p class="hint">Отмеченное — уберём упражнения, которые сильно грузят это место. Нет ограничений — просто жми «Дальше».</p>`, ok: () => true },
  { key: 'home', title: 'Занимаешься дома?', render: p => `
    <div class="seg" data-name="home">${[['no', 'Нет'], ['yes', 'Да']].map(([v, t]) => `<button type="button" data-v="${v}" class="${(p.home ? 'yes' : 'no') === v ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div class="${p.home ? '' : 'hidden'}" id="homeEq"><p class="sub">Что есть дома</p>
    <div class="chips" data-multi="homeEq">${[['db', 'Гантели'], ['bar', 'Турник'], ['bands', 'Резинки'], ['kb', 'Гиря']].map(([v, t]) => `<button type="button" data-v="${v}" class="${(p.homeEq || []).includes(v) ? 'on' : ''}">${t}</button>`).join('')}</div></div>
    <p class="hint">Если да — появится вкладка «Дом» с зарядкой, мини-тренировками и растяжкой.</p>`, ok: () => true },
];
function choice(name, opts, cur) {
  return `<div class="choice" data-name="${name}">${opts.map(([v, t]) => `<button type="button" data-v="${v}" class="${String(cur) === String(v) ? 'on' : ''}"><span>${t}</span>${ic('check')}</button>`).join('')}</div>`;
}
function startOnboarding(step = 0) {
  const p = U.profile ? { ...U.profile } : { injuries: [], days: [], homeEq: [] };
  ui.draft = p; renderStep(step);
}
function renderStep(i) {
  const p = ui.draft; const s = STEPS[i];
  app.innerHTML = `<main class="onb">
    <div class="onb-top">${i > 0 || U.profile ? `<button class="icon-btn" id="onbBack" aria-label="Назад">${ic('back')}</button>` : '<span></span>'}
      <div class="onb-prog"><i style="width:${((i + 1) / STEPS.length) * 100}%"></i></div><span class="onb-n">${i + 1}/${STEPS.length}</span></div>
    <h1 class="h1">${s.title}</h1>
    <form class="stack" id="onbForm" onsubmit="return false">${s.render(p)}</form>
    <div class="onb-foot"><button class="btn primary big" id="onbNext">${i === STEPS.length - 1 ? 'Собрать план' : 'Дальше'}</button></div></main>`;
  const form = $('#onbForm');
  const sync = () => {
    form.querySelectorAll('input').forEach(inp => { if (inp.value !== '') p[inp.name] = inp.type === 'date' ? inp.value : +inp.value; else delete p[inp.name]; });
    $('#onbNext').disabled = !s.ok(p);
  };
  form.addEventListener('input', sync);
  form.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    const g = b.parentElement;
    if (g.dataset.name) {
      const v = b.dataset.v; p[g.dataset.name] = /^\d+$/.test(v) ? +v : v;
      if (g.dataset.name === 'home') { p.home = v === 'yes'; $('#homeEq').classList.toggle('hidden', !p.home); }
      g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    } else if (g.dataset.multi) {
      const arr = p[g.dataset.multi] = p[g.dataset.multi] || []; const v = b.dataset.v;
      const k = arr.indexOf(v); k < 0 ? arr.push(v) : arr.splice(k, 1); b.classList.toggle('on');
    } else if (b.dataset.day) {
      const d = +b.dataset.day; p.days = p.days || []; const k = p.days.indexOf(d); k < 0 ? p.days.push(d) : p.days.splice(k, 1); b.classList.toggle('on');
    }
    sync();
  });
  sync();
  $('#onbBack')?.addEventListener('click', () => i > 0 ? renderStep(i - 1) : renderMain());
  $('#onbNext').addEventListener('click', () => {
    if (!s.ok(p)) return;
    if (i < STEPS.length - 1) return renderStep(i + 1);
    finishOnboarding();
  });
}
function finishOnboarding() {
  const p = ui.draft; p.days.sort((a, b) => a - b);
  const first = !U.profile;
  U.profile = p;
  if (!U.body?.length) U.body = [{ d: E.today(), w: p.weight }];
  const wk = E.weekKey(); delete U.weeks[wk]; ensureWeek();
  save(); ui.tab = 'week'; ui.day = E.dayIdx(); renderMain();
  toast(first ? 'План на неделю готов' : 'Анкета обновлена, неделя пересобрана');
}

/* ---------- неделя ---------- */
function ensureWeek() {
  const wk = E.weekKey();
  if (!U.weeks[wk]) {
    U.weeks[wk] = E.buildWeek(U.profile, wk, store.me, { plans: U.plans, goals: U.goals });
    const keys = Object.keys(U.weeks).sort(); while (keys.length > 10) delete U.weeks[keys.shift()];
    save();
  }
  return U.weeks[wk];
}
function exState(id) { return U.exs[id]; }
function breakFactor() {
  const t = E.today(); const ds = U.logs.filter(l => l.st !== 'skip').map(l => l.d);
  if (!ds.length || ds.includes(t)) return 1;
  const last = ds.sort().pop(); const gap = (new Date(t) - new Date(last)) / 86400000;
  return gap > 14 ? 0.88 : 1;
}
function rxFor(id) {
  const e = E.exById[id]; const st = exState(id); const rx = E.prescription(U.profile, e, st);
  rx.brk = breakFactor();
  rx.w = E.suggestWeight(U.profile, e, st, rx.target, { exs: U.exs, brk: rx.brk }); rx.approx = !E.isCalibrated(st); rx.first = !(st?.n);
  rx.transfer = rx.first && !!E.groupFactor(U.profile, e.g, U.exs);
  return rx;
}
function dayDone(w, d) { const ex = w.ex[d] || []; const r = w.res[d] || {}; return ex.length > 0 && ex.every((_, i) => r[i]); }

function renderWeek() {
  const w = ensureWeek(); const d = ui.day; const today = E.dayIdx();
  const block = w.plan[d]; const date = E.dateOfDay(w.key, d);
  const strip = E.DAYS.map((name, i) => {
    const dt = E.dateOfDay(w.key, i); const tr = w.plan[i] != null; const done = tr && dayDone(w, i);
    return `<button class="dcell ${i === d ? 'sel' : ''} ${i === today ? 'today' : ''} ${tr ? 'tr' : ''} ${done ? 'done' : ''}" data-day="${i}">
      <span class="dn">${name}</span><span class="dd">${dt.getDate()}</span><span class="dot">${done ? ic('check') : ''}</span></button>`;
  }).join('');
  let body;
  if (block == null) {
    body = `<section class="rest">
      <h2 class="day-title">День отдыха</h2>
      <p class="muted">Мышцы растут, пока ты отдыхаешь. Выспись, поешь нормально и погуляй.</p>
      ${U.profile.home ? `<button class="btn ghost" data-go="home">${ic('house')} Лёгкая тренировка дома</button>` : ''}
      <button class="btn ghost" data-act="addEx">${ic('plus')} Всё-таки тренируюсь: добавить упражнения</button>
      ${U.plans?.some(x => x.kind === 'day') ? `<button class="btn ghost" data-act="applyDay">${ic('list')} Взять мой план дня</button>` : ''}
    </section>`;
  } else {
    const ex = w.ex[d]; const res = w.res[d] || {};
    const doneN = Object.keys(res).length;
    const rest = (E.GOALS[U.profile.goal] || E.GOALS.keep).rest;
    body = `<section class="day-head">
        <div><h2 class="day-title">${esc(E.dayTitle(w, d))}</h2>
        <p class="muted">${E.DAYS_FULL[d]}, ${date.toLocaleDateString('ru', { day: 'numeric', month: 'long' })}. ${ex.length} упражнений, около ${E.workoutMinutes(ex.length, rest)} минут</p></div>
        <div class="ring" style="--p:${ex.length ? doneN / ex.length : 0}"><b>${doneN}</b><small>из ${ex.length}</small></div>
      </section>
      <div class="day-tools">
        <button class="chip-btn" data-act="move">${ic('move')} Перенести</button>
        <button class="chip-btn" data-act="savePlan">${ic('pin')} Сохранить как план</button>
        ${U.plans?.some(x => x.kind === 'day') ? `<button class="chip-btn" data-act="applyDay">${ic('list')} Мой план дня</button>` : ''}
      </div>
      ${warmCard(w, d)}
      <div class="ex-list">${ex.map((id, i) => exCard(id, i, res[i], (w.pins?.[d] || []).includes(id) || goalFor(id))).join('')}</div>
      <button class="add-ex" data-act="addEx">${ic('plus')} Добавить упражнение</button>`;
  }
  return `<header class="top"><div><p class="muted small">Привет, ${esc(U.name)}</p><h1 class="h-week">Неделя ${E.userWeekNo(U.createdAt, w.key)}</h1></div></header>
    <section class="combo"><p class="combo-k">${w.mode === 'fixed' || w.mode === 'alt' ? 'План недели: ' + esc(w.title) : w.mode === 'groups' ? 'Мои группы мышц' : 'Комбо недели'}</p><ul class="combo-l">${Object.keys(w.plan).map(Number).sort((a, b) => a - b).map(i => `<li><b>${E.DAYS[i]}</b>${esc(E.dayTitle(w, i))}</li>`).join('')}</ul></section>
    <nav class="strip">${strip}</nav>${body}`;
}

function warmCard(w, d) {
  const wu = E.warmup(U.profile, w.ex[d], id => U.exs[id], { exs: U.exs, brk: breakFactor() });
  const done = w.warm?.[d];
  return `<article class="warm ${done ? 'is-done' : ''} ${ui.warmOpen ? 'open' : ''}">
    <button class="warm-head" data-act="warmToggle"><span class="warm-ic">${ic(done ? 'check' : 'flame')}</span><span class="grow"><b>Разминка</b><small>${done ? 'Сделана' : 'Около 10 минут, перед первым упражнением'}</small></span>${ic('chev', 'chev')}</button>
    <div class="warm-body">
      <p class="warm-step"><b>1.</b> ${wu.cardio}</p>
      <p class="warm-step"><b>2.</b> Суставная разминка</p>
      ${wu.moves.map(([id, name, dose]) => `<button class="hrow" data-info="${id}">${img(id, 0)}<span>${name}</span><b>${dose}</b></button>`).join('')}
      ${wu.sets ? `<p class="warm-step"><b>3.</b> Разминочные подходы перед «${esc(wu.first.name)}»</p>
        <div class="warm-sets">${wu.sets.map(x => `<span><b>${E.fmtW(x.w)}</b> кг × ${x.r}</span>`).join('')}</div>
        <p class="muted small">Отдых между ними короткий, 30–60 секунд. В журнал не записываются.</p>` : ''}
      <button class="btn ${done ? 'ghost' : 'primary'}" data-act="warmDone">${done ? 'Отменить отметку' : 'Размялся'}</button>
    </div></article>`;
}

function exCard(id, i, r, pinned) {
  const e = E.exById[id]; const rx = rxFor(id);
  const bw = rx.bw || rx.time;
  const weightHtml = bw ? `<div class="rx-w"><b>${rx.time ? 'Планка' : 'Свой вес'}</b><small>${rx.time ? 'время' : 'можно добавить вес'}</small></div>`
    : `<div class="rx-w"><b>${rx.approx ? '<span class="approx" title="примерно">≈</span>' : ''}${E.fmtW(rx.w)}<em>кг</em></b><small>${e.eq === 'db' || e.eq === 'kb' ? 'в каждой руке' : 'рабочий вес'}</small></div>`;
  const status = r ? resultLine(e, r) : '';
  return `<article class="ex ${r ? 'is-' + r.st : ''}" data-slot="${i}">
    <button class="ex-media" data-act="info" aria-label="Как делать">${mediaFrames(e)}<span class="ex-group">${E.GROUPS[e.g]}</span>${e.custom ? '<span class="ex-tag own">Своё</span>' : ''}${pinned ? '<span class="ex-tag goal">Цель</span>' : ''}</button>
    <div class="ex-body">
      <h3 class="ex-name">${esc(e.name)}</h3>
      <p class="ex-meta">${E.EQUIP[e.eq]}${e.mech === 'c' && e.g !== 'abs' ? ', базовое' : ''}</p>
      <div class="rx"><div class="rx-s"><b>${rx.sets}<i>×</i>${E.repsText(rx)}</b><small>${rx.time ? 'подходы × время' : rx.dp ? `подходы × повторы (диапазон ${rx.lo}–${rx.hi})` : 'подходы × повторы'}</small></div>${weightHtml}</div>
      ${!r && rx.first && !bw ? `<p class="first">${rx.transfer ? 'Первый раз: вес посчитан по твоим похожим упражнениям.' : 'Первый раз: вес примерный.'} Впиши, сколько реально сделал — дальше сайт подстроится.</p>` : ''}
      ${!r && !rx.first && !bw && rx.brk < 1 ? `<p class="first">После перерыва вес снижен примерно на 10%, чтобы мышцы и связки втянулись.</p>` : ''}
      ${status}
      ${r ? `<div class="ex-actions"><button class="btn ghost sm" data-act="edit">Изменить</button><button class="btn ghost sm" data-act="undo">${ic('undo')} Сбросить</button></div>`
        : `<div class="ex-actions">
        <button class="btn primary sm" data-act="done">${ic('check')} Сделал</button>
        <button class="btn soft sm" data-act="part">${ic('half')} Не всё</button>
        <button class="icon-btn sm" data-act="skip" aria-label="Пропустить">${ic('x')}</button>
        <button class="icon-btn sm" data-act="swap" aria-label="Заменить упражнение">${ic('shuffle')}</button></div>`}
    </div></article>`;
}
function resultLine(e, r) {
  if (r.st === 'skip') return `<p class="res skip">Пропущено</p>`;
  const feel = { easy: 'легко', ok: 'нормально', hard: 'тяжело' }[r.f] || '';
  const sets = r.s.map(([w, n]) => w ? `${E.fmtW(w)}×${n}` : `${n}`).join(', ');
  return `<p class="res ${r.st}">${r.st === 'done' ? 'Сделал' : 'Сделал не всё'}: ${sets}${feel ? `, ${feel}` : ''}</p>`;
}

/* ---------- лист ввода результата ---------- */
function openSheet(html, cls = '', reuse = false) {
  const cur = $('#sheet.on');
  if (reuse && cur) {
    // перерисовываем содержимое открытого листа без анимации закрытия/открытия
    const sec = $('.sheet', cur); sec.className = `sheet ${cls}`;
    sec.innerHTML = `<div class="grab"></div><button class="sheet-x icon-btn sm" aria-label="Закрыть">${ic('x')}</button>${html}`;
    sec.querySelector('.sheet-x').addEventListener('click', closeSheet); hydrateMedia(cur);
    const clone = cur.cloneNode(false); // сбрасываем старые обработчики на обёртке
    while (cur.firstChild) clone.appendChild(cur.firstChild); cur.replaceWith(clone);
    clone.querySelector('.sheet-bg').addEventListener('click', closeSheet);
    return clone;
  }
  closeSheet();
  const el = document.createElement('div'); el.className = 'sheet-wrap'; el.id = 'sheet';
  el.innerHTML = `<div class="sheet-bg"></div><section class="sheet ${cls}" role="dialog"><div class="grab"></div><button class="sheet-x icon-btn sm" aria-label="Закрыть">${ic('x')}</button>${html}</section>`;
  document.body.append(el); requestAnimationFrame(() => el.classList.add('on')); hydrateMedia(el);
  el.querySelector('.sheet-bg').addEventListener('click', closeSheet);
  el.querySelector('.sheet-x').addEventListener('click', closeSheet);
  return el;
}
function closeSheet() { const el = $('#sheet'); if (!el) return; el.classList.remove('on'); el.removeAttribute('id'); setTimeout(() => el.remove(), 250); }

function openLog(slot, mode) {
  const w = ensureWeek(); const d = ui.day; const id = w.ex[d][slot]; const e = E.exById[id];
  const prev = w.res[d]?.[slot]; const rx = rxFor(id);
  const bw = rx.bw || rx.time;
  const rows = prev?.s?.length ? prev.s : Array.from({ length: rx.sets }, () => [rx.w || 0, rx.target]);
  let feel = prev?.f || 'ok'; let st = mode === 'edit' ? (prev?.st === 'part' ? 'part' : 'done') : mode;
  const rowHtml = (s, k) => `<div class="set" data-k="${k}"><span class="set-n">${k + 1}</span>
      ${bw && !s[0] ? `<span class="set-bw">${rx.time ? '' : 'свой вес'}</span>` : `<div class="step" data-f="w"><button type="button" data-d="-1">${ic('minus')}</button><input inputmode="decimal" value="${E.fmtW(s[0])}"><button type="button" data-d="1">${ic('plus')}</button><small>кг</small></div>`}
      <div class="step" data-f="r"><button type="button" data-d="-1">${ic('minus')}</button><input inputmode="numeric" value="${s[1]}"><button type="button" data-d="1">${ic('plus')}</button><small>${rx.time ? 'сек' : 'повт'}</small></div></div>`;
  const el = openSheet(`
    <h2 class="sheet-title">${esc(e.name)}</h2>
    <div class="seg two" id="stSeg"><button data-st="done" class="${st === 'done' ? 'on' : ''}">Сделал всё</button><button data-st="part" class="${st === 'part' ? 'on' : ''}">Сделал не всё</button></div>
    <p class="muted small" id="stHint"></p>
    <div class="sets">${rows.map(rowHtml).join('')}</div>
    <div class="set-tools"><button class="chip-btn" data-add>${ic('plus')} Подход</button><button class="chip-btn" data-rm>${ic('minus')} Подход</button></div>
    <p class="sub">Как было?</p>
    <div class="seg three" id="feelSeg">${[['easy', 'Легко'], ['ok', 'Нормально'], ['hard', 'Тяжело']].map(([v, t]) => `<button data-f="${v}" class="${feel === v ? 'on' : ''}">${t}</button>`).join('')}</div>
    <button class="btn primary big" id="saveLog">Сохранить</button>`);
  const hint = () => { $('#stHint').textContent = st === 'done' ? 'Проверь цифры и отметь ощущения.' : 'Впиши, сколько реально получилось в каждом подходе.'; };
  hint();
  const sets = $('.sets', el);
  const stepVal = (f, v, d) => { const step = f === 'w' ? (e.eq === 'db' ? (v < 10 ? 1 : 2) : e.eq === 'kb' ? 4 : 2.5) : (rx.time ? 5 : 1); return Math.max(0, Math.round((v + d * step) * 10) / 10); };
  sets.addEventListener('click', ev => {
    const b = ev.target.closest('button[data-d]'); if (!b) return;
    const box = b.parentElement; const inp = $('input', box);
    const v = parseFloat(inp.value.replace(',', '.')) || 0; inp.value = E.fmtW(stepVal(box.dataset.f, v, +b.dataset.d));
    if (st === 'done' && +b.dataset.d < 0) { st = 'part'; $('#stSeg').querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.st === st)); hint(); }
  });
  $('[data-add]', el).addEventListener('click', () => { const last = [...sets.children].pop(); const k = sets.children.length; sets.insertAdjacentHTML('beforeend', rowHtml(readRow(last) || [rx.w, rx.target], k)); });
  $('[data-rm]', el).addEventListener('click', () => { if (sets.children.length > 1) sets.lastElementChild.remove(); });
  $('#stSeg', el).addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; st = b.dataset.st; $('#stSeg').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); hint(); });
  $('#feelSeg', el).addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; feel = b.dataset.f; $('#feelSeg').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
  $('#saveLog', el).addEventListener('click', () => {
    const s = [...sets.children].map(readRow).filter(Boolean);
    const before = { ...(U.exs[id] || {}) };
    commitResult(slot, { st, s, f: feel });
    closeSheet(); renderMain();
    const nx = U.exs[id] || {}; const nrx = rxFor(id);
    if (bw) toast(st === 'done' ? (nrx.target > rx.target ? `Записал. В следующий раз ${nrx.target} ${rx.time ? 'сек' : 'повторов'}.` : 'Записал.') : 'Записал. Чуть снизим планку.');
    else if (nx.note === 'up') toast(`Отлично! В следующий раз ${E.fmtW(nrx.w)} кг × ${nrx.target}.`);
    else if (nx.note === 'deload') toast('Три раза подряд не пошло — снизим вес на 10% и наберём заново. Это нормально.', 4200);
    else if (nx.note === 'down') toast(`Подобрал вес под твою силу: ${E.fmtW(nrx.w)} кг.`);
    else if (st === 'done' && nrx.target > rx.target) toast(`Записал. В следующий раз ${E.fmtW(nrx.w)} кг × ${nrx.target}.`);
    else toast('Записал. Повтори то же самое в следующий раз.');
  });
}
function readRow(row) {
  if (!row) return null;
  const w = $('[data-f="w"] input', row); const r = $('[data-f="r"] input', row);
  return [w ? (parseFloat(w.value.replace(',', '.')) || 0) : 0, parseInt(r.value) || 0];
}
function commitResult(slot, r) {
  const w = ensureWeek(); const d = ui.day; const id = w.ex[d][slot]; const e = E.exById[id];
  w.res[d] = w.res[d] || {};
  const old = w.res[d][slot];
  const before = old ? old.prev : (U.exs[id] ? { ...U.exs[id] } : null);
  if (before) U.exs[id] = { ...before }; else delete U.exs[id];
  U.exs[id] = E.applyResult(U.exs[id], e, r.s.map(([w, n]) => ({ w, r: n })), r.st, r.f, rxFor(id));
  w.res[d][slot] = { ...r, prev: before };
  U.logs = U.logs.filter(l => !(l.wk === w.key && l.day === d && l.slot === slot));
  U.logs.push({ d: E.today(), wk: w.key, day: d, slot, ex: id, s: r.s, st: r.st, f: r.f || null, t: Date.now() });
  checkGoals(); onEvent('result', { ex: id, r, day: d });
  save();
}
function undoResult(slot) {
  const w = ensureWeek(); const d = ui.day; const id = w.ex[d][slot]; const old = w.res[d]?.[slot]; if (!old) return;
  if (old.prev) U.exs[id] = old.prev; else delete U.exs[id];
  delete w.res[d][slot];
  U.logs = U.logs.filter(l => !(l.wk === w.key && l.day === d && l.slot === slot));
  save(); renderMain();
}

/* ---------- инфо об упражнении ---------- */
function openInfo(id, slot = null) {
  const e = E.exById[id] || homeEx(id); if (!e) return;
  const st = U.exs[id]; const logs = U.logs.filter(l => l.ex === id && l.st !== 'skip');
  openSheet(`<h2 class="sheet-title">${esc(e.name)}</h2>
    <div class="info-frames ${e.custom && (e.photos || []).length < 2 ? 'one' : ''}">${img(id, 0)}${img(id, 1)}${e.custom ? img(id, 2) : ''}</div>
    ${e.custom ? `<p class="muted small">Своё упражнение${e.by && e.by !== store.me ? ' друга' : ''}.</p>` : '<p class="muted small">Слева — старт, справа — конечная точка движения.</p>'}
    ${e.g ? `<div class="kv"><span>Мышцы</span><b>${[E.GROUPS[e.g], ...e.sec.map(g => E.GROUPS[g])].filter(Boolean).join(', ')}</b></div>
    <div class="kv"><span>Инвентарь</span><b>${E.EQUIP[e.eq]}</b></div>` : ''}
    ${st?.e1rm ? `<div class="kv"><span>Твой расчётный максимум</span><b>${E.fmtW(st.e1rm)} кг на 1 раз</b></div>` : ''}
    ${logs.length ? `<button class="btn ghost" data-hist="${id}">История: ${logs.length} ${plural(logs.length, 'запись', 'записи', 'записей')}</button>` : ''}
    ${e.custom && U.custom?.[id] ? `<button class="btn ghost" data-editc="${id}">Изменить упражнение</button>` : ''}
    ${slot != null ? `<button class="btn ghost danger" data-rmslot="${slot}">Убрать из этой тренировки</button>` : ''}`);
  $('#sheet [data-hist]')?.addEventListener('click', () => { closeSheet(); ui.tab = 'progress'; ui.sub = { ex: id }; renderMain(); });
  $('#sheet [data-editc]')?.addEventListener('click', () => openCustomForm(id));
  $('#sheet [data-rmslot]')?.addEventListener('click', () => { removeSlot(ensureWeek(), ui.day, slot); save(); closeSheet(); renderMain(); toast('Убрал из тренировки'); });
}
function homeEx(id) { for (const h of HOME) for (const [i, n] of h.items) if (i === id) return { id, name: n }; return null; }
const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; };

/* ---------- перенос дня ---------- */
function openMove() {
  const w = ensureWeek(); const d = ui.day;
  const el = openSheet(`<h2 class="sheet-title">Перенести тренировку</h2>
    <p class="muted">«${esc(E.dayTitle(w, d))}» с дня «${E.DAYS_FULL[d].toLowerCase()}» на:</p>
    <div class="days-pick move">${E.DAYS.map((n, i) => `<button data-to="${i}" ${i === d ? 'disabled' : ''} class="${w.plan[i] != null ? 'busy' : ''}">${n}<small>${w.plan[i] != null && i !== d ? 'обмен' : i === d ? 'сейчас' : 'свободно'}</small></button>`).join('')}</div>
    <p class="hint">Если в выбранный день уже есть тренировка, дни поменяются местами. Перенос действует только на эту неделю.</p>`);
  el.querySelector('.days-pick').addEventListener('click', ev => {
    const b = ev.target.closest('button[data-to]'); if (!b) return; const to = +b.dataset.to;
    for (const k of ['plan', 'ex', 'repl', 'res', 'titles', 'pins', 'warm']) { w[k] = w[k] || {}; const a = w[k][d], c = w[k][to]; if (c === undefined) delete w[k][d]; else w[k][d] = c; if (a === undefined) delete w[k][to]; else w[k][to] = a; }
    const keys = ['plan', 'ex']; keys.forEach(k => { for (const x of [d, to]) if (w[k][x] == null) delete w[k][x]; });
    U.logs.forEach(l => { if (l.wk === w.key) { if (l.day === d) l.day = to; else if (l.day === to) l.day = d; } });
    save(); closeSheet(); ui.day = to; renderMain();
    const warn = neighborsWarn(w, to);
    toast(warn ? `Перенёс. Учти: ${warn} подряд два дня` : 'Перенёс');
  });
}
function neighborsWarn(w, d) {
  const g = x => w.plan[x] == null ? new Set() : E.dayGroups(w, x);
  const me = g(d); for (const n of [(d + 6) % 7, (d + 1) % 7]) for (const x of g(n)) if (me.has(x) && !['abs', 'calves'].includes(x)) return E.GROUPS[x].toLowerCase();
  return null;
}

/* ---------- дом ---------- */
function renderHome() {
  const p = U.profile; const eq = new Set(p.homeEq || []); const t = E.today();
  const done = U.home[t] || {};
  const w = ensureWeek(); const gymToday = w.plan[E.dayIdx()] != null;
  const progs = HOME.filter(h => !h.need || eq.has(h.need));
  return `<header class="top"><div><h1 class="h-week">Дома</h1><p class="muted">${gymToday ? 'Сегодня зал. Дома — только зарядка утром и растяжка вечером.' : 'Сегодня без зала. Зарядка и одна мини-тренировка — то, что нужно.'}</p></div></header>
    <div class="home-list">${progs.map(h => `<article class="hcard ${done[h.id] ? 'is-done' : ''}" data-h="${h.id}">
      <button class="hcard-head" data-act="toggle">
        <div class="hthumbs">${h.items.slice(0, 3).map(([id]) => img(id, 0)).join('')}</div>
        <div class="hinfo"><h3>${h.title}</h3><p class="muted small">${h.time}. ${h.when}</p></div>${ic('chev', 'chev')}
      </button>
      <div class="hbody"><p class="muted small">${h.note}</p>
        ${h.items.map(([id, name, dose]) => `<button class="hrow" data-info="${id}">${img(id, 0)}<span>${name}</span><b>${dose}</b></button>`).join('')}
        <button class="btn ${done[h.id] ? 'ghost' : 'primary'}" data-act="hdone">${done[h.id] ? 'Отменить отметку' : 'Сделал сегодня'}</button>
      </div></article>`).join('')}</div>`;
}

/* ---------- прогресс ---------- */
function renderProgress() {
  if (ui.sub?.ex) return renderExHistory(ui.sub.ex);
  const logs = U.logs.filter(l => l.st !== 'skip');
  const dates = [...new Set(logs.map(l => l.d))];
  const wk = E.weekKey(); const thisWeek = [...new Set(logs.filter(l => l.wk === wk).map(l => l.d))].length;
  const byEx = {};
  for (const l of logs) (byEx[l.ex] = byEx[l.ex] || []).push(l);
  const list = Object.entries(byEx).sort((a, b) => b[1][b[1].length - 1].d.localeCompare(a[1][a[1].length - 1].d));
  const records = list.filter(([, ls]) => ls.length > 1 && bestW(ls[ls.length - 1]) >= Math.max(...ls.map(bestW)) && bestW(ls[ls.length - 1]) > bestW(ls[0])).length;
  const body = U.body || [];
  return `<header class="top"><div><h1 class="h-week">Прогресс</h1></div></header>
    <section class="stats">
      <div><b>${dates.length}</b><small>${plural(dates.length, 'тренировка', 'тренировки', 'тренировок')} всего</small></div>
      <div><b>${thisWeek}</b><small>на этой неделе</small></div>
      <div><b>${records}</b><small>${plural(records, 'упражнение', 'упражнения', 'упражнений')} с ростом</small></div>
    </section>
    ${goalsPanel()}
    ${achPanel()}
    <section class="panel">
      <div class="panel-h"><h2 class="h2">Вес тела</h2><b class="big-num">${body.length ? E.fmtW(body[body.length - 1].w) : '—'}<em>кг</em></b></div>
      ${body.length > 1 ? lineChart(body.map(b => ({ x: b.d, y: b.w }))) : '<p class="muted small">Добавляй вес раз в неделю — тут появится график.</p>'}
      <form class="inline-form" id="bodyForm"><input name="w" inputmode="decimal" placeholder="Сегодняшний вес, кг"><button class="btn soft sm">Записать</button></form>
    </section>
    <section class="panel">
      <h2 class="h2">Журнал упражнений</h2>
      ${list.length ? `<div class="jlist">${list.map(([id, ls]) => { const e = E.exById[id]; const last = ls[ls.length - 1]; const first = ls[0];
        const delta = bestW(last) - bestW(first);
        return `<button class="jrow" data-ex="${id}">${img(id, 0)}<span class="jn">${esc(e?.name || id)}<small>${ls.length} ${plural(ls.length, 'раз', 'раза', 'раз')}, последний ${relDay(last.d)}</small></span>
          <b class="jv">${bestW(last) ? E.fmtW(bestW(last)) + ' кг' : bestR(last) + ' повт'}${delta > 0 ? `<small class="up">+${E.fmtW(delta)}</small>` : ''}</b></button>`; }).join('')}</div>`
        : '<p class="muted">Тут будут все упражнения с результатами. Отметь первое выполненное — и журнал начнётся.</p>'}
    </section>
    ${customPanel()}`;
}
const bestW = l => Math.max(0, ...(l.s || []).map(s => s[0]));
const bestR = l => Math.max(0, ...(l.s || []).map(s => s[1]));
function relDay(d) {
  const n = Math.round((new Date(E.today()) - new Date(d)) / 86400000);
  return n <= 0 ? 'сегодня' : n === 1 ? 'вчера' : `${n} ${plural(n, 'день', 'дня', 'дней')} назад`;
}
function fmtDate(d) { const dt = new Date(d + 'T12:00'); return dt.toLocaleDateString('ru', { day: 'numeric', month: 'short' }).replace('.', ''); }
function renderExHistory(id) {
  const e = E.exById[id]; const ls = U.logs.filter(l => l.ex === id);
  const pts = ls.filter(l => l.st !== 'skip').map(l => ({ x: l.d, y: bestW(l) || bestR(l) }));
  const isW = ls.some(l => bestW(l) > 0);
  return `<header class="top"><button class="icon-btn" data-back>${ic('back')}</button><div class="grow"><h1 class="h-sub">${esc(e?.name || id)}</h1><p class="muted small">${E.GROUPS[e?.g] || ''}</p></div></header>
    <section class="panel">${img(id, 0, 'hist-img')}
    <h2 class="h2">${isW ? 'Лучший вес по датам' : 'Повторы по датам'}</h2>
    ${pts.length > 1 ? lineChart(pts) : '<p class="muted small">Нужно минимум два раза, чтобы увидеть график.</p>'}</section>
    <section class="panel"><table class="tbl"><thead><tr><th>Дата</th><th>Подходы</th><th>Как было</th></tr></thead><tbody>
    ${ls.slice().reverse().map(l => `<tr class="${l.st}"><td>${fmtDate(l.d)}</td><td>${l.st === 'skip' ? 'пропуск' : l.s.map(([w, r]) => w ? `${E.fmtW(w)}×${r}` : r).join(', ')}</td><td>${{ easy: 'легко', ok: 'норм', hard: 'тяжело' }[l.f] || '—'}${l.st === 'part' ? ', не всё' : ''}</td></tr>`).join('')}
    </tbody></table></section>`;
}
function lineChart(pts) {
  const W = 320, H = 120, P = 10;
  const ys = pts.map(p => p.y); let lo = Math.min(...ys), hi = Math.max(...ys); if (hi === lo) { hi += 1; lo -= 1; }
  const X = i => P + (pts.length === 1 ? 0 : i * (W - 2 * P) / (pts.length - 1));
  const Y = v => H - P - (v - lo) / (hi - lo) * (H - 2 * P);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');
  const area = `${d}L${X(pts.length - 1)},${H}L${X(0)},${H}Z`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H + 18}" role="img" aria-label="График"><path d="${area}" class="ch-area"/><path d="${d}" class="ch-line"/>
    ${pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.y)}" r="${i === pts.length - 1 ? 4.5 : 2.5}" class="${i === pts.length - 1 ? 'ch-last' : 'ch-dot'}"/>`).join('')}
    <text x="${P}" y="${H + 15}" class="ch-t">${fmtDate(pts[0].x)}</text><text x="${W - P}" y="${H + 15}" text-anchor="end" class="ch-t">${fmtDate(pts[pts.length - 1].x)}</text>
    <text x="${W - P}" y="${Y(pts[pts.length - 1].y) - 9}" text-anchor="end" class="ch-v">${E.fmtW(pts[pts.length - 1].y)}</text></svg>`;
}

/* ---------- друзья ---------- */
async function renderFriendsAsync() {
  const box = $('#friends'); if (!box) return;
  if (!store.remote) {
    box.innerHTML = `<section class="panel"><h2 class="h2">Общая база не подключена</h2><p class="muted">Чтобы друзья видели рекорды друг друга, нужно один раз подключить бесплатную базу Firebase. Это делает тот, кто выкладывает сайт, по инструкции из файла «ИНСТРУКЦИЯ.md». Пока данные хранятся только на этом телефоне.</p></section>`;
    return;
  }
  try {
    const list = await store.friends(); ui.friends = list;
    for (const f of list) if (f.slug !== store.me) E.registerCustom(f.custom, false);
    if (ui.sub?.friend) return renderFriend(ui.sub.friend);
    box.innerHTML = list.length ? `<div class="flist">${list.map(f => `<button class="frow ${f.slug === store.me ? 'me' : ''}" data-friend="${esc(f.slug)}">
      <span class="ava">${esc((f.name || '?')[0].toUpperCase())}</span>
      <span class="fn">${esc(f.name)}${f.slug === store.me ? ' (ты)' : ''}<small>${f.lastAt ? 'Тренировался ' + relDay(f.lastAt) : 'Ещё не тренировался'}</small></span>
      <b class="fv">${f.workouts || 0}<small>${plural(f.workouts || 0, 'тренировка', 'тренировки', 'тренировок')}</small></b></button>`).join('')}</div>`
      : '<p class="muted">Пока никого. Скинь друзьям ссылку на сайт.</p>';
  } catch (e) { box.innerHTML = `<p class="err">Не удалось загрузить друзей. Проверь интернет и открой вкладку ещё раз.</p>`; }
}
function renderFriend(slug) {
  const f = (ui.friends || []).find(x => x.slug === slug); const box = $('#friends'); if (!f || !box) return;
  const recs = Object.entries(f.records || {}).filter(([, r]) => r.w > 0).sort((a, b) => b[1].w - a[1].w).slice(0, 12);
  const byDate = {}; for (const l of f.recent || []) (byDate[l.d] = byDate[l.d] || []).push(l);
  const dates = Object.keys(byDate).sort().reverse().slice(0, 8);
  $('.top', app).innerHTML = `<button class="icon-btn" data-back>${ic('back')}</button>${avaHtml(f, 'big')}<div class="grow"><h1 class="h-sub">${esc(f.name)}</h1><p class="muted small">${f.goal ? E.GOALS[f.goal]?.name : ''}${f.stats ? ` · серия ${f.stats.streak} нед.` : ''}</p></div>`;
  $('.csub', app)?.classList.add('hidden');
  const ach = ACH.filter(a => f.ach?.[a[0]]);
  const gs = groupScores(f);
  box.innerHTML = `${ach.length ? `<section class="panel"><h2 class="h2">Ачивки · ${ach.length}</h2><div class="ach-row">${ach.map(a => `<span title="${esc(a[2])}">${a[1]}</span>`).join('')}</div></section>` : ''}
    <section class="panel"><h2 class="h2">Сила по группам</h2><div class="gbars">${RATE_GROUPS.map(g => `<div><span>${E.GROUP_SHORT[g]}</span><i><em style="width:${Math.min(100, (gs[g]?.v || 0) / 1.6)}%"></em></i><b>${gs[g]?.v || '—'}</b></div>`).join('')}</div></section>
    <section class="panel"><h2 class="h2">Рекорды</h2>${recs.length ? `<div class="recs">${recs.map(([id, r]) => `<div class="rec"><span>${esc(E.exById[id]?.name || id)}</span><b>${E.fmtW(r.w)}<em>кг</em> × ${r.r}</b></div>`).join('')}</div>` : '<p class="muted small">Пока без рекордов.</p>'}</section>
    <section class="panel"><h2 class="h2">Что делал в зале</h2>${dates.length ? dates.map(d => `<div class="fday"><p class="fday-d">${fmtDate(d)}</p>${byDate[d].map(l => `<p class="fday-l"><span>${esc(E.exById[l.ex]?.name || l.ex)}</span><b>${l.s.map(([w, r]) => w ? `${E.fmtW(w)}×${r}` : r).join(', ')}</b></p>`).join('')}</div>`).join('') : '<p class="muted small">Пока пусто.</p>'}</section>`;
}

/* ---------- профиль ---------- */
function renderProfile() {
  const p = U.profile;
  const rows = [
    ['Пол и возраст', `${p.sex === 'f' ? 'Женщина' : 'Мужчина'}, ${E.ageOf(p)}`], ['Рост и вес', `${p.height} см, ${E.fmtW(p.weight)} кг`],
    ['Опыт', E.LEVELS[p.level]], ['Цель', E.GOALS[p.goal]?.name], ['Дни', p.days.map(d => E.DAYS[d]).join(', ')],
    ['Тренировка', `${p.duration} минут`], ['Формат', p.split === 'full' ? 'Всё тело' : 'По группам мышц'],
    ['Ограничения', (p.injuries || []).length ? p.injuries.map(x => ({ knees: 'колени', back: 'спина', shoulders: 'плечи', elbows: 'локти' }[x])).join(', ') : 'нет'],
    ['Дома', p.home ? 'да' + ((p.homeEq || []).length ? ', ' + p.homeEq.map(x => ({ db: 'гантели', bar: 'турник', bands: 'резинки', kb: 'гиря' }[x])).join(', ') : '') : 'нет'],
  ];
  return `<header class="top"><div class="prof-h"><button class="ava-btn" data-act="avatar" aria-label="Поменять аватарку">${avaHtml(U, 'big')}<i>${ic('camera')}</i></button><div><h1 class="h-sub">${esc(U.name)}</h1><p class="muted small">${store.remote ? 'Синхронизация с друзьями включена' : 'Данные только на этом телефоне'}</p></div></div></header>
    <section class="panel">${rows.map(([k, v]) => `<div class="kv"><span>${k}</span><b>${esc(v)}</b></div>`).join('')}
      <button class="btn soft" data-act="editProfile">Изменить анкету</button></section>
    <section class="panel"><h2 class="h2">Как собирать неделю</h2><p class="muted small">${esc(planModeText())}</p>
      <button class="btn soft" data-act="planMode">Настроить</button>
      ${U.plans.length ? `<p class="sub">Мои планы</p>${U.plans.map(x => `<div class="kv"><span>${esc(x.name)} <small class="muted">(${x.kind === 'week' ? 'неделя' : 'день'})</small></span><button class="icon-x" data-act="delPlan" data-id="${x.id}" aria-label="Удалить">${ic('x')}</button></div>`).join('')}` : '<p class="hint">Свой план сохраняется на экране недели: кнопка «Сохранить как план».</p>'}
    </section>
    <section class="panel"><button class="btn ghost" data-act="rebuild">Пересобрать эту неделю</button>
      <p class="hint">Подберёт новые упражнения на текущую неделю. Отметки этой недели сбросятся, журнал останется.</p></section>
    <section class="panel"><p class="muted small">Как добавить на экран iPhone: открой сайт в Safari → кнопка «Поделиться» → «На экран „Домой“».</p>
      <button class="btn ghost danger" data-act="logout">Выйти</button></section>
    <p class="credits">Фото упражнений: открытая база free-exercise-db.</p>`;
}

/* ---------- таймер отдыха ---------- */
let audio, sound, wake;
const SOUND_SRC = null; // свой звук: например 'sounds/timer.mp3' (файл положить в папку sounds)
function unlockAudio() {
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {}
  if (!sound && SOUND_SRC) { sound = new Audio(SOUND_SRC); sound.preload = 'auto'; sound.volume = 1; sound._ok = null; sound.addEventListener('canplaythrough', () => sound._ok = true, { once: true }); sound.addEventListener('error', () => sound._ok = false, { once: true }); sound.load(); }
}
function beep() {
  navigator.vibrate?.([300, 120, 300, 120, 300]);
  if (sound && sound._ok) { try { sound.currentTime = 0; sound.play(); return; } catch {} }
  try {
    const t = audio.currentTime; const comp = audio.createDynamicsCompressor(); comp.connect(audio.destination);
    // три серии по три коротких сигнала — громко и разборчиво даже в шумном зале
    [0, 0.9, 1.8].forEach(s0 => [0, 0.18, 0.36].forEach(o => {
      const g = audio.createGain(), osc = audio.createOscillator(); osc.type = 'square'; osc.frequency.value = 1320;
      osc.connect(g); g.connect(comp); const st = t + s0 + o;
      g.gain.setValueAtTime(0.0001, st); g.gain.exponentialRampToValueAtTime(1.0, st + 0.01); g.gain.setValueAtTime(1.0, st + 0.11); g.gain.exponentialRampToValueAtTime(0.0001, st + 0.14);
      osc.start(st); osc.stop(st + 0.16);
    }));
  } catch {}
}
async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); }
    if (!on && wake) { await wake.release(); wake = null; }
  } catch {}
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (ui.timer) keepAwake(true); tick(); } else store.flush(); });
function openTimer() {
  const def = (E.GOALS[U.profile.goal] || E.GOALS.keep).rest;
  const opts = [...new Set([30, 45, 60, 90, 120, 180, def])].sort((a, b) => a - b);
  const el = openSheet(`<h2 class="sheet-title">Отдых между подходами</h2>
    <p class="muted small">Для твоей цели обычно ${def} секунд. Пока идёт таймер, экран не гаснет.</p>
    <div class="timer-opts">${opts.map(s => `<button data-s="${s}" class="${s === def ? 'rec' : ''}">${s >= 60 ? (s / 60).toString().replace('.', ',') + '<small>мин</small>' : s + '<small>сек</small>'}</button>`).join('')}</div>
    <p class="hint">Звук не слышно? Проверь, что на iPhone выключен беззвучный режим (переключатель сбоку).</p>`);
  unlockAudio();
  el.querySelector('.timer-opts').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; startTimer(+b.dataset.s); closeSheet(); });
}
function startTimer(sec) {
  clearInterval(ui.timer?.h); const end = Date.now() + sec * 1000;
  ui.timer = { end, h: setInterval(tick, 250) }; keepAwake(true); tick();
}
function tick() {
  const fab = $('#fab'); if (!ui.timer) { fab && (fab.innerHTML = ic('timer'), fab.classList.remove('run')); return; }
  const left = Math.max(0, Math.round((ui.timer.end - Date.now()) / 1000));
  if (fab) { fab.classList.add('run'); fab.innerHTML = `<b>${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</b>`; }
  if (left <= 0) { clearInterval(ui.timer.h); ui.timer = null; keepAwake(false); beep(); toast('Отдых окончен. Следующий подход!'); tick(); }
}

/* ---------- каркас ---------- */
function renderMain() {
  if (!U.profile) return startOnboarding();
  const tabs = [['week', 'Неделя', 'week'], ...(U.profile.home ? [['home', 'Дом', 'house']] : []), ['progress', 'Прогресс', 'chart'], ['friends', 'Компания', 'users'], ['profile', 'Профиль', 'user']];
  if (!tabs.some(t => t[0] === ui.tab)) ui.tab = 'week';
  let html = '';
  if (ui.tab === 'week') html = renderWeek();
  else if (ui.tab === 'home') html = renderHome();
  else if (ui.tab === 'progress') html = renderProgress();
  else if (ui.tab === 'friends') html = renderCompany();
  else html = renderProfile();
  app.innerHTML = `<main class="screen tab-${ui.tab}">${html}</main>
    ${ui.tab === 'friends' ? '' : `<button id="fab" class="fab" aria-label="Таймер отдыха">${ic('timer')}</button>`}
    <nav class="tabbar">${tabs.map(([k, t, i]) => `<button data-tab="${k}" class="${ui.tab === k ? 'on' : ''}">${ic(i)}<span>${t}</span></button>`).join('')}</nav>`;
  tick(); hydrateMedia(app);
  if (ui.tab === 'friends') loadCompany(); else stopSubs();
  $('.tabbar [data-tab=friends]')?.classList.toggle('has-dot', !!ui.unread);
}

app.addEventListener('click', ev => {
  const t = ev.target.closest('button, [data-act]'); if (!t) return;
  if (t.dataset.tab) { ui.tab = t.dataset.tab; ui.sub = null; renderMain(); scrollTo(0, 0); return; }
  if (t.id === 'fab') { ui.timer ? (clearInterval(ui.timer.h), ui.timer = null, keepAwake(false), tick(), toast('Таймер остановлен')) : openTimer(); return; }
  if (t.dataset.day !== undefined && t.classList.contains('dcell')) { ui.day = +t.dataset.day; renderMain(); return; }
  if (t.dataset.go) { ui.tab = t.dataset.go; renderMain(); return; }
  if (t.dataset.back !== undefined) { ui.sub = null; renderMain(); return; }
  if (t.dataset.ex) { ui.sub = { ex: t.dataset.ex }; renderMain(); scrollTo(0, 0); return; }
  if (t.dataset.friend) { ui.sub = { friend: t.dataset.friend }; stopSubs(); renderFriend(t.dataset.friend); scrollTo(0, 0); return; }
  if (t.dataset.csub) { ui.csub = t.dataset.csub; ui.sub = null; renderMain(); return; }
  if (t.dataset.rmode) { ui.rmode = t.dataset.rmode; loadCompany(); return; }
  if (t.dataset.rg) { ui.rgroup = t.dataset.rg; loadCompany(); return; }
  if (t.dataset.rex) { ui.rex = t.dataset.rex; loadCompany(); return; }
  if (t.dataset.react) { const id = t.closest('[data-post]').dataset.post; const it = (ui.feed || []).find(x => x.id === id); const cur = it?.reactions?.[store.me];
    const next = cur === t.dataset.react ? null : t.dataset.react; if (it) { it.reactions = it.reactions || {}; if (next) it.reactions[store.me] = next; else delete it.reactions[store.me]; drawFeed(); }
    store.remote.react(id, store.me, next).catch(() => toast('Не получилось. Проверь интернет.')); return; }
  if (t.dataset.comm !== undefined) { const id = t.closest('[data-post]').dataset.post; ui.openC = ui.openC === id ? null : id; drawFeed(); $(`[data-post="${id}"] input`)?.focus(); return; }
  if (t.dataset.info) { openInfo(t.dataset.info); return; }
  const act = t.dataset.act; if (!act) return;
  const card = t.closest('.ex'); const slot = card ? +card.dataset.slot : null;
  const w = U.profile ? ensureWeek() : null;
  switch (act) {
    case 'info': openInfo(w.ex[ui.day][slot], slot); break;
    case 'addEx': openPicker({ mode: 'add' }); break;
    case 'savePlan': openSavePlan(); break;
    case 'applyDay': openApplyDay(); break;
    case 'planMode': openPlanMode(); break;
    case 'delPlan': { const id = t.dataset.id; if (confirmInline(t, 'Ещё раз — удалить')) { U.plans = U.plans.filter(x => x.id !== id); if ((U.profile.planIds || []).includes(id)) { U.profile.planMode = 'auto'; U.profile.planIds = []; } save(); renderMain(); } break; }
    case 'newGoal': openGoalForm(); break;
    case 'delGoal': { const id = t.dataset.id; if (confirmInline(t, 'Удалить?')) { U.goals = U.goals.filter(x => x.id !== id); save(); renderMain(); } break; }
    case 'newCustom': openCustomForm(); break;
    case 'avatar': openAvatar(); break;
    case 'done': openLog(slot, 'done'); break;
    case 'part': openLog(slot, 'part'); break;
    case 'edit': openLog(slot, 'edit'); break;
    case 'undo': undoResult(slot); break;
    case 'skip': commitResult(slot, { st: 'skip', s: [], f: null }); renderMain(); break;
    case 'swap': {
      const r = E.replaceExercise(U.profile, w, ui.day, slot); onEvent('swap', { fate: r.fate }); save(); renderMain();
      const c = $(`.ex[data-slot="${slot}"]`); c?.classList.add('swapped');
      if (r.fate) toast('От судьбы не убежишь: новые варианты закончились, возвращаем отменённые', 3400);
      break;
    }
    case 'move': openMove(); break;
    case 'warmToggle': ui.warmOpen = !ui.warmOpen; t.closest('.warm').classList.toggle('open'); break;
    case 'warmDone': { w.warm = w.warm || {}; w.warm[ui.day] = !w.warm[ui.day]; if (w.warm[ui.day]) onEvent('warm'); ui.warmOpen = !w.warm[ui.day]; save(); renderMain(); if (w.warm[ui.day]) toast('Размялся — теперь в бой'); break; }
    case 'toggle': t.closest('.hcard').classList.toggle('open'); break;
    case 'hdone': { const id = t.closest('.hcard').dataset.h; const d = E.today(); U.home[d] = U.home[d] || {}; U.home[d][id] = !U.home[d][id]; save(); renderMain(); $(`.hcard[data-h="${id}"]`)?.classList.add('open'); break; }
    case 'editProfile': startOnboarding(0); break;
    case 'rebuild': if (confirmInline(t, 'Точно пересобрать? Нажми ещё раз')) { delete U.weeks[E.weekKey()]; ensureWeek(); save(); ui.tab = 'week'; renderMain(); toast('Неделя пересобрана'); } break;
    case 'logout': if (confirmInline(t, 'Нажми ещё раз, чтобы выйти')) { stopSubs(); if (chatWatch) { chatWatch(); chatWatch = null; } ui.unread = 0; ui.friends = null; ui.feed = null; ui.chat = null; ui.csub = null; store.logout().then(() => { U = null; renderLogin(); }); } break;
  }
});
function confirmInline(btn, txt) { if (btn.dataset.armed) return true; btn.dataset.armed = 1; const o = btn.textContent; btn.textContent = txt; setTimeout(() => { delete btn.dataset.armed; btn.textContent = o; }, 3000); return false; }
app.addEventListener('submit', ev => {
  if (ev.target.dataset.cform !== undefined) {
    ev.preventDefault(); const inp = ev.target.querySelector('input'); const text = inp.value.trim(); if (!text) return;
    const id = ev.target.closest('[data-post]').dataset.post; const c = { by: store.me, name: U.name, text, at: Date.now() };
    const it = (ui.feed || []).find(x => x.id === id); if (it) { (it.comments = it.comments || []).push(c); }
    inp.value = ''; drawFeed(); store.remote.comment(id, c).catch(() => toast('Не отправилось. Проверь интернет.'));
    return;
  }
  if (ev.target.id === 'chatForm') {
    ev.preventDefault(); const inp = ev.target.querySelector('input'); const text = inp.value.trim(); if (!text) return;
    inp.value = ''; U.stats = U.stats || {}; U.stats.msgs = (U.stats.msgs || 0) + 1; save(); checkAch();
    store.post('chat', { text }).catch(() => toast('Не отправилось. Проверь интернет.'));
    return;
  }
  if (ev.target.id !== 'bodyForm') return; ev.preventDefault();
  const v = parseFloat(new FormData(ev.target).get('w').replace(',', '.'));
  if (!(v > 25 && v < 300)) return toast('Впиши вес в килограммах');
  const t = E.today(); U.body = (U.body || []).filter(b => b.d !== t); U.body.push({ d: t, w: v }); U.body.sort((a, b) => a.d.localeCompare(b.d));
  U.profile.weight = v; checkGoals(); save(); renderMain(); toast('Вес записан');
});


/* =====================================================================
   ЧАСТЬ 2: свои упражнения, редактирование дня, планы, цели
   ===================================================================== */
function firstAch() {
  // при первом запуске новой версии раздаём заслуженные ачивки тихо, без постов в ленту
  if (U.ach) return; U.ach = {}; const real = feedPost; window.__silent = true;
  try { const ds = workoutDates(); if (ds.length) checkAchSilent(); } finally { window.__silent = false; }
}
function checkAchSilent() { const t = toast; toastMute = true; try { checkAch(); } finally { toastMute = false; } }
var toastMute = false;
function normalizeUser() {
  U.custom = U.custom || {}; U.plans = U.plans || []; U.goals = U.goals || []; U.exs = U.exs || {}; U.home = U.home || {};
  E.registerCustom(U.custom, true);
}
/* фото: храним в базе (сжатые), подгружаем по требованию */
const mediaCache = {};
async function hydrateMedia(root = document) {
  for (const im of root.querySelectorAll('img[data-media]:not([src])')) {
    const id = im.dataset.media;
    try {
      let d = mediaCache[id] || localStorage.getItem('dozhim.m.' + id);
      if (!d) { d = await store.getMedia(id); if (d) { try { localStorage.setItem('dozhim.m.' + id, d); } catch {} } }
      if (d) { mediaCache[id] = d; im.src = d; }
    } catch {}
  }
}
function compressImage(file, max = 560, q = 0.72) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => { const im = new Image(); im.onload = () => {
      const k = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', q));
    }; im.onerror = rej; im.src = fr.result; };
    fr.onerror = rej; fr.readAsDataURL(file);
  });
}

/* удалить упражнение из дня со сдвигом отметок */
function removeSlot(w, d, k) {
  w.ex[d].splice(k, 1);
  for (const key of ['res', 'repl']) {
    const m = w[key]?.[d]; if (!m) continue; const n = {};
    for (const [i, v] of Object.entries(m)) { const j = +i; if (j < k) n[j] = v; else if (j > k) n[j - 1] = v; }
    w[key][d] = n;
  }
  U.logs.forEach(l => { if (l.wk === w.key && l.day === d) { if (l.slot === k) l.slot = -1; else if (l.slot > k) l.slot--; } });
  if (!w.ex[d].length && w.plan[d] === 'custom' && !Object.keys(w.res[d] || {}).length) { delete w.plan[d]; delete w.ex[d]; delete w.titles?.[d]; }
}
function addToDay(id) {
  const w = ensureWeek(); const d = ui.day;
  if (w.plan[d] == null) { w.plan[d] = 'custom'; w.titles = w.titles || {}; w.titles[d] = 'Своя тренировка'; w.ex[d] = []; }
  if (w.ex[d].includes(id)) return toast('Это упражнение уже есть в тренировке');
  w.ex[d].push(id); save(); renderMain(); toast('Добавил в тренировку');
}

/* выбор упражнения: mode 'add' — в день, 'select' — вернуть в cb */
function openPicker({ mode, cb, title }) {
  let group = '', q = '';
  const mine = Object.keys(U.custom).filter(id => !U.custom[id].deleted);
  const el = openSheet(`<h2 class="sheet-title">${title || 'Добавить упражнение'}</h2>
    <input class="search" placeholder="Поиск: жим, присед, бицепс…" autocomplete="off">
    <div class="gchips"><button data-g="" class="on">Все</button>${E.GROUP_ORDER.map(g => `<button data-g="${g}">${E.GROUP_SHORT[g]}</button>`).join('')}</div>
    <button class="btn soft" data-new>${ic('plus')} Создать своё упражнение</button>
    <div class="plist"></div>`, 'tall');
  const list = $('.plist', el);
  const draw = () => {
    const items = E.searchExercises(q, group, mine);
    list.innerHTML = items.length ? items.map(e => `<button class="prow" data-id="${esc(e.id)}">${img(e.id, 0)}<span>${esc(e.name)}<small>${E.GROUP_SHORT[e.g] || ''}, ${E.EQUIP[e.eq] || ''}${e.custom ? ' · своё' : ''}</small></span>${ic('plus')}</button>`).join('')
      : '<p class="muted">Ничего не нашлось. Создай своё упражнение — кнопка выше.</p>';
    hydrateMedia(list);
  };
  $('.search', el).addEventListener('input', ev => { q = ev.target.value; draw(); });
  $('.gchips', el).addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; group = b.dataset.g; el.querySelectorAll('.gchips button').forEach(x => x.classList.toggle('on', x === b)); draw(); });
  $('[data-new]', el).addEventListener('click', () => openCustomForm(null, id => { if (mode === 'add') addToDay(id); else cb && cb(id); }));
  list.addEventListener('click', ev => { const b = ev.target.closest('.prow'); if (!b) return; closeSheet(); if (mode === 'add') addToDay(b.dataset.id); else cb && cb(b.dataset.id); });
  draw();
}

/* своё упражнение */
function openCustomForm(id = null, after = null) {
  const c = id ? { ...U.custom[id] } : { name: '', g: '', eq: 'mc', mech: 'c', bw: false, photos: [], pool: true };
  let photos = [...(c.photos || [])];
  const el = openSheet(`<h2 class="sheet-title">${id ? 'Изменить упражнение' : 'Своё упражнение'}</h2>
    <label class="field"><span>Название</span><input name="cname" maxlength="60" value="${esc(c.name)}" placeholder="Например, жим в хаммере сидя"></label>
    <p class="sub">Какие мышцы</p>
    <div class="gchips wrap" data-pick="g">${E.GROUP_ORDER.map(g => `<button data-v="${g}" class="${c.g === g ? 'on' : ''}">${E.GROUP_SHORT[g]}</button>`).join('')}</div>
    <p class="sub">Чем делаешь</p>
    <div class="gchips wrap" data-pick="eq">${Object.entries(E.EQUIP).filter(([k]) => k !== 'ot').map(([k, t]) => `<button data-v="${k}" class="${c.eq === k ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div class="seg two" data-pick="mech"><button data-v="c" class="${c.mech !== 'i' ? 'on' : ''}">Базовое</button><button data-v="i" class="${c.mech === 'i' ? 'on' : ''}">Изолирующее</button></div>
    <p class="sub">Фото, как делать (до 3)</p>
    <div class="cphotos"></div>
    <label class="toggle"><input type="checkbox" name="pool" ${c.pool !== false ? 'checked' : ''}><span>Подбирать в мои тренировки и замены</span></label>
    <p class="err hidden" id="cerr"></p>
    <button class="btn primary big" id="csave">${id ? 'Сохранить' : 'Создать'}</button>
    ${id ? '<button class="btn ghost danger" id="cdel">Удалить упражнение</button>' : ''}`, 'tall');
  const drawPh = () => {
    $('.cphotos', el).innerHTML = photos.map((ph, i) => `<div class="cph">${ph.startsWith('data:') ? `<img src="${ph}">` : `<img data-media="${esc(ph.slice(2))}">`}<button data-rm="${i}" aria-label="Убрать фото">${ic('x')}</button></div>`).join('')
      + (photos.length < 3 ? `<label class="cph add">${ic('camera')}<input type="file" accept="image/*" hidden></label>` : '');
    hydrateMedia(el);
  };
  drawPh();
  el.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    const g = b.parentElement;
    if (g.dataset.pick) { c[g.dataset.pick] = b.dataset.v; g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); if (g.dataset.pick === 'eq') c.bw = b.dataset.v === 'bw'; }
    if (b.dataset.rm) { photos.splice(+b.dataset.rm, 1); drawPh(); }
  });
  el.addEventListener('change', async ev => {
    if (ev.target.type !== 'file' || !ev.target.files[0]) return;
    try { photos.push(await compressImage(ev.target.files[0])); drawPh(); } catch { toast('Не получилось открыть фото'); }
  });
  $('#csave', el).addEventListener('click', async () => {
    c.name = $('[name=cname]', el).value.trim(); c.pool = $('[name=pool]', el).checked;
    const err = $('#cerr', el);
    if (c.name.length < 3) { err.textContent = 'Напиши название, хотя бы 3 буквы'; err.classList.remove('hidden'); return; }
    if (!c.g) { err.textContent = 'Выбери, какие мышцы работают'; err.classList.remove('hidden'); return; }
    const btn = $('#csave', el); btn.disabled = true; btn.textContent = 'Сохраняю…';
    // фото — в общую базу (если она есть), чтобы друзья тоже видели
    const out = [];
    for (const ph of photos) {
      if (ph.startsWith('data:') && store.remote) { try { out.push('m:' + await store.putMedia(ph)); continue; } catch { } }
      out.push(ph);
    }
    c.photos = out; c.id = id || 'c_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); c.by = store.me;
    if (!id) c.createdAt = Date.now();
    U.custom[c.id] = c; E.registerCustom({ [c.id]: c }, true); save();
    closeSheet(); toast(id ? 'Упражнение обновлено' : 'Упражнение создано');
    if (!id) onEvent('custom', { ex: c.id });
    if (after) after(c.id); else renderMain();
  });
  $('#cdel', el)?.addEventListener('click', ev => {
    if (!confirmInline(ev.target, 'Нажми ещё раз — удалить')) return;
    U.custom[id].deleted = true; E.registerCustom({ [id]: U.custom[id] }, true); save(); closeSheet(); renderMain(); toast('Упражнение удалено, история осталась');
  });
}

/* планы */
function openSavePlan() {
  const w = ensureWeek(); const d = ui.day;
  const el = openSheet(`<h2 class="sheet-title">Сохранить как план</h2>
    <p class="muted small">Сохранённый план можно поставить на каждую неделю или чередовать два плана. Настраивается в «Профиле».</p>
    <label class="field"><span>Название</span><input name="pname" maxlength="30" value="План ${U.plans.length + 1}"></label>
    <button class="btn primary" data-k="week">Сохранить всю неделю</button>
    <button class="btn soft" data-k="day">Сохранить только этот день (${E.DAYS[d]})</button>`);
  el.addEventListener('click', ev => {
    const b = ev.target.closest('button[data-k]'); if (!b) return;
    const name = $('[name=pname]', el).value.trim() || `План ${U.plans.length + 1}`;
    const id = 'p_' + Date.now().toString(36);
    if (b.dataset.k === 'week') {
      const days = {}; for (const k of Object.keys(w.ex)) days[k] = { title: E.dayTitle(w, +k), ex: [...w.ex[k]] };
      U.plans.push({ id, kind: 'week', name, days, createdAt: Date.now() });
    } else U.plans.push({ id, kind: 'day', name, day: { title: E.dayTitle(w, d), ex: [...w.ex[d]] }, createdAt: Date.now() });
    save(); closeSheet(); toast(`Сохранил «${name}»`); renderMain();
  });
}
function openApplyDay() {
  const w = ensureWeek(); const d = ui.day; const dps = U.plans.filter(x => x.kind === 'day');
  const el = openSheet(`<h2 class="sheet-title">Мой план дня</h2>
    <p class="muted small">Заменит упражнения на ${E.DAYS_FULL[d].toLowerCase()}. Уже записанные результаты останутся в журнале.</p>
    ${dps.map(x => `<button class="prow" data-id="${x.id}"><span>${esc(x.name)}<small>${esc(x.day.title)}, ${x.day.ex.length} упр.</small></span>${ic('chev')}</button>`).join('')}`);
  el.addEventListener('click', ev => {
    const b = ev.target.closest('[data-id]'); if (!b) return; const pl = U.plans.find(x => x.id === b.dataset.id);
    w.plan[d] = 'custom'; w.titles = w.titles || {}; w.titles[d] = pl.day.title; w.ex[d] = pl.day.ex.filter(id => E.exById[id]);
    w.res[d] = {}; w.repl[d] = {}; U.logs.forEach(l => { if (l.wk === w.key && l.day === d) l.slot = -1; });
    save(); closeSheet(); renderMain(); toast(`Поставил «${pl.name}»`);
  });
}
function openPlanMode() {
  const p = U.profile; const wps = U.plans.filter(x => x.kind === 'week');
  let mode = p.planMode || 'auto'; let ids = [...(p.planIds || [])]; const dg = JSON.parse(JSON.stringify(p.dayGroups || {}));
  const el = openSheet(`<h2 class="sheet-title">Как собирать неделю</h2>
    <div class="choice" id="pm">
      <button data-v="auto"><span><b>Авто</b><small>Каждую неделю новое комбо, мышцы успевают отдыхать</small></span>${ic('check')}</button>
      <button data-v="groups"><span><b>Сам выбираю группы мышц</b><small>Ты задаёшь, что в какой день, упражнения подбирает сайт</small></span>${ic('check')}</button>
      <button data-v="fixed" ${wps.length ? '' : 'disabled'}><span><b>Мой план каждую неделю</b><small>${wps.length ? 'Одни и те же упражнения, сохранённые тобой' : 'Сначала сохрани неделю как план'}</small></span>${ic('check')}</button>
      <button data-v="alt" ${wps.length > 1 ? '' : 'disabled'}><span><b>Чередовать два плана</b><small>${wps.length > 1 ? 'Чётные недели — первый, нечётные — второй' : 'Нужно минимум два сохранённых плана недели'}</small></span>${ic('check')}</button>
    </div>
    <div id="pmx"></div>
    <button class="btn primary big" id="pmsave">Применить с этой недели</button>
    <button class="btn ghost" id="pmnext">Со следующей недели</button>`, 'tall');
  const drawX = () => {
    el.querySelectorAll('#pm button').forEach(b => b.classList.toggle('on', b.dataset.v === mode));
    const x = $('#pmx', el);
    if (mode === 'groups') x.innerHTML = `<p class="sub">Группы мышц по дням</p>${p.days.map(d => `<div class="dg"><b>${E.DAYS[d]}</b><div class="gchips wrap" data-day="${d}">${E.GROUP_ORDER.map(g => `<button data-g="${g}" class="${(dg[d] || []).includes(g) ? 'on' : ''}">${E.GROUP_SHORT[g]}</button>`).join('')}</div></div>`).join('')}`;
    else if (mode === 'fixed' || mode === 'alt') x.innerHTML = `<p class="sub">${mode === 'alt' ? 'Выбери два плана' : 'Выбери план'}</p><div class="gchips wrap" id="pids">${wps.map(w => `<button data-id="${w.id}" class="${ids.includes(w.id) ? 'on' : ''}">${esc(w.name)}</button>`).join('')}</div>`;
    else x.innerHTML = '';
  };
  drawX();
  el.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.closest('#pm') && !b.disabled) { mode = b.dataset.v; if (mode === 'fixed') ids = ids.slice(0, 1); drawX(); }
    else if (b.dataset.g) { const d = b.parentElement.dataset.day; const a = dg[d] = dg[d] || []; const k = a.indexOf(b.dataset.g); k < 0 ? a.push(b.dataset.g) : a.splice(k, 1); b.classList.toggle('on'); }
    else if (b.dataset.id && b.closest('#pids')) { const k = ids.indexOf(b.dataset.id); if (k >= 0) ids.splice(k, 1); else { ids.push(b.dataset.id); if (ids.length > (mode === 'alt' ? 2 : 1)) ids.shift(); } drawX(); }
  });
  const apply = now => {
    if (mode === 'groups' && !p.days.some(d => (dg[d] || []).length)) return toast('Выбери группы хотя бы на один день');
    if (mode === 'fixed' && ids.length !== 1) return toast('Выбери план');
    if (mode === 'alt' && ids.length !== 2) return toast('Выбери два плана');
    p.planMode = mode; p.planIds = ids; p.dayGroups = dg;
    if (now) delete U.weeks[E.weekKey()];
    ensureWeek(); save(); closeSheet(); if (now) ui.tab = 'week'; renderMain(); toast(now ? 'Неделя пересобрана' : 'Начнёт работать со следующей недели');
  };
  $('#pmsave', el).addEventListener('click', () => apply(true));
  $('#pmnext', el).addEventListener('click', () => apply(false));
}
function planModeText() {
  const p = U.profile; const m = p.planMode || 'auto';
  if (m === 'groups') return 'Сам выбираю группы мышц';
  if (m === 'fixed') return 'Мой план: ' + (U.plans.find(x => x.id === p.planIds?.[0])?.name || '—');
  if (m === 'alt') return 'Чередую: ' + (p.planIds || []).map(id => U.plans.find(x => x.id === id)?.name).join(' и ');
  return 'Авто: новое комбо каждую неделю';
}

/* цели */
const GOAL_T = { lift: 'Вес в упражнении', body: 'Вес тела', count: 'Тренировки' };
function goalFor(id) { return (U.goals || []).some(g => g.type === 'lift' && g.ex === id && !g.doneAt); }
function bestLift(id) {
  let b = 0; for (const l of U.logs) if (l.ex === id && l.st !== 'skip') for (const [w, r] of l.s || []) if (w > 0) b = Math.max(b, r <= 1 ? w : E.epley(w, r)); return Math.round(b * 10) / 10;
}
function workoutDates(from) { return [...new Set(U.logs.filter(l => l.st !== 'skip' && (!from || l.d >= from)).map(l => l.d))]; }
function goalNow(g) {
  if (g.type === 'lift') return bestLift(g.ex);
  if (g.type === 'body') { const b = U.body || []; return b.length ? b[b.length - 1].w : U.profile.weight; }
  return workoutDates(g.from).length;
}
function trendPerWeek(g) {
  let pts = [];
  if (g.type === 'lift') { const by = {}; for (const l of U.logs) if (l.ex === g.ex && l.st !== 'skip') for (const [w, r] of l.s || []) if (w > 0) by[l.d] = Math.max(by[l.d] || 0, E.epley(w, r)); pts = Object.entries(by); }
  else if (g.type === 'body') pts = (U.body || []).map(b => [b.d, b.w]);
  else { const ds = workoutDates(g.from); const weeks = Math.max(1, (Date.now() - new Date(g.from)) / 6048e5); return ds.length / weeks; }
  pts = pts.filter(([d]) => (Date.now() - new Date(d)) / 864e5 <= 56).sort();
  if (pts.length < 2) return null;
  const xs = pts.map(([d]) => new Date(d) / 6048e5), ys = pts.map(p => p[1]); const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
  const den = xs.reduce((a, x) => a + (x - mx) ** 2, 0); return den ? xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / den : null;
}
function goalForecast(g) {
  const now = goalNow(g); const down = g.type === 'body' && g.target < g.start;
  const left = down ? now - g.target : g.target - now;
  if (left <= 0) return { pct: 1, text: 'Цель достигнута!' , ok: true };
  const total = Math.abs(g.target - g.start) || 1; const pct = Math.max(0, Math.min(1, 1 - left / total));
  const weeksLeft = Math.max(0.1, (new Date(g.deadline) - Date.now()) / 6048e5);
  const need = left / weeksLeft; let tr = trendPerWeek(g); if (tr != null && down) tr = -tr;
  if (g.type === 'lift' && !now) return { pct: 0, text: 'Сделай это упражнение хотя бы раз — появится прогноз.', ok: null };
  const young = (Date.now() - (g.createdAt || 0)) < 7 * 864e5;
  if (young && g.type === 'count') return { pct, text: `Нужно примерно ${E.fmtW(Math.round(need * 10) / 10)} тренировки в неделю. Прогноз появится через неделю.`, ok: null };
  const unit = g.type === 'count' ? 'тренировки' : 'кг';
  if (new Date(g.deadline) < new Date(E.today())) return { pct, text: 'Срок прошёл. Продли срок или поставь новую цель.', ok: false };
  const ambitious = g.type === 'lift' && now > 0 && need / now > 0.03;
  if (tr == null || tr <= 0) return { pct, text: `Нужно примерно ${E.fmtW(Math.round(need * 10) / 10)} ${unit} в неделю.${ambitious ? ' Амбициозно, но давай попробуем.' : ''}`, ok: null };
  const eta = new Date(Date.now() + left / tr * 6048e5);
  const ok = eta <= new Date(g.deadline);
  return { pct, ok, text: `${ok ? 'Успеваешь' : 'Пока не успеваешь'}: в таком темпе к ${eta.toLocaleDateString('ru', { day: 'numeric', month: 'long' })}.${!ok ? ` Нужно ~${E.fmtW(Math.round(need * 10) / 10)} ${unit} в неделю.` : ''}` };
}
function goalTitle(g) {
  if (g.type === 'lift') return `${E.exById[g.ex]?.name || 'Упражнение'}: ${E.fmtW(g.target)} кг`;
  if (g.type === 'body') return `Вес тела ${E.fmtW(g.target)} кг`;
  return `${g.target} ${plural(g.target, 'тренировка', 'тренировки', 'тренировок')}`;
}
function goalsPanel() {
  const gs = U.goals || [];
  return `<section class="panel"><div class="panel-h"><h2 class="h2">Цели</h2><button class="chip-btn" data-act="newGoal">${ic('plus')} Новая</button></div>
    ${gs.length ? gs.map(g => { const f = goalForecast(g); const now = goalNow(g);
      return `<div class="goal ${g.doneAt ? 'done' : ''}"><div class="goal-h"><b>${esc(goalTitle(g))}</b><button class="icon-x" data-act="delGoal" data-id="${g.id}" aria-label="Удалить">${ic('x')}</button></div>
        <div class="bar"><i style="width:${Math.round(f.pct * 100)}%"></i></div>
        <p class="small ${f.ok === false ? 'warnc' : 'muted'}">Сейчас ${g.type === 'count' ? now : E.fmtW(now) + ' кг'}${g.type === 'lift' ? ' (расчётный максимум)' : ''}. ${g.doneAt ? 'Готово ' + fmtDate(g.doneAt) + ' 🎉' : f.text} До ${new Date(g.deadline).toLocaleDateString('ru', { day: 'numeric', month: 'long' })}.</p></div>`; }).join('')
      : '<p class="muted small">Поставь цель: например, жим 100 кг к маю. Сайт покажет прогноз и сам добавит упражнение в план.</p>'}
  </section>`;
}
function openGoalForm(dr) {
  const d0 = new Date(Date.now() + 90 * 864e5);
  dr = dr || { type: 'lift', ex: null, target: '', deadline: E.ymd(d0) };
  const el = openSheet(`<h2 class="sheet-title">Новая цель</h2>
    <div class="seg three" id="gt">${[['lift', 'Упражнение'], ['body', 'Вес тела'], ['count', 'Тренировки']].map(([v, t]) => `<button data-t="${v}" class="${dr.type === v ? 'on' : ''}">${t}</button>`).join('')}</div>
    <button class="btn soft ${dr.type === 'lift' ? '' : 'hidden'}" id="gex">${ic('dumbbell')} ${dr.ex ? esc(E.exById[dr.ex]?.name) : 'Выбрать упражнение'}</button>
    <label class="field"><span>${dr.type === 'lift' ? 'Цель, кг (вес на 1 раз)' : dr.type === 'body' ? 'Цель, кг' : 'Сколько тренировок'}</span><input name="target" inputmode="decimal" value="${esc(dr.target)}"></label>
    <label class="field"><span>К какой дате</span><input name="deadline" type="date" min="${E.today()}" value="${dr.deadline}"></label>
    <p class="hint">${dr.type === 'lift' ? (dr.ex && bestLift(dr.ex) ? `Твой расчётный максимум сейчас ${E.fmtW(bestLift(dr.ex))} кг. ` : '') + 'Сайт будет держать упражнение в плане каждую неделю и покажет прогноз.' : dr.type === 'body' ? 'Записывай вес на вкладке «Прогресс» — по нему посчитаем прогноз.' : 'Считаются дни, когда ты отметил хотя бы одно упражнение.'}</p>
    <p class="err hidden" id="gerr"></p>
    <button class="btn primary big" id="gsave">Поставить цель</button>`, 'tall', true);
  const keep = () => { dr.target = $('[name=target]', el).value; dr.deadline = $('[name=deadline]', el).value; };
  $('#gt', el).addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; keep(); dr.type = b.dataset.t; openGoalForm(dr); });
  $('#gex', el).addEventListener('click', () => { keep(); openPicker({ mode: 'select', title: 'Упражнение для цели', cb: id => { dr.ex = id; openGoalForm(dr); } }); });
  $('#gsave', el).addEventListener('click', () => {
    keep(); const target = parseFloat(String(dr.target).replace(',', '.'));
    const err = $('#gerr', el); const fail = t => { err.textContent = t; err.classList.remove('hidden'); };
    if (dr.type === 'lift' && !dr.ex) return fail('Выбери упражнение');
    if (!(target > 0)) return fail('Впиши цель числом');
    if (!dr.deadline || dr.deadline <= E.today()) return fail('Выбери дату в будущем');
    const g = { id: 'g_' + Date.now().toString(36), type: dr.type, target, deadline: dr.deadline, createdAt: Date.now(), from: E.today() };
    if (dr.type === 'lift') g.ex = dr.ex;
    g.start = dr.type === 'count' ? 0 : goalNow(g);
    U.goals.push(g);
    if (dr.type === 'lift') E.applyGoalPins(ensureWeek(), U.goals);
    save(); closeSheet(); renderMain(); toast('Цель поставлена. Погнали!');
  });
}
function checkGoals() {
  for (const g of U.goals || []) {
    if (g.doneAt) continue; const now = goalNow(g); const down = g.type === 'body' && g.target < g.start;
    if (down ? now <= g.target : now >= g.target) { g.doneAt = E.today(); toast(`Цель достигнута: ${goalTitle(g)}! 🎉`, 4000); onEvent('goal', { title: goalTitle(g) }); }
  }
}
function customPanel() {
  const mine = Object.values(U.custom || {}).filter(c => !c.deleted);
  return `<section class="panel"><div class="panel-h"><h2 class="h2">Мои упражнения</h2><button class="chip-btn" data-act="newCustom">${ic('plus')} Создать</button></div>
    ${mine.length ? `<div class="jlist">${mine.map(c => `<button class="jrow" data-info="${c.id}">${img(c.id, 0)}<span class="jn">${esc(c.name)}<small>${E.GROUP_SHORT[c.g]}, ${E.EQUIP[c.eq] || ''}</small></span>${ic('chev')}</button>`).join('')}</div>`
      : '<p class="muted small">Нет нужного упражнения в базе? Создай своё — с фото, оно попадёт в журнал и рейтинг.</p>'}
  </section>`;
}
/* события для ленты и ачивок (часть 3) */
function onEvent(type, data) { (window.__onEvent || (() => {}))(type, data); }


/* =====================================================================
   ЧАСТЬ 3: компания — аватарки, рейтинг, топы, ачивки, лента, чат
   ===================================================================== */
const PRESETS = ['🦍', '🐻', '🦁', '🐺', '🦅', '🐉', '🦈', '🐂', '⚡', '🔥', '🗿', '🤖'];
const PCOLORS = ['#cdf140', '#ffb43d', '#ff6b5a', '#5ad1ff', '#b48cff', '#f3f4ee'];
function avaHtml(person, cls = '') {
  const a = person?.avatar; const name = person?.name || '?';
  if (a?.startsWith('data:')) return `<span class="ava ${cls}"><img src="${a}" alt=""></span>`;
  if (a?.startsWith('p:')) { const [em, col] = a.slice(2).split('|'); return `<span class="ava ${cls}" style="background:${esc(col)}">${esc(em)}</span>`; }
  return `<span class="ava ${cls}">${esc(name[0].toUpperCase())}</span>`;
}
function openAvatar() {
  let pick = U.avatar?.startsWith('p:') ? U.avatar : null; let col = PCOLORS[0];
  const el = openSheet(`<h2 class="sheet-title">Аватарка</h2>
    <div class="ava-prev">${avaHtml(U, 'xl')}</div>
    <label class="btn soft">${ic('camera')} Загрузить фото<input type="file" accept="image/*" hidden id="avfile"></label>
    <p class="sub">Или выбери</p>
    <div class="ava-grid">${PRESETS.map(e => `<button data-e="${e}">${e}</button>`).join('')}</div>
    <div class="ava-cols">${PCOLORS.map(c => `<button data-c="${c}" style="background:${c}"></button>`).join('')}</div>
    <button class="btn primary big" id="avsave">Сохранить</button>
    ${U.avatar ? '<button class="btn ghost" id="avdel">Убрать аватарку</button>' : ''}`, 'tall');
  let data = U.avatar || null;
  const prev = () => { $('.ava-prev', el).innerHTML = avaHtml({ ...U, avatar: data }, 'xl'); };
  el.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.e) { pick = b.dataset.e; data = `p:${pick}|${col}`; prev(); }
    if (b.dataset.c) { col = b.dataset.c; if (pick) { data = `p:${pick.replace(/^p:/, '').split('|')[0]}|${col}`; prev(); } }
  });
  $('#avfile', el).addEventListener('change', async ev => { const f = ev.target.files[0]; if (!f) return; try { data = await compressImage(f, 200, 0.75); prev(); } catch { toast('Не получилось открыть фото'); } });
  $('#avsave', el).addEventListener('click', () => { U.avatar = data; save(); closeSheet(); renderMain(); toast('Аватарка обновлена'); });
  $('#avdel', el)?.addEventListener('click', () => { U.avatar = null; save(); closeSheet(); renderMain(); });
}

/* ---- статистика (считает каждый сам про себя и публикует) ---- */
function dayTonnage(d) { let t = 0; for (const l of U.logs) if (l.d === d && l.st !== 'skip') for (const [w, r] of l.s || []) t += (w || 0) * (r || 0); return Math.round(t); }
function monthKey(d = new Date()) { return E.ymd(d).slice(0, 7); }
function progressPct(mk) {
  // средний рост лучшего результата в упражнениях за месяц mk относительно всего, что было до него
  const before = {}, inM = {};
  for (const l of U.logs) { if (l.st === 'skip') continue; const m = l.d.slice(0, 7); const e = E.exById[l.ex]; if (!e) continue;
    for (const [w, r] of l.s || []) { const v = w > 0 ? E.epley(w, r) : r; if (m < mk) before[l.ex] = Math.max(before[l.ex] || 0, v); else if (m === mk) inM[l.ex] = Math.max(inM[l.ex] || 0, v); } }
  const rs = Object.keys(inM).filter(id => before[id] > 0).map(id => inM[id] / before[id] - 1);
  return rs.length ? Math.round(rs.reduce((a, b) => a + b, 0) / rs.length * 1000) / 10 : 0;
}
function streakWeeks() {
  const need = Math.max(1, Math.ceil((U.profile?.days?.length || 3) * 0.66));
  const byW = {}; for (const d of workoutDates()) { const k = E.weekKey(new Date(d + 'T12:00')); byW[k] = (byW[k] || 0) + 1; }
  let n = 0; const cur = new Date(); cur.setHours(12);
  if ((byW[E.weekKey(cur)] || 0) < need) cur.setDate(cur.getDate() - 7); // текущая неделя ещё не закончилась
  for (let i = 0; i < 200; i++) { if ((byW[E.weekKey(cur)] || 0) >= need) { n++; cur.setDate(cur.getDate() - 7); } else break; }
  return n;
}
function myStats() {
  const wk = E.weekKey(); const mk = monthKey(); const pm = monthKey(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 15));
  const ds = workoutDates();
  const inWk = ds.filter(d => E.weekKey(new Date(d + 'T12:00')) === wk), inM = ds.filter(d => d.startsWith(mk)), inPM = ds.filter(d => d.startsWith(pm));
  return { wk, mk, pm, wkWorkouts: inWk.length, wkTon: inWk.reduce((a, d) => a + dayTonnage(d), 0), mWorkouts: inM.length, mTon: inM.reduce((a, d) => a + dayTonnage(d), 0), mProg: progressPct(mk), pmProg: progressPct(pm), pmWorkouts: inPM.length, streak: streakWeeks() };
}
store.extraPub = () => ({ avatar: U?.avatar || null, stats: U ? myStats() : null, ach: U?.ach || {}, prof: U?.profile ? { sex: U.profile.sex, weight: U.profile.weight, birth: U.profile.birth || null, age: U.profile.age || null } : null });

/* ---- силовой индекс ---- */
const RATE_GROUPS = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'hams', 'abs'];
const BW_NORM = { back: 10, chest: 25, triceps: 15, abs: 20, biceps: 12, shoulders: 15 };
function indexFor(person, id, rec) {
  const e = E.exById[id]; if (!e || !person.prof) return 0;
  if (E.isTimed(e)) return rec.r / 60 * 100;
  if (E.isBodyweight(e) || !rec.w) return rec.r / (BW_NORM[e.g] || 20) * 100;
  return E.epley(rec.w, rec.r) / E.estimate1RM({ ...person.prof, level: 'i' }, e, 'i') * 100;
}
function groupScores(person) {
  const out = {};
  for (const [id, rec] of Object.entries(person.records || {})) {
    const e = E.exById[id]; if (!e) continue; const g = e.g; const v = indexFor(person, id, rec);
    if (!out[g] || v > out[g].v) out[g] = { v: Math.round(v), id, rec };
  }
  const have = RATE_GROUPS.filter(g => out[g]?.v > 0);
  out.all = { v: have.length >= 3 ? Math.round(have.reduce((a, g) => a + out[g].v, 0) / have.length) : 0, n: have.length };
  return out;
}

/* ---- ачивки ---- */
const ACH = [
  ['first', '🥞', 'Первый блин', 'Первая тренировка'],
  ['w10', '🔟', 'Втянулся', '10 тренировок'],
  ['w50', '🏋️', 'Завсегдатай', '50 тренировок'],
  ['w100', '🦾', 'Железный человек', '100 тренировок'],
  ['legs8', '🦵', 'Ноги не пропускаю', '8 тренировок с упражнениями на ноги'],
  ['s100', '💯', 'Сотка', '100 кг в любом упражнении'],
  ['ton', '🧱', 'Тонна', 'Поднять 1000 кг суммарно за тренировку'],
  ['ton5', '🏗️', 'Пять тонн', '5000 кг за тренировку'],
  ['world', '🌍', 'Кругосветка', 'Попробовать 50 разных упражнений'],
  ['runner', '🏃', 'Беглец', '20 раз заменить упражнение'],
  ['fate', '🎲', 'От судьбы не убежишь', 'Отменённое упражнение вернулось'],
  ['noexc', '🚫', 'Без отмазок', '4 недели подряд по плану'],
  ['noexc12', '🗓️', 'Режим', '12 недель подряд по плану'],
  ['owl', '🦉', 'Сова', 'Тренировка после 22:00'],
  ['lark', '🐓', 'Жаворонок', 'Тренировка до 7:00'],
  ['dozhal', '😤', 'Дожал', 'Поставить рекорд с отметкой «тяжело»'],
  ['rec10', '📈', 'Рекордсмен', '10 личных рекордов'],
  ['warm10', '🔥', 'Разогретый', '10 разминок'],
  ['goal', '🎯', 'Целеустремлённый', 'Достичь своей цели'],
  ['custom', '🛠️', 'Изобретатель', 'Создать своё упражнение'],
  ['bday', '🎂', 'Юбиляр', 'Тренировка в день рождения'],
  ['gang', '👊', 'Банда в сборе', 'Трое из компании тренировались в один день'],
  ['king', '👑', 'Король горы', 'Первое место в рейтинге любой группы мышц'],
  ['month', '🏆', 'Король месяца', 'Лучший прогресс в компании за прошлый месяц'],
  ['talk', '💬', 'Болтун', '50 сообщений в чате'],
];
function checkAch(extra = {}) {
  U.ach = U.ach || {}; U.stats = U.stats || {};
  const ds = workoutDates(); const got = [];
  const has = id => !!U.ach[id];
  const give = id => { if (!has(id)) { U.ach[id] = E.today(); got.push(id); } };
  if (ds.length >= 1) give('first'); if (ds.length >= 10) give('w10'); if (ds.length >= 50) give('w50'); if (ds.length >= 100) give('w100');
  const legDays = new Set(U.logs.filter(l => l.st !== 'skip' && ['quads', 'hams'].includes(E.exById[l.ex]?.g)).map(l => l.d)); if (legDays.size >= 8) give('legs8');
  if (U.logs.some(l => l.st !== 'skip' && (l.s || []).some(([w]) => w >= 100))) give('s100');
  const maxTon = Math.max(0, ...ds.map(dayTonnage)); if (maxTon >= 1000) give('ton'); if (maxTon >= 5000) give('ton5');
  if (new Set(U.logs.filter(l => l.st !== 'skip').map(l => l.ex)).size >= 50) give('world');
  if ((U.stats.swaps || 0) >= 20) give('runner'); if (U.stats.fate) give('fate');
  const st = streakWeeks(); if (st >= 4) give('noexc'); if (st >= 12) give('noexc12');
  for (const l of U.logs) if (l.t && l.st !== 'skip') { const h = new Date(l.t).getHours(); if (h >= 22) give('owl'); if (h < 7) give('lark'); }
  if ((U.stats.records || 0) >= 10) give('rec10'); if (U.stats.hardRecord) give('dozhal');
  if ((U.stats.warm || 0) >= 10) give('warm10');
  if ((U.goals || []).some(g => g.doneAt)) give('goal');
  if (Object.values(U.custom || {}).some(c => !c.deleted)) give('custom');
  if (U.profile && E.isBirthday(U.profile) && ds.includes(E.today())) give('bday');
  if ((U.stats.msgs || 0) >= 50) give('talk');
  for (const id of extra.give || []) give(id);
  for (const id of got) { const a = ACH.find(x => x[0] === id); toast(`${a[1]} Ачивка: «${a[2]}»`, 3600); feedPost('ach', `${vb('получил', 'получила')} ачивку ${a[1]} «${a[2]}»`); }
  if (got.length) save();
  return got;
}
function achPanel() {
  const n = Object.keys(U.ach || {}).length;
  return `<section class="panel"><div class="panel-h"><h2 class="h2">Ачивки</h2><span class="muted small">${n} из ${ACH.length}</span></div>
    <div class="ach-grid">${ACH.map(([id, em, name, desc]) => `<div class="ach ${U.ach?.[id] ? 'on' : ''}" title="${esc(desc)}"><span class="ach-em">${em}</span><b>${name}</b><small>${U.ach?.[id] ? fmtDate(U.ach[id]) : desc}</small></div>`).join('')}</div></section>`;
}

/* ---- лента: события ---- */
const vb = (m, f) => U?.profile?.sex === 'f' ? f : m;
async function feedPost(type, text, extra = {}) {
  if (!store.remote || window.__silent) return;
  try { await store.post('feed', { type, text, reactions: {}, comments: [], ...extra }); } catch (e) { console.warn('feed', e); }
}
window.__onEvent = (type, data) => {
  U.stats = U.stats || {};
  if (type === 'result') {
    const { ex, r, day } = data; const e = E.exById[ex]; if (!e || r.st === 'skip') { checkAch(); return; }
    // новый личный рекорд?
    const mine = U.logs.filter(l => l.ex === ex && l.st !== 'skip');
    if (mine.length > 1) {
      const prev = mine.slice(0, -1); const cur = mine[mine.length - 1];
      const score = l => Math.max(0, ...(l.s || []).map(([w, rr]) => w > 0 ? E.epley(w, rr) : rr));
      const pb = Math.max(...prev.map(score)); const cb = score(cur);
      if (cb > pb * 1.0001) {
        U.stats.records = (U.stats.records || 0) + 1; if (r.f === 'hard') U.stats.hardRecord = true;
        const best = (cur.s || []).reduce((a, x) => (x[0] > 0 ? E.epley(x[0], x[1]) : x[1]) > (a[0] > 0 ? E.epley(a[0], a[1]) : a[1]) ? x : a, cur.s[0]);
        feedPost('record', `новый рекорд: ${e.name} — ${best[0] ? E.fmtW(best[0]) + ' кг × ' + best[1] : best[1] + ' повт.'}`, { ex });
      }
    }
    // вся тренировка дня закрыта?
    const w = ensureWeek(); if (dayDone(w, day) && !(w.posted || {})[day]) {
      w.posted = w.posted || {}; w.posted[day] = 1;
      const n = w.ex[day].length; const ton = dayTonnage(E.today());
      feedPost('workout', `${vb('закрыл', 'закрыла')} тренировку «${E.dayTitle(w, day)}»: ${n} ${plural(n, 'упражнение', 'упражнения', 'упражнений')}${ton ? `, ${ton.toLocaleString('ru')} кг за день` : ''}`);
    }
  }
  if (type === 'goal') feedPost('goal', `${vb('достиг', 'достигла')} цели: ${data.title} 🎯`);
  if (type === 'custom') feedPost('custom', `${vb('придумал', 'придумала')} своё упражнение «${E.exById[data.ex]?.name}»`, { ex: data.ex });
  if (type === 'swap') { U.stats.swaps = (U.stats.swaps || 0) + 1; if (data.fate) U.stats.fate = true; }
  if (type === 'warm') U.stats.warm = (U.stats.warm || 0) + 1;
  checkAch();
};

/* ---- экран «Компания» ---- */
let unsub = null;
function stopSubs() { if (unsub) { unsub(); unsub = null; } }
function renderCompany() {
  const sub = ui.csub || 'feed';
  const tabs = [['feed', 'Лента'], ['rate', 'Рейтинг'], ['chat', 'Чат'], ['people', 'Люди']];
  return `<header class="top"><div><h1 class="h-week">Компания</h1></div></header>
    <div class="seg four csub">${tabs.map(([k, t]) => `<button data-csub="${k}" class="${sub === k ? 'on' : ''}">${t}${k === 'chat' && ui.unread ? `<i class="dotn">${ui.unread}</i>` : ''}</button>`).join('')}</div>
    <div id="friends" class="csub-${sub}"><p class="muted">Загружаю…</p></div>`;
}
async function loadCompany() {
  const box = $('#friends'); if (!box) return;
  if (!store.remote) {
    box.innerHTML = `<section class="panel"><h2 class="h2">Общая база не подключена</h2><p class="muted">Лента, рейтинг и чат работают, когда подключена общая база Firebase (см. «ИНСТРУКЦИЯ.md»). Пока данные хранятся только на этом телефоне.</p></section>`;
    return;
  }
  const sub = ui.csub || 'feed';
  try {
    if (!ui.friends) { try { ui.friends = await store.friends(); } catch {} }
  if (sub === 'feed') return subFeed(box);
    if (sub === 'chat') return subChat(box);
    const list = await store.friends(); ui.friends = list;
    for (const f of list) if (f.slug !== store.me) E.registerCustom(f.custom, false);
    socialAch(list);
    if (ui.sub?.friend) return renderFriend(ui.sub.friend);
    if (sub === 'rate') return renderRating(box, list);
    box.innerHTML = list.length ? `<div class="flist">${list.map(f => `<button class="frow ${f.slug === store.me ? 'me' : ''}" data-friend="${esc(f.slug)}">
      ${avaHtml(f)}<span class="fn">${esc(f.name)}${f.slug === store.me ? ' (ты)' : ''}<small>${f.lastAt ? 'Тренировался ' + relDay(f.lastAt) : 'Ещё не тренировался'}${f.ach ? ` · ${Object.keys(f.ach).length} ачивок` : ''}</small></span>
      <b class="fv">${f.workouts || 0}<small>${plural(f.workouts || 0, 'тренировка', 'тренировки', 'тренировок')}</small></b></button>`).join('')}</div>`
      : '<p class="muted">Пока никого. Скинь друзьям ссылку и код компании.</p>';
  } catch (e) { console.warn(e); box.innerHTML = `<p class="err">Не удалось загрузить. Проверь интернет и открой вкладку ещё раз.</p>`; }
}
function socialAch(list) {
  const t = E.today(); if (list.filter(f => f.lastAt === t).length >= 3 && workoutDates().includes(t)) checkAch({ give: ['gang'] });
  const me = list.find(f => f.slug === store.me); if (!me) return;
  const sc = list.map(f => ({ f, s: groupScores(f) }));
  if (list.length >= 2 && RATE_GROUPS.some(g => { const top = sc.slice().sort((a, b) => (b.s[g]?.v || 0) - (a.s[g]?.v || 0))[0]; return top.f.slug === store.me && top.s[g]?.v > 0; })) checkAch({ give: ['king'] });
  const prev = list.filter(f => f.stats?.pmProg > 0).sort((a, b) => b.stats.pmProg - a.stats.pmProg)[0];
  if (prev && prev.slug === store.me && list.length >= 2) checkAch({ give: ['month'] });
}

/* рейтинг */
function renderRating(box, list) {
  const mode = ui.rmode || 'idx'; const grp = ui.rgroup || 'all';
  const modes = [['idx', 'Сила'], ['kg', 'Килограммы'], ['prog', 'Прогресс'], ['act', 'Активность']];
  let body = '';
  if (mode === 'idx') {
    const rows = list.map(f => ({ f, s: groupScores(f)[grp] })).filter(x => x.s?.v > 0).sort((a, b) => b.s.v - a.s.v);
    body = `<div class="gchips">${[['all', 'Всё тело'], ...RATE_GROUPS.map(g => [g, E.GROUP_SHORT[g]])].map(([g, t]) => `<button data-rg="${g}" class="${grp === g ? 'on' : ''}">${t}</button>`).join('')}</div>
      <p class="hint">Индекс 100 — норма для человека твоего веса, пола и возраста со средним опытом. 120 — ты на 20% сильнее нормы. Честно для всех.</p>
      ${rows.length ? rows.map((x, i) => rateRow(i, x.f, `${x.s.v}`, grp === 'all' ? `среднее по ${x.s.n} ${plural(x.s.n, 'группе', 'группам', 'группам')} мышц из 8` : `${esc(E.exById[x.s.id]?.name || '')}: ${x.s.rec.w ? E.fmtW(x.s.rec.w) + ' кг × ' : ''}${x.s.rec.r}`)).join('') : (grp === 'all' ? '<p class="muted">Чтобы попасть в общий рейтинг, нужны результаты хотя бы в трёх группах мышц.</p>' : '<p class="muted">Пока нет результатов в этой группе.</p>')}`;
  } else if (mode === 'kg') {
    const cnt = {}; for (const f of list) for (const [id, r] of Object.entries(f.records || {})) if (r.w > 0) cnt[id] = (cnt[id] || 0) + 1;
    const exs = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || (E.exById[b]?.staple ? 1 : 0) - (E.exById[a]?.staple ? 1 : 0)).slice(0, 14);
    const ex = exs.includes(ui.rex) ? ui.rex : exs[0];
    const rows = list.filter(f => f.records?.[ex]?.w > 0).sort((a, b) => b.records[ex].w - a.records[ex].w || b.records[ex].r - a.records[ex].r);
    body = exs.length ? `<div class="gchips">${exs.map(id => `<button data-rex="${esc(id)}" class="${id === ex ? 'on' : ''}">${esc(E.exById[id]?.name || id)}</button>`).join('')}</div>
      ${rows.map((f, i) => rateRow(i, f, `${E.fmtW(f.records[ex].w)} кг`, `× ${f.records[ex].r}, ${fmtDate(f.records[ex].d)}`)).join('')}` : '<p class="muted">Пока никто ничего не записал.</p>';
  } else if (mode === 'prog') {
    const rows = list.filter(f => f.stats).sort((a, b) => (b.stats.mProg || 0) - (a.stats.mProg || 0));
    const pw = list.filter(f => f.stats?.pmProg > 0).sort((a, b) => b.stats.pmProg - a.stats.pmProg)[0];
    body = `${pw ? `<div class="winner">${avaHtml(pw)}<span>Король прошлого месяца<b>${esc(pw.name)}: +${E.fmtW(pw.stats.pmProg)}%</b></span><i>🏆</i></div>` : ''}
      <p class="hint">Насколько в среднем выросли твои результаты в этом месяце. Новички тут часто обгоняют опытных.</p>
      ${rows.map((f, i) => rateRow(i, f, `${f.stats.mProg > 0 ? '+' : ''}${E.fmtW(f.stats.mProg || 0)}%`, `${f.stats.mWorkouts} ${plural(f.stats.mWorkouts, 'тренировка', 'тренировки', 'тренировок')} в этом месяце`)).join('')}`;
  } else {
    const rows = list.filter(f => f.stats).sort((a, b) => b.stats.wkWorkouts - a.stats.wkWorkouts || b.stats.wkTon - a.stats.wkTon);
    body = `<p class="hint">Тренировки на этой неделе, тоннаж (сколько всего поднял) и серия недель без пропусков.</p>
      ${rows.map((f, i) => rateRow(i, f, `${f.stats.wkWorkouts}`, `${(f.stats.wkTon || 0).toLocaleString('ru')} кг за неделю · серия ${f.stats.streak} нед.`)).join('')}`;
  }
  box.innerHTML = `<div class="seg four">${modes.map(([k, t]) => `<button data-rmode="${k}" class="${mode === k ? 'on' : ''}">${t}</button>`).join('')}</div><section class="panel rate">${body}</section>`;
}
function rateRow(i, f, val, sub) {
  return `<button class="rrow ${f.slug === store.me ? 'me' : ''}" data-friend="${esc(f.slug)}"><span class="place p${i + 1}">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span>${avaHtml(f)}<span class="fn">${esc(f.name)}<small>${sub}</small></span><b class="rv">${val}</b></button>`;
}

/* лента */
const REACTS = ['🔥', '💪', '😂', '👏'];
function subFeed(box) {
  stopSubs();
  unsub = store.remote.sub('feed', 60, items => { ui.feed = items; drawFeed(); }, () => { box.innerHTML = '<p class="err">Лента не загрузилась. Проверь интернет. Если сайт только что обновили — проверь, что правила Firebase тоже обновлены.</p>'; });
}
function drawFeed() {
  const box = $('#friends.csub-feed'); if (!box) return;
  const items = ui.feed || []; const people = Object.fromEntries((ui.friends || []).map(f => [f.slug, f]));
  box.innerHTML = items.length ? items.map(it => {
    const rs = it.reactions || {}; const counts = {}; for (const v of Object.values(rs)) counts[v] = (counts[v] || 0) + 1;
    const open = ui.openC === it.id; const cm = it.comments || [];
    return `<article class="post" data-post="${esc(it.id)}">
      <div class="post-h">${avaHtml(people[it.by] || { name: it.name })}<p><b>${esc(it.name)}</b> ${esc(it.text)}<small>${timeAgo(it.at)}</small></p></div>
      <div class="post-a">${REACTS.map(r => `<button data-react="${r}" class="${rs[store.me] === r ? 'on' : ''}">${r}${counts[r] ? `<i>${counts[r]}</i>` : ''}</button>`).join('')}
        <button data-comm class="${open ? 'on' : ''}">${ic('chat')}${cm.length ? `<i>${cm.length}</i>` : ''}</button></div>
      ${open ? `<div class="comms">${cm.map(c => `<p><b>${esc(c.name)}</b> ${esc(c.text)}</p>`).join('')}<form class="inline-form" data-cform><input name="c" maxlength="300" placeholder="Комментарий" autocomplete="off"><button class="btn soft sm">Отправить</button></form></div>` : ''}
    </article>`;
  }).join('') : '<p class="muted">Здесь появятся рекорды, закрытые тренировки и ачивки всей компании.</p>';
  if (!ui.friends) store.friends().then(l => { ui.friends = l; drawFeed(); }).catch(() => {});
}
function timeAgo(t) {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'только что'; if (m < 60) return `${m} мин назад`; const h = Math.round(m / 60); if (h < 24) return `${h} ч назад`;
  return new Date(t).toLocaleDateString('ru', { day: 'numeric', month: 'short' });
}

/* чат */
function subChat(box) {
  stopSubs();
  box.innerHTML = `<div class="chat" id="chat"></div><form class="chat-in" id="chatForm"><input name="m" maxlength="500" placeholder="Сообщение" autocomplete="off"><button class="btn primary sm" aria-label="Отправить">${ic('send')}</button></form>`;
  unsub = store.remote.sub('chat', 100, items => { ui.chat = items; U.chatRead = items[0]?.at || U.chatRead; ui.unread = 0; drawChat(); }, () => { box.innerHTML = '<p class="err">Чат не загрузился. Проверь интернет. Если сайт только что обновили — проверь, что правила Firebase тоже обновлены.</p>'; });
}
function drawChat() {
  const c = $('#chat'); if (!c) return; const people = Object.fromEntries((ui.friends || []).map(f => [f.slug, f]));
  const items = (ui.chat || []).slice().reverse();
  c.innerHTML = items.length ? items.map((m, i) => { const mine = m.by === store.me; const first = i === 0 || items[i - 1].by !== m.by;
    return `<div class="msg ${mine ? 'mine' : ''} ${first ? 'first' : ''}">${!mine && first ? avaHtml(people[m.by] || { name: m.name }, 'sm') : '<span class="ava-sp"></span>'}<div class="bub">${!mine && first ? `<b>${esc(m.name)}</b>` : ''}${esc(m.text)}<small>${new Date(m.at).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })}</small></div></div>`; }).join('')
    : '<p class="muted">Напиши первое сообщение компании 👋</p>';
  c.scrollTop = c.scrollHeight; window.scrollTo(0, document.body.scrollHeight);
  if (!ui.friends) store.friends().then(l => { ui.friends = l; drawChat(); }).catch(() => {});
}
/* фоновая подписка на чат — для значка непрочитанных */
let chatWatch = null;
function watchChat() {
  if (chatWatch || !store.remote || !store.me) return;
  try { chatWatch = store.remote.sub('chat', 20, items => {
    if (ui.tab === 'friends' && ui.csub === 'chat') return;
    const n = items.filter(m => m.at > (U.chatRead || 0) && m.by !== store.me).length;
    if (n !== ui.unread) { ui.unread = n; const b = $('.tabbar [data-tab=friends]'); b && b.classList.toggle('has-dot', n > 0); }
  }); } catch {}
}

/* ---------- старт ---------- */
(async function boot() {
  splash();
  await store.init();
  U = store.user; if (U) { normalizeUser(); firstAch(); watchChat(); }
  store.onSync = ok => { if (!ok) toast('Нет связи с базой. Сохранил на телефоне, отправлю позже.'); };
  if (!U) renderLogin(); else renderMain();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
