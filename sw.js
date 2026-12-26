'use strict';
const VER = "0.110.2";
const BOX = 'tomoshibi-' + VER;
const FILES = ["index.html","qrcode.js?v=0.110.2","art.js?v=0.110.2","battle.js?v=0.110.2","fx.js?v=0.110.2","sound.js?v=0.110.2","tap.js?v=0.110.2","manifest.json","icon-180.png","icon-192.png","icon-512.png"];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(BOX);
  await Promise.all(FILES.map(async f => {
    const r = await fetch(new Request(f, { cache: 'reload' }));
    if (!r.ok) throw new Error(f + ' ' + r.status);
    if (f === 'index.html' && !(await r.clone().text()).includes('?v=' + VER)) throw new Error('版がそろっていない');
    await c.put(f, r);
  }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('tomoshibi-') && k !== BOX) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  if (q.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(BOX), had = await c.match('index.html');
      const net = fetch(q.url.split('#')[0], { cache: 'no-cache', credentials: 'same-origin' });
      if (!had) return net;
      try {
        const r = await Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error('おそい')), 6000))]);
        return r.ok ? r : had;
      } catch (_) { return had; }
    })());
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(BOX), hit = await c.match(q);
    if (hit) return hit;
    try { return await fetch(q); } catch (err) { const any = await c.match(q, { ignoreSearch: true }); if (any) return any; throw err; }
  })());
});
