/* FreshGuard PWA service worker. Paths are deliberately relative, so GitHub Pages
 * https://username.github.io/freshguard/ and localhost subfolders both work. */
const CACHE_NAME = 'freshguard-pwa-2026-12-01-nodemcu-mobile-onesignal-v2';
const INDEX_URL = new URL('./index.html', self.registration.scope).href;
const APP_SHELL = [
  './', './index.html', './manifest.webmanifest', './firebase-config.js', './onesignal-config.js',
  './icons/icon-192.png', './icons/icon-512.png',
  './icons/icon-512-maskable.png', './icons/apple-touch-icon.png'
].map((path) => new URL(path, self.registration.scope).href);

// Firebase dependencies are pinned; best-effort pre-cache lets the offline shell
// load its JS after a prior online installation. Actual Firebase login needs internet.
const FIREBASE_SCRIPTS = [
  'https://www.gstatic.com/firebasejs/13.4.0/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth-compat.js',
  'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore-compat.js',
  'https://www.gstatic.com/firebasejs/13.4.0/firebase-database-compat.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    await Promise.allSettled(FIREBASE_SCRIPTS.map(async (url) => {
      const response = await fetch(url, { mode: 'cors' });
      if (response.ok) await cache.put(url, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith('freshguard-pwa-') && name !== CACHE_NAME)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isFirebaseScript = FIREBASE_SCRIPTS.includes(req.url);
  const isAppFile = url.origin === self.location.origin &&
    url.pathname.startsWith(new URL(self.registration.scope).pathname);
  if (!isFirebaseScript && !isAppFile) return; // Never cache Firebase API/Auth responses.

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (isFirebaseScript) {
      const saved = await cache.match(req);
      if (saved) return saved;
      try {
        const response = await fetch(req);
        if (response.ok) await cache.put(req, response.clone());
        return response;
      } catch (error) { return Response.error(); }
    }
    // Fetch the latest local HTML/config when online; use cached app shell offline.
    try {
      const response = await fetch(req);
      if (response.ok) await cache.put(req, response.clone());
      return response;
    } catch (error) {
      const saved = await cache.match(req, { ignoreSearch: true });
      if (saved) return saved;
      if (req.mode === 'navigate') {
        const shell = await cache.match(INDEX_URL);
        if (shell) return shell;
      }
      return Response.error();
    }
  })());
});
