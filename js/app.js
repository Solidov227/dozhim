import { store } from './store.js';
import { PHRASES } from './phrases.js';
import { HOME } from './home.js';
import * as E from './engine.js';
import * as S from './strength.js';
import * as BD from './body.js';
import { TIPS, GROUP_TIPS } from './tips.js';

const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
// свайп по графику истории листает период
let histSwipe = null;
app.addEventListener('touchstart', ev => {
  const c = ev.target.closest('.hist-chart'); if (!c) return;
  const t = ev.touches[0]; histSwipe = { x: t.clientX, y: t.clientY };
}, { passive: true });
app.addEventListener('touchend', ev => {
  if (!histSwipe) return;
  const t = ev.changedTouches[0]; const dx = t.clientX - histSwipe.x, dy = t.clientY - histSwipe.y; histSwipe = null;
  if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.4 || !ui.sub?.ex) return;
  const h = histState(ui.sub.ex); h.off += dx < 0 ? 1 : -1; h.sel = null; renderMain();
}, { passive: true });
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
  skipf: '<path d="M6 6l7 6-7 6zM15 6v12"/>',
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
  heart: '<path d="M12 19s-7-4.4-7-9.6A4 4 0 0 1 12 7a4 4 0 0 1 7 2.4C19 14.6 12 19 12 19z"/>',
  leaf: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1 1M14 10a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1-1"/>',
  note: '<path d="M6 4h9l3 3v13H6zM9 10h6M9 14h6"/>',
  busy: '<circle cx="12" cy="12" r="8"/><path d="M6.5 6.5l11 11"/>',
  palette: '<path d="M12 4a8 8 0 1 0 0 16c1.2 0 1.6-1 1-2-.7-1.2.1-2.5 1.5-2.5H17a3 3 0 0 0 3-3C20 7.5 16.4 4 12 4z"/><circle cx="8" cy="11" r="1" fill="currentColor"/><circle cx="11" cy="8" r="1" fill="currentColor"/><circle cx="15" cy="8.5" r="1" fill="currentColor"/>',
  chat: '<path d="M5 6.5h14v9H10l-4 3v-3H5z"/>',
  send: '<path d="M4.5 12l15-7-5 15-2.5-6z"/>',
  pin: '<path d="M9 4h6l-1 5 3 3H7l3-3zM12 15v5"/>',
  list: '<path d="M8 7h11M8 12h11M8 17h11M4.5 7h.01M4.5 12h.01M4.5 17h.01"/>',
  dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6" fill="currentColor"/>',
  camera: '<rect x="3.5" y="7" width="17" height="12" rx="3"/><circle cx="12" cy="13" r="3.2"/><path d="M9 7l1.5-2.5h3L15 7"/>',
  ladder: '<path d="M4 20h4v-4h4v-4h4V8h4V4"/>',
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

/* ---------- бэкап: сохранить/восстановить всё ---------- */
function exportData() {
  try {
    const data = { app: 'dozhim', v: 1, at: Date.now(), team: store.team, user: U };
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `dozhim-${E.today()}.json`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    toast('Файл сохранён');
  } catch { toast('Не получилось сохранить'); }
}
async function importData(file) {
  try {
    const data = JSON.parse(await file.text());
    if (!data?.user || !Array.isArray(data.user.logs)) throw new Error('bad');
    if (!confirm('Заменить текущие данные файлом? Старое останется в общей базе.')) return;
    Object.assign(U, data.user);
    store.user = U; save(true); renderMain();
    toast('Данные восстановлены');
  } catch { toast('Файл не подошёл'); }
}

/* ---------- мотивация ---------- */
const SPLASH_PHOTOS = 15; // фото лежат в img/splash/1.jpg … 15.jpg
let splashClose = null;
function splash() {
  const phrase = PHRASES[Math.floor(Math.random() * PHRASES.length)];
  const el = document.createElement('div'); el.className = 'splash';
  const n = 1 + Math.floor(Math.random() * SPLASH_PHOTOS);
  el.innerHTML = `<img class="splash-ph" src="img/splash/${n}.jpg" alt="" onload="this.classList.add('on')" onerror="this.remove()"><div class="splash-shade"></div><button class="splash-x" aria-label="Закрыть">${ic('x')}</button><p class="splash-txt">${esc(phrase)}</p><div class="splash-bar"><i></i></div>`;
  document.body.append(el);
  const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 350); };
  el.addEventListener('click', close);
  el._auto = setTimeout(close, 9000); // страховка, если что-то зависнет
  splashClose = () => { clearTimeout(el._auto); close(); };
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
    try { const r = await store.login(f.get('name'), f.get('pin'), f.get('team')); U = store.user; ui.tab = 'week'; ui.sub = null; ui.day = E.dayIdx(); normalizeUser(); firstAch(); watchChat(); refreshChal(); r.created || !U.profile ? startOnboarding() : renderMain(); }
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
  { key: 'duration', title: 'Сколько ты в зале', render: p => `${choice('duration', [[30, '30 минут'], [45, '45 минут'], [60, '1 час'], [75, '1 час 15 минут'], [90, '1,5 часа'], [120, '2 часа']], p.duration)}
    <p class="sub">Или своё время</p>
    <div class="dur"><label class="field"><span>Часы</span><input name="durH" type="number" inputmode="numeric" min="0" max="4" value="${p.duration ? Math.floor(p.duration / 60) : ''}"></label><label class="field"><span>Минуты</span><input name="durM" type="number" inputmode="numeric" min="0" max="59" step="5" value="${p.duration ? p.duration % 60 : ''}"></label></div>
    <p class="hint" id="durHint">${p.duration && p.goal ? `Влезет примерно ${E.planFit(p).n} упражнений с разминкой.` : 'План подстроится под это время: число упражнений и подходов.'}</p>`, ok: p => p.duration >= 20 },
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
    form.querySelectorAll('input').forEach(inp => { if (inp.name === 'durH' || inp.name === 'durM') return; if (inp.value !== '') p[inp.name] = inp.type === 'date' ? inp.value : +inp.value; else delete p[inp.name]; });
    const dh = form.querySelector('[name=durH]'), dm = form.querySelector('[name=durM]');
    if (dh && (document.activeElement === dh || document.activeElement === dm)) { const m = (+dh.value || 0) * 60 + (+dm.value || 0); if (m) { p.duration = m; form.querySelectorAll('.choice button').forEach(b => b.classList.toggle('on', +b.dataset.v === m)); } }
    const dhint = form.querySelector('#durHint'); if (dhint && p.duration >= 20) dhint.textContent = `Влезет примерно ${E.planFit(p).n} упражнений с разминкой.`;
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
      if (g.dataset.name === 'duration') { const dh = form.querySelector('[name=durH]'), dm = form.querySelector('[name=durM]'); if (dh) { dh.value = Math.floor(p.duration / 60); dm.value = p.duration % 60; } }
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
  else if (+U.body[U.body.length - 1].w !== +p.weight) { const t = E.today(); U.body = U.body.filter(b => b.d !== t); U.body.push({ d: t, w: +p.weight }); }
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
/* Пересобрали неделю (травма, зал, план) — не теряем уже отмеченные упражнения:
   переносим отметки по id упражнения, а не по номеру слота. */
function rebaseWeek(old) {
  const nw = ensureWeek(); if (!old) return nw;
  for (const d of Object.keys(old.ex || {})) {
    const om = {}; (old.ex[d] || []).forEach((id, i) => { if (om[id] == null) om[id] = i; });
    const res = old.res?.[d] || {};
    (nw.ex[d] || []).forEach((id, i) => {
      const oi = om[id]; if (oi == null || !res[oi]) return;
      nw.res[d] = nw.res[d] || {}; nw.res[d][i] = res[oi];
    });
  }
  save();
  return nw;
}
function rebuildWeek() {
  const old = U.weeks[E.weekKey()];
  delete U.weeks[E.weekKey()];
  return rebaseWeek(old);
}
/* Пересобрать только неотмеченные (оставшиеся) дни недели:
   дни, где уже что-то отмечено, сохраняются вместе со своими отметками. */
function rebuildRemaining() {
  const wk = E.weekKey(); const old = U.weeks[wk]; if (!old) return ensureWeek();
  const keep = new Set();
  for (const d of Object.keys(old.ex || {})) if (Object.keys(old.res?.[d] || {}).length) keep.add(+d);
  const nw = E.buildWeek(U.profile, wk, store.me, { plans: U.plans, goals: U.goals, reroll: 'r' + Date.now().toString(36) });
  for (const d of Object.keys(nw.ex || {})) {
    if (keep.has(+d)) continue;
    old.ex[+d] = nw.ex[d]; old.plan[+d] = nw.plan[d]; old.titles[+d] = nw.titles[d];
    delete old.res[d]; delete old.repl?.[d]; delete old.ss?.[d]; delete old.posted?.[d]; delete old.warm?.[d];
  }
  save();
  return old;
}
function breakFactor() {
  const t = E.today(); const ds = U.logs.filter(l => l.st !== 'skip').map(l => l.d);
  if (!ds.length || ds.includes(t)) return 1;
  const last = ds.sort().pop(); const gap = (new Date(t) - new Date(last)) / 86400000;
  return gap > 14 ? 0.88 : 1;
}
function wellFactor() { const x = U.well?.[E.today()]; if (!x) return 1; let k = 1; if (x.sleep === 'bad') k -= 0.07; if (x.mood === 'bad') k -= 0.05; if ((x.pain || []).length) k -= 0.05; return Math.max(0.85, k); }
function healFactor(e) {
  const t = U.profile.tmpInj; if (!t || t.until >= E.today()) return 1;
  const end = new Date(t.until + 'T12:00'); if ((new Date() - end) / 864e5 > 14) return 1;
  const fl = { knees: 'k', back: 'b', shoulders: 's', elbows: 'e' }; const gr = { shoulders: 'shoulders', back: 'lowerback' };
  return (t.areas || []).some(a => (e.flags || '').includes(fl[a]) || e.g === gr[a]) ? 0.85 : 1;
}
function ctxFor(e, slot) { const w = U.weeks[E.weekKey()]; return { exs: U.exs, brk: breakFactor(), deload: !!w?.deload, feel: wellFactor(), heal: healFactor(e), dbMax: U.profile.gym?.dbMax || 0, ...dayFat(e, slot) }; }
/* усталость: сколько упражнений на эту же мышцу уже сделано в этой тренировке и была ли она вчера */
function dayFat(e, slot) {
  if (slot == null || !e || E.isBodyweight(e) || E.isTimed(e)) return { fat: 1 };
  const w = U.weeks[E.weekKey()]; const d = ui.day; const ids = w?.ex?.[d] || [];
  // считаем только то, что реально сделано сегодня (отметка «Сделал» / «Не всё»), а не то, что просто стоит в плане
  const before = ids.filter((x, j) => j !== slot && E.exById[x]?.g === e.g && ['done', 'part'].includes(w.res?.[d]?.[j]?.st)).length;
  const dd = E.dateOfDay(w?.key || E.weekKey(), d); dd.setDate(dd.getDate() - 1); const y = E.ymd(dd);
  const yest = U.logs.some(l => l.d === y && l.st !== 'skip' && E.exById[l.ex]?.g === e.g);
  return { fat: E.fatigueK(before, yest), fatBefore: before, fatYest: yest };
}
function rxFor(id, slot) {
  const e = E.exById[id]; const st = exState(id); const ctx = ctxFor(e, slot); const rx = E.prescription(U.profile, e, st, ctx);
  rx.brk = ctx.brk; rx.ctx = ctx; rx.fat = ctx.fat || 1;
  rx.w = E.suggestWeight(U.profile, e, st, rx.target, ctx); rx.approx = !E.isCalibrated(st); rx.first = !(st?.n);
  rx.transfer = rx.first && !!E.groupFactor(U.profile, e.g, U.exs);
  rx.scheme = (!rx.bw && !rx.time && U.scheme?.[id]) || null;
  rx.plan = schemePlan(rx, e);
  return rx;
}
/* дроп-сеты и пирамиды: раскладка весов по подходам */
function schemePlan(rx, e) {
  const n = rx.sets, w = rx.w;
  if (rx.scheme === 'pyr' && n >= 2) return Array.from({ length: n }, (_, k) => { const f = 0.8 + 0.2 * k / (n - 1); return [E.roundW(w * f, e.eq), Math.round(rx.hi + 2 - (rx.hi + 2 - rx.lo) * k / (n - 1))]; });
  if (rx.scheme === 'drop') return [...Array.from({ length: n - 1 }, () => [w, rx.target]), [w, rx.target], [E.roundW(w * 0.8, e.eq), Math.max(4, rx.target - 2)], [E.roundW(w * 0.6, e.eq), Math.max(4, rx.target - 2)]];
  return Array.from({ length: n }, () => [w || 0, rx.target]);
}
function weightLabel(e) {
  if (e.eq === 'db' || e.eq === 'kb') return E.liftMult(e) === 2 ? 'в каждой руке' : 'вес снаряда';
  if (E.isPlatform(e)) { const pl = U.notes?.[e.id]?.plat; return pl ? `только блины (+${E.fmtW(pl)} кг платформа)` : 'только блины'; }
  if (e.eq === 'bb' || e.eq === 'ez') return 'вес с грифом';
  if (e.eq === 'mc' || e.eq === 'cb') return 'по цифрам тренажёра';
  return 'рабочий вес';
}
function estMinutes(ids) {
  let m = 10; for (const id of ids) { const e = E.exById[id]; if (!e) continue; const rx = E.prescription(U.profile, e, U.exs[id], ctxFor(e)); m += rx.sets * (45 + rx.rest) / 60 + 1; } return Math.round(m);
}
const fmtDur = m => m >= 60 ? `${Math.floor(m / 60)} ч${m % 60 ? ' ' + (m % 60) + ' мин' : ''}` : `${m} мин`;
function dayDone(w, d) { const ex = w.ex[d] || []; const r = w.res[d] || {}; return ex.length > 0 && ex.every((_, i) => r[i] && r[i].st !== 'skip'); }

