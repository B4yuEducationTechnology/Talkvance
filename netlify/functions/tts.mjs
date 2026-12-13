/**
 * TalkVance Netlify Function: High-Reliability Native Multi-Language TTS Proxy
 * - 3-endpoint automatic fallback cascade (tw-ob -> gtx -> dict-chrome-ex)
 * - Per-instance warm RAM LRU cache + Netlify Global Durable CDN cache
 * - Concurrent multi-chunk fetching for long Hard sentences
 * - Supports all 14 practice languages + Google Translate output languages
 */

import { guardRequest, SECURITY_HEADERS } from "./_security.mjs";

const LANG_CODE_MAP = {
  en: "en",
  de: "de",
  id: "id",
  es: "es",
  zh: "zh-CN",
  tr: "tr",
  it: "it",
  ru: "ru",
  fr: "fr",
  hi: "hi",
  ur: "ur",
  ja: "ja",
  ko: "ko",
  ar: "ar",
  vi: "vi",
  th: "th",
  ms: "ms",
  pt: "pt",
  az: "tr", // Fallback only for custom unseen AZ words; dataset/story AZ words use static az-AZ-BanuNeural MP3s
};

const BREAK_CHARS = ["。", "！", "？", "।", "؟", ".", "!", "?", "、", "，", "،", ",", " "];

const TTS_ENDPOINTS = [
  (tl, part) =>
    `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(part)}`,
  (tl, part) =>
    `https://translate.google.com/translate_tts?ie=UTF-8&client=gtx&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(part)}`,
  (tl, part) =>
    `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=dict-chrome-ex&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(part)}`,
];

// Warm in-memory LRU cache inside serverless instance
const MAX_MEM_ENTRIES = 200;
const memCache = new Map();

function memGet(key) {
  const val = memCache.get(key);
  if (!val) return null;
  memCache.delete(key);
  memCache.set(key, val);
  return val;
}

function memSet(key, buf) {
  if (memCache.has(key)) memCache.delete(key);
  memCache.set(key, buf);
  if (memCache.size > MAX_MEM_ENTRIES) {
    const oldest = memCache.keys().next().value;
    memCache.delete(oldest);
  }
}

function splitChunks(text, maxLen = 175) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return [clean];
  const chunks = [];
  let remaining = clean;
  while (remaining.length > maxLen) {
    let cut = -1;
    const windowStr = remaining.slice(0, maxLen + 1);
    for (const sep of BREAK_CHARS) {
      const idx = windowStr.lastIndexOf(sep);
      if (idx >= 35) {
        cut = idx + sep.length;
        break;
      }
    }
    if (cut < 35) cut = maxLen;
    const piece = remaining.slice(0, cut).trim();
    if (piece) chunks.push(piece);
    remaining = remaining.slice(cut).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

async function fetchFromEndpoint(ttsUrl, timeoutMs = 1600) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const upstream = await fetch(ttsUrl, {
      signal: ctrl.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        Referer: "https://translate.google.com/",
        Accept: "audio/mpeg, audio/*;q=0.9, */*;q=0.5",
      },
    });
    if (!upstream.ok) {
      throw new Error(`Upstream HTTP ${upstream.status}`);
    }
    const ct = (upstream.headers.get("content-type") || "").toLowerCase();
    const bytes = new Uint8Array(await upstream.arrayBuffer());
    if (bytes.byteLength < 128 || (ct && ct.includes("text/html"))) {
      throw new Error("Invalid non-audio TTS response");
    }
    return bytes;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchTtsChunk(tl, part) {
  // Race the two fastest endpoints in parallel (cuts worst-case cold wait from 15s to <1.6s)
  try {
    return await Promise.any([
      fetchFromEndpoint(TTS_ENDPOINTS[0](tl, part), 1600),
      fetchFromEndpoint(TTS_ENDPOINTS[1](tl, part), 1600),
    ]);
  } catch (raceErr) {
    return await fetchFromEndpoint(TTS_ENDPOINTS[2](tl, part), 1600);
  }
}

function concatUint8Arrays(chunks) {
  let total = 0;
  for (const c of chunks) total += c.byteLength;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}

function audioResponse(audio) {
  return new Response(audio, {
    status: 200,
    headers: {
      "Content-Type": "audio/mpeg",
      "Content-Length": String(audio.byteLength),
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Netlify-CDN-Cache-Control": "public, durable, max-age=31536000, immutable",
      "Netlify-Vary": "query=text|lang",
      ...SECURITY_HEADERS,
    },
  });
}

export default async (req) => {
  const blocked = guardRequest(req, { bucket: "tts", maxPerMin: 90, maxBytes: 16384 });
  if (blocked) return blocked;

  const url = new URL(req.url);
  const text = (url.searchParams.get("text") || "").trim().slice(0, 600);
  const lang = (url.searchParams.get("lang") || "en").toLowerCase().trim();

  if (!text) {
    return new Response(null, { status: 400 });
  }

  const tl = LANG_CODE_MAP[lang] || "en";
  const cacheKey = `${tl}:${text}`;
  const cached = memGet(cacheKey);
  if (cached) {
    return audioResponse(cached);
  }

  const parts = splitChunks(text, 175);

  try {
    const buffers = await Promise.all(parts.map((part) => fetchTtsChunk(tl, part)));
    const audio = buffers.length === 1 ? buffers[0] : concatUint8Arrays(buffers);
    memSet(cacheKey, audio);
    return audioResponse(audio);
  } catch (err) {
    console.error("TTS proxy error:", err);
    return new Response(null, { status: 502 });
  }
};

export const config = {
  path: "/api/tts",
  method: ["GET"],
};
