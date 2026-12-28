// Keeps the whole game on the phone, so it opens without internet. Each version is stored complete and replaces the last one.
const V = '1b41f0abac', FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'art.js?v=1b41f0abac', 'game.js?v=1b41f0abac', 'modes.js?v=1b41f0abac', 'online.js?v=1b41f0abac', 'config.js?v=1b41f0abac', 'room.js?v=1b41f0abac', 'scores.js?v=1b41f0abac'], CACHE = 'kc-' + V, FONTS = 'kc-fonts', CSS = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;800&family=Bowlby+One&display=swap';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(fonts)); });
async function fonts() { try { const c = await caches.open(FONTS); if (await c.match(CSS)) return; const r = await fetch(CSS, { mode: 'cors' }), t = await r.clone().text(), all = [...t.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]); await Promise.all(all.map(async u => c.put(u, await fetch(u, { mode: 'cors' })))); await c.put(CSS, r); } catch (e) {} }
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('kc-') && n !== CACHE && n !== FONTS).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET') return;
  if (u.origin === location.origin) { if (!u.pathname.startsWith(new URL('./', location).pathname)) return; e.respondWith(caches.open(CACHE).then(async c => (await c.match(q.mode === 'navigate' ? './' : q)) || fetch(q))); }
  else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(caches.open(FONTS).then(async c => (await c.match(q.url)) || fetch(q)));
});