/* ---------- тренировка: пришёл в зал / закрыл ---------- */
function dayDate(w, d) { return E.ymd(E.dateOfDay(w.key, d)); }
function sessionOf(w, d) {
  const date = dayDate(w, d);
  const logs = U.logs.filter(l => l.d === date && l.st !== 'skip');
  const saved = U.sessions?.[date] || {};
  if (!logs.length && !saved.start) return null;
  const start = saved.start || Math.min(...logs.map(l => l.t || 0));
  return { date, start, end: saved.end || 0, closed: !!saved.end, n: logs.length, all: dayDone(w, d) };
}
function hhmm(ts) { const x = new Date(ts); return `${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}`; }
function durText(ms) { const m = Math.max(0, Math.round(ms / 60000)); return m < 60 ? `${m} мин` : `${Math.floor(m / 60)} ч${m % 60 ? ' ' + (m % 60) + ' мин' : ''}`; }
function closeSession(d) { const w = ensureWeek(); const date = dayDate(w, d); const s = sessionOf(w, d); U.sessions = U.sessions || {}; U.sessions[date] = { start: s?.start || Date.now(), end: Date.now() }; save(); }
function reopenSession(d) { const w = ensureWeek(); const date = dayDate(w, d); if (U.sessions?.[date]) { delete U.sessions[date].end; save(); } }
function sessionStrip(w, d) {
  const s = sessionOf(w, d); if (!s) return '';
  const ex = (w.ex[d] || []).length;
  if (s.closed) return `<div class="sess done">${ic('check')}<span><b>Тренировка закрыта</b>${durText(s.end - s.start)} · ${s.n} ${plural(s.n, 'упражнение', 'упражнения', 'упражнений')}</span><button class="link" data-act="reopen">Открыть снова</button></div>`;
  if (s.all) return `<div class="sess open"><i class="pulse"></i><span><b>Все упражнения отмечены</b>в зале с ${hhmm(s.start)} · ${durText(Date.now() - s.start)}</span><button class="btn primary sm" data-act="closeSess">Закрыть</button></div>`;
  return `<div class="sess live"><i class="pulse"></i><span><b>В зале с ${hhmm(s.start)}</b>${s.n} из ${ex} · ${durText(Date.now() - s.start)}</span><button class="link" data-act="closeSess">Закрыть</button></div>`;
}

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
        <p class="muted">${E.DAYS_FULL[d]}, ${date.toLocaleDateString('ru', { day: 'numeric', month: 'long' })}. ${ex.length} ${plural(ex.length, 'упражнение', 'упражнения', 'упражнений')}, около ${estMinutes(ex)} мин из твоих ${fmtDur(+U.profile.duration || 60)}</p></div>
        <div class="ring" style="--p:${ex.length ? doneN / ex.length : 0}"><b>${doneN}</b><small>из ${ex.length}</small></div>
      </section>
      <div class="day-tools">
        <button class="chip-btn" data-act="move">${ic('move')} Перенести</button>
        <button class="chip-btn" data-act="savePlan">${ic('pin')} Сохранить как план</button>
        <button class="chip-btn ${U.well?.[E.today()] ? 'on' : ''}" data-act="well">${ic('heart')} Самочувствие</button>
        ${store.remote && d === E.dayIdx() ? `<button class="chip-btn ${U.partner?.d === E.today() ? 'on' : ''}" data-act="partner">${ic('users')} Вместе</button>` : ''}
        ${U.plans?.some(x => x.kind === 'day') ? `<button class="chip-btn" data-act="applyDay">${ic('list')} Мой план дня</button>` : ''}
      </div>
      ${dayBanners(w, d)}
      ${sessionStrip(w, d)}
      ${partnerPanel()}
      ${warmCard(w, d)}
      <div class="ex-list">${ex.map((id, i) => exCard(id, i, res[i], (w.pins?.[d] || []).includes(id) || goalFor(id), ssRole(w, d, i))).join('')}</div>
      <button class="add-ex" data-act="addEx">${ic('plus')} Добавить упражнение</button>`;
  }
  return `<header class="top"><div><p class="muted small">Привет, ${esc(U.name)}</p><h1 class="h-week">Неделя ${E.userWeekNo(U.createdAt, w.key)}</h1></div></header>
    <section class="combo"><p class="combo-k">${w.mode === 'fixed' || w.mode === 'alt' ? 'План недели: ' + esc(w.title) : w.mode === 'groups' ? 'Мои группы мышц' : 'Комбо недели'}</p><ul class="combo-l">${Object.keys(w.plan).map(Number).sort((a, b) => a - b).map(i => `<li><b>${E.DAYS[i]}</b>${esc(E.dayTitle(w, i))}</li>`).join('')}</ul></section>
    <nav class="strip">${strip}</nav>${body}`;
}

function ssRole(w, d, i) { const a = w.ss?.[d] || []; return a.includes(i) ? 'top' : a.includes(i - 1) ? 'bot' : ''; }
function dayBanners(w, d) {
  const out = []; const wn = E.userWeekNo(U.createdAt, w.key);
  if (w.deload) out.push(`<div class="banner">${ic('leaf')}<span><b>Разгрузочная неделя</b>На подход меньше и веса −10%. Прогресс на паузе — мышцы восстанавливаются.<button class="link" data-act="deloadOff">Отменить</button></span></div>`);
  else if (wn > 1 && wn % 7 === 0 && w.deloadAsk !== false) out.push(`<div class="banner">${ic('leaf')}<span><b>Пора разгрузиться?</b>Ты тренируешься ${wn - 1} недель подряд. Лёгкая неделя убережёт от застоя и травм.<span class="banner-a"><button class="btn primary sm" data-act="deloadOn">Сделать лёгкой</button><button class="btn ghost sm" data-act="deloadNo">Нет, работаем</button></span></span></div>`);
  const f = wellFactor(); if (f < 1 && d === E.dayIdx()) out.push(`<div class="banner warn">${ic('heart')}<span><b>Самочувствие так себе</b>Сегодня веса снижены на ${Math.round((1 - f) * 100)}%. Береги себя.</span></div>`);
  if (d === E.dayIdx() && weightStale() && U.wAsk !== E.today().slice(0, 7)) out.push(`<div class="banner">${ic('user')}<span><b>Сколько ты сейчас весишь?</b>От веса тела зависят нормы силы и стартовые веса. Обновляй раз в месяц.<span class="banner-a"><button class="btn primary sm" data-act="wAsk">Записать вес</button><button class="btn ghost sm" data-act="wNo">Не сейчас</button></span></span></div>`);
  if (d === E.dayIdx() && !w.deload && U.fatAsk !== w.key && fatigueHigh()) out.push(`<div class="banner warn">${ic('leaf')}<span><b>Похоже, накопилась усталость</b>Последние две недели часто «не всё» и «тяжело». Лёгкая неделя вернёт силы, и прогресс пойдёт дальше.<span class="banner-a"><button class="btn primary sm" data-act="deloadOn">Сделать лёгкой</button><button class="btn ghost sm" data-act="fatNo">Нет, норм</button></span></span></div>`);
  const inj = E.tmpInjActive(U.profile); if (inj.length) out.push(`<div class="banner warn">${ic('heart')}<span><b>Бережём: ${inj.map(a => ({ knees: 'колени', back: 'спина', shoulders: 'плечи', elbows: 'локти' }[a])).join(', ')}</b>До ${fmtDate(U.profile.tmpInj.until)} нагрузку на это место убрали.<button class="link" data-act="injOff">Уже всё прошло</button></span></div>`);
  return out.join('');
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

function exCard(id, i, r, pinned, ss = '') {
  const e = E.exById[id]; const rx = rxFor(id, i);
  const zone = E.zoneOf(e);
  const bw = rx.bw || rx.time; const note = U.notes?.[id]?.text;
  const fav = (U.profile.fav || []).includes(id);
  const weightHtml = bw ? `<div class="rx-w"><b>${rx.time ? 'Планка' : 'Свой вес'}</b><small>${rx.time ? 'время' : 'можно добавить вес'}</small></div>`
    : `<div class="rx-w"><b>${rx.approx ? '<span class="approx" title="примерно">≈</span>' : ''}${E.fmtW(rx.w)}<em>кг</em></b><small>${weightLabel(e)}</small></div>`;
  const status = r ? resultLine(e, r) : '';
  const schemeHtml = rx.scheme === 'pyr' ? `<p class="scheme">Пирамида: ${rx.plan.map(([w, n]) => `${E.fmtW(w)}×${n}`).join(' → ')}</p>`
    : rx.scheme === 'drop' ? `<p class="scheme">Последний подход — дроп-сет без отдыха: ${rx.plan.slice(-3).map(([w]) => E.fmtW(w)).join(' → ')} кг</p>` : '';
  return `<article class="ex ${r ? 'is-' + r.st : ''} ${ss ? 'ss-' + ss : ''}" data-slot="${i}">
    ${ss === 'top' ? `<div class="ss-label">${ic('link')} Суперсет: это и следующее подряд, без отдыха</div>` : ''}
    <button class="ex-media" data-act="info" aria-label="Как делать">${mediaFrames(e)}<span class="ex-group">${E.GROUPS[e.g]}</span>${e.custom ? '<span class="ex-tag own">Своё</span>' : ''}${pinned ? '<span class="ex-tag goal">Цель</span>' : ''}${fav ? '<span class="ex-fav">⭐</span>' : ''}</button>
    <div class="ex-body">
      <h3 class="ex-name">${esc(e.name)}</h3>
      <p class="ex-meta"><span>${E.EQUIP[e.eq]}</span>${zone ? `<span class="ex-zone">${esc(zone.t)}</span>` : ''}${e.mech === 'c' && e.g !== 'abs' ? '<span>базовое</span>' : ''}<button class="link ex-how" data-act="info">как делать</button></p>
      ${note ? `<p class="ex-note">${ic('note')} ${esc(note)}</p>` : ''}
      <div class="rx"><div class="rx-s"><b>${rx.scheme === 'drop' ? rx.sets + 2 : rx.sets}<i>×</i>${E.repsText(rx)}</b><small>${rx.time ? 'подходы × время' : 'подходы × повторы'}</small></div>${weightHtml}</div>
      ${schemeHtml}
      ${!r && (e.eq === 'bb' || E.isPlatform(e)) && rx.w > 10 ? `<button class="link plates-btn" data-act="plates">Какие блины?</button>` : ''}
      ${!r && rx.first && !bw ? `<div class="first-box"><p class="first">${rx.transfer ? 'Вес посчитан по похожим упражнениям.' : 'Вес примерный.'} Уточни тестом или впиши свой.</p>
        <div class="first-tools"><button class="btn soft sm" data-act="test">${ic('ladder')} Тест</button><button class="btn ghost sm" data-act="known">Знаю свой вес</button></div></div>` : ''}
      ${!r && !bw && rx.fat < 1 ? `<p class="first fat">${ic('flame')} ${rx.ctx.fatBefore ? `${E.GROUP_SHORT[e.g]} уже работала` : `${E.GROUP_SHORT[e.g]} вчера`}: вес −${Math.round((1 - rx.fat) * 100)}%, учтено.</p>` : ''}
      ${!r && !rx.first && !bw && rx.brk < 1 ? `<p class="first">После перерыва вес −10%.</p>` : ''}
      ${!r && !bw && rx.ctx.heal < 1 ? `<p class="first">После травмы вес −15%.</p>` : ''}
      ${status}
      ${r ? `<div class="ex-actions"><button class="btn ghost sm" data-act="edit">Изменить</button><button class="btn ghost sm" data-act="undo">${ic('undo')} Сбросить</button>${U.logs.some(l => l.ex === id) ? `<button class="btn ghost sm" data-exhist="${esc(id)}">${ic('chart')} График</button>` : ''}</div>`
        : `<div class="ex-actions">
        <button class="btn primary sm" data-act="done">${ic('check')} Сделал</button>
        <button class="btn soft sm" data-act="part">${ic('half')} Не всё</button>
        <button class="icon-btn sm" data-act="skip" aria-label="Пропустить">${ic('x')}</button>
        <button class="icon-btn sm" data-act="busy" aria-label="Тренажёр занят">${ic('busy')}</button>
        <button class="icon-btn sm" data-act="swap" aria-label="Заменить упражнение">${ic('shuffle')}</button></div>`}
    </div></article>`;
}
function resultLine(e, r) {
  if (r.st === 'skip') return `<p class="res skip">Пропущено</p>`;
  const feel = r.rir != null ? `в запасе ${r.rir}` : ({ easy: 'легко', ok: 'нормально', hard: 'тяжело' }[r.f] || '');
  const sets = r.s.map(([w, n]) => w ? `${E.fmtW(w)}×${n}` : `${n}`).join(', ');
  return `<p class="res ${r.st}">${r.st === 'done' ? 'Сделал' : 'Сделал не всё'}: ${sets}${feel ? `, ${feel}` : ''}</p>${r.note ? `<p class="res-note">${ic('note')} ${esc(r.note)}</p>` : ''}`;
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

function openLog(slot, mode, opt = {}) {
  const w = ensureWeek(); const d = ui.day; const id = w.ex[d][slot]; const e = E.exById[id];
  const prev = w.res[d]?.[slot]; const rx = rxFor(id, slot);
  const bw = rx.bw || rx.time;
  const test = opt.test || prev?.test || null; // пробные подходы из теста — сохраняем вместе с рабочими
  // сразу после теста мышцы уже поработали — рабочие подходы на ~7% легче (это учтётся в расчётах),
  // а вес берём из результата теста, пока он не сохранён в состояние упражнения
  const tr = opt.test?.length ? E.testResult(U.profile, e, opt.test, rx, rx.fat) : null;
  const rows = prev?.s?.length ? prev.s : opt.sets ? Array.from({ length: opt.sets }, () => [tr ? tr.w : rx.w, rx.target]) : rx.plan;
  let feel = prev?.f || 'ok'; let rir = prev?.rir ?? 2; const expert = !!U.profile.rir; let st = mode === 'edit' ? (prev?.st === 'part' ? 'part' : 'done') : mode;
  const rowHtml = (s, k) => `<div class="set" data-k="${k}"><span class="set-n">${k + 1}</span>
      ${bw && !s[0] ? `<span class="set-bw">${rx.time ? '' : 'свой вес'}</span>` : `<div class="step" data-f="w"><button type="button" data-d="-1">${ic('minus')}</button><input inputmode="decimal" value="${E.fmtW(s[0])}"><button type="button" data-d="1">${ic('plus')}</button><small>кг</small></div>`}
      <div class="step" data-f="r"><button type="button" data-d="-1">${ic('minus')}</button><input inputmode="numeric" value="${s[1]}"><button type="button" data-d="1">${ic('plus')}</button><small>${rx.time ? 'сек' : 'повт'}</small></div></div>`;
  const el = openSheet(`
    <h2 class="sheet-title">${esc(e.name)}</h2>
    ${test ? `<p class="hint">Тест засчитан: ${test.map(x => `${E.fmtW(x.w)}×${x.r}`).join(' → ')}. Теперь рабочие подходы — после теста вес чуть меньше, мышцы уже поработали.</p>` : ''}
    <div class="seg two" id="stSeg"><button data-st="done" class="${st === 'done' ? 'on' : ''}">Сделал всё</button><button data-st="part" class="${st === 'part' ? 'on' : ''}">Сделал не всё</button></div>
    <p class="muted small" id="stHint"></p>
    <div class="sets">${rows.map(rowHtml).join('')}</div>
    <div class="set-tools"><button class="chip-btn" data-add>${ic('plus')} Подход</button><button class="chip-btn" data-rm>${ic('minus')} Подход</button></div>
    ${expert ? `<p class="sub">Сколько повторов осталось в запасе в последнем подходе?</p>
    <div class="seg five" id="rirSeg">${[0, 1, 2, 3, 4].map(v => `<button data-r="${v}" class="${rir === v ? 'on' : ''}">${v === 4 ? '4+' : v}</button>`).join('')}</div>`
    : `<p class="sub">Как было?</p>
    <div class="seg three" id="feelSeg">${[['easy', 'Легко'], ['ok', 'Нормально'], ['hard', 'Тяжело']].map(([v, t]) => `<button data-f="${v}" class="${feel === v ? 'on' : ''}">${t}</button>`).join('')}</div>
    ${bw ? '' : `<p class="muted small feel-hint">Легко — в следующий раз прибавлю вес. Нормально — добавлю повторы, а у верха диапазона — вес. Тяжело — повторим то же самое.</p>`}`}
    <label class="field"><span>Заметка (необязательно)</span><input id="logNote" maxlength="90" placeholder="например: болело плечо" value="${esc(prev?.note || '')}"></label>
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
  if (rx.scheme === 'drop') $('#stHint', el).insertAdjacentHTML('afterend', '<p class="hint">Последние три строки — дроп-сет: снимаешь вес и продолжаешь без отдыха.</p>');
  $('[data-rm]', el).addEventListener('click', () => { if (sets.children.length > 1) sets.lastElementChild.remove(); });
  $('#stSeg', el).addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; st = b.dataset.st; $('#stSeg').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); hint(); });
  $('#feelSeg', el)?.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; feel = b.dataset.f; $('#feelSeg').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
  $('#rirSeg', el)?.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; rir = +b.dataset.r; feel = rir <= 0 ? 'hard' : rir <= 2 ? 'ok' : 'easy'; $('#rirSeg').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
  let sure = false;
  $('#saveLog', el).addEventListener('click', () => {
    const s = [...sets.children].map(readRow).filter(Boolean);
    const sus = !sure && st !== 'skip' && suspicious(e, rx, s);
    if (sus) {
      $('#susBox', el)?.remove();
      $('#saveLog', el).insertAdjacentHTML('beforebegin', `<div class="banner warn" id="susBox">${ic('note')}<span><b>Точно ${esc(sus)}?</b>Это намного больше, чем ты делал раньше. Одна опечатка испортит и рейтинг, и вес на следующий раз.<span class="banner-a"><button class="btn primary sm" data-sure>Да, всё верно</button><button class="btn ghost sm" data-fix>Исправить</button></span></span></div>`);
      $('[data-sure]', el).addEventListener('click', () => { sure = true; $('#saveLog', el).click(); });
      $('[data-fix]', el).addEventListener('click', () => $('#susBox', el).remove());
      return;
    }
    const before = { ...(U.exs[id] || {}) };
    if (expert) feel = rir <= 0 ? 'hard' : rir <= 2 ? 'ok' : 'easy';
    const noteTxt = ($('#logNote', el)?.value || '').trim();
    commitResult(slot, { st, s, f: feel, ...(expert ? { rir } : {}), ...(test ? { test } : {}), ...(noteTxt ? { note: noteTxt } : {}) });
    closeSheet(); renderMain();
    if (ssRole(w, d, slot) === 'top' && st !== 'skip') { toast('Суперсет: сразу следующее упражнение, без отдыха'); return; }
    const nx = U.exs[id] || {}; const nrx = rxFor(id, slot);
    if (bw) toast(st === 'done' ? (nrx.target > rx.target ? `Записал. В следующий раз ${nrx.target} ${rx.time ? 'сек' : 'повторов'}.` : 'Записал.') : 'Записал. Чуть снизим планку.');
    else if (nx.note === 'up') toast(`Отлично! В следующий раз ${E.fmtW(nrx.w)} кг × ${nrx.target}.`);
    else if (nx.note === 'deload') toast('Три раза подряд не пошло — снизим вес на 10% и наберём заново. Это нормально.', 4200);
    else if (nx.note === 'down') toast(`Подобрал вес под твою силу: ${E.fmtW(nrx.w)} кг.`);
    else if (nx.note === 'ceil') toast('Ты перерос(ла) это упражнение: повторы на максимуме, а следующий вес — слишком большой шаг. Пока уберу его из подбора на 2 месяца, дам что-то потяжелее.', 5200);
    else if (nx.note === 'floor') toast('Даже самый лёгкий вес тут пока тяжеловат — это нормально. Нажми ⇄ и возьми другое упражнение. В подбор оно вернётся через 2 месяца.', 5200);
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
  const rxNow = rxFor(id, slot); if (r.test) rxNow.fat = (rxNow.fat || 1) * 0.93;
  // тест применяем только сейчас, при сохранении: прерванный тест не переписывает веса
  if (r.test?.length) { const tr = E.testResult(U.profile, e, r.test, rxNow, rxNow.fat); if (tr) U.exs[id] = E.seedState(U.exs[id], e, tr.e1rm, rxNow); }
  U.exs[id] = E.applyResult(U.exs[id], e, r.s.map(([w, n]) => ({ w, r: n })), r.st, r.f, rxNow, r.rir);
  if (U.testDraft) delete U.testDraft[id];
  if (U.exs[id].note === 'floor') { U.profile.tooHeavy = { ...(U.profile.tooHeavy || {}), [id]: E.today() }; } // 8 недель не подбираем
  if (U.exs[id].note === 'ceil') { U.profile.outgrown = { ...(U.profile.outgrown || {}), [id]: E.today() }; }
  if (w.deload && before) { const k = U.exs[id]; Object.assign(k, { w: before.w, reps: before.reps, fails: before.fails, bonus: before.bonus }); delete k.note; } // в разгрузку не прогрессируем
  w.res[d][slot] = { ...r, prev: before };
  U.logs = U.logs.filter(l => !(l.wk === w.key && l.day === d && l.slot === slot));
  // дата — того дня недели, который отмечаешь (если он уже прошёл), иначе сегодня
  // дата — того дня, который отмечаешь (даже если он ещё впереди): иначе пятничная запись падала на сегодня
  const dd = E.ymd(E.dateOfDay(w.key, d)); const ld = dd;
  U.logs.push({ d: ld, wk: w.key, day: d, slot, ex: id, s: [...(r.test || []).map(x => [x.w, x.r]), ...r.s], st: r.st, ...(r.test ? { nt: r.test.length } : {}), f: r.f || null, t: Date.now(), ...(r.rir != null ? { rir: r.rir } : {}), ...(r.note ? { note: r.note } : {}) });
  U.logs.sort((a, b) => a.d.localeCompare(b.d) || (a.t || 0) - (b.t || 0));
  if (ld === E.today() && r.st !== 'skip') U.liveAt = Date.now();
  // всё, что случилось из-за этой отметки (ачивки, цели, посты), запоминаем — чтобы «Сбросить» вернул как было
  const fx = { ach: [...(old?.fx?.ach || [])], posts: [...(old?.fx?.posts || [])], goals: [...(old?.fx?.goals || [])], t: old?.fx?.t || Date.now() };
  w.res[d][slot].fx = fx; ui.fx = fx;
  try { checkGoals(); updChalVals(); onEvent('result', { ex: id, r, day: d }); } finally { ui.fx = null; }
  // первое отмеченное упражнение = «пришёл в зал»
  if (r.st !== 'skip') { U.sessions = U.sessions || {}; const dk = dayDate(w, d); if (!U.sessions[dk]?.start) U.sessions[dk] = { start: Date.now() }; }
  save();
  // сразу запускаем отдых: по типу упражнения + поправка на то, как прошло
  if (ld === E.today() && r.st !== 'skip') startTimer(restSeconds(rxNow, r.f, r.st));
}
/* отдых: база из плана + поправки по факту */
function restSeconds(rx, feel, status) {
  let s = rx?.rest || 90;
  if (status === 'part') s += 30;
  if (feel === 'hard') s += 15;
  if (feel === 'easy') s -= 15;
  return Math.max(30, Math.min(300, Math.round(s)));
}
function undoResult(slot) {
  const w = ensureWeek(); const d = ui.day; const id = w.ex[d][slot]; const old = w.res[d]?.[slot]; if (!old) return;
  const lvBefore = levelOf().n;
  if (old.prev) U.exs[id] = old.prev; else delete U.exs[id];
  delete w.res[d][slot];
  U.logs = U.logs.filter(l => !(l.wk === w.key && l.day === d && l.slot === slot));
  const fx = old.fx || {}; const gone = [];
  for (const a of fx.ach || []) if (U.ach?.[a]) { delete U.ach[a]; gone.push(a); }
  for (const g of U.goals || []) if (g.doneAt && g.doneT && g.doneT === fx.t) { delete g.doneAt; delete g.doneT; }
  fx.reverted = true; for (const pid of fx.posts || []) delPost(pid);
  if (w.posted?.[d] && !dayDone(w, d)) delete w.posted[d];
  updChalVals();
  // если ачивка всё ещё заслужена другими тренировками — вернётся сама, но тихо
  window.__silent = true; toastMute = true; try { checkAch(); } finally { window.__silent = false; toastMute = false; }
  const back = gone.filter(a => U.ach?.[a]); const lost = gone.filter(a => !U.ach?.[a]);
  const L = levelOf(); if (U.lvl > L.n) U.lvl = L.n;
  save(); renderMain();
  const parts = ['результат и вес на следующий раз'];
  if (lost.length) parts.push(lost.length === 1 ? `ачивка «${ACH.find(a => a[0] === lost[0])?.[2]}»` : `${lost.length} ачивки`);
  if ((fx.posts || []).length) parts.push(fx.posts.length > 1 ? 'посты в ленте' : 'пост в ленте');
  if (L.n < lvBefore) parts.push(`уровень ${L.n}`);
  toast(`Отменил: ${parts.join(', ')}.`, 3400);
}
function delPost(id) { if (!store.remote?.del) return; store.remote.del('feed', id).catch(e => console.warn('del', e)); if (ui.feed) { ui.feed = ui.feed.filter(x => x.id !== id); } }

/* ---------- «Уходишь из зала?» ----------
   Когда все упражнения дня отмечены, один раз спрашиваем, закончил ли человек.
   «Ещё нет» — напомним через 10 минут (при следующем заходе или возврате в приложение). */
const LEAVE_RETRY = 10 * 60e3;
function leaveKey() { const w = ensureWeek(); return w.key + '|' + ui.day; }
function maybeAskLeave() {
  if (!U?.profile || ui.tab !== 'week') return;
  const w = ensureWeek(); const d = ui.day;
  if (d !== E.dayIdx()) return; // спрашиваем только про сегодняшний день, а не про отмеченный заранее
  if (!dayDone(w, d)) return;
  const key = leaveKey(); U.gym = U.gym || {}; const st = U.gym[key] || {};
  if (st.left) return;
  if (st.at && Date.now() - st.at < LEAVE_RETRY) return;
  if ($('.leave-ask')) return;
  setTimeout(() => openLeaveAsk(), 700);
}
function openLeaveAsk() {
  if ($('.leave-ask') || !U?.profile) return;
  const w = ensureWeek(); const d = ui.day;
  if (d !== E.dayIdx()) return;
  if (!dayDone(w, d)) return;
  const key = leaveKey(); if (U.gym?.[key]?.left) return;
  // отметили «спросили» сразу: если закроют крестиком, вернёмся к вопросу через 10 минут
  U.gym = U.gym || {}; U.gym[key] = { ...(U.gym[key] || {}), at: Date.now() }; save();
  const n = (w.ex[d] || []).length;
  const el = openSheet(`<h2 class="sheet-title">Тренировка закрыта</h2>
    <p class="muted">Все ${n} ${plural(n, 'упражнение', 'упражнения', 'упражнений')} отмечены. Уходишь из зала?</p>
    <button class="btn primary big" data-leftgym>Да, ухожу</button>
    <button class="btn ghost" data-staygym>Ещё нет</button>
    <p class="hint">Если останешься — напомню через 10 минут.</p>`, 'tall');
  el.classList.add('leave-ask');
  el.addEventListener('click', ev => {
    const b = ev.target.closest('[data-leftgym],[data-staygym]'); if (!b) return;
    U.gym = U.gym || {};
    if (b.dataset.leftgym !== undefined) {
      U.gym[key] = { ...(U.gym[key] || {}), left: Date.now() };
      closeSession(ui.day);
      save(); closeSheet(); toast('Хорошей дороги 💪');
    } else {
      U.gym[key] = { ...(U.gym[key] || {}), at: Date.now() };
      save(); closeSheet(); toast('Ок, напомню через 10 минут.');
    }
  });
}

function openWeightSheet() {
  const el = openSheet(`<h2 class="sheet-title">Вес тела</h2><p class="muted small">Последний раз: ${E.fmtW(U.profile.weight || 0)} кг${U.body?.length ? ', ' + fmtDate(U.body[U.body.length - 1].d) : ''}.</p>
    <label class="field"><span>Сегодня, кг</span><input id="wIn" inputmode="decimal" value="${E.fmtW(U.profile.weight || '')}"></label>
    <button class="btn primary big" id="wSave">Сохранить</button>`);
  $('#wSave', el).addEventListener('click', () => {
    const v = parseFloat($('#wIn', el).value.replace(',', '.')); if (!(v > 25 && v < 300)) return toast('Впиши вес в килограммах');
    const t = E.today(); U.body = (U.body || []).filter(b => b.d !== t); U.body.push({ d: t, w: v }); U.body.sort((a, b) => a.d.localeCompare(b.d));
    U.profile.weight = v; U.wAsk = t.slice(0, 7); checkGoals(); save(); closeSheet(); renderMain(); toast('Вес записан');
  });
}
/* ---------- тест упражнения: лесенка пробных подходов ---------- */
const FEEL_T = { easy: 'легко', ok: 'нормально', hard: 'тяжело' };
function openTest(slot) {
  const w = ensureWeek(); const d = ui.day; const id = w.ex[d][slot]; const e = E.exById[id]; if (!e) return;
  const rx = rxFor(id, slot);
  // черновик теста: закрыл экран на середине — при возврате продолжим с того же места
  const draft = U.testDraft?.[id] && Date.now() - (U.testDraft[id].at || 0) < 12 * 3600e3 ? U.testDraft[id] : null;
  const steps = draft?.steps ? draft.steps.map(x => ({ ...x })) : [];
  let cur = draft?.cur ? { ...draft.cur } : { w: E.testStart(U.profile, e, U.exs[id], { exs: U.exs, fat: rx.fat }), r: E.TEST_REPS };
  let res = draft?.res || null;
  const keep = () => { U.testDraft = U.testDraft || {}; U.testDraft[id] = { steps: steps.map(x => ({ ...x })), cur: { ...cur }, res: res ? { ...res } : null, at: Date.now() }; save(); };
  const step = v => e.eq === 'db' ? (v < 10 ? 1 : 2) : e.eq === 'kb' ? 4 : 2.5;
  const el = openSheet('<div id="testBox"></div>', 'tall');
  const box = $('#testBox', el);
  const draw = () => {
    const all = [...steps, ...(res ? [] : [cur])]; const top = Math.max(...all.map(x => x.w), 1);
    const rung = (x, i, now) => `<li class="rung ${now ? 'now' : 'f-' + x.f}" style="--k:${Math.max(0.34, x.w / top).toFixed(3)}">
        <span class="rn">${i + 1}</span>
        <span class="rbar"><span class="rfill"></span><b>${E.fmtW(x.w)}<em>кг</em> × ${x.r}</b>${now ? '' : `<i>${FEEL_T[x.f]}</i>`}</span></li>`;
    box.innerHTML = `<h2 class="sheet-title">Тест: ${esc(e.name)}</h2>
      ${res ? '' : `<div class="test-note"><b>Ищем твой рабочий вес.</b> Делай подход по ${E.TEST_REPS} раз и честно отмечай, как было. «Тяжело» — это когда мог бы ещё 1–2 раза, не до отказа: на нём остановимся. Отдыхай между подходами 1,5–2 минуты.${rx.fat < 1 ? ' Мышцы уже уставшие — это учтём.' : ''}</div>`}
      <ol class="ladder">${steps.map((x, i) => rung(x, i)).join('')}${res ? '' : rung(cur, steps.length, true)}</ol>
      ${res ? `<div class="test-res">
          <small>Твой рабочий вес</small>
          <b>${E.fmtW(res.w)}<em>кг</em> × ${rx.target}</b>
          <p>${weightLabel(e)[0].toUpperCase() + weightLabel(e).slice(1)}. Максимум на 1 раз ≈ ${E.fmtW(Math.round(res.e1rm))} кг. Дальше вес будет подстраиваться по твоим тренировкам.</p>
        </div>
        <button class="btn primary big" data-work>Сделать рабочие подходы</button>
        <button class="btn ghost big" data-only>Хватит, засчитать тест как упражнение</button>
        <button class="link test-back" data-back1>Вернуться к тесту</button>`
      : `<div class="test-in">
          <div class="step" data-f="w"><button type="button" data-d="-1">${ic('minus')}</button><input inputmode="decimal" value="${E.fmtW(cur.w)}"><button type="button" data-d="1">${ic('plus')}</button><small>кг</small></div>
          <div class="step" data-f="r"><button type="button" data-d="-1">${ic('minus')}</button><input inputmode="numeric" value="${cur.r}"><button type="button" data-d="1">${ic('plus')}</button><small>раз</small></div>
        </div>
        <p class="sub">Подход ${steps.length + 1} из ${E.TEST_MAX} максимум. Как было?</p>
        <div class="feel3">${['easy', 'ok', 'hard'].map(f => `<button data-tf="${f}" class="tf-${f}"><b>${{ easy: 'Легко', ok: 'Нормально', hard: 'Тяжело' }[f]}</b><small>${{ easy: 'мог бы ещё 4+', ok: 'ещё 2–3', hard: 'ещё 1–2, стоп' }[f]}</small></button>`).join('')}</div>
        ${steps.length ? '<button class="link test-back" data-undo1>Отменить последний подход</button>' : ''}`}`;
  };
  const read = () => { const v = $('[data-f="w"] input', box), r = $('[data-f="r"] input', box); cur = { w: parseFloat(v.value.replace(',', '.')) || 0, r: parseInt(r.value) || 0 }; };
  const finish = () => { res = E.testResult(U.profile, e, steps, rx, rx.fat); keep(); draw(); };
  box.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.d) { const f = b.parentElement.dataset.f; read(); if (f === 'w') cur.w = Math.max(0, Math.round((cur.w + +b.dataset.d * step(cur.w)) * 10) / 10); else cur.r = Math.max(1, cur.r + +b.dataset.d); keep(); draw(); return; }
    if (b.dataset.tf) {
      read(); if (!(cur.r > 0)) return toast('Впиши, сколько раз получилось');
      const f = cur.r < E.TEST_REPS - 1 ? 'hard' : b.dataset.tf; // не дотянул до 7 — это уже «тяжело»
      steps.push({ w: cur.w, r: cur.r, f });
      const next = E.testNext(U.profile, e, steps);
      if (next == null) finish(); else { cur = { w: next, r: E.TEST_REPS }; keep(); draw(); }
      return;
    }
    if (b.dataset.undo1 !== undefined) { cur = steps.pop(); delete cur.f; keep(); draw(); return; }
    if (b.dataset.back1 !== undefined) { cur = steps.pop(); delete cur.f; res = null; keep(); draw(); return; }
    if (b.dataset.work !== undefined) { keep(); closeSheet(); setTimeout(() => openLog(slot, 'done', { test: steps, sets: 2 }), 260); return; }
    if (b.dataset.only !== undefined) { closeSheet(); commitResult(slot, { st: 'done', s: [], f: 'hard', test: steps }); renderMain(); toast(`Записал тест. В следующий раз ${E.fmtW(rxFor(id, slot).w)} кг × ${rx.target}.`); }
  });
  keep();
  draw();
}
/* «Знаю свой вес» — сразу настраиваем упражнение под человека */
function openKnown(slot) {
  const w = ensureWeek(); const d = ui.day; const id = w.ex[d][slot]; const e = E.exById[id]; if (!e) return;
  const rx = rxFor(id, slot); const st = U.exs[id];
  const el = openSheet(`<h2 class="sheet-title">${esc(e.name)}</h2>
    <p class="muted small">Вес, с которым ты обычно делаешь рабочие подходы, и сколько раз получается. ${esc(weightLabel(e))[0].toUpperCase() + esc(weightLabel(e)).slice(1)}.</p>
    <div class="test-in">
      <div class="step" data-f="w"><button type="button" data-d="-1">${ic('minus')}</button><input inputmode="decimal" value="${E.fmtW(st?.okW || st?.w || rx.w || 0)}"><button type="button" data-d="1">${ic('plus')}</button><small>кг</small></div>
      <div class="step" data-f="r"><button type="button" data-d="-1">${ic('minus')}</button><input inputmode="numeric" value="${rx.target || 10}"><button type="button" data-d="1">${ic('plus')}</button><small>раз</small></div>
    </div>
    <button class="btn primary big" id="kSave">Сохранить</button>`);
  const step = v => e.eq === 'db' ? (v < 10 ? 1 : 2) : e.eq === 'kb' ? 4 : 2.5;
  el.addEventListener('click', ev => { const b = ev.target.closest('button[data-d]'); if (!b) return; const inp = $('input', b.parentElement); const v = parseFloat(inp.value.replace(',', '.')) || 0;
    inp.value = b.parentElement.dataset.f === 'w' ? E.fmtW(Math.max(0, Math.round((v + +b.dataset.d * step(v)) * 10) / 10)) : Math.max(1, v + +b.dataset.d); });
  $('#kSave', el).addEventListener('click', () => {
    const kw = parseFloat($('[data-f="w"] input', el).value.replace(',', '.')) || 0, kr = parseInt($('[data-f="r"] input', el).value) || 0;
    if (!(kw > 0 && kr > 0)) return toast('Впиши вес и повторы');
    U.exs[id] = E.knownState(st, e, kw, kr, rx); save(); closeSheet(); renderMain();
    toast(`Готово: ${E.fmtW(rxFor(id, slot).w)} кг × ${rx.target}. Дальше подстроюсь по тренировкам.`, 3600);
  });
}
/* ✕ на карточке: убрать совсем, пропустить или заменить */
function openSkip(slot) {
  const w = ensureWeek(); const d = ui.day; const e = E.exById[w.ex[d][slot]]; if (!e) return;
  const el = openSheet(`<h2 class="sheet-title">${esc(e.name)}</h2><p class="muted small">Что сделать с упражнением сегодня?</p>
    <div class="choice">
      <button class="btn soft" data-c="rm">${ic('x')}<span>Убрать из тренировки<small>Исчезнет из плана на сегодня. Можно добавить своё вместо него.</small></span></button>
      <button class="btn ghost" data-c="skip">${ic('skipf')}<span>Пропустить<small>Останется в плане с пометкой «пропущено».</small></span></button>
      <button class="btn ghost" data-c="swap">${ic('shuffle')}<span>Заменить<small>Другое упражнение на ту же мышцу.</small></span></button>
    </div>`);
  el.addEventListener('click', ev => {
    const b = ev.target.closest('[data-c]'); if (!b) return; const c = b.dataset.c; closeSheet();
    if (c === 'rm') { removeSlot(ensureWeek(), d, slot); save(); renderMain(); toast('Убрал из тренировки'); }
    else if (c === 'skip') { commitResult(slot, { st: 'skip', s: [], f: null }); renderMain(); }
    else setTimeout(() => $(`.ex[data-slot="${slot}"] [data-act="swap"]`)?.click(), 260);
  });
}
/* проверка на опечатку: подозрительно большой вес или повторы */
function suspicious(e, rx, sets) {
  const ws = sets.filter(x => x[1] > 0); if (!ws.length) return null;
  const maxR = Math.max(...ws.map(x => x[1]));
  if (rx.time) return maxR > 600 ? `${maxR} секунд` : null;
  if (maxR > (rx.bw ? 100 : 50)) return `${maxR} повторов в подходе`;
  if (rx.bw) { const mw = Math.max(0, ...ws.map(x => x[0])); return mw > Math.max(60, (+U.profile.weight || 80)) ? `+${E.fmtW(mw)} кг` : null; }
  const wsW = ws.filter(x => x[0] > 0); if (!wsW.length) return null;
  const maxW = Math.max(...wsW.map(x => x[0])); const cur = Math.max(...wsW.map(([w, r]) => S.e1rm(w, Math.min(r, S.MAX_REPS))));
  const st = U.exs[e.id]; const ref = st?.best || st?.e1rm || (rx.w ? S.e1rm(rx.w, Math.min(rx.target || 8, S.MAX_REPS)) : 0);
  if (ref > 0 && cur > ref * 1.6 && cur - ref >= 15) return `${E.fmtW(maxW)} кг`;
  if (maxW > 350) return `${E.fmtW(maxW)} кг`;
  return null;
}

