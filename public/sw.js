/* eslint-disable no-restricted-globals */
const VERSION = 'v1.0.0';
const SHELL_CACHE = `shell-${VERSION}`;
const RATES_CACHE = `rates-${VERSION}`;

// Keep this minimal and guaranteed to exist at runtime
const APP_SHELL = ['/', '/index.html', '/favicon.ico'];

// Align this path with your frontend fetch path (Step 3 / .env)
const RATE_URL_PREFIX = '/api/rates';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((c) => c.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => ![SHELL_CACHE, RATES_CACHE].includes(k))
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

async function handleRatesRequest(request) {
  const cache = await caches.open(RATES_CACHE);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then(async (res) => {
      if (res && res.ok) {
        await cache.put(request, res.clone());
        const clientsList = await self.clients.matchAll();
        clientsList.forEach((client) => client.postMessage({ type: 'RATES_UPDATED' }));
      }
      return res;
    })
    .catch(() => null);

  if (cached) return cached;
  const netRes = await networkPromise;
  if (netRes) return netRes;

  return new Response(JSON.stringify({ error: 'offline-or-failed' }), {
    headers: { 'Content-Type': 'application/json' },
    status: 503,
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Intercept only the rates API path
  if (url.pathname.startsWith(RATE_URL_PREFIX)) {
    event.respondWith(handleRatesRequest(request));
    return;
  }

  // App shell: cache-first
  if (request.method === 'GET' && url.origin === self.location.origin) {
    event.respondWith(caches.match(request).then((c) => c || fetch(request)));
  }
});
