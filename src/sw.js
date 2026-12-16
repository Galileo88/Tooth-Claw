/* Terra Saura service worker: makes the game installable and playable offline.
   build.py copies this file next to the built page as sw.js, filling in VERSION (a hash of every file the game loads)
   and ASSETS (their paths). A new VERSION is a new cache, and the old one is deleted, so an update never mixes files.

   - the page (index.html) comes from the network when there is one, so an update shows up on the next launch, and from
     the cache when offline
   - everything else (sounds, music, images, the logo video) comes from the cache, fetched once and kept
   - after the first launch the rest of the game's files are fetched in the background, a few at a time, so it all
     works offline without waiting for each sound to be needed first
   - audio and video elements ask for byte ranges, and iPhones won't play a cached file answered whole, so a range
     request is answered with just that slice (206) */
const VERSION = '__VERSION__';
const CACHE = 'tc-' + VERSION;
const ASSETS = __ASSETS__;
const CORE = ['index.html', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'img/splash_terrasaura.webp', 'img/studio_mark.webp', 'video/superbusy_logo.mp4'];
const KNOWN = new Set(ASSETS);
const BASE = new URL('./', self.location).href;
const rel = url => { const u = new URL(url); return u.href.startsWith(BASE) ? decodeURIComponent(u.pathname.slice(new URL(BASE).pathname.length)) : null; };

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(p => new Request(p, { cache: 'reload' })))));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE && k.startsWith('tc-')) await caches.delete(k);
    await self.clients.claim();
  })());
});

/* the rest of the files, in the background; once per worker start is enough (anything missed comes on demand) */
let filling = null;
function fillRest() {
  if (filling) return filling;
  filling = (async () => {
    const c = await caches.open(CACHE);
    const todo = [];
    for (const p of ASSETS) if (!(await c.match(p))) todo.push(p);
    const one = async () => {
      for (let p; (p = todo.shift()) !== undefined;) {
        try { const r = await fetch(new Request(p, { cache: 'reload' })); if (r.ok && r.status === 200) await c.put(p, r); } catch (x) { return; }
      }
    };
    await Promise.all([one(), one(), one(), one()]);
  })();
  return filling;
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const p = rel(r.url);
  if (p === null) return;
  if (r.mode === 'navigate' || p === '' || p === 'index.html') {
    e.respondWith(page(r, p === '' || p === 'index.html'));
    e.waitUntil(fillRest());
    return;
  }
  if (!KNOWN.has(p)) return;
  e.respondWith(asset(r, p));
});

/* only the game's own page is kept as the offline copy: another page on the site (test-sea.html, mp-test.html) is
   fetched as it is and never stored as index.html (dg205) */
async function page(r, main) {
  const c = await caches.open(CACHE);
  try {
    const n = await fetch(r);
    if (n.ok && main) await c.put('index.html', n.clone());
    return n;
  } catch (x) {
    return (await c.match('index.html')) || Response.error();
  }
}

async function asset(r, p) {
  const c = await caches.open(CACHE);
  const range = r.headers.get('range');
  let hit = await c.match(p);
  if (!hit) {
    let n;
    try { n = await fetch(range ? new Request(p) : r); } catch (x) { return Response.error(); }
    if (!(n.ok && n.status === 200)) return n;
    await c.put(p, n.clone());
    hit = n;
  }
  return range ? slice(hit, range) : hit;
}

async function slice(res, range) {
  const b = await res.arrayBuffer(), L = b.byteLength, m = /bytes=(\d*)-(\d*)/.exec(range);
  let s = 0, end = L - 1;
  if (m) {
    if (m[1] === '') s = Math.max(0, L - Number(m[2]));
    else { s = Number(m[1]); if (m[2] !== '') end = Math.min(Number(m[2]), L - 1); }
  }
  if (s >= L) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${L}` } });
  return new Response(b.slice(s, end + 1), {
    status: 206,
    headers: {
      'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Range': `bytes ${s}-${end}/${L}`,
      'Content-Length': String(end - s + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}