/* ---------- инфо об упражнении ---------- */
function openInfo(id, slot = null) {
  const e = E.exById[id] || homeEx(id); if (!e) return;
  const st = U.exs[id]; const logs = U.logs.filter(l => l.ex === id && l.st !== 'skip');
  openSheet(`<h2 class="sheet-title">${esc(e.name)}</h2>
    <div class="info-frames ${e.custom && (e.photos || []).length < 2 ? 'one' : ''}">${img(id, 0)}${img(id, 1)}${e.custom ? img(id, 2) : ''}</div>
    ${e.custom ? `<p class="muted small">Своё упражнение${e.by && e.by !== store.me ? ' друга' : ''}.</p>` : '<p class="muted small">Слева — старт, справа — конечная точка движения.</p>'}
    ${e.g ? `<div class="kv"><span>Мышцы</span><b>${esc([E.GROUPS[e.g] + (E.zoneOf(e) ? ` (${E.zoneOf(e).t})` : ''), ...e.sec.map(g => E.GROUPS[g]).filter(g => g && g !== E.GROUPS[e.g])].filter(Boolean).join(', '))}</b></div>
    <div class="kv"><span>Инвентарь</span><b>${E.EQUIP[e.eq]}</b></div>` : ''}
    ${st?.e1rm ? `<div class="kv"><span>Твой расчётный максимум</span><b>${E.fmtW(st.e1rm)} кг на 1 раз</b></div>` : ''}
    ${e.g ? techHtml(e) : ''}
    ${e.g ? infoTools(e, slot) : ''}
    ${logs.length ? `<button class="btn ghost" data-hist="${id}">${ic('chart')} График и история: ${logs.length} ${plural(logs.length, 'запись', 'записи', 'записей')}</button>` : ''}
    ${e.custom && U.custom?.[id] ? `<button class="btn ghost" data-editc="${id}">Изменить упражнение</button>` : ''}
    ${slot != null ? `<button class="btn ghost danger" data-rmslot="${slot}">Убрать из этой тренировки</button>` : ''}`);
  $('#sheet [data-hist]')?.addEventListener('click', () => { closeSheet(); ui.tab = 'progress'; ui.sub = { ex: id }; renderMain(); });
  $('#sheet [data-editc]')?.addEventListener('click', () => openCustomForm(id));
  $('#sheet [data-rmslot]')?.addEventListener('click', () => { removeSlot(ensureWeek(), ui.day, slot); save(); closeSheet(); renderMain(); toast('Убрал из тренировки'); });
  bindInfoTools(e, slot);
}
function techHtml(e) {
  const t = TIPS[e.id] || GROUP_TIPS[e.g]; if (!t) return '';
  return `<div class="tech"><p><b>Как делать.</b> ${t[0]}</p><p><b>Частые ошибки.</b> ${t[1]}</p>${TIPS[e.id] ? '' : '<p class="muted small">Общий совет для этой группы мышц.</p>'}</div>`;
}
function infoTools(e, slot) {
  const n = U.notes?.[e.id] || {}; const fav = (U.profile.fav || []).includes(e.id); const ban = (U.profile.ban || []).includes(e.id);
  const w = U.weeks[E.weekKey()]; const d = ui.day; const canSS = slot != null && slot < (w?.ex[d]?.length || 0) - 1; const isSS = (w?.ss?.[d] || []).includes(slot);
  const weighted = !E.isBodyweight(e) && !E.isTimed(e);
  return `<div class="itools">
    <div class="seg two"><button data-pref="fav" class="${fav ? 'on' : ''}">⭐ Любимое</button><button data-pref="ban" class="${ban ? 'on' : ''}">🚫 Не предлагать</button></div>
    ${weighted ? `<p class="sub">Схема подходов</p><div class="seg three" id="schemeSeg">${[['', 'Обычные'], ['drop', 'Дроп-сет'], ['pyr', 'Пирамида']].map(([v, t]) => `<button data-sc="${v}" class="${(U.scheme?.[e.id] || '') === v ? 'on' : ''}">${t}</button>`).join('')}</div>` : ''}
    ${canSS ? `<button class="btn ${isSS ? 'soft' : 'ghost'}" data-ss="${slot}">${ic('link')} ${isSS ? 'Убрать суперсет' : 'Суперсет со следующим упражнением'}</button>` : ''}
    <label class="field"><span>Заметка (видно на карточке)</span><textarea id="noteTxt" rows="2" maxlength="140" placeholder="Например: сиденье на 4-ю дырку">${esc(n.text || '')}</textarea></label>
    ${E.isPlatform(e) ? `<label class="field"><span>Собственный вес тренажёра (платформа, каретка), кг — если знаешь</span><input id="platW" inputmode="decimal" value="${n.plat || ''}" placeholder="например 50"></label><p class="hint">Вписывай в подходы только блины. Платформа учтётся в тоннаже и итогах.</p>` : ''}
    <button class="btn soft" id="noteSave">Сохранить заметку</button>
    ${weighted && slot != null ? `<div class="itools-row"><button class="btn ghost" data-itest>${ic('ladder')} Пройти тест заново</button><button class="btn ghost" data-iknown>Мой рабочий вес</button></div>` : ''}
  </div>`;
}
function bindInfoTools(e, slot) {
  const el = $('#sheet'); if (!el) return;
  $('[data-itest]', el)?.addEventListener('click', () => openTest(slot));
  $('[data-iknown]', el)?.addEventListener('click', () => openKnown(slot));
  el.querySelectorAll('[data-pref]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.pref, other = k === 'fav' ? 'ban' : 'fav'; const p = U.profile;
    p[k] = p[k] || []; p[other] = (p[other] || []).filter(x => x !== e.id);
    const on = p[k].includes(e.id); if (on) p[k] = p[k].filter(x => x !== e.id); else p[k].push(e.id);
    save(); el.querySelectorAll('[data-pref]').forEach(x => x.classList.toggle('on', (p[x.dataset.pref] || []).includes(e.id)));
    if (k === 'ban' && !on) { toast('Больше не буду предлагать'); if (slot != null) { const w = ensureWeek(); E.replaceExercise(p, w, ui.day, slot); save(); closeSheet(); renderMain(); } }
    else if (k === 'fav' && !on) toast('Добавил в любимые — буду ставить чаще');
  }));
  $('#schemeSeg', el)?.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; U.scheme = U.scheme || {}; if (b.dataset.sc) U.scheme[e.id] = b.dataset.sc; else delete U.scheme[e.id]; save(); el.querySelectorAll('#schemeSeg button').forEach(x => x.classList.toggle('on', x === b)); renderMain(); });
  $('[data-ss]', el)?.addEventListener('click', () => { const w = ensureWeek(); const d = ui.day; w.ss = w.ss || {}; const a = w.ss[d] = (w.ss[d] || []).filter(i => i !== slot - 1 && i !== slot + 1);
    const k = a.indexOf(slot); if (k >= 0) a.splice(k, 1); else a.push(slot); save(); closeSheet(); renderMain(); toast(k >= 0 ? 'Суперсет убран' : 'Суперсет: делай их подряд, отдых после второго'); });
  $('#noteSave', el)?.addEventListener('click', () => { U.notes = U.notes || {}; const t = $('#noteTxt', el).value.trim(); const pl = parseFloat(($('#platW', el)?.value || '').replace(',', '.'));
    U.notes[e.id] = { text: t, ...(pl > 0 ? { plat: pl } : {}) }; if (!t && !(pl > 0)) delete U.notes[e.id]; save(); closeSheet(); renderMain(); toast('Заметка сохранена'); });
}
function homeEx(id) { for (const h of HOME) for (const [i, n] of h.items) if (i === id) return { id, name: n }; return null; }
/* код компании: вручную, если не вошёл при регистрации или сменился */
function openTeam() {
  const el = openSheet(`<h2 class="sheet-title">Код компании</h2>
    <p class="muted small">Его даёт тот, кто позвал тебя в компанию. Без верного кода друзей не видно.</p>
    <label class="field"><span>Код</span><input id="teamIn" value="${esc(store.team || '')}" autocapitalize="off" autocorrect="off" placeholder="например dozhim2026"></label>
    <button class="btn primary big" id="teamSave">Сохранить</button>`);
  $('#teamSave', el).addEventListener('click', () => {
    const v = $('#teamIn', el).value.trim().replace(/\//g, '');
    if (!v) return toast('Впиши код');
    store.team = v; save(); closeSheet(); renderMain(); toast('Код сохранён');
  });
}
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
    for (const k of ['plan', 'ex', 'repl', 'res', 'titles', 'pins', 'warm', 'ss', 'posted']) { w[k] = w[k] || {}; const a = w[k][d], c = w[k][to]; if (c === undefined) delete w[k][d]; else w[k][d] = c; if (a === undefined) delete w[k][to]; else w[k][to] = a; }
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
  if (ui.sub?.diary) return renderDiary(ui.sub.diary);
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
    ${reviewPanel()}
    ${volumePanel()}
    ${levelPanel()}
    ${strengthPanel()}
    ${goalsPanel()}
    ${musclePanel()}
    ${recordsPanel()}
    ${monthAgoPanel()}
    ${diaryPanel()}
    ${monthPanel()}
    ${measPanel()}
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

/* --- разбор недели, объём, рекорды, дневник --- */
function reviewPanel() {
  const lines = E.weekReview(U.logs, E.weekKey(), U.profile);
  return `<section class="panel"><div class="panel-h"><h2 class="h2">Разбор недели</h2></div>
    ${lines.map(t => `<p class="rev">${esc(t)}</p>`).join('')}</section>`;
}
function volumePanel() {
  const vol = E.weekVolume(U.logs, E.weekKey());
  const rows = E.GROUP_ORDER.filter(g => E.VOLUME_NORMS[g]).map(g => {
    const n = vol[g] || 0; const [lo, hi] = E.VOLUME_NORMS[g]; const gr = E.volumeGrade(g, n);
    return `<div class="vrow"><span class="vn">${E.GROUP_SHORT[g]}</span>
      <span class="vbar"><i class="${gr}" style="width:${Math.min(100, Math.round(n / (hi * 1.15) * 100))}%"></i></span>
      <b class="vv">${n}<small>/${lo}–${hi}</small></b></div>`;
  }).join('');
  return `<section class="panel"><div class="panel-h"><h2 class="h2">Объём недели</h2><span class="muted small">подходов</span></div>
    <div class="vlist">${rows}</div>
    <p class="hint">Норма — рабочие подходы на группу за неделю. Меньше — добавь, больше — можно разгрузиться.</p></section>`;
}
function recordsPanel() {
  const pr = E.prHistory(U.logs);
  const list = Object.values(pr).sort((a, b) => b.v - a.v).slice(0, 8);
  if (!list.length) return `<section class="panel"><h2 class="h2">Рекорды</h2><p class="muted small">Отметь тренировку — тут появятся личные рекорды.</p></section>`;
  return `<section class="panel"><div class="panel-h"><h2 class="h2">Рекорды</h2></div>
    <div class="reclist">${list.map(x => { const e = E.exById[x.ex]; return `<div class="recrow"><span class="rn">${esc(e?.name || x.ex)}<small>${fmtDate(x.d)}</small></span>
      <b>${x.w ? `${E.fmtW(x.w)}×${x.r}` : `${x.r} повт`}</b>
      <i class="${x.gain > 0 ? 'up' : ''}">${x.w ? '≈' + Math.round(x.v) + ' кг' : ''}${x.gain > 0 ? ` +${E.fmtW(x.gain)}` : ''}</i></div>`; }).join('')}</div></section>`;
}
function diaryPanel() {
  const dates = [...new Set(U.logs.filter(l => l.st !== 'skip').map(l => l.d))].sort().reverse().slice(0, 4);
  if (!dates.length) return `<section class="panel"><h2 class="h2">Дневник зала</h2><p class="muted small">Появится, когда отметишь тренировку.</p></section>`;
  return `<section class="panel"><div class="panel-h"><h2 class="h2">Дневник зала</h2></div>
    ${dates.map(d => { const ls = E.diary(U.logs, d); const ton = ls.reduce((a, l) => a + (l.s || []).reduce((b, [w, r]) => b + (w || 0) * (r || 0), 0), 0);
      return `<button class="dayrow" data-diaryd="${d}"><b>${fmtDate(d)}</b><span>${ls.length} ${plural(ls.length, 'упражнение', 'упражнения', 'упражнений')}</span><i>${E.fmtW(Math.round(ton))} кг ›</i></button>`; }).join('')}</section>`;
}
function renderDiary(d) {
  const ls = E.diary(U.logs, d).sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0));
  const ton = ls.reduce((a, l) => a + (l.s || []).reduce((b, [w, r]) => b + (w || 0) * (r || 0), 0), 0);
  return `<header class="top"><button class="icon-btn" data-back>${ic('back')}</button><div class="grow"><h1 class="h-sub">${fmtDate(d)}</h1><p class="muted small">${ls.length} ${plural(ls.length, 'упражнение', 'упражнения', 'упражнений')} · ${E.fmtW(Math.round(ton))} кг</p></div></header>
    <section class="panel">${ls.length ? ls.map(l => { const e = E.exById[l.ex]; const sets = (l.s || []).map(([w, r]) => w ? `${E.fmtW(w)}×${r}` : `${r}`).join(', ');
      return `<div class="drow"><span class="dn">${esc(e?.name || l.ex)}</span><b>${sets}</b><small>${{ easy: 'легко', ok: 'норм', hard: 'тяжело' }[l.f] || ''}${l.note ? ' · ' + esc(l.note) : ''}</small></div>`; }).join('') : '<p class="muted">Ничего нет.</p>'}</section>`;
}
function relDay(d) {
  const n = Math.round((new Date(E.today()) - new Date(d)) / 86400000);
  if (n < 0) return `через ${-n} ${plural(-n, 'день', 'дня', 'дней')}`;
  return n <= 0 ? 'сегодня' : n === 1 ? 'вчера' : `${n} ${plural(n, 'день', 'дня', 'дней')} назад`;
}
function fmtDate(d) { const dt = new Date(d + 'T12:00'); return dt.toLocaleDateString('ru', { day: 'numeric', month: 'short' }).replace('.', ''); }
function renderExHistory(id) {
  const e = E.exById[id];
  const h = histState(id);
  const { start, end, label } = histRange(h.mode, h.off);
  const pts = histPoints(id, h.mode, start, end);
  const sel = h.sel != null ? pts[h.sel] : null;
  const logs = U.logs.filter(l => l.ex === id && l.d >= E.ymd(start) && l.d < E.ymd(end));
  const isW = U.logs.some(l => l.ex === id && l.st !== 'skip' && bestW(l) > 0);
  const seg = [['week', 'Неделя'], ['month', 'Месяц'], ['year', 'Год']].map(([k, t]) => `<button data-hm="${k}" class="${h.mode === k ? 'on' : ''}">${t}</button>`).join('');
  return `<header class="top"><button class="icon-btn" data-back>${ic('back')}</button><div class="grow"><h1 class="h-sub">${esc(e?.name || id)}</h1><p class="muted small">${E.GROUPS[e?.g] || ''}${E.zoneOf(e) ? ' · ' + esc(E.zoneOf(e).t) : ''}</p></div></header>
    <section class="panel">
      <div class="seg three hist-seg">${seg}</div>
      <div class="hist-nav"><button class="icon-btn" data-hp="-1" aria-label="Раньше">‹</button><b>${label}</b><button class="icon-btn" data-hp="1" aria-label="Позже">›</button></div>
      <div class="hist-chart">${pts.length ? histChart(pts, h.sel, isW) : '<p class="muted small">В этом периоде нет тренировок этого упражнения.</p>'}</div>
      ${pts.length ? '<p class="hint">Нажми на точку — покажу подходы. Свайп влево-вправо листает период.</p>' : ''}
      ${sel ? histDetail(sel, isW) : ''}
    </section>
    <section class="panel"><h2 class="h2">Записи</h2>
      ${logs.length ? `<table class="tbl"><thead><tr><th>Дата</th><th>Подходы</th><th>Объём</th><th>Как было</th></tr></thead><tbody>
        ${logs.slice().sort((a, b) => b.d.localeCompare(a.d)).map(l => `<tr class="${l.st}"><td>${fmtDate(l.d)}</td><td>${l.st === 'skip' ? 'пропуск' : l.s.map(([w, r]) => w ? `${E.fmtW(w)}×${r}` : r).join(', ')}</td><td>${l.st === 'skip' ? '—' : E.fmtW(Math.round(l.s.reduce((a, [w, r]) => a + setKg(l, w) * (r || 0), 0)))} кг</td><td>${{ easy: 'легко', ok: 'норм', hard: 'тяжело' }[l.f] || '—'}${l.st === 'part' ? ', не всё' : ''}</td></tr>`).join('')}
        </tbody></table>` : '<p class="muted small">Пока пусто.</p>'}
    </section>`;
}
/* --- история: состояние и периоды --- */
function histState(id) {
  ui.hist = ui.hist || {};
  if (!ui.hist[id]) ui.hist[id] = { mode: 'week', off: 0, sel: null };
  return ui.hist[id];
}
function histRange(mode, off) {
  const now = new Date(); now.setHours(12, 0, 0, 0);
  if (mode === 'week') {
    const s = E.mondayOf(now); s.setDate(s.getDate() + off * 7);
    const e = new Date(s); e.setDate(e.getDate() + 7);
    const last = new Date(e); last.setDate(last.getDate() - 1);
    return { start: s, end: e, label: `${fmtDate(E.ymd(s))} – ${fmtDate(E.ymd(last))}` };
  }
  if (mode === 'month') {
    const s = new Date(now.getFullYear(), now.getMonth() + off, 1);
    const e = new Date(now.getFullYear(), now.getMonth() + off + 1, 1);
    return { start: s, end: e, label: s.toLocaleDateString('ru', { month: 'long', year: 'numeric' }) };
  }
  const y = now.getFullYear() + off;
  return { start: new Date(y, 0, 1), end: new Date(y + 1, 0, 1), label: String(y) };
}
function histPoints(id, mode, start, end) {
  const a = E.ymd(start), b = E.ymd(end);
  const logs = U.logs.filter(l => l.ex === id && l.st !== 'skip' && l.d >= a && l.d < b);
  const by = {};
  for (const l of logs) {
    const k = mode === 'year' ? l.d.slice(0, 7) : l.d;
    const g = by[k] || (by[k] = { k, d: l.d, sets: [], vol: 0 });
    for (const [w, r] of l.s || []) { if (!(r > 0)) continue; g.sets.push({ d: l.d, w, r }); g.vol += setKg(l, w) * r; }
  }
  return Object.values(by).sort((x, y) => x.k.localeCompare(y.k)).map(g => {
    const best = g.sets.reduce((m, s) => (s.w > m.w || (s.w === m.w && s.r > m.r)) ? s : m, { w: 0, r: 0 });
    return { ...g, w: best.w, r: best.r, label: g.k.length === 7 ? g.k.slice(5, 7) + '.' + g.k.slice(0, 4) : fmtDate(g.d) };
  });
}
function histChart(pts, sel, isW) {
  const W = 340, H = 130, P = 14;
  const ys = pts.map(p => isW ? p.w : p.r); let lo = Math.min(...ys), hi = Math.max(...ys); if (hi === lo) { hi += 1; lo = Math.max(0, lo - 1); }
  const X = i => P + (pts.length === 1 ? (W - 2 * P) / 2 : i * (W - 2 * P) / (pts.length - 1));
  const Y = v => H - P - (v - lo) / (hi - lo) * (H - 2 * P);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(isW ? p.w : p.r).toFixed(1)}`).join('');
  return `<svg class="chart hist" viewBox="0 0 ${W} ${H + 20}" role="img" aria-label="График по периодам">
    <path d="${d}L${X(pts.length - 1)},${H}L${X(0)},${H}Z" class="ch-area"/><path d="${d}" class="ch-line"/>
    ${pts.map((p, i) => `<g data-hpt="${i}" class="ch-pt"><circle cx="${X(i)}" cy="${Y(isW ? p.w : p.r)}" r="11" class="ch-hit"/><circle cx="${X(i)}" cy="${Y(isW ? p.w : p.r)}" r="${i === sel ? 5.5 : 3}" class="${i === sel ? 'ch-last' : 'ch-dot'}"/></g>`).join('')}
    <text x="${P}" y="${H + 16}" class="ch-t">${pts[0].label}</text><text x="${W - P}" y="${H + 16}" text-anchor="end" class="ch-t">${pts[pts.length - 1].label}</text>
    <text x="${X(pts.length - 1)}" y="${Y(isW ? pts[pts.length - 1].w : pts[pts.length - 1].r) - 10}" text-anchor="end" class="ch-v">${isW ? E.fmtW(pts[pts.length - 1].w) + ' кг' : pts[pts.length - 1].r + ' повт'}</text></svg>`;
}
function histDetail(p, isW) {
  const byD = {};
  for (const s of p.sets) (byD[s.d] = byD[s.d] || []).push(s);
  return `<div class="hist-detail"><p class="hd-d">${fmtDate(p.d)}</p>
    ${Object.entries(byD).map(([d, ss]) => `<p class="hd-row"><span>${fmtDate(d)}</span><b>${ss.map(s => s.w ? `${E.fmtW(s.w)}×${s.r}` : `${s.r}`).join(', ')}</b></p>`).join('')}
    <p class="hd-sum">Объём: ${E.fmtW(Math.round(p.vol))} кг · подходов: ${p.sets.length}</p></div>`;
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
    box.innerHTML = `<section class="panel"><h2 class="h2">Нет связи с общей базой</h2>
      <p class="muted">Приложение работает и без неё — данные хранятся на телефоне. Чтобы видеть друзей, нужно подключиться к Firebase.</p>
      <button class="btn primary" data-act="connect">Подключить базу</button>
      <p class="hint">Если не помогает — проверь интернет (Firebase иногда не открывается без VPN) и попробуй ещё раз.</p></section>`;
    return;
  }
  if (store.remote?.needsTeam && !store.team) {
    box.innerHTML = `<section class="panel"><h2 class="h2">Нужен код компании</h2>
      <p class="muted">Ты ещё не ввёл код компании — без него не видно друзей.</p>
      <button class="btn primary" data-act="team">Ввести код компании</button></section>`;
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
  const gs = strengthOf(f);
  box.innerHTML = `${f.status || f.favEx ? `<section class="panel">${f.status ? `<p class="pstatus">«${esc(f.status)}»</p>` : ''}${f.favEx && E.exById[f.favEx] ? `<div class="kv"><span>Любимое упражнение</span><b>${esc(E.exById[f.favEx].name)}</b></div>` : ''}${f.level ? `<div class="kv"><span>Уровень</span><b>${f.level.n} · ${esc(f.level.name)}</b></div>` : ''}</section>` : ''}
    ${compareHtml(f)}
    ${ach.length ? `<section class="panel"><h2 class="h2">Ачивки · ${ach.length}</h2><div class="ach-row">${ach.map(a => `<span title="${esc(a[2])}">${a[1]}</span>`).join('')}</div></section>` : ''}
    <section class="panel"><div class="panel-h"><h2 class="h2">Сила${gs.all ? ': ' + tierTxt(gs.all.s) : ''}</h2><button class="link" data-act="idxHelp">Как считается?</button></div>${gs.noWeight ? '<p class="muted small">Не указан вес в анкете — уровень не посчитать.</p>' : strengthBars(gs)}</section>
    <section class="panel"><h2 class="h2">Рекорды</h2>${recs.length ? `<div class="recs">${recs.map(([id, r]) => `<div class="rec"><span>${esc(E.exById[id]?.name || id)}</span><b>${E.fmtW(r.w)}<em>кг</em> × ${r.r}</b></div>`).join('')}</div>` : '<p class="muted small">Пока без рекордов.</p>'}</section>
    <section class="panel"><h2 class="h2">Что делал в зале</h2>${dates.length ? dates.map(d => `<div class="fday"><p class="fday-d">${fmtDate(d)}</p>${byDate[d].map(l => `<p class="fday-l"><span>${esc(E.exById[l.ex]?.name || l.ex)}</span><b>${l.s.map(([w, r]) => w ? `${E.fmtW(w)}×${r}` : r).join(', ')}</b></p>`).join('')}</div>`).join('') : '<p class="muted small">Пока пусто.</p>'}</section>`;
}

/* ---------- профиль ---------- */
function renderProfile() {
  const p = U.profile;
  const rows = [
    ['Пол и возраст', `${p.sex === 'f' ? 'Женщина' : 'Мужчина'}, ${E.ageOf(p)}`], ['Рост и вес', `${p.height} см, ${E.fmtW(p.weight)} кг`],
    ['Опыт', E.LEVELS[p.level]], ['Цель', E.GOALS[p.goal]?.name], ['Дни', p.days.map(d => E.DAYS[d]).join(', ')],
    ['Время в зале', fmtDur(+p.duration || 60)], ['Формат', p.split === 'full' ? 'Всё тело' : 'По группам мышц'],
    ['Ограничения', (p.injuries || []).length ? p.injuries.map(x => ({ knees: 'колени', back: 'спина', shoulders: 'плечи', elbows: 'локти' }[x])).join(', ') : 'нет'],
    ['Дома', p.home ? 'да' + ((p.homeEq || []).length ? ', ' + p.homeEq.map(x => ({ db: 'гантели', bar: 'турник', bands: 'резинки', kb: 'гиря' }[x])).join(', ') : '') : 'нет'],
  ];
  return `<header class="top"><div class="prof-h"><button class="ava-btn" data-act="avatar" aria-label="Поменять аватарку">${avaHtml(U, 'big')}<i>${ic('camera')}</i></button><div><h1 class="h-sub">${esc(U.name)}</h1><p class="muted small">Уровень ${levelOf().n} · ${levelOf().name}</p><p class="muted small">${store.remote ? 'Синхронизация с друзьями включена' : 'Данные только на этом телефоне'}</p></div></div></header>
    <section class="panel">${rows.map(([k, v]) => `<div class="kv"><span>${k}</span><b>${esc(v)}</b></div>`).join('')}
      <button class="btn soft" data-act="editProfile">Изменить анкету</button></section>
    <section class="panel"><button class="row-btn" data-act="status">${ic('user')}<span>Статус и любимое упражнение<small>${esc(U.profile.status || 'Видно друзьям в «Людях»')}</small></span>${ic('chev')}</button></section>
    <section class="panel"><h2 class="h2">Оформление</h2>${themeRow()}</section>
    <section class="panel"><h2 class="h2">Серия и данные</h2>
      <button class="row-btn" data-act="pause">${ic('leaf')}<span>Пауза серии ❄️<small>${pauseNow() ? 'На паузе до ' + fmtDate(pauseNow().to) : 'Заболел или уехал — серия не обнулится'}</small></span>${ic('chev')}</button>
      <button class="row-btn" data-act="excel">${ic('list')}<span>Выгрузить в Excel<small>Весь журнал, рекорды, вес и замеры одним файлом</small></span>${ic('chev')}</button>
    </section>
    <section class="panel"><h2 class="h2">Настройки тренировок</h2>
      ${store.remote?.needsTeam ? `<button class="row-btn" data-act="team">${ic('users')}<span>Код компании<small>${store.team ? esc(store.team) : 'не задан — друзей не видно'}</small></span>${ic('chev')}</button>` : ''}
      <button class="row-btn" data-act="gym">${ic('dumbbell')}<span>Мой зал<small>${gymText()}</small></span>${ic('chev')}</button>
      <button class="row-btn" data-act="expert">${ic('target')}<span>Режим для опытных<small>${U.profile.rir ? 'Вкл: оцениваешь повторы в запасе (0–4)' : 'Выкл: «легко / нормально / тяжело»'}</small></span><i class="sw ${U.profile.rir ? 'on' : ''}"></i></button>
    </section>
    <section class="panel"><h2 class="h2">Как собирать неделю</h2><p class="muted small">${esc(planModeText())}</p>
      <button class="btn soft" data-act="planMode">Настроить</button>
      ${U.plans.length ? `<p class="sub">Мои планы</p>${U.plans.map(x => `<div class="kv"><span>${esc(x.name)} <small class="muted">(${x.kind === 'week' ? 'неделя' : 'день'})</small></span><button class="icon-x" data-act="delPlan" data-id="${x.id}" aria-label="Удалить">${ic('x')}</button></div>`).join('')}` : '<p class="hint">Свой план сохраняется на экране недели: кнопка «Сохранить как план».</p>'}
    </section>
    <section class="panel"><button class="btn ghost" data-act="rebuild">Пересобрать всю неделю</button>
      <button class="btn ghost" data-act="rebuildRest">Пересобрать только оставшиеся дни</button>
      <p class="hint">«Всю неделю» — новые упражнения на все дни, отметки переедут на совпавшие. «Оставшиеся дни» — дни, где ты уже что-то отмечал, остаются как есть, остальные пересобираются. Журнал не трогается.</p></section>
    <section class="panel"><h2 class="h2">Данные</h2>
      <button class="btn soft" data-act="export">Сохранить всё в файл</button>
      <label class="btn ghost" for="impFile">Загрузить из файла</label>
      <input id="impFile" type="file" accept="application/json,.json" hidden>
      <p class="hint">В файле — вся история, веса, замеры и свои упражнения. Держи копию в облаке: если телефон потеряется, данные восстановятся.</p></section>
    <section class="panel"><p class="muted small">Как добавить на экран iPhone: открой сайт в Safari → кнопка «Поделиться» → «На экран „Домой“».</p>
      <button class="btn ghost danger" data-act="logout">Выйти</button></section>
    <p class="credits">Фото упражнений: открытая база free-exercise-db.</p>`;
}

/* ---------- таймер отдыха ---------- */
let audio, sound, wake;
const SOUND_SRC = 'sounds/timer.mp3'; // свой звук таймера
function unlockAudio() {
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {}
  // звук раскодируем в память один раз — так iOS разрешает играть его по окончании таймера
  if (!sound && SOUND_SRC && audio) { sound = { buf: null }; fetch(SOUND_SRC).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => audio.decodeAudioData(b, ok, no))).then(buf => { sound.buf = buf; }).catch(() => {}); }
}
function beep() {
  navigator.vibrate?.([300, 120, 300, 120, 300]);
  if (sound?.buf) { try { const t0 = audio.currentTime + 0.05; const g = audio.createGain(); g.gain.value = 1; g.connect(audio.destination);
    for (let i = 0; i < 3; i++) { const src = audio.createBufferSource(); src.buffer = sound.buf; src.connect(g); src.start(t0 + i * (sound.buf.duration + 0.18)); } return; } catch {} }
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
  tick(); hydrateMedia(app); if ($('#partnerList')) loadPartner();
  if (ui.tab === 'friends') loadCompany(); else stopSubs();
  $('.tabbar [data-tab=friends]')?.classList.toggle('has-dot', !!ui.unread);
  setTimeout(maybeAskLeave, 300);
}

app.addEventListener('click', ev => {
  const vs = ev.target.closest('[data-vsinfo]'); if (vs) { const b = $('#vsInfo'); if (b) b.textContent = vs.dataset.vsinfo; return; }
  const mz = ev.target.closest('[data-mz]');
  if (mz) { const st = muscleStatus()[mz.dataset.mz]; const box = $('#mzInfo'); const name = BD.ZONE_NAME[mz.dataset.mz] || mz.dataset.mz;
    if (box) box.textContent = `${name[0].toUpperCase() + name.slice(1)}: ${st?.days == null ? 'ещё не тренировал' : st.days === 0 ? 'тренировал сегодня' : `последний раз ${st.days} ${plural(st.days, 'день', 'дня', 'дней')} назад`}${st?.sets ? `, на этой неделе ${st.sets} ${plural(st.sets, 'подход', 'подхода', 'подходов')}` : ''}.`; return; }
  const hm = ev.target.closest('[data-hm]');
  if (hm) { const h = histState(ui.sub.ex); h.mode = hm.dataset.hm; h.off = 0; h.sel = null; renderMain(); return; }
  const hp = ev.target.closest('[data-hp]');
  if (hp) { const h = histState(ui.sub.ex); h.off += +hp.dataset.hp; h.sel = null; renderMain(); return; }
  const hpt = ev.target.closest('[data-hpt]');
  if (hpt) { const h = histState(ui.sub.ex); const i = +hpt.dataset.hpt; h.sel = h.sel === i ? null : i; renderMain(); return; }
  const t = ev.target.closest('button, [data-act]'); if (!t) return;
  if (t.dataset.tab) { ui.tab = t.dataset.tab; ui.sub = null; renderMain(); scrollTo(0, 0); return; }
  if (t.id === 'fab') { ui.timer ? (clearInterval(ui.timer.h), ui.timer = null, keepAwake(false), tick(), toast('Таймер остановлен')) : openTimer(); return; }
  if (t.dataset.day !== undefined && t.classList.contains('dcell')) { ui.day = +t.dataset.day; renderMain(); return; }
  if (t.dataset.go) { ui.tab = t.dataset.go; renderMain(); return; }
  if (t.dataset.back !== undefined) { ui.sub = null; renderMain(); return; }
  if (t.dataset.diaryd) { ui.sub = { diary: t.dataset.diaryd }; renderMain(); scrollTo(0, 0); return; }
  if (t.dataset.exhist) { ui.tab = 'progress'; ui.sub = { ex: t.dataset.exhist }; renderMain(); scrollTo(0, 0); return; }
  if (t.dataset.ex) { ui.sub = { ex: t.dataset.ex }; renderMain(); scrollTo(0, 0); return; }
  if (t.dataset.friend) { ui.sub = { friend: t.dataset.friend }; stopSubs(); renderFriend(t.dataset.friend); scrollTo(0, 0); return; }
  if (t.dataset.theme) { U.theme = t.dataset.theme; applyTheme(); save(); renderMain(); return; }
  if (t.dataset.month) { openMonth(t.dataset.month); return; }
  if (t.dataset.mz) return;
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
    case 'skip': openSkip(slot); break;
    case 'swap': {
      const was = w.ex[ui.day][slot]; const sc = U.profile.swapc = U.profile.swapc || {}; sc[was] = (sc[was] || 0) + 1;
      if (sc[was] === 3) setTimeout(() => toast(`Заметил, что ты часто меняешь «${E.exById[was]?.name}» — буду предлагать реже`, 3600), 2800);
      const r = E.replaceExercise(U.profile, w, ui.day, slot); onEvent('swap', { fate: r.fate }); save(); renderMain();
      const c = $(`.ex[data-slot="${slot}"]`); c?.classList.add('swapped');
      if (r.fate) toast('От судьбы не убежишь: новые варианты закончились, возвращаем отменённые', 3400);
      break;
    }
    case 'move': openMove(); break;
    case 'busy': {
      const r = E.replaceExercise(U.profile, w, ui.day, slot, { otherEq: true }); save(); renderMain();
      $(`.ex[data-slot="${slot}"]`)?.classList.add('swapped');
      toast(r.none ? 'Другого снаряда на эту мышцу не нашлось' : `Занято — вот на другом снаряде: ${E.exById[r.id].name}`, 3200); break;
    }
    case 'plates': openPlates(w.ex[ui.day][slot]); break;
    case 'test': openTest(slot); break;
    case 'known': openKnown(slot); break;
    case 'fatNo': U.fatAsk = w.key; save(); renderMain(); break;
    case 'well': openWell(); break;
    case 'deloadOn': w.deload = true; save(); renderMain(); toast('Лёгкая неделя включена'); break;
    case 'deloadNo': w.deloadAsk = false; save(); renderMain(); break;
    case 'deloadOff': w.deload = false; w.deloadAsk = false; save(); renderMain(); break;
    case 'wNo': U.wAsk = E.today().slice(0, 7); save(); renderMain(); break;
    case 'wAsk': openWeightSheet(); break;
    case 'injOff': U.profile.tmpInj = { ...U.profile.tmpInj, until: E.ymd(new Date(Date.now() - 864e5)) }; rebuildWeek(); save(); renderMain(); toast('Отлично! Первые две недели веса на это место будут чуть ниже'); break;
    case 'gym': openGym(); break;
    case 'pause': openPause(); break;
    case 'idxHelp': openIdxHelp(); break;
    case 'newPost': openPost(); break;
    case 'newChal': openChal(); break;
    case 'partner': openPartner(); break;
    case 'partnerRefresh': loadPartner(); break;
    case 'status': openStatus(); break;
    case 'excel': exportExcel().catch(() => toast('Не получилось выгрузить')); break;
    case 'export': exportData(); break;
    case 'newMeas': openMeas(); break;
    case 'expert': U.profile.rir = !U.profile.rir; save(); renderMain(); toast(U.profile.rir ? 'Теперь оцениваешь повторы в запасе' : 'Вернул «легко / нормально / тяжело»'); break;
    case 'warmToggle': ui.warmOpen = !ui.warmOpen; t.closest('.warm').classList.toggle('open'); break;
    case 'warmDone': { w.warm = w.warm || {}; w.warm[ui.day] = !w.warm[ui.day]; if (w.warm[ui.day]) onEvent('warm'); ui.warmOpen = !w.warm[ui.day]; save(); renderMain(); if (w.warm[ui.day]) toast('Размялся — теперь в бой'); break; }
    case 'toggle': t.closest('.hcard').classList.toggle('open'); break;
    case 'hdone': { const id = t.closest('.hcard').dataset.h; const d = E.today(); U.home[d] = U.home[d] || {}; U.home[d][id] = !U.home[d][id]; save(); renderMain(); $(`.hcard[data-h="${id}"]`)?.classList.add('open'); break; }
    case 'editProfile': startOnboarding(0); break;
    case 'rebuild': if (confirmInline(t, 'Точно пересобрать? Нажми ещё раз')) { rebuildWeek(); save(); ui.tab = 'week'; renderMain(); toast('Неделя пересобрана, отметки сохранены'); } break;
    case 'rebuildRest': if (confirmInline(t, 'Пересобрать оставшиеся дни? Нажми ещё раз')) { rebuildRemaining(); save(); ui.tab = 'week'; renderMain(); toast('Оставшиеся дни пересобраны'); } break;
    case 'closeSess': closeSession(ui.day); renderMain(); toast('Тренировка закрыта 💪'); break;
    case 'reopen': reopenSession(ui.day); renderMain(); toast('Снова в зале'); break;
    case 'connect': { const b = t; b.disabled = true; b.textContent = 'Подключаю…'; store.reconnect().then(ok => { renderMain(); toast(ok ? 'База подключена' : 'Не получилось. Проверь интернет.', 3600); }); break; }
    case 'team': openTeam(); break;
    case 'logout': if (confirmInline(t, 'Нажми ещё раз, чтобы выйти')) { stopSubs(); if (chatWatch) { chatWatch(); chatWatch = null; } ui.unread = 0; ui.friends = null; ui.feed = null; ui.chat = null; ui.csub = null; store.logout().then(() => { U = null; renderLogin(); }); } break;
  }
});
function confirmInline(btn, txt) { if (btn.dataset.armed) return true; btn.dataset.armed = 1; const o = btn.innerHTML; btn.innerHTML = esc(txt); setTimeout(() => { delete btn.dataset.armed; btn.innerHTML = o; }, 3000); return false; }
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
  setTimeout(applyTheme, 0); setTimeout(autoMonthPost, 3000);
  if (!U.mig1) { // старые записи «задним числом» переносим на их день недели
    for (const l of U.logs || []) { if (!l.wk || l.day == null || l.day < 0) continue; const dd = E.ymd(E.dateOfDay(l.wk, l.day)); if (dd < l.d) l.d = dd; }
    (U.logs || []).sort((a, b) => a.d.localeCompare(b.d) || (a.t || 0) - (b.t || 0)); U.mig1 = 1;
  }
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
  if (w.ss?.[d]) w.ss[d] = w.ss[d].filter(i => i !== k && i !== k - 1).map(i => i > k ? i - 1 : i);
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
    list.innerHTML = items.length ? items.map(e => `<button class="prow" data-id="${esc(e.id)}">${img(e.id, 0)}<span>${esc(e.name)}<small>${E.GROUP_SHORT[e.g] || ''}${E.zoneOf(e) ? ' · ' + esc(E.zoneOf(e).t) : ''}, ${E.EQUIP[e.eq] || ''}${e.custom ? ' · своё' : ''}</small></span>${ic('plus')}</button>`).join('')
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
    if (now) rebuildWeek();
    ensureWeek(); save(); closeSheet(); if (now) ui.tab = 'week'; renderMain(); toast(now ? 'Неделя пересобрана, отметки сохранены' : 'Начнёт работать со следующей недели');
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
  let b = 0; for (const l of U.logs) if (l.ex === id && l.st !== 'skip') for (const [w, r] of l.s || []) if (w > 0 && r > 0 && r <= S.MAX_REPS) b = Math.max(b, E.epley(w, r)); return Math.round(b * 10) / 10;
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
    if (down ? now <= g.target : now >= g.target) { g.doneAt = E.today(); if (ui.fx) g.doneT = ui.fx.t; toast(`Цель достигнута: ${goalTitle(g)}! 🎉`, 4000); onEvent('goal', { title: goalTitle(g) }); }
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
function setKg(l, w) { const e = E.exById[l.ex]; if (!w) return 0; return (w + (U.notes?.[l.ex]?.plat || 0)) * E.liftMult(e); }
function dayTonnage(d) { let t = 0; for (const l of U.logs) if (l.d === d && l.st !== 'skip') for (const [w, r] of l.s || []) t += setKg(l, w) * (r || 0); return Math.round(t); }
function monthKey(d = new Date()) { return E.ymd(d).slice(0, 7); }
function progressPct(mk) {
  // средний рост лучшего результата в упражнениях за месяц mk относительно всего, что было до него.
  // Всё в килограммах: у упражнений со своим весом считаем вес тела + отягощение, иначе повторы
  // вроде 12 → 20 (+67%) перекрывали бы настоящий прогресс в жиме (+3%).
  const bw = +U.profile?.weight || 75;
  const val = (w, r) => { if (!(r > 0) || r > S.MAX_REPS) return 0; return w > 0 ? E.epley(w, r) : S.e1rm(bw, r); };
  const before = {}, inM = {};
  for (const l of U.logs) { if (l.st === 'skip') continue; const m = l.d.slice(0, 7); const e = E.exById[l.ex]; if (!e) continue;
    for (const [w, r] of l.s || []) { const v = val(w, r); if (!(v > 0)) continue; if (m < mk) before[l.ex] = Math.max(before[l.ex] || 0, v); else if (m === mk) inM[l.ex] = Math.max(inM[l.ex] || 0, v); } }
  const rs = Object.keys(inM).filter(id => before[id] > 0).map(id => inM[id] / before[id] - 1);
  return rs.length ? Math.round(rs.reduce((a, b) => a + b, 0) / rs.length * 1000) / 10 : 0;
}
function streakWeeks() {
  const need = Math.max(1, Math.ceil((U.profile?.days?.length || 3) * 0.66));
  const byW = {}; for (const d of workoutDates()) { const k = E.weekKey(new Date(d + 'T12:00')); byW[k] = (byW[k] || 0) + 1; }
  let n = 0; const cur = new Date(); cur.setHours(12);
  if ((byW[E.weekKey(cur)] || 0) < need) cur.setDate(cur.getDate() - 7); // текущая неделя ещё не закончилась
  for (let i = 0; i < 200; i++) { const k = E.weekKey(cur); if ((byW[k] || 0) >= need) { n++; cur.setDate(cur.getDate() - 7); } else if (inPause(E.ymd(cur))) cur.setDate(cur.getDate() - 7); else break; }
  return n;
}
function myStats() {
  const wk = E.weekKey(); const mk = monthKey(); const pm = monthKey(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 15));
  const ds = workoutDates();
  const inWk = ds.filter(d => E.weekKey(new Date(d + 'T12:00')) === wk), inM = ds.filter(d => d.startsWith(mk)), inPM = ds.filter(d => d.startsWith(pm));
  const pd = new Date(); pd.setDate(pd.getDate() - 7); const pwk = E.weekKey(pd); const inPW = ds.filter(d => E.weekKey(new Date(d + 'T12:00')) === pwk);
  const st = streakWeeks(); U.stats = U.stats || {}; if (st > (U.stats.maxStreak || 0)) U.stats.maxStreak = st;
  const p4 = prog4();
  return { p4: p4.p, p4n: p4.n, wk, mk, pm, pwk, wkWorkouts: inWk.length, wkTon: inWk.reduce((a, d) => a + dayTonnage(d), 0), pwWorkouts: inPW.length, pwTon: inPW.reduce((a, d) => a + dayTonnage(d), 0), mWorkouts: inM.length, mTon: inM.reduce((a, d) => a + dayTonnage(d), 0), mProg: progressPct(mk), pmProg: progressPct(pm), pmWorkouts: inPM.length, streak: st, maxStreak: U.stats.maxStreak || st, maxTon: Math.max(0, ...ds.map(dayTonnage)) };
}
store.extraPub = () => ({ srec: U ? S.strengthRecords(U.logs, U.profile) : {}, liveAt: U?.liveAt || 0, status: U?.profile?.status || '', favEx: U?.profile?.favEx || topEx(), partner: U?.partner || null, chal: U?.chalVals || {}, level: U ? { n: levelOf().n, name: levelOf().name } : null, paused: !!(U && pauseNow()), stats: U ? myStats() : null, ach: U?.ach || {}, prof: U?.profile ? { sex: U.profile.sex, weight: U.profile.weight, birth: U.profile.birth || null, age: U.profile.age || null } : null });

/* ---- сила: уровни по нормам Strength Level (js/strength.js) ---- */
const TIER_SHORT = ['Нов.', 'Нач.', 'Сред.', 'Прод.', 'Элита'];
// лучшие «силовые» подходы: свои — из всего журнала; у друзей новая версия присылает их сама (srec),
// у старой берём рекорды и последние записи
function strengthRecs(person) {
  if (U && person.slug === store.me) return S.strengthRecords(U.logs, U.profile);
  if (person.srec) return person.srec;
  const prof = person.prof || {}; const out = S.strengthRecords(person.recent || [], prof);
  for (const [id, r] of Object.entries(person.records || {})) {
    const x = S.liftScore(id, prof, r.w, r.r); const y = out[id] && S.liftScore(id, prof, out[id].w, out[id].r);
    if (x && (!y || x.v > y.v)) out[id] = r;
  }
  return out;
}
function strengthOf(person) {
  const prof = U && person.slug === store.me ? U.profile : person.prof;
  return S.personStrength(prof, strengthRecs(person));
}
const tierTxt = (s, short) => { const t = S.tierOf(s); if (!t) return '—'; return short ? TIER_SHORT[t.i] : t.name; };
const tierVal = s => { const t = S.tierOf(s); return t ? `<span class="tier t${t.i}">${t.name}${t.next ? `<small>${t.pct}%</small>` : ''}</span>` : '—'; };
const setTxt = rec => rec ? `${rec.w ? E.fmtW(rec.w) + ' кг × ' : ''}${rec.r}${rec.w ? '' : ' раз'}` : '';
function strengthBars(st) {
  return `<div class="gbars">${S.RGROUPS.map(g => { const x = st.groups[g];
    return `<div><span>${S.RGROUP_NAME[g]}</span><i><em class="t${S.tierOf(x?.s)?.i ?? 0}" style="width:${x ? Math.min(100, x.s / 6 * 100) : 0}%"></em></i><b>${x ? tierTxt(x.s, true) : '—'}</b></div>`; }).join('')}</div>`;
}
/* своя сила — на экране «Прогресс» */
function strengthPanel() {
  const st = strengthOf({ slug: store.me });
  const all = st.all; const t = all && S.tierOf(all.s);
  return `<section class="panel"><div class="panel-h"><h2 class="h2">Моя сила</h2><button class="link" data-act="idxHelp">Как считается?</button></div>
    ${st.noWeight ? '<p class="muted small">Впиши свой вес ниже — без него не с чем сравнивать.</p>'
      : `${t ? `<p class="tier-big t${t.i}"><b>${t.name}</b>${t.next ? `<span>${t.pct}% до уровня «${t.next}»</span>` : '<span>Высший уровень</span>'}</p>` : `<p class="muted small">Общий уровень появится, когда будут результаты в 3 группах из 6. Сейчас: ${st.n}.</p>`}
      ${strengthBars(st)}
      <p class="muted small">Считаются только базовые упражнения со штангой, гантелями и своим весом — у них есть общие нормы.</p>`}
    ${weightStale() ? `<p class="hint">Вес в анкете не обновлялся больше месяца. От него зависят нормы — запиши свежий вес в блоке «Вес тела».</p>` : ''}
  </section>`;
}
function fatigueHigh() {
  const from = E.ymd(new Date(Date.now() - 14 * 864e5)); const ls = U.logs.filter(l => l.d >= from && l.st !== 'skip' && !l.nt);
  // «не всё» весит полностью, «тяжело» — наполовину: тяжело работать — нормально, а вот постоянно не доделывать — сигнал
  const sc = ls.reduce((a, l) => a + (l.st === 'part' ? 0.7 : l.f === 'hard' ? 0.35 : 0), 0);
  return ls.length >= 8 && sc / ls.length >= 0.45;
}
function weightStale() { const b = U.body || []; const last = b.length ? b[b.length - 1].d : null; return !last || (new Date(E.today()) - new Date(last)) / 864e5 > 31; }

/* рост за 4 недели: лучший результат в последние 28 дней против лучшего до них */
function prog4() {
  const cut = E.ymd(new Date(Date.now() - 28 * 864e5)); const before = {}, recent = {}; const bw = +U.profile?.weight || 75;
  for (const l of U.logs) { if (l.st === 'skip') continue; const e = E.exById[l.ex]; if (!e) continue;
    for (const [w, r] of l.s || []) { if (!(r > 0)) continue;
      let v = null;
      if (E.isTimed(e)) v = r; else if (E.isBodyweight(e)) v = (bw + (w || 0)) * (1 + r / 30); else if (w > 0 && r <= S.MAX_REPS) v = S.e1rm(w, r);
      if (!(v > 0)) continue; const m = l.d < cut ? before : recent; m[l.ex] = Math.max(m[l.ex] || 0, v); } }
  const rs = Object.keys(recent).filter(id => before[id] > 0).map(id => recent[id] / before[id] - 1);
  return { p: rs.length ? Math.round(rs.reduce((a, b) => a + b, 0) / rs.length * 1000) / 10 : 0, n: rs.length };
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
  ['pair', '🤝', 'Напарники', 'Тренировка вдвоём с другом'],
];
function checkAch(extra = {}) {
  U.ach = U.ach || {}; U.stats = U.stats || {};
  const ds = workoutDates(); const got = [];
  const has = id => !!U.ach[id];
  const give = id => { if (!has(id)) { U.ach[id] = E.today(); got.push(id); if (ui.fx) ui.fx.ach.push(id); } };
  if (ds.length >= 1) give('first'); if (ds.length >= 10) give('w10'); if (ds.length >= 50) give('w50'); if (ds.length >= 100) give('w100');
  const legDays = new Set(U.logs.filter(l => l.st !== 'skip' && ['quads', 'hams'].includes(E.exById[l.ex]?.g)).map(l => l.d)); if (legDays.size >= 8) give('legs8');
  if (U.logs.some(l => l.st !== 'skip' && (l.s || []).some(([w]) => w >= 100))) give('s100');
  const maxTon = Math.max(0, ...ds.map(dayTonnage)); if (maxTon >= 1000) give('ton'); if (maxTon >= 5000) give('ton5');
  if (new Set(U.logs.filter(l => l.st !== 'skip').map(l => l.ex)).size >= 50) give('world');
  if ((U.stats.swaps || 0) >= 20) give('runner'); if (U.stats.fate) give('fate');
  const st = streakWeeks(); if (st >= 4) give('noexc'); if (st >= 12) give('noexc12');
  for (const l of U.logs) if (l.t && l.st !== 'skip') { const h = new Date(l.t).getHours(); if (h >= 22) give('owl'); if (h < 7) give('lark'); }
  const rs = recordStats(); if (rs.n >= 10) give('rec10'); if (rs.hard) give('dozhal');
  if ((U.stats.warm || 0) >= 10) give('warm10');
  if ((U.goals || []).some(g => g.doneAt)) give('goal');
  if (Object.values(U.custom || {}).some(c => !c.deleted)) give('custom');
  if (U.profile && E.isBirthday(U.profile) && ds.includes(E.today())) give('bday');
  if ((U.stats.msgs || 0) >= 50) give('talk');
  for (const id of extra.give || []) give(id);
  for (const id of got) { const a = ACH.find(x => x[0] === id); toast(`${a[1]} Ачивка: «${a[2]}»`, 3600); feedPost('ach', `${vb('получил', 'получила')} ачивку ${a[1]} «${a[2]}»`); }
  if (got.length) save();
  checkLevel();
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
  const fx = ui.fx;
  try { const id = await store.post('feed', { type, text, reactions: {}, comments: [], ...extra });
    if (fx && id) { if (fx.reverted) delPost(id); else { fx.posts.push(id); save(); } } } catch (e) { console.warn('feed', e); }
}
window.__onEvent = (type, data) => {
  U.stats = U.stats || {};
  if (type === 'result') {
    const { ex, r, day } = data; const e = E.exById[ex]; if (!e || r.st === 'skip') { checkAch(); return; }
    // новый личный рекорд?
    const mine = U.logs.filter(l => l.ex === ex && l.st !== 'skip');
    if (mine.length > 1) {
      const cur = mine.reduce((a, b) => (b.t || 0) > (a.t || 0) ? b : a); const prev = mine.filter(l => l !== cur && l.d <= cur.d);
      const score = l => Math.max(0, ...(l.s || []).map(([w, rr]) => w > 0 ? E.epley(w, rr) : rr));
      const pb = prev.length ? Math.max(...prev.map(score)) : Infinity; const cb = score(cur);
      if (cb > pb * 1.0001) {
        setTimeout(() => { confetti(); toast(`🎉 Новый рекорд: ${e.name}!`, 3200); }, 350);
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
  const tabs = [['feed', 'Лента'], ['rate', 'Рейтинг'], ['chal', 'Вызовы'], ['chat', 'Чат'], ['people', 'Люди']];
  const live = (ui.friends || []).filter(isLive);
  return `<header class="top"><div><h1 class="h-week">Компания</h1>${live.length ? `<p class="live-now"><i class="ldot"></i>Сейчас в зале: ${live.map(f => esc(f.name)).join(', ')}</p>` : ''}</div></header>
    <div class="seg five csub">${tabs.map(([k, t]) => `<button data-csub="${k}" class="${sub === k ? 'on' : ''}">${t}${k === 'chat' && ui.unread ? `<i class="dotn">${ui.unread}</i>` : ''}</button>`).join('')}</div>
    <div id="friends" class="csub-${sub}"><p class="muted">Загружаю…</p></div>`;
}
const isLive = f => f.liveAt && Date.now() - f.liveAt < 90 * 60000;
function topEx() { const c = {}; for (const l of U?.logs || []) if (l.st !== 'skip') c[l.ex] = (c[l.ex] || 0) + 1; return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || ''; }
function personRow(f) {
  return `<button class="frow ${f.slug === store.me ? 'me' : ''}" data-friend="${esc(f.slug)}">
      <span class="ava-wrap">${avaHtml(f)}${isLive(f) ? '<i class="ldot"></i>' : ''}</span><span class="fn"><span class="fnm">${esc(f.name)}${levelBadge(f.level)}${f.slug === store.me ? ' <small class="inl">(ты)</small>' : ''}</span>
      <small>${isLive(f) ? 'Сейчас в зале' : f.paused ? 'На паузе ❄️' : f.lastAt ? 'Тренировался ' + relDay(f.lastAt) : 'Ещё не тренировался'}${f.status ? ' · ' + esc(f.status) : ''}</small></span>
      <b class="fv">${f.workouts || 0}<small>${plural(f.workouts || 0, 'тренировка', 'тренировки', 'тренировок')}</small></b></button>`;
}
async function loadCompany() {
  const box = $('#friends'); if (!box) return;
  if (!store.remote) {
    box.innerHTML = `<section class="panel"><h2 class="h2">Общая база не подключена</h2><p class="muted">Лента, рейтинг и чат работают, когда подключена общая база Firebase (см. «ИНСТРУКЦИЯ.md»). Пока данные хранятся только на этом телефоне.</p></section>`;
    return;
  }
  const sub = ui.csub || 'feed';
  try {
    if (!ui.friends || Date.now() - (ui.friendsAt || 0) > 60000) { try { ui.friends = await store.friends(); ui.friendsAt = Date.now(); } catch {} }
    const lv = $('.live-now'); const live = (ui.friends || []).filter(isLive);
    if (!lv && live.length) $('.top > div', app)?.insertAdjacentHTML('beforeend', `<p class="live-now"><i class="ldot"></i>Сейчас в зале: ${live.map(f => esc(f.name)).join(', ')}</p>`);
    if (sub === 'feed') { weeklyPost(ui.friends || []); return subFeed(box); }
    if (sub === 'chat') return subChat(box);
    const list = await store.friends(); ui.friends = list;
    for (const f of list) if (f.slug !== store.me) E.registerCustom(f.custom, false);
    socialAch(list);
    if (ui.sub?.friend) return renderFriend(ui.sub.friend);
    if (sub === 'rate') return renderRating(box, list);
    if (sub === 'chal') return renderChallenges(box, list);
    box.innerHTML = list.length ? `<div class="flist">${list.map(personRow).join('')}</div><section class="panel"><h2 class="h2">Зал славы</h2>${fameHtml(list)}</section>`
      : '<p class="muted">Пока никого. Скинь друзьям ссылку и код компании.</p>';
  } catch (e) { console.warn(e); box.innerHTML = `<p class="err">Не удалось загрузить. Проверь интернет и открой вкладку ещё раз.</p>`; }
}
function socialAch(list) {
  const t = E.today(); if (list.filter(f => f.lastAt === t).length >= 3 && workoutDates().includes(t)) checkAch({ give: ['gang'] });
  const me = list.find(f => f.slug === store.me); if (!me) return;
  const sc = list.map(f => ({ f, s: strengthOf(f) }));
  if (list.length >= 2 && S.RGROUPS.some(g => { const top = sc.slice().sort((a, b) => (b.s.groups[g]?.s || 0) - (a.s.groups[g]?.s || 0))[0]; return top.f.slug === store.me && top.s.groups[g]?.s > 0; })) checkAch({ give: ['king'] });
  const prev = list.filter(f => f.stats?.pmProg > 0).sort((a, b) => b.stats.pmProg - a.stats.pmProg)[0];
  if (prev && prev.slug === store.me && list.length >= 2) checkAch({ give: ['month'] });
}

/* рейтинг */
function renderRating(box, list) {
  list = list.map(f => f.slug === store.me && U ? { ...f, stats: myStats() } : f); // свои цифры — всегда свежие
  const mode = ['idx', 'prog', 'act'].includes(ui.rmode) ? ui.rmode : 'idx'; const grp = ui.rgroup === 'all' || S.RGROUPS.includes(ui.rgroup) ? ui.rgroup : 'all';
  const modes = [['idx', 'Сила'], ['prog', 'Прогресс'], ['act', 'Активность']];
  const names = arr => arr.map(x => esc(x.f.name)).join(', ');
  let body = '';
  if (mode === 'idx') {
    const all = list.map(f => { const st = strengthOf(f); return { f, st, x: grp === 'all' ? st.all : st.groups[grp] }; });
    const rows = all.filter(r => r.x?.s > 0).sort((a, b) => b.x.s - a.x.s);
    const noW = all.filter(r => r.st.noWeight); const none = all.filter(r => !r.st.noWeight && !(r.x?.s > 0));
    body = `<div class="gchips">${[['all', 'Всё тело'], ...S.RGROUPS.map(g => [g, S.RGROUP_NAME[g]])].map(([g, t]) => `<button data-rg="${g}" class="${grp === g ? 'on' : ''}">${t}</button>`).join('')}</div>
      <p class="hint">Уровень — по мировым нормам для твоего веса, пола и возраста. Поэтому лёгкий и тяжёлый сравниваются честно. <button class="link" data-act="idxHelp">Как это считается?</button></p>
      ${rows.map((x, i) => rateRow(i, x.f, tierVal(x.x.s), grp === 'all' ? `по ${x.x.n} из 6 групп мышц` : `${esc(E.exById[x.x.id]?.name || '')}: ${setTxt(x.x.rec)}`)).join('')}
      ${!rows.length ? '<p class="muted">Пока ни у кого нет оценки.</p>' : ''}
      ${none.length ? `<p class="muted small">Пока без оценки: ${names(none)} — ${grp === 'all' ? 'нужны базовые упражнения хотя бы в 3 группах из 6' : 'нет базовых упражнений на эту группу'}.</p>` : ''}
      ${noW.length ? `<p class="muted small">Не указан вес в анкете: ${names(noW)}.</p>` : ''}`;
  } else if (mode === 'prog') {
    const have = list.filter(f => f.stats && f.stats.p4 != null);
    const rows = have.filter(f => f.stats.p4n > 0).sort((a, b) => b.stats.p4 - a.stats.p4);
    const old = list.filter(f => f.stats && f.stats.p4 == null), fresh = have.filter(f => !(f.stats.p4n > 0));
    const pw = list.filter(f => f.stats?.pmProg > 0).sort((a, b) => b.stats.pmProg - a.stats.pmProg)[0];
    body = `${pw ? `<div class="winner">${avaHtml(pw)}<span>Король прошлого месяца<b>${esc(pw.name)}: +${E.fmtW(pw.stats.pmProg)}%</b></span><i>🏆</i></div>` : ''}
      <p class="hint">На сколько процентов в среднем вырос твой лучший результат за последние 4 недели по сравнению со всем, что было раньше. Тут новичок легко обгонит опытного.</p>
      ${rows.map((f, i) => rateRow(i, f, `${f.stats.p4 > 0 ? '+' : ''}${E.fmtW(f.stats.p4)}%`, `по ${f.stats.p4n} ${plural(f.stats.p4n, 'упражнению', 'упражнениям', 'упражнениям')}`)).join('')}
      ${!rows.length ? '<p class="muted">Пока не с чем сравнивать: нужны упражнения, которые делал и раньше, и за последние 4 недели.</p>' : ''}
      ${fresh.length ? `<p class="muted small">Пока не с чем сравнивать: ${esc(fresh.map(f => f.name).join(', '))}.</p>` : ''}
      ${old.length ? `<p class="muted small">Нужно обновить приложение: ${esc(old.map(f => f.name).join(', '))}.</p>` : ''}`;
  } else {
    const rows = list.filter(f => f.stats).sort((a, b) => b.stats.wkWorkouts - a.stats.wkWorkouts || b.stats.wkTon - a.stats.wkTon);
    body = `<p class="hint">Тренировки на этой неделе, тоннаж (сколько всего поднял) и серия недель без пропусков.</p>
      ${rows.map((f, i) => rateRow(i, f, `${f.stats.wkWorkouts}`, `${(f.stats.wkTon || 0).toLocaleString('ru')} кг за неделю · серия ${f.stats.streak} нед.`)).join('')}`;
  }
  box.innerHTML = `<div class="seg three rmodes">${modes.map(([k, t]) => `<button data-rmode="${k}" class="${mode === k ? 'on' : ''}">${t}</button>`).join('')}</div><section class="panel rate">${body}</section>`;
}
function rateRow(i, f, val, sub) {
  return `<button class="rrow ${f.slug === store.me ? 'me' : ''}" data-friend="${esc(f.slug)}"><span class="place p${i + 1}">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span><span class="ava-wrap">${avaHtml(f)}${isLive(f) ? '<i class="ldot"></i>' : ''}</span><span class="fn"><span class="fnm">${esc(f.name)}${levelBadge(f.level)}</span><small>${sub}</small></span><b class="rv">${val}</b></button>`;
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
  box.innerHTML = `<button class="btn soft newpost" data-act="newPost">${ic('camera')} Пост с фото</button>` + (items.length ? items.map(it => {
    const rs = it.reactions || {}; const counts = {}; for (const v of Object.values(rs)) counts[v] = (counts[v] || 0) + 1;
    const open = ui.openC === it.id; const cm = it.comments || [];
    return `<article class="post" data-post="${esc(it.id)}">
      <div class="post-h">${it.type === 'weekly' ? `<span class="ava">📊</span>` : avaHtml(people[it.by] || { name: it.name })}<p><b>${esc(it.name)}</b> ${esc(it.text)}<small>${timeAgo(it.at)}</small></p></div>
      ${it.photo ? `<div class="post-ph"><img data-media="${esc(it.photo)}" alt=""></div>` : ''}
      ${it.month ? `<div class="post-card">${monthCardPub(it.month)}</div>` : ''}
      ${it.rows ? `<div class="post-card"><div class="wrows">${it.rows.map(r => `<p><span>${esc(r.n)}</span><b>${r.w} ${plural(r.w, 'тренировка', 'тренировки', 'тренировок')}</b></p>`).join('')}</div></div>` : ''}
      <div class="post-a">${REACTS.map(r => `<button data-react="${r}" class="${rs[store.me] === r ? 'on' : ''}">${r}${counts[r] ? `<i>${counts[r]}</i>` : ''}</button>`).join('')}
        <button data-comm class="${open ? 'on' : ''}">${ic('chat')}${cm.length ? `<i>${cm.length}</i>` : ''}</button></div>
      ${open ? `<div class="comms">${cm.map(c => `<p><b>${esc(c.name)}</b> ${esc(c.text)}</p>`).join('')}<form class="inline-form" data-cform><input name="c" maxlength="300" placeholder="Комментарий" autocomplete="off"><button class="btn soft sm">Отправить</button></form></div>` : ''}
    </article>`;
  }).join('') : '<p class="muted">Здесь появятся рекорды, закрытые тренировки и ачивки всей компании.</p>');
  hydrateMedia(box);
  if (!ui.friends) store.friends().then(l => { ui.friends = l; drawFeed(); }).catch(() => {});
}
function timeAgo(t) {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'только что'; if (m < 60) return `${m} мин назад`; const h = Math.round(m / 60); if (h < 24) return `${h} ч назад`;
  return new Date(t).toLocaleDateString('ru', { day: 'numeric', month: 'short' });
}

/* чат */
function subChat(box) {
  stopSubs(); cleanChat(); scrollTo(0, 0);
  box.innerHTML = `<div class="chat" id="chat"></div><form class="chat-in" id="chatForm"><input name="m" maxlength="500" placeholder="Сообщение" autocomplete="off"><button class="btn primary sm" aria-label="Отправить">${ic('send')}</button></form>`;
  unsub = store.remote.sub('chat', 100, items => { ui.chat = items; U.chatRead = items[0]?.at || U.chatRead; ui.unread = 0; $('[data-csub=chat] .dotn')?.remove(); $('.tabbar [data-tab=friends]')?.classList.remove('has-dot'); drawChat(); }, () => { box.innerHTML = '<p class="err">Чат не загрузился. Проверь интернет. Если сайт только что обновили — проверь, что правила Firebase тоже обновлены.</p>'; });
}
function drawChat() {
  const c = $('#chat'); if (!c) return; const people = Object.fromEntries((ui.friends || []).map(f => [f.slug, f]));
  const items = (ui.chat || []).slice().reverse();
  c.innerHTML = items.length ? items.map((m, i) => { const mine = m.by === store.me; const first = i === 0 || items[i - 1].by !== m.by;
    return `<div class="msg ${mine ? 'mine' : ''} ${first ? 'grp' : ''}">${!mine && first ? avaHtml(people[m.by] || { name: m.name }, 'sm') : '<span class="ava-sp"></span>'}<div class="bub">${!mine && first ? `<b>${esc(m.name)}</b>` : ''}${esc(m.text)}<small>${new Date(m.at).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })}</small></div></div>`; }).join('')
    : '<p class="muted">Напиши первое сообщение компании 👋</p>';
  fitChat(); c.scrollTop = c.scrollHeight;
  if (!ui.friends) store.friends().then(l => { ui.friends = l; drawChat(); }).catch(() => {});
}
/* окно чата занимает место между вкладками и полем ввода и прокручивается само по себе */
function fitChat() {
  const c = $('#chat'); if (!c) return;
  const top = c.getBoundingClientRect().top; const tab = $('.tabbar')?.offsetHeight || 66; const inp = $('#chatForm')?.offsetHeight || 60;
  c.style.height = Math.max(200, innerHeight - top - tab - inp - 8) + 'px';
}
addEventListener('resize', () => fitChat());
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


/* =====================================================================
   БОЛЬШОЕ ОБНОВЛЕНИЕ: блины, самочувствие, травма, мой зал, салют
   ===================================================================== */
function openPlates(id) {
  const e = E.exById[id]; const rx = rxFor(id); const plat = E.isPlatform(e);
  let total = rx.w; let bar = plat ? 0 : (U.notes?.bar || 20);
  const el = openSheet(`<h2 class="sheet-title">${plat ? 'Блины на тренажёр' : 'Блины на гриф'}</h2>
    <div class="dur"><label class="field"><span>${plat ? 'Всего блинов, кг' : 'Вес на штанге, кг'}</span><input id="plT" inputmode="decimal" value="${E.fmtW(total)}"></label><label class="field"><span>${plat ? 'Свой вес платформы, кг' : 'Гриф, кг'}</span><input id="plB" inputmode="decimal" value="${bar}"></label></div>
    <div id="plOut"></div><p class="hint">${plat ? 'Вписывай только блины: платформа и каретка в расчёт не входят. Набор: 25, 20, 15, 10, 5, 2,5 и 1,25 кг.' : 'Набор блинов: 25, 20, 15, 10, 5, 2,5 и 1,25 кг. Олимпийский гриф весит 20 кг, женский — 15 кг.'}</p>`);
  const draw = () => {
    total = parseFloat($('#plT', el).value.replace(',', '.')) || 0; bar = parseFloat($('#plB', el).value.replace(',', '.')) || 0;
    const r = E.plates(total, bar);
    $('#plOut', el).innerHTML = total <= bar ? '<p class="muted">Только гриф, без блинов.</p>' : `<p class="sub">На каждую сторону</p><div class="plates">${r.per.map(p => `<span class="pl pl${String(p).replace('.', '_')}">${E.fmtW(p)}</span>`).join('')}</div>${r.left > 0 ? `<p class="hint">Точно не собрать: не хватает ${E.fmtW(r.left * 2)} кг.</p>` : ''}`;
  };
  el.addEventListener('input', () => { draw(); if (!plat) { U.notes = U.notes || {}; U.notes.bar = bar; save(); } }); draw();
}
function openWell() {
  const t = E.today(); const x = U.well?.[t] || {}; let sleep = x.sleep || 'ok', mood = x.mood || 'ok'; const pain = new Set(x.pain || []); let weeks = 1;
  const el = openSheet(`<h2 class="sheet-title">Как ты сегодня?</h2>
    <p class="sub">Сон</p><div class="seg three" data-k="sleep">${[['bad', 'Плохо'], ['ok', 'Нормально'], ['good', 'Отлично']].map(([v, n]) => `<button data-v="${v}" class="${sleep === v ? 'on' : ''}">${n}</button>`).join('')}</div>
    <p class="sub">Настроение и силы</p><div class="seg three" data-k="mood">${[['bad', 'Нет сил'], ['ok', 'Норм'], ['good', 'Огонь']].map(([v, n]) => `<button data-v="${v}" class="${mood === v ? 'on' : ''}">${n}</button>`).join('')}</div>
    <p class="sub">Что-то болит?</p><div class="chips" id="painC">${[['shoulders', 'Плечи'], ['back', 'Спина'], ['knees', 'Колени'], ['elbows', 'Локти']].map(([v, n]) => `<button data-v="${v}" class="${pain.has(v) ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div id="painX" class="${pain.size ? '' : 'hidden'}"><p class="sub">Убрать нагрузку на это место</p><div class="seg three" id="painW"><button data-w="0">Только сегодня</button><button data-w="1" class="on">1 неделя</button><button data-w="2">2 недели</button></div></div>
    <p class="hint">Если плохо спал или нет сил — сайт снизит веса на сегодня. Если что-то болит — уберёт упражнения на это место.</p>
    <button class="btn primary big" id="wellSave">Готово</button>`);
  el.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    const g = b.parentElement;
    if (g.dataset.k) { if (g.dataset.k === 'sleep') sleep = b.dataset.v; else mood = b.dataset.v; g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); }
    if (g.id === 'painC') { pain.has(b.dataset.v) ? pain.delete(b.dataset.v) : pain.add(b.dataset.v); b.classList.toggle('on'); $('#painX', el).classList.toggle('hidden', !pain.size); }
    if (g.id === 'painW') { weeks = +b.dataset.w; g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); }
  });
  $('#wellSave', el).addEventListener('click', () => {
    U.well = U.well || {}; U.well[t] = { sleep, mood, pain: [...pain] };
    for (const k of Object.keys(U.well)) if ((Date.now() - new Date(k)) / 864e5 > 30) delete U.well[k];
    if (pain.size) {
      const until = E.ymd(new Date(Date.now() + (weeks ? weeks * 7 : 0) * 864e5));
      U.profile.tmpInj = { areas: [...pain], until }; applyInjury(); }
    save(); closeSheet(); renderMain();
    const f = wellFactor(); toast(pain.size ? 'Упражнения на больное место убрал. Выздоравливай!' : f < 1 ? `Понял. Сегодня веса ниже на ${Math.round((1 - f) * 100)}%` : 'Отлично, работаем в полную силу 💪');
  });
}
/* травма: убираем из несделанных дней текущей недели всё, что грузит больное место */
function applyInjury() {
  const w = ensureWeek(); const p = U.profile;
  for (const d of Object.keys(w.ex).map(Number)) {
    for (let k = w.ex[d].length - 1; k >= 0; k--) {
      if (w.res[d]?.[k]) continue; const e = E.exById[w.ex[d][k]]; if (!e || E.allowed(p, e)) continue;
      let tries = 0; while (tries++ < 8 && !E.allowed(p, E.exById[w.ex[d][k]])) { const r = E.replaceExercise(p, w, d, k); if (r.none || r.fate) break; }
      if (!E.allowed(p, E.exById[w.ex[d][k]])) removeSlot(w, d, k);
    }
  }
}
const GYM_ITEMS = [['bb', 'Штанга'], ['ez', 'EZ-гриф'], ['db', 'Гантели'], ['kb', 'Гири'], ['cb', 'Блоки и кроссовер'], ['mc', 'Тренажёры'], ['smith', 'Смит'], ['lever', 'Рычажные тренажёры (хаммер)']];
function gymText() { const g = U.profile.gym || {}; const off = GYM_ITEMS.filter(([k]) => g[k] === false).map(([, n]) => n.toLowerCase()); return (off.length ? 'Нет: ' + off.join(', ') : 'Всё есть') + (g.dbMax ? `, гантели до ${g.dbMax} кг` : ''); }
function openGym() {
  const g = { ...(U.profile.gym || {}) };
  const el = openSheet(`<h2 class="sheet-title">Мой зал</h2>
    <p class="muted small">Отметь, что есть в твоём зале. Чего нет — сайт не будет предлагать.</p>
    <div class="gym">${GYM_ITEMS.map(([k, n]) => `<button class="row-btn" data-g="${k}"><span>${n}</span><i class="sw ${g[k] !== false ? 'on' : ''}"></i></button>`).join('')}</div>
    <label class="field"><span>Самые тяжёлые гантели в зале, кг (если знаешь)</span><input id="dbMax" inputmode="numeric" value="${g.dbMax || ''}" placeholder="например 30"></label>
    <button class="btn primary big" id="gymSave">Сохранить и пересобрать неделю</button>
    <button class="btn ghost" id="gymNext">Сохранить, начать со следующей недели</button>`, 'tall');
  el.querySelector('.gym').addEventListener('click', ev => { const b = ev.target.closest('[data-g]'); if (!b) return; const k = b.dataset.g; g[k] = g[k] === false ? true : false; b.querySelector('.sw').classList.toggle('on', g[k] !== false); });
  const go = now => { const m = parseInt($('#dbMax', el).value); g.dbMax = m > 0 ? m : 0; U.profile.gym = g; if (now) { rebuildWeek(); } save(); closeSheet(); renderMain(); toast(now ? 'Неделя пересобрана под твой зал, отметки сохранены' : 'Сохранил. Со следующей недели — под твой зал'); };
  $('#gymSave', el).addEventListener('click', () => go(true)); $('#gymNext', el).addEventListener('click', () => go(false));
}
/* салют за рекорд */
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; document.body.append(c);
  const dpr = devicePixelRatio || 1; c.width = innerWidth * dpr; c.height = innerHeight * dpr; const x = c.getContext('2d'); x.scale(dpr, dpr);
  const acc = getComputedStyle(document.documentElement).getPropertyValue('--lime').trim() || '#cdf140';
  const cols = [acc, '#ffffff', '#ffb43d', '#5ad1ff', '#ff6b5a'];
  const P = Array.from({ length: 140 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 80, y: innerHeight * .55, vx: (Math.random() - .5) * 14, vy: -Math.random() * 16 - 6, r: Math.random() * 6 + 4, a: Math.random() * 6, va: (Math.random() - .5) * .4, c: cols[Math.floor(Math.random() * cols.length)] }));
  const t0 = performance.now();
  const step = t => { const k = (t - t0) / 1000; x.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of P) { p.vy += .45; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, 1 - k / 2.2); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); }
    if (k < 2.2) requestAnimationFrame(step); else c.remove(); };
  requestAnimationFrame(step);
}


