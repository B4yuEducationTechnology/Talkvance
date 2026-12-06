/**
 * TalkVance Dual-Provider AI Client (Option 2: $0 High-Quality Engine)
 * Priority cascade (live-verified Dec 2026 models):
 *   - Multimodal audio (when audioBase64 + GEMINI_API_KEY):
 *       Google Gemini 3.5 Flash Lite -> Gemini Flash Lite Latest (direct raw-audio listening!)
 *   - Text / structured grading:
 *       1. Groq openai/gpt-oss-120b (flagship 120B reasoning model)
 *       2. Groq qwen/qwen3.8-27b (strong multilingual 27B fallback)
 *       3. Google Gemini 3.5 Flash Lite -> Gemini Flash Lite Latest
 *       4. Groq openai/gpt-oss-20b (fast quota fallback)
 * Returns { data, provider, model, multimodal_audio } or throws if all providers fail.
 */

const GROQ_PRIMARY_MODEL = "openai/gpt-oss-120b";
const GROQ_MULTILINGUAL_MODEL = "qwen/qwen3.8-27b";
const GROQ_FAST_MODEL = "openai/gpt-oss-20b";
const GEMINI_MODELS = ["gemini-3.5-flash-lite", "gemini-flash-lite-latest"];

function stripMarkdownFences(raw) {
  let s = String(raw || "").trim();
  if (s.startsWith("```")) {
    s = s.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  }
  return s;
}

function parseJsonSafe(raw) {
  const cleaned = stripMarkdownFences(raw);
  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (_) {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      parsed = JSON.parse(cleaned.slice(start, end + 1));
    } else {
      throw new Error("Invalid JSON from AI provider");
    }
  }
  if (Array.isArray(parsed) && parsed.length === 1 && parsed[0] && typeof parsed[0] === "object") {
    return parsed[0];
  }
  return parsed;
}

export async function callGroqModel(groqApiKey, model, messages, maxTokens = 700, temperature = 0.15, timeoutMs = 15000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      signal: ctrl.signal,
      headers: {
        Authorization: `Bearer ${groqApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature,
        max_tokens: maxTokens,
        response_format: { type: "json_object" },
        messages,
      }),
    });
    if (!res.ok) {
      throw new Error(`Groq ${model} HTTP ${res.status}`);
    }
    const payload = await res.json();
    const content = payload?.choices?.[0]?.message?.content || "";
    return parseJsonSafe(content);
  } finally {
    clearTimeout(timer);
  }
}

export async function callGeminiJson(geminiApiKey, messages, {
  maxTokens = 1200,
  temperature = 0.15,
  timeoutMs = 18000,
  audioBase64 = "",
  audioMime = "audio/webm",
  model = GEMINI_MODELS[0],
} = {}) {
  const sysParts = [];
  const userParts = [];
  for (const m of messages || []) {
    const txt = String(m?.content || "").trim();
    if (!txt) continue;
    if (m.role === "system") sysParts.push(txt);
    else userParts.push({ text: txt });
  }
  if (audioBase64 && String(audioBase64).length > 200) {
    const cleanB64 = String(audioBase64).replace(/^data:[^;]+;base64,/, "").trim();
    userParts.push({
      inline_data: {
        mime_type: audioMime || "audio/webm",
        data: cleanB64,
      },
    });
  }
  const body = {
    contents: [{ role: "user", parts: userParts }],
    generationConfig: {
      temperature,
      maxOutputTokens: maxTokens,
      responseMimeType: "application/json",
    },
  };
  if (sysParts.length) {
    body.systemInstruction = { parts: [{ text: sysParts.join("\n\n") }] };
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const res = await fetch(url, {
      method: "POST",
      signal: ctrl.signal,
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": String(geminiApiKey || "").trim(),
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      throw new Error(`Gemini ${model} HTTP ${res.status}`);
    }
    const payload = await res.json();
    const parts = payload?.candidates?.[0]?.content?.parts || [];
    const content = parts.filter((p) => !p?.thought).map((p) => p?.text || "").join("\n").trim();
    return parseJsonSafe(content);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Primary dual-provider JSON call:
 * - If audioBase64 is provided AND GEMINI_API_KEY is available -> Gemini 3.5 Flash Lite first (hears raw audio!)
 * - Otherwise -> Groq openai/gpt-oss-120b -> Groq qwen/qwen3.8-27b -> Gemini 3.5 Flash Lite -> Groq openai/gpt-oss-20b
 */
export async function callTalkVanceAI(messages, {
  maxTokens = 800,
  temperature = 0.15,
  audioBase64 = "",
  audioMime = "audio/webm",
  preferAudioMultimodal = false,
} = {}) {
  const groqKey = ((typeof Netlify !== "undefined" && Netlify.env?.get("GROQ_API_KEY")) || process.env.GROQ_API_KEY || "").trim();
  const geminiKey = ((typeof Netlify !== "undefined" && Netlify.env?.get("GEMINI_API_KEY")) || process.env.GEMINI_API_KEY || "").trim();
  const errors = [];

  if (preferAudioMultimodal && audioBase64 && geminiKey) {
    for (const gm of GEMINI_MODELS) {
      try {
        const data = await callGeminiJson(geminiKey, messages, {
          maxTokens: Math.max(maxTokens, 1000),
          temperature,
          audioBase64,
          audioMime,
          model: gm,
        });
        return { data, provider: "gemini", model: gm, multimodal_audio: true };
      } catch (e) {
        errors.push(String(e?.message || e));
      }
    }
  }

  if (groqKey) {
    for (const gm of [GROQ_PRIMARY_MODEL, GROQ_MULTILINGUAL_MODEL]) {
      try {
        const data = await callGroqModel(groqKey, gm, messages, maxTokens, temperature);
        return { data, provider: "groq", model: gm, multimodal_audio: false };
      } catch (e) {
        errors.push(String(e?.message || e));
      }
    }
  }

  if (geminiKey) {
    for (const gm of GEMINI_MODELS) {
      try {
        const data = await callGeminiJson(geminiKey, messages, {
          maxTokens: Math.max(maxTokens, 1000),
          temperature,
          audioBase64: preferAudioMultimodal ? audioBase64 : "",
          audioMime,
          model: gm,
        });
        return {
          data,
          provider: "gemini",
          model: gm,
          multimodal_audio: Boolean(preferAudioMultimodal && audioBase64),
        };
      } catch (e) {
        errors.push(String(e?.message || e));
      }
    }
  }

  if (groqKey) {
    try {
      const data = await callGroqModel(groqKey, GROQ_FAST_MODEL, messages, maxTokens, temperature);
      return { data, provider: "groq", model: GROQ_FAST_MODEL, multimodal_audio: false };
    } catch (e) {
      errors.push(String(e?.message || e));
    }
  }

  throw new Error(errors.length ? errors.join(" | ") : "No AI API keys configured");
}
