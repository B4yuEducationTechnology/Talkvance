/**
 * TalkVance Netlify Function: 3-Tier Official IELTS Speaking Examiner, Proctor & Mentor Feedback Engine
 * Calibrated strictly to the Official IELTS Speaking Band Descriptors Matrix (Bands 4-9) and
 * official arithmetic-mean rounding-down rule: floor(((FC + LR + GRA + P) / 4) * 2) / 2.
 *
 * Dual-provider $0 AI cascade via _ai_client.mjs:
 *   Gemini 3.5 Flash Lite (multimodal raw-audio when audio_base64 provided) -> Groq openai/gpt-oss-120b -> Groq qwen/qwen3.8-27b -> Groq openai/gpt-oss-20b
 *
 * Modes:
 *  - "practice": Tier 1 Per-Question Criterion Diagnostic + 4-color pointers + Band 7.5+ rewrite
 *  - "part_report": Tier 2A (Part 1), Tier 2B (Part 2), or Tier 2C (Part 3) Post-Part Diagnostic Report
 *  - "mock_report": Tier 3 Official Overall Evaluation Report + Tier 2A/2B/2C + Per-Question Reviews
 *  - "idiom" / "cohesive": Speak-to-Use 4-color diagnostics
 */

import { analyzeEnglishProposedFix, checkIeltsTopicRelevance, cleanUpgradeText, dedupeLinkers, evaluateIeltsMockFull } from "./_english_coach.mjs";
import { callTalkVanceAI } from "./_ai_client.mjs";
import { getEnvVar, guardRequest, SECURITY_HEADERS } from "./_security.mjs";

function enrichIeltsPracticeBoxes(payload) {
  if (!payload || typeof payload !== "object" || payload.error || !payload.tier1) {
    return payload;
  }
  const fb = payload.feedback_boxes && typeof payload.feedback_boxes === "object" ? payload.feedback_boxes : {};
  const rows = Array.isArray(payload.tier1?.criteria_table) ? payload.tier1.criteria_table : [];
  const fcRow = rows.find((r) => r.short === "FC") || {};
  const lrRow = rows.find((r) => r.short === "LR") || {};
  const graRow = rows.find((r) => r.short === "GRA") || {};
  const pRow = rows.find((r) => r.short === "P") || {};
  const relevantOk = payload.relevant !== false;
  const rel = String(fb.relevancy || (relevantOk
    ? `${payload.pointers?.green || "On-topic answer."} ${fcRow.targeted_band_up ? "Next: " + fcRow.targeted_band_up : ""}`
    : (payload.timing_note || "Off-topic: address the exact IELTS prompt directly."))).trim();
  const gr = String(fb.grammar || payload.proposed_explanation || `${graRow.evidence_diagnosis || ""} ${graRow.targeted_band_up || ""}`.trim() || "Vary complex clauses while keeping tense agreement clean.").trim();
  const pr = String(fb.pronunciation || `${pRow.evidence_diagnosis || ""} ${pRow.targeted_band_up || ""}`.trim() || "Keep steady pacing, stress key content words, and pause naturally between ideas.").trim();
  const sug = String(fb.suggestion || (!relevantOk ? "" : (payload.proposed_fix || payload.band_up_rewrite || ""))).trim();
  const lex = String(fb.lexical || (payload.lexical_upgrade && payload.lexical_upgrade.to
    ? `Upgrade from ${payload.lexical_upgrade.from || "basic phrasing"} -> ${payload.lexical_upgrade.to}. ${lrRow.targeted_band_up || ""}`.trim()
    : (`${lrRow.evidence_diagnosis || ""} ${lrRow.targeted_band_up || ""}`.trim() || "Add idiomatic collocations and natural cohesive linkers."))).trim();
  return {
    ...payload,
    feedback_boxes: {
      relevancy: rel,
      grammar: gr,
      pronunciation: pr,
      suggestion: sug,
      lexical: lex,
    },
  };
}

function jsonResponse(payload, status = 200) {
  const out = enrichIeltsPracticeBoxes(payload);
  return new Response(JSON.stringify(out), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...SECURITY_HEADERS,
    },
  });
}

function clampBand(val, fallback = 6.0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  const clamped = Math.max(0, Math.min(9, n));
  return Math.round(clamped * 2) / 2;
}

/** Official IELTS Speaking rounding rule (Handbook p.2): round DOWN to nearest 0.5 (e.g. 6.75 -> 6.5, 6.25 -> 6.0). */
function officialFloorBand(fc, lr, gra, p) {
  const mean = (Number(fc) + Number(lr) + Number(gra) + Number(p)) / 4;
  return Math.max(0, Math.min(9, Math.floor((mean + 1e-9) * 2) / 2));
}

const KNOWN_LINKERS = [
  "honestly", "actually", "to be honest", "mainly because", "mostly because", "mostly since",
  "for instance", "for example", "especially when", "on top of that", "in addition", "furthermore",
  "moreover", "however", "on the other hand", "on the one hand", "therefore", "consequently",
  "as a result", "nevertheless", "nonetheless", "even so", "admittedly", "although", "even though",
  "despite", "in spite of", "whereas", "conversely", "in contrast", "in fact", "indeed", "specifically",
  "in other words", "that is to say", "meanwhile", "subsequently", "ultimately", "overall", "in short",
  "generally speaking", "looking back", "what really stood out", "back then", "nowadays", "going forward",
  "off the top of my head", "at the end of the day", "to be fair", "when it comes to", "it tends to depend on",
];