/* =====================================================================
   ЛИЧНОЕ: уровни, замеры, карта мышц, месяц назад, итоги месяца, пауза, темы, Excel
   ===================================================================== */
const LEVELS = [['Новобранец', 0], ['Любитель железа', 100], ['Завсегдатай', 300], ['Качок', 600], ['Машина', 1000], ['Зверь', 1600], ['Танк', 2500], ['Титан', 3700], ['Чемпион зала', 5200], ['Легенда зала', 7000]];
function weeksOkTotal() {
  const need = Math.max(1, Math.ceil((U.profile?.days?.length || 3) * 0.66)); const byW = {};
  for (const d of workoutDates()) { const k = E.weekKey(new Date(d + 'T12:00')); byW[k] = (byW[k] || 0) + 1; }
  return Object.values(byW).filter(n => n >= need).length;
}
/* сколько раз побит личный рекорд — считаем по журналу, поэтому отмена отметки сразу всё возвращает */
function recordStats() {
  const best = {}; let n = 0, hard = false;
  for (const l of U.logs) { if (l.st === 'skip') continue; const v = Math.max(0, ...(l.s || []).map(([w, r]) => w > 0 ? E.epley(w, r) : r));
    if (best[l.ex] != null && v > best[l.ex] * 1.0001) { n++; if (l.f === 'hard') hard = true; }
    best[l.ex] = Math.max(best[l.ex] ?? 0, v); }
  return { n, hard };
}
function xpOf() {
  const logs = U.logs.filter(l => l.st !== 'skip');
  return workoutDates().length * 30 + logs.length * 3 + recordStats().n * 15 + Object.keys(U.ach || {}).length * 25 + (U.goals || []).filter(g => g.doneAt).length * 100 + weeksOkTotal() * 20;
}
function levelOf(xp = xpOf()) {
  let i = 0; while (i < LEVELS.length - 1 && xp >= LEVELS[i + 1][1]) i++;
  const cur = LEVELS[i][1], nxt = LEVELS[i + 1]?.[1];
  return { n: i + 1, name: LEVELS[i][0], xp, next: nxt, prog: nxt ? (xp - cur) / (nxt - cur) : 1 };
}
function checkLevel() {
  const L = levelOf(); if (!U.lvl) { U.lvl = L.n; return; }
  if (L.n > U.lvl) { U.lvl = L.n; setTimeout(() => { confetti(); toast(`⬆️ Уровень ${L.n}: «${L.name}»!`, 3800); }, 600); feedPost('level', `${vb('дорос', 'доросла')} до уровня ${L.n} — «${L.name}» ⬆️`); save(); }
}
function levelBadge(lv) { return lv ? `<span class="lvl" title="${esc(lv.name)}">${lv.n}</span>` : ''; }
function levelPanel() {
  const L = levelOf();
  return `<section class="panel lvlp"><div class="panel-h"><h2 class="h2">Уровень ${L.n} · ${L.name}</h2><b class="muted small">${L.xp} опыта</b></div>
    <div class="bar"><i style="width:${Math.round(L.prog * 100)}%"></i></div>
    <p class="muted small">${L.next ? `До «${LEVELS[L.n][0]}» осталось ${L.next - L.xp} опыта.` : 'Максимальный уровень. Ты легенда.'} Опыт: тренировка +30, упражнение +3, рекорд +15, ачивка +25, цель +100, неделя без пропусков +20.</p></section>`;
}

