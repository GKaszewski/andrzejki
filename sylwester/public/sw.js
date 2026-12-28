// Minimal offline support: the party Wi-Fi will die at 23:58, guaranteed.
// Bump when the rendered art changes: /art/*.webp names are not hashed, and a new
// cache name is what makes old copies get dropped in "activate".
const CACHE = "sylwester-v3";

// The built JS/CSS (hashed names) and the fonts the CSS points at. They load on the
// first visit before this worker controls the page, so the fetch handler never sees
// them; without this, the first offline visit is a blank page.
const precacheBuild = async (cache) => {
  const html = await (await fetch("/")).text();
  const assets = [...new Set(html.match(/\/assets\/[^"']+/g) ?? [])];
  const fonts = [];
  for (const css of assets.filter((a) => a.endsWith(".css"))) {
    const text = await (await fetch(css)).text();
    // only the Latin subsets: Polish needs latin-ext, nothing on screen is Cyrillic or Greek
    for (const m of text.matchAll(/url\((\/assets\/[^)]*latin[^)]*\.woff2)\)/g)) fonts.push(m[1]);
  }
  // JS and CSS are required: without them nothing runs offline. Fonts are a nicety;
  // one timing out on weak Wi-Fi must not cost the guest the whole offline install.
  await cache.addAll(assets);
  await Promise.all(
    [...new Set(fonts)].map((f) => cache.add(f).catch((err) => console.warn("font precache failed", f, err)))
  );
};

// Every rendered sprite, so a station first opened after the Wi-Fi dies still has
// its pictures. Best effort, like the fonts.
const precacheArt = (cache) =>
  fetch("/art/manifest.json")
    .then((res) => res.json())
    .then((urls) => cache.addAll(urls))
    .catch((err) => console.warn("art precache failed", err));

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c
          .addAll(["/", "/manifest.webmanifest", "/icon.svg"])
          .then(() => precacheBuild(c))
          .then(() => precacheArt(c))
      )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    // network first, fall back to the cached app shell (any ?s=… URL works offline)
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put("/", copy));
          return res;
        })
        .catch(() => caches.match("/", { ignoreVary: true }))
    );
    return;
  }

  // hashed assets: cache first. ignoreVary: servers send "Vary: Origin", and the
  // page's crossorigin <script>/<link> requests carry an Origin header the precache
  // fetches did not, so a plain match would miss every precached asset.
  e.respondWith(
    caches.match(req, { ignoreVary: true }).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
    )
  );
});
