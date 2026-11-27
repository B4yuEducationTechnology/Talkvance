const CACHE_NAME = "talkvance-v3";
const SHELL_ASSETS = [
  "/",
  "/phonics.html",
  "/stories.html",
  "/frameworks.html",
  "/manifest.json",
  "/static/css/style-new.css?v=8",
  "/static/javascript/talkvance-engine.js?v=2",
  "/static/javascript/callbacks.js?v=7",
  "/static/images/talkvance_logo_v2.png?v=3",
  "/static/images/talkvance_logo_v2_dark.png?v=3",
  "/static/images/whatsapp_circle.png",
  "/data/offline_az.json",
  "/data/stories_az.json",
  "/data/az_word_audio.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.pathname.startsWith("/api/") || url.pathname === "/translate" || url.pathname === "/health") {
    return;
  }
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      });
    })
  );
});
