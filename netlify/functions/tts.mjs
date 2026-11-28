/**
 * TalkVance Netlify Function: Native Multi-Language TTS Proxy (Durable CDN Cached)
 * Streams authentic native audio/mpeg for all 14 languages (en, de, id, es, zh, tr,
 * it, ru, fr, hi, ur, ja, ko + Turkic fallback for unseen custom AZ words).
 * Pre-generated static az-AZ-BanuNeural MP3s handle all Azerbaijani phrases, stories & words.
 */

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
  az: "tr", // Fallback only for custom unseen AZ words; dataset/story AZ words use static az-AZ-BanuNeural MP3s
};

const BREAK_CHARS = ["。", "！", "？", "।", "؟", ".", "!", "?", "、", "，", "،", ",", " "];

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

async function fetchTtsChunk(tl, part, attempt = 0) {
  const ttsUrl =
    `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob` +
    `&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(part)}`;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const upstream = await fetch(ttsUrl, {
      signal: ctrl.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        Referer: "https://translate.google.com/",
      },
    });
    if (!upstream.ok) {
      if (attempt === 0 && (upstream.status === 429 || upstream.status >= 500)) {
        return fetchTtsChunk(tl, part, 1);
      }
      throw new Error(`Upstream TTS HTTP ${upstream.status}`);
    }
    const buf = Buffer.from(await upstream.arrayBuffer());
    if (buf.length < 128) {
      throw new Error("Empty upstream TTS payload");
    }
    return buf;
  } finally {
    clearTimeout(timer);
  }
}

export default async (req) => {
  const url = new URL(req.url);
  const text = (url.searchParams.get("text") || "").trim();
  const lang = (url.searchParams.get("lang") || "en").toLowerCase().trim();

  if (!text) {
    return new Response(null, { status: 400 });
  }

  const tl = LANG_CODE_MAP[lang] || "en";
  const parts = splitChunks(text, 175);

  try {
    // Fetch all chunks concurrently for multi-chunk Hard sentences (2x faster)
    const buffers = await Promise.all(parts.map((part) => fetchTtsChunk(tl, part)));
    const audio = buffers.length === 1 ? buffers[0] : Buffer.concat(buffers);

    return new Response(audio, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": String(audio.length),
        "Cache-Control": "public, max-age=31536000, immutable",
        "Netlify-CDN-Cache-Control": "public, durable, max-age=31536000, immutable",
        "Netlify-Vary": "query=text|lang",
      },
    });
  } catch (err) {
    console.error("TTS proxy error:", err);
    return new Response(null, { status: 502 });
  }
};

export const config = {
  path: "/api/tts",
  method: ["GET"],
};
