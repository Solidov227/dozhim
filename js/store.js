/* Хранилище: локально (localStorage) + общая база друзей (Firebase Firestore), если она настроена.
   Без настроенной базы всё работает на одном телефоне, вкладка «Друзья» просит подключить базу. */
const LS_KEY = 'dozhim.v1';
const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';

export function slugify(name) {
  return name.trim().toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, '-').replace(/[^a-zа-я0-9\-_]/g, '').slice(0, 40);
}
export async function pinHash(slug, pin) {
  const txt = `dozhim|${slug}|${pin}`;
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  } catch { let h = 0; for (const c of txt) h = (h * 31 + c.charCodeAt(0)) | 0; return 'x' + (h >>> 0).toString(16); }
}

function readLS() { try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; } catch { return {}; } }
function writeLS(v) { try { localStorage.setItem(LS_KEY, JSON.stringify(v)); } catch (e) { console.warn('localStorage', e); } }

/* Слияние с копией из общей базы: два устройства под одним именем не должны затирать друг друга.
   Свои (более свежие) записи главнее; чужие добавляем — журнал, недели, подходы, замеры. */
function mergeInto(remote, local) {
  if (!remote) return local;
  const key = l => `${l.d}|${l.wk}|${l.day}|${l.slot}|${l.ex}|${l.t || 0}`;
  if (Array.isArray(remote.logs) && remote.logs.length) {
    const m = new Map();
    for (const l of remote.logs) m.set(key(l), l);
    for (const l of local.logs || []) m.set(key(l), l);
    local.logs = [...m.values()].sort((a, b) => (a.d || '').localeCompare(b.d || '') || (a.t || 0) - (b.t || 0));
  }
  if (remote.weeks) {
    const weeks = { ...remote.weeks };
    for (const [k, w] of Object.entries(local.weeks || {})) {
      const rw = weeks[k]; if (!rw) { weeks[k] = w; continue; }
      const res = { ...(rw.res || {}) };
      for (const [d, o] of Object.entries(w.res || {})) res[d] = { ...(res[d] || {}), ...o };
      weeks[k] = { ...rw, ...w, res };
    }
    local.weeks = weeks;
  }
  if (remote.exs) {
    const exs = { ...remote.exs };
    for (const [id, s] of Object.entries(local.exs || {})) {
      const r = exs[id];
      if (!r) { exs[id] = s; continue; }
      const best = Math.max(r.best || 0, s.best || 0);
      exs[id] = (s.n || 0) >= (r.n || 0) ? { ...r, ...s, best } : { ...s, ...r, best };
    }
    local.exs = exs;
  }
  if (remote.body) { const m = new Map(); for (const b of [...remote.body, ...(local.body || [])]) m.set(b.d, b); local.body = [...m.values()].sort((a, b) => a.d.localeCompare(b.d)); }
  if (remote.meas) { const m = new Map(); for (const x of [...remote.meas, ...(local.meas || [])]) m.set(x.id || x.d, x); local.meas = [...m.values()]; }
  if (remote.ach) local.ach = { ...remote.ach, ...(local.ach || {}) };
  if (remote.goals) { const m = new Map(); for (const g of [...remote.goals, ...(local.goals || [])]) m.set(g.id, { ...(m.get(g.id) || {}), ...g }); local.goals = [...m.values()]; }
  if (remote.custom) local.custom = { ...remote.custom, ...(local.custom || {}) };
  return local;
}

