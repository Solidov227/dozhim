import { store } from './store.js';
import { PHRASES } from './phrases.js';
import { HOME } from './home.js';
import * as E from './engine.js';

const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IMG_REMOTE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
const img = (id, k = 0, cls = '') => `<img class="${cls}" src="img/ex/${id}/${k}.jpg" data-rid="${id}/${k}" alt="" loading="lazy" decoding="async">`;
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
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

/* ---------- состояние ---------- */
const ui = { tab: 'week', day: E.dayIdx(), sub: null, timer: null };
let U = null; // store.user

function toast(msg, ms = 2600) {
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
    try { const r = await store.login(f.get('name'), f.get('pin'), f.get('team')); U = store.user; r.created || !U.profile ? startOnboarding() : renderMain(); }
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
    <label class="field"><span>Возраст</span><input name="age" type="number" inputmode="numeric" min="12" max="90" value="${p.age ?? ''}" placeholder="лет"></label>`,
    ok: p => p.sex && p.age >= 12 && p.age <= 90 },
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
    form.querySelectorAll('input').forEach(inp => { if (inp.value !== '') p[inp.name] = +inp.value; else delete p[inp.name]; });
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
    U.weeks[wk] = E.buildWeek(U.profile, wk, store.me);
    const keys = Object.keys(U.weeks).sort(); while (keys.length > 10) delete U.weeks[keys.shift()];
    save();
  }
  return U.weeks[wk];
}
function exState(id) { return U.exs[id]; }
function rxFor(id) {
  const e = E.exById[id]; const st = exState(id); const rx = E.prescription(U.profile, e, st);
  rx.w = E.suggestWeight(U.profile, e, st, rx.target); rx.approx = !E.isCalibrated(st); rx.first = !(st?.n);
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
    </section>`;
  } else {
    const ex = w.ex[d]; const res = w.res[d] || {};
    const doneN = Object.keys(res).length;
    const rest = (E.GOALS[U.profile.goal] || E.GOALS.keep).rest;
    body = `<section class="day-head">
        <div><h2 class="day-title">${esc(E.BLOCKS[block].title)}</h2>
        <p class="muted">${E.DAYS_FULL[d]}, ${date.toLocaleDateString('ru', { day: 'numeric', month: 'long' })}. ${ex.length} упражнений, около ${E.workoutMinutes(ex.length, rest)} минут</p></div>
        <div class="ring" style="--p:${ex.length ? doneN / ex.length : 0}"><b>${doneN}</b><small>из ${ex.length}</small></div>
      </section>
      <div class="day-tools"><button class="chip-btn" data-act="move">${ic('move')} Перенести на другой день</button></div>
      <div class="ex-list">${ex.map((id, i) => exCard(id, i, res[i])).join('')}</div>`;
  }
  return `<header class="top"><div><p class="muted small">Привет, ${esc(U.name)}</p><h1 class="h-week">Неделя ${E.weekNum(w.key)}</h1></div></header>
    <section class="combo"><p class="combo-k">Комбо недели</p><ul class="combo-l">${Object.keys(w.plan).map(Number).sort((a, b) => a - b).map(i => `<li><b>${E.DAYS[i]}</b>${esc(E.BLOCKS[w.plan[i]].title)}</li>`).join('')}</ul></section>
    <nav class="strip">${strip}</nav>${body}`;
}

