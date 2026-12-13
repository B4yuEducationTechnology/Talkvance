const CACHE_NAME = "talkvance-v62";
const TTS_CACHE_NAME = "talkvance-tts-v1";
const SHELL_ASSETS = [
  "/",
  "/home",
  "/arena",
  "/speaking",
  "/phonics",
  "/stories",
  "/frameworks",
  "/grammar",
  "/vocabulary",
  "/private",
  "/conversations",
  "/ielts",
  "/privacy",
  "/manifest.json",
  "/static/css/style-new.css?v=63",
  "/static/javascript/talkvance-guard.js?v=58",
  "/static/javascript/talkvance-mascots.js?v=58",
  "/static/javascript/talkvance-audio.js?v=58",
  "/static/javascript/talkvance-icons.js?v=58",
  "/static/javascript/talkvance-modals.js?v=58",
  "/static/javascript/talkvance-wordtap.js?v=58",
  "/static/javascript/talkvance-i18n.js?v=58",
  "/static/javascript/talkvance-engine.js?v=58",
  "/static/javascript/talkvance-alphabets.js?v=58",
  "/static/javascript/talkvance-srs-ui.js?v=58",
  "/static/javascript/talkvance-verbs.js?v=58",
  "/static/javascript/talkvance-private.js?v=60",
  "/static/javascript/phoneme-diagnostics.js?v=1",
  "/static/javascript/callbacks.js?v=58",
  "/static/javascript/grammar.js?v=58",
  "/static/javascript/conversations.js?v=58",
  "/static/javascript/ielts.js?v=59",
  "/static/images/talkvance_hero_stack_light.webp?v=58",
  "/static/images/talkvance_hero_stack_dark.webp?v=58",
  "/static/images/talkvance_logo_v2.png?v=3",
  "/static/images/talkvance_logo_v2_dark.png?v=3",
  "/static/images/ielts_logo.png?v=2",
  "/static/images/ielts_logo_dark.png?v=2",
  "/static/images/talktastic_logo.png?v=1",
  "/static/images/episoden_logo.png?v=1",
  "/static/images/whatsapp_circle.png",
  "/data/samples_en.json",
  "/data/offline_en.json",
  "/data/grammar_a1.json?v=58",
  "/data/grammar_en_exams.json?v=58",
  "/data/conversations_en.json?v=58",
  "/data/ielts_data.json?v=58"
];

// Deduplicate concurrent fetches for the exact same audio URL so preload + tap never race
const inflightAudio = new Map();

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

async function buildRangeResponse(baseRes, rangeHeader, contentType) {
  if (!rangeHeader) return baseRes;
  const buf = await baseRes.arrayBuffer();
  const total = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(rangeHeader);
  if (!m || total === 0) {
    return new Response(buf, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(total),
        "Accept-Ranges": "bytes",
      },
    });
  }
  const start = m[1] ? Math.min(parseInt(m[1], 10), Math.max(0, total - 1)) : 0;
  const end = m[2] ? Math.min(parseInt(m[2], 10), total - 1) : total - 1;
  const slice = buf.slice(start, end + 1);
  return new Response(slice, {
    status: 206,
    headers: {
      "Content-Type": contentType,
      "Content-Range": `bytes ${start}-${end}/${total}`,
      "Content-Length": String(slice.byteLength),
      "Accept-Ranges": "bytes",
    },
  });
}

async function fetchAndCacheAudio(cacheName, href) {
  const cache = await caches.open(cacheName);
  const cacheKey = new Request(href, { method: "GET" });
  const hit = await cache.match(cacheKey);
  if (hit) return hit;

  let pending = inflightAudio.get(href);
  if (!pending) {
    pending = (async () => {
      try {
        const res = await fetch(cacheKey);
        if (res && res.status === 200) {
          const buf = await res.arrayBuffer();
          if (buf.byteLength >= 128) {
            const ct = res.headers.get("Content-Type") || "audio/mpeg";
            const stored = new Response(buf, {
              status: 200,
              headers: {
                "Content-Type": ct,
                "Content-Length": String(buf.byteLength),
                "Accept-Ranges": "bytes",
              },
            });
            await cache.put(cacheKey, stored.clone()).catch(() => {});
            return stored;
          }
        }
        return new Response(null, { status: res ? res.status : 502 });
      } catch {
        return new Response(null, { status: 503, statusText: "Offline" });
      } finally {
        inflightAudio.delete(href);
      }
    })();
    inflightAudio.set(href, pending);
  }
  const result = await pending;
  return result.clone();
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // 1. Audio routes (/api/tts & /static/audio/*): deduplicated, cached, Range-safe, and offline-safe
  if (url.pathname === "/api/tts" || url.pathname.startsWith("/static/audio/")) {
    const targetCache = url.pathname === "/api/tts" ? TTS_CACHE_NAME : CACHE_NAME;
    const rangeHeader = req.headers.get("range");
    event.respondWith(
      fetchAndCacheAudio(targetCache, url.href)
        .then((res) => {
          if (!res || res.status !== 200) return res || new Response(null, { status: 503 });
          const ct = res.headers.get("Content-Type") || "audio/mpeg";
          return buildRangeResponse(res, rangeHeader, ct);
        })
        .catch(() => new Response(null, { status: 503, statusText: "Offline" }))
    );
    return;
  }

  // 2. Dynamic API routes: never cache
  if (url.pathname.startsWith("/api/") || url.pathname === "/translate" || url.pathname === "/health") {
    return;
  }

  // 3. HTML page navigations: NETWORK-FIRST so desktop & mobile ALWAYS see fresh updates immediately,
  //    falling back seamlessly to the cached page only when offline!
  const accept = req.headers.get("accept") || "";
  const isHtmlNav =
    req.mode === "navigate" ||
    accept.includes("text/html") ||
    url.pathname === "/" ||
    url.pathname.endsWith(".html") ||
    url.pathname === "/phonics" ||
    url.pathname === "/stories" ||
    url.pathname === "/frameworks" ||
    url.pathname === "/grammar" ||
    url.pathname === "/conversations" ||
    url.pathname === "/ielts";

  if (isHtmlNav) {
    // Stale-While-Revalidate: instant <5ms navigation from cache + silent background refresh!
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(req).then((cached) => {
          const networkPromise = fetch(req, { cache: "no-cache" })
            .then((res) => {
              if (res && res.status === 200 && res.type === "basic") {
                cache.put(req, res.clone()).catch(() => {});
              }
              return res;
            })
            .catch(() => null);
          if (cached) {
            event.waitUntil(networkPromise);
            return cached;
          }
          return networkPromise.then((res) => res || cache.match("/") || new Response("Offline", { status: 503 }));
        })
      )
    );
    return;
  }

  // 4. Data packs (/data/*): Stale-While-Revalidate so curriculum updates never get stuck!
  if (url.pathname.startsWith("/data/")) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(req).then((cached) => {
          const networkPromise = fetch(req)
            .then((res) => {
              if (res && res.status === 200 && res.type === "basic") {
                cache.put(req, res.clone()).catch(() => {});
              }
              return res;
            })
            .catch(() => null);
          if (cached) {
            event.waitUntil(networkPromise);
            return cached;
          }
          return networkPromise.then((res) => res || new Response("", { status: 503 }));
        })
      )
    );
    return;
  }

  // 5. Versioned static assets (CSS, JS, images): cache-first with clean offline fallback
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => new Response("", { status: 503, statusText: "Offline" }));
    })
  );
});
