/**
 * Shared strict English grammar fixer, Proposed Fix + Explanation generator,
 * and IELTS/Roleplay topic-relevance & wrong-language analyzer (exact parity with english_coach.py).
 */

const VOWEL_SINGULAR_NOUNS =
  "apple|orange|egg|umbrella|avocado|onion|omelet|omelette|espresso|ice cream|" +
  "iced latte|iced coffee|iced tea|iced americano|appointment|hour|email|idea|" +
  "apartment|airport|office|engineer|artist|actor|author|island|exam|interview|" +
  "example|option|answer|issue|order|oat latte|earphone|envelope";

const CONSONANT_SINGULAR_NOUNS =
  "coffee|latte|cappuccino|tea|sandwich|croissant|muffin|cake|burger|pizza|" +
  "banana|mango|strawberry|bottle|cup|glass|table|room|ticket|taxi|bus|train|" +
  "flight|hotel|shirt|jacket|dress|coat|hat|shoe|doctor|teacher|student|friend|" +
  "job|car|book|dog|cat|phone|bag|receipt|menu|refund|seat|window|reservation|" +
  "headache|fever|cough|cold|sore throat|stomachache|problem|question|discount|" +
  "map|pen|napkin|fork|spoon|straw|salad|soup|donut|doughnut|bagel|pastry|" +
  "smoothie|milkshake|juice|soda|lemonade|mocha|americano|matcha|macchiato|" +
  "hobby|movie|film|song|sport|city|country|language|trip|vacation|holiday|" +
  "bicycle|bike|laptop|computer|camera|watch|gift|present|letter|park|beach|" +
  "museum|library|restaurant|cafe|shop|store|market|hospital|pharmacy|bank";

const PLURAL_COUNTABLES =
  "apple|orange|egg|mango|banana|avocado|strawberry|coffee|latte|tea|cup|glass|" +
  "bottle|ticket|room|day|week|month|year|hour|minute|dollar|euro|pound|person|" +
  "book|shirt|bag|friend|student|child|dog|cat|car|seat|night|time|piece|slice|" +
  "croissant|muffin|sandwich|cookie|cake|donut|table|chair|phone|photo|picture";

const IRREGULAR_PLURALS = {
  person: "people",
  child: "children",
  strawberry: "strawberries",
  mango: "mangoes",
  sandwich: "sandwiches",
  glass: "glasses",
  box: "boxes",
};