/* ---------- удалённые адаптеры ---------- */
async function firebaseRemote(cfg, getTeam) {
  const [{ initializeApp }, fs] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-firestore.js')]);
  const app = initializeApp(cfg); const db = fs.getFirestore(app);
  // Firestore не умеет массивы внутри массивов, поэтому данные храним одной JSON-строкой
  const pack = (o, extra) => ({ ...extra, json: JSON.stringify(o) });
  const unpack = d => { try { return JSON.parse(d.json); } catch { return null; } };
  return {
    kind: 'firebase',
    // все данные лежат внутри teams/<код компании>/… — без верного кода правила Firebase ничего не отдают
    needsTeam: true,
    async get(slug) { const s = await fs.getDoc(fs.doc(db, 'teams', getTeam(), 'users', slug)); return s.exists() ? unpack(s.data()) : null; },
    async put(slug, full, pub) {
      await fs.setDoc(fs.doc(db, 'teams', getTeam(), 'users', slug), pack(full, { pin: full.pin, name: full.name, updatedAt: full.updatedAt }));
      await fs.setDoc(fs.doc(db, 'teams', getTeam(), 'pub', slug), pack(pub, { pin: full.pin, name: pub.name, updatedAt: pub.updatedAt }));
    },
    async list() { const q = await fs.getDocs(fs.collection(db, 'teams', getTeam(), 'pub')); return q.docs.map(d => ({ slug: d.id, ...unpack(d.data()) })); },
    async putMedia(id, data, by, pin) { await fs.setDoc(fs.doc(db, 'teams', getTeam(), 'media', id), { by, pin, data }); },
    async getMedia(id) { const s = await fs.getDoc(fs.doc(db, 'teams', getTeam(), 'media', id)); return s.exists() ? s.data().data : null; },
    // лента и чат: обычные поля (без вложенных массивов), обновления — только реакции и комментарии
    async add(col, id, doc) { await fs.setDoc(fs.doc(db, 'teams', getTeam(), col, id), doc); },
    async react(id, slug, emoji) { await fs.updateDoc(fs.doc(db, 'teams', getTeam(), 'feed', id), { ['reactions.' + slug]: emoji || fs.deleteField() }); },
    async comment(id, c) { await fs.updateDoc(fs.doc(db, 'teams', getTeam(), 'feed', id), { comments: fs.arrayUnion(c) }); },
    async listCol(col) { const q = await fs.getDocs(fs.collection(db, 'teams', getTeam(), col)); return q.docs.map(d => ({ id: d.id, ...d.data() })); },
    // создать документ, только если такого ещё нет (сводка недели, итог челленджа — один раз на всех)
    async addOnce(col, id, doc) { const r = fs.doc(db, 'teams', getTeam(), col, id); const s = await fs.getDoc(r); if (s.exists()) return false; await fs.setDoc(r, doc); return true; },
    async del(col, id) { await fs.deleteDoc(fs.doc(db, 'teams', getTeam(), col, id)); },
    // удалить старое (чат старше N дней)
    async delOld(col, before) { const q = await fs.getDocs(fs.query(fs.collection(db, 'teams', getTeam(), col), fs.where('at', '<', before), fs.limit(100))); await Promise.all(q.docs.map(d => fs.deleteDoc(d.ref))); return q.size; },
    sub(col, n, cb, onErr) {
      const q = fs.query(fs.collection(db, 'teams', getTeam(), col), fs.orderBy('at', 'desc'), fs.limit(n));
      return fs.onSnapshot(q, snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))), e => onErr && onErr(e));
    },
  };
}
// Демо-режим (?demo): общая «база» внутри этого браузера — чтобы посмотреть вкладку друзей без Firebase.
function demoRemote() {
  const K = 'dozhim.demo';
  const db = () => { try { return JSON.parse(localStorage.getItem(K)) || { users: {}, pub: {} }; } catch { return { users: {}, pub: {} }; } };
  const save = v => localStorage.setItem(K, JSON.stringify(v));
  return {
    kind: 'demo',
    async get(slug) { return db().users[slug] || null; },
    async put(slug, full, pub) { const d = db(); d.users[slug] = full; d.pub[slug] = pub; save(d); },
    async list() { const d = db(); return Object.entries(d.pub).map(([slug, v]) => ({ slug, ...v })); },
    async putMedia(id, data) { const d = db(); d.media = d.media || {}; d.media[id] = data; save(d); },
    async getMedia(id) { return db().media?.[id] || null; },
    async add(col, id, doc) { const d = db(); d[col] = d[col] || {}; d[col][id] = doc; save(d); },
    async react(id, slug, emoji) { const d = db(); const f = d.feed[id]; f.reactions = f.reactions || {}; if (emoji) f.reactions[slug] = emoji; else delete f.reactions[slug]; save(d); },
    async comment(id, c) { const d = db(); const f = d.feed[id]; (f.comments = f.comments || []).push(c); save(d); },
    async listCol(col) { return Object.entries(db()[col] || {}).map(([id, v]) => ({ id, ...v })); },
    async addOnce(col, id, doc) { const d = db(); d[col] = d[col] || {}; if (d[col][id]) return false; d[col][id] = doc; save(d); return true; },
    async del(col, id) { const d = db(); if (d[col]) delete d[col][id]; save(d); },
    async delOld(col, before) { const d = db(); let n = 0; for (const [k, v] of Object.entries(d[col] || {})) if (v.at < before) { delete d[col][k]; n++; } save(d); return n; },
    sub(col, n, cb) {
      let last = '';
      const run = () => { const items = Object.entries(db()[col] || {}).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.at - a.at).slice(0, n); const k = JSON.stringify(items); if (k !== last) { last = k; cb(items); } };
      run(); const h = setInterval(run, 1500); return () => clearInterval(h);
    },
  };
}

