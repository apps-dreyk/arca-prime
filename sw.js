/* ARCA Prime: que la mañana funcione sin señal.
   - Página, estilos y código: primero la red, para que un cambio aparezca al abrir; si no responde en 3 segundos, la copia guardada.
   - Fuentes e íconos: primero la copia guardada.
   - Videos: no pasan por aquí; js/datos.js los baja del repositorio privado y los guarda en la caché VIDEOS.
   - OpenRouter y GitHub pasan sin que este script los toque: sus respuestas nunca se guardan.
   Si cambian fuentes o íconos, subir VERSION. Las cachés de aquí empiezan siempre con 'arca-prime-'. */
const VERSION = 'v1';
const BASE = 'arca-prime-' + VERSION;
const VIDEOS = 'arca-prime-videos';   /* no se borra al subir de versión: pesan y no cambian */
const PRECARGA = ['./', 'app.css', 'manifest.webmanifest',
  'js/gatos.js', 'js/escenas.js', 'js/bloques.js', 'js/datos.js', 'js/compania.js', 'js/ajustes.js', 'js/capas.js', 'js/pantalla.js', 'js/charla.js', 'js/app.js',
  'fonts/figtree-latin.woff2', 'fonts/figtree-latin-ext.woff2', 'fonts/patrick-hand-latin.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
const OPC = { ignoreVary: true };

self.addEventListener('install', ev => ev.waitUntil((async () => {
  const c = await caches.open(BASE);
  await Promise.all(PRECARGA.map(u => c.add(new Request(u, { cache: 'no-cache' }))));
  await self.skipWaiting();
})()));

self.addEventListener('activate', ev => ev.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('arca-prime-') && k !== BASE && k !== VIDEOS) await caches.delete(k);
  await self.clients.claim();
})()));

async function redPrimero(req) {
  const c = await caches.open(BASE), clave = req.mode === 'navigate' ? self.registration.scope : req.url;
  try {
    const r = await fetch(req, { signal: AbortSignal.timeout(3000), cache: 'no-cache' });
    if (r.ok) { c.put(clave, r.clone()); return r; }
    return (await c.match(clave, OPC)) || r;
  } catch {
    return (await c.match(clave, OPC)) || new Response('Sin señal y sin copia guardada todavía.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
}
async function copiaPrimero(req) {
  const c = await caches.open(BASE), hit = await c.match(req, OPC);
  if (hit) return hit;
  const r = await fetch(req); if (r.ok) c.put(req, r.clone());
  return r;
}
self.addEventListener('fetch', ev => {
  const req = ev.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  ev.respondWith(/\.(woff2|png)$/.test(url.pathname) ? copiaPrimero(req) : redPrimero(req));
});
