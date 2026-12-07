// Cache hors ligne : PL-screen’ fonctionne en classe sans réseau après une première visite.
// Pour publier une nouvelle version : change le numéro de CACHE ci-dessous.
// Seuls les fichiers du dépôt sont mis en cache : les autres origines (YouTube) ne passent jamais par ce cache.
const CACHE = "plscreen-v12";
const SHELL = ["./", "index.html", "manifest.json", "icon-32.png", "icon-180.png", "icon-512.png", "icon-maskable-512.png",
  "fonts/atkinson-400.woff2", "fonts/atkinson-400-i.woff2", "fonts/atkinson-700.woff2", "fonts/lexend.woff2",
  "stickers/s01.png", "stickers/s02.png", "stickers/s03.png", "stickers/s04.png", "stickers/s05.png", "stickers/s06.png",
  "stickers/s07.png", "stickers/s08.png", "stickers/s09.png", "stickers/s10.png", "stickers/s11.png",
  "stickers/s12.png", "stickers/s13.png", "stickers/s14.png", "stickers/s15.png", "stickers/s16.png", "stickers/s17.png",
  "stickers/s18.png", "stickers/s19.png", "stickers/s20.png", "stickers/s21.png", "stickers/s22.png", "stickers/s23.png",
  "fonds/lac.jpg", "fonds/lac-mini.jpg", "fonds/cactus.jpg", "fonds/cactus-mini.jpg", "fonds/route.jpg", "fonds/route-mini.jpg",
  "lib/pdfjs/pdf.min.mjs", "lib/pdfjs/pdf.worker.min.mjs"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.indexOf("plscreen-") === 0 && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    if (req.mode === "navigate" || url.pathname.endsWith(".html")) { // page : réseau d'abord, copie locale en secours
      const key = new Request(url.origin + url.pathname);
      try { const r = await fetch(req, { cache: "no-cache" }); if (r.ok) await c.put(key, r.clone()); return r; }
      catch (_) { return (await c.match(key)) || (await c.match("index.html")) || Response.error(); }
    }
    const hit = await c.match(req);
    if (hit) return hit;
    try { const r = await fetch(req); if (r.ok) await c.put(req, r.clone()); return r; }
    catch (_) { return Response.error(); }
  })());
});
