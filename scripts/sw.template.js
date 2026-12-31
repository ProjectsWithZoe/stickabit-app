// Filled in by scripts/make-sw.mjs after each build.
const CACHE = 'site-__VERSION__';
const FILES = ['__FILES__'];

// A plain copy, because a browser refuses to open a page from a stored redirect.
const copy = async (response) => new Response(await response.blob(), { headers: { 'content-type': response.headers.get('content-type') ?? '' } });

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(FILES.map(async (file) => {
      const response = await fetch(file, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`${file}: ${response.status}`);
      await cache.put(file, await copy(response));
    }));
  })());
});

// A new version waits until the old one is closed, so an open page never mixes the two.
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const path = url.pathname.length > 1 ? url.pathname.replace(/\/$/, '') : '/';
    return (await cache.match(path)) ?? fetch(event.request);
  })());
});
