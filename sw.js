// Guarda la "cáscara" de la app para que abra rápido y sin conexión.
// Los datos siempre se piden a tu Sheet (nunca se guardan aquí).
const CACHE = 'organizador-v103';
const COMPARTIDO = 'compartido';   // chat de WhatsApp compartido con la app, mientras la app lo lee
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== COMPARTIDO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  // «Compartir» desde WhatsApp (Exportar chat → Organizador): guarda el archivo y abre la app.
  if (req.method === 'POST' && url.origin === self.location.origin && url.searchParams.has('compartir')) {
    e.respondWith((async () => {
      const fd = await req.formData();
      const files = fd.getAll('chat').filter(f => f && typeof f !== 'string'), cache = await caches.open(COMPARTIDO);
      if (files.length) {
        // Se guardan tal cual (pueden ser .txt o .zip, uno o varios); la app los descomprime al abrirse.
        for (let i = 0; i < files.length; i++) await cache.put('chat.bin?n=' + i, new Response(files[i], { headers: { 'x-nombre': encodeURIComponent(files[i].name || '') } }));
      } else {
        await cache.put('chat.json', new Response(JSON.stringify({ txt: String(fd.get('text') || ''), nombre: String(fd.get('title') || '') })));
      }
      return Response.redirect(new URL('./?compartido=1', self.registration.scope).href, 303);
    })());
    return;
  }
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })
      .catch(() => caches.match(req).then(r => r || caches.match('index.html')))
  );
});

// Avisos al teléfono (push): el script los envía por el puente de Cloudflare, cifrados para este teléfono.
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'Organizador', body: e.data ? e.data.text() : '' }; }
  e.waitUntil((async () => {
    await self.registration.showNotification(d.title || 'Organizador', { body: d.body || '', tag: d.tag || 'org', renotify: true, icon: 'icon-192.png', badge: 'icon-192.png', data: { url: d.url || './' } });
    try { if (self.navigator.setAppBadge) { const L = await self.registration.getNotifications(); await self.navigator.setAppBadge(L.length || 1); } } catch (x) {}
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil((async () => {
    const L = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of L) { if (c.url.startsWith(self.registration.scope)) { await c.focus(); try { await c.navigate(url); } catch (x) {} return; } }
    await clients.openWindow(url);
  })());
});
