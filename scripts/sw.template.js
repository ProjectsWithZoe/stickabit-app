// Filled in by scripts/make-sw.mjs after each build.
const VERSION = '__VERSION__';
const CACHE = `site-${VERSION}`;
const STORIES = `stories-${VERSION}`;
const FILES = ['__FILES__'];
const STORY = /^\/stories\/[a-z0-9-]+$/;

// A plain copy, because a browser refuses to open a page from a stored redirect.
const copy = async (response) => new Response(await response.blob(), { headers: { 'content-type': response.headers.get('content-type') ?? '' } });

// Keeps a story someone has opened. One that has since been removed is skipped.
async function saveStory(path) {
  const cache = await caches.open(STORIES);
  if (await cache.match(path)) return;
  const response = await fetch(path, { cache: 'no-cache' });
  if (response.ok) await cache.put(path, await copy(response));
}

// Fetches the stories saved by an older version again, so they match this one.
async function bringStories() {
  for (const key of await caches.keys()) {
    if (!key.startsWith('stories-') || key === STORIES) continue;
    const saved = await (await caches.open(key)).keys();
    await Promise.all(saved.map((request) => saveStory(new URL(request.url).pathname)));
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(FILES.map(async (file) => {
      const response = await fetch(file, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`${file}: ${response.status}`);
      await cache.put(file, await copy(response));
    }));
    await bringStories();
  })());
});

// A new version waits until the old one is closed, so an open page never mixes the two.
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // Picks up stories opened while this version was waiting.
    await bringStories().catch(() => undefined);
    for (const key of await caches.keys()) if (key !== CACHE && key !== STORIES) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  const path = event.data?.saveStory;
  if (typeof path === 'string' && STORY.test(path)) event.waitUntil(saveStory(path).catch(() => undefined));
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const path = url.pathname.length > 1 ? url.pathname.replace(/\/$/, '') : '/';
    const name = STORY.test(path) ? STORIES : CACHE;
    const stored = (await caches.has(name)) && (await (await caches.open(name)).match(path));
    if (stored) return stored;
    try {
      return await fetch(event.request);
    } catch (error) {
      if (event.request.mode === 'navigate') return Response.redirect('/offline');
      throw error;
    }
  })());
});
