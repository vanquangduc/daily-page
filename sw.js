// tự sinh bởi pwa.py
const PREFIX = "my2027-", CACHE = PREFIX + "12ea60b1295a", FONTS = PREFIX + "fonts";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];
self.addEventListener("install", e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== "GET") return;
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(FONTS).then(c => c.match(r).then(hit => hit || fetch(r).then(res => {
      if (res.ok || res.type === "opaque") c.put(r, res.clone());
      return res;
    }))));
  } else if (url.origin === location.origin && url.href.startsWith(self.registration.scope)) {
    e.respondWith(caches.open(CACHE).then(c => c.match(r, { ignoreSearch: true })
      .then(hit => hit || (r.mode === "navigate" ? c.match("index.html") : null))
      .then(hit => hit || fetch(r))));
  }
});