/* ---- пауза серии ---- */
function inPause(dateStr) { return (U.pauses || []).some(p => dateStr >= p.from && dateStr <= p.to); }
function pauseNow() { const t = E.today(); return (U.pauses || []).find(p => t >= p.from && t <= p.to); }
function openPause() {
  const cur = pauseNow();
  const el = openSheet(`<h2 class="sheet-title">Пауза серии ❄️</h2>
    <p class="muted small">Заболел, уехал, сессия? Поставь паузу — серия недель без пропусков не обнулится, а в компании будет видно, что ты на паузе.</p>
    ${cur ? `<p>Пауза до <b>${fmtDate(cur.to)}</b>.</p><button class="btn primary big" id="pEnd">Я вернулся, снять паузу</button>`
      : `<div class="seg four" id="pW">${[1, 2, 3, 4].map(n => `<button data-w="${n}" class="${n === 1 ? 'on' : ''}">${n} нед.</button>`).join('')}</div><button class="btn primary big" id="pGo">Поставить паузу</button>`}`);
  let wks = 1;
  $('#pW', el)?.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; wks = +b.dataset.w; el.querySelectorAll('#pW button').forEach(x => x.classList.toggle('on', x === b)); });
  $('#pGo', el)?.addEventListener('click', () => { U.pauses = U.pauses || []; U.pauses.push({ from: E.today(), to: E.ymd(new Date(Date.now() + wks * 7 * 864e5)) }); save(); closeSheet(); renderMain(); toast('Пауза включена. Возвращайся!'); });
  $('#pEnd', el)?.addEventListener('click', () => { cur.to = E.ymd(new Date(Date.now() - 864e5)); save(); closeSheet(); renderMain(); toast('С возвращением! 💪'); });
}

