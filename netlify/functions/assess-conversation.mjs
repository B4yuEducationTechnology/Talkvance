/**
 * TalkVance Netlify Function: Real-Life Conversation Turn & Summary Assessor (v2 Strict & Tailored)
 * Uses dual-provider AI (Gemini 3.5 Flash Lite raw-audio -> Groq openai/gpt-oss-120b -> qwen/qwen3.8-27b) with a strict semantic-relevance
 * and wrong-language-aware deterministic fallback so off-topic or wrong-language answers are NEVER
 * falsely praised or echoed back as "Natural Native Version".
 */

import { analyzeEnglishProposedFix } from "./_english_coach.mjs";
import { callTalkVanceAI } from "./_ai_client.mjs";
import { getEnvVar, guardRequest, SECURITY_HEADERS } from "./_security.mjs";

function enrichConversationFeedback(payload) {
  if (!payload || typeof payload !== "object" || payload.error || payload.overall_feedback !== undefined) {
    return payload;
  }
  const fb = payload.feedback_boxes && typeof payload.feedback_boxes === "object" ? payload.feedback_boxes : {};
  const relNote = String(fb.relevancy || payload.relevance_note || "Directly respond to the partner's question.").trim();
  const impText = (Array.isArray(payload.improvements) ? payload.improvements.map((x) => x && x.tip).filter(Boolean).join(" ") : "");
  const gr = String(fb.grammar || payload.proposed_explanation || impText || "Clean grammar! Keep natural tense and word order.").trim();
  const pr = String(fb.pronunciation || payload.pronunciation_note || "Speak clearly at a steady pace with natural rising/falling intonation.").trim();
  const sug = String(fb.suggestion || payload.proposed_fix || payload.natural_rewrite || "").trim();
  return {
    ...payload,
    feedback_boxes: {
      relevancy: relNote,
      grammar: gr,
      pronunciation: pr,
      suggestion: sug,
    },
  };
}

function jsonResponse(payload, status = 200) {
  const out = enrichConversationFeedback(payload);
  return new Response(JSON.stringify(out), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...SECURITY_HEADERS,
    },
  });
}

const EN_STOPWORDS = new Set([
  "i", "me", "my", "you", "your", "we", "they", "the", "a", "an", "is", "am", "are", "was", "were",
  "have", "has", "do", "does", "did", "to", "for", "of", "in", "on", "at", "with", "and", "but", "not",
  "thank", "thanks", "please", "hello", "hi", "sorry", "time", "want", "would", "like", "can", "could",
  "keep", "cry", "crying", "today", "good", "very", "this", "that", "here", "there", "what", "how",
]);