function exCard(id, i, r) {
  const e = E.exById[id]; const rx = rxFor(id);
  const bw = rx.bw || rx.time;
  const weightHtml = bw ? `<div class="rx-w"><b>${rx.time ? 'Планка' : 'Свой вес'}</b><small>${rx.time ? 'время' : 'можно добавить вес'}</small></div>`
    : `<div class="rx-w"><b>${rx.approx ? '<span class="approx" title="примерно">≈</span>' : ''}${E.fmtW(rx.w)}<em>кг</em></b><small>${e.eq === 'db' || e.eq === 'kb' ? 'в каждой руке' : 'рабочий вес'}</small></div>`;
  const status = r ? resultLine(e, r) : '';
  return `<article class="ex ${r ? 'is-' + r.st : ''}" data-slot="${i}">
    <button class="ex-media" data-act="info" aria-label="Как делать">${img(id, 0, 'f0')}${img(id, 1, 'f1')}<span class="ex-group">${E.GROUPS[e.g]}</span></button>
    <div class="ex-body">
      <h3 class="ex-name">${esc(e.name)}</h3>
      <p class="ex-meta">${E.EQUIP[e.eq]}${e.mech === 'c' && e.g !== 'abs' ? ', базовое' : ''}</p>
      <div class="rx"><div class="rx-s"><b>${rx.sets}<i>×</i>${E.repsText(rx)}</b><small>подходы × ${rx.time ? 'время' : 'повторы'}</small></div>${weightHtml}</div>
      ${!r && rx.first && !bw ? `<p class="first">Первый раз: вес примерный. Начни полегче и впиши, сколько реально сделал — дальше сайт подстроится.</p>` : ''}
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
function openSheet(html, cls = '') {
  closeSheet();
  const el = document.createElement('div'); el.className = 'sheet-wrap'; el.id = 'sheet';
  el.innerHTML = `<div class="sheet-bg"></div><section class="sheet ${cls}" role="dialog"><div class="grab"></div><button class="sheet-x icon-btn sm" aria-label="Закрыть">${ic('x')}</button>${html}</section>`;
  document.body.append(el); requestAnimationFrame(() => el.classList.add('on'));
  el.querySelector('.sheet-bg').addEventListener('click', closeSheet);
  el.querySelector('.sheet-x').addEventListener('click', closeSheet);
  return el;
}
function closeSheet() { const el = $('#sheet'); if (!el) return; el.classList.remove('on'); setTimeout(() => el.remove(), 250); }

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
    commitResult(slot, { st, s, f: feel });
    closeSheet(); renderMain();
    if (st === 'done') toast(feel === 'easy' ? 'Отлично. В следующий раз добавим вес.' : feel === 'hard' ? 'Записал. Вес пока оставим.' : 'Записал. Чуть прибавим в следующий раз.');
    else toast('Записал. Подстроим вес под твой результат.');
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
  U.logs.push({ d: E.today(), wk: w.key, day: d, slot, ex: id, s: r.s, st: r.st, f: r.f || null });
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
function openInfo(id) {
  const e = E.exById[id] || homeEx(id); if (!e) return;
  const st = U.exs[id]; const logs = U.logs.filter(l => l.ex === id && l.st !== 'skip');
  openSheet(`<h2 class="sheet-title">${esc(e.name)}</h2>
    <div class="info-frames">${img(id, 0)}${img(id, 1)}</div>
    <p class="muted small">Слева — старт, справа — конечная точка движения.</p>
    ${e.g ? `<div class="kv"><span>Мышцы</span><b>${[E.GROUPS[e.g], ...e.sec.map(g => E.GROUPS[g])].filter(Boolean).join(', ')}</b></div>
    <div class="kv"><span>Инвентарь</span><b>${E.EQUIP[e.eq]}</b></div>` : ''}
    ${st?.e1rm ? `<div class="kv"><span>Твой расчётный максимум</span><b>${E.fmtW(st.e1rm)} кг на 1 раз</b></div>` : ''}
    ${logs.length ? `<button class="btn ghost" data-hist="${id}">История: ${logs.length} ${plural(logs.length, 'запись', 'записи', 'записей')}</button>` : ''}`);
  $('#sheet [data-hist]')?.addEventListener('click', () => { closeSheet(); ui.tab = 'progress'; ui.sub = { ex: id }; renderMain(); });
}
function homeEx(id) { for (const h of HOME) for (const [i, n] of h.items) if (i === id) return { id, name: n }; return null; }
const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; };

/* ---------- перенос дня ---------- */
function openMove() {
  const w = ensureWeek(); const d = ui.day;
  const el = openSheet(`<h2 class="sheet-title">Перенести тренировку</h2>
    <p class="muted">«${esc(E.BLOCKS[w.plan[d]].title)}» с дня «${E.DAYS_FULL[d].toLowerCase()}» на:</p>
    <div class="days-pick move">${E.DAYS.map((n, i) => `<button data-to="${i}" ${i === d ? 'disabled' : ''} class="${w.plan[i] != null ? 'busy' : ''}">${n}<small>${w.plan[i] != null && i !== d ? 'обмен' : i === d ? 'сейчас' : 'свободно'}</small></button>`).join('')}</div>
    <p class="hint">Если в выбранный день уже есть тренировка, дни поменяются местами. Перенос действует только на эту неделю.</p>`);
  el.querySelector('.days-pick').addEventListener('click', ev => {
    const b = ev.target.closest('button[data-to]'); if (!b) return; const to = +b.dataset.to;
    for (const k of ['plan', 'ex', 'repl', 'res']) { const a = w[k][d], c = w[k][to]; if (c === undefined) delete w[k][d]; else w[k][d] = c; if (a === undefined) delete w[k][to]; else w[k][to] = a; }
    const keys = ['plan', 'ex']; keys.forEach(k => { for (const x of [d, to]) if (w[k][x] == null) delete w[k][x]; });
    U.logs.forEach(l => { if (l.wk === w.key) { if (l.day === d) l.day = to; else if (l.day === to) l.day = d; } });
    save(); closeSheet(); ui.day = to; renderMain();
    const warn = neighborsWarn(w, to);
    toast(warn ? `Перенёс. Учти: ${warn} подряд два дня` : 'Перенёс');
  });
}
function neighborsWarn(w, d) {
  const g = x => w.plan[x] == null ? new Set() : new Set(E.BLOCKS[w.plan[x]].slots.slice(0, 4).map(s => s[0]));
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
    </section>`;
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
  $('.top', app).innerHTML = `<button class="icon-btn" data-back>${ic('back')}</button><div class="grow"><h1 class="h-sub">${esc(f.name)}</h1><p class="muted small">${f.goal ? E.GOALS[f.goal]?.name : ''}</p></div>`;
  box.innerHTML = `<section class="panel"><h2 class="h2">Рекорды</h2>${recs.length ? `<div class="recs">${recs.map(([id, r]) => `<div class="rec"><span>${esc(E.exById[id]?.name || id)}</span><b>${E.fmtW(r.w)}<em>кг</em> × ${r.r}</b></div>`).join('')}</div>` : '<p class="muted small">Пока без рекордов.</p>'}</section>
    <section class="panel"><h2 class="h2">Что делал в зале</h2>${dates.length ? dates.map(d => `<div class="fday"><p class="fday-d">${fmtDate(d)}</p>${byDate[d].map(l => `<p class="fday-l"><span>${esc(E.exById[l.ex]?.name || l.ex)}</span><b>${l.s.map(([w, r]) => w ? `${E.fmtW(w)}×${r}` : r).join(', ')}</b></p>`).join('')}</div>`).join('') : '<p class="muted small">Пока пусто.</p>'}</section>`;
}

