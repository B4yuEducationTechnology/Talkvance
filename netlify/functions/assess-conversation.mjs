/**
 * TalkVance Netlify Function: Real-Life Conversation Turn & Summary Assessor
 * Uses Groq Llama (llama-3.1-8b-instant -> llama-3.3-70b-versatile) with a
 * rich deterministic offline fallback so roleplay coaching works everywhere.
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

function deterministicTurnFallback(body) {
  const transcript = String(body.transcript || "").trim();
  const question = String(body.question || "").toLowerCase();
  const level = String(body.level || "A2").toUpperCase();
  const low = transcript.toLowerCase();
  const words = low.replace(/[^a-z0-9'\s-]/g, " ").trim().split(/\s+/).filter(Boolean);

  if (words.length < 2) {
    return {
      relevant: "no",
      relevance_note: "Your response was too short to answer the question.",
      score: 15,
      encouragement: "Good start — let's try giving a full spoken answer!",
      improvements: [
        {
          label: "Point A",
          tip: "Try answering in at least one clear sentence that directly responds to the question.",
        },
      ],
      natural_rewrite: body.sample_rewrite || "Could you please repeat that? I'd like to answer clearly.",
      ai_used: false,
    };
  }

  const improvements = [];
  let rewrite = transcript;
  let score = 84;
  let relevant = "yes";
  let relevanceNote = "On-topic! Your answer directly responds to the question.";

  // 1. Check classic ESL grammar & natural phrasing issues
  const wantVerbMatch = /\b(want|would like|need)\s+(order|eat|drink|buy|go|book|stay|leave|have|get|try|pay|ask|see|take|meet|work|study|return)\b/i.exec(transcript);
  if (wantVerbMatch) {
    const v1 = wantVerbMatch[1];
    const v2 = wantVerbMatch[2];
    improvements.push({
      label: `Point ${String.fromCharCode(65 + improvements.length)}`,
      tip: `"${v1}" is followed by an infinitive ("to + verb"), so say "${v1} to ${v2}" instead of "${v1} ${v2}".`,
    });
    rewrite = rewrite.replace(new RegExp(`\\b${v1}\\s+${v2}\\b`, "i"), `${v1} to ${v2}`);
    score -= 12;
  }

  if (/\ball i want\b/i.test(low)) {
    improvements.push({
      label: `Point ${String.fromCharCode(65 + improvements.length)}`,
      tip: `"all I want" sounds abrupt when finishing an order. Use a warmer closing like "That's all, thank you."`,
    });
    rewrite = rewrite.replace(/,?\s*(one\s+\w+\s+)?all i want\.?/i, (m, p1) => (p1 ? `, ${p1.trim()}. That's all, thank you.` : ". That's all, thank you."));
    score -= 10;
  }

  if (/\bi\s+from\b/i.test(low)) {
    improvements.push({
      label: `Point ${String.fromCharCode(65 + improvements.length)}`,
      tip: `Include the verb "am" before "from" — say "I am from..." or "I'm from...".`,
    });
    rewrite = rewrite.replace(/\bi\s+from\b/i, "I'm from");
    score -= 12;
  }

  if (/\bsince\s+\d+\s+(day|days|week|weeks|hour|hours|month|months)\b/i.test(low) || /\bsince\s+(two|three|four|five)\s+(days|weeks)\b/i.test(low)) {
    improvements.push({
      label: `Point ${String.fromCharCode(65 + improvements.length)}`,
      tip: `Use "... ago" for when something started (e.g. "two days ago"), or "for two days" for duration — not "since two days".`,
    });
    rewrite = rewrite.replace(/\bsince\s+(\w+\s+(?:days?|weeks?|hours?|months?))\b/i, "$1 ago");
    score -= 12;
  }

  if (/\bwhere\s+(?:the|a)\s+[a-z]+\s+is\b/i.test(low)) {
    improvements.push({
      label: `Point ${String.fromCharCode(65 + improvements.length)}`,
      tip: `In direct questions, put "is" before the noun — e.g. "Where is the pharmacy?" instead of "Where the pharmacy is?"`,
    });
    score -= 10;
  }

  // 2. Basic relevance check for obvious choice questions (hot/iced, cash/card, allergy, one-way/return, etc.)
  const topicPairs = [
    { q: /\bhot or iced\b/, expected: /\b(hot|iced|cold|warm|small|medium|large|regular|tall|grande)\b/, hint: "Specify whether you want it hot or iced (and what size)." },
    { q: /\bcash or card\b/, expected: /\b(cash|card|credit|debit|apple pay|tap|contactless|pay)\b/, hint: "Tell the cashier whether you will pay by cash or card." },
    { q: /\bfor here or to go\b/, expected: /\b(here|to go|takeaway|take away|stay|sit|eat in|drink here)\b/, hint: "Clarify whether your order is for here or to go." },
    { q: /\ballerg/, expected: /\b(allerg|no|none|nothing|peanut|nut|dairy|gluten|milk|seafood|shellfish|fine|eat anything|don't have)\b/, hint: "Answer whether you have any food or medicine allergies." },
    { q: /\bone-way.*return|return ticket\b/, expected: /\b(one[\s-]?way|return|round[\s-]?trip|single|both|back)\b/, hint: "State clearly whether you want a one-way or a return ticket." },
    { q: /\bwhat's your name\b/, expected: /\b(name|i'm|i am|call me|my)\b/, hint: "Introduce yourself by giving your name." },
    { q: /\bwhere are you from\b/, expected: /\b(from|live|born|indonesia|turkey|japan|korea|india|pakistan|france|spain|germany|brazil|azerbaijan|russia|china|country|city)\b/, hint: "Tell your neighbor which country or city you are from." },
  ];

  for (const pair of topicPairs) {
    if (pair.q.test(question) && !pair.expected.test(low)) {
      relevant = "no";
      relevanceNote = `Your answer doesn't seem to address the question directly. ${pair.hint}`;
      score = Math.min(score, 35);
      improvements.unshift({
        label: "Point A",
        tip: pair.hint,
      });
      break;
    }
  }

  // 3. Level length expectation check for B1/B2
  if (relevant === "yes" && (level === "B1" || level === "B2") && words.length < (level === "B2" ? 14 : 9)) {
    improvements.push({
      label: `Point ${String.fromCharCode(65 + improvements.length)}`,
      tip: `For ${level} conversations, expand your answer into ${level === "B2" ? "3–5" : "2–3"} connected sentences by adding a reason or brief example.`,
    });
    score -= 8;
  }

  // 4. Politeness tip on A1/A2 ordering/service turns
  if (
    relevant === "yes" &&
    improvements.length === 0 &&
    (level === "A1" || level === "A2") &&
    /\b(order|get for you|help you|take|ticket)\b/.test(question) &&
    !/\b(please|thank|thanks|would like|i'd like|could i|can i|excuse me)\b/.test(low)
  ) {
    improvements.push({
      label: "Point A",
      tip: `Add a polite phrase like "I'd like..." or "please" at the end to sound warmer and more natural.`,
    });
    rewrite = `${transcript.replace(/[.!?]+$/, "")}, please.`;
    score -= 6;
  }

  // Re-label points cleanly as Point A, Point B (max 2)
  const trimmedImprovements = improvements.slice(0, 2).map((item, idx) => ({
    label: `Point ${String.fromCharCode(65 + idx)}`,
    tip: item.tip,
  }));

  if (trimmedImprovements.length === 0 && relevant === "yes") {
    score = 92;
  }

  const encouragement =
    relevant === "no"
      ? "I heard you clearly, but your response seems off-topic for what they just asked."
      : trimmedImprovements.length === 0
      ? "Excellent response! Natural, polite, and directly on-topic."
      : "You did a good attempt! We can understand what you wanted to say, and you can make it even more natural with a quick tweak:";

  return {
    relevant,
    relevance_note: relevanceNote,
    score: Math.max(10, Math.min(100, Math.round(score))),
    encouragement,
    improvements: trimmedImprovements,
    natural_rewrite: rewrite.trim() || transcript,
    ai_used: false,
  };
}

function deterministicSummaryFallback(body) {
  const turns = Array.isArray(body.turns) ? body.turns : [];
  const allTips = [];
  let relevantCount = 0;
  for (const t of turns) {
    if (t.relevant === "yes") relevantCount++;
    for (const imp of t.improvements || []) {
      if (imp && imp.tip && allTips.length < 3) {
        allTips.push(imp.tip);
      }
    }
  }
  const strengths = [
    relevantCount >= turns.length && turns.length > 0
      ? "You stayed directly on-topic on every single question in this roleplay."
      : "You kept the conversation moving and communicated your main ideas clearly.",
    "You practiced speaking full real-life responses aloud with active self-correction.",
  ];
  const topImprovements =
    allTips.length > 0
      ? allTips
      : ["Keep expanding your answers with polite openers and natural follow-up details."];

  return {
    overall_feedback:
      "Great job completing this real-life conversation! Review the native rewrites below and tap the speaker icons to shadow natural rhythm.",
    strengths,
    top_improvements: topImprovements,
    ai_used: false,
  };
}

async function callGroqJson(groqApiKey, messages, maxTokens = 380) {
  const models = ["llama-3.1-8b-instant", "llama-3.3-70b-versatile"];
  let lastErr = null;

  for (const model of models) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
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
          temperature: 0.15,
          max_tokens: maxTokens,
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
      return JSON.parse(content);
    } catch (err) {
      lastErr = err;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr || new Error("Groq conversation assessment failed");
}

export default async (req) => {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const body = await req.json();
    const mode = String(body.mode || "turn").toLowerCase();
    const groqApiKey = (
      (typeof Netlify !== "undefined" && Netlify.env?.get("GROQ_API_KEY")) ||
      process.env.GROQ_API_KEY ||
      ""
    ).trim();

    if (mode === "summary") {
      if (!groqApiKey) {
        return jsonResponse(deterministicSummaryFallback(body));
      }
      try {
        const parsed = await callGroqJson(
          groqApiKey,
          [
            {
              role: "system",
              content:
                "You are a warm, practical English speaking coach summarizing a completed real-life roleplay conversation. " +
                "Analyze all turns to spot strengths and recurring patterns to improve (grammar, natural phrasing, politeness, or relevance). " +
                "Return ONLY valid JSON: {\"overall_feedback\": string (1-2 upbeat sentences), \"strengths\": [string, string], \"top_improvements\": [string, ... (2 to 3 concrete, plain-English action points)]}.",
            },
            {
              role: "user",
              content: JSON.stringify({
                scenario_title: body.scenario_title || "",
                level: body.level || "A2",
                ai_focus: body.ai_focus || "",
                turns: (body.turns || []).slice(0, 10),
              }),
            },
          ],
          420
        );
        const fallback = deterministicSummaryFallback(body);
        return jsonResponse({
          overall_feedback: String(parsed.overall_feedback || fallback.overall_feedback).trim(),
          strengths: Array.isArray(parsed.strengths) && parsed.strengths.length
            ? parsed.strengths.slice(0, 3).map((s) => String(s).trim())
            : fallback.strengths,
          top_improvements: Array.isArray(parsed.top_improvements) && parsed.top_improvements.length
            ? parsed.top_improvements.slice(0, 3).map((s) => String(s).trim())
            : fallback.top_improvements,
          ai_used: true,
        });
      } catch {
        return jsonResponse(deterministicSummaryFallback(body));
      }
    }

    // Mode === "turn"
    const transcript = String(body.transcript || "").trim();
    if (!transcript) {
      return jsonResponse({
        relevant: "no",
        relevance_note: "No speech was detected.",
        score: 0,
        encouragement: "Please tap the mic and speak your reply clearly.",
        improvements: [{ label: "Point A", tip: "Speak clearly close to your microphone." }],
        natural_rewrite: "",
        ai_used: false,
      });
    }

    if (!groqApiKey) {
      return jsonResponse(deterministicTurnFallback(body));
    }

    const systemPrompt =
      "You are TalkVance's friendly, practical English conversation coach assessing ONE spoken turn in a real-life roleplay. " +
      "Remember the input comes from voice transcription, so ignore missing punctuation/capitalization or minor STT spelling quirks. " +
      "Step 1 — RELEVANCE CHECK: First verify whether the learner's reply actually answers the partner's exact question: " +
      "- 'yes': clearly answers the question. " +
      "- 'partial': answers only part of a multi-part question or is slightly vague. " +
      "- 'no': completely off-topic, unrelated, or nonsense. " +
      "Step 2 — ENCOURAGING FEEDBACK & SPECIFIC POINTS: " +
      "Write a warm 1-sentence `encouragement` (e.g., 'You did a good attempt! We can understand what you wanted to say, but you can improve by:'). " +
      "Provide 0 to 2 crisp `improvements` items (`Point A`, `Point B`) in plain English explaining grammar/phrasing fixes (for example: '\"want\" is followed by an infinitive when paired with a verb, so use \"to order\" instead of \"order\"'). " +
      "If the answer is already natural and accurate for the CEFR level, return an empty `improvements` array `[]` and score 90–100. " +
      "Always include a `natural_rewrite`: how a friendly native speaker would say the learner's exact intended meaning naturally for this CEFR level. " +
      "Return ONLY valid JSON: {\"relevant\": \"yes\"|\"partial\"|\"no\", \"relevance_note\": string, \"score\": number (0-100), \"encouragement\": string, \"improvements\": [{\"label\": \"Point A\", \"tip\": string}], \"natural_rewrite\": string}.";

    try {
      const parsed = await callGroqJson(
        groqApiKey,
        [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: JSON.stringify({
              level: body.level || "A2",
              scenario: body.scenario_title || "",
              partner_role: body.persona_role || "",
              turn_number: body.turn_index || 1,
              partner_question: body.question || "",
              grading_focus: body.ai_focus || "",
              learner_spoken_answer: transcript,
            }),
          },
        ],
        380
      );

      let rel = String(parsed.relevant || "yes").toLowerCase().trim();
      if (!["yes", "partial", "no"].includes(rel)) rel = "yes";

      const rawScore = Number(parsed.score);
      const score = Number.isFinite(rawScore)
        ? Math.max(0, Math.min(100, Math.round(rawScore)))
        : rel === "no"
        ? 30
        : rel === "partial"
        ? 68
        : 88;

      const rawImps = Array.isArray(parsed.improvements) ? parsed.improvements : [];
      const improvements = rawImps
        .slice(0, 2)
        .map((item, idx) => {
          if (typeof item === "string") {
            return { label: `Point ${String.fromCharCode(65 + idx)}`, tip: item.trim() };
          }
          return {
            label: String(item?.label || `Point ${String.fromCharCode(65 + idx)}`).trim(),
            tip: String(item?.tip || "").trim(),
          };
        })
        .filter((x) => x.tip);

      return jsonResponse({
        relevant: rel,
        relevance_note: String(
          parsed.relevance_note ||
            (rel === "yes"
              ? "On-topic! Your answer directly responds to the question."
              : rel === "partial"
              ? "Partially relevant — try answering every part of the question."
              : "Off-topic — try answering what your partner just asked.")
        ).trim(),
        score,
        encouragement: String(
          parsed.encouragement ||
            (rel === "no"
              ? "I heard you clearly, but your response didn't answer the question."
              : "You did a good attempt! We can understand what you wanted to say.")
        ).trim(),
        improvements,
        natural_rewrite: String(parsed.natural_rewrite || transcript).trim(),
        ai_used: true,
      });
    } catch {
      return jsonResponse(deterministicTurnFallback(body));
    }
  } catch (err) {
    console.error("Assess conversation error:", err);
    return jsonResponse({ error: "Could not assess conversation turn." }, 500);
  }
};

export const config = {
  path: "/api/assess-conversation",
  method: ["POST"],
};