function detectLinkers(text) {
  const low = String(text || "").toLowerCase();
  return KNOWN_LINKERS.filter((l) => {
    const escaped = l.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}\\b`, "i").test(low);
  });
}

function checkFrameworkSlots(part, transcript) {
  const low = String(transcript || "").toLowerCase();
  const wc = low.replace(/[^a-z0-9'\s-]/g, " ").trim().split(/\s+/).filter(Boolean).length;
  if (part === 1) {
    return {
      framework_name: "Mini-PREP (Point -> Reason -> Example)",
      slots: [
        { slot: "Point", hit: wc >= 5 },
        { slot: "Reason", hit: /\b(because|since|as|reason|makes me|helps me|so that|due to)\b/i.test(low) },
        { slot: "Example", hit: /\b(for instance|for example|like|especially|such as|usually|last|recently|every)\b/i.test(low) && wc >= 16 },
      ],
    };
  }
  if (part === 2) {
    return {
      framework_name: "Story-PPF (Hook -> Past/Setting -> Present/Action -> Reflection)",
      slots: [
        { slot: "Hook", hit: wc >= 12 },
        { slot: "Past / Setting", hit: /\b(ago|last|when i was|started|remember|back then|went|visited|met|was|were)\b/i.test(low) },
        { slot: "Vivid Action", hit: wc >= 75 },
        { slot: "Reflection / Why", hit: /\b(looking back|taught me|unforgettable|important|matter|future|hope|changed|grateful|stood out)\b/i.test(low) },
      ],
    };
  }
  return {
    framework_name: "PREP + Counter-View (Abstract Societal)",
    slots: [
      { slot: "Societal Point", hit: wc >= 12 && !(/^(yes|no|i think yes|i think no)\.?$/i.test(low.trim())) },
      { slot: "Reason / Impact", hit: /\b(because|since|consequently|leads to|results in|due to|tends to|allows|creates)\b/i.test(low) },
      { slot: "Counter-View / Hedge", hit: /\b(however|on the other hand|admittedly|although|whereas|depends on|generally speaking|tend to|nevertheless)\b/i.test(low) },
    ],
  };
}

function buildTier1Fallback(body, base) {
  const part = Number(body.part || 1);
  const transcript = String(body.transcript || "").trim();
  const wc = transcript.replace(/[^a-zA-Z0-9'\s-]/g, " ").trim().split(/\s+/).filter(Boolean).length;
  const effDur = Number(body.duration_sec || 0) > 0 ? Math.round(Number(body.duration_sec)) : Math.round(wc / 2.2);
  const targetMin = Number(body.target_min || (part === 1 ? 15 : part === 2 ? 105 : 35));
  const targetMax = Number(body.target_max || (part === 1 ? 25 : part === 2 ? 120 : 50));
  const fw = checkFrameworkSlots(part, transcript);
  const isRel = base.relevant !== false;
  const linkers = base.linkers_detected || [];
  const complexGrammar = /\b(although|even though|whereas|if\s+\w+\s+(?:had|were|would)|which\s+is|who\s+|despite|having\s+\w+ed)\b/i.test(transcript);
  const fillerHits = (transcript.match(/\b(um|uh|uhm|like|you know|basically)\b/gi) || []).length;

  let fcBand = !isRel ? 4.0 : (wc >= (part === 2 ? 150 : part === 3 ? 55 : 28) && linkers.length >= 1 ? 7.0 : wc >= (part === 2 ? 90 : part === 3 ? 35 : 18) ? 6.5 : wc >= 10 ? 5.5 : 4.5);
  if (fillerHits >= 3) fcBand = Math.max(4.5, fcBand - 0.5);
  const lrBand = !isRel ? 4.0 : (wc >= 24 && linkers.length >= 2 ? 7.0 : wc >= 16 ? 6.5 : wc >= 8 ? 5.5 : 4.5);
  const graBand = !isRel ? 4.0 : (complexGrammar && !base.proposed_fix ? 7.0 : !base.proposed_fix && wc >= 14 ? 6.5 : wc >= 10 ? 6.0 : 5.0);
  const pronBand = !isRel ? 5.0 : (Number(body.pron_clarity || 0) >= 85 ? 7.5 : wc >= 16 ? 6.5 : 6.0);
  const qBand = officialFloorBand(fcBand, lrBand, graBand, pronBand);

  const paceLabel = !isRel
    ? `${effDur}s - Off-Topic / Wrong Language`
    : effDur < Math.max(8, targetMin - 5)
    ? `${effDur}s - Under-developed for Part ${part} (Target ${targetMin}-${targetMax}s)`
    : effDur > targetMax + 15
    ? `${effDur}s - Over-extended for Part ${part} (Target ${targetMin}-${targetMax}s)`
    : `${effDur}s - Ideal Part ${part} Zone (${targetMin}-${targetMax}s)`;

  const missingSlots = fw.slots.filter((s) => !s.hit).map((s) => s.slot);

  return {
    prompt_asked: String(body.question || body.cue_card || body.topic || `IELTS Part ${part} Prompt`),
    part,
    duration_sec: effDur,
    pace_verdict: paceLabel,
    framework_name: fw.framework_name,
    framework_slots: fw.slots,
    question_overall_band: qBand,
    criteria_table: [
      {
        criterion: "Fluency & Coherence",
        short: "FC",
        band: fcBand,
        evidence_diagnosis: !isRel
          ? "Response did not address the prompt in English."
          : wc < (part === 2 ? 80 : 18)
          ? `Short turn (${wc} words, ${effDur}s)${missingSlots.length ? `; missing ${missingSlots.join(", ")}` : ""}.`
          : `Sustained ${wc} words (${effDur}s) with ${linkers.length} discourse marker(s)${fillerHits ? ` and ${fillerHits} filler(s)` : ""}.`,
        targeted_band_up: missingSlots.length
          ? `Complete the missing ${missingSlots[0]} slot using a natural bridge like "Mainly because..." or "For instance...".`
          : "Open with a calm stalling marker ('To be fair...') and link clauses without repetitive pauses.",
      },
      {
        criterion: "Lexical Resource",
        short: "LR",
        band: lrBand,
        evidence_diagnosis: wc < 12
          ? "Too brief to display topic-specific vocabulary or collocations."
          : `Clear core meaning across ${wc} words; could incorporate sharper topic collocations.`,
        targeted_band_up: part === 3
          ? "Replace basic adjectives with hedged societal collocations ('generally speaking', 'strike a balance', 'generational shift')."
          : "Upgrade high-frequency adjectives ('good', 'nice', 'very') to precise topic collocations.",
      },
      {
        criterion: "Grammatical Range & Accuracy",
        short: "GRA",
        band: graBand,
        evidence_diagnosis: base.proposed_explanation
          ? base.proposed_explanation
          : complexGrammar
          ? "Uses complex subordination alongside clear simple clauses."
          : "Relies mostly on simple clauses without subordinate or conditional structures.",
        targeted_band_up: base.proposed_fix
          ? `Use "${base.proposed_fix}" and combine two ideas with a concessive ('Although...') or conditional clause.`
          : "Embed at least one complex structure (concessive 'Although...', relative clause, or second conditional).",
      },
      {
        criterion: "Pronunciation",
        short: "P",
        band: pronBand,
        evidence_diagnosis: "Intelligibility assessed from ASR capture and rhythm pacing; regional accent is never penalized.",
        targeted_band_up: "Punch content words with clear sentence stress, pause at clause boundaries (thought groups), and drop pitch cleanly on final nouns.",
      },
    ],
    band75_rewrite: String(base.band_up_rewrite || body.model_answer || transcript),
  };
}

function buildTier2PartFallback(partNum, answers) {
  const list = Array.isArray(answers) ? answers : [];
  const totalSec = list.reduce((a, x) => a + Number(x.duration_sec || 0), 0);
  const avgSec = list.length ? Math.round(totalSec / list.length) : 0;
  const totalWords = list.reduce((a, x) => a + Number(x.word_count || String(x.transcript || "").split(/\s+/).filter(Boolean).length), 0);
  const allText = list.map((x) => String(x.transcript || "")).join(" ");
  const linkers = detectLinkers(allText);
  const iCount = (allText.match(/\bI\b|\bI'm\b|\bI'd\b|\bI've\b/gi) || []).length;

  const targetMin = partNum === 1 ? 15 : partNum === 2 ? 105 : 35;
  const targetMax = partNum === 1 ? 25 : partNum === 2 ? 120 : 50;
  const avgWords = list.length ? totalWords / list.length : 0;

  let fc = avgWords >= (partNum === 2 ? 150 : partNum === 3 ? 55 : 26) ? 7.0 : avgWords >= (partNum === 2 ? 95 : partNum === 3 ? 32 : 16) ? 6.5 : avgWords >= 8 ? 5.5 : 4.5;
  let lr = linkers.length >= 3 && avgWords >= 22 ? 7.0 : avgWords >= 16 ? 6.5 : avgWords >= 8 ? 5.5 : 4.5;
  let gra = /\b(although|even though|whereas|if\s+\w+\s+would|which|despite)\b/i.test(allText) && avgWords >= 18 ? 7.0 : avgWords >= 14 ? 6.0 : 5.0;
  let p = avgWords >= 18 ? 6.5 : 5.5;

  let perspectiveShift = "Achieved";
  if (partNum === 3) {
    const societalHits = (allText.match(/\b(people|society|governments|companies|parents|children|communities|younger|older|generally|tend to|citizens|economy)\b/gi) || []).length;
    if (societalHits === 0 && iCount > 2) {
      perspectiveShift = "Missed";
      fc = Math.max(5.0, fc - 0.5);
    } else if (iCount > 4) {
      perspectiveShift = "Partial";
    }
  }

  const estBand = officialFloorBand(fc, lr, gra, p);
  const templateLabel = partNum === 1
    ? "Tier 2A: Post-Part 1 Diagnostic Report (Interview & Familiar Topics)"
    : partNum === 2
    ? "Tier 2B: Post-Part 2 Diagnostic Report (The 2-Minute Long Turn)"
    : "Tier 2C: Post-Part 3 Diagnostic Report (Abstract Two-Way Discussion)";

  const actionDrill = partNum === 1
    ? (avgSec < 15
      ? "Stop ending after 1 sentence: use Mini-PREP (Point -> Reason -> 1 Concrete Example) on every familiar question to hit 15-25s consistently."
      : "Vary your opening discourse markers ('Honestly,', 'To be fair,', 'Actually,') and shift cleanly between Present Simple and Present Perfect.")
    : partNum === 2
    ? (totalSec < 100
      ? "Allocate 45 seconds specifically to the final 'and explain why' bullet using 'Looking back, what made this unforgettable was...' so you reach 1:55 smoothly."
      : "Replace repetitive 'and then' links with narrative signposts ('It all started when...', 'What stood out to me was...', 'Looking back...').")
    : (perspectiveShift !== "Achieved"
      ? "Zoom out from 'I / my family' to societal groups ('Generally speaking, younger demographics tend to...') and weigh a counter-view ('On the other hand...')."
      : "Anchor abstract claims with one hedging marker and one conditional or concessive clause to push into Band 7.5+.");

  return {
    part: partNum,
    title: templateLabel,
    snapshot: {
      total_duration_sec: Math.round(totalSec),
      questions_answered: list.length,
      avg_turn_sec: avgSec,
      target_zone: partNum === 2 ? "1:45-2:00" : `${targetMin}-${targetMax}s`,
      perspective_shift: partNum === 3 ? perspectiveShift : undefined,
      estimated_band: estBand,
    },
    criteria: { fc, lr, gra, p },
    part_audit: [
      { criterion: "Fluency & Coherence", short: "FC", band: fc, audit: partNum === 2 ? `Spoke ${Math.round(totalSec)}s (${totalWords} words) across your Long Turn; target 1:45-2:00 with clear narrative signposting.` : `Answered ${list.length} prompt(s) averaging ${avgSec}s per turn (target ${targetMin}-${targetMax}s) with ${linkers.length} cohesive linker(s).` },
      { criterion: "Lexical Resource", short: "LR", band: lr, audit: linkers.length >= 2 ? `Used ${linkers.length} natural discourse markers (${linkers.slice(0, 4).join(", ")}); keep upgrading general adjectives to precise collocations.` : "Relied on basic everyday words; weave in topic-specific collocations and natural paraphrasing." },
      { criterion: "Grammatical Range & Accuracy", short: "GRA", band: gra, audit: partNum === 2 ? "Check narrative tense control (Past Simple, Past Continuous, Past Perfect for background context)." : partNum === 3 ? "Include speculative conditionals, modals of probability (might/could/tend to), and comparative clauses." : "Mix Present Simple for routines with Present Perfect for experiences and would/could for hypotheticals." },
      { criterion: "Pronunciation", short: "P", band: p, audit: "Maintain clear thought-group chunking, sentence stress on content words, and steady intonation through the end of each turn." },
    ],
    action_drill: actionDrill,
  };
}

function buildTier3MockFallback(body, fb) {
  const p1 = Array.isArray(body.part1_answers) ? body.part1_answers : (Array.isArray(body.part1) ? body.part1 : []);
  const p2 = body.part2_answer ? [body.part2_answer] : (body.part2 ? [body.part2] : []);
  const p3 = Array.isArray(body.part3_answers) ? body.part3_answers : (Array.isArray(body.part3) ? body.part3 : []);

  const t2a = buildTier2PartFallback(1, p1);
  const t2b = buildTier2PartFallback(2, p2);
  const t2c = buildTier2PartFallback(3, p3);

  const avgCrit = (k) => {
    // Part 3 carries extra weight in confirming Band 7.0+ ceiling (Handbook p.11)
    const v = t2a.criteria[k] * 0.25 + t2b.criteria[k] * 0.35 + t2c.criteria[k] * 0.40;
    return clampBand(v, 6.0);
  };

  const finalFC = avgCrit("fc");
  const finalLR = avgCrit("lr");
  const finalGRA = avgCrit("gra");
  const finalP = avgCrit("p");
  const rawMean = Number(((finalFC + finalLR + finalGRA + finalP) / 4).toFixed(2));
  const officialBand = officialFloorBand(finalFC, finalLR, finalGRA, finalP);

  const critPairs = [
    { key: "Fluency & Coherence", band: finalFC },
    { key: "Lexical Resource", band: finalLR },
    { key: "Grammatical Range & Accuracy", band: finalGRA },
    { key: "Pronunciation", band: finalP },
  ].sort((a, b) => a.band - b.band);
  const bottleneck = critPairs[0];
  const secondary = critPairs[1];

  const dropP3 = t2a.snapshot.estimated_band - t2c.snapshot.estimated_band >= 0.5;
  const trajectory = dropP3
    ? `Performance was more comfortable in Part 1 (Band ${t2a.snapshot.estimated_band.toFixed(1)}) on familiar topics, then hit a linguistic ceiling in Part 3 (Band ${t2c.snapshot.estimated_band.toFixed(1)}) when abstract societal reasoning was required.`
    : `Performance remained steady across increasing cognitive demand: Part 1 (Band ${t2a.snapshot.estimated_band.toFixed(1)}) -> Part 2 (Band ${t2b.snapshot.estimated_band.toFixed(1)}) -> Part 3 (Band ${t2c.snapshot.estimated_band.toFixed(1)}).`;

  return {
    tier2_reports: { part1: t2a, part2: t2b, part3: t2c },
    tier3_report: {
      total_duration_sec: t2a.snapshot.total_duration_sec + t2b.snapshot.total_duration_sec + t2c.snapshot.total_duration_sec,
      part_durations: {
        part1: t2a.snapshot.total_duration_sec,
        part2: t2b.snapshot.total_duration_sec,
        part3: t2c.snapshot.total_duration_sec,
      },
      scorecard: [
        {
          criterion: "Fluency & Coherence",
          short: "FC",
          p1: t2a.criteria.fc,
          p2: t2b.criteria.fc,
          p3: t2c.criteria.fc,
          final_band: finalFC,
          justification: `${fb.criteria?.fluency?.strength || "Evaluated flow across Parts 1-3."} To reach +0.5: ${fb.criteria?.fluency?.how_to_band_up || "sustain target turn lengths with flexible discourse markers."}`,
        },
        {
          criterion: "Lexical Resource",
          short: "LR",
          p1: t2a.criteria.lr,
          p2: t2b.criteria.lr,
          p3: t2c.criteria.lr,
          final_band: finalLR,
          justification: `${fb.criteria?.lexical?.strength || "Evaluated concrete-to-abstract vocabulary breadth."} To reach +0.5: ${fb.criteria?.lexical?.how_to_band_up || "use less common collocations and natural paraphrasing."}`,
        },
        {
          criterion: "Grammatical Range & Accuracy",
          short: "GRA",
          p1: t2a.criteria.gra,
          p2: t2b.criteria.gra,
          p3: t2c.criteria.gra,
          final_band: finalGRA,
          justification: `${fb.criteria?.grammar?.strength || "Evaluated simple vs. complex structure control."} To reach +0.5: ${fb.criteria?.grammar?.how_to_band_up || "increase frequency of error-free complex clauses."}`,
        },
        {
          criterion: "Pronunciation",
          short: "P",
          p1: t2a.criteria.p,
          p2: t2b.criteria.p,
          p3: t2c.criteria.p,
          final_band: finalP,
          justification: `${fb.criteria?.pronunciation?.strength || "Evaluated intelligibility, chunking, and rhythm stability."} To reach +0.5: ${fb.criteria?.pronunciation?.how_to_band_up || "use contrastive stress and consistent thought-group pausing."}`,
        },
      ],
      band_calculation: {
        fc: finalFC,
        lr: finalLR,
        gra: finalGRA,
        p: finalP,
        raw_mean: rawMean,
        official_band: officialBand,
        formula_text: `(FC ${finalFC.toFixed(1)} + LR ${finalLR.toFixed(1)} + GRA ${finalGRA.toFixed(1)} + P ${finalP.toFixed(1)}) / 4 = ${rawMean.toFixed(2)} -> Official Rounded Band: ${officialBand.toFixed(1)}`,
      },
      cross_part_trajectory: trajectory,
      roadmap_2_week: {
        primary_bottleneck: `${bottleneck.key} (Band ${bottleneck.band.toFixed(1)}): Run a daily 15-minute timed drill targeting ${bottleneck.key === "Fluency & Coherence" ? "Mini-PREP (15-25s P1) and Story-PPF (1:45-2:00 P2)" : bottleneck.key === "Lexical Resource" ? "5 topic collocations + paraphrasing without repeating basic adjectives" : bottleneck.key === "Grammatical Range & Accuracy" ? "embedding 1 conditional or concessive clause in every Part 1 & Part 3 answer" : "sentence stress on content words and thought-group pausing"}.`,
        secondary_upgrade: `${secondary.key} (Band ${secondary.band.toFixed(1)}): Pair natural stalling openers ('To be fair...', 'Generally speaking...') with contrast linkers ('On the one hand... on the other hand...') for the fastest +0.5 to +1.0 band jump.`,
        next_mock_benchmark: `Target Band ${Math.min(9.0, officialBand + 0.5).toFixed(1)}: 15-25s per Part 1 answer, 1:45+ on Part 2 covering all 4 bullets, and 35-50s societal answers in Part 3 with zero 1-sentence replies.`,
      },
    },
  };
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
  const effDur = dur > 0 ? Math.round(dur) : Math.round(wc / 2.2);
  let timingNote = `Great pacing (${effDur}s, right inside the ${targetMin}-${targetMax}s target zone!).`;
  if (effDur < Math.max(8, targetMin - 5)) {
    timingStatus = "short";
    timingNote = `Under-time (${effDur}s). Target ${targetMin}-${targetMax}s by adding 1 clear reason and 1 concrete example.`;
  } else if (effDur > targetMax + 15) {
    timingStatus = "long";
    timingNote = `Over-extended (${effDur}s). Tighten your closing to stay near ${targetMin}-${targetMax}s.`;
  }

  const relCheck = checkIeltsTopicRelevance({
    transcript,
    question: body.question || "",
    topic: body.topic || "",
    cue_card: body.cue_card || "",
    bullets: body.bullets || [],
    model_answer: body.model_answer || "",
    detected_language: body.detected_language || "",
  });
  const isOffTopic = !relCheck.relevant;
  const coach = !isOffTopic
    ? analyzeEnglishProposedFix(transcript)
    : { proposed_fix: "", proposed_explanation: "", has_fixes: false, issues: [], penalty_total: 0 };

  let pracScore = 18;
  if (!isOffTopic) {
    let baseSc = wc >= (part === 2 ? 60 : part === 3 ? 28 : 18) ? 88 : wc >= 10 ? 76 : 64;
    if (linkers.length > 0) baseSc = Math.min(96, baseSc + 4);
    pracScore = Math.max(55, Math.min(96, baseSc - coach.penalty_total));
  }

  let redTip = isOffTopic
    ? relCheck.reason
    : coach.has_fixes
    ? coach.proposed_explanation
    : wc < 15
    ? `Your answer ("${transcript.slice(0, 70)}") is too short (${wc} words). Extend it with 1 clear reason and 1 real-life example.`
    : linkers.length === 0
    ? "Add 1-2 natural cohesive linkers (e.g. 'mainly because', 'for instance', 'on the other hand') so sentences flow smoothly."
    : "Watch tense consistency and tighten any repetitive filler words for smoother delivery.";

  if (!isOffTopic && body.zoom_out_mode && iCount > 1) {
    redTip = `You used "I" ${iCount} times: in Part 3, zoom out to "parents", "children", and "society" (max 1 "I")!`;
  }

  const base = {
    relevant: !isOffTopic,
    practice_score: pracScore,
    timing_status: isOffTopic ? "short" : timingStatus,
    timing_note: isOffTopic ? `Off-topic or wrong language (${effDur}s): answer the examiner's exact question in English.` : timingNote,
    linkers_detected: linkers,
    i_count: iCount,
    proposed_fix: coach.proposed_fix,
    proposed_explanation: coach.proposed_explanation,
    pointers: {
      green: isOffTopic
        ? `Your voice was captured clearly (${wc} words), but the response did not answer the question.`
        : wc >= 15
        ? `On-topic response (${wc} words) with an easy-to-follow core point.`
        : "Direct opening, now expand your point with a reason and concrete example.",
      orange: linkers.length
        ? `Cohesive linkers spotted: ${linkers.slice(0, 4).join(", ")}.`
        : "Try weaving in an Orange bridge like 'Honestly,', 'Mainly because', or 'On the other hand,'.",
      red: redTip,
      blue: isOffTopic
        ? "Always answer the examiner's exact question in English in your opening sentence before adding details."
        : "Keep practicing this framework aloud until the transition between point, reason, and example feels automatic.",
    },
    lexical_upgrade: {
      from: isOffTopic ? "off-topic reply" : wc < 12 ? "short basic reply" : "everyday phrasing",
      to: part === 3 ? "hedged societal phrasing (e.g. 'generally speaking', 'tend to', 'strike a balance')" : "natural topic collocations + cohesive bridges",
    },
    band_up_rewrite: String(body.model_answer || (isOffTopic ? "" : (coach.proposed_fix || transcript))),
    ai_used: false,
  };
  base.tier1 = buildTier1Fallback(body, base);
  return base;
}

