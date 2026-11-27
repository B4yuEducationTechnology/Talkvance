/**
 * TalkVance Netlify Function: Online Google Translate Proxy
 */

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

export default async (req) => {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const body = await req.json();
    const text = String(body.text || "").trim();
    const sourceLang = String(body.source_lang || "auto").trim();
    const targetLang = String(body.target_lang || "id").trim();

    if (!text) {
      return jsonResponse({ translated_text: "" });
    }

    const url =
      `https://translate.googleapis.com/translate_a/single?client=gtx` +
      `&sl=${encodeURIComponent(sourceLang)}&tl=${encodeURIComponent(targetLang)}` +
      `&dt=t&q=${encodeURIComponent(text)}`;

    const resp = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" },
    });

    if (!resp.ok) {
      return jsonResponse({ translated_text: "", error: `Upstream status ${resp.status}` }, 502);
    }

    const raw = await resp.json();
    const translated = Array.isArray(raw?.[0])
      ? raw[0].map((part) => (Array.isArray(part) && part[0] ? part[0] : "")).join("")
      : "";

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