/* ---------- профиль ---------- */
function renderProfile() {
  const p = U.profile;
  const rows = [
    ['Пол и возраст', `${p.sex === 'f' ? 'Женщина' : 'Мужчина'}, ${p.age}`], ['Рост и вес', `${p.height} см, ${E.fmtW(p.weight)} кг`],
    ['Опыт', E.LEVELS[p.level]], ['Цель', E.GOALS[p.goal]?.name], ['Дни', p.days.map(d => E.DAYS[d]).join(', ')],
    ['Тренировка', `${p.duration} минут`], ['Формат', p.split === 'full' ? 'Всё тело' : 'По группам мышц'],
    ['Ограничения', (p.injuries || []).length ? p.injuries.map(x => ({ knees: 'колени', back: 'спина', shoulders: 'плечи', elbows: 'локти' }[x])).join(', ') : 'нет'],
    ['Дома', p.home ? 'да' + ((p.homeEq || []).length ? ', ' + p.homeEq.map(x => ({ db: 'гантели', bar: 'турник', bands: 'резинки', kb: 'гиря' }[x])).join(', ') : '') : 'нет'],
  ];
  return `<header class="top"><div class="prof-h"><span class="ava big">${esc(U.name[0].toUpperCase())}</span><div><h1 class="h-sub">${esc(U.name)}</h1><p class="muted small">${store.remote ? 'Синхронизация с друзьями включена' : 'Данные только на этом телефоне'}</p></div></div></header>
    <section class="panel">${rows.map(([k, v]) => `<div class="kv"><span>${k}</span><b>${esc(v)}</b></div>`).join('')}
      <button class="btn soft" data-act="editProfile">Изменить анкету</button></section>
    <section class="panel"><button class="btn ghost" data-act="rebuild">Пересобрать эту неделю</button>
      <p class="hint">Подберёт новые упражнения на текущую неделю. Отметки этой недели сбросятся, журнал останется.</p></section>
    <section class="panel"><p class="muted small">Как добавить на экран iPhone: открой сайт в Safari → кнопка «Поделиться» → «На экран „Домой“».</p>
      <button class="btn ghost danger" data-act="logout">Выйти</button></section>
    <p class="credits">Фото упражнений: открытая база free-exercise-db.</p>`;
}