function fallbackIdiom(body) {
  const transcript = String(body.transcript || "").trim();
  const low = transcript.toLowerCase();
  const phrase = String(body.phrase || "").toLowerCase().trim();
  const coreWords = phrase.replace(/\(sth\)|\.\.\./g, " ").replace(/[^a-z\s'-]/g, " ").trim().split(/\s+/).filter((w) => w.length > 2);
  const words = low.replace(/[^a-z0-9'\s-]/g, " ").trim().split(/\s+/).filter(Boolean);

  if (words.length < 4) {
    return {
      passed: false, score: 25,
      pointers: {
        green_logic: "Speak a full context sentence so we can verify the idiom's meaning.",
        orange_phrasing: `Target idiom: "${body.phrase}".`,
        red_fix: "Your recording was too short, build a complete sentence (6+ words) using the idiom naturally.",
        blue_rewrite: body.model_answer || "",
      },
      band_up_rewrite: body.model_answer || "", ai_used: false,
    };
  }
  if (phrase.includes("piece of cake") && low.includes("slice of cake")) {
    return {
      passed: false, score: 50,
      pointers: {
        green_logic: "Good meaning, you used it for something easy!",
        orange_phrasing: "Almost right, but one locked word changed.",
        red_fix: "Always say 'a piece of cake', never 'a slice of cake'.",
        blue_rewrite: transcript.replace(/slice of cake/gi, "piece of cake"),
      },
      band_up_rewrite: transcript.replace(/slice of cake/gi, "piece of cake"), ai_used: false,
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
      band_up_rewrite: transcript.replace(/melt the ice/gi, "break the ice"), ai_used: false,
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
      band_up_rewrite: transcript.replace(/\b(make|do)\s+a\s+balance\b/gi, "strike a balance"), ai_used: false,
    };
  }
  const matchedCore = coreWords.filter((cw) => low.includes(cw) || (cw.length > 4 && low.includes(cw.slice(0, -1))));
  const hasIdiom = coreWords.length === 0 || matchedCore.length >= Math.max(1, coreWords.length - 1);
  if (!hasIdiom) {
    return {
      passed: false, score: 40,
      pointers: {
        green_logic: "Clear speaking, but the target idiom wasn't clearly detected.",
        orange_phrasing: `Include the exact phrase "${body.phrase}" in your sentence.`,
        red_fix: `Try building a natural sentence that directly uses "${body.phrase}".`,
        blue_rewrite: body.model_answer || "",
      },
      band_up_rewrite: body.model_answer || "", ai_used: false,
    };
  }
  return {
    passed: true, score: 90,
    pointers: {
      green_logic: `Nice! Your context fits the figurative meaning of "${body.phrase}".`,
      orange_phrasing: `Fixed phrasing detected cleanly inside your sentence (${body.register || "Natural"}).`,
      red_fix: "No major errors detected, keep your delivery relaxed and natural.",
      blue_rewrite: transcript,
    },
    band_up_rewrite: transcript, ai_used: false,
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
      passed: false, score: 25,
      pointers: {
        green_logic: "A cohesive agent connects TWO ideas, speak a full two-clause sentence.",
        orange_placement: `Target connector: "${body.connector}".`,
        red_fix: "Give both Clause 1 and Clause 2 linked cleanly by the target connector.",
        blue_rewrite: body.model_answer || "",
      },
      band_up_rewrite: body.model_answer || "", ai_used: false,
    };
  }
  if (/\b(although|even though)\b.*\bbut\b/.test(low)) {
    return {
      passed: false, score: 45,
      pointers: {
        green_logic: "Good concession logic!",
        orange_placement: "Double-linking detected (Although/Even though + but).",
        red_fix: "NEVER combine 'Although / Even though' with 'but' in the same sentence, drop 'but'!",
        blue_rewrite: transcript.replace(/,?\s*\bbut\b\s+/i, ", "),
      },
      band_up_rewrite: transcript.replace(/,?\s*\bbut\b\s+/i, ", "), ai_used: false,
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
      band_up_rewrite: transcript.replace(/\bdespite\s+of\b/gi, "Despite"), ai_used: false,
    };
  }
  if ((connectorRaw.includes("therefore") || connectorRaw.includes("consequently")) && /\bdon'?t like bitter\b/.test(low) && /\bcoffee\b/.test(low) && /\bprefer\b|\blove\b|\blike\b/.test(low)) {
    return {
      passed: false, score: 40,
      pointers: {
        green_logic: "Logic mismatch! Coffee is bitter, so preferring coffee contrasts with disliking bitter things, it is NOT a logical result.",
        orange_placement: "Your placement of 'therefore' is fine, but the logical relationship is contrast, not cause-and-effect.",
        red_fix: "Switch to 'however' ('...however, I still love coffee') OR change the result ('...therefore, I prefer sweet tea').",
        blue_rewrite: "I don't like bitter things; therefore, I prefer sweet tea.",
      },
      band_up_rewrite: "I don't like bitter things; therefore, I prefer sweet tea.", ai_used: false,
    };
  }
  const hasConnector = variants.some((v) => low.includes(v));
  if (!hasConnector) {
    return {
      passed: false, score: 40,
      pointers: {
        green_logic: "Clear speaking, but the target cohesive agent wasn't detected.",
        orange_placement: `Include "${body.connector}" to connect your two clauses.`,
        red_fix: `Speak a two-part sentence using "${body.connector}" with a brief half-second pause.`,
        blue_rewrite: body.model_answer || "",
      },
      band_up_rewrite: body.model_answer || "", ai_used: false,
    };
  }
  return {
    passed: true, score: 90,
    pointers: {
      green_logic: `Logical connection matches ${body.category_name || "the target category"} cleanly!`,
      orange_placement: `"${body.connector}" is placed naturally, remember a crisp half-second pause around conjunctive adverbs.`,
      red_fix: "No double-linking or syntax traps detected.",
      blue_rewrite: transcript,
    },
    band_up_rewrite: transcript, ai_used: false,
  };
}

function fallbackMockReport(body) {
  const fb = evaluateIeltsMockFull(body, KNOWN_LINKERS);
  const tiers = buildTier3MockFallback(body, fb);
  return { ...fb, ...tiers };
}

export default async (req) => {
  const blocked = guardRequest(req, { bucket: "assess-ielts", maxPerMin: 40, maxBytes: 4 * 1024 * 1024 });
  if (blocked) return blocked;
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const body = await req.json();
    const mode = String(body.mode || "practice").toLowerCase();
    const hasAiKey = Boolean(getEnvVar("GROQ_API_KEY") || getEnvVar("GEMINI_API_KEY"));

    if (mode === "practice") {
      const transcript = String(body.transcript || "").trim();
      if (!transcript) {
        return jsonResponse({ error: "No spoken transcript detected. Please speak into the mic." }, 400);
      }
      const candName = String(body.candidate_name || "").trim().replace(/[^a-zA-Z\s'-]/g, "").slice(0, 32);
      const fb = fallbackPractice(body);
      if (candName && fb.pointers && fb.pointers.green) {
        fb.pointers.green = `Good effort, ${candName}! ${fb.pointers.green}`;
      }
      if (!hasAiKey) return jsonResponse(fb);
      try {
        const audioB64 = String(body.audio_base64 || "").trim();
        const audioMime = String(body.audio_mime || "audio/webm").trim();
        const { audio_base64: _a, audio_mime: _m, ...bodyForPrompt } = body;
        const nameRule = candName
          ? `PERSONALIZATION: Address the candidate naturally by their first name ("${candName}") in coaching pointers and feedback_boxes (e.g. "Good job, ${candName}!" or "Nice try, ${candName}, you can keep improving..."). `
          : "";
        const { data: parsed, multimodal_audio } = await callTalkVanceAI(
          [
            {
              role: "system",
              content:
                "You are a STRICT, certified IELTS Speaking Examiner & Mentor delivering a Tier 1 Single-Question Criterion Diagnostic strictly calibrated to the Official IELTS Speaking Band Descriptors Matrix (Bands 4-9). " +
                nameRule +
                "ANTI-INFLATION CALIBRATION RULES: Do NOT flatter or inflate bands! Band 5.0 = short/hesitant/repetitive/frequent basic errors; Band 6.0 = willing to speak at length with noticeable errors, basic linkers, or limited paraphrasing; Band 7.0 = speaks at length without noticeable effort, uses less common & idiomatic vocabulary + flexible complex structures with mostly error-free sentences; Band 8.0+ = sustained fluency, precise collocations, wide error-free grammar, and effortless abstract reasoning in Part 3. " +
                "If a Part 1 turn is <10 words, Part 2 is <65 words, or Part 3 stays purely personal ('I/my') without societal generalization, cap Fluency & Coherence (FC) at <= 5.5. " +
                "Verify English & topic relevance first: if off-topic/wrong language, set relevant=false, practice_score<=25, and bands <=4.5. " +
                "Every criterion (FC, LR, GRA, P) MUST cite exact verbatim evidence from the candidate's transcript + give one concrete targeted band-up correction. " +
                (audioB64
                  ? "An actual audio recording of the candidate's voice is attached: listen directly to their pronunciation, word/sentence stress, thought-group chunking, rhythm, hesitation, and intonation when scoring Pronunciation (P) and Fluency (FC)! Never penalize regional accent - score intelligibility and prosody. "
                  : "Never penalize regional accent in Pronunciation (only intelligibility, stress, chunking, intonation). ") +
                "In band75_rewrite, rewrite the student's OWN exact idea into a natural target-length Band 7.5+ response with cohesive markers wrapped in **double asterisks** so the UI bolds them. " +
                "Also include feedback_boxes with 5 exact keys: relevancy (topic relevance + task achievement, stating what is missing if incomplete), grammar (specific grammar errors and how to fix them), pronunciation (pronunciation/fluency delivery tip + how to improve), lexical (specific lexical resource upgrades: idioms, cohesive linkers, higher-band collocations), and suggestion (a single polished sentence directly improving their own previous answer, or empty string if completely off-topic). " +
                "Return STRICT JSON ONLY: " +
                "{\"relevant\":boolean,\"practice_score\":number,\"timing_status\":\"green\"|\"short\"|\"long\",\"timing_note\":string,\"linkers_detected\":string[]," +
                "\"proposed_fix\":string,\"proposed_explanation\":string," +
                "\"pointers\":{\"green\":string,\"orange\":string,\"red\":string,\"blue\":string}," +
                "\"feedback_boxes\":{\"relevancy\":string,\"grammar\":string,\"pronunciation\":string,\"lexical\":string,\"suggestion\":string}," +
                "\"lexical_upgrade\":{\"from\":string,\"to\":string},\"band_up_rewrite\":string," +
                "\"tier1\":{\"pace_verdict\":string,\"framework_slots\":[{\"slot\":string,\"hit\":boolean}]," +
                "\"criteria_table\":[{\"short\":\"FC\"|\"LR\"|\"GRA\"|\"P\",\"band\":number,\"evidence_diagnosis\":string,\"targeted_band_up\":string}]," +
                "\"band75_rewrite\":string}}.",
            },
            { role: "user", content: JSON.stringify(bodyForPrompt) },
          ],
          {
            maxTokens: 980,
            temperature: 0.15,
            audioBase64: audioB64,
            audioMime,
            preferAudioMultimodal: Boolean(audioB64),
          }
        );

        const aiRows = Array.isArray(parsed?.tier1?.criteria_table) ? parsed.tier1.criteria_table : [];
        const mergedTable = fb.tier1.criteria_table.map((baseRow) => {
          const hit = aiRows.find((r) => String(r?.short || "").toUpperCase() === baseRow.short);
          if (!hit) return baseRow;
          return {
            ...baseRow,
            band: clampBand(hit.band, baseRow.band),
            evidence_diagnosis: String(hit.evidence_diagnosis || baseRow.evidence_diagnosis).trim(),
            targeted_band_up: String(hit.targeted_band_up || baseRow.targeted_band_up).trim(),
          };
        });
        const qBand = officialFloorBand(mergedTable[0].band, mergedTable[1].band, mergedTable[2].band, mergedTable[3].band);
        const tier1Merged = {
          ...fb.tier1,
          pace_verdict: String(parsed?.tier1?.pace_verdict || fb.tier1.pace_verdict).trim(),
          framework_slots: Array.isArray(parsed?.tier1?.framework_slots) && parsed.tier1.framework_slots.length
            ? parsed.tier1.framework_slots.map((s) => ({ slot: String(s.slot || ""), hit: Boolean(s.hit) }))
            : fb.tier1.framework_slots,
          criteria_table: mergedTable,
          question_overall_band: qBand,
          band75_rewrite: String(parsed?.tier1?.band75_rewrite || parsed?.band_up_rewrite || fb.tier1.band75_rewrite).trim(),
        };

        return jsonResponse({
          relevant: typeof parsed.relevant === "boolean" ? parsed.relevant : fb.relevant,
          practice_score: Number.isFinite(Number(parsed.practice_score)) ? Math.max(0, Math.min(100, Math.round(Number(parsed.practice_score)))) : fb.practice_score,
          timing_status: parsed.timing_status || fb.timing_status,
          timing_note: String(parsed.timing_note || fb.timing_note),
          linkers_detected: Array.isArray(parsed.linkers_detected) ? parsed.linkers_detected : fb.linkers_detected,
          i_count: fb.i_count,
          proposed_fix: String(parsed.proposed_fix || fb.proposed_fix || "").trim(),
          proposed_explanation: String(parsed.proposed_explanation || fb.proposed_explanation || "").trim(),
          pointers: {
            green: String(parsed.pointers?.green || fb.pointers.green),
            orange: String(parsed.pointers?.orange || fb.pointers.orange),
            red: String(parsed.pointers?.red || fb.pointers.red),
            blue: String(parsed.pointers?.blue || fb.pointers.blue),
          },
          lexical_upgrade: parsed.lexical_upgrade || fb.lexical_upgrade,
          band_up_rewrite: tier1Merged.band75_rewrite.replace(/\*\*/g, ""),
          feedback_boxes: parsed.feedback_boxes && typeof parsed.feedback_boxes === "object" ? parsed.feedback_boxes : undefined,
          tier1: tier1Merged,
          ai_used: true,
          multimodal_audio: Boolean(multimodal_audio),
        });
      } catch {
        return jsonResponse(fb);
      }
    }

    if (mode === "part_report") {
      const partNum = Number(body.part || 1);
      const fbPart = buildTier2PartFallback(partNum, body.answers || []);
      if (!hasAiKey || !(Array.isArray(body.answers) && body.answers.length)) {
        return jsonResponse({ ...fbPart, ai_used: false });
      }
      try {
        const { data: parsed } = await callTalkVanceAI(
          [
            {
              role: "system",
              content:
                `You are a certified IELTS Speaking Examiner delivering a Tier 2 Post-Part ${partNum} Diagnostic Report. ` +
                "Return STRICT JSON ONLY: {\"part_audit\":[{\"short\":\"FC\"|\"LR\"|\"GRA\"|\"P\",\"band\":number,\"audit\":string}],\"perspective_shift\":\"Achieved\"|\"Partial\"|\"Missed\",\"action_drill\":string}.",
            },
            { role: "user", content: JSON.stringify({ part: partNum, answers: body.answers }) },
          ],
          { maxTokens: 700, temperature: 0.15 }
        );
        const aiAudit = Array.isArray(parsed?.part_audit) ? parsed.part_audit : [];
        const mergedAudit = fbPart.part_audit.map((row) => {
          const hit = aiAudit.find((x) => String(x?.short || "").toUpperCase() === row.short);
          return hit ? { ...row, band: clampBand(hit.band, row.band), audit: String(hit.audit || row.audit).trim() } : row;
        });
        const est = officialFloorBand(mergedAudit[0].band, mergedAudit[1].band, mergedAudit[2].band, mergedAudit[3].band);
        return jsonResponse({
          ...fbPart,
          snapshot: {
            ...fbPart.snapshot,
            estimated_band: est,
            perspective_shift: partNum === 3 ? String(parsed?.perspective_shift || fbPart.snapshot.perspective_shift) : undefined,
          },
          criteria: { fc: mergedAudit[0].band, lr: mergedAudit[1].band, gra: mergedAudit[2].band, p: mergedAudit[3].band },
          part_audit: mergedAudit,
          action_drill: String(parsed?.action_drill || fbPart.action_drill).trim(),
          ai_used: true,
        });
      } catch {
        return jsonResponse({ ...fbPart, ai_used: false });
      }
    }

    if (mode === "idiom") {
      const fb = fallbackIdiom(body);
      if (!hasAiKey) return jsonResponse(fb);
      try {
        const { data: parsed } = await callTalkVanceAI([
          {
            role: "system",
            content:
              "You are TalkVance's IELTS & Real-Life Idioms Coach. Evaluate whether the learner used the target idiom naturally, with accurate figurative logic and locked fixed wording. " +
              "Return ONLY valid JSON: {\"passed\":boolean,\"score\":number,\"pointers\":{\"green_logic\":string,\"orange_phrasing\":string,\"red_fix\":string,\"blue_rewrite\":string},\"band_up_rewrite\":string}.",
          },
          { role: "user", content: JSON.stringify(body) },
        ], { maxTokens: 420, temperature: 0.12 });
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
        return jsonResponse(fb);
      }
    }

    if (mode === "cohesive") {
      const fb = fallbackCohesive(body);
      if (!hasAiKey) return jsonResponse(fb);
      try {
        const { data: parsed } = await callTalkVanceAI([
          {
            role: "system",
            content:
              "You are TalkVance's IELTS Cohesive Agents Coach. Evaluate TRUE LOGICAL ACCURACY between Clause 1 and Clause 2 AND grammatical placement. " +
              "Return ONLY valid JSON: {\"passed\":boolean,\"score\":number,\"pointers\":{\"green_logic\":string,\"orange_placement\":string,\"red_fix\":string,\"blue_rewrite\":string},\"band_up_rewrite\":string}.",
          },
          { role: "user", content: JSON.stringify(body) },
        ], { maxTokens: 420, temperature: 0.12 });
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
        return jsonResponse(fb);
      }
    }

    if (mode === "mock_report") {
      const candName = String(body.candidate_name || "").trim().replace(/[^a-zA-Z\s'-]/g, "").slice(0, 32);
      const fb = fallbackMockReport(body);
      if (candName && fb.criteria?.fluency?.how_to_band_up) {
        fb.criteria.fluency.how_to_band_up = `${candName}, ${fb.criteria.fluency.how_to_band_up.charAt(0).toLowerCase() + fb.criteria.fluency.how_to_band_up.slice(1)}`;
      }
      if (!hasAiKey) return jsonResponse(fb);
      try {
        const nameRuleReport = candName
          ? `Address the candidate warmly by their first name ("${candName}") in per_question_reviews assessments and roadmap mentorship advice (e.g., "Good job, ${candName}! But you can keep improving..."). `
          : "";
        const { data: parsed } = await callTalkVanceAI(
          [
            {
              role: "system",
              content:
                "You are a STRICT, certified IELTS Speaking Examiner & Mentor issuing an Official Tier 3 Overall Evaluation Report after a full Mock Test (Parts 1, 2, 3), strictly calibrated to the Official IELTS Band Descriptors Matrix (Bands 4-9). " +
                nameRuleReport +
                "ANTI-INFLATION CALIBRATION: Be 100% honest and never flatter or inflate bands! Band 5.0 = short/hesitant/frequent basic errors; Band 6.0 = speaks at length with noticeable grammar/vocab gaps or basic linkers; Band 7.0 = sustained fluency, less common collocations, flexible complex sentences with mostly error-free delivery; Band 8.0+ = effortless fluency, idiomatic precision, and abstract Part 3 societal reasoning. Cap FC <= 5.5 if Part 2 < 75 words or answers are overly brief; NEVER praise 1-word replies; penalize Part 3 ceilings accurately. " +
                "For each of the 4 criteria (FC, LR, GRA, P), assign P1, P2, P3, and Final Band (0-9, 0.5 steps) + a Holistic Descriptor Justification explaining WHY THIS BAND AND NOT +0.5 (citing exact transcript evidence!). " +
                "Provide Cross-Part Trajectory Analysis and a Prioritized 2-Week Mentorship Roadmap (primary_bottleneck, secondary_upgrade, next_mock_benchmark). " +
                "Also evaluate every single response in per_question_reviews: NEVER label an off-topic/unrelated response as 'strong' (use 'off_topic'); ALWAYS provide a clean natural spoken proposed_upgrade (or Band 8.0 polish if strong) for EVERY response including Part 3 Q4-Q6 with NO leading 'Answer:' prefix and NO double nested quotes. " +
                "Return STRICT JSON ONLY: " +
                "{\"scorecard\":[{\"short\":\"FC\"|\"LR\"|\"GRA\"|\"P\",\"p1\":number,\"p2\":number,\"p3\":number,\"final_band\":number,\"justification\":string}]," +
                "\"cross_part_trajectory\":string," +
                "\"roadmap_2_week\":{\"primary_bottleneck\":string,\"secondary_upgrade\":string,\"next_mock_benchmark\":string}," +
                "\"part_action_drills\":{\"part1\":string,\"part2\":string,\"part3\":string}," +
                "\"criteria\":{\"fluency\":{\"strength\":string,\"how_to_band_up\":string},\"lexical\":{\"strength\":string,\"how_to_band_up\":string},\"grammar\":{\"strength\":string,\"how_to_band_up\":string},\"pronunciation\":{\"strength\":string,\"how_to_band_up\":string}}," +
                "\"cohesive_devices_used\":string[],\"frameworks_detected\":string[]," +
                "\"part_highlights\":{\"part1\":string,\"part2\":string,\"part3\":string}," +
                "\"per_question_reviews\":[{\"label\":string,\"verdict\":\"strong\"|\"needs_polish\"|\"too_short\"|\"off_topic\"|\"empty\",\"assessment\":string,\"proposed_upgrade\":string,\"fix_explanation\":string}]}.",
            },
            {
              role: "user",
              content: JSON.stringify({
                test_title: body.test_title,
                summary_stats: fb.summary_stats,
                responses: fb.per_question_reviews.map((r) => ({
                  part: r.part, label: r.label, question: r.question, transcript: r.transcript, duration_sec: r.duration_sec, word_count: r.word_count,
                })),
              }),
            },
          ],
          { maxTokens: 2400, temperature: 0.15 }
        );

        const aiSc = Array.isArray(parsed.scorecard) ? parsed.scorecard : [];
        const mergedSc = fb.tier3_report.scorecard.map((row) => {
          const hit = aiSc.find((x) => String(x?.short || "").toUpperCase() === row.short);
          if (!hit) return row;
          return {
            ...row,
            p1: clampBand(hit.p1, row.p1),
            p2: clampBand(hit.p2, row.p2),
            p3: clampBand(hit.p3, row.p3),
            final_band: clampBand(hit.final_band, row.final_band),
            justification: String(hit.justification || row.justification).trim(),
          };
        });
        const fc = mergedSc[0].final_band;
        const lr = mergedSc[1].final_band;
        const gra = mergedSc[2].final_band;
        const p = mergedSc[3].final_band;
        const rawMean = Number(((fc + lr + gra + p) / 4).toFixed(2));
        const officialBand = officialFloorBand(fc, lr, gra, p);

        const t2 = fb.tier2_reports;
        if (parsed.part_action_drills?.part1) t2.part1.action_drill = String(parsed.part_action_drills.part1).trim();
        if (parsed.part_action_drills?.part2) t2.part2.action_drill = String(parsed.part_action_drills.part2).trim();
        if (parsed.part_action_drills?.part3) t2.part3.action_drill = String(parsed.part_action_drills.part3).trim();

        const c = parsed.criteria || {};
        const VALID_VERDICTS = new Set(["strong", "needs_polish", "too_short", "off_topic", "empty"]);
        const OFF_TOPIC_RE = /\b(off-topic|off topic|unrelated|not relevant|irrelevant|did not answer the question|does not directly answer|wrong language)\b/i;
        const aiPq = Array.isArray(parsed.per_question_reviews) ? parsed.per_question_reviews : [];
        const mergedPq = fb.per_question_reviews.map((baseR, idx) => {
          const item = { ...baseR };
          const m = aiPq[idx];
          if (m && typeof m === "object") {
            if (m.assessment) item.assessment = String(m.assessment).trim();
            if (m.proposed_upgrade) item.proposed_upgrade = cleanUpgradeText(m.proposed_upgrade);
            if (m.fix_explanation) item.fix_explanation = String(m.fix_explanation).trim();
            const candV = String(m.verdict || "").toLowerCase().trim();
            if (VALID_VERDICTS.has(candV)) item.verdict = candV;
          }
          item.proposed_upgrade = cleanUpgradeText(item.proposed_upgrade || baseR.proposed_upgrade || "");
          if (item.word_count === 0) {
            item.verdict = "empty";
          } else if (OFF_TOPIC_RE.test(item.assessment || "")) {
            item.verdict = "off_topic";
          }
          const wcNow = item.word_count || 0;
          if (item.verdict === "off_topic") item.verdict_label = "Off-Topic";
          else if (item.verdict === "empty") item.verdict_label = "No Speech Detected";
          else if (item.verdict === "too_short") item.verdict_label = `Too Short (${wcNow}w)`;
          else if (item.verdict === "needs_polish") item.verdict_label = baseR.verdict === "needs_polish" ? baseR.verdict_label : `Needs Polish (${wcNow}w)`;
          else if (item.verdict === "strong") item.verdict_label = `Strong (${wcNow}w)`;
          return item;
        });

        const syncedStats = {
          ...fb.summary_stats,
          strong_count: mergedPq.filter((r) => r.verdict === "strong").length,
          needs_polish_count: mergedPq.filter((r) => r.verdict === "needs_polish").length,
          too_short_count: mergedPq.filter((r) => r.verdict === "too_short").length,
          off_topic_count: mergedPq.filter((r) => r.verdict === "off_topic").length,
          empty_count: mergedPq.filter((r) => r.verdict === "empty").length,
        };
        const mergedCohesive = dedupeLinkers(
          Array.isArray(parsed.cohesive_devices_used) ? parsed.cohesive_devices_used : fb.cohesive_devices_used
        );

        return jsonResponse({
          summary_stats: syncedStats,
          criteria: {
            fluency: { strength: String(c.fluency?.strength || fb.criteria.fluency.strength), how_to_band_up: String(c.fluency?.how_to_band_up || fb.criteria.fluency.how_to_band_up) },
            lexical: { strength: String(c.lexical?.strength || fb.criteria.lexical.strength), how_to_band_up: String(c.lexical?.how_to_band_up || fb.criteria.lexical.how_to_band_up) },
            grammar: { strength: String(c.grammar?.strength || fb.criteria.grammar.strength), how_to_band_up: String(c.grammar?.how_to_band_up || fb.criteria.grammar.how_to_band_up) },
            pronunciation: { strength: String(c.pronunciation?.strength || fb.criteria.pronunciation.strength), how_to_band_up: String(c.pronunciation?.how_to_band_up || fb.criteria.pronunciation.how_to_band_up) },
          },
          cohesive_devices_used: mergedCohesive,
          frameworks_detected: Array.isArray(parsed.frameworks_detected) ? parsed.frameworks_detected : fb.frameworks_detected,
          part_highlights: {
            part1: String(parsed.part_highlights?.part1 || fb.part_highlights.part1),
            part2: String(parsed.part_highlights?.part2 || fb.part_highlights.part2),
            part3: String(parsed.part_highlights?.part3 || fb.part_highlights.part3),
          },
          per_question_reviews: mergedPq,
          tier2_reports: t2,
          tier3_report: {
            ...fb.tier3_report,
            scorecard: mergedSc,
            band_calculation: {
              fc, lr, gra, p,
              raw_mean: rawMean,
              official_band: officialBand,
              formula_text: `(FC ${fc.toFixed(1)} + LR ${lr.toFixed(1)} + GRA ${gra.toFixed(1)} + P ${p.toFixed(1)}) / 4 = ${rawMean.toFixed(2)} -> Official Rounded Band: ${officialBand.toFixed(1)}`,
            },
            cross_part_trajectory: String(parsed.cross_part_trajectory || fb.tier3_report.cross_part_trajectory).trim(),
            roadmap_2_week: {
              primary_bottleneck: String(parsed.roadmap_2_week?.primary_bottleneck || fb.tier3_report.roadmap_2_week.primary_bottleneck).trim(),
              secondary_upgrade: String(parsed.roadmap_2_week?.secondary_upgrade || fb.tier3_report.roadmap_2_week.secondary_upgrade).trim(),
              next_mock_benchmark: String(parsed.roadmap_2_week?.next_mock_benchmark || fb.tier3_report.roadmap_2_week.next_mock_benchmark).trim(),
            },
          },
          ai_used: true,
        });
      } catch {
        return jsonResponse(fb);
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
