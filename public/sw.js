// HARQ Bounded Production Service Worker
// - Network-first for HTML, JSON & manifests (deploys update immediately)
// - Cache-first (capped) for small static/hashed app assets & fonts
// - Skips heavy 3D/media binaries (.bin, .glb, .ktx2, .hdr, .mp4, .mp3, >3 MB) so mobile storage stays healthy
const CACHE_NAME = 'harq-shell-v6';
const SHELL_ASSETS = ['./', './index.html', './manifest.webmanifest', './assets/architool-emblem.jpg'];
const MAX_CACHE_ENTRIES = 120;
const MAX_CACHE_BYTES = 3 * 1024 * 1024;
const SKIP_EXT_RE = /\.(?:bin|glb|gltf|ktx2|hdr|exr|mp4|webm|mp3|wav|ogg)(?:$|\?)/i;

async function trimCache(cache) {
  const keys = await cache.keys();
  if (keys.length <= MAX_CACHE_ENTRIES) return;
  const excess = keys.length - MAX_CACHE_ENTRIES;
  for (let i = 0; i < excess; i += 1) {
    await cache.delete(keys[i]);
  }
}

function shouldCacheResponse(url, res) {
  if (!res || !res.ok || res.status !== 200) return false;
  if (SKIP_EXT_RE.test(url.pathname)) return false;
  const len = Number(res.headers.get('content-length') || '0');
  if (len > MAX_CACHE_BYTES) return false;
  return true;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS).catch(() => undefined))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept heavy 3D/media streams
  if (SKIP_EXT_RE.test(url.pathname)) return;

  // Network-first for HTML navigation, JSON catalogs & manifests
  const isNetworkFirst = req.mode === 'navigate' || /\.(?:html|json|geojson|webmanifest|xml|txt)(?:$|\?)/i.test(url.pathname);
  if (isNetworkFirst) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (shouldCacheResponse(url, res)) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone).then(() => trimCache(c))).catch(() => undefined);
          }
          return res;
        })
        .catch(() =>
          url.pathname.endsWith('/duelo.html')
            ? caches.match(req, { ignoreSearch: true })
            : caches.match(req).then((hit) => hit || caches.match('./index.html')),
        ),
    );
    return;
  }

  // Cache-first for hashed JS/CSS/fonts/small icons, bounded by MAX_CACHE_ENTRIES & MAX_CACHE_BYTES
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (shouldCacheResponse(url, res)) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone).then(() => trimCache(c))).catch(() => undefined);
        }
        return res;
      });
    }),
  );
});
