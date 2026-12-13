/**
 * TalkVance Netlify Function: Strict Multilingual Rule-Scoped AI Grammar & Exam Grader (v2)
 * Rejects wrong-language replies, off-topic/irrelevant transcripts, and rule violations cleanly  - 
 * never blindly passing random words or over-autocorrecting broken grammar.
 */

import { analyzeEnglishProposedFix } from "./_english_coach.mjs";
import { callTalkVanceAI } from "./_ai_client.mjs";
import { getEnvVar, guardRequest, SECURITY_HEADERS } from "./_security.mjs";

function enrichGrammarFeedback(payload) {
  if (!payload || typeof payload !== "object" || payload.strength !== undefined || payload.error) {
    return payload;
  }
  const fb = payload.feedback_boxes && typeof payload.feedback_boxes === "object" ? payload.feedback_boxes : {};
  const passed = Boolean(payload.passed);
  const corr = String(payload.corrected_sentence || payload.proposed_fix || "").trim();
  const rel = String(fb.relevancy || (passed
    ? "On-topic! Your spoken response matches the prompt and task goal."
    : (payload.fix || "Your response missed the target prompt or language requirement. Answer the task cue directly."))).trim();
  const gr = String(fb.grammar || (passed && !payload.fix
    ? "Clean grammar! Your sentence structure accurately follows the lesson rule."
    : (payload.fix || payload.proposed_explanation || "Review the grammar formula above and adjust the verb or particle form."))).trim();
  const pr = String(fb.pronunciation || (passed
    ? "Clear vocal delivery. Maintain steady stress on content words and smooth sentence rhythm."
    : "Speak slightly slower and articulate each target syllable clearly near your microphone.")).trim();
  const sug = String(fb.suggestion || corr).trim();
  return {
    ...payload,
    feedback_boxes: {
      relevancy: rel,
      grammar: gr,
      pronunciation: pr,
      suggestion: sug,
    },
  };
}

function jsonResponse(payload, status = 200) {
  const out = enrichGrammarFeedback(payload);
  return new Response(JSON.stringify(out), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...SECURITY_HEADERS,
    },
  });
}