/* ---- цвета оформления ---- */
const THEMES = { lime: ['#cdf140', '#141a00', 'Салатовый'], orange: ['#ff9f2e', '#1f1000', 'Оранжевый'], cyan: ['#4fd8ff', '#00161d', 'Голубой'], violet: ['#b48cff', '#140726', 'Фиолетовый'], red: ['#ff5d5d', '#1f0000', 'Красный'], pink: ['#ff7ac6', '#22000f', 'Розовый'] };
function applyTheme() {
  const t = THEMES[U?.theme] || THEMES.lime; const r = document.documentElement.style;
  r.setProperty('--lime', t[0]); r.setProperty('--ink', t[1]);
  const [R, G, B] = t[0].match(/\w\w/g).map(h => parseInt(h, 16)); const dim = `rgba(${R},${G},${B},.14)`; r.setProperty('--lime-dim', dim);
  try { localStorage.setItem('dozhim.theme', JSON.stringify([t[0], t[1], dim])); } catch {}
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', '#000000');
}
function themeRow() { return `<div class="themes">${Object.entries(THEMES).map(([k, t]) => `<button data-theme="${k}" class="${(U.theme || 'lime') === k ? 'on' : ''}" style="--c:${t[0]}" aria-label="${t[2]}"></button>`).join('')}</div>`; }

