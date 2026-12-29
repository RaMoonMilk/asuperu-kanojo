// Revalidate the reader and catalog on launch. Reuse the last successful
// responses when the network is down. Let the browser manage image memory.
const cacheName = 'asuperu-reader-v1';
const root = new URL(self.registration.scope);
const catalog = new URL('pages/happiness/chapters.js', root);
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== root.origin) return;
  const reader = request.mode === 'navigate' &&
    [root.pathname, root.pathname + 'index.html'].includes(url.pathname);
  if (!reader && url.pathname !== catalog.pathname) return;
  const key = reader ? root.href : url.href;
  event.respondWith((async () => {
    try {
      const response = await fetch(request, {cache:'no-cache'});
      if (!response.ok) throw new Error(String(response.status));
      const copy = response.clone();
      await caches.open(cacheName).then(cache => cache.put(key, copy)).catch(() => {});
      return response;
    } catch (err) {
      return (await caches.match(key, {cacheName})) || Response.error();
    }
  })());
});