function stripAccents(str) {
  return String(str || "")
    .replace(/ə/g, "e")
    .replace(/Ə/g, "E")
    .replace(/ı/g, "i")
    .replace(/İ/g, "I")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function tokenizeUnicode(str) {
  const clean = String(str || "")
    .toLowerCase()
    .replace(/[\u2018\u2019\u02bc]/g, "'")
    .replace(/[^\p{L}\p{N}'\s-]/gu, " ")
    .trim();
  return clean ? clean.split(/\s+/).filter(Boolean) : [];
}

const EN_ONLY_WORDS = new Set([
  "i", "you", "he", "she", "we", "they", "the", "is", "am", "are", "was", "were", "have", "has",
  "do", "does", "did", "want", "like", "my", "your", "this", "that", "thank", "thanks", "please",
  "hello", "sorry", "crying", "cry", "today", "good", "very", "water", "coffee", "from", "with", "for",
]);

function looksWrongLanguageForGrammar(transcript, langCode, detectedLang) {
  if (langCode === "en") return false;
  if (detectedLang && detectedLang === "en" && langCode !== "en") return true;
  const toks = tokenizeUnicode(transcript);
  if (toks.length >= 2) {
    const enHits = toks.filter((w) => EN_ONLY_WORDS.has(w)).length;
    if (enHits / toks.length >= 0.5) return true;
  }
  return false;
}

function deterministicFallbackCheck(body) {
  const transcript = String(body.transcript || "").trim();
  const langCode = String(body.language || "en").toLowerCase().trim();
  const langName = String(body.language_name || (langCode === "it" ? "Italian" : (langCode === "az" ? "Azerbaijani" : (langCode === "es" ? "Spanish" : (langCode === "de" ? "German" : (langCode === "ja" ? "Japanese" : (langCode === "ko" ? "Korean" : "English"))))))).trim();
  const detectedLang = String(body.detected_language || "").toLowerCase().trim();
  const low = transcript.toLowerCase().replace(/[\u2018\u2019\u02bc]/g, "'");
  const lowPlain = stripAccents(low);
  const words = tokenizeUnicode(transcript);
  const stepNum = Number(body.step || 4);
  const modelAnswer = String(body.model_answer || "").trim();
  const modelVariants = modelAnswer
    .split("/")
    .map((v) => tokenizeUnicode(v))
    .filter((arr) => arr.length > 0);
  const minModelWords = modelVariants.length
    ? Math.min(...modelVariants.map((arr) => arr.length))
    : 2;
  const isJaCjk = langCode === "ja" && /[\u3040-\u30ff\u3400-\u9fff]/.test(transcript);
  const isKoHangul = langCode === "ko" && /[\uac00-\ud7a3\u1100-\u11ff]/.test(transcript);
  const jaCleanChars = transcript.replace(/[\s。、？！.,!?;:'"「」()]+/g, "");
  const isFreeStep = stepNum === 5 || stepNum === 8 || stepNum === 9;
  const requiredMinWords = isFreeStep ? 3 : (minModelWords <= 1 ? 1 : 2);

  const promptWord = String(body.prompt_word || "").trim();
  const moduleId = String(body.module_id || "");

  const tooShort = isJaCjk
    ? jaCleanChars.length < (isFreeStep ? 5 : 3)
    : isKoHangul
    ? jaCleanChars.length < (isFreeStep ? 4 : 2)
    : words.length < requiredMinWords;
  if (tooShort) {
    return {
      passed: false,
      score: 18,
      praise: "Good start!",
      fix: (requiredMinWords === 1 || isJaCjk || isKoHangul)
        ? `Speak the target ${langName} response clearly.`
        : `You said "${transcript}": speak a full ${langName} sentence (at least ${requiredMinWords + 1} words).`,
      corrected_sentence: modelAnswer || "",
      ai_used: false,
    };
  }

  // 1. Strict wrong-language check (e.g. speaking English in Italian grammar!)
  if (looksWrongLanguageForGrammar(transcript, langCode, detectedLang)) {
    return {
      passed: false,
      score: 15,
      praise: "Wrong language detected.",
      fix: `You said "${transcript}" in English. Speak your sentence in ${langName}!`,
      corrected_sentence: modelAnswer || "",
      ai_used: false,
    };
  }

  // 2. Duplicate check in Step 5 / Step 8 / Step 9 Free Production
  if (isFreeStep && Array.isArray(body.previous_sentences)) {
    const prevNorms = body.previous_sentences.map((s) => stripAccents(String(s || "").toLowerCase()).trim());
    if (prevNorms.includes(lowPlain.trim())) {
      return {
        passed: false,
        score: 30,
        praise: "Clear speaking, but repeated!",
        fix: `You already used "${transcript}": invent a brand-new ${langName} sentence using this rule.`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
  }

  // 3. Strict cue / model-relevance check for Step 4 & Exam Part 2 (prevents off-topic passes!)
  if (promptWord) {
    const isInstructionCue =
      promptWord.split(/\s+/).length >= 4 ||
      /^(say|ask|greet|order|make|change|turn|rewrite|translate|explain|describe|use|respond|reply|tell|combine)\b/i.test(promptWord);

    if (langCode === "en" && !isInstructionCue) {
      const cueParts = promptWord.split(/[+/,()]/).map((s) => s.trim()).filter(Boolean);
      const cueTokens = [];
      for (const part of cueParts) {
        for (const tok of tokenizeUnicode(part)) {
          if (tok.length >= 2) cueTokens.push(tok);
        }
      }
      if (cueTokens.length > 0) {
        const matchedAny = cueTokens.some((tok) => {
          const tPlain = stripAccents(tok);
          const stem = tPlain.length > 3 ? tPlain.slice(0, -1) : tPlain;
          return lowPlain.includes(tPlain) || (stem.length >= 3 && lowPlain.includes(stem));
        });
        if (!matchedAny) {
          return {
            passed: false,
            score: 25,
            praise: "Off-target cue!",
            fix: `You said "${transcript}", which doesn't use "${promptWord}". Include "${promptWord}" in your sentence.`,
            corrected_sentence: modelAnswer || "",
            ai_used: false,
          };
        }
      }
    } else if ((isJaCjk || isKoHangul) && modelAnswer) {
      const cjkModelClean = modelAnswer.replace(/[\s。、？！.,!?;:'"「」()]+/g, "");
      const cjkBigrams = [];
      for (let i = 0; i < cjkModelClean.length - 1; i++) {
        cjkBigrams.push(cjkModelClean.slice(i, i + 2));
      }
      if (cjkBigrams.length > 0 && !cjkBigrams.some((bg) => jaCleanChars.includes(bg))) {
        return {
          passed: false,
          score: 28,
          praise: "Off-topic for this prompt!",
          fix: `You said "${transcript}", which doesn't match the prompt "${promptWord}". Check the formula or hint and try again.`,
          corrected_sentence: modelAnswer || "",
          ai_used: false,
        };
      }
    } else if (modelVariants.length > 0) {
      // Check lexical relevance against model_answer core content tokens so random unrelated sentences FAIL!
      const stop = new Set(["il", "lo", "la", "i", "gli", "le", "un", "uno", "una", "e", "di", "a", "in", "da", "per", "con", "the", "a", "an", "to", "of", "in", "on", "is", "are", "i", "ve", "bir", "bu", "o", "de", "ki", "cox", "ile", "ucun", "el", "los", "las", "unos", "unas", "en", "por", "para", "que", "y", "se", "es", "no", "der", "die", "das", "ein", "eine", "einen", "einem", "und", "ist", "bin", "bist", "sind", "ich", "du", "er", "sie", "wir", "ihr", "mit", "von", "zu", "auf", "nicht"]);
      const modelCore = modelVariants
        .flat()
        .map(stripAccents)
        .filter((w) => w.length >= 3 && !stop.has(w));
      const userPlainWords = words.map(stripAccents);
      if (modelCore.length > 0) {
        const hasMatch = modelCore.some((mw) => {
          const stem = mw.length > 4 ? mw.slice(0, -1) : mw;
          return userPlainWords.some((uw) => uw.includes(stem) || stem.includes(uw) && uw.length >= 3);
        });
        if (!hasMatch) {
          return {
            passed: false,
            score: 28,
            praise: "Off-topic for this prompt!",
            fix: `You said "${transcript}", which doesn't match the prompt "${promptWord}". Check the formula or hint and try again.`,
            corrected_sentence: modelAnswer || "",
            ai_used: false,
          };
        }
      }
    }
  }

  // 4. Targeted English & Italian grammar error traps
  if (langCode === "en") {
    if (/\b(i\s+is|he\s+are|she\s+are|they\s+is|we\s+is|you\s+is)\b/.test(low)) {
      return {
        passed: false,
        score: 40,
        praise: "Check subject-verb agreement!",
        fix: `In "${transcript}", match the verb "to be" with the subject (I am, he/she is, you/we/they are).`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
    if (moduleId === "a1_m13" || moduleId === "a1_m16" || moduleId === "a1-m8") {
      const startsHelper = /^(do|does|am|is|are|what|where|when|who|why|how)\b/.test(low);
      const hasHelper = /\b(do|does|don't|doesn't|am|is|are)\b/.test(low);
      if (!startsHelper && !hasHelper) {
        return {
          passed: false,
          score: 42,
          praise: "Missing helper verb!",
          fix: `Your sentence "${transcript}" needs a helper verb (do / does / don't / doesn't / am / is / are).`,
          corrected_sentence: modelAnswer || "",
          ai_used: false,
        };
      }
    }
    if (/\bdoesn'?t\s+[a-z]+s\b/.test(low)) {
      return {
        passed: false,
        score: 45,
        praise: "Nice use of doesn't!",
        fix: `After "doesn't", drop the -s on the main verb (e.g. "doesn't work", not "doesn't works").`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
    if (/\b(a|an)\s+(water|rice|milk|money|bread|sugar|coffee|tea)\b/.test(low)) {
      return {
        passed: false,
        score: 45,
        praise: "Clear speaking!",
        fix: `That noun is uncountable: use "some" instead of "a / an".`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
  } else if (langCode === "it") {
    if (/\b(io\s+[eè]|tu\s+[eè]|lui\s+sono|lei\s+sono|noi\s+sono)\b/.test(low)) {
      return {
        passed: false,
        score: 40,
        praise: "Check essere conjugation!",
        fix: `In "${transcript}", match essere with the subject (io sono, tu sei, lui/lei è, noi siamo).`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
    if (/\bun\s+(pizza|pasta|casa|birra|bruschetta|amica)\b/.test(low)) {
      return {
        passed: false,
        score: 48,
        praise: "Almost there!",
        fix: `That noun is feminine: use "una" (or "un'" before a vowel) instead of "un".`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
    if (/\buna\s+(caff[eè]|gelato|libro|vino|cornetto|tavolo|amico)\b/.test(low)) {
      return {
        passed: false,
        score: 48,
        praise: "Almost there!",
        fix: `That noun is masculine: use "un" instead of "una".`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
  } else if (langCode === "az") {
    if (/\b(evda|universitetda|defterda|sheherda|şəhərda|dəftərda)\b/.test(low)) {
      return {
        passed: false,
        score: 48,
        praise: "Watch 2-fold vowel harmony!",
        fix: `In "${transcript}", front vowels (e, ə, i, ö, ü) take front suffix -də (e.g. evdə, universitetdə).`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
    if (/\b(kitabdə|avtobusdə|bakıdə)\b/.test(low)) {
      return {
        passed: false,
        score: 48,
        praise: "Watch 2-fold vowel harmony!",
        fix: `In "${transcript}", back vowels (a, ı, o, u) take back suffix -da (e.g. kitabda, avtobusda, Bakıda).`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
    if (/^\s*(mən\s+)?istəyirəm\s+(bir\s+)?(çay|su|qəhvə|yemək)\b/.test(low)) {
      return {
        passed: false,
        score: 52,
        praise: "Clear words, check SOV order!",
        fix: `In Azerbaijani, put the verb at the end (SOV): "Bir çay istəyirəm", not "İstəyirəm bir çay".`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
  } else if (langCode === "es") {
    if (/\b(yo\s+gusto|me\s+gusta\s+los\b|me\s+gusta\s+las\b)/.test(low)) {
      return {
        passed: false,
        score: 46,
        praise: "Watch gustar agreement!",
        fix: `In "${transcript}", use "me gusta" + singular/infinitive and "me gustan" + plural nouns (never "yo gusto").`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
    if (/\b(la\s+problema|una\s+libro|un\s+casa|soy\s+cansado|soy\s+\d+\s+años)\b/.test(low)) {
      return {
        passed: false,
        score: 46,
        praise: "Almost there!",
        fix: `Check gender / ser-estar / tener in "${transcript}" (el problema, un libro, estoy cansado, tengo ... años).`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
    if (/\bsi\s+(tendr[ií]a|tendr[aáeé]|habr[ií]a|ser[ií]a|ir[ií]a|har[ií]a|podr[ií]a)\b/.test(low)) {
      return {
        passed: false,
        score: 48,
        praise: "Watch the si-clause tense!",
        fix: `Never put a future or conditional verb directly after "si" - use present or past subjunctive (-ra/-se) right after "si".`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
  } else if (langCode === "de") {
    if (/\b(ich\s+ist|ich\s+bist|du\s+bin|du\s+ist|er\s+bin|sie\s+bin|wir\s+ist)\b/.test(low)) {
      return {
        passed: false,
        score: 42,
        praise: "Check sein conjugation!",
        fix: `In "${transcript}", match sein with the subject (ich bin, du bist, er/sie/es ist, wir sind).`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
    if (/\b(ich\s+bin\s+hunger|ich\s+bin\s+durst|ich\s+habe\s+\d+\s+jahre)\b/.test(low)) {
      return {
        passed: false,
        score: 46,
        praise: "Watch German haben vs. sein!",
        fix: `Use "Ich habe Hunger/Durst" (with haben) and "Ich bin ... Jahre alt" (with sein).`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
    if (/\bweil\s+(ich|du|er|sie|es|wir|ihr)\s+(habe|hast|hat|bin|bist|ist|sind|gehe|gehst|geht|muss|kann|will|mache|komme)\b/.test(low)) {
      return {
        passed: false,
        score: 48,
        praise: "Watch weil verb-final order!",
        fix: `After "weil", kick the conjugated verb to the very end of the clause (e.g. "... weil ich müde bin").`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
    if (/\b(ich\s+helfe\s+dich|ich\s+danke\s+dich|es\s+geht\s+mich\s+gut)\b/.test(low)) {
      return {
        passed: false,
        score: 48,
        praise: "Watch Dative case!",
        fix: `Use Dative pronouns after helfen/danken/gehen: "Ich helfe dir", "Ich danke dir", "Es geht mir gut".`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
  } else if (langCode === "ja") {
    const jaCompact = transcript.replace(/\s+/g, "");
    if (/(ませんです|じゃありませんです|ませんでしたです|ではありませんです)/.test(jaCompact)) {
      return {
        passed: false,
        score: 46,
        praise: "Watch polite negative ending!",
        fix: `In "${transcript}", do not add です after ません or じゃありません (they are already polite).`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
    if (/(きれいくない|しずかくない|げんきくない|ゆうめいくない|ひまくない|すきくない)/.test(jaCompact)) {
      return {
        passed: false,
        score: 46,
        praise: "Watch na-adjective negation!",
        fix: `In "${transcript}", な-adjectives (like きれい/しずか/げんき) negate with じゃありません, not くない.`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
    if (/(だれは|誰は|なにをは|何をは)/.test(jaCompact)) {
      return {
        passed: false,
        score: 48,
        praise: "Watch question-word particle!",
        fix: `After a question word like だれ, use が instead of は (e.g. だれが...ですか).`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
    if (/(あしたに|きのうに|きょうに|まいにちに|らいしゅうに|明日に|昨日に|今日に)/.test(jaCompact)) {
      return {
        passed: false,
        score: 50,
        praise: "Watch time particle に!",
        fix: `Do not attach に to relative time words (きょう, あした, きのう, まいにち). Use に only for specific clock times/days.`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
  } else if (langCode === "ko") {
    const koCompact = transcript.replace(/\s+/g, "");
    if (/(안공부|안운동|안요리|안청소|안쇼핑|안전화)/.test(koCompact)) {
      return {
        passed: false,
        score: 46,
        praise: "Watch Korean 하다 negation!",
        fix: `In "${transcript}", split Noun + 하다 and place 안 right before 해요 (e.g. 공부 안 해요, 운동 안 해요).`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
    if (/(오늘에|내일에|어제에|언제에|지금에|모레에)/.test(koCompact)) {
      return {
        passed: false,
        score: 48,
        praise: "Watch Korean time marker 에!",
        fix: "Do not attach 에 to 오늘, 내일, 어제, 지금, or 언제. Use 에 only with clock times, days of the week, or dates.",
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
    if (/(누구가|누구를|학생예요|선생님예요|책예요|한국사람예요)/.test(koCompact)) {
      return {
        passed: false,
        score: 48,
        praise: "Watch Korean particle/copula form!",
        fix: `Check "${transcript}": 누구 + 가 contracts to 누가, and nouns ending in a consonant batchim take 이에요 (not 예요).`,
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
    if (/(맛있은|재미있은|없은)/.test(koCompact)) {
      return {
        passed: false,
        score: 50,
        praise: "Watch 있다/없다 modifier form!",
        fix: "Adjectives ending in 있다/없다 take -는 before a noun (맛있는, 재미있는), never -(으)ㄴ.",
        corrected_sentence: modelAnswer || "",
        ai_used: false,
      };
    }
  }

  if (langCode === "en") {
    const coach = analyzeEnglishProposedFix(transcript);
    if (coach.has_fixes) {
      const partialScore = Math.max(62, Math.min(80, 88 - coach.penalty_total));
      return {
        passed: true,
        score: partialScore,
        praise: `Good attempt! You got partial credit (${partialScore}%), with one small grammar fix:`,
        fix: coach.proposed_explanation,
        corrected_sentence: coach.proposed_fix,
        proposed_fix: coach.proposed_fix,
        proposed_explanation: coach.proposed_explanation,
        ai_used: false,
      };
    }
  }

  return {
    passed: true,
    score: 88,
    praise: `Well done! "${transcript}" applies the ${langName} rule clearly.`,
    fix: "",
    corrected_sentence: transcript,
    proposed_fix: "",
    proposed_explanation: "",
    ai_used: false,
  };
}

async function callGroqJson(_unusedKey, messages) {
  const { data } = await callTalkVanceAI(messages, { maxTokens: 320, temperature: 0.1 });
  return data;
}

export default async (req) => {
  const blocked = guardRequest(req, { bucket: "grade-grammar", maxPerMin: 45, maxBytes: 128 * 1024 });
  if (blocked) return blocked;
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const body = await req.json();
    const mode = String(body.mode || "check").toLowerCase();
    const langCode = String(body.language || "en").toLowerCase().trim();
    const langMap = {
      fr: "French",
      it: "Italian",
      az: "Azerbaijani",
      es: "Spanish",
      de: "German",
      ja: "Japanese",
      ko: "Korean",
      ru: "Russian",
      pt: "Portuguese",
      tr: "Turkish",
      id: "Indonesian",
      en: "English",
    };
    const langName = String(body.language_name || langMap[langCode] || "English").trim();
    const groqApiKey = getEnvVar("GROQ_API_KEY");
    const geminiApiKey = getEnvVar("GEMINI_API_KEY");
    const hasAiKey = Boolean(groqApiKey || geminiApiKey);

    const cefrLevel = String(body.level || "A1").toUpperCase();
    const instrLang = String(body.instruction_language || "en").toLowerCase().trim();
    const coachLangDesc =
      instrLang === "id"
        ? "natural, friendly Bahasa Indonesia"
        : instrLang === "az"
        ? "natural, clear Azərbaycan dili (Azerbaijani)"
        : "clear plain English";
    if (mode === "summary") {
      const sampleStrength = String(body.sample_strength || `Great work practicing real spoken ${langName} sentences!`);
      const sampleTip = String(body.sample_tip || "Keep practicing the visual formula out loud every day.");
      if (!hasAiKey) {
        return jsonResponse({ strength: sampleStrength, quick_tip: sampleTip, ai_used: false });
      }
      try {
        const parsed = await callGroqJson(groqApiKey, [
          {
            role: "system",
            content:
              `You are an honest, encouraging CEFR ${cefrLevel} ${langName} speaking coach. Write coaching text in ${coachLangDesc} based on the learner's ACTUAL sentences. ` +
              "Return ONLY JSON with keys `strength` and `quick_tip` (1 short actionable sentence each).",
          },
          {
            role: "user",
            content: JSON.stringify({
              language: langName,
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

    if (looksWrongLanguageForGrammar(transcript, langCode, body.detected_language)) {
      return jsonResponse(deterministicFallbackCheck(body));
    }

    if (!hasAiKey) {
      return jsonResponse(deterministicFallbackCheck(body));
    }

    const stepNum = Number(body.step || 4);
    const promptWord = String(body.prompt_word || "").trim();
    const previousSentences = Array.isArray(body.previous_sentences) ? body.previous_sentences : [];

    const systemPrompt =
      `You are a STRICT, HONEST, and CLEAR ${langName} speaking coach grading a spoken CEFR ${cefrLevel} ${langName} response. ` +
      "DO NOT be overly forgiving and DO NOT silently autocorrect broken grammar or off-topic replies into a pass! " +
      `First check: did the learner actually speak in ${langName} AND follow the task cue (prompt_word or free_challenge_instructions) AND apply the must_check rule? ` +
      "- If they spoke the wrong language, gave an unrelated/nonsense answer, missed the prompt cue, or broke the must_check rule, you MUST set passed: false, score between 15 and 55, directly reference what they actually said in `fix` (in " + coachLangDesc + ", max 25 words), write `praise` in " + coachLangDesc + ", and provide a natural `corrected_sentence` in " + langName + ". " +
      "- Only set passed: true (score 82-100) when the spoken sentence genuinely satisfies the task and grammar rule in " + langName + ". " +
      "Ignore missing punctuation/capitalization from speech-to-text, and ignore rules listed in ignore_rules. " +
      "Also include feedback_boxes with exact keys: relevancy (whether it fits the topic/task, and if not what is missing), grammar (specific grammar mistakes and how to fix them), pronunciation (practical pronunciation/fluency tip), and suggestion (polished improved version of THEIR answer, or a natural on-topic sentence if completely off-topic). " +
      "Return ONLY valid JSON: {\"passed\": boolean, \"score\": number, \"praise\": string, \"fix\": string, \"corrected_sentence\": string, \"feedback_boxes\": {\"relevancy\": string, \"grammar\": string, \"pronunciation\": string, \"suggestion\": string}}.";

    const userPayload = {
      language: langName,
      detected_language: body.detected_language || undefined,
      level: cefrLevel,
      step: stepNum,
      module_title: body.module_title || "",
      must_check: body.must_check || "",
      ignore_rules: body.ignore_rules || "",
      prompt_word: promptWord || undefined,
      model_answer_example: body.model_answer || undefined,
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
      let score = Number.isFinite(rawScore) ? Math.max(0, Math.min(100, Math.round(rawScore))) : passed ? 88 : 35;
      if (!passed) score = Math.min(score, 60);
      return jsonResponse({
        passed,
        score,
        praise: String(parsed.praise || (passed ? "Great job!" : "Needs a quick fix!")).trim(),
        fix: passed ? "" : String(parsed.fix || "Check the formula above and try again.").trim(),
        corrected_sentence: String(parsed.corrected_sentence || (passed ? transcript : body.model_answer || "")).trim(),
        feedback_boxes: parsed.feedback_boxes && typeof parsed.feedback_boxes === "object" ? parsed.feedback_boxes : undefined,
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
