const CACHE_NAME = "talkvance-v5";
const TTS_CACHE_NAME = "talkvance-tts-v1";
const SHELL_ASSETS = [
  "/",
  "/phonics.html",
  "/stories.html",
  "/frameworks.html",
  "/manifest.json",
  "/static/css/style-new.css?v=9",
  "/static/javascript/talkvance-engine.js?v=4",
  "/static/javascript/callbacks.js?v=9",
  "/static/images/talkvance_logo_v2.png?v=3",
  "/static/images/talkvance_logo_v2_dark.png?v=3",
  "/static/images/whatsapp_circle.png",
  "/data/offline_en.json",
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
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== TTS_CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Cache immutable /api/tts MP3s locally (with full Range support for iOS Safari)
  if (url.pathname === "/api/tts") {
    const cacheKey = new Request(url.href, { method: "GET" });
    const rangeHeader = req.headers.get("range");
    event.respondWith(
      caches.open(TTS_CACHE_NAME).then(async (cache) => {
        let baseRes = await cache.match(cacheKey);
        if (!baseRes) {
          const fresh = await fetch(cacheKey);
          if (fresh && fresh.status === 200) {
            cache.put(cacheKey, fresh.clone()).catch(() => {});
            baseRes = fresh;
          } else {
            return fresh;
          }
        }
        if (!rangeHeader) return baseRes;
        const buf = await baseRes.arrayBuffer();
        const m = /bytes=(\d*)-(\d*)/.exec(rangeHeader);
        if (!m) return new Response(buf, { status: 200, headers: { "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes" } });
        const total = buf.byteLength;
        const start = m[1] ? parseInt(m[1], 10) : 0;
        const end = m[2] ? Math.min(parseInt(m[2], 10), total - 1) : total - 1;
        const slice = buf.slice(start, end + 1);
        return new Response(slice, {
          status: 206,
          headers: {
            "Content-Type": "audio/mpeg",
            "Content-Range": `bytes ${start}-${end}/${total}`,
            "Content-Length": String(slice.byteLength),
            "Accept-Ranges": "bytes",
          },
        });
      })
    );
    return;
  }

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
