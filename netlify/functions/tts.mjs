/**
 * TalkVance Netlify Function: Native Multi-Language TTS Proxy
 * Streams authentic native audio/mpeg for English, German, Indonesian, Spanish,
 * Mandarin Chinese, Turkish, Italian, Russian (and Turkic fallback for unseen AZ words).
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
  az: "tr", // Fallback only for custom unseen AZ words; dataset/story AZ words use static az-AZ-BanuNeural MP3s
};

function splitChunks(text, maxLen = 180) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return [clean];
  const chunks = [];
  let remaining = clean;
  while (remaining.length > maxLen) {
    let cut = remaining.lastIndexOf(" ", maxLen);
    if (cut < 40) cut = maxLen;
    chunks.push(remaining.slice(0, cut).trim());
    remaining = remaining.slice(cut).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

export default async (req) => {
  const url = new URL(req.url);
  const text = (url.searchParams.get("text") || "").trim();
  const lang = (url.searchParams.get("lang") || "en").toLowerCase().trim();

  if (!text) {
    return new Response(null, { status: 400 });
  }

  const tl = LANG_CODE_MAP[lang] || "en";
  const parts = splitChunks(text, 180);

  try {
    const buffers = [];
    for (const part of parts) {
      const ttsUrl =
        `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob` +
        `&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(part)}`;
      const upstream = await fetch(ttsUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          Referer: "https://translate.google.com/",
        },
      });
      if (!upstream.ok) {
        return new Response(null, { status: 502 });
      }
      buffers.push(Buffer.from(await upstream.arrayBuffer()));
    }

    const audio = Buffer.concat(buffers);
    return new Response(audio, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": String(audio.length),
        "Cache-Control": "public, max-age=31536000, immutable",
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
