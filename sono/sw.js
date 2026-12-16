// Monitor de sono — guarda o app no celular para abrir sem internet.
const VERSAO = 'sono-v7';
const BASE = ['./', './index.html', './manifest.webmanifest', './icone-192.png', './icone-512.png', './icone-180.png',
  './voz/intro.mp3', './voz/quieto.mp3', './voz/calma.mp3', './voz/fundo.mp3', './voz/ronco.mp3', './voz/mexe.mp3', './voz/lado.mp3', './voz/fim.mp3', './voz/bip.mp3', './voz/teste.mp3', './voz/silencio.mp3'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSAO).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sono-') && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  // página: tenta a versão nova, senão usa a guardada
  if (req.mode === 'navigate' || req.url.endsWith('.html')) {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSAO).then(k => k.put(req, c)); } return r; })
      .catch(() => caches.match(req, {ignoreSearch: true}).then(h => h || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSAO).then(k => k.put(req, c)); } return r; })));
});
