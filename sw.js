/* Terrasaura service worker: makes the game installable and playable offline.
   build.py copies this file next to the built page as sw.js, filling in VERSION (a hash of every file the game loads)
   and ASSETS (their paths). A new VERSION is a new cache, and the old one is deleted, so an update never mixes files.

   - the page (index.html) comes from the network when there is one, so an update shows up on the next launch, and from
     the cache when offline
   - everything else (sounds, music, images, the logo video) comes from the cache, fetched once and kept
   - after the first launch the rest of the game's files are fetched in the background, a few at a time, so it all
     works offline without waiting for each sound to be needed first
   - audio and video elements ask for byte ranges, and iPhones won't play a cached file answered whole, so a range
     request is answered with just that slice (206) */
const VERSION = '499e97e6f06c';
const CACHE = 'tc-' + VERSION;
const ASSETS = ["img/New_title.webp", "img/credits_title.webp", "img/loading_terrasaura.webp", "img/splash_terrasaura.webp", "img/studio_mark.webp", "video/superbusy_logo.mp4", "icons/favicon-32.png", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "sfx/a/beach0.mp4", "sfx/a/cold0.mp4", "sfx/a/cold1.mp4", "sfx/a/cold2.mp4", "sfx/a/desert0.mp4", "sfx/a/desert1.mp4", "sfx/a/desertb0.mp4", "sfx/a/forest0.mp4", "sfx/a/forest1.mp4", "sfx/a/forest2.mp4", "sfx/a/forest3.mp4", "sfx/a/forest4.mp4", "sfx/a/forestb0.mp4", "sfx/a/grove0.mp4", "sfx/a/high0.mp4", "sfx/a/meadow0.mp4", "sfx/a/meadow1.mp4", "sfx/a/plain0.mp4", "sfx/a/swamp0.mp4", "sfx/a/swamp1.mp4", "sfx/a/swampd0.mp4", "sfx/a/swampn0.mp4", "sfx/m/AncientWilderness.mp4", "sfx/m/ClashOfTheTitans.mp4", "sfx/m/DeepForest.mp4", "sfx/m/EndOfTheWorld.mp4", "sfx/m/FernValleyMorning.mp4", "sfx/m/LandOfGiants.mp4", "sfx/m/MoonlitForest.mp4", "sfx/m/PredatorsPursuit.mp4", "sfx/m/PrimalInstinct.mp4", "sfx/m/PrimordialNight.mp4", "sfx/m/RelentlessHunter.mp4", "sfx/m/RunOrDie.mp4", "sfx/m/SomethingIsWatching.mp4", "sfx/m/ToothAndClaw.mp4", "sfx/m/UntouchedEarth.mp4", "sfx/n/breath_f.mp4", "sfx/n/breath_m.mp4", "sfx/n/compyeat.mp4", "sfx/n/crafting_complete.mp4", "sfx/n/drying_complete.mp4", "sfx/n/female_falling.mp4", "sfx/n/furnace_complete.mp4", "sfx/n/geyser.mp4", "sfx/n/male_falling.mp4", "sfx/n/meteor.mp4", "sfx/n/meteor_cool.mp4", "sfx/n/meteor_hit.mp4", "sfx/n/pack.mp4", "sfx/n/seaswim.mp4", "sfx/n/tanner_complete.mp4", "sfx/n/tarpit.mp4", "sfx/n/tarsteps.mp4", "sfx/n/wind.mp4", "sfx/u/chop0.mp4", "sfx/u/chop1.mp4", "sfx/u/chop2.mp4", "sfx/u/chop3.mp4", "sfx/u/chop4.mp4", "sfx/u/chop5.mp4", "sfx/u/chop6.mp4", "sfx/u/chop7.mp4", "sfx/u/click.mp4", "sfx/u/drink.mp4", "sfx/u/eat.mp4", "sfx/u/fill.mp4", "sfx/u/fire.mp4", "sfx/u/hotbar.mp4", "sfx/u/hurt_f.mp4", "sfx/u/hurt_m.mp4", "sfx/u/mine0.mp4", "sfx/u/mine1.mp4", "sfx/u/mine2.mp4", "sfx/u/mine3.mp4", "sfx/u/pickup.mp4", "sfx/u/player_drinking.mp4", "sfx/u/player_eating.mp4", "sfx/u/rain0.mp4", "sfx/u/rain1.mp4", "sfx/u/stone0.mp4", "sfx/u/stone1.mp4", "sfx/u/thunder0.mp4", "sfx/u/thunder1.mp4", "sfx/u/thunder2.mp4", "sfx/u/thunder3.mp4", "sfx/u/thunder4.mp4", "sfx/u/treefall.mp4", "sfx/u/whoosh.mp4", "sfx/u/wood.mp4", "sfx/v/pack1.mp4", "sfx/v/s000.mp4", "sfx/v/s001.mp4", "sfx/v/s002.mp4", "sfx/v/s003.mp4", "sfx/v/s004.mp4", "sfx/v/s005.mp4", "sfx/v/s006.mp4", "sfx/v/s007.mp4", "sfx/v/s008.mp4", "sfx/v/s009.mp4", "sfx/v/s010.mp4", "sfx/v/s011.mp4", "sfx/v/s012.mp4", "sfx/v/s013.mp4", "sfx/v/s014.mp4", "sfx/v/s015.mp4", "sfx/v/s016.mp4", "sfx/v/s017.mp4", "sfx/v/s018.mp4", "sfx/v/s019.mp4", "sfx/v/s020.mp4", "sfx/v/s021.mp4", "sfx/v/s022.mp4", "sfx/v/s023.mp4", "sfx/v/s024.mp4", "sfx/v/s025.mp4", "sfx/v/s026.mp4", "sfx/v/s027.mp4", "sfx/v/s028.mp4", "sfx/v/s029.mp4", "sfx/v/s030.mp4", "sfx/v/s031.mp4", "sfx/v/s032.mp4", "sfx/v/s033.mp4", "sfx/v/s034.mp4", "sfx/v/s035.mp4", "sfx/v/s036.mp4", "sfx/v/s037.mp4", "sfx/v/s038.mp4", "sfx/v/s039.mp4", "sfx/v/s040.mp4", "sfx/v/s041.mp4", "sfx/v/s042.mp4", "sfx/v/s043.mp4", "sfx/v/s044.mp4", "sfx/v/s045.mp4", "sfx/v/s046.mp4", "sfx/v/s047.mp4", "sfx/v/s048.mp4", "sfx/v/s049.mp4", "sfx/v/s050.mp4", "sfx/v/s051.mp4", "sfx/v/s052.mp4", "sfx/v/s053.mp4", "sfx/v/s054.mp4", "sfx/v/s055.mp4", "sfx/v/s056.mp4", "sfx/v/s057.mp4", "sfx/v/s058.mp4", "sfx/v/s059.mp4", "sfx/v/s060.mp4", "sfx/v/s061.mp4", "sfx/v/s062.mp4", "sfx/v/s063.mp4", "sfx/v/s064.mp4", "sfx/v/s065.mp4", "sfx/v/s066.mp4", "sfx/v/s067.mp4", "sfx/v/s068.mp4", "sfx/v/s069.mp4", "sfx/v/s070.mp4", "sfx/v/s071.mp4", "sfx/v/s072.mp4", "sfx/v/s073.mp4", "sfx/v/s074.mp4", "sfx/v/s075.mp4", "sfx/v/s076.mp4", "sfx/v/s077.mp4", "sfx/v/s078.mp4", "sfx/v/s079.mp4", "sfx/v/s080.mp4", "sfx/v/s081.mp4", "sfx/v/s082.mp4", "sfx/v/s083.mp4", "sfx/v/s084.mp4", "sfx/v/s085.mp4", "sfx/v/s086.mp4", "sfx/v/s087.mp4", "sfx/v/s088.mp4", "sfx/v/s089.mp4", "sfx/v/s090.mp4", "sfx/v/s091.mp4", "sfx/v/s092.mp4", "sfx/v/s093.mp4", "sfx/v/s094.mp4", "sfx/v/s095.mp4", "sfx/v/s096.mp4", "sfx/v/s097.mp4", "sfx/v/s098.mp4", "sfx/v/s099.mp4", "sfx/v/s100.mp4", "sfx/v/s101.mp4", "sfx/v/s102.mp4", "sfx/v/s103.mp4", "sfx/v/s104.mp4", "sfx/v/s105.mp4", "sfx/v/s106.mp4", "sfx/v/s107.mp4", "sfx/v/s108.mp4", "sfx/v/s109.mp4", "sfx/v/s110.mp4", "sfx/v/s111.mp4", "sfx/v/s112.mp4", "sfx/v/s113.mp4", "sfx/v/s114.mp4", "sfx/v/s115.mp4", "sfx/v/s116.mp4", "sfx/v/s117.mp4", "sfx/v/s118.mp4", "sfx/v/s119.mp4", "sfx/v/s120.mp4", "sfx/v/s121.mp4", "sfx/v/s122.mp4", "sfx/v/s123.mp4", "sfx/v/s124.mp4", "sfx/v/s125.mp4", "sfx/v/s126.mp4", "sfx/v/s127.mp4", "sfx/v/s128.mp4", "sfx/v/s129.mp4", "sfx/v/s130.mp4", "sfx/v/s131.mp4", "sfx/v/s132.mp4", "sfx/v/s133.mp4", "sfx/v/s134.mp4", "sfx/v/s135.mp4", "sfx/v/s136.mp4", "sfx/v/s137.mp4", "sfx/v/s138.mp4", "sfx/v/s139.mp4", "sfx/v/s140.mp4", "sfx/v/s141.mp4", "sfx/v/s142.mp4", "sfx/v/s143.mp4", "sfx/v/s144.mp4", "sfx/v/s145.mp4", "sfx/v/s146.mp4", "sfx/v/s147.mp4", "sfx/v/s148.mp4", "sfx/v/s149.mp4", "sfx/v/s150.mp4", "sfx/v/s151.mp4", "sfx/v/s152.mp4", "sfx/v/s153.mp4", "sfx/v/s154.mp4", "sfx/v/s155.mp4", "sfx/v/s156.mp4", "sfx/v/s157.mp4", "sfx/v/s158.mp4", "sfx/v/s159.mp4", "sfx/v/s160.mp4", "sfx/v/s161.mp4", "sfx/v/s162.mp4", "sfx/v/s163.mp4", "sfx/v/s164.mp4", "sfx/v/s165.mp4", "sfx/v/s166.mp4", "sfx/v/s167.mp4", "sfx/v/s168.mp4", "sfx/v/s169.mp4", "sfx/v/s170.mp4", "sfx/v/s171.mp4", "sfx/v/s172.mp4", "sfx/v/s173.mp4", "sfx/v/s174.mp4", "sfx/v/s175.mp4", "sfx/v/s176.mp4", "sfx/v/s177.mp4", "sfx/v/s178.mp4", "sfx/v/s179.mp4", "sfx/v/s180.mp4", "sfx/v/s181.mp4", "sfx/v/s182.mp4", "sfx/v/s183.mp4", "sfx/v/s184.mp4", "sfx/v/s185.mp4", "sfx/v/s186.mp4", "sfx/v/s187.mp4", "sfx/v/s188.mp4", "sfx/v/s189.mp4", "sfx/v/s190.mp4", "sfx/v/s191.mp4", "sfx/v/s192.mp4", "sfx/v/s193.mp4", "sfx/v/s194.mp4", "sfx/v/s195.mp4", "sfx/v/s196.mp4", "sfx/v/s197.mp4", "sfx/v/s198.mp4", "sfx/v/s199.mp4", "sfx/v/s200.mp4", "sfx/v/s201.mp4", "sfx/v/s202.mp4", "sfx/v/s203.mp4", "sfx/v/s204.mp4", "sfx/v/s205.mp4", "sfx/v/s206.mp4", "sfx/v/s207.mp4", "sfx/v/s208.mp4", "sfx/v/s209.mp4", "sfx/v/s210.mp4", "sfx/v/s211.mp4", "sfx/v/s212.mp4", "sfx/v/s213.mp4", "sfx/v/s214.mp4", "sfx/v/s215.mp4", "sfx/v/s216.mp4", "sfx/v/s217.mp4", "sfx/v/s218.mp4", "sfx/v/s219.mp4", "sfx/v/s220.mp4", "sfx/v/s221.mp4", "sfx/v/s222.mp4", "sfx/v/s223.mp4", "sfx/v/s224.mp4", "sfx/v/s225.mp4", "sfx/v/s226.mp4", "sfx/v/s227.mp4", "sfx/v/s228.mp4", "sfx/v/s229.mp4", "sfx/v/s230.mp4", "sfx/v/s231.mp4", "sfx/v/s232.mp4", "sfx/v/s233.mp4", "sfx/v/s234.mp4", "sfx/v/s235.mp4", "sfx/v/s236.mp4", "sfx/v/s237.mp4", "sfx/v/s238.mp4", "sfx/v/s239.mp4", "sfx/v/s240.mp4", "sfx/v/s241.mp4", "sfx/v/s242.mp4", "sfx/v/s243.mp4", "sfx/v/s244.mp4", "sfx/v/s245.mp4", "sfx/v/s246.mp4", "sfx/v/s247.mp4", "sfx/v/s248.mp4", "sfx/v/s249.mp4", "sfx/v/s250.mp4", "sfx/v/s251.mp4", "sfx/v/s252.mp4", "sfx/v/s253.mp4", "sfx/v/s254.mp4", "sfx/v/s255.mp4", "sfx/v/s256.mp4", "sfx/v/s257.mp4", "sfx/v/s258.mp4", "sfx/v/s259.mp4", "sfx/v/s260.mp4", "sfx/v/s261.mp4", "sfx/v/s262.mp4", "sfx/v/s263.mp4", "sfx/v/s264.mp4", "sfx/v/s265.mp4", "sfx/v/s266.mp4", "sfx/v/s267.mp4", "sfx/v/s268.mp4", "sfx/v/s269.mp4", "sfx/v/s270.mp4", "sfx/v/s271.mp4", "sfx/v/s272.mp4", "sfx/v/s273.mp4", "sfx/v/s274.mp4", "sfx/v/s275.mp4", "sfx/v/s276.mp4", "sfx/v/s277.mp4", "sfx/v/s278.mp4", "sfx/v/s279.mp4", "sfx/v/s280.mp4", "sfx/v/s281.mp4", "sfx/v/s282.mp4", "sfx/v/s283.mp4", "sfx/v/s284.mp4", "sfx/v/s285.mp4", "sfx/v/s286.mp4", "sfx/v/s287.mp4", "sfx/v/s288.mp4", "sfx/v/s289.mp4", "sfx/v/s290.mp4", "sfx/v/s291.mp4", "sfx/v/s292.mp4", "sfx/v/s293.mp4", "sfx/v/s294.mp4", "sfx/v/s295.mp4", "sfx/v/s296.mp4", "sfx/v/s297.mp4", "sfx/v/s298.mp4", "sfx/v/s299.mp4", "sfx/v/s300.mp4", "sfx/v/s301.mp4", "sfx/v/s302.mp4", "sfx/v/s303.mp4", "sfx/v/s304.mp4", "sfx/v/s305.mp4", "sfx/v/s306.mp4", "sfx/v/s307.mp4", "sfx/v/s308.mp4", "sfx/v/s309.mp4", "sfx/v/s310.mp4", "sfx/v/s311.mp4", "sfx/v/s312.mp4", "sfx/v/s313.mp4", "sfx/v/s314.mp4", "sfx/v/s315.mp4", "sfx/v/s316.mp4", "sfx/v/s317.mp4", "sfx/v/s318.mp4", "sfx/v/s319.mp4", "sfx/v/s320.mp4", "sfx/v/s321.mp4", "sfx/v/s322.mp4", "sfx/v/s323.mp4", "sfx/v/s324.mp4", "sfx/v/s325.mp4", "sfx/v/s326.mp4", "sfx/v/s327.mp4", "sfx/v/s328.mp4", "sfx/v/s329.mp4", "sfx/v/s330.mp4", "sfx/v/s331.mp4", "sfx/v/s332.mp4", "sfx/v/s333.mp4", "sfx/v/s334.mp4", "sfx/v/s335.mp4", "sfx/v/s336.mp4", "sfx/v/s337.mp4", "sfx/v/s338.mp4", "sfx/v/s339.mp4", "sfx/v/s340.mp4", "sfx/v/s341.mp4", "sfx/v/s342.mp4", "sfx/v/s343.mp4", "sfx/v/s344.mp4", "sfx/v/s345.mp4", "sfx/v/s346.mp4", "sfx/v/s347.mp4", "sfx/v/s348.mp4", "sfx/v/s349.mp4", "sfx/v/s350.mp4", "sfx/v/s351.mp4", "sfx/v/s352.mp4", "sfx/v/s353.mp4", "sfx/v/s354.mp4", "sfx/v/s355.mp4", "sfx/v/s356.mp4", "sfx/v/s357.mp4", "sfx/v/s358.mp4", "sfx/v/s359.mp4", "sfx/v/s360.mp4", "sfx/v/s361.mp4", "sfx/v/s362.mp4", "sfx/v/s363.mp4", "sfx/v/s364.mp4", "sfx/v/s365.mp4", "sfx/v/s366.mp4", "sfx/v/s367.mp4", "sfx/v/s368.mp4", "sfx/v/s369.mp4", "sfx/v/s370.mp4", "sfx/v/s371.mp4", "sfx/v/s372.mp4", "sfx/v/s373.mp4", "sfx/v/s374.mp4", "sfx/v/s375.mp4", "sfx/v/s376.mp4", "sfx/v/s377.mp4", "sfx/v/s378.mp4", "sfx/v/s379.mp4", "sfx/v/s380.mp4", "sfx/v/s381.mp4", "sfx/v/s382.mp4", "sfx/v/s383.mp4", "sfx/v/s384.mp4", "sfx/v/s385.mp4", "sfx/v/s386.mp4", "sfx/v/s387.mp4", "sfx/v/s388.mp4", "sfx/v/s389.mp4", "sfx/v/s390.mp4", "sfx/v/s391.mp4", "sfx/v/s392.mp4", "sfx/v/s393.mp4", "sfx/v/s394.mp4", "sfx/v/s395.mp4", "sfx/v/s396.mp4", "sfx/v/s397.mp4", "sfx/v/s398.mp4", "sfx/v/s399.mp4", "sfx/v/s400.mp4", "manifest.webmanifest"];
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
