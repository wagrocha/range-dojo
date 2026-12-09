/* Dojo Range — service worker
   A página e o pacote do app ficam guardados no aparelho: abre na hora e
   funciona sem internet. A cada versão nova, o nome do cache muda e a
   versão antiga é apagada. */
const CACHE = 'rangedojo-52e9ef22e5';
const BASE = ['./', 'index.html', 'app.js?v=52e9ef22e5', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  // a página: rede primeiro (pega versão nova), cache se estiver offline
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(resp => {
      const cp = resp.clone(); caches.open(CACHE).then(c => c.put('index.html', cp)); return resp;
    }).catch(() => caches.match('index.html')));
    return;
  }
  // o resto: cache primeiro; fontes de fora entram no cache na primeira vez
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(resp => {
    if (resp.ok && (url.origin === location.origin || url.host === 'cdn.jsdelivr.net')) {
      const cp = resp.clone(); caches.open(CACHE).then(c => c.put(r, cp));
    }
    return resp;
  })));
});