const PAST_TIME_RE =
  /\b(yesterday|last\s+(?:night|week|month|year|weekend|summer|winter|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|(?:two|three|four|five|\d+)\s+(?:days?|weeks?|months?|years?)\s+ago|in\s+20[012]\d)\b/i;

const PAST_VERB_MAP = {
  go: "went",
  eat: "ate",
  drink: "drank",
  buy: "bought",
  see: "saw",
  come: "came",
  have: "had",
  make: "made",
  take: "took",
  give: "gave",
  get: "got",
  do: "did",
  visit: "visited",
  play: "played",
  watch: "watched",
  work: "worked",
  study: "studied",
  travel: "traveled",
  stay: "stayed",
  meet: "met",
  speak: "spoke",
  write: "wrote",
};

const UNCOUNTABLE_PLURALS = {
  informations: "information",
  advices: "advice",
  luggages: "luggage",
  baggages: "baggage",
  equipments: "equipment",
  furnitures: "furniture",
  homeworks: "homework",
  knowledges: "knowledge",
  researches: "research",
};

function preserveCap(orig, repl) {
  if (orig && orig[0] === orig[0].toUpperCase() && repl) {
    return repl[0].toUpperCase() + repl.slice(1);
  }
  return repl;
}

export function analyzeEnglishProposedFix(transcript) {
  const raw = String(transcript || "").trim();
  if (!raw) {
    return { proposed_fix: "", proposed_explanation: "", has_fixes: false, issues: [], penalty_total: 0 };
  }

  let fixed = raw;
  const issues = [];
  const explanations = [];
  const addIssue = (tip, penalty) => {
    issues.push({ tip, penalty });
    explanations.push(tip);
  };

  // 1. Missing "an" before singular vowel-sound countable noun ("I want apple" -> "I want an apple")
  const patMissAn = new RegExp(
    `\\b(want|would like|'d like|need|have|buy|eat|order|get|give me|take|bring|make|see|had|got|bought|ate|ordered)\\s+(${VOWEL_SINGULAR_NOUNS})\\b`,
    "i"
  );
  let m = patMissAn.exec(fixed);
  if (m) {
    const [, verb, noun] = m;
    fixed = fixed.replace(patMissAn, "$1 an $2");
    addIssue(`"${noun}" is a singular countable noun starting with a vowel sound, so add "an": "${verb} an ${noun}".`, 14);
  }

  // 2. Missing "a" before singular consonant-sound countable noun ("I want coffee" -> "I want a coffee")
  const patMissA = new RegExp(
    `\\b(want|would like|'d like|need|have|buy|eat|drink|order|get|give me|take|bring|make|book|reserve|see|had|got|bought|ate|ordered)\\s+(${CONSONANT_SINGULAR_NOUNS})\\b`,
    "i"
  );
  m = patMissA.exec(fixed);
  if (m) {
    const [, verb, noun] = m;
    fixed = fixed.replace(patMissA, "$1 a $2");
    addIssue(`"${noun}" is a singular countable noun here, so add the article "a": "${verb} a ${noun}".`, 12);
  }

  // 3. Missing article after "I am / He is / She is" + profession/role
  const patBeNoun = /\b(i am|i'm|he is|he's|she is|she's|it is|it's)\s+(student|teacher|doctor|engineer|artist|driver|chef|nurse|manager|developer|designer|tourist|barista|waiter|customer)\b/i;
  m = patBeNoun.exec(fixed);
  if (m) {
    const [, bePart, roleNoun] = m;
    const art = /^[aeiou]/i.test(roleNoun) ? "an" : "a";
    fixed = fixed.replace(patBeNoun, `$1 ${art} $2`);
    addIssue(`Use "${art}" before singular jobs or roles: "${bePart} ${art} ${roleNoun}".`, 12);
  }

  // 4. Wrong "a" vs "an"
  const patWrongA = /\b(a)\s+([aeiou][a-z]+|hour|honest)\b/i;
  m = patWrongA.exec(fixed);
  if (m && !/^(uni|use|user|euro|one|once)/i.test(m[2])) {
    fixed = fixed.replace(patWrongA, `${preserveCap(m[1], "an")} ${m[2]}`);
    addIssue(`Use "an" instead of "a" before the vowel sound in "${m[2]}" ("an ${m[2]}").`, 10);
  }

  const patWrongAn = /\b(an)\s+([bcdfghjklmnpqrstvwxyz][a-z]+|university|user|european|one)\b/i;
  m = patWrongAn.exec(fixed);
  if (m && !/^(hour|honest|honor|honour|heir)/i.test(m[2])) {
    fixed = fixed.replace(patWrongAn, `${preserveCap(m[1], "a")} ${m[2]}`);
    addIssue(`Use "a" instead of "an" before the consonant sound in "${m[2]}" ("a ${m[2]}").`, 10);
  }

  // 5. Plural number + singular noun ("two apple" -> "two apples")
  const patPlural = new RegExp(`\\b(two|three|four|five|six|seven|eight|nine|ten|[2-9]|\\d{2,})\\s+(${PLURAL_COUNTABLES})\\b`, "i");
  m = patPlural.exec(fixed);
  if (m) {
    const [, num, noun] = m;
    const pl = IRREGULAR_PLURALS[noun.toLowerCase()] || `${noun}s`;
    fixed = fixed.replace(patPlural, `${num} ${pl}`);
    addIssue(`After "${num}", make "${noun}" plural: "${num} ${pl}".`, 12);
  }

  // 6. Missing "to" before infinitive ("I want order" -> "I want to order")
  const patInf =
    /\b(want|would like|'d like|need|try|plan|decide|hope|love|like)\s+(order|eat|drink|buy|go|book|stay|leave|have|get|try|pay|ask|see|take|meet|work|study|return|visit|travel|learn|speak|practice|play|watch)\b/i;
  m = patInf.exec(fixed);
  if (m) {
    const [, v1, v2] = m;
    fixed = fixed.replace(patInf, `${v1} to ${v2}`);
    addIssue(`Use "to" between "${v1}" and the second verb: "${v1} to ${v2}".`, 12);
  }

  // 7. Subject-verb agreement
  const beFixes = [
    [/\bi\s+is\b/i, "I am", 'Match "I" with "am" ("I am", not "I is").'],
    [/\b(he|she|it)\s+are\b/i, "$1 is", 'Use "is" with he/she/it, not "are".'],
    [/\b(we|they|you)\s+is\b/i, "$1 are", 'Use "are" with you/we/they, not "is".'],
    [/\b(he|she|it)\s+don'?t\b/i, "$1 doesn't", 'Use "doesn\'t" (not "don\'t") with he/she/it.'],
    [/\b(he|she|it)\s+have\b/i, "$1 has", 'Use "has" (not "have") with he/she/it.'],
  ];
  for (const [pat, repl, tip] of beFixes) {
    if (pat.test(fixed)) {
      fixed = fixed.replace(pat, repl);
      addIssue(tip, 14);
    }
  }

  // 7a. Plural quantifier + singular "is" ("some of them is" -> "some of them are")
  const mQuant = /\b(some|many|most|all|both|several|a few)\s+of\s+(them|us|the\s+[a-z]+s)\s+is\b/i.exec(fixed);
  if (mQuant) {
    fixed = fixed.replace(/\b(some|many|most|all|both|several|a few)\s+of\s+(them|us|the\s+[a-z]+s)\s+is\b/i, "$1 of $2 are");
    addIssue(`Use plural "are" after "${mQuant[1]} of ${mQuant[2]}" (not "is").`, 12);
  }
  if (/\b(a lot of|lots of|many)\s+people\s+is\b/i.test(fixed)) {
    fixed = fixed.replace(/\b(a lot of|lots of|many)\s+people\s+is\b/i, "$1 people are");
    addIssue('"People" is plural, so use "are" instead of "is".', 12);
  }

  // 7b. Double preposition slip ("traveling to in Indonesia" -> "traveling to Indonesia")
  const mDp = /\b(to)\s+(in|at)\s+([A-Za-z][a-z]+)\b/i.exec(fixed);
  if (mDp) {
    fixed = fixed.replace(/\b(to)\s+(in|at)\s+([A-Za-z][a-z]+)\b/i, "$1 $3");
    addIssue(`Remove the extra preposition "${mDp[2]}" in "${mDp[0]}" ("${mDp[1]} ${mDp[3]}").`, 10);
  }

  // 7c. Accidental consecutive word repetition / stutter ("when when" -> "when")
  const mRep = /\b(when|where|what|which|that|this|the|a|an|to|in|on|at|for|and|but|so|because|i|we|they|it|is|was|are|were|very|really)\s+\1\b/i.exec(fixed);
  if (mRep) {
    fixed = fixed.replace(/\b(when|where|what|which|that|this|the|a|an|to|in|on|at|for|and|but|so|because|i|we|they|it|is|was|are|were|very|really)\s+\1\b/gi, "$1");
    addIssue(`Tighten the repeated word "${mRep[1]} ${mRep[1].toLowerCase()}" for smoother fluency.`, 8);
  }

  const mDs = /\b(doesn'?t|didn'?t)\s+([a-z]{3,}s)\b/i.exec(fixed);
  if (mDs && !["pass", "miss", "guess", "stress", "dress", "discuss", "focus", "express"].includes(mDs[2].toLowerCase())) {
    const baseV = mDs[2].slice(0, -1);
    fixed = fixed.replace(/\b(doesn'?t|didn'?t)\s+([a-z]{3,}s)\b/i, `$1 ${baseV}`);
    addIssue(`After "${mDs[1]}", use the base verb without -s: "${mDs[1]} ${baseV}".`, 12);
  }

  // 8. Classic ESL traps
  const mAgree = /\b(i am|i'm|we are|we're|they are)\s+(agree|disagree)\b/i.exec(fixed);
  if (mAgree) {
    const subj = mAgree[1].split(/\s+/)[0].replace(/'m|'re/i, "");
    fixed = fixed.replace(/\b(i am|i'm|we are|we're|they are)\s+(agree|disagree)\b/i, `${subj} ${mAgree[2]}`);
    addIssue(`"${mAgree[2]}" is already a main verb, so drop "am/are": "${subj} ${mAgree[2]}".`, 12);
  }

  if (/\bi\s+from\b/i.test(fixed)) {
    fixed = fixed.replace(/\bi\s+from\b/i, "I'm from");
    addIssue('Include "am" before "from": say "I\'m from..." or "I am from...".', 12);
  }

  const mAge = /\bi\s+have\s+(\d+|twenty|thirty|eighteen|nineteen)\s+years?(?:\s+old)?\b/i.exec(fixed);
  if (mAge) {
    fixed = fixed.replace(/\bi\s+have\s+(\d+|twenty|thirty|eighteen|nineteen)\s+years?(?:\s+old)?\b/i, `I am ${mAge[1]} years old`);
    addIssue(`In English, use "be" for age: "I am ${mAge[1]} years old" (not "I have ... years").`, 12);
  }

  const mComp = /\bmore\s+(better|worse|bigger|smaller|faster|slower|cheaper|easier|harder|older|younger|nicer)\b/i.exec(fixed);
  if (mComp) {
    fixed = fixed.replace(/\bmore\s+(better|worse|bigger|smaller|faster|slower|cheaper|easier|harder|older|younger|nicer)\b/i, "$1");
    addIssue(`Drop "more" before "${mComp[1]}" because "${mComp[1]}" is already comparative.`, 10);
  }

  const mUnc = /\b(a|an)\s+(water|rice|milk|money|bread|sugar|advice|information|luggage|baggage|equipment|furniture|homework)\b/i.exec(fixed);
  if (mUnc) {
    fixed = fixed.replace(/\b(a|an)\s+(water|rice|milk|money|bread|sugar|advice|information|luggage|baggage|equipment|furniture|homework)\b/i, "some $2");
    addIssue(`"${mUnc[2]}" is uncountable in English, so use "some ${mUnc[2]}" instead of "a/an ${mUnc[2]}".`, 12);
  }

  for (const [badPl, goodSg] of Object.entries(UNCOUNTABLE_PLURALS)) {
    const r = new RegExp(`\\b${badPl}\\b`, "i");
    if (r.test(fixed)) {
      fixed = fixed.replace(r, goodSg);
      addIssue(`"${goodSg}" is uncountable in English, so never add "-s".`, 10);
    }
  }

  if (/\bsince\s+(\d+|two|three|four|five|a few)\s+(day|days|week|weeks|hour|hours|month|months|year|years)\b/i.test(fixed)) {
    fixed = fixed.replace(/\bsince\s+((?:\d+|two|three|four|five|a few)\s+(?:days?|weeks?|hours?|months?|years?))\b/i, "for $1");
    addIssue('Use "for" with a length of time ("for two days") or "... ago" for a past point, not "since two days".', 12);
  }

  if (/\bbecause\s+of\s+(i|he|she|we|they|it)\b/i.test(fixed)) {
    fixed = fixed.replace(/\bbecause\s+of\s+(i|he|she|we|they|it)\b/i, "because $1");
    addIssue('Use "because" (without "of") before a subject + verb clause.', 10);
  }

  if (/\b(although|even though)\b.*\bbut\b/i.test(fixed)) {
    fixed = fixed.replace(/,?\s*\bbut\b\s+/i, ", ");
    addIssue('Do not use both "although/even though" and "but" in the same sentence; drop "but".', 12);
  }

  if (/\bdespite\s+of\b/i.test(fixed)) {
    fixed = fixed.replace(/\bdespite\s+of\b/i, "Despite");
    addIssue('Say "despite" (without "of") or "in spite of".', 10);
  }

  if (/\ball i want\b/i.test(fixed)) {
    fixed = fixed.replace(/,?\s*(one\s+\w+\s+)?all i want\.?/i, (_, p1) => (p1 ? `, ${p1.trim()}. That's all, thank you.` : ". That's all, thank you."));
    addIssue('"All I want" sounds abrupt when finishing an order; close warmly with "That\'s all, thank you."', 10);
  }

  // 9. Present verb with explicit past-time marker
  if (PAST_TIME_RE.test(fixed)) {
    for (const [pres, past] of Object.entries(PAST_VERB_MAP)) {
      const r = new RegExp(`\\b(i|we|they|you|he|she)\\s+${pres}\\b`, "i");
      if (r.test(fixed)) {
        fixed = fixed.replace(r, `$1 ${past}`);
        addIssue(`Because you mentioned a past time, use the past tense "${past}" instead of "${pres}".`, 12);
        break;
      }
    }
  }

  const hasFixes = fixed.trim().toLowerCase() !== raw.trim().toLowerCase();
  if (hasFixes) {
    fixed = fixed.trim();
    if (fixed) fixed = fixed[0].toUpperCase() + fixed.slice(1);
    if (fixed && !/[.!?]$/.test(fixed)) fixed += ".";
  }

  const penaltyTotal = Math.min(32, issues.reduce((acc, it) => acc + it.penalty, 0));
  return {
    proposed_fix: hasFixes ? fixed : "",
    proposed_explanation: explanations.slice(0, 2).join(" "),
    has_fixes: hasFixes,
    issues: issues.slice(0, 3),
    penalty_total: penaltyTotal,
  };
}

export function looksNonEnglishInEnglishTask(transcript, detectedLanguage = "") {
  const det = String(detectedLanguage || "").toLowerCase().trim();
  if (det && det !== "en") return true;
  const clean = String(transcript || "").trim();
  if (!clean) return false;
  if (/[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af\u0600-\u06ff\u0400-\u04ff]/.test(clean)) return true;
  const nonEn = clean.match(
    /\b(saya|tidak|aku|kamu|ingin|makan|minum|terima kasih|selamat|mən|istəyirəm|yoxdur|təşəkkür|vorrei|grazie|buongiorno|per favore|sono|quiero|gracias|hola|buenos|por favor|ich möchte|danke|bonjour|merci)\b/gi
  );
  return Boolean(nonEn && nonEn.length >= 2);
}

export function checkIeltsTopicRelevance({ transcript, question = "", topic = "", cue_card = "", bullets = [], model_answer = "", detected_language = "" }) {
  const clean = String(transcript || "").trim();
  const low = clean.toLowerCase();
  const words = low.replace(/[^a-z0-9'\s-]/g, " ").trim().split(/\s+/).filter(Boolean);
  const wc = words.length;

  if (looksNonEnglishInEnglishTask(clean, detected_language)) {
    return {
      relevant: false,
      reason: `Wrong language detected (${detected_language || "non-English"}): IELTS Speaking must be answered in English.`,
      off_topic_type: "wrong_language",
    };
  }

  const bulletsStr = Array.isArray(bullets) ? bullets.join(" ") : "";
  const qBlob = `${question} ${topic} ${cue_card} ${bulletsStr} ${model_answer}`.toLowerCase();
  const stopW = new Set([
    "the", "and", "for", "that", "this", "with", "you", "your", "have", "what", "when", "where",
    "how", "why", "are", "was", "were", "from", "about", "would", "could", "should", "like", "think",
    "more", "most", "very", "some", "many", "into", "over", "than", "then", "them", "they", "their",
    "there", "here", "does", "did", "can", "will", "not", "but", "our", "out", "all", "one", "two",
    "also", "just", "often", "people", "describe", "talk", "say", "explain", "usually", "really",
    "because", "thing", "things", "make", "good", "well", "time", "part", "question", "answer",
  ]);
  const qContent = [...new Set(qBlob.replace(/[^a-z\s]/g, " ").split(/\s+/).filter((w) => w.length >= 4 && !stopW.has(w)))];

  const domainFamilies = [
    [["music", "song", "listen", "concert", "band", "singer"], /\b(music|song|songs|listen|listening|band|singer|pop|rock|jazz|classical|playlist|melody|rhythm|headphones|spotify|concert|relax|beats)\b/],
    [["work", "job", "career", "study", "major", "university", "school", "college"], /\b(work|job|career|company|office|study|studying|student|major|degree|university|college|school|class|subject|boss|colleague|project|graduate|field)\b/],
    [["home", "hometown", "city", "town", "live", "neighborhood", "house", "apartment"], /\b(home|hometown|city|town|village|live|living|neighborhood|street|house|apartment|flat|quiet|busy|local|area|community|park|capital|born|grew)\b/],
    [["food", "cook", "cooking", "eat", "meal", "restaurant", "dish", "cuisine"], /\b(food|cook|cooking|eat|eating|meal|dinner|lunch|breakfast|dish|recipe|kitchen|restaurant|spicy|sweet|healthy|delicious|taste|fruit|apple|rice|noodle|coffee|tea)\b/],
    [["travel", "trip", "holiday", "vacation", "visit", "tourist", "country"], /\b(travel|traveling|travelling|trip|holiday|vacation|visit|visited|tourist|flight|hotel|beach|mountain|abroad|country|culture|explore|sightseeing|destination)\b/],
    [["sport", "exercise", "fitness", "gym", "health", "active"], /\b(sport|sports|exercise|gym|run|running|swim|swimming|football|soccer|basketball|tennis|walk|walking|healthy|fitness|active|workout|train)\b/],
    [["technology", "internet", "phone", "smartphone", "computer", "social", "app", "screen"], /\b(tech|technology|internet|phone|smartphone|mobile|computer|laptop|app|apps|online|social|media|screen|digital|ai|device|message|video|email)\b/],
    [["book", "read", "reading", "film", "movie", "watch", "television"], /\b(book|books|read|reading|novel|story|author|film|movie|movies|watch|watching|cinema|series|show|character|plot|library)\b/],
    [["friend", "family", "parent", "child", "children", "society", "generation"], /\b(friend|friends|family|parent|parents|mother|father|sibling|brother|sister|child|children|kids|youth|elderly|older|younger|generation|society|community|relationship|social)\b/],
    [["weather", "season", "climate", "rain", "summer", "winter", "environment", "nature"], /\b(weather|season|seasons|climate|rain|rainy|sunny|hot|cold|warm|summer|winter|spring|autumn|environment|nature|pollution|green|trees|outdoor)\b/],
    [["hobby", "free time", "weekend", "relax", "leisure"], /\b(hobby|hobbies|free|weekend|relax|relaxing|unwind|enjoy|fun|spend|spare|leisure|music|read|movie|walk|cafe|friends|game|cook|draw|sport)\b/],
    [["money", "shop", "shopping", "buy", "spend", "price", "economy"], /\b(money|shop|shopping|buy|buying|spend|spending|save|saving|budget|price|cost|expensive|cheap|store|online|brand|product|economy)\b/],
  ];

  let matchedDomain = false;
  for (const [triggers, famPat] of domainFamilies) {
    if (triggers.some((t) => qBlob.includes(t)) && famPat.test(low)) {
      matchedDomain = true;
      break;
    }
  }

  const matchedLexical = qContent.length === 0 || qContent.some((qw) => low.includes(qw.slice(0, Math.max(4, qw.length - 1))));
  const obviousIrrelevant = /\b(cry|crying|poop|fart|alien|zombie|blah|testing|test|hello world|random)\b/i.test(low) && !qBlob.includes("cry");
  const isOffTopic = obviousIrrelevant || (qContent.length >= 2 && !matchedLexical && !matchedDomain && wc < 36);

  if (isOffTopic) {
    return {
      relevant: false,
      reason: `Off-topic response: you said "${clean.slice(0, 90)}", which does not directly answer the examiner's question.`,
      off_topic_type: "off_topic",
    };
  }
  return { relevant: true, reason: "", off_topic_type: "" };
}

const CULTURAL_ASR_REPAIRS = [
  [/\b(?:eat|it|id|aid|eed|eid)\s+(?:alpha[-\s]?terre|al[-\s]?f[iy]t[e]?r|al[-\s]?fitter|al[-\s]?fither|al[-\s]?peter|el[-\s]?f[iy]t[e]?r|ul[-\s]?f[iy]t[e]?r)\b/gi, "Eid al-Fitr"],
  [/\b(?:idul|eidul)\s+fitr[iy]?\b/gi, "Eid al-Fitr"],
  [/\b(?:eat|it|id|aid|eed|eid)\s+(?:al[-\s]?ad[h]?a|al[-\s]?ada|el[-\s]?ad[h]?a|ul[-\s]?ad[h]?a)\b/gi, "Eid al-Adha"],
  [/\b(?:idul|eidul)\s+ad[h]?a\b/gi, "Eid al-Adha"],
  [/\bramadhan\b/gi, "Ramadan"],
  [/\b(?:nowrooz|navruz|novruz)\b/gi, "Nowruz"],
  [/\bdeepavali\b/gi, "Diwali"],
];

export function repairCulturalProperNouns(text) {
  let out = String(text || "");
  for (const [pat, repl] of CULTURAL_ASR_REPAIRS) {
    out = out.replace(pat, repl);
  }
  return out;
}

function buildShortUpgradeExample(part, question, transcript) {
  const clean = String(transcript || "").trim().replace(/[.!?]+$/, "");
  const low = clean.toLowerCase();
  const qLow = String(question || "").toLowerCase();

  if (part === 1) {
    if (["yes", "yeah", "yep", "sure", "definitely", "of course"].includes(low)) {
      if (qLow.includes("hair")) {
        return "Yes, I actually changed my hairstyle recently because I wanted something cleaner and easier to manage day to day, and I have been really happy with how it turned out.";
      }
      return "Yes, I definitely do, mainly because it fits naturally into my weekly routine and helps me feel much more comfortable and relaxed.";
    }
    if (["no", "nope", "not really", "never", "nah"].includes(low)) {
      if (qLow.includes("colour") || qLow.includes("color")) {
        return "No, I probably wouldn't dye my hair, mainly because I prefer keeping my natural colour and I'd worry about chemicals damaging it over time.";
      }
      if (qLow.includes("hairdresser") || qLow.includes("barber")) {
        return "Not really, to be honest. I find sitting in the chair a bit repetitive, so I usually just go for a quick trim once a month to keep things tidy.";
      }
      return "No, not really, mainly because I haven't felt the need to change my usual routine, although I might consider it in the future if the right opportunity comes up.";
    }
    if (clean) {
      return `Honestly, I would say "${clean}" describes it well, mainly because it plays a practical role in my daily life, and for instance I notice it most whenever I am with friends or family.`;
    }
    return "Honestly, it is something I think about quite often, mainly because it makes my everyday routine much smoother and more enjoyable.";
  }

  if (part === 2) {
    if (clean) {
      return `${clean}. Looking back, what made that experience so memorable was how everything unfolded step by step. At first I wasn't quite sure what to expect, so I paid close attention to the details around me. Ultimately, it taught me a great deal and left a lasting impression that I still talk about today.`;
    }
    return "Aim to structure a 1:45-2:00 story with Setting -> Key Moment -> How You Felt -> Lasting Takeaway.";
  }

  if (["lazy", "laziness", "rest", "relax", "tired"].includes(low)) {
    return "I wouldn't necessarily call it laziness; rather, many people work under constant pressure all year, so having a completely unscheduled holiday is their only chance to switch off and recover from burnout.";
  }
  if (["fun", "entertaining", "interesting", "nice", "good"].includes(low)) {
    return "Generally speaking, visitors look for attractions that are both fun and culturally authentic, such as historic landmarks, local food markets, and natural scenery they cannot experience at home.";
  }
  if (["scam", "scams", "expensive", "crowded", "dirty", "rude"].includes(low)) {
    return `One major reason visitors feel disappointed is dealing with issues like ${low}, for instance overpriced tickets or misleading tours, which quickly undermine trust and leave a negative impression of the whole destination.`;
  }
  if (/^(yes|yeah|probably|maybe)\b/.test(low)) {
    return "Generally speaking, yes, although it often depends on a person's budget and travel goals. On the one hand, going abroad offers fresh cultural experiences; on the other hand, domestic trips are usually far more affordable and convenient.";
  }
  if (/^(no|not|nope)\b/.test(low)) {
    return "Not necessarily. While that may be true for some people, others have very different priorities depending on their age, lifestyle, and financial situation, so there is rarely a one-size-fits-all answer.";
  }
  if (clean) {
    return `Generally speaking, ${clean[0].toLowerCase() + clean.slice(1)} plays a big role in my country. For instance, many families plan their entire year around it, although younger generations are gradually blending tradition with more modern habits.`;
  }
  return "Generally speaking, there are two sides to this issue: on the one hand it brings clear practical benefits, while on the other hand it requires careful balance.";
}

export function cleanUpgradeText(raw) {
  let s = String(raw || "").trim();
  if (!s) return "";
  s = s.replace(/^(?:answer|upgraded(?:\s+version)?|model(?:\s+answer)?|band\s*[\d.]+\s*(?:polish|upgrade)?)\s*[:\-]\s*/i, "").trim();
  for (let i = 0; i < 3; i++) {
    if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'")) || (s.startsWith("\u201c") && s.endsWith("\u201d"))) {
      s = s.slice(1, -1).trim();
    } else {
      break;
    }
  }
  return s.replace(/^"{2,}|"{2,}$/g, "").trim();
}

export function dedupeLinkers(list) {
  const seen = new Set();
  const out = [];
  for (const item of Array.isArray(list) ? list : []) {
    const clean = String(item || "").trim();
    const key = clean.toLowerCase();
    if (clean && !seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
  }
  return out;
}

export function formatLinkerList(list) {
  const unique = dedupeLinkers(list).slice(0, 4);
  if (!unique.length) return "";
  if (unique.length === 1) return `'${unique[0]}'`;
  if (unique.length === 2) return `'${unique[0]}' and '${unique[1]}'`;
  return `${unique.slice(0, -1).map((x) => `'${x}'`).join(", ")}, and '${unique[unique.length - 1]}'`;
}

export function evaluateIeltsMockFull(body, knownLinkers = []) {
  const p1 = Array.isArray(body.part1_answers) ? body.part1_answers : [];
  const p2 = body.part2_answer || {};
  const p3 = Array.isArray(body.part3_answers) ? body.part3_answers : [];

  const detectLks = (txt) => {
    const low = String(txt || "").toLowerCase();
    const matched = knownLinkers.filter((l) => {
      const esc = l.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`\\b${esc}\\b`, "i").test(low);
    });
    return dedupeLinkers(matched);
  };

  const itemsRaw = [];
  p1.forEach((a, i) => itemsRaw.push([1, `Part 1 Q${i + 1}`, String(a.question || ""), String(a.transcript || ""), Number(a.duration_sec || 0)]));
  if (p2 && (p2.prompt || p2.transcript !== undefined)) {
    itemsRaw.push([2, "Part 2 Cue Card", String(p2.prompt || "Part 2 Long Turn"), String(p2.transcript || ""), Number(p2.duration_sec || 0)]);
  }
  p3.forEach((a, i) => itemsRaw.push([3, `Part 3 Q${i + 1}`, String(a.question || ""), String(a.transcript || ""), Number(a.duration_sec || 0)]));

  const perQuestionReviews = [];
  const allLinkers = [];
  const allGrammarTips = [];
  const shortExamples = [];
  let totalWords = 0;
  let totalSec = 0;
  const counts = { strong: 0, needs_polish: 0, too_short: 0, off_topic: 0, empty: 0 };
  const partWc = { 1: [], 2: [], 3: [] };

  for (const [part, label, qText, rawTr, dur] of itemsRaw) {
    const tr = repairCulturalProperNouns(rawTr.trim());
    const words = tr.replace(/[^a-zA-Z0-9'\s-]/g, " ").trim().split(/\s+/).filter(Boolean);
    const wc = words.length;
    totalWords += wc;
    totalSec += dur;
    partWc[part].push(wc);
    const wpm = wc > 0 && dur > 0 ? Math.round((wc / Math.max(dur, 1)) * 60) : 0;
    const lks = detectLks(tr);
    lks.forEach((lk) => { if (!allLinkers.includes(lk)) allLinkers.push(lk); });

    const minSevere = part === 1 ? 8 : part === 2 ? 20 : 12;
    const minTarget = part === 1 ? 18 : part === 2 ? 120 : 30;

    if (wc === 0) {
      counts.empty += 1;
      perQuestionReviews.push({
        part, label, question: qText, transcript: "", duration_sec: Math.round(dur), word_count: 0, wpm: 0,
        verdict: "empty", verdict_label: "No Speech Detected",
        assessment: "No spoken response was captured for this question. In the real exam, always attempt an answer even if you need a brief 1-second thinking pause.",
        proposed_upgrade: buildShortUpgradeExample(part, qText, ""),
        fix_explanation: "Check your mic and speak a complete 2-4 sentence answer before clicking Next.",
        linkers_used: [], issues: [],
      });
      continue;
    }

    if (wc < minSevere) {
      if (looksNonEnglishInEnglishTask(tr, "")) {
        counts.off_topic += 1;
        perQuestionReviews.push({
          part, label, question: qText, transcript: tr, duration_sec: Math.round(dur), word_count: wc, wpm,
          verdict: "off_topic", verdict_label: "Wrong Language",
          assessment: `You said "${tr}", which appears to be non-English. IELTS Speaking must be answered fully in English.`,
          proposed_upgrade: buildShortUpgradeExample(part, qText, ""),
          fix_explanation: "Respond in full English sentences directly answering the question.",
          linkers_used: lks, issues: [],
        });
        continue;
      }

      counts.too_short += 1;
      if (shortExamples.length < 5) shortExamples.push(`"${tr}"`);
      const targetDesc = part === 1 ? "20-40 words (2-3 sentences)" : part === 2 ? "140-220 words (1:30-2:00)" : "35-65 words (3-4 analytical sentences)";
      perQuestionReviews.push({
        part, label, question: qText, transcript: tr, duration_sec: Math.round(dur), word_count: wc, wpm,
        verdict: "too_short", verdict_label: `Too Short (${wc}w)`,
        assessment: `You answered only "${tr}" (${wc} ${wc === 1 ? "word" : "words"}, ${Math.round(dur)}s). In IELTS Part ${part}, a ${wc === 1 ? "single-word" : "very brief"} reply gives the examiner almost nothing to evaluate for fluency, grammar, or vocabulary. Aim for ${targetDesc}.`,
        proposed_upgrade: buildShortUpgradeExample(part, qText, tr),
        fix_explanation: part === 1
          ? "Use Mini-PREP: Direct Answer + Reason ('mainly because...') + Personal Detail."
          : part === 2
          ? "Use Story-PPF: Setting -> What Happened -> How You Felt -> Takeaway for 1:45-2:00."
          : "Use Part 3 PREP + Counter-View: General Point -> Cause/Reason -> Concrete Example -> Other Perspective.",
        linkers_used: lks, issues: [],
      });
      continue;
    }

    const rel = checkIeltsTopicRelevance({ transcript: tr, question: qText });
    const coach = analyzeEnglishProposedFix(tr);
    const issueTips = (coach.issues || []).map((x) => x.tip);
    issueTips.forEach((tip) => { if (!allGrammarTips.includes(tip)) allGrammarTips.push(tip); });

    if (!rel.relevant) {
      counts.off_topic += 1;
      perQuestionReviews.push({
        part, label, question: qText, transcript: tr, duration_sec: Math.round(dur), word_count: wc, wpm,
        verdict: "off_topic", verdict_label: "Off-Topic",
        assessment: `${rel.reason} Make sure your opening sentence directly answers: "${qText}"`,
        proposed_upgrade: buildShortUpgradeExample(part, qText, ""),
        fix_explanation: "Listen closely to the question keywords and answer them directly before expanding.",
        linkers_used: lks, issues: issueTips,
      });
      continue;
    }

    const underTarget = wc < minTarget;
    const hasFixes = Boolean(coach.has_fixes);
    if (hasFixes || underTarget) {
      counts.needs_polish += 1;
      const reasons = [];
      if (underTarget) {
        const tgt = part === 1 ? "20-40w" : part === 2 ? "140+ words / 1:45" : "35-60w";
        reasons.push(`length is still under IELTS Part ${part} target (${wc}w vs ${tgt})`);
      }
      if (hasFixes) {
        reasons.push(`spotted ${issueTips.length} grammar/fluency ${issueTips.length === 1 ? "slip" : "slips"}`);
      }
      const verdictLbl = hasFixes && !underTarget ? "Polish Grammar" : hasFixes ? "Needs Expansion & Polish" : `Expand More (${wc}w)`;
      let assessment = `On-topic response (${wc} words, ${Math.round(dur)}s), however ${reasons.join(" and ")}.`;
      if (lks.length) assessment += ` Good use of cohesive ${lks.length === 1 ? "bridge" : "bridges"} ${formatLinkerList(lks)}.`;
      perQuestionReviews.push({
        part, label, question: qText, transcript: tr, duration_sec: Math.round(dur), word_count: wc, wpm,
        verdict: "needs_polish", verdict_label: verdictLbl,
        assessment,
        proposed_upgrade: cleanUpgradeText(hasFixes ? coach.proposed_fix : buildShortUpgradeExample(part, qText, tr)),
        fix_explanation: hasFixes ? coach.proposed_explanation : "Keep your core point and add 1 more sentence with a specific reason or example ('For instance...', 'Mainly because...').",
        linkers_used: lks, issues: issueTips,
      });
    } else {
      counts.strong += 1;
      const lkNote = lks.length
        ? ` Great cohesive flow using ${formatLinkerList(lks)}.`
        : " Add one natural discourse marker (e.g. 'To be honest', 'On the other hand') to elevate cohesion even further.";
      const polishBase = part === 3
        ? `Broadly speaking, ${tr[0].toLowerCase() + tr.slice(1).replace(/[.!?]+$/, "")}, although it ultimately hinges on each community's priorities and long-term habits.`
        : `To be completely honest, ${tr[0].toLowerCase() + tr.slice(1).replace(/[.!?]+$/, "")}, which makes a noticeable difference in day-to-day life.`;
      perQuestionReviews.push({
        part, label, question: qText, transcript: tr, duration_sec: Math.round(dur), word_count: wc, wpm,
        verdict: "strong", verdict_label: `Strong (${wc}w)`,
        assessment: `Well-developed, on-topic Part ${part} response (${wc} words in ${Math.round(dur)}s) with clean core grammar.${lkNote}`,
        proposed_upgrade: cleanUpgradeText(polishBase),
        fix_explanation: "Band 8.0 Polish: weave in nuanced hedging or one precise topic collocation for extra precision.",
        linkers_used: lks, issues: [],
      });
    }
  }

  const totalQ = perQuestionReviews.length;
  const avgP1 = partWc[1].length ? partWc[1].reduce((a, b) => a + b, 0) / partWc[1].length : 0;
  const p2W = partWc[2].length ? partWc[2][0] : 0;
  const avgP3 = partWc[3].length ? partWc[3].reduce((a, b) => a + b, 0) / partWc[3].length : 0;
  const avgWpm = totalWords > 0 && totalSec > 0 ? Math.round((totalWords / Math.max(totalSec, 1)) * 60) : 0;
  const shortAndEmpty = counts.too_short + counts.empty;

  const fluStr = shortAndEmpty >= Math.max(3, Math.floor(totalQ / 3))
    ? `${shortAndEmpty} of your ${totalQ} responses were too short or 1-word replies (including ${shortExamples.slice(0, 4).join(", ")}). Total output: ${totalWords} words across ${Math.round(totalSec)}s.`
    : `Produced ${totalWords} words across ${totalQ} responses (~${avgWpm} WPM) with ${allLinkers.length} cohesive linkers detected (${counts.strong} strong, ${counts.needs_polish} need polish).`;
  const fluTip = shortAndEmpty >= Math.max(3, Math.floor(totalQ / 3))
    ? "Never stop at 'Yes', 'No', or a single word in IELTS. Force yourself to speak at least 2-3 sentences in Part 1, 1:45 in Part 2, and 3-4 analytical sentences in Part 3."
    : "Extend Part 2 past 1:45 (150+ words) and use PREP + Counter-View in Part 3 so every answer feels complete.";

  const lexStr = allLinkers.length >= 3
    ? `Natural discourse markers spotted: ${allLinkers.slice(0, 6).join(", ")}.`
    : totalWords < 90
    ? `Limited vocabulary sample (${totalWords} total words) because several answers were 1-2 words.`
    : `Everyday vocabulary came through clearly across ${totalWords} words, with ${allLinkers.length} cohesive connectors.`;
  const lexTip = "Expand every answer with specific topic vocabulary and collocations instead of single-word labels (e.g., explain 'scam' as 'overpriced tourist traps or misleading tours').";

  const gramStr = allGrammarTips.length
    ? `Spotted ${allGrammarTips.length} specific grammar/fluency slips across your full sentences (e.g., ${allGrammarTips[0]}).`
    : shortAndEmpty >= Math.max(4, Math.floor(totalQ / 2))
    ? `Too few full multi-clause sentences (${shortAndEmpty}/${totalQ} answers were too short) to demonstrate full grammatical range.`
    : `Clean core sentence structure across your ${counts.strong + counts.needs_polish} developed responses with no major agreement slips detected.`;
  const gramTip = allGrammarTips.length
    ? "Review each highlighted Proposed Upgrade card below and say the corrected phrasing aloud twice to lock in the clean structure."
    : "Answer in complete sentences combining past/present contrasts, reasons ('because/since'), and conditionals ('If I could...').";

  const pronStr = totalWords === 0
    ? "No spoken words were captured for pace or delivery analysis."
    : avgWpm > 165
    ? `Brisk speaking pace (~${avgWpm} WPM across ${Math.round(totalSec)}s). Evaluated strictly on intelligibility and rhythm, never native accent.`
    : avgWpm < 85
    ? `Deliberate/hesitant pace (~${avgWpm} WPM across ${Math.round(totalSec)}s), partly affected by short paused replies.`
    : `Clear, natural conversational pace (~${avgWpm} WPM across ${Math.round(totalSec)}s). TalkVance evaluates clarity and rhythm, never native accent.`;
  const pronTip = "Enunciate proper nouns and final consonants clearly, and pause briefly between clauses instead of repeating words (e.g., 'when when').";

  return {
    summary_stats: {
      total_questions: totalQ,
      strong_count: counts.strong,
      needs_polish_count: counts.needs_polish,
      too_short_count: counts.too_short,
      off_topic_count: counts.off_topic,
      empty_count: counts.empty,
      total_words: totalWords,
      total_duration_sec: Math.round(totalSec),
      avg_wpm: avgWpm,
      grammar_fixes_count: allGrammarTips.length,
    },
    criteria: {
      fluency: { strength: fluStr, how_to_band_up: fluTip },
      lexical: { strength: lexStr, how_to_band_up: lexTip },
      grammar: { strength: gramStr, how_to_band_up: gramTip },
      pronunciation: { strength: pronStr, how_to_band_up: pronTip },
    },
    cohesive_devices_used: allLinkers,
    frameworks_detected: [
      avgP1 >= 20 ? "Mini-PREP extension in Part 1" : `Short Part 1 replies (avg ${Math.round(avgP1)}w - use Mini-PREP)`,
      p2W >= 120 ? `Sustained Part 2 Long Turn (${p2W}w)` : `Part 2 under-developed (${p2W}w - aim for 1:45 / 150+ words)`,
      avgP3 >= 35 ? "Analytical Part 3 discussion" : `Part 3 replies too brief (avg ${Math.round(avgP3)}w - use PREP + Counter-View)`,
    ],
    part_highlights: {
      part1: `Answered ${p1.length} Part 1 questions (avg ~${Math.round(avgP1)} words/answer; target 20-40 words).`,
      part2: `Part 2 Long Turn: ${p2W} words in ${Math.round(Number(p2.duration_sec || 0))}s (target 1:30-2:00 / 150+ words).`,
      part3: `Answered ${p3.length} Part 3 questions (avg ~${Math.round(avgP3)} words/answer; target 35-65 words).`,
    },
    per_question_reviews: perQuestionReviews,
    ai_used: false,
  };
}
