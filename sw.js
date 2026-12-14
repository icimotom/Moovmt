// Movimento — guarda o app e o detector do corpo no celular para funcionar sem internet.
const VERSAO = 'movimento-v8';
const BASE = ['./', './index.html', './visual.js?v=5', './manifest.webmanifest', './icone-192.png', './icone-512.png', './icone-maskable.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.endsWith('/api/sessoes')) return;

  // Páginas (app e jogo): tenta a versão nova na internet, senão usa a guardada.
  if (req.mode === 'navigate' || url.pathname.endsWith('.html')) {
    e.respondWith(fetch(req)
      .then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSAO).then(k => k.put(req, c)); } return r; })
      .catch(() => caches.match(req, {ignoreSearch: true}).then(h => h || caches.match('./index.html'))));
    return;
  }

  // Detector (MediaPipe), modelo e ícones: usa o guardado; baixa só na primeira vez.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSAO).then(k => k.put(req, c)); }
    return r;
  })));
});
