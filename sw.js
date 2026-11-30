// Кэш для быстрого открытия и работы без сети. Меняй VERSION, когда обновляешь файлы сайта.
const VERSION = 'dozhim-v22';
const CORE = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/engine.js', 'js/strength.js', 'js/body.js', 'js/store.js', 'js/data.js', 'js/phrases.js', 'js/home.js', 'js/tips.js', 'sounds/timer.mp3', 'firebase-config.js', 'manifest.webmanifest', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    // свои файлы: сначала сеть (чтобы обновления приходили), при отсутствии сети — кэш
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
  } else if (/raw\.githubusercontent|fonts\.g/.test(u.host)) {
    e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return r; })));
  }
});