export const store = {
  remote: null, remoteError: null, me: null, user: null, team: '', _t: null, onSync: null, extraPub: null,

  async init() {
    const cfg = window.FIREBASE_CONFIG;
    const demo = new URLSearchParams(location.search).has('demo');
    if (demo) this.remote = demoRemote();
    else if (cfg && cfg.apiKey && cfg.projectId) {
      // если SDK Google не грузится (плохой интернет) — не висим на нём вечно
      const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('fb-timeout')), ms))]);
      try { this.remote = await withTimeout(firebaseRemote(cfg, () => this.team), 20000); } catch (e) { this.remoteError = e; console.warn('Firebase недоступен', e); }
    }
    const ls = readLS();
    this.team = ls.team || '';
    const teamOk = !this.remote?.needsTeam || this.team;
    if (teamOk && ls.me && ls.users?.[ls.me]) { this.me = ls.me; this.user = ls.users[ls.me]; }
    if (this.me && this.remote) {
      try {
        const r = await this.remote.get(this.me);
        if (r && (r.updatedAt || 0) > (this.user.updatedAt || 0)) { this.user = r; this._saveLocal(); }
      } catch (e) { console.warn('sync', e); }
    }
    return this;
  },

  /* вход: если имя занято — проверяем PIN, иначе создаём профиль */
  /* повторное подключение к базе: интернет мог появиться позже */
  async reconnect() {
    const cfg = window.FIREBASE_CONFIG;
    if (!cfg?.apiKey || !cfg?.projectId) return false;
    try {
      this.remote = await firebaseRemote(cfg, () => this.team);
      this.remoteError = null;
      return true;
    } catch (e) { this.remoteError = e; return false; }
  },

  async login(name, pin, team) {
    const slug = slugify(name);
    if (this.remote?.needsTeam) {
      team = (team || '').trim().replace(/\//g, '');
      if (!team) throw new Error('Введи код компании');
      this.team = team;
    }
    if (!slug) throw new Error('Введи имя');
    if (!/^\d{4}$/.test(pin)) throw new Error('PIN — это 4 цифры');
    const h = await pinHash(slug, pin);
    let u = null;
    if (this.remote) {
      try { u = await this.remote.get(slug); }
      catch (e) {
        if (e && e.code === 'permission-denied') throw new Error('Неверный код компании');
        // связи нет, но на этом телефоне копия уже была — пускаем офлайн, отправим позже
        u = readLS().users?.[slug] || null;
        if (!u) throw new Error('Нет связи с базой. Проверь интернет и попробуй ещё раз.');
        this._offline = true;
      }
    }
    if (!u && !this.remote) u = readLS().users?.[slug] || null;
    if (u) {
      if (u.pin !== h) throw new Error('Неверный PIN для этого имени');
    } else {
      u = { name: name.trim(), pin: h, createdAt: Date.now(), updatedAt: Date.now(), profile: null, weeks: {}, logs: [], exs: {}, body: [], home: {}, settings: {} };
    }
    this.me = slug; this.user = u; this.save(true);
    return { created: !u.profile, user: u };
  },

  async logout() { await this.flush(); const ls = readLS(); delete ls.me; writeLS(ls); this.me = null; this.user = null; },
  // отправить отложенные изменения прямо сейчас (выход, сворачивание приложения)
  async flush() { clearTimeout(this._t); if (this._inflight) { try { await this._inflight; } catch { } } if (this._pending) { const p = this._pending; this._pending = null; await p(); } },

  _saveLocal() { const ls = readLS(); ls.users = ls.users || {}; ls.users[this.me] = this.user; ls.me = this.me; if (this.team) ls.team = this.team; writeLS(ls); },

  save(now = false) {
    if (!this.user) return;
    this.user.updatedAt = Date.now();
    this._saveLocal();
    if (!this.remote) return;
    clearTimeout(this._t);
    const push = async () => {
      try {
        // если на сервере копия новее нашей последней отправки — второе устройство что-то записало: сливаем
        if (this.remote.get) {
          const r = await this.remote.get(this.me).catch(() => null);
          if (r && (r.updatedAt || 0) > (this._lastPushAt || 0)) { mergeInto(r, this.user); this._saveLocal(); }
        }
        await this.remote.put(this.me, this.user, this.publicView());
        this._lastPushAt = this.user.updatedAt;
        this.onSync && this.onSync(true);
      }
      catch (e) { console.warn('push', e); this.onSync && this.onSync(false); }
    };
    this._pending = async () => { this._pending = null; const p = push(); this._inflight = p; try { await p; } finally { this._inflight = null; } };
    if (now) this._pending(); else this._t = setTimeout(() => this._pending && this._pending(), 1200);
  },

  /* то, что видят друзья */
  publicView() {
    const u = this.user; const recs = {};
    // сравниваем подходы по расчётному максимуму, а не «сначала вес»: 95×10 сильнее 100×5
    const val = (w, r) => (w > 0 && r > 0 && r <= 12) ? w * (1 + r / 30) : (r || 0);
    for (const l of u.logs || []) {
      if (l.st === 'skip') continue;
      for (const [w, r] of l.s || []) {
        const cur = recs[l.ex];
        if (!cur || val(w, r) > val(cur.w, cur.r)) recs[l.ex] = { w, r, d: l.d };
      }
    }
    const recent = (u.logs || []).filter(l => l.st !== 'skip').slice(-60);
    const dates = [...new Set((u.logs || []).filter(l => l.st !== 'skip').map(l => l.d))];
    const custom = {};
    for (const [id, c] of Object.entries(u.custom || {})) custom[id] = { id, name: c.name, g: c.g, eq: c.eq, mech: c.mech, bw: c.bw, by: c.by, deleted: c.deleted || false, photos: (c.photos || []).filter(p => p.startsWith('m:')) };
    return { name: u.name, updatedAt: u.updatedAt, records: recs, recent, workouts: dates.length, lastAt: dates[dates.length - 1] || null, goal: u.profile?.goal || null, custom, ...(this.extraPub ? this.extraPub() : {}) };
  },

  async putMedia(data) {
    const id = this.me + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    await this.remote.putMedia(id, data, this.me, this.user.pin); return id;
  },
  async getMedia(id) { return this.remote ? this.remote.getMedia(id) : null; },
  newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); },
  async postOnce(col, id, doc) { if (!this.remote) return false; return this.remote.addOnce(col, id, { ...doc, by: this.me, name: doc.name || this.user.name, pin: this.user.pin, at: Date.now() }); },
  async post(col, doc) { if (!this.remote) return; const id = this.newId(); await this.remote.add(col, id, { ...doc, by: this.me, name: this.user.name, pin: this.user.pin, at: Date.now() }); return id; },

  async friends() {
    if (!this.remote) return null;
    const list = await this.remote.list();
    return list.sort((a, b) => (b.lastAt || '').localeCompare(a.lastAt || ''));
  },
};