/* ---- замеры и фото ---- */
const MEAS = [['waist', 'Талия'], ['chest', 'Грудь'], ['hips', 'Бёдра'], ['arm', 'Бицепс']];
function measPanel() {
  const m = U.meas || []; const last = m[m.length - 1], first = m[0];
  const photos = m.filter(x => x.photo);
  return `<section class="panel"><div class="panel-h"><h2 class="h2">Замеры и фото</h2><button class="chip-btn" data-act="newMeas">${ic('plus')} Добавить</button></div>
    ${last ? `<div class="meas">${MEAS.map(([k, n]) => last[k] ? `<div><small>${n}</small><b>${E.fmtW(last[k])}<em>см</em></b>${first !== last && first[k] ? `<i class="${last[k] - first[k] <= 0 ? 'dn' : 'up'}">${last[k] - first[k] > 0 ? '+' : ''}${E.fmtW(Math.round((last[k] - first[k]) * 10) / 10)}</i>` : ''}</div>` : '').join('')}</div>
      <p class="muted small">Последний замер ${fmtDate(last.d)}${first !== last ? `, изменения с ${fmtDate(first.d)}` : ''}. Фото видишь только ты.</p>` : '<p class="muted small">Замеряй талию, грудь, бёдра и бицепс раз в 2–4 недели и делай фото в одной позе и свете — так прогресс видно лучше всего. Фото видишь только ты.</p>'}
    ${photos.length >= 2 ? `<div class="ba"><figure>${photoImg(photos[0].photo)}<figcaption>${fmtDate(photos[0].d)}</figcaption></figure><figure>${photoImg(photos[photos.length - 1].photo)}<figcaption>${fmtDate(photos[photos.length - 1].d)}</figcaption></figure></div>`
      : photos.length === 1 ? `<div class="ba one"><figure>${photoImg(photos[0].photo)}<figcaption>${fmtDate(photos[0].d)}</figcaption></figure></div>` : ''}
  </section>`;
}
function photoImg(ph) { return ph.startsWith('data:') ? `<img src="${ph}" alt="">` : `<img data-media="${esc(ph.slice(2))}" alt="">`; }
function openMeas() {
  let photo = null;
  const el = openSheet(`<h2 class="sheet-title">Новый замер</h2>
    <div class="dur">${MEAS.map(([k, n]) => `<label class="field"><span>${n}, см</span><input data-m="${k}" inputmode="decimal"></label>`).join('')}</div>
    <label class="btn soft">${ic('camera')} <span id="mph">Фото (по желанию)</span><input type="file" accept="image/*" hidden id="mfile"></label>
    <p class="hint">Фото хранится в общей базе, но в приложении его видишь только ты.</p>
    <button class="btn primary big" id="msave">Сохранить</button>`, 'tall');
  $('#mfile', el).addEventListener('change', async ev => { const f = ev.target.files[0]; if (!f) return; try { photo = await compressImage(f, 720, 0.72); $('#mph', el).textContent = 'Фото добавлено ✓'; } catch { toast('Не получилось открыть фото'); } });
  $('#msave', el).addEventListener('click', async () => {
    const x = { d: E.today() }; el.querySelectorAll('[data-m]').forEach(i => { const v = parseFloat(i.value.replace(',', '.')); if (v > 0) x[i.dataset.m] = v; });
    if (Object.keys(x).length < 2 && !photo) return toast('Впиши хотя бы один замер или добавь фото');
    const b = $('#msave', el); b.disabled = true; b.textContent = 'Сохраняю…';
    if (photo) { if (store.remote) { try { x.photo = 'm:' + await store.putMedia(photo); } catch { x.photo = photo; } } else x.photo = photo; }
    U.meas = (U.meas || []).filter(m => m.d !== x.d); U.meas.push(x); U.meas.sort((a, b) => a.d.localeCompare(b.d));
    save(); closeSheet(); renderMain(); toast('Замер сохранён');
  });
}

/* ---- карта мышц ---- */
function muscleStatus() {
  const last = {}, sets = {}; const wk = E.weekKey();
  for (const l of U.logs) { if (l.st === 'skip') continue; if (l.d > E.today()) continue; const e = E.exById[l.ex]; if (!e) continue;
    for (const z of E.zonesOf(e)) {
      if (!last[z] || l.d > last[z]) last[z] = l.d;
      if (l.wk === wk) sets[z] = (sets[z] || 0) + (l.s || []).length;
    } }
  const st = {}; const t = new Date(E.today());
  for (const z of Object.keys(BD.ZONE_NAME)) { const d = last[z] ? Math.round((t - new Date(last[z])) / 864e5) : null; st[z] = { days: d, sets: sets[z] || 0, k: d == null ? 'never' : d <= 2 ? 'load' : d <= 6 ? 'rest' : 'old' }; }
  return st;
}
function musclePanel() {
  const st = muscleStatus();
  return `<section class="panel"><h2 class="h2">Карта мышц</h2>
    <div class="bodies"><figure>${BD.bodySvg('front', st)}<figcaption>Спереди</figcaption></figure><figure>${BD.bodySvg('back', st)}<figcaption>Сзади</figcaption></figure></div>
    <div class="mz-legend"><span><i class="mz-load"></i>Нагружено (1–2 дня)</span><span><i class="mz-rest"></i>Отдохнуло</span><span><i class="mz-old"></i>Давно (7+ дней)</span><span><i class="mz-never"></i>Не трогал</span></div>
    <p class="hint" id="mzInfo">Нажми на мышцу — покажу подробности.</p></section>`;
}

/* ---- я месяц назад и сейчас ---- */
function monthAgoPanel() {
  const t = Date.now(); const now = {}, then = {}, cnt = {};
  const bw = +U.profile?.weight || 75;
  const val = (w, r) => { if (!(r > 0) || r > S.MAX_REPS) return 0; return w > 0 ? E.epley(w, r) : S.e1rm(bw, r); };
  for (const l of U.logs) { if (l.st === 'skip') continue; const age = (t - new Date(l.d + 'T12:00')) / 864e5; const e = E.exById[l.ex]; if (!e) continue;
    for (const [w, r] of l.s || []) { const v = val(w, r); if (!(v > 0)) continue; const rec = { v, w, r };
      if (age <= 30) { if (!now[l.ex] || v > now[l.ex].v) now[l.ex] = rec; cnt[l.ex] = (cnt[l.ex] || 0) + 1; } else if (age <= 75) { if (!then[l.ex] || v > then[l.ex].v) then[l.ex] = rec; } } }
  const ids = Object.keys(now).filter(id => then[id] && then[id].v > 0).sort((a, b) => (cnt[b] || 0) - (cnt[a] || 0)).slice(0, 8);
  const f = x => x.w ? `${E.fmtW(x.w)}×${x.r}` : `${x.r} повт.`;
  return `<section class="panel"><h2 class="h2">Месяц назад → сейчас</h2>
    ${ids.length ? ids.map(id => { const a = then[id], b = now[id]; const pc = a.v > 0 ? Math.round((b.v / a.v - 1) * 100) : 0;
      return `<div class="cmp"><span>${esc(E.exById[id].name)}</span><b>${f(a)} → ${f(b)}</b><i class="${pc > 0 ? 'up' : pc < 0 ? 'dn' : ''}">${pc > 0 ? '+' : ''}${pc}%</i></div>`; }).join('')
      : '<p class="muted small">Сравнение появится, когда у упражнений будут записи и месяц назад, и сейчас.</p>'}</section>`;
}

/* ---- итоги месяца ---- */
const MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
function monthSummary(mk) {
  const logs = U.logs.filter(l => l.st !== 'skip' && l.d.startsWith(mk));
  const ds = [...new Set(logs.map(l => l.d))]; const tons = ds.reduce((a, d) => a + dayTonnage(d), 0) / 1000;
  const cnt = {}; for (const l of logs) cnt[l.ex] = (cnt[l.ex] || 0) + 1; const fav = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
  let best = null; const before = {};
  for (const l of U.logs) if (l.st !== 'skip' && l.d < mk) for (const [w, r] of l.s || []) if (w > 0) before[l.ex] = Math.max(before[l.ex] || 0, E.epley(w, r));
  for (const l of logs) for (const [w, r] of l.s || []) if (w > 0) { const v = E.epley(w, r); const g = before[l.ex] ? v / before[l.ex] - 1 : 0; if (!best || g > best.g || (g === best.g && w > best.w)) best = { ex: l.ex, w, r, g }; }
  return { mk, workouts: ds.length, tons: Math.round(tons * 10) / 10, fav, best, prog: progressPct(mk), name: MONTHS[+mk.slice(5) - 1] };
}
function monthCard(m) {
  return `<div class="mcard"><p class="mcard-k">Итоги: ${m.name}</p>
    <div class="mcard-g"><div><b>${m.workouts}</b><small>${plural(m.workouts, 'тренировка', 'тренировки', 'тренировок')}</small></div><div><b>${E.fmtW(m.tons)}</b><small>тонн поднято</small></div><div><b>${m.prog > 0 ? '+' : ''}${E.fmtW(m.prog)}%</b><small>прогресс</small></div></div>
    ${m.best ? `<p><small>Лучший результат</small>${esc(E.exById[m.best.ex]?.name || '')}: ${E.fmtW(m.best.w)} кг × ${m.best.r}</p>` : ''}
    ${m.fav ? `<p><small>Любимое упражнение</small>${esc(E.exById[m.fav]?.name || '')}</p>` : ''}
    <p class="mcard-f">Дожим · ${esc(U.name)}</p></div>`;
}
function openMonth(mk) {
  const m = monthSummary(mk);
  const el = openSheet(`${monthCard(m)}<button class="btn primary big" id="mShare">${ic('send')} Поделиться картинкой</button>
    ${store.remote ? '<button class="btn ghost" id="mFeed">Отправить в ленту компании</button>' : ''}`);
  $('#mShare', el).addEventListener('click', () => shareMonth(m));
  $('#mFeed', el)?.addEventListener('click', () => { feedPost('month', `подвёл итоги месяца (${m.name})`, { month: monthPub(m) }); closeSheet(); toast('Отправил в ленту'); });
}
function monthPub(m) { return { name: m.name, workouts: m.workouts, tons: m.tons, prog: m.prog, best: m.best ? `${E.exById[m.best.ex]?.name}: ${E.fmtW(m.best.w)} кг × ${m.best.r}` : '', fav: m.fav ? E.exById[m.fav]?.name : '' }; }
async function shareMonth(m) {
  const W = 1080, H = 1920; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const acc = getComputedStyle(document.documentElement).getPropertyValue('--lime').trim() || '#cdf140';
  const fnt = (w, s) => `${w} ${s}px Unbounded, -apple-system, Helvetica, Arial, sans-serif`;
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  x.strokeStyle = acc; x.lineWidth = 36; x.beginPath(); x.arc(W - 140, 260, 150, -Math.PI / 2, Math.PI * 1.25); x.stroke();
  x.fillStyle = acc; x.font = fnt(600, 48); x.fillText('Итоги месяца', 90, 200);
  x.fillStyle = '#fff'; x.font = fnt(800, 130); x.fillText(m.name[0].toUpperCase() + m.name.slice(1), 90, 360);
  const big = (v, label, y) => { x.fillStyle = acc; x.font = fnt(800, 200); x.fillText(v, 90, y); x.fillStyle = '#8e9189'; x.font = fnt(500, 46); x.fillText(label, 90, y + 70); };
  big(String(m.workouts), plural(m.workouts, 'тренировка', 'тренировки', 'тренировок'), 700);
  big(E.fmtW(m.tons) + ' т', 'поднято за месяц', 1020);
  big((m.prog > 0 ? '+' : '') + E.fmtW(m.prog) + '%', 'рост результатов', 1340);
  x.fillStyle = '#fff'; x.font = fnt(500, 40);
  if (m.best) x.fillText(`Лучшее: ${E.exById[m.best.ex]?.name}`.slice(0, 40), 90, 1560), x.fillText(`${E.fmtW(m.best.w)} кг × ${m.best.r}`, 90, 1620);
  x.fillStyle = '#8e9189'; x.font = fnt(600, 40); x.fillText(`Дожим · ${U.name}`, 90, 1800);
  const blob = await new Promise(r => c.toBlob(r, 'image/png')); const file = new File([blob], `dozhim-${m.mk}.png`, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Итоги месяца' }); return; } catch { return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); toast('Картинка сохранена');
}
function monthPanel() {
  const cur = monthKey(); const pm = monthKey(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 15));
  const hasPm = U.logs.some(l => l.d.startsWith(pm) && l.st !== 'skip');
  return `<section class="panel"><h2 class="h2">Итоги месяца</h2><div class="mbtns">
    <button class="btn soft" data-month="${cur}">${MONTHS[+cur.slice(5) - 1]} (пока)</button>${hasPm ? `<button class="btn soft" data-month="${pm}">${MONTHS[+pm.slice(5) - 1]}</button>` : ''}</div>
    <p class="hint">Красивая карточка: тренировки, тонны, лучший результат. Можно отправить в сторис или чат. 1-го числа итоги прошлого месяца сами появятся в ленте.</p></section>`;
}
function autoMonthPost() {
  const pm = monthKey(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 15)); U.monthPosted = U.monthPosted || {};
  if (U.monthPosted[pm] || !store.remote) return; const m = monthSummary(pm); U.monthPosted[pm] = 1; save();
  if (m.workouts > 0) feedPost('month', `подвёл итоги месяца (${m.name})`, { month: monthPub(m) });
}

/* ---- выгрузка в Excel (.xlsx без библиотек) ---- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b) { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function zip(files) {
  const enc = new TextEncoder(); const parts = [], central = []; let off = 0;
  for (const [name, text] of files) {
    const nb = enc.encode(name), data = enc.encode(text), crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nb.length, true);
    parts.push(new Uint8Array(h.buffer), nb, data);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nb.length, true); c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), nb); off += 30 + nb.length + data.length;
  }
  const csize = central.reduce((a, b) => a + b.length, 0);
  const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
function xlsx(sheets) {
  const x = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const col = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  const sheetXml = rows => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows.map((r, ri) => `<row r="${ri + 1}">${r.map((v, ci) => v === '' || v == null ? '' : typeof v === 'number' ? `<c r="${col(ci)}${ri + 1}"${ri === 0 ? ' s="1"' : ''}><v>${v}</v></c>` : `<c r="${col(ci)}${ri + 1}" t="inlineStr"${ri === 0 ? ' s="1"' : ''}><is><t>${x(v)}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`;
  const files = [
    ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map(([n], i) => `<sheet name="${x(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>`],
    ...sheets.map(([, rows], i) => [`xl/worksheets/sheet${i + 1}.xml`, sheetXml(rows)]),
  ];
  return zip(files);
}
async function exportExcel() {
  const feelT = { easy: 'легко', ok: 'нормально', hard: 'тяжело' }; const stT = { done: 'сделал', part: 'не всё', skip: 'пропуск' };
  const j = [['Дата', 'Упражнение', 'Группа мышц', 'Подход', 'Вес, кг', 'Повторы', 'Статус', 'Ощущение']];
  for (const l of U.logs) { const e = E.exById[l.ex]; const base = [l.d, e?.name || l.ex, E.GROUPS[e?.g] || '']; if (!(l.s || []).length) j.push([...base, '', '', '', stT[l.st] || '', '']);
    (l.s || []).forEach(([w, r], k) => j.push([...base, k + 1, w || 0, r, stT[l.st] || '', l.rir != null ? `в запасе ${l.rir}` : feelT[l.f] || ''])); }
  const recs = {}; for (const l of U.logs) if (l.st !== 'skip') for (const [w, r] of l.s || []) { const v = w > 0 ? E.epley(w, r) : r; if (!recs[l.ex] || v > recs[l.ex].v) recs[l.ex] = { v, w, r, d: l.d }; }
  const rr = [['Упражнение', 'Лучший вес, кг', 'Повторы', 'Расчётный максимум, кг', 'Дата']]; for (const [id, x] of Object.entries(recs)) rr.push([E.exById[id]?.name || id, x.w || 0, x.r, x.w ? Math.round(x.v * 10) / 10 : '', x.d]);
  const bw = [['Дата', 'Вес, кг'], ...(U.body || []).map(b => [b.d, b.w])];
  const ms = [['Дата', 'Талия', 'Грудь', 'Бёдра', 'Бицепс'], ...(U.meas || []).map(m => [m.d, m.waist || '', m.chest || '', m.hips || '', m.arm || ''])];
  const blob = xlsx([['Журнал', j], ['Рекорды', rr], ['Вес тела', bw], ['Замеры', ms]]);
  const file = new File([blob], `dozhim-${E.today()}.xlsx`, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Журнал тренировок' }); return; } catch { return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.append(a); a.click(); a.remove(); toast('Файл сохранён');
}


/* =====================================================================
   КОМПАНИЯ: посты с фото, сводка недели, челленджи, Зал славы, напарник, сравнение, статус, очистка чата
   ===================================================================== */