function looksLikeEnglishInsteadOfTarget(transcript, targetLang, detectedLang) {
  if (targetLang === "en") return false;
  if (detectedLang && detectedLang !== targetLang && detectedLang === "en") return true;
  const clean = String(transcript || "").trim();
  if (!clean) return false;
  if (targetLang === "ja") {
    const hasJa = /[\u3040-\u30ff\u4e00-\u9fff]/.test(clean);
    const hasLatin = /[A-Za-z]{3,}/.test(clean);
    if (!hasJa && hasLatin) return true;
  }
  if (targetLang === "ko") {
    const hasKo = /[\uac00-\ud7af\u1100-\u11ff]/.test(clean);
    const hasLatin = /[A-Za-z]{3,}/.test(clean);
    if (!hasKo && hasLatin) return true;
  }
  const tokens = clean.toLowerCase().replace(/[^a-z']/g, " ").trim().split(/\s+/).filter(Boolean);
  if (tokens.length >= 2) {
    const enHits = tokens.filter((w) => EN_STOPWORDS.has(w)).length;
    if (enHits / tokens.length >= 0.5) return true;
  }
  return false;
}

function shortRoleName(personaRole) {
  const raw = String(personaRole || "").trim();
  if (!raw) return "your conversation partner";
  const m = raw.match(/\(([^)]+)\)/);
  const rolePart = (m ? m[1] : raw).toLowerCase();
  if (rolePart.includes("barista")) return "the barista";
  if (rolePart.includes("cashier")) return "the cashier";
  if (rolePart.includes("waiter") || rolePart.includes("server")) return "the waiter";
  if (rolePart.includes("frutero") || rolePart.includes("fruit") || rolePart.includes("vendor") || rolePart.includes("market")) return "the market vendor";
  if (rolePart.includes("pharmacist") || rolePart.includes("farmac")) return "the pharmacist";
  if (rolePart.includes("doctor") || rolePart.includes("clinic") || rolePart.includes("nurse")) return "the doctor";
  if (rolePart.includes("driver") || rolePart.includes("taxi")) return "the driver";
  if (rolePart.includes("clerk") || rolePart.includes("ticket")) return "the ticket clerk";
  if (rolePart.includes("assistant") || rolePart.includes("shop") || rolePart.includes("store")) return "the store assistant";
  if (rolePart.includes("reception") || rolePart.includes("hotel")) return "the receptionist";
  if (rolePart.includes("neighbor") || rolePart.includes("neighbour")) return "your neighbor";
  if (rolePart.includes("teacher") || rolePart.includes("professor")) return "the teacher";
  if (rolePart.includes("interview") || rolePart.includes("recruiter") || rolePart.includes("manager")) return "the interviewer";
  const firstWord = raw.split(/[(•\-]/)[0].trim();
  return firstWord || "your conversation partner";
}

function pickModelSuggestion(body) {
  const cheat = Array.isArray(body.cheat_sheet) ? body.cheat_sheet.filter(Boolean) : [];
  if (cheat.length) return String(cheat[0]).trim();
  if (body.sample_rewrite) return String(body.sample_rewrite).trim();
  return "";
}

function deterministicTurnFallback(body) {
  const transcript = String(body.transcript || "").trim();
  const question = String(body.question || "").toLowerCase();
  const goal = String(body.goal || "").trim();
  const title = String(body.scenario_title || "").toLowerCase();
  const contextBlob = `${question} ${goal.toLowerCase()} ${title} ${String(body.persona_role || "").toLowerCase()}`;
  const level = String(body.level || "A2").toUpperCase();
  const lang = String(body.language || "en").toLowerCase();
  const langName = String(body.language_name || (lang === "en" ? "English" : lang.toUpperCase())).trim();
  const detectedLang = String(body.detected_language || "").toLowerCase().trim();
  const low = transcript.toLowerCase();
  const isCjk = lang === "ja" || lang === "ko";
  const charLen = transcript.replace(/[\s.,!?;:'"()「」『』、。？！]/g, "").length;
  const words = low.replace(/[^\p{L}\p{N}'\s-]/gu, " ").trim().split(/\s+/).filter(Boolean);
  const partner = shortRoleName(body.persona_role);
  const fallbackModel = pickModelSuggestion(body);

  if ((isCjk && charLen < 2) || (!isCjk && words.length < 2)) {
    return {
      relevant: "no",
      relevance_note: `Your reply ("${transcript}") was too short to answer ${partner}.`,
      score: 15,
      encouragement: `You said "${transcript}": try giving a complete sentence that directly answers ${partner}.`,
      improvements: [
        {
          label: "Point A",
          tip: goal ? `Respond directly to ${partner}: ${goal}` : `Give a full sentence answering ${partner}'s question.`,
        },
      ],
      natural_rewrite: fallbackModel || "",
      ai_used: false,
    };
  }

  // 1. Strict Wrong-Language Catch (e.g., speaking English in Spanish/Italian/Japanese roleplay!)
  if (looksLikeEnglishInsteadOfTarget(transcript, lang, detectedLang)) {
    return {
      relevant: "no",
      relevance_note: `Wrong language detected: you said "${transcript}" in English instead of ${langName}.`,
      score: 15,
      encouragement: `You spoke in English instead of ${langName}! Switch to ${langName} to reply to ${partner}.`,
      improvements: [
        {
          label: "Point A",
          tip: goal
            ? `Answer ${partner} in ${langName}: ${goal}`
            : `Reply to ${partner} using ${langName} (check the Useful Phrases above if you need a starter).`,
        },
      ],
      natural_rewrite: fallbackModel || "",
      ai_used: false,
    };
  }

  // 2. Strict Domain & Intent Relevance Check (works across EN, IT, ES, DE, AZ, JA, KO!)
  const intentRules = [
    {
      q: /\b(hot or iced|iced or hot|caldo o freddo|frío o caliente|heiß oder kalt)\b/i,
      expected: /\b(hot|iced|cold|warm|small|medium|large|regular|caldo|freddo|frío|caliente|heiß|kalt|ice)\b/i,
      tip: `Tell ${partner} whether you want your drink hot or iced (and what size).`,
    },
    {
      q: /\b(cash or card|card or cash|contanti o carta|efectivo o tarjeta|bar oder mit karte|nağd|kart)\b/i,
      expected: /\b(cash|card|credit|debit|pay|tap|contactless|contanti|carta|efectivo|tarjeta|bar|karte|nağd|kart|カード|現金|카드|현금)\b/i,
      tip: `Tell ${partner} whether you will pay by cash or card.`,
    },
    {
      q: /\b(for here or to go|eat in or take|al banco|portare via|para llevar|zum mitnehmen)\b/i,
      expected: /\b(here|to go|takeaway|take away|stay|sit|eat in|drink here|banco|portare via|llevar|aquí|mitnehmen|hier)\b/i,
      tip: `Tell ${partner} whether your order is for here or to go.`,
    },
    {
      q: /\b(allerg|alerg|allergi)\b/i,
      expected: /\b(allerg|no|none|nothing|peanut|nut|dairy|gluten|milk|seafood|fine|eat anything|don't have|nessuna|ninguna|keine|yoxdur)\b/i,
      tip: `Tell ${partner} clearly whether you have any allergies.`,
    },
    {
      q: /\b(one-way|return ticket|solo ida|ida y vuelta|andata e ritorno|hin und rück)\b/i,
      expected: /\b(one[\s-]?way|return|round[\s-]?trip|single|back|ida|vuelta|andata|ritorno|hin|rück|gediş|dönüş)\b/i,
      tip: `Tell ${partner} whether you want a one-way or a return ticket.`,
    },
    {
      q: /\b(what can i get|what would you like|ready to order|can i take your order|che cosa prende|cosa desidera|qué va a llevar|qué desea|was möchten sie|was darf es sein|nə sifariş|nə istəyirsiniz|ご注文|いらっしゃいませ|주문)\b/i,
      expected: /(coffee|latte|cappuccino|espresso|tea|water|juice|milk|mocha|americano|pastry|croissant|muffin|cake|sandwich|bread|salad|soup|pizza|pasta|mango|apple|fruit|berry|berries|avocado|fresa|aguacate|kilo|caffè|cornetto|brioche|panino|acqua|succo|tè|vorrei|prendo|quiero|deme|quisiera|ponme|llevar|möchte|hätte|bitte|istəyirəm|çay|qəhvə|su|order|drink|eat|food|snack|cup|glass|bottle|one|two|please|i'd like|i would like|can i have|could i get|give me|just looking|nothing|メニュー|コーヒー|ください|お願い|커피|주세요|주문|먹|마시)/i,
      tip: `Tell ${partner} what you want to order (for example, a specific drink, food, or item).`,
    },
    {
      q: /\b(what's your name|who are you|come ti chiami|cómo te llamas|wie heißen sie|adınız nədir)\b/i,
      expected: /\b(name|i'm|i am|call me|my|mi chiamo|sono|me llamo|soy|ich heiße|ich bin|adım|mənim)\b/i,
      tip: `Introduce yourself to ${partner} by giving your name.`,
    },
    {
      q: /\b(where are you from|di dove sei|de dónde eres|woher kommen sie|haralısınız)\b/i,
      expected: /\b(from|live|born|city|country|sono di|vengo da|soy de|vengo de|komme aus|bin aus|danam|dənəm)\b/i,
      tip: `Tell ${partner} which city or country you are from.`,
    },
    {
      q: /\b(what size|which size|what color|taglia|colore|talla|color|größe|farbe)\b/i,
      expected: /\b(small|medium|large|xl|size|blue|black|white|red|green|gray|grey|brown|yellow|pink|piccol|medi|grand|blu|nero|bianco|rosso|azul|negro|blanco|rojo|verde|groß|klein|schwarz|weiß)\b/i,
      tip: `Tell ${partner} the size or color you want.`,
    },
    {
      q: /\b(where to|where are you going|destination|dove andiamo|a dónde va|wohin fahren)\b/i,
      expected: /\b(to|station|airport|hotel|street|center|centre|downtown|museum|hospital|university|mall|square|stazione|aeroporto|centro|estación|aeropuerto|bahnhof|flughafen|hava limanı|vağzal|駅|空港|역|공항)\b/i,
      tip: `Tell ${partner} your destination clearly.`,
    },
    {
      q: /\b(how can i help|what seems to be the problem|what's wrong|symptoms|come posso aiutar|qué le pasa|was fehlt ihnen)\b/i,
      expected: /\b(need|want|looking for|help|have|pain|ache|headache|fever|cough|cold|sore|medicine|buy|book|check|reserve|problem|issue|broken|lost|ticket|room|shirt|vorrei|cerco|mal di|necesito|busco|dolor|fiebre|brauche|suche|schmerzen|lazımdır|ağrı)\b/i,
      tip: goal ? `Tell ${partner} clearly what you need: ${goal}` : `Explain clearly to ${partner} what you need help with.`,
    },
    {
      q: /\b(how long|how many nights|how many days|until when|quante notti|cuántas noches|wie lange)\b/i,
      expected: /\b(\d+|one|two|three|four|five|six|seven|week|weeks|day|days|night|nights|hour|hours|month|until|friday|saturday|sunday|monday|tuesday|wednesday|thursday|notti|giorni|noches|días|tage|nächte)\b/i,
      tip: `Tell ${partner} the specific duration or number of days/nights.`,
    },
    {
      q: /\b(reservation|booking|table for|how many people|how many guests|prenotazione|reserva|reservierung)\b/i,
      expected: /\b(yes|no|have|name|under|table|for|two|three|four|one|just me|alone|people|guests|party|reservation|booked|prenot|reserva|tisch)\b/i,
      tip: `Tell ${partner} whether you have a reservation or how many people are in your group.`,
    },
    {
      q: /\b(what do you do|your job|your work|for a living|experience|why do you want this job|strengths|weakness)\b/i,
      expected: /\b(work|job|company|student|study|engineer|teacher|developer|designer|manager|doctor|experience|years|team|project|skills|role|career|learn|grow|passionate)\b/i,
      tip: `Tell ${partner} about your job, studies, or relevant experience.`,
    },
    {
      q: /\b(weekend|free time|hobbies|do for fun)\b/i,
      expected: /\b(weekend|free|hobby|read|reading|music|movie|film|sport|gym|walk|cook|travel|friends|family|relax|play|game|watch|cafe|park|swim|run)\b/i,
      tip: `Share what you actually do on weekends or in your free time with ${partner}.`,
    },
    {
      q: /\b(anything else|something else|would you like anything|altro|algo más|noch etwas)\b/i,
      expected: /\b(no|nope|that's all|all good|nothing|yes|also|add|another|one more|cookie|muffin|water|bag|receipt|basta|niente|nada|todo|alles|nein|ja)\b/i,
      tip: `Tell ${partner} whether you want anything else (for example, "That's all, thank you" or add one more item).`,
    },
  ];

  let relevant = "yes";
  let relevanceNote = "On-topic! Your answer directly responds to the question.";
  let score = 88;
  const improvements = [];
  let rewrite = transcript;
  let proposedFix = "";
  let proposedExplanation = "";

  let matchedIntentRule = false;
  for (const rule of intentRules) {
    if (rule.q.test(question)) {
      if (rule.expected.test(transcript)) {
        matchedIntentRule = true;
      } else {
        relevant = "no";
        relevanceNote = `Off-topic: you said "${transcript}", which doesn't answer ${partner}'s question.`;
        score = 20;
        improvements.push({ label: "Point A", tip: rule.tip });
        rewrite = fallbackModel || "";
      }
      break;
    }
  }

  // 3. General Nonsense / Zero-Overlap Relevance Safety Check (tightened!)
  if (relevant === "yes") {
    const cheatText = (Array.isArray(body.cheat_sheet) ? body.cheat_sheet.join(" ") : "").toLowerCase();
    const refText = `${contextBlob} ${cheatText} ${String(body.sample_rewrite || "").toLowerCase()}`;
    const refWords = new Set(
      refText
        .replace(/[^\p{L}\p{N}'\s-]/gu, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 3 && !EN_STOPWORDS.has(w))
    );
    const hasRefOverlap = words.some((w) => w.length >= 3 && (refWords.has(w) || [...refWords].some((rw) => rw.startsWith(w.slice(0, 4)) && w.length >= 4)));
    const hasPoliteDialog = /(thank|thanks|would like|i'd like|can i have|could i get|excuse me|minutes|hours|dollars|euros|grazie|per favore|vorrei|por favor|gracias|quiero|bitte|danke|möchte|sağ ol|お願いします|주세요)/i.test(transcript);
    const obviousOffTopic = /\b(cry|crying|poop|fart|alien|zombie|blah|testing|test|hello world|random|nonsense)\b/i.test(low) && !refText.includes("cry");

    if (obviousOffTopic || (!matchedIntentRule && !hasRefOverlap && !hasPoliteDialog && words.length < 7)) {
      relevant = "no";
      relevanceNote = `Off-topic: "${transcript}" doesn't match the situation with ${partner}.`;
      score = 22;
      improvements.push({
        label: "Point A",
        tip: goal
          ? `Stay in character with ${partner}: ${goal}`
          : `Answer ${partner}'s exact question directly instead of saying "${transcript}".`,
      });
      rewrite = fallbackModel || "";
    }
  }

  // 4. Comprehensive English Proposed Fix + Explanation + Partial Credit (only when on-topic!)
  if (relevant === "yes" && lang === "en") {
    const coach = analyzeEnglishProposedFix(transcript);
    if (coach.has_fixes) {
      proposedFix = coach.proposed_fix;
      proposedExplanation = coach.proposed_explanation;
      rewrite = proposedFix;
      for (const iss of coach.issues.slice(0, 2)) {
        improvements.push({ label: `Point ${String.fromCharCode(65 + improvements.length)}`, tip: iss.tip });
      }
      score = Math.max(62, Math.min(82, 88 - coach.penalty_total));
    }

    if ((level === "B1" || level === "B2" || level === "C1") && words.length < (level === "B1" ? 9 : 14)) {
      improvements.push({
        label: `Point ${String.fromCharCode(65 + improvements.length)}`,
        tip: `At ${level}, expand "${transcript}" by adding a clear reason or concrete detail.`,
      });
      score = Math.max(58, score - 8);
    }

    if (
      (level === "A1" || level === "A2") &&
      /\b(order|get for you|help you|take|ticket)\b/.test(question) &&
      !/\b(please|thank|thanks|would like|i'd like|could i|can i|excuse me)\b/.test(low)
    ) {
      const politeTip = `Add a polite phrase like "I'd like..." or "please" when speaking to ${partner}.`;
      if (improvements.length < 2) {
        improvements.push({ label: `Point ${String.fromCharCode(65 + improvements.length)}`, tip: politeTip });
      }
      const base = (proposedFix || transcript).replace(/[.!?]+$/, "");
      if (!proposedFix) {
        proposedFix = `${base}, please.`;
        proposedExplanation = politeTip;
      }
      rewrite = `${base.replace(/^i want\b/i, "I'd like")}, please.`;
      score = Math.max(64, score - 6);
    }
  }

  const trimmedImprovements = improvements.slice(0, 2).map((item, idx) => ({
    label: `Point ${String.fromCharCode(65 + idx)}`,
    tip: item.tip,
  }));

  if (trimmedImprovements.length === 0 && relevant === "yes") {
    score = lang === "en" ? 92 : (isCjk ? (charLen >= 8 ? 88 : 80) : (words.length >= 4 ? 88 : 80));
  }

  const finalScore = Math.max(10, Math.min(100, Math.round(score)));
  const encouragement =
    relevant === "no"
      ? `Your answer ("${transcript}") doesn't match what ${partner} asked. Try again directly on-topic!`
      : trimmedImprovements.length === 0
      ? `Good job! Your reply fits ${partner}'s question cleanly.`
      : `On-topic! You earned ${finalScore}% partial credit. See the proposed fix and explanation below to polish your phrasing:`;

  return {
    relevant,
    relevance_note: relevanceNote,
    score: finalScore,
    encouragement,
    proposed_fix: relevant === "yes" ? proposedFix : "",
    proposed_explanation: relevant === "yes" ? proposedExplanation : "",
    improvements: trimmedImprovements,
    natural_rewrite: (relevant === "no" ? fallbackModel : (rewrite.trim() || fallbackModel || transcript)),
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
      ? "You stayed directly on-topic on every turn in this roleplay."
      : `You stayed on-topic on ${relevantCount} of ${turns.length} turns: focus on answering each question directly.`,
    "You practiced speaking full responses aloud with active self-correction.",
  ];
  const topImprovements =
    allTips.length > 0
      ? allTips
      : ["Keep expanding your answers with polite openers and natural follow-up details."];

  return {
    overall_feedback:
      relevantCount < turns.length
        ? "Good effort! Some answers drifted off-topic: review the suggested native replies below and try shadowing them."
        : "Great job completing this real-life conversation! Review the native rewrites below and shadow their rhythm.",
    strengths,
    top_improvements: topImprovements,
    ai_used: false,
  };
}

async function callGroqJson(_unusedKey, messages, maxTokens = 400) {
  const { data } = await callTalkVanceAI(messages, { maxTokens, temperature: 0.12 });
  return data;
}

export default async (req) => {
  const blocked = guardRequest(req, { bucket: "assess-conversation", maxPerMin: 40, maxBytes: 4 * 1024 * 1024 });
  if (blocked) return blocked;
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const body = await req.json();
    const mode = String(body.mode || "turn").toLowerCase();
    const groqApiKey = getEnvVar("GROQ_API_KEY");
    const geminiApiKey = getEnvVar("GEMINI_API_KEY");
    const hasAiKey = Boolean(groqApiKey || geminiApiKey);

    const langName = String(body.language_name || "English").trim();
    const langCode = String(body.language || "en").toLowerCase().trim();

    if (mode === "summary") {
      if (!hasAiKey) {
        return jsonResponse(deterministicSummaryFallback(body));
      }
      try {
        const parsed = await callGroqJson(
          groqApiKey,
          [
            {
              role: "system",
              content:
                `You are an honest, practical ${langName} speaking coach summarizing a completed real-life ${langName} roleplay conversation. ` +
                "Analyze the learner's ACTUAL turns honestly: note off-topic replies, wrong-language slips, or grammar/register issues without sugarcoating. " +
                "Write your coaching feedback in clear plain English. " +
                "Return ONLY valid JSON: {\"overall_feedback\": string, \"strengths\": [string, string], \"top_improvements\": [string, ...]}.",
            },
            {
              role: "user",
              content: JSON.stringify({
                language: langName,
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
        natural_rewrite: pickModelSuggestion(body),
        ai_used: false,
      });
    }

    // Hard guard: catch obvious wrong language immediately even before LLM!
    if (looksLikeEnglishInsteadOfTarget(transcript, langCode, body.detected_language)) {
      return jsonResponse(deterministicTurnFallback(body));
    }

    if (!hasAiKey) {
      return jsonResponse(deterministicTurnFallback(body));
    }

    const audioB64 = String(body.audio_base64 || "").trim();
    const audioMime = String(body.audio_mime || "audio/webm").trim();
    const hasAudio = audioB64.length > 200;

    const systemPrompt =
      `You are TalkVance's STRICT, HONEST, and TAILORED ${langName} conversation coach assessing ONE spoken turn in a real-life ${langName} roleplay. ` +
      "DO NOT be overly forgiving! DO NOT blindly praise off-topic, nonsensical, or wrong-language answers. " +
      `Step 1: LANGUAGE & RELEVANCE CHECK: ` +
      `First verify the learner actually spoke in ${langName} (not another language) AND directly answered the partner's exact question for this scenario. ` +
      `- If they spoke the wrong language, gave nonsense, or answered something unrelated (e.g. saying "I'm crying" when a barista asks what they want to drink), you MUST set relevant: "no" and score between 10 and 30! ` +
      `- In that case, tell them specifically what to say to this exact partner (e.g. "Tell the barista what drink or food you want to order.") and put a REAL on-topic ${langName} example in natural_rewrite: NEVER echo their off-topic words as natural_rewrite! ` +
      `- If they answered only part of the question or were vague, set relevant: "partial" and score 45-70. ` +
      `- Only set relevant: "yes" when they genuinely answered the partner's question in ${langName}. ` +
      "Step 2: PARTIAL CREDIT + PROPOSED FIX + TAILORED COACHING: Always reference what the learner ACTUALLY said. If they are on-topic and understandable with small grammar slips (e.g. 'I want apple' -> 'I want an apple.'), STILL award partial credit (68-82), put the corrected version of THEIR sentence in `proposed_fix`, and explain WHY clearly in `proposed_explanation`. " +
      (hasAudio ? "Step 3: DIRECT AUDIO PROSODY CHECK: Listen directly to the attached voice recording for pronunciation clarity, natural tone, stress, and polite intonation, and write one brief actionable sentence in `pronunciation_note`. " : "") +
      `Step 4: POPULATE feedback_boxes: relevancy (is it relevant & complete; if not, what is missing), grammar (specific mistakes + how to fix them), pronunciation (what pronunciation/fluency part to improve + how), suggestion (polished version of THEIR own answer unless completely off-topic). ` +
      `Return ONLY valid JSON: {"relevant": "yes"|"partial"|"no", "relevance_note": string, "score": number (0-100), "encouragement": string, "proposed_fix": string, "proposed_explanation": string, "pronunciation_note": string, "improvements": [{"label": "Point A", "tip": string}], "natural_rewrite": string, "feedback_boxes": {"relevancy": string, "grammar": string, "pronunciation": string, "suggestion": string}}.`;

    try {
      const { data: parsed, multimodal_audio } = await callTalkVanceAI(
        [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: JSON.stringify({
              language: langName,
              language_code: langCode,
              detected_language: body.detected_language || undefined,
              level: body.level || "A2",
              scenario: body.scenario_title || "",
              scenario_goal: body.goal || "",
              partner_role: body.persona_role || "",
              turn_number: body.turn_index || 1,
              partner_question: body.question || "",
              useful_phrases: Array.isArray(body.cheat_sheet) ? body.cheat_sheet.slice(0, 4) : undefined,
              grading_focus: body.ai_focus || "",
              learner_spoken_answer: transcript,
            }),
          },
        ],
        {
          maxTokens: 460,
          temperature: 0.15,
          audioBase64: audioB64,
          audioMime,
          preferAudioMultimodal: hasAudio,
        }
      );

      let rel = String(parsed.relevant || "yes").toLowerCase().trim();
      if (!["yes", "partial", "no"].includes(rel)) rel = "yes";

      const rawScore = Number(parsed.score);
      let score = Number.isFinite(rawScore)
        ? Math.max(0, Math.min(100, Math.round(rawScore)))
        : rel === "no" ? 20 : rel === "partial" ? 60 : 86;
      if (rel === "no") score = Math.min(score, 35);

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

      let naturalRewrite = String(parsed.natural_rewrite || "").trim();
      if (rel === "no" && (!naturalRewrite || naturalRewrite.toLowerCase() === transcript.toLowerCase())) {
        naturalRewrite = pickModelSuggestion(body);
      }

      return jsonResponse({
        relevant: rel,
        relevance_note: String(
          parsed.relevance_note ||
            (rel === "yes"
              ? "On-topic! Your answer directly responds to the question."
              : rel === "partial"
              ? "Partially relevant: address every part of the question."
              : `Off-topic: answer what ${shortRoleName(body.persona_role)} just asked.`)
        ).trim(),
        score,
        encouragement: String(
          parsed.encouragement ||
            (rel === "no"
              ? `Your response ("${transcript}") didn't answer ${shortRoleName(body.persona_role)}'s question.`
              : "Good spoken attempt!")
        ).trim(),
        proposed_fix: rel === "no" ? "" : String(parsed.proposed_fix || "").trim(),
        proposed_explanation: rel === "no" ? "" : String(parsed.proposed_explanation || "").trim(),
        pronunciation_note: String(parsed.pronunciation_note || "").trim(),
        improvements,
        natural_rewrite: naturalRewrite || pickModelSuggestion(body) || transcript,
        feedback_boxes: parsed.feedback_boxes && typeof parsed.feedback_boxes === "object" ? parsed.feedback_boxes : undefined,
        ai_used: true,
        multimodal_audio: Boolean(multimodal_audio),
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
