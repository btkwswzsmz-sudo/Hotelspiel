#!/bin/sh
# Erzeugt sw.js mit Dateiliste und Version. Nach jeder Änderung vor dem Commit ausführen.
cd "$(dirname "$0")/.." || exit 1
L=$(find index.html style.css manifest.webmanifest js vendor assets icons -type f ! -path 'assets/stimme/*' | LC_ALL=C sort); V=$(cat $L | sha256sum | cut -c1-12)
{ echo "const V = 'hotel-$V';"; echo "const F = ["; echo "  './',"; echo "$L" | sed "s/.*/  '&',/"; echo "];"; cat <<'J'
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(V), Q = F.slice();
  await Promise.all(Array.from({ length: 6 }, async () => { while (Q.length) { const u = Q.pop(), r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(u); await c.put(u, r); } }));
  self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== V && k.startsWith('hotel-')) await caches.delete(k); await self.clients.claim(); for (const c of await self.clients.matchAll()) c.postMessage('offline'); })()));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith((async () => (await (await caches.open(V)).match(e.request, { ignoreSearch: true })) || fetch(e.request))()); });
J
} > sw.js