/* ---------- таймер отдыха ---------- */
let audio;
function beep() {
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); const t = audio.currentTime;
    [0, 0.25, 0.5].forEach(o => { const g = audio.createGain(), osc = audio.createOscillator(); osc.frequency.value = 880; osc.connect(g); g.connect(audio.destination); g.gain.setValueAtTime(0.0001, t + o); g.gain.exponentialRampToValueAtTime(0.4, t + o + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + o + 0.18); osc.start(t + o); osc.stop(t + o + 0.2); });
  } catch {}
  navigator.vibrate?.([200, 100, 200]);
}
function openTimer() {
  const def = (E.GOALS[U.profile.goal] || E.GOALS.keep).rest;
  const opts = [...new Set([30, 45, 60, 90, 120, 180, def])].sort((a, b) => a - b);
  const el = openSheet(`<h2 class="sheet-title">Отдых между подходами</h2>
    <p class="muted small">Для твоей цели обычно ${def} секунд.</p>
    <div class="timer-opts">${opts.map(s => `<button data-s="${s}" class="${s === def ? 'rec' : ''}">${s >= 60 ? (s / 60).toString().replace('.', ',') + '<small>мин</small>' : s + '<small>сек</small>'}</button>`).join('')}</div>`);
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {}
  el.querySelector('.timer-opts').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; startTimer(+b.dataset.s); closeSheet(); });
}
function startTimer(sec) {
  clearInterval(ui.timer?.h); const end = Date.now() + sec * 1000;
  ui.timer = { end, h: setInterval(tick, 250) }; tick();
}
function tick() {
  const fab = $('#fab'); if (!ui.timer) { fab && (fab.innerHTML = ic('timer'), fab.classList.remove('run')); return; }
  const left = Math.max(0, Math.round((ui.timer.end - Date.now()) / 1000));
  if (fab) { fab.classList.add('run'); fab.innerHTML = `<b>${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</b>`; }
  if (left <= 0) { clearInterval(ui.timer.h); ui.timer = null; beep(); toast('Отдых окончен. Следующий подход!'); tick(); }
}

/* ---------- каркас ---------- */
function renderMain() {
  if (!U.profile) return startOnboarding();
  const tabs = [['week', 'Неделя', 'week'], ...(U.profile.home ? [['home', 'Дом', 'house']] : []), ['progress', 'Прогресс', 'chart'], ['friends', 'Друзья', 'users'], ['profile', 'Профиль', 'user']];
  if (!tabs.some(t => t[0] === ui.tab)) ui.tab = 'week';
  let html = '';
  if (ui.tab === 'week') html = renderWeek();
  else if (ui.tab === 'home') html = renderHome();
  else if (ui.tab === 'progress') html = renderProgress();
  else if (ui.tab === 'friends') html = `<header class="top"><div><h1 class="h-week">Друзья</h1><p class="muted">Рекорды и тренировки твоей компании</p></div></header><div id="friends"><p class="muted">Загружаю…</p></div>`;
  else html = renderProfile();
  app.innerHTML = `<main class="screen tab-${ui.tab}">${html}</main>
    <button id="fab" class="fab" aria-label="Таймер отдыха">${ic('timer')}</button>
    <nav class="tabbar">${tabs.map(([k, t, i]) => `<button data-tab="${k}" class="${ui.tab === k ? 'on' : ''}">${ic(i)}<span>${t}</span></button>`).join('')}</nav>`;
  tick();
  if (ui.tab === 'friends') renderFriendsAsync();
}

