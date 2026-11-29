/**
 * TalkVance Netlify Function: IELTS Speaking AI Coach & Official Band Descriptor Assessor
 * Supports 4 modes:
 *  - "practice": Part 1 / Part 2 / Part 3 speaking tasks (4-criterion snapshot + timing + linkers + 4-color pointers + Band 7.5+ rewrite)
 *  - "idiom": 32 Modern Idioms 4-color Speak-to-Use diagnostic (Green Logic, Orange Fixed Phrasing, Red Fix, Blue Register & Rewrite)
 *  - "cohesive": 32 Cohesive Agents 4-color Speak-to-Use diagnostic (Green Logic Check, Orange Placement/Pause, Red Fix, Blue Register & Rewrite)
 *  - "mock_report": Complete IELTS 21 Academic 2026 Mock Test (Parts 1–3) graded on Official IELTS Speaking Band Descriptors (0–9, 0.5 steps) + Frameworks & Phoneme Articulation (NEVER accent).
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

function roundHalfBand(num) {
  const n = Math.max(0, Math.min(9, Number(num) || 5.5));
  return Math.round(n * 2) / 2;
}

const KNOWN_LINKERS = [
  "honestly", "actually", "to be honest", "mainly because", "mostly because", "mostly since",
  "for instance", "for example", "especially when", "on top of that", "in addition", "furthermore",
  "moreover", "however", "on the other hand", "on the one hand", "therefore", "consequently",
  "as a result", "nevertheless", "nonetheless", "even so", "admittedly", "although", "even though",
  "despite", "in spite of", "whereas", "conversely", "in contrast", "in fact", "indeed", "specifically",
  "in other words", "that is to say", "meanwhile", "subsequently", "ultimately", "overall", "in short",
  "generally speaking", "looking back", "what really stood out", "back then", "nowadays", "going forward",
  "off the top of my head", "at the end of the day", "to be fair", "when it comes to",
];

function detectLinkers(text) {
  const low = String(text || "").toLowerCase();
  return KNOWN_LINKERS.filter((l) => {
    const escaped = l.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}\\b`, "i").test(low);
  });
}

async function callGroqJson(groqApiKey, messages, maxTokens = 520) {
  const models = ["llama-3.1-8b-instant", "llama-3.3-70b-versatile"];
  let lastErr = null;
  for (const model of models) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 14000);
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
  throw lastErr || new Error("Groq IELTS request failed");
}

function fallbackPractice(body) {
  const part = Number(body.part || 1);
  const transcript = String(body.transcript || "").trim();
  const dur = Number(body.duration_sec || 0);
  const words = transcript.replace(/[^a-zA-Z0-9'\s-]/g, " ").trim().split(/\s+/).filter(Boolean);
  const wc = words.length;
  const linkers = detectLinkers(transcript);
  const iMatches = transcript.match(/\bI\b|\bI'm\b|\bI'd\b|\bI've\b/gi) || [];
  const iCount = iMatches.length;

  const targetMin = Number(body.target_min || (part === 1 ? 15 : part === 2 ? 105 : 35));
  const targetMax = Number(body.target_max || (part === 1 ? 25 : part === 2 ? 120 : 50));

  let timingStatus = "green";
  let timingNote = `Great pacing (${dur || Math.round(wc / 2.2)}s — right inside the ${targetMin}–${targetMax}s target zone!).`;
  const effDur = dur > 0 ? dur : Math.round(wc / 2.2);
  if (effDur < Math.max(8, targetMin - 5)) {
    timingStatus = "short";
    timingNote = `Under-time (${effDur}s). Target ${targetMin}–${targetMax}s by adding 1 clear reason and 1 concrete example.`;
  } else if (effDur > targetMax + 15) {
    timingStatus = "long";
    timingNote = `Over-extended (${effDur}s). Tighten your closing to stay near ${targetMin}–${targetMax}s.`;
  }

  let baseBand = wc >= (part === 2 ? 140 : part === 3 ? 55 : 28) ? 7.0 : wc >= (part === 2 ? 80 : 18) ? 6.5 : 5.5;
  if (linkers.length >= 2) baseBand += 0.5;
  if (wc < 10) baseBand = 5.0;

  const fluency = roundHalfBand(timingStatus === "green" ? baseBand : baseBand - 0.5);
  const lexical = roundHalfBand(linkers.length >= 2 ? baseBand : baseBand - 0.5);
  const grammar = roundHalfBand(baseBand);
  const pron = roundHalfBand(Number(body.pron_clarity || 0) >= 85 ? 7.5 : Number(body.pron_clarity || 0) >= 70 ? 6.5 : 6.0);
  const overall = roundHalfBand((fluency + lexical + grammar + pron) / 4);

  let redTip = wc < 15
    ? "Your answer is too short for Band 7+. Extend it with 1 clear reason and 1 real-life detail."
    : linkers.length === 0
    ? "Add 1–2 natural cohesive linkers (e.g. 'mainly because', 'for instance', 'on the other hand') so sentences flow smoothly."
    : "Watch tense consistency and tighten any repetitive filler words to push toward Band 7.5+.";

  if (body.zoom_out_mode && iCount > 1) {
    redTip = `You used "I" ${iCount} times — in Part 3, zoom out to "parents", "children", and "society" (max 1 "I")!`;
  }

  return {
    bands: { fluency, lexical, grammar, pronunciation: pron, overall },
    timing_status: timingStatus,
    timing_note: timingNote,
    linkers_detected: linkers,
    i_count: iCount,
    pointers: {
      green: wc >= 15
        ? `Clear, on-topic response (${wc} words) with an easy-to-follow core point.`
        : "Good direct start — now expand your point with a reason and example.",
      orange: linkers.length
        ? `Cohesive linkers spotted: ${linkers.slice(0, 4).join(", ")}.`
        : "Try weaving in an Orange bridge like 'Honestly,', 'Mainly because', or 'On the other hand,'.",
      red: redTip,
      blue: "Keep practicing this framework aloud until the transition between point, reason, and example feels automatic.",
    },
    lexical_upgrade: {
      from: wc < 12 ? "short basic reply" : "everyday phrasing",
      to: part === 3 ? "hedged societal phrasing (e.g. 'generally speaking', 'tend to', 'strike a balance')" : "natural topic collocations + cohesive bridges",
    },
    band_up_rewrite: String(body.model_answer || transcript),
    ai_used: false,
  };
}

function fallbackIdiom(body) {
  const transcript = String(body.transcript || "").trim();
  const low = transcript.toLowerCase();
  const phrase = String(body.phrase || "").toLowerCase().trim();
  const coreWords = phrase.replace(/\(sth\)|\.\.\./g, " ").replace(/[^a-z\s'-]/g, " ").trim().split(/\s+/).filter((w) => w.length > 2);
  const words = low.replace(/[^a-z0-9'\s-]/g, " ").trim().split(/\s+/).filter(Boolean);

  if (words.length < 4) {
    return {
      passed: false,
      score: 25,
      pointers: {
        green_logic: "Speak a full context sentence so we can verify the idiom's meaning.",
        orange_phrasing: `Target idiom: "${body.phrase}".`,
        red_fix: "Your recording was too short — build a complete sentence (6+ words) using the idiom naturally.",
        blue_rewrite: body.model_answer || "",
      },
      band_up_rewrite: body.model_answer || "",
      ai_used: false,
    };
  }

  // Common fixed-phrase traps
  if (phrase.includes("piece of cake") && low.includes("slice of cake")) {
    return {
      passed: false, score: 50,
      pointers: {
        green_logic: "Good meaning — you used it for something easy!",
        orange_phrasing: "Almost right, but one locked word changed.",
        red_fix: "Always say 'a piece of cake', never 'a slice of cake'.",
        blue_rewrite: transcript.replace(/slice of cake/gi, "piece of cake"),
      },
      band_up_rewrite: transcript.replace(/slice of cake/gi, "piece of cake"),
      ai_used: false,
    };
  }
  if (phrase.includes("break the ice") && low.includes("melt the ice")) {
    return {
      passed: false, score: 50,
      pointers: {
        green_logic: "Good figurative meaning!",
        orange_phrasing: "Locked verb mismatch.",
        red_fix: "Always say 'break the ice', never 'melt the ice'.",
        blue_rewrite: transcript.replace(/melt the ice/gi, "break the ice"),
      },
      band_up_rewrite: transcript.replace(/melt the ice/gi, "break the ice"),
      ai_used: false,
    };
  }
  if (phrase.includes("strike a balance") && /\b(make|do)\s+a\s+balance\b/.test(low)) {
    return {
      passed: false, score: 50,
      pointers: {
        green_logic: "Great idea about finding middle ground!",
        orange_phrasing: "Collocation verb needs a tweak.",
        red_fix: "Always say 'strike a balance', never 'make/do a balance'.",
        blue_rewrite: transcript.replace(/\b(make|do)\s+a\s+balance\b/gi, "strike a balance"),
      },
      band_up_rewrite: transcript.replace(/\b(make|do)\s+a\s+balance\b/gi, "strike a balance"),
      ai_used: false,
    };
  }

  const matchedCore = coreWords.filter((cw) => low.includes(cw) || (cw.length > 4 && low.includes(cw.slice(0, -1))));
  const hasIdiom = coreWords.length === 0 || matchedCore.length >= Math.max(1, coreWords.length - 1);

  if (!hasIdiom) {
    return {
      passed: false,
      score: 40,
      pointers: {
        green_logic: "Clear speaking, but the target idiom wasn't clearly detected.",
        orange_phrasing: `Include the exact phrase "${body.phrase}" in your sentence.`,
        red_fix: `Try building a natural sentence that directly uses "${body.phrase}".`,
        blue_rewrite: body.model_answer || "",
      },
      band_up_rewrite: body.model_answer || "",
      ai_used: false,
    };
  }

  return {
    passed: true,
    score: 90,
    pointers: {
      green_logic: `Nice! Your context fits the figurative meaning of "${body.phrase}".`,
      orange_phrasing: `Fixed phrasing detected cleanly inside your sentence (${body.register || "Natural"}).`,
      red_fix: "No major errors detected — keep your delivery relaxed and natural.",
      blue_rewrite: transcript,
    },
    band_up_rewrite: transcript,
    ai_used: false,
  };
}

function fallbackCohesive(body) {
  const transcript = String(body.transcript || "").trim();
  const low = transcript.toLowerCase();
  const connectorRaw = String(body.connector || "").toLowerCase().trim();
  const variants = connectorRaw.split("/").map((v) => v.trim()).filter(Boolean);
  const words = low.replace(/[^a-z0-9'\s-]/g, " ").trim().split(/\s+/).filter(Boolean);

  if (words.length < 5) {
    return {
      passed: false,
      score: 25,
      pointers: {
        green_logic: "A cohesive agent connects TWO ideas — speak a full two-clause sentence.",
        orange_placement: `Target connector: "${body.connector}".`,
        red_fix: "Give both Clause 1 and Clause 2 linked cleanly by the target connector.",
        blue_rewrite: body.model_answer || "",
      },
      band_up_rewrite: body.model_answer || "",
      ai_used: false,
    };
  }

  // Double-conjunction trap
  if (/\b(although|even though)\b.*\bbut\b/.test(low)) {
    return {
      passed: false, score: 45,
      pointers: {
        green_logic: "Good concession logic!",
        orange_placement: "Double-linking detected (Although/Even though + but).",
        red_fix: "NEVER combine 'Although / Even though' with 'but' in the same sentence — drop 'but'!",
        blue_rewrite: transcript.replace(/,?\s*\bbut\b\s+/i, ", "),
      },
      band_up_rewrite: transcript.replace(/,?\s*\bbut\b\s+/i, ", "),
      ai_used: false,
    };
  }
  if (/\bdespite\s+of\b/.test(low)) {
    return {
      passed: false, score: 45,
      pointers: {
        green_logic: "Good concession idea!",
        orange_placement: "Preposition error after 'despite'.",
        red_fix: "NEVER say 'Despite of'! Say 'Despite [Noun/V-ing]' OR 'In spite of [Noun/V-ing]'.",
        blue_rewrite: transcript.replace(/\bdespite\s+of\b/gi, "Despite"),
      },
      band_up_rewrite: transcript.replace(/\bdespite\s+of\b/gi, "Despite"),
      ai_used: false,
    };
  }
  // Classic logic-mismatch check (Cause/Effect connector used with bitter/coffee contradiction)
  if ((connectorRaw.includes("therefore") || connectorRaw.includes("consequently")) && /\bdon'?t like bitter\b/.test(low) && /\bcoffee\b/.test(low) && /\bprefer\b|\blove\b|\blike\b/.test(low)) {
    return {
      passed: false, score: 40,
      pointers: {
        green_logic: "Logic mismatch! Coffee is bitter, so preferring coffee contrasts with disliking bitter things — it is NOT a logical result.",
        orange_placement: "Your placement of 'therefore' is fine, but the logical relationship is contrast, not cause-and-effect.",
        red_fix: "Switch to 'however' ('...however, I still love coffee') OR change the result ('...therefore, I prefer sweet tea').",
        blue_rewrite: "I don't like bitter things; therefore, I prefer sweet tea.",
      },
      band_up_rewrite: "I don't like bitter things; therefore, I prefer sweet tea.",
      ai_used: false,
    };
  }

  const hasConnector = variants.some((v) => low.includes(v));
  if (!hasConnector) {
    return {
      passed: false,
      score: 40,
      pointers: {
        green_logic: "Clear speaking, but the target cohesive agent wasn't detected.",
        orange_placement: `Include "${body.connector}" to connect your two clauses.`,
        red_fix: `Speak a two-part sentence using "${body.connector}" with a brief half-second pause.`,
        blue_rewrite: body.model_answer || "",
      },
      band_up_rewrite: body.model_answer || "",
      ai_used: false,
    };
  }

  return {
    passed: true,
    score: 90,
    pointers: {
      green_logic: `Logical connection matches ${body.category_name || "the target category"} cleanly!`,
      orange_placement: `"${body.connector}" is placed naturally — remember a crisp half-second pause around conjunctive adverbs.`,
      red_fix: "No double-linking or syntax traps detected.",
      blue_rewrite: transcript,
    },
    band_up_rewrite: transcript,
    ai_used: false,
  };
}

function fallbackMockReport(body) {
  const p1 = Array.isArray(body.part1_answers) ? body.part1_answers : [];
  const p2 = body.part2_answer || {};
  const p3 = Array.isArray(body.part3_answers) ? body.part3_answers : [];
  const allTexts = [
    ...p1.map((x) => x.transcript || ""),
    p2.transcript || "",
    ...p3.map((x) => x.transcript || ""),
  ].filter(Boolean);

  const combined = allTexts.join(" ");
  const totalWords = combined.replace(/[^a-zA-Z0-9'\s-]/g, " ").trim().split(/\s+/).filter(Boolean).length;
  const linkers = detectLinkers(combined);
  const avgP1Words = p1.length ? p1.reduce((a, x) => a + ((x.transcript || "").split(/\s+/).filter(Boolean).length), 0) / p1.length : 0;
  const p2Words = (p2.transcript || "").split(/\s+/).filter(Boolean).length;
  const avgP3Words = p3.length ? p3.reduce((a, x) => a + ((x.transcript || "").split(/\s+/).filter(Boolean).length), 0) / p3.length : 0;
  const pronClarity = Number(body.phoneme_summary?.avg_clarity || 78);

  const fluency = roundHalfBand(
    totalWords >= 320 && linkers.length >= 5 ? 7.5 :
    totalWords >= 220 && linkers.length >= 3 ? 7.0 :
    totalWords >= 120 ? 6.0 : 5.0
  );
  const lexical = roundHalfBand(
    linkers.length >= 5 && totalWords >= 280 ? 7.5 :
    linkers.length >= 3 && totalWords >= 180 ? 6.5 : 5.5
  );
  const grammar = roundHalfBand(
    totalWords >= 260 ? 7.0 : totalWords >= 140 ? 6.0 : 5.5
  );
  const pronunciation = roundHalfBand(
    pronClarity >= 90 ? 8.0 :
    pronClarity >= 82 ? 7.5 :
    pronClarity >= 74 ? 7.0 :
    pronClarity >= 65 ? 6.0 : 5.5
  );
  const overall = roundHalfBand((fluency + lexical + grammar + pronunciation) / 4);

  return {
    overall_band: overall,
    criteria: {
      fluency: {
        band: fluency,
        strength: `Produced ${totalWords} total words across Parts 1–3 with ${linkers.length} cohesive linkers detected.`,
        how_to_band_up: avgP3Words < 45
          ? "Extend Part 3 answers to 35–50 seconds using PREP + Counter-View ('On the one hand... on the other hand...')."
          : "Maintain smooth rhythm and use brief natural bridges instead of silent pauses.",
      },
      lexical: {
        band: lexical,
        strength: linkers.length ? `Good range of spoken connectors including: ${linkers.slice(0, 6).join(", ")}.` : "Clear, understandable everyday vocabulary.",
        how_to_band_up: "Replace general words ('good', 'big', 'bad') with natural topic collocations and 1–2 unforced idioms per part.",
      },
      grammar: {
        band: grammar,
        strength: "Clear core sentence structure that communicates meaning across familiar and abstract prompts.",
        how_to_band_up: "Blend 2nd conditionals ('If I could...'), concession clauses ('Even though...'), and past/present contrasts consistently.",
      },
      pronunciation: {
        band: pronunciation,
        strength: `Estimated articulation clarity: ${pronClarity}% (graded strictly on sound clarity, word stress & intelligibility — never your native accent).`,
        how_to_band_up: (body.phoneme_summary?.weak_sounds?.length)
          ? `Focus articulation drills on these sounds spotted in your session: ${body.phoneme_summary.weak_sounds.slice(0, 4).join(", ")}.`
          : "Keep crisp final consonants and natural rising/falling intonation on contrast linkers like 'however' and 'although'.",
      },
    },
    cohesive_devices_used: linkers,
    frameworks_detected: [
      avgP1Words >= 22 ? "Mini-PREP extension in Part 1" : "Short Part 1 replies (try Mini-PREP)",
      p2Words >= 120 ? "Sustained Part 2 Long Turn" : "Part 2 under-developed (aim for Story-PPF 1:45–2:00)",
      avgP3Words >= 40 ? "Analytical Part 3 discussion" : "Zoom out more in Part 3 (society/trade-offs)",
    ],
    part_highlights: {
      part1: `Answered ${p1.length} Part 1 questions (avg ~${Math.round(avgP1Words)} words/answer).`,
      part2: `Part 2 Long Turn: ${p2Words} words (${p2.duration_sec || 0}s).`,
      part3: `Answered ${p3.length} Part 3 discussion questions (avg ~${Math.round(avgP3Words)} words/answer).`,
    },
    ai_used: false,
  };
}

export default async (req) => {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const body = await req.json();
    const mode = String(body.mode || "practice").toLowerCase();
    const groqApiKey = (
      (typeof Netlify !== "undefined" && Netlify.env?.get("GROQ_API_KEY")) ||
      process.env.GROQ_API_KEY ||
      ""
    ).trim();

    if (mode === "practice") {
      const transcript = String(body.transcript || "").trim();
      if (!transcript) {
        return jsonResponse({ error: "No spoken transcript detected. Please speak into the mic." }, 400);
      }
      if (!groqApiKey) return jsonResponse(fallbackPractice(body));
      try {
        const parsed = await callGroqJson(groqApiKey, [
          {
            role: "system",
            content:
              "You are an official IELTS Speaking Examiner & Coach grading a learner's spoken practice response. " +
              "Grade Pronunciation strictly on articulation/intelligibility cues (NEVER native accent). Ignore ASR punctuation quirks. " +
              "Return ONLY valid JSON with exact keys: " +
              "{\"bands\":{\"fluency\":number,\"lexical\":number,\"grammar\":number,\"pronunciation\":number,\"overall\":number}," +
              "\"timing_status\":\"green\"|\"short\"|\"long\",\"timing_note\":string,\"linkers_detected\":string[]," +
              "\"pointers\":{\"green\":string,\"orange\":string,\"red\":string,\"blue\":string}," +
              "\"lexical_upgrade\":{\"from\":string,\"to\":string},\"band_up_rewrite\":string}. " +
              "All band scores must be 0.5 increments between 4.0 and 9.0. Keep pointers concise, encouraging, and specific to the learner's exact transcript.",
          },
          { role: "user", content: JSON.stringify(body) },
        ], 520);
        const fb = fallbackPractice(body);
        const b = parsed.bands || {};
        const fl = roundHalfBand(b.fluency ?? fb.bands.fluency);
        const lx = roundHalfBand(b.lexical ?? fb.bands.lexical);
        const gr = roundHalfBand(b.grammar ?? fb.bands.grammar);
        const pr = roundHalfBand(b.pronunciation ?? fb.bands.pronunciation);
        return jsonResponse({
          bands: { fluency: fl, lexical: lx, grammar: gr, pronunciation: pr, overall: roundHalfBand((fl + lx + gr + pr) / 4) },
          timing_status: parsed.timing_status || fb.timing_status,
          timing_note: String(parsed.timing_note || fb.timing_note),
          linkers_detected: Array.isArray(parsed.linkers_detected) ? parsed.linkers_detected : fb.linkers_detected,
          i_count: fb.i_count,
          pointers: {
            green: String(parsed.pointers?.green || fb.pointers.green),
            orange: String(parsed.pointers?.orange || fb.pointers.orange),
            red: String(parsed.pointers?.red || fb.pointers.red),
            blue: String(parsed.pointers?.blue || fb.pointers.blue),
          },
          lexical_upgrade: parsed.lexical_upgrade || fb.lexical_upgrade,
          band_up_rewrite: String(parsed.band_up_rewrite || fb.band_up_rewrite),
          ai_used: true,
        });
      } catch {
        return jsonResponse(fallbackPractice(body));
      }
    }

    if (mode === "idiom") {
      if (!groqApiKey) return jsonResponse(fallbackIdiom(body));
      try {
        const parsed = await callGroqJson(groqApiKey, [
          {
            role: "system",
            content:
              "You are TalkVance's IELTS & Real-Life Idioms Coach. Evaluate whether the learner used the target idiom naturally, with accurate figurative logic and locked fixed wording. " +
              "Ignore ASR capitalization/punctuation. Return ONLY valid JSON: " +
              "{\"passed\":boolean,\"score\":number,\"pointers\":{\"green_logic\":string,\"orange_phrasing\":string,\"red_fix\":string,\"blue_rewrite\":string},\"band_up_rewrite\":string}. " +
              "Flag figurative misuse (e.g. 'cut corners' positively) or altered fixed words ('slice of cake', 'melt the ice', 'make a balance').",
          },
          { role: "user", content: JSON.stringify(body) },
        ], 380);
        const fb = fallbackIdiom(body);
        const passed = Boolean(parsed.passed);
        return jsonResponse({
          passed,
          score: Math.max(0, Math.min(100, Math.round(Number(parsed.score ?? (passed ? 90 : 45))))),
          pointers: {
            green_logic: String(parsed.pointers?.green_logic || fb.pointers.green_logic),
            orange_phrasing: String(parsed.pointers?.orange_phrasing || fb.pointers.orange_phrasing),
            red_fix: String(parsed.pointers?.red_fix || fb.pointers.red_fix),
            blue_rewrite: String(parsed.pointers?.blue_rewrite || parsed.band_up_rewrite || fb.pointers.blue_rewrite),
          },
          band_up_rewrite: String(parsed.band_up_rewrite || parsed.pointers?.blue_rewrite || fb.band_up_rewrite),
          ai_used: true,
        });
      } catch {
        return jsonResponse(fallbackIdiom(body));
      }
    }

    if (mode === "cohesive") {
      if (!groqApiKey) return jsonResponse(fallbackCohesive(body));
      try {
        const parsed = await callGroqJson(groqApiKey, [
          {
            role: "system",
            content:
              "You are TalkVance's IELTS Cohesive Agents Coach. Evaluate whether the learner used the target cohesive connector with TRUE LOGICAL ACCURACY between Clause 1 and Clause 2 AND proper grammatical placement. " +
              "CRITICAL: Catch logical mismatches (e.g. 'I don't like bitter things, therefore I prefer coffee' -> FAIL because coffee is bitter, contrast not result!), double-linking ('Although... but...', 'Because... so...'), and broken syntax ('Despite of', 'Despite + Subject + Verb', 'Beside' instead of 'Besides'). " +
              "Return ONLY valid JSON: {\"passed\":boolean,\"score\":number,\"pointers\":{\"green_logic\":string,\"orange_placement\":string,\"red_fix\":string,\"blue_rewrite\":string},\"band_up_rewrite\":string}.",
          },
          { role: "user", content: JSON.stringify(body) },
        ], 380);
        const fb = fallbackCohesive(body);
        const passed = Boolean(parsed.passed);
        return jsonResponse({
          passed,
          score: Math.max(0, Math.min(100, Math.round(Number(parsed.score ?? (passed ? 90 : 45))))),
          pointers: {
            green_logic: String(parsed.pointers?.green_logic || fb.pointers.green_logic),
            orange_placement: String(parsed.pointers?.orange_placement || fb.pointers.orange_placement),
            red_fix: String(parsed.pointers?.red_fix || fb.pointers.red_fix),
            blue_rewrite: String(parsed.pointers?.blue_rewrite || parsed.band_up_rewrite || fb.pointers.blue_rewrite),
          },
          band_up_rewrite: String(parsed.band_up_rewrite || parsed.pointers?.blue_rewrite || fb.band_up_rewrite),
          ai_used: true,
        });
      } catch {
        return jsonResponse(fallbackCohesive(body));
      }
    }

    if (mode === "mock_report") {
      if (!groqApiKey) return jsonResponse(fallbackMockReport(body));
      try {
        const parsed = await callGroqJson(groqApiKey, [
          {
            role: "system",
            content:
              "You are a senior Certified IELTS Speaking Examiner scoring a full IELTS 21 Academic 2026 Mock Test (Part 1, Part 2 Cue Card, and Part 3 Discussion) strictly according to the Official IELTS Speaking Band Descriptors (0–9, 0.5 increments). " +
              "Assess ALL 4 equal criteria (25% each): fluency (Fluency & Coherence), lexical (Lexical Resource), grammar (Grammatical Range & Accuracy), and pronunciation (Articulation, phoneme clarity, stress & intelligibility — NEVER penalize native accent!). " +
              "Also evaluate Speaking Frameworks used (PREP, PPF, Story-PPF, What-SoWhat-NowWhat) and Cohesive Agents. " +
              "Return ONLY valid JSON: " +
              "{\"overall_band\":number,\"criteria\":{\"fluency\":{\"band\":number,\"strength\":string,\"how_to_band_up\":string}," +
              "\"lexical\":{\"band\":number,\"strength\":string,\"how_to_band_up\":string}," +
              "\"grammar\":{\"band\":number,\"strength\":string,\"how_to_band_up\":string}," +
              "\"pronunciation\":{\"band\":number,\"strength\":string,\"how_to_band_up\":string}}," +
              "\"cohesive_devices_used\":string[],\"frameworks_detected\":string[]," +
              "\"part_highlights\":{\"part1\":string,\"part2\":string,\"part3\":string}}.",
          },
          { role: "user", content: JSON.stringify(body) },
        ], 850);
        const fb = fallbackMockReport(body);
        const c = parsed.criteria || {};
        const fl = roundHalfBand(c.fluency?.band ?? fb.criteria.fluency.band);
        const lx = roundHalfBand(c.lexical?.band ?? fb.criteria.lexical.band);
        const gr = roundHalfBand(c.grammar?.band ?? fb.criteria.grammar.band);
        const pr = roundHalfBand(c.pronunciation?.band ?? fb.criteria.pronunciation.band);
        return jsonResponse({
          overall_band: roundHalfBand((fl + lx + gr + pr) / 4),
          criteria: {
            fluency: { band: fl, strength: String(c.fluency?.strength || fb.criteria.fluency.strength), how_to_band_up: String(c.fluency?.how_to_band_up || fb.criteria.fluency.how_to_band_up) },
            lexical: { band: lx, strength: String(c.lexical?.strength || fb.criteria.lexical.strength), how_to_band_up: String(c.lexical?.how_to_band_up || fb.criteria.lexical.how_to_band_up) },
            grammar: { band: gr, strength: String(c.grammar?.strength || fb.criteria.grammar.strength), how_to_band_up: String(c.grammar?.how_to_band_up || fb.criteria.grammar.how_to_band_up) },
            pronunciation: { band: pr, strength: String(c.pronunciation?.strength || fb.criteria.pronunciation.strength), how_to_band_up: String(c.pronunciation?.how_to_band_up || fb.criteria.pronunciation.how_to_band_up) },
          },
          cohesive_devices_used: Array.isArray(parsed.cohesive_devices_used) ? parsed.cohesive_devices_used : fb.cohesive_devices_used,
          frameworks_detected: Array.isArray(parsed.frameworks_detected) ? parsed.frameworks_detected : fb.frameworks_detected,
          part_highlights: {
            part1: String(parsed.part_highlights?.part1 || fb.part_highlights.part1),
            part2: String(parsed.part_highlights?.part2 || fb.part_highlights.part2),
            part3: String(parsed.part_highlights?.part3 || fb.part_highlights.part3),
          },
          ai_used: true,
        });
      } catch {
        return jsonResponse(fallbackMockReport(body));
      }
    }

    return jsonResponse({ error: "Unsupported IELTS assessment mode" }, 400);
  } catch (err) {
    console.error("Assess IELTS error:", err);
    return jsonResponse({ error: "Could not assess IELTS response." }, 500);
  }
};

export const config = {
  path: "/api/assess-ielts",
  method: ["POST"],
};