function monthCardPub(m) {
  return `<p class="mcard-k">Итоги: ${esc(m.name)}</p><div class="mcard-g"><div><b>${m.workouts}</b><small>${plural(m.workouts, 'тренировка', 'тренировки', 'тренировок')}</small></div><div><b>${E.fmtW(m.tons)}</b><small>тонн</small></div><div><b>${m.prog > 0 ? '+' : ''}${E.fmtW(m.prog)}%</b><small>прогресс</small></div></div>${m.best ? `<p><small>Лучшее</small>${esc(m.best)}</p>` : ''}`;
}
function openPost() {
  let photo = null;
  const el = openSheet(`<h2 class="sheet-title">Пост в ленту</h2>
    <label class="field"><span>Текст</span><textarea id="pTxt" rows="3" maxlength="300" placeholder="Сегодня ноги. Еле дошёл до машины 😅"></textarea></label>
    <label class="btn soft">${ic('camera')} <span id="pPh">Добавить фото</span><input type="file" accept="image/*" hidden id="pFile"></label>
    <div id="pPrev"></div>
    <button class="btn primary big" id="pGo">Опубликовать</button>`, 'tall');
  $('#pFile', el).addEventListener('change', async ev => { const f = ev.target.files[0]; if (!f) return; try { photo = await compressImage(f, 900, 0.72); $('#pPrev', el).innerHTML = `<img class="pprev" src="${photo}">`; $('#pPh', el).textContent = 'Другое фото'; } catch { toast('Не получилось открыть фото'); } });
  $('#pGo', el).addEventListener('click', async () => {
    const text = $('#pTxt', el).value.trim(); if (!text && !photo) return toast('Напиши текст или добавь фото');
    const b = $('#pGo', el); b.disabled = true; b.textContent = 'Публикую…';
    try { const extra = {}; if (photo) extra.photo = await store.putMedia(photo); await store.post('feed', { type: 'photo', text: text || 'поделился фото', reactions: {}, comments: [], ...extra }); closeSheet(); toast('Опубликовано'); }
    catch { b.disabled = false; b.textContent = 'Опубликовать'; toast('Не получилось. Проверь интернет.'); }
  });
}
/* сводка прошлой недели — один пост на всю компанию */
function weeklyPost(list) {
  const pd = new Date(); pd.setDate(pd.getDate() - 7); const pwk = E.weekKey(pd);
  if (ui.weeklyTried === pwk || !list.length) return; ui.weeklyTried = pwk;
  const val = f => { const s = f.stats || {}; if (s.pwk === pwk) return [s.pwWorkouts || 0, s.pwTon || 0]; if (s.wk === pwk) return [s.wkWorkouts || 0, s.wkTon || 0]; return null; };
  const rows = list.map(f => ({ f, v: val(f) })).filter(x => x.v && x.v[0] > 0).sort((a, b) => b.v[0] - a.v[0] || b.v[1] - a.v[1]);
  if (!rows.length) return;
  const total = rows.reduce((a, x) => a + x.v[0], 0); const top = rows.slice().sort((a, b) => b.v[1] - a.v[1])[0];
  const mon = E.dateOfDay(pwk, 0), sun = E.dateOfDay(pwk, 6);
  const text = `за ${mon.getDate()}–${sun.toLocaleDateString('ru', { day: 'numeric', month: 'long' })}: всего ${total} ${plural(total, 'тренировка', 'тренировки', 'тренировок')}.${top.v[1] ? ` Больше всех поднял(а) ${top.f.name}: ${E.fmtW(Math.round(top.v[1] / 100) / 10)} т.` : ''}`;
  store.postOnce('feed', 'week-' + pwk, { type: 'weekly', name: 'Сводка недели', text, rows: rows.map(x => ({ n: x.f.name, w: x.v[0] })), reactions: {}, comments: [] }).catch(() => {});
}
/* челленджи */
function chalValue(c) {
  let v = 0; for (const l of U.logs) { if (l.st === 'skip' || l.d < c.from || l.d > c.to) continue;
    if (c.type === 'reps' && l.ex === c.ex) for (const [, r] of l.s || []) v += r || 0;
    if (c.type === 'ton') for (const [w, r] of l.s || []) v += setKg(l, w) * (r || 0); }
  if (c.type === 'workouts') v = workoutDates().filter(d => d >= c.from && d <= c.to).length;
  return Math.round(v);
}
const chalUnit = c => c.type === 'reps' ? 'повт.' : c.type === 'ton' ? 'кг' : 'тренировок';
async function renderChallenges(box, list) {
  let chals = []; try { chals = await store.remote.listCol('chal'); } catch { box.innerHTML = '<p class="err">Не удалось загрузить вызовы. Если сайт только что обновили — проверь правила Firebase.</p>'; return; }
  const t = E.today(); chals = chals.filter(c => c.to >= E.ymd(new Date(Date.now() - 14 * 864e5))).sort((a, b) => b.at - a.at);
  // свой вклад считаем сами и публикуем
  U.chalDefs = chals.map(({ id, type, ex, from, to }) => ({ id, type, ex, from, to }));
  const mine = {}; for (const c of chals) mine[c.id] = chalValue(c);
  if (JSON.stringify(mine) !== JSON.stringify(U.chalVals || {})) { U.chalVals = mine; save(); }
  box.innerHTML = `<button class="btn primary newpost" data-act="newChal">${ic('plus')} Новый вызов компании</button>` + (chals.length ? chals.map(c => {
    const parts = list.map(f => ({ f, v: f.slug === store.me ? mine[c.id] : (f.chal?.[c.id] || 0) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
    const total = parts.reduce((a, x) => a + x.v, 0); const pct = Math.min(1, total / c.target); const done = total >= c.target; const over = c.to < t;
    if (done) store.postOnce('feed', 'chal-' + c.id, { type: 'chal', name: 'Вызов выполнен', text: `компания закрыла вызов «${c.title}»: ${total.toLocaleString('ru')} из ${c.target.toLocaleString('ru')} ${chalUnit(c)} 🏆`, reactions: {}, comments: [] }).catch(() => {});
    return `<article class="chal ${done ? 'done' : over ? 'over' : ''}"><div class="chal-h"><b>${esc(c.title)}</b><small>${done ? 'Выполнено 🏆' : over ? 'Время вышло' : `до ${fmtDate(c.to)}`}</small></div>
      <div class="chal-n"><b>${total.toLocaleString('ru')}</b> из ${c.target.toLocaleString('ru')} ${chalUnit(c)}</div>
      <div class="bar"><i style="width:${Math.round(pct * 100)}%"></i></div>
      <div class="chal-p">${parts.length ? parts.map(x => `<p>${avaHtml(x.f, 'sm')}<span>${esc(x.f.name)}</span><b>${x.v.toLocaleString('ru')}</b></p>`).join('') : '<p class="muted small">Пока никто не начал.</p>'}</div>
      <p class="muted small">Придумал(а) ${esc(c.name)}</p></article>`;
  }).join('') : '<p class="muted">Вызов — общая цель на всех: например, 1000 отжиманий за неделю. Каждый вносит свой вклад обычными тренировками.</p>');
}
function openChal() {
  let type = 'reps', ex = 'Pushups', days = 7;
  const draw = () => openSheet(`<h2 class="sheet-title">Новый вызов</h2>
    <div class="seg three" id="ct">${[['reps', 'Повторы'], ['ton', 'Тоннаж'], ['workouts', 'Тренировки']].map(([v, n]) => `<button data-t="${v}" class="${type === v ? 'on' : ''}">${n}</button>`).join('')}</div>
    ${type === 'reps' ? `<button class="btn soft" id="cex">${ic('dumbbell')} ${esc(E.exById[ex]?.name || 'Выбрать упражнение')}</button>` : ''}
    <label class="field"><span>Цель на всех (${type === 'reps' ? 'повторов' : type === 'ton' ? 'кг' : 'тренировок'})</span><input id="ctg" inputmode="numeric" value="${type === 'reps' ? 1000 : type === 'ton' ? 50000 : 20}"></label>
    <div class="seg three" id="cd">${[[7, 'Неделя'], [14, '2 недели'], [30, 'Месяц']].map(([v, n]) => `<button data-d="${v}" class="${days === v ? 'on' : ''}">${n}</button>`).join('')}</div>
    <p class="hint">Считается всё, что каждый отметит в тренировках за это время, начиная с сегодня.</p>
    <button class="btn primary big" id="cgo">Бросить вызов</button>`, 'tall', true);
  const bind = el => {
    $('#ct', el).addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; type = b.dataset.t; bind(draw()); });
    $('#cd', el).addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; days = +b.dataset.d; el.querySelectorAll('#cd button').forEach(x => x.classList.toggle('on', x === b)); });
    $('#cex', el)?.addEventListener('click', () => openPicker({ mode: 'select', title: 'Упражнение для вызова', cb: id => { ex = id; bind(draw()); } }));
    $('#cgo', el).addEventListener('click', async () => {
      const target = parseInt($('#ctg', el).value); if (!(target > 0)) return toast('Впиши цель числом');
      const unit = type === 'reps' ? '' : type === 'ton' ? ' кг' : ' тренировок';
      const title = type === 'reps' ? `${target.toLocaleString('ru')} × ${E.exById[ex].name.toLowerCase()}` : type === 'ton' ? `${(target / 1000).toLocaleString('ru')} тонн на всех` : `${target}${unit} на всех`;
      const c = { title, type, target, from: E.today(), to: E.ymd(new Date(Date.now() + (days - 1) * 864e5)), ...(type === 'reps' ? { ex } : {}) };
      try { await store.post('chal', c); await store.post('feed', { type: 'chal', text: `${vb('бросил', 'бросила')} вызов компании: «${title}» за ${days === 7 ? 'неделю' : days === 14 ? '2 недели' : 'месяц'} 💥`, reactions: {}, comments: [] }); closeSheet(); loadCompany(); toast('Вызов брошен!'); }
      catch { toast('Не получилось. Проверь интернет и правила Firebase.'); }
    });
  };
  bind(draw());
}
/* Зал славы */
function fameHtml(list) {
  const cards = []; const best = (arr, f) => arr.filter(x => f(x) > 0).sort((a, b) => f(b) - f(a))[0];
  let heavy = null; for (const f of list) for (const [id, r] of Object.entries(f.records || {})) if (r.w > 0 && (!heavy || r.w > heavy.r.w)) heavy = { f, id, r };
  if (heavy) cards.push(['🏋️', 'Самый тяжёлый вес', heavy.f, `${E.fmtW(heavy.r.w)} кг`, `${E.exById[heavy.id]?.name || ''}, ${fmtDate(heavy.r.d)}`]);
  for (const [id, t] of [['Barbell_Bench_Press_-_Medium_Grip', 'Жим лёжа'], ['Barbell_Squat', 'Присед'], ['Barbell_Deadlift', 'Становая']]) {
    const x = best(list, f => f.records?.[id]?.w || 0); if (x) cards.push(['👑', t, x, `${E.fmtW(x.records[id].w)} кг × ${x.records[id].r}`, fmtDate(x.records[id].d)]);
  }
  const ton = best(list, f => f.stats?.maxTon || 0); if (ton) cards.push(['🧱', 'Тоннаж за тренировку', ton, `${E.fmtW(Math.round(ton.stats.maxTon / 100) / 10)} т`, 'больше всех за один день']);
  const str = best(list, f => f.stats?.maxStreak || 0); if (str) cards.push(['🔥', 'Самая длинная серия', str, `${str.stats.maxStreak} нед.`, 'подряд без пропусков']);
  const wo = best(list, f => f.workouts || 0); if (wo) cards.push(['📅', 'Больше всех тренировок', wo, `${wo.workouts}`, 'за всё время']);
  const ac = best(list, f => Object.keys(f.ach || {}).length); if (ac) cards.push(['🏆', 'Коллекционер ачивок', ac, `${Object.keys(ac.ach).length}`, `из ${ACH.length}`]);
  const lv = best(list, f => f.level?.n || 0); if (lv) cards.push(['⬆️', 'Высший уровень', lv, `${lv.level.n}`, lv.level.name]);
  return cards.length ? `<div class="fame">${cards.map(([em, t, f, v, sub]) => `<button class="fame-c" data-friend="${esc(f.slug)}"><span class="fame-em">${em}</span><small>${t}</small><b>${v}</b><span class="fame-who">${avaHtml(f, 'sm')}${esc(f.name)}</span><small>${esc(sub)}</small></button>`).join('')}</div>` : '<p class="muted">Здесь появятся рекорды компании за всё время.</p>';
}
/* напарник */
async function openPartner() {
  let list = ui.friends; if (!list) { try { list = ui.friends = await store.friends(); } catch { return toast('Нет связи с базой'); } }
  const others = list.filter(f => f.slug !== store.me);
  const el = openSheet(`<h2 class="sheet-title">Тренируемся вместе</h2>
    <p class="muted small">Выбери напарника. Вы будете видеть сегодняшние подходы друг друга, а в конце получите ачивку «Напарники».</p>
    ${others.length ? others.map(f => `<button class="prow" data-p="${esc(f.slug)}">${avaHtml(f, 'sm')}<span>${esc(f.name)}<small>${isLive(f) ? 'сейчас в зале' : f.lastAt ? 'тренировался ' + relDay(f.lastAt) : ''}</small></span>${ic('chev')}</button>`).join('') : '<p class="muted">В компании пока никого нет.</p>'}
    ${U.partner?.d === E.today() ? '<button class="btn ghost" id="pOff">Тренируюсь один</button>' : ''}`);
  el.addEventListener('click', ev => { const b = ev.target.closest('[data-p]'); if (!b) return; const f = others.find(x => x.slug === b.dataset.p); U.partner = { slug: f.slug, name: f.name, d: E.today() }; save(); closeSheet(); renderMain(); toast(`Тренируешься с ${f.name}. Попроси выбрать тебя в ответ!`); });
  $('#pOff', el)?.addEventListener('click', () => { U.partner = null; save(); closeSheet(); renderMain(); });
}
function partnerPanel() {
  const p = U.partner; if (!p || p.d !== E.today() || ui.day !== E.dayIdx()) return '';
  return `<section class="panel partner" id="partnerBox"><div class="panel-h"><h2 class="h2">🤝 С тобой: ${esc(p.name)}</h2><button class="chip-btn" data-act="partnerRefresh">Обновить</button></div><div id="partnerList"><p class="muted small">Загружаю…</p></div></section>`;
}
async function loadPartner() {
  const box = $('#partnerList'); if (!box || !U.partner) return;
  try {
    const list = ui.friends = await store.friends(); ui.friendsAt = Date.now(); const f = list.find(x => x.slug === U.partner.slug); if (!f) { box.innerHTML = '<p class="muted small">Напарник не найден.</p>'; return; }
    const ls = (f.recent || []).filter(l => l.d === E.today()); const mutual = f.partner?.slug === store.me && f.partner?.d === E.today();
    box.innerHTML = (mutual ? '' : `<p class="hint">${esc(f.name)} ещё не выбрал(а) тебя напарником — попроси нажать «Вместе» у себя.</p>`) + (ls.length ? ls.map(l => `<p class="fday-l"><span>${esc(E.exById[l.ex]?.name || l.ex)}</span><b>${l.s.map(([w, r]) => w ? `${E.fmtW(w)}×${r}` : r).join(', ')}</b></p>`).join('') : `<p class="muted small">${esc(f.name)} сегодня ещё ничего не отметил(а).</p>`);
    if (mutual && ls.length && workoutDates().includes(E.today())) checkAch({ give: ['pair'] });
  } catch { box.innerHTML = '<p class="muted small">Нет связи с базой.</p>'; }
}
/* сравнение с другом */
function compareHtml(f) {
  const me = (ui.friends || []).find(x => x.slug === store.me); if (!me || f.slug === store.me) return '';
  const A = strengthOf(me), B = strengthOf(f); const a = A.groups, b = B.groups;
  const common = Object.keys(me.records || {}).filter(id => f.records?.[id]).slice(0, 12);
  const sc = r => r.w > 0 ? E.epley(r.w, r.r) : r.r;
  return `<section class="panel"><h2 class="h2">Ты и ${esc(f.name)}</h2>
    <p class="hint">Уровень по нормам для веса и пола каждого. Нажми на мышцу — покажу, по какому упражнению. <button class="link" data-act="idxHelp">Подробнее</button></p>
    <div class="vs-legend"><span><i class="me"></i>Ты</span><span><i class="th"></i>${esc(f.name)}</span></div>
    <div class="vs">${S.RGROUPS.map(g => { const x = a[g]?.s || 0, y = b[g]?.s || 0;
      const src = (q, who) => q ? `${who}: ${E.exById[q.id]?.name} ${setTxt(q.rec)} — ${tierTxt(q.s)}` : `${who}: нет базовых упражнений`;
      return `<div data-vsinfo="${esc(S.RGROUP_NAME[g] + '. ' + src(a[g], 'Ты') + '. ' + src(b[g], f.name) + '.')}"><span>${S.RGROUP_NAME[g]}</span><i class="me" style="width:${x / 6 * 100}%"></i><i class="th" style="width:${y / 6 * 100}%"></i><b>${x ? tierTxt(x, true) : '—'} : ${y ? tierTxt(y, true) : '—'}</b></div>`; }).join('')}</div>
    <p class="hint" id="vsInfo"></p>
    ${common.length ? `<p class="sub">Общие упражнения</p>${common.map(id => { const x = me.records[id], y = f.records[id]; const w = sc(x) >= sc(y);
      return `<div class="cmp"><span>${esc(E.exById[id]?.name || id)}</span><b class="${w ? 'up' : ''}">${x.w ? E.fmtW(x.w) + '×' + x.r : x.r}</b><b class="${!w ? 'up' : ''}">${y.w ? E.fmtW(y.w) + '×' + y.r : y.r}</b></div>`; }).join('')}` : '<p class="muted small">Пока нет общих упражнений.</p>'}
  </section>`;
}
/* статус в профиле */
function openStatus() {
  const p = U.profile; let fav = p.favEx || '';
  const el = openSheet(`<h2 class="sheet-title">Мой профиль для друзей</h2>
    <label class="field"><span>Статус</span><input id="stTxt" maxlength="40" value="${esc(p.status || '')}" placeholder="на массе, сушусь до лета…"></label>
    <div class="chips">${['на массе 🍗', 'сушусь до лета ☀️', 'иду на рекорд', 'восстанавливаюсь', 'просто кайфую'].map(t => `<button data-s="${t}">${t}</button>`).join('')}</div>
    <p class="sub">Любимое упражнение</p><button class="btn soft" id="stFav">${ic('dumbbell')} ${esc(E.exById[fav]?.name || (topEx() ? E.exById[topEx()]?.name + ' (чаще всего)' : 'Выбрать'))}</button>
    <button class="btn primary big" id="stSave">Сохранить</button>`, 'tall', true);
  el.addEventListener('click', ev => { const b = ev.target.closest('[data-s]'); if (b) $('#stTxt', el).value = b.dataset.s; });
  $('#stFav', el).addEventListener('click', () => { const keep = $('#stTxt', el).value; openPicker({ mode: 'select', title: 'Любимое упражнение', cb: id => { p.favEx = id; p.status = keep; save(); openStatus(); } }); });
  $('#stSave', el).addEventListener('click', () => { p.status = $('#stTxt', el).value.trim(); save(); closeSheet(); renderMain(); toast('Профиль обновлён'); });
}
function openIdxHelp() {
  const p = U.profile; const kg = p.weight ? Math.round(p.weight / 5) * 5 : 80; const me = { sex: p.sex, weight: kg, age: 30 };
  const t = S.thresholds(S.controlOf('Barbell_Bench_Press_-_Medium_Grip'), me).map(v => Math.round(v));
  const ex = Math.round((t[2] + t[3]) / 2 / 2.5) * 2.5; const reps = 5; const w = Math.round(S.weightFor(ex, reps) / 2.5) * 2.5; const sc = S.liftScore('Barbell_Bench_Press_-_Medium_Grip', me, w, reps); const tr = S.tierOf(sc.s);
  const sv = S.tierOf(S.liftScore('Barbell_Bench_Press_-_Medium_Grip', { sex: 'm', weight: 70 }, 100, 1).s), mx = S.tierOf(S.liftScore('Barbell_Bench_Press_-_Medium_Grip', { sex: 'm', weight: 90 }, 100, 1).s);
  openSheet(`<h2 class="sheet-title">Как считается сила</h2>
    <div class="explain">
      <p><b>Один вопрос:</b> насколько ты силён для своего веса, пола и возраста?</p>
      <p><b>1. Максимум на 1 раз.</b> Из твоего лучшего подхода считаю, сколько ты поднял бы на один раз (среднее двух известных формул — Эпли и Бжицки). Подходы больше чем на 12 повторов не берём: там формулы врут.</p>
      <p><b>2. Сравнение с нормой.</b> Нормы — из открытой базы Strength Level, это результаты миллионов тренирующихся. Таблица своя для каждого веса тела, отдельно для парней и девушек. После 40 лет нормы немного ниже.</p>
      <div class="scale five">${S.TIERS.map((n, i) => `<span class="t${i}"><b>${n}</b>${['сильнее 5%', 'сильнее 20%', 'сильнее половины', 'сильнее 80%', 'сильнее 95%'][i]}</span>`).join('')}</div>
      <p><b>Пример для ${p.sex === 'f' ? 'девушки' : 'парня'} ${kg} кг, жим лёжа:</b> ${S.TIERS.map((n, i) => `${n.toLowerCase()} — от ${t[i]} кг`).join(', ')}. Жмёшь ${E.fmtW(w)} кг на ${reps} раз ≈ ${Math.round(sc.v)} кг на один раз → <b>${tr.name}</b>, ${tr.pct}% пути до уровня «${tr.next}».</p>
      <p><b>Почему честно.</b> Тяжёлый человек поднимает больше килограммов, но меньше на кило своего веса. Два парня жмут по 100 кг: при весе 70 кг это «${sv.name}», при весе 90 кг — «${mx.name}». Поэтому сравниваем уровни, а не килограммы. Вес и возраст видит только твоя компания по коду — в открытый интернет они не попадают.</p>
      <p><b>Что считается.</b> Около 60 базовых упражнений, у которых есть нормы: жимы, приседы, тяги, подтягивания, отжимания, брусья, бицепс, французский жим и т.п. Тренажёры и блоки в оценку не идут — у них в каждом зале своя шкала. Их прогресс виден во вкладке «Прогресс».</p>
      <p><b>Группа мышц</b> — по лучшему упражнению на неё. <b>«Всё тело»</b> — среднее по группам, где есть результаты (нужно хотя бы 3 из 6).</p>
      <p><b>Веса в тренировках</b> подбираются по тем же нормам: для первого раза — с запасом, дальше по твоим реальным подходам.</p>
      <p><b>Важно:</b> обновляй вес тела раз в месяц на экране «Прогресс» — от него зависят нормы.</p>
    </div>`, 'tall');
}
/* вклад в вызовы пересчитываем после каждой тренировки, список вызовов — при входе */
function updChalVals() { if (!U.chalDefs?.length) return; const v = {}; for (const c of U.chalDefs) v[c.id] = chalValue(c); U.chalVals = v; }
async function refreshChal() {
  if (!store.remote || !U?.profile) return;
  try { const t = E.ymd(new Date(Date.now() - 14 * 864e5)); const cs = (await store.remote.listCol('chal')).filter(c => c.to >= t);
    U.chalDefs = cs.map(({ id, type, ex, from, to }) => ({ id, type, ex, from, to })); const before = JSON.stringify(U.chalVals || {}); updChalVals();
    if (JSON.stringify(U.chalVals || {}) !== before) save(); } catch {}
}
/* чат: удаляем сообщения старше 3 дней */
function cleanChat() { if (!store.remote || ui.chatCleaned) return; ui.chatCleaned = 1; store.remote.delOld('chat', Date.now() - 3 * 864e5).catch(() => {}); }

/* ---------- старт ---------- */
(async function boot() {
  splash();
  await store.init();
  U = store.user; if (U) { normalizeUser(); firstAch(); watchChat(); refreshChal(); }
  store.onSync = ok => { if (!ok) toast('Нет связи с базой. Сохранил на телефоне, отправлю позже.'); };
  if (!U) renderLogin(); else renderMain();
  // приложение готово — убираем заставку, чтобы не было чёрного экрана после неё
  if (splashClose) { splashClose(); splashClose = null; }
  // вернулся в приложение — если с «Ещё нет» прошло 10 минут, спросим снова
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') setTimeout(maybeAskLeave, 500);
  });
  app.addEventListener('change', ev => {
    if (ev.target?.id === 'impFile') { const f = ev.target.files?.[0]; if (f) importData(f); }
  });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
