/**
 * TalkVance Netlify Function: Rule-Scoped AI Grammar Grader (Groq Llama 3.1 / 3.3)
 * Powers Implementative Grammar Steps 4 (5 Guided Prompts), 5 (3 Free Sentences),
 * and 6 (Personalized Lesson Summary Strength & Quick Tip).
 * Includes an automatic deterministic fallback when offline or rate-limited.
 */

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function deterministicFallbackCheck(body) {
  const transcript = String(body.transcript || "").trim();
  const low = transcript.toLowerCase();
  const words = low.replace(/[^a-z0-9'\s-]/g, " ").trim().split(/\s+/).filter(Boolean);
  const promptWord = String(body.prompt_word || "").toLowerCase().trim();
  const moduleId = String(body.module_id || "");

  if (words.length < 2) {
    return {
      passed: false,
      score: 20,
      praise: "Good start!",
      fix: "Please speak a full short sentence (at least 3 words).",
      corrected_sentence: body.model_answer || "",
      ai_used: false,
    };
  }

  if (promptWord) {
    const cleanPrompt = promptWord.replace(/[^a-z0-9'\s-]/g, "");
    const stem = cleanPrompt.length > 3 ? cleanPrompt.slice(0, -1) : cleanPrompt;
    const hasWord = low.includes(cleanPrompt) || (stem.length >= 3 && low.includes(stem));
    if (!hasWord) {
      return {
        passed: false,
        score: 35,
        praise: "Nice clear speaking!",
        fix: `Try to include the prompt word "${body.prompt_word}" inside your sentence.`,
        corrected_sentence: body.model_answer || "",
        ai_used: false,
      };
    }
  }

  // Targeted rule sanity checks for A1–C2 offline fallback
  if (moduleId === "a1_m13" || moduleId === "a1_m16" || moduleId === "a1-m8") {
    const startsHelper = /^(do|does|am|is|are|what|where|when|who|why|how)\b/.test(low);
    const hasHelper = /\b(do|does|don't|doesn't|am|is|are)\b/.test(low);
    if (!startsHelper && !hasHelper) {
      return {
        passed: false,
        score: 45,
        praise: "Good idea!",
        fix: "Use a helper verb (do / does / don't / doesn't / am / is / are) in the right slot.",
        corrected_sentence: body.model_answer || "",
        ai_used: false,
      };
    }
  }

  if (moduleId === "a1_m13" || moduleId === "a1-m6") {
    if (/\bdoesn'?t\s+[a-z]+s\b/.test(low)) {
      return {
        passed: false,
        score: 50,
        praise: "Nice use of doesn't!",
        fix: "After \"doesn't\", drop the -s on the main verb (e.g. \"doesn't work\", not \"doesn't works\").",
        corrected_sentence: body.model_answer || "",
        ai_used: false,
      };
    }
  }

  if (moduleId === "a1_m9" || moduleId === "a1_m10" || moduleId === "a1-m5") {
    if (/\b(a|an)\s+(water|rice|milk|money|bread|sugar|coffee|tea)\b/.test(low)) {
      return {
        passed: false,
        score: 50,
        praise: "Clear sentence!",
        fix: "That noun is uncountable — use \"some\" instead of \"a / an\".",
        corrected_sentence: body.model_answer || "",
        ai_used: false,
      };
    }
    if (/\ba\s+[aeiou][a-z]+/.test(low) && !/\ba\s+(uni|use|eur|one)/.test(low)) {
      return {
        passed: false,
        score: 60,
        praise: "Almost perfect!",
        fix: "Use \"an\" before words that start with a vowel sound (e.g. \"an orange\", \"an apple\").",
        corrected_sentence: body.model_answer || "",
        ai_used: false,
      };
    }
  }

  return {
    passed: true,
    score: 88,
    praise: "Well done! Your sentence applies the rule clearly.",
    fix: "",
    corrected_sentence: transcript,
    ai_used: false,
  };
}

async function callGroqJson(groqApiKey, messages) {
  const models = ["llama-3.1-8b-instant", "llama-3.3-70b-versatile"];
  let lastErr = null;

  for (const model of models) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 9000);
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
          temperature: 0.1,
          max_tokens: 240,
          response_format: { type: "json_object" },
          messages,
        }),
      });
      if (!res.ok) {
        lastErr = new Error(`Groq HTTP ${res.status}`);
        continue;
      }
      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content || "";
      const parsed = JSON.parse(content);
      return parsed;
    } catch (err) {
      lastErr = err;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr || new Error("Groq grading failed");
}

