/**
 * TalkVolve Netlify Function: Online Translation Proxy
 * Uses Google Translate with automatic MyMemory API fallback so translations work reliably from serverless IPs.
 */

import { guardRequest, SECURITY_HEADERS } from "./_security.mjs";

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": status === 200 ? "public, max-age=3600" : "no-store",
      ...SECURITY_HEADERS,
    },
  });
}

async function tryGoogleTranslate(text, sourceLang, targetLang) {
  const url =
    `https://translate.googleapis.com/translate_a/single?client=gtx` +
    `&sl=${encodeURIComponent(sourceLang)}&tl=${encodeURIComponent(targetLang)}` +
    `&dt=t&q=${encodeURIComponent(text)}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3500);
  try {
    const resp = await fetch(url, {
      signal: ctrl.signal,
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" },
    });
    if (!resp.ok) return "";
    const raw = await resp.json();
    return Array.isArray(raw?.[0])
      ? raw[0].map((part) => (Array.isArray(part) && part[0] ? part[0] : "")).join("").trim()
      : "";
  } catch {
    return "";
  } finally {
    clearTimeout(timer);
  }
}

async function tryMyMemoryTranslate(text, sourceLang, targetLang) {
  const src = sourceLang === "auto" ? "en" : sourceLang.split("-")[0];
  const tgt = targetLang === "zh-CN" ? "zh-CN" : targetLang.split("-")[0];
  if (src === tgt) return text;
  const url =
    `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}` +
    `&langpair=${encodeURIComponent(`${src}|${tgt}`)}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4500);
  try {
    const resp = await fetch(url, { signal: ctrl.signal });
    if (!resp.ok) return "";
    const raw = await resp.json();
    const out = String(raw?.responseData?.translatedText || "").trim();
    if (!out || out.toUpperCase().includes("MYMEMORY WARNING")) return "";
    return out;
  } catch {
    return "";
  } finally {
    clearTimeout(timer);
  }
}

export default async (req) => {
  const blocked = guardRequest(req, { bucket: "translate", maxPerMin: 40, maxBytes: 32768 });
  if (blocked) return blocked;
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const body = await req.json();
    const text = String(body.text || "").trim().slice(0, 800);
    const sourceLang = String(body.source_lang || "auto").trim();
    const targetLang = String(body.target_lang || "id").trim();

    if (!text) {
      return jsonResponse({ translated_text: "" });
    }

    let translated = await tryGoogleTranslate(text, sourceLang, targetLang);
    if (!translated) {
      translated = await tryMyMemoryTranslate(text, sourceLang, targetLang);
    }

    return jsonResponse({ translated_text: translated });
  } catch (err) {
    console.error("Translate function error:", err);
    return jsonResponse({ translated_text: "", error: "Translation service unreachable" }, 500);
  }
};

export const config = {
  path: "/translate",
  method: ["POST"],
};
