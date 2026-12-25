/* Siyahi service worker: lets the site install as a phone app and read offline.
 *
 * - Pages, CSS and JS: network first (so new poems appear as soon as you are
 *   online), falling back to the saved copy when offline.
 * - Images and Google Fonts: saved copy first, refreshed in the background.
 * - Audio (mp3) and the PDF are left to the network (audio uses range requests).
 * - On install, every page listed in sitemap.xml is saved for offline reading.
 *
 * BUILD is rewritten by scripts/build_poem_pages.py on every rebuild, so a new
 * build makes phones fetch a fresh offline copy. Do not edit it by hand.
 */
const BUILD = 'fd266bbee6';
const CACHE = `siyahi-${BUILD}`;
const FONT_CACHE = 'siyahi-fonts-v1';

const CORE = [
  './',
  'index.html',
  'book.html',
  'app.html',
  'css/styles.css',
  'js/app.js',
  'js/poems-data.js',
  'js/book-audio.js',
  'js/pwa.js',
  'manifest.webmanifest',
  'assets/app/icon-192.png',
  'assets/app/icon-512.png',
  'assets/app/apple-touch-icon.png',
  'assets/app/favicon-32.png',
  'assets/audio/poems/manifest.json',
  'stories/index.html',
];

const ROOT = new URL('./', self.location).href;
const sameOrigin = (url) => url.startsWith(ROOT);

function cacheable(res) {
  return res && res.ok && res.type === 'basic' && !res.redirected;
}

async function putIfOk(cache, req, res) {
  if (cacheable(res)) await cache.put(req, res.clone());
  return res;
}

// Save every page in the sitemap (best effort: one failure does not stop the rest).
async function warmFromSitemap(cache) {
  try {
    const res = await fetch('sitemap.xml', { cache: 'no-cache' });
    if (!res.ok) return;
    const xml = await res.text();
    const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map((m) => m[1].trim())
      .map((u) => u.replace(/^https:\/\/saumitraphatak\.github\.io\/siyahi-poetry\//, ROOT))
      .filter(sameOrigin);
    const queue = urls.slice();
    const worker = async () => {
      while (queue.length) {
        const url = queue.shift();
        try {
          const r = await fetch(url, { cache: 'no-cache' });
          await putIfOk(cache, url, r);
        } catch (e) { /* offline or missing: skip */ }
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
  } catch (e) { /* ignore */ }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(CORE.map(async (url) => {
      try {
        await putIfOk(cache, url, await fetch(url, { cache: 'no-cache' }));
      } catch (e) { /* keep installing even if one file is missing */ }
    }));
    await warmFromSitemap(cache);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((k) => k.startsWith('siyahi-') && k !== CACHE && k !== FONT_CACHE)
      .map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

// A redirected response must not be handed to a navigation (Safari refuses it).
function safe(req, res) {
  if (res && res.redirected && req.mode === 'navigate') return Response.redirect(res.url, 302);
  return res;
}

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    await putIfOk(cache, req, res);
    return safe(req, res);
  } catch (e) {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    if (req.mode === 'navigate') {
      // Unknown page while offline: open the reader, which has every poem built in.
      const home = (await cache.match('index.html')) || (await cache.match('./'));
      if (home) return home;
    }
    return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  }
}

async function cacheFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  const refresh = fetch(req).then(async (res) => {
    if (res && (res.ok || res.type === 'opaque')) await cache.put(req, res.clone());
    return res;
  }).catch(() => null);
  return hit || (await refresh) || new Response('', { status: 504 });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = req.url;

  if (url.startsWith('https://fonts.googleapis.com/') || url.startsWith('https://fonts.gstatic.com/')) {
    event.respondWith(cacheFirst(req, FONT_CACHE));
    return;
  }
  if (!sameOrigin(url)) return;              // analytics, Instagram, other sites
  if (req.headers.has('range')) return;      // audio seeking
  if (/\.(mp3|m4a|pdf)(\?|$)/i.test(url)) return;

  if (/\.(png|jpe?g|webp|gif|svg|ico)(\?|$)/i.test(url)) {
    event.respondWith(cacheFirst(req, CACHE));
    return;
  }
  event.respondWith(networkFirst(req));
});
