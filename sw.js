const shellCache = 'celestial-shell-v7';
const detectorCache = 'celestial-hands-0.4.1675469240';
const modelUrl = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/';
const scope = new URL(self.registration.scope);
const shell = new URL('index.html', scope).href;
const scripts = ['validation.js', 'catalog.js?v=7', 'sky-guide.js?v=5'].map(file => new URL(file, scope).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(shellCache);
    await cache.addAll([shell, ...scripts].map(url => new Request(url, {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (request.mode === 'navigate' && url.origin === scope.origin &&
      [scope.pathname, new URL(shell).pathname].includes(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(shellCache);
      try {
        const response = await fetch(request);
        if (response.ok && !response.redirected) {
          try { await cache.put(shell, response.clone()); } catch { /* Storage may be full. */ }
        }
        return response;
      } catch {
        return (await cache.match(shell)) || Response.error();
      }
    })());
  } else if (scripts.includes(url.href) || url.href.startsWith(modelUrl)) {
    const name = scripts.includes(url.href) ? shellCache : detectorCache;
    event.respondWith((async () => {
      const cache = await caches.open(name);
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok || response.type === 'opaque') {
        try { await cache.put(request, response.clone()); } catch { /* Keep online use available. */ }
      }
      return response;
    })());
  }
});
