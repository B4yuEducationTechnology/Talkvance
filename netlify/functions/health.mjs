/**
 * TalkVance Health Check (Netlify Functions & Cloudflare Pages)
 */

import { getEnvVar, guardRequest, secureJson } from "./_security.mjs";

export default async (req) => {
  if (req) {
    const blocked = guardRequest(req, { bucket: "health", maxPerMin: 60, maxBytes: 16384 });
    if (blocked) return blocked;
  }
  const hasGroqKey = Boolean(getEnvVar("GROQ_API_KEY"));
  const hasGeminiKey = Boolean(getEnvVar("GEMINI_API_KEY"));

  return secureJson({
    status: "ok",
    app: "TalkVance",
    platform: globalThis.__TV_CF_ENV ? "cloudflare" : "netlify",
    asr_configured: hasGroqKey,
    ai_configured: hasGroqKey || hasGeminiKey,
  });
};
