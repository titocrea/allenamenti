/* Allenamenti: apre l'app senza connessione. Tocca SOLO le memorie che iniziano per "allenamenti-":
   le altre app sullo stesso indirizzo github.io hanno le loro. */
const V = 'allenamenti-app-e44498b7',
  BASE = ['./', 'manifest.webmanifest', 'icon-192.png', 'apple-touch-icon.png'];
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(V)
      .then((c) => c.addAll(BASE.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((k) => Promise.all(k.filter((n) => n.startsWith('allenamenti-app-') && n !== V).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  ),
);
/* pagina: prima la rete, così gli aggiornamenti arrivano subito; dopo 2 secondi, o senza segnale, la copia salvata */
const pagina = async (r) => {
  const c = await caches.open(V),
    old = await c.match('./'),
    net = fetch(r, { cache: 'no-cache' }).then(async (x) => {
      if (x.ok) await c.put('./', x.clone());
      return x;
    });
  if (!old) return net;
  net.catch(() => {});
  return Promise.race([net.then((x) => (x.ok ? x : old)).catch(() => old), new Promise((ok) => setTimeout(() => ok(old), 2000))]);
};
self.addEventListener('fetch', (e) => {
  const r = e.request,
    s = self.registration.scope;
  if (r.method !== 'GET' || !r.url.startsWith(s)) return;
  if (r.mode === 'navigate') return e.respondWith(pagina(r));
  e.respondWith(
    caches
      .open(V)
      .then((c) => c.match(r))
      .then((x) => x || fetch(r)),
  );
});
