/**
 * TalkVance Shared API Security Shield (Netlify Functions + Cloudflare Pages Workers)
 * Zero Node-only imports: pure Web Standard Request/Response + sliding-window IP limiter.
 */

const ALLOWED_HOSTS = new Set([
  "talkvolve.com",
  "www.talkvolve.com",
  "talkvolve.pages.dev",
  "talkvolve.web.id",
  "www.talkvolve.web.id",
  "talkvance.netlify.app",
  "talkvance.pages.dev",
  "talkvance.web.id",
  "www.talkvance.web.id",
  "localhost",
  "127.0.0.1",
]);

export const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), geolocation=(), microphone=(self)",
  "X-Robots-Tag": "noindex, nofollow, noai, noimageai",
  "tdm-reservation": "1",
};

const rateMap = new Map();

export function getEnvVar(name) {
  try {
    if (globalThis.__TV_CF_ENV && globalThis.__TV_CF_ENV[name] !== undefined) {
      return String(globalThis.__TV_CF_ENV[name] || "").trim();
    }
  } catch (_) {}
  try {
    if (typeof Netlify !== "undefined" && Netlify.env?.get) {
      const v = Netlify.env.get(name);
      if (v) return String(v).trim();
    }
  } catch (_) {}
  try {
    if (typeof process !== "undefined" && process.env && process.env[name]) {
      return String(process.env[name]).trim();
    }
  } catch (_) {}
  return "";
}

export function secureJson(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...SECURITY_HEADERS,
    },
  });
}

function hostIsAllowed(hostname) {
  const h = String(hostname || "").toLowerCase().trim();
  if (!h) return false;
  if (ALLOWED_HOSTS.has(h)) return true;
  if (/^([a-z0-9-]+\.)?talk(vance|volve)[a-z0-9-]*\.pages\.dev$/.test(h) || h.endsWith("--talkvance.netlify.app")) return true;
  const extra = getEnvVar("ALLOWED_ORIGIN");
  if (extra) {
    for (const part of extra.split(",")) {
      const clean = part.trim().toLowerCase().replace(/^https?:\/\//, "").split(":")[0].split("/")[0];
      if (clean && clean === h) return true;
    }
  }
  return false;
}

export function isAllowedOrigin(req) {
  const origin = req.headers.get("origin") || "";
  const referer = req.headers.get("referer") || "";
  const fetchSite = (req.headers.get("sec-fetch-site") || "").toLowerCase();
  if (fetchSite === "same-origin") return true;

  if (origin) {
    try {
      return hostIsAllowed(new URL(origin).hostname);
    } catch (_) {
      return false;
    }
  }
  if (referer) {
    try {
      return hostIsAllowed(new URL(referer).hostname);
    } catch (_) {
      return false;
    }
  }
  // Allow same-host direct tool/health requests when req.url is our allowed host without cross-origin headers
  try {
    return hostIsAllowed(new URL(req.url).hostname);
  } catch (_) {
    return true;
  }
}

export function getClientIp(req) {
  const cf = req.headers.get("cf-connecting-ip");
  if (cf) return cf.trim();
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-nf-client-connection-ip") || "anon";
}

export function checkRateLimit(req, bucket = "api", maxPerMinute = 45) {
  const now = Date.now();
  const key = `${bucket}:${getClientIp(req)}`;
  let entry = rateMap.get(key);
  if (!entry || now - entry.windowStart >= 60000) {
    entry = { windowStart: now, count: 0 };
  }
  entry.count += 1;
  rateMap.set(key, entry);

  if (rateMap.size > 2000) {
    for (const [k, v] of rateMap.entries()) {
      if (now - v.windowStart >= 60000) rateMap.delete(k);
    }
  }

  if (entry.count > maxPerMinute) {
    const retryAfter = Math.max(1, Math.ceil((60000 - (now - entry.windowStart)) / 1000));
    return { ok: false, retryAfter };
  }
  return { ok: true, retryAfter: 0 };
}

export function guardRequest(req, { bucket = "api", maxPerMin = 45, maxBytes = 4 * 1024 * 1024 } = {}) {
  if (req.method === "OPTIONS") {
    return secureJson({ ok: true }, 200);
  }
  if (!isAllowedOrigin(req)) {
    return secureJson({ error: "Forbidden origin." }, 403);
  }
  const cl = Number(req.headers.get("content-length") || 0);
  if (cl > maxBytes) {
    return secureJson({ error: "Payload too large." }, 413);
  }
  const rl = checkRateLimit(req, bucket, maxPerMin);
  if (!rl.ok) {
    return new Response(JSON.stringify({ error: "Too many requests. Please slow down.", code: "RATE_LIMITED" }), {
      status: 429,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "Retry-After": String(rl.retryAfter),
        ...SECURITY_HEADERS,
      },
    });
  }
  return null;
}
