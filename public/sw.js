// UBK Finance service worker: caches the app shell for fast, installable, offline-opening use.
// It NEVER caches /api/ requests, so financial data is always fetched live from the server.
const V = "ubk-v4";
const SHELL = ["/", "/index.html", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  if (u.origin === location.origin && u.pathname.startsWith("/api/")) return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then((x) => { const c = x.clone(); caches.open(V).then((h) => h.put("/index.html", c)); return x; }).catch(() => caches.match("/index.html")));
    return;
  }
  if (u.origin === location.origin) {
    e.respondWith(caches.match(r).then((m) => m || fetch(r).then((x) => { const c = x.clone(); caches.open(V).then((h) => h.put(r, c)); return x; })));
    return;
  }
  if (/(^|\.)cdnjs\.cloudflare\.com$|fonts\.(googleapis|gstatic)\.com$/.test(u.host)) {
    e.respondWith(caches.open(V).then((c) => c.match(r).then((m) => {
      const f = fetch(r).then((x) => { c.put(r, x.clone()); return x; }).catch(() => m);
      return m || f;
    })));
  }
});