app.addEventListener('click', ev => {
  const t = ev.target.closest('button, [data-act]'); if (!t) return;
  if (t.dataset.tab) { ui.tab = t.dataset.tab; ui.sub = null; renderMain(); scrollTo(0, 0); return; }
  if (t.id === 'fab') { ui.timer ? (clearInterval(ui.timer.h), ui.timer = null, tick(), toast('Таймер остановлен')) : openTimer(); return; }
  if (t.dataset.day !== undefined && t.classList.contains('dcell')) { ui.day = +t.dataset.day; renderMain(); return; }
  if (t.dataset.go) { ui.tab = t.dataset.go; renderMain(); return; }
  if (t.dataset.back !== undefined) { ui.sub = null; renderMain(); return; }
  if (t.dataset.ex) { ui.sub = { ex: t.dataset.ex }; renderMain(); scrollTo(0, 0); return; }
  if (t.dataset.friend) { ui.sub = { friend: t.dataset.friend }; renderFriend(t.dataset.friend); scrollTo(0, 0); return; }
  if (t.dataset.info) { openInfo(t.dataset.info); return; }
  const act = t.dataset.act; if (!act) return;
  const card = t.closest('.ex'); const slot = card ? +card.dataset.slot : null;
  const w = U.profile ? ensureWeek() : null;
  switch (act) {
    case 'info': openInfo(w.ex[ui.day][slot]); break;
    case 'done': openLog(slot, 'done'); break;
    case 'part': openLog(slot, 'part'); break;
    case 'edit': openLog(slot, 'edit'); break;
    case 'undo': undoResult(slot); break;
    case 'skip': commitResult(slot, { st: 'skip', s: [], f: null }); renderMain(); break;
    case 'swap': {
      const r = E.replaceExercise(U.profile, w, ui.day, slot); save(); renderMain();
      const c = $(`.ex[data-slot="${slot}"]`); c?.classList.add('swapped');
      if (r.fate) toast('От судьбы не убежишь: новые варианты закончились, возвращаем отменённые', 3400);
      break;
    }
    case 'move': openMove(); break;
    case 'toggle': t.closest('.hcard').classList.toggle('open'); break;
    case 'hdone': { const id = t.closest('.hcard').dataset.h; const d = E.today(); U.home[d] = U.home[d] || {}; U.home[d][id] = !U.home[d][id]; save(); renderMain(); $(`.hcard[data-h="${id}"]`)?.classList.add('open'); break; }
    case 'editProfile': startOnboarding(0); break;
    case 'rebuild': if (confirmInline(t, 'Точно пересобрать? Нажми ещё раз')) { delete U.weeks[E.weekKey()]; ensureWeek(); save(); ui.tab = 'week'; renderMain(); toast('Неделя пересобрана'); } break;
    case 'logout': if (confirmInline(t, 'Нажми ещё раз, чтобы выйти')) { store.logout(); U = null; renderLogin(); } break;
  }
});
function confirmInline(btn, txt) { if (btn.dataset.armed) return true; btn.dataset.armed = 1; const o = btn.textContent; btn.textContent = txt; setTimeout(() => { delete btn.dataset.armed; btn.textContent = o; }, 3000); return false; }
app.addEventListener('submit', ev => {
  if (ev.target.id !== 'bodyForm') return; ev.preventDefault();
  const v = parseFloat(new FormData(ev.target).get('w').replace(',', '.'));
  if (!(v > 25 && v < 300)) return toast('Впиши вес в килограммах');
  const t = E.today(); U.body = (U.body || []).filter(b => b.d !== t); U.body.push({ d: t, w: v }); U.body.sort((a, b) => a.d.localeCompare(b.d));
  U.profile.weight = v; save(); renderMain(); toast('Вес записан');
});

/* ---------- старт ---------- */
(async function boot() {
  splash();
  await store.init();
  U = store.user;
  store.onSync = ok => { if (!ok) toast('Нет связи с базой. Сохранил на телефоне, отправлю позже.'); };
  if (!U) renderLogin(); else renderMain();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
