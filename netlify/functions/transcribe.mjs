/**
 * TalkVolve Netlify Function: High-Speed Groq Whisper Speech-to-Text Proxy
 * Supports all 16 languages (en, de, az, id, es, zh, tr, it, ru, fr, hi, ur, ja, ko, ar, pt).
 * Uses temperature=0 greedy decoding and optional mode="fast" (omits word timestamps for Frameworks).
 */

import { repairCulturalProperNouns } from "./_english_coach.mjs";
import { getEnvVar, guardRequest, SECURITY_HEADERS } from "./_security.mjs";

const ALLOWED_LANGS = new Set(["en", "de", "az", "id", "es", "zh", "tr", "it", "ru", "fr", "hi", "ur", "ja", "ko", "ar", "pt"]);
const FULL_TO_ISO = {
  english: "en", german: "de", azerbaijani: "az", indonesian: "id", spanish: "es",
  chinese: "zh", turkish: "tr", italian: "it", russian: "ru", french: "fr",
  hindi: "hi", urdu: "ur", japanese: "ja", korean: "ko", arabic: "ar", portuguese: "pt",
};

function base64ToUint8Array(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...SECURITY_HEADERS,
    },
  });
}

export default async (req) => {
  const blocked = guardRequest(req, { bucket: "transcribe", maxPerMin: 35, maxBytes: 8 * 1024 * 1024 });
  if (blocked) return blocked;
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const groqApiKey = getEnvVar("GROQ_API_KEY");

  if (!groqApiKey) {
    return jsonResponse(
      {
        error:
          "Speech recognition is not configured yet. Please add GROQ_API_KEY in Netlify Environment Variables and redeploy.",
        code: "MISSING_GROQ_KEY",
      },
      503
    );
  }

  try {
    const contentType = req.headers.get("content-type") || "";
    let audioBlob = null;
    let fileName = "recording.webm";
    let language = "en";
    let nativeLang = "en";
    let dualDetect = false;
    let mode = "words"; // "words" (Practice Arena) | "fast" (Frameworks, no word timestamp overhead)
    let contextPrompt = "";

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("audio");
      language = String(form.get("language") || "en").toLowerCase().trim();
      nativeLang = String(form.get("native_lang") || "en").toLowerCase().trim();
      dualDetect = String(form.get("dual_detect") || "") === "true";
      mode = String(form.get("mode") || "words").toLowerCase().trim();
      contextPrompt = String(form.get("context_prompt") || "").trim().slice(0, 360);
      if (!file || typeof file.arrayBuffer !== "function") {
        return jsonResponse({ error: "No audio file uploaded." }, 400);
      }
      audioBlob = file;
      fileName = file.name || "recording.webm";
    } else {
      const body = await req.json();
      language = String(body.language || "en").toLowerCase().trim();
      nativeLang = String(body.native_lang || "en").toLowerCase().trim();
      dualDetect = Boolean(body.dual_detect);
      mode = String(body.mode || "words").toLowerCase().trim();
      contextPrompt = String(body.context_prompt || "").trim().slice(0, 360);
      let b64 = String(body.base64Audio || "");
      let mime = "audio/webm";
      if (b64.includes(",")) {
        const [prefix, raw] = b64.split(",", 2);
        const match = prefix.match(/data:([^;]+);base64/i);
        if (match) mime = match[1];
        b64 = raw;
      }
      if (!b64) {
        return jsonResponse({ error: "No audio payload provided." }, 400);
      }
      const bytes = base64ToUint8Array(b64);
      const ext = mime.includes("mp4") ? "mp4" : mime.includes("wav") ? "wav" : mime.includes("ogg") ? "ogg" : "webm";
      fileName = `recording.${ext}`;
      audioBlob = new Blob([bytes], { type: mime });
    }

    if (audioBlob.size < 200) {
      return jsonResponse({ text: "", words: [], duration: 0 }, 200);
    }

    const upstreamForm = new FormData();
    upstreamForm.append("file", audioBlob, fileName);
    upstreamForm.append("model", "whisper-large-v3-turbo");
    upstreamForm.append("temperature", "0");

    if (mode === "fast" && !dualDetect) {
      upstreamForm.append("response_format", "json");
    } else {
      upstreamForm.append("response_format", "verbose_json");
      if (mode !== "fast") {
        upstreamForm.append("timestamp_granularities[]", "word");
      }
    }

    // When dualDetect is active for non-English (or non-English native), let Whisper auto-detect faithfully
    const shouldForceLang = !(dualDetect && (language !== "en" || nativeLang !== "en"));
    if (shouldForceLang && ALLOWED_LANGS.has(language)) {
      upstreamForm.append("language", language);
    }
    if (language === "zh") {
      upstreamForm.append("prompt", "以下是普通话的句子。");
    } else if (contextPrompt) {
      upstreamForm.append("prompt", contextPrompt);
    }

    const groqCtrl = new AbortController();
    const groqTimer = setTimeout(() => groqCtrl.abort(), 15000);
    let groqRes;
    try {
      groqRes = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
        method: "POST",
        signal: groqCtrl.signal,
        headers: {
          Authorization: `Bearer ${groqApiKey}`,
        },
        body: upstreamForm,
      });
    } finally {
      clearTimeout(groqTimer);
    }

    if (groqRes.status === 429) {
      return jsonResponse(
        {
          error: "Free AI speech quota is momentarily busy. Please wait a few seconds and try again.",
          code: "RATE_LIMITED",
        },
        429
      );
    }

    if (!groqRes.ok) {
      const errText = await groqRes.text().catch(() => "");
      console.error("Groq Whisper upstream error:", groqRes.status, errText);
      return jsonResponse(
        { error: `Speech service returned ${groqRes.status}. Please try speaking again.` },
        502
      );
    }

    const data = await groqRes.json();
    const words = Array.isArray(data.words)
      ? data.words.map((w) => ({
          word: String(w.word || "").trim(),
          start: Number(w.start || 0),
          end: Number(w.end || 0),
        }))
      : [];

    const rawDet = String(data.language || language || "en").toLowerCase().trim();
    const detectedLanguage = FULL_TO_ISO[rawDet] || (rawDet.length >= 2 ? rawDet.slice(0, 2) : language);
    let outText = String(data.text || "").trim();
    if (language === "en" && outText) {
      outText = repairCulturalProperNouns(outText);
    }

    return jsonResponse({
      text: outText,
      detected_language: detectedLanguage,
      words,
      duration: Number(data.duration || 0),
    });
  } catch (err) {
    console.error("Transcribe function error:", err);
    return jsonResponse({ error: "Failed to process speech audio." }, 500);
  }
};

export const config = {
  path: "/api/transcribe",
  method: ["POST"],
};