export default async (req) => {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const body = await req.json();
    const mode = String(body.mode || "check").toLowerCase();
    const groqApiKey = (
      (typeof Netlify !== "undefined" && Netlify.env?.get("GROQ_API_KEY")) ||
      process.env.GROQ_API_KEY ||
      ""
    ).trim();

    const cefrLevel = String(body.level || "A1").toUpperCase();
    if (mode === "summary") {
      const sampleStrength = String(body.sample_strength || "Great work practicing real spoken sentences!");
      const sampleTip = String(body.sample_tip || "Keep practicing the visual formula out loud every day.");
      if (!groqApiKey) {
        return jsonResponse({ strength: sampleStrength, quick_tip: sampleTip, ai_used: false });
      }
      try {
        const parsed = await callGroqJson(groqApiKey, [
          {
            role: "system",
            content:
              `You are a warm, encouraging CEFR ${cefrLevel} English speaking coach. Return ONLY JSON with keys \`strength\` (1 short upbeat sentence about what the learner did well) and \`quick_tip\` (1 short actionable plain-English tip for next time, zero heavy grammar jargon).`,
          },
          {
            role: "user",
            content: JSON.stringify({
              level: cefrLevel,
              module: body.module_title || "",
              must_check: body.must_check || "",
              step3_avg: body.step3_score || 0,
              step4_avg: body.step4_score || 0,
              step5_avg: body.step5_score || 0,
              learner_sentences: (body.sentences || []).slice(0, 12),
            }),
          },
        ]);
        return jsonResponse({
          strength: String(parsed.strength || sampleStrength).trim(),
          quick_tip: String(parsed.quick_tip || sampleTip).trim(),
          ai_used: true,
        });
      } catch {
        return jsonResponse({ strength: sampleStrength, quick_tip: sampleTip, ai_used: false });
      }
    }

    // Mode === "check" (Step 4 Guided Prompt or Step 5 Free Production)
    const transcript = String(body.transcript || "").trim();
    if (!transcript) {
      return jsonResponse({
        passed: false,
        score: 0,
        praise: "No speech detected.",
        fix: "Please tap the mic and speak clearly.",
        corrected_sentence: body.model_answer || "",
        ai_used: false,
      });
    }

    if (!groqApiKey) {
      return jsonResponse(deterministicFallbackCheck(body));
    }

    const stepNum = Number(body.step || 4);
    const promptWord = String(body.prompt_word || "").trim();
    const previousSentences = Array.isArray(body.previous_sentences) ? body.previous_sentences : [];

    const systemPrompt =
      `You are a warm, clear English speaking coach grading a spoken CEFR ${cefrLevel} sentence. ` +
      "Be RULE-SCOPED: ONLY enforce the `must_check` rule (and prompt word/target inclusion in Step 4). " +
      "STRICTLY IGNORE everything listed in `ignore_rules` and ignore missing punctuation/capitalization since input comes from speech recognition. " +
      "If the learner's sentence is grammatically valid for the target rule, set `passed: true` and `score` between 85 and 100. " +
      "If the target rule is broken or the prompt word/target is missing, set `passed: false`, `score` between 20 and 65, give 1 short encouraging `praise`, 1 plain-English `fix` (max 25 words, zero jargon), and a natural `corrected_sentence`. " +
      "Return ONLY valid JSON: {\"passed\": boolean, \"score\": number, \"praise\": string, \"fix\": string, \"corrected_sentence\": string}.";

    const userPayload = {
      step: stepNum,
      module_title: body.module_title || "",
      must_check: body.must_check || "",
      ignore_rules: body.ignore_rules || "",
      prompt_word: promptWord || undefined,
      free_challenge_instructions: stepNum === 5 ? body.free_prompt || "" : undefined,
      already_used_sentences: stepNum === 5 ? previousSentences : undefined,
      learner_spoken_transcript: transcript,
    };

    try {
      const parsed = await callGroqJson(groqApiKey, [
        { role: "system", content: systemPrompt },
        { role: "user", content: JSON.stringify(userPayload) },
      ]);
      const passed = Boolean(parsed.passed);
      const rawScore = Number(parsed.score);
      const score = Number.isFinite(rawScore) ? Math.max(0, Math.min(100, Math.round(rawScore))) : passed ? 92 : 45;
      return jsonResponse({
        passed,
        score,
        praise: String(parsed.praise || (passed ? "Great job!" : "Nice try!")).trim(),
        fix: passed ? "" : String(parsed.fix || "Check the formula above and try once more.").trim(),
        corrected_sentence: String(parsed.corrected_sentence || transcript).trim(),
        ai_used: true,
      });
    } catch {
      return jsonResponse(deterministicFallbackCheck(body));
    }
  } catch (err) {
    console.error("Grade grammar error:", err);
    return jsonResponse({ error: "Could not grade sentence." }, 500);
  }
};

export const config = {
  path: "/api/grade-grammar",
  method: ["POST"],
};
