/**
 * TalkVance Browser Pronunciation Engine v2 (Clean-Room Proprietary Engine)
 * Copyright (c) TalkVance. All Rights Reserved.
 *
 * Implements TalkVance's Articulatory-Feature Phonetic Distance, Needleman-Wunsch
 * global alignment, 16-language G2P/IPA engine, offline dictionary, phoneme-balanced
 * sentence sampler, prosody/fluency metrics, and acoustic framework analyzer.
 */
(function (global) {
  "use strict";

  const PUNCT_RE = /[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~«»“”‘’, –…।؟،。、！？]/g;
  const EDGE_PUNCT_RE = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;
  const KEEP_WORD_CHARS_RE = /[^\p{L}\p{N}'-]+/gu;
  const CJK_TOKEN_RE = /[\u4e00-\u9fff]|[A-Za-z0-9]+/g;
  const JA_TOKEN_RE = /[\u4e00-\u9fff]|[\u3040-\u309f]+|[\u30a0-\u30ff]+|[A-Za-z0-9]+/g;

  const sampleCache = new Map();
  let enIpaLexicon = null;
  let enIpaPromise = null;
  const offlinePackCache = new Map();
  const offlinePackPromises = new Map();
  let azWordAudioMap = null;
  let azWordAudioPromise = null;

  const OFFLINE_LANG_META = {
    en: { name: "English", targetLang: "id", targetName: "Indonesian" },
    de: { name: "German", targetLang: "en", targetName: "English" },
    az: { name: "Azerbaijani", targetLang: "en", targetName: "English" },
    id: { name: "Indonesian", targetLang: "en", targetName: "English" },
    es: { name: "Spanish", targetLang: "en", targetName: "English" },
    zh: { name: "Mandarin Chinese", targetLang: "en", targetName: "English" },
    tr: { name: "Turkish", targetLang: "en", targetName: "English" },
    it: { name: "Italian", targetLang: "en", targetName: "English" },
    ru: { name: "Russian", targetLang: "en", targetName: "English" },
    fr: { name: "French", targetLang: "en", targetName: "English" },
    hi: { name: "Hindi", targetLang: "en", targetName: "English" },
    ur: { name: "Urdu", targetLang: "en", targetName: "English" },
    ja: { name: "Japanese", targetLang: "en", targetName: "English" },
    ko: { name: "Korean", targetLang: "en", targetName: "English" },
    ar: { name: "Arabic", targetLang: "en", targetName: "English" },
    pt: { name: "Portuguese", targetLang: "en", targetName: "English" },
  };

  // =========================================================================
  // 1. Clean-Room Articulatory-Feature Distance & Needleman-Wunsch Alignment
  // =========================================================================
  const IPA_FEATURES = {
    i: [1,0,0,0,0], "ɪ": [1,0,1,0,0], y: [1,0,0,1,0], e: [1,0,1,0,0], "ɛ": [1,0,2,0,0],
    "æ": [1,0,3,0,0], "ø": [1,0,1,1,0], "œ": [1,0,2,1,0], "ɨ": [1,1,0,0,0], "ə": [1,1,2,0,0],
    "ɐ": [1,1,3,0,0], a: [1,1,3,0,0], "ɑ": [1,2,3,0,0], "ʌ": [1,2,2,0,0], u: [1,2,0,1,0],
    "ʊ": [1,2,1,1,0], "ɯ": [1,2,0,0,0], o: [1,2,1,1,0], "ɔ": [1,2,2,1,0],
    "ã": [1,1,3,0,1], "õ": [1,2,1,1,1], "ẽ": [1,0,1,0,1], "ĩ": [1,0,0,0,1], "ũ": [1,2,0,1,1],
    p: [0,0,0,0,0], b: [0,0,0,1,0], m: [0,0,4,1,1], f: [0,1,1,0,0], v: [0,1,1,1,0],
    "ʋ": [0,1,5,1,0], "θ": [0,2,1,0,0], "ð": [0,2,1,1,0], t: [0,3,0,0,0], d: [0,3,0,1,0],
    n: [0,3,4,1,1], s: [0,3,1,0,0], z: [0,3,1,1,0], r: [0,3,3,1,0], "ɾ": [0,3,3,1,0],
    l: [0,3,5,1,0], "ɹ": [0,3,5,1,0], "ʃ": [0,4,1,0,0], "ʒ": [0,4,1,1,0], "ʂ": [0,4,1,0,0],
    "ʐ": [0,4,1,1,0], "ɕ": [0,4,1,0,0], "ʑ": [0,4,1,1,0], "ɲ": [0,4,4,1,1], "ʎ": [0,4,5,1,0],
    j: [0,4,5,1,0], k: [0,5,0,0,0], "ɡ": [0,5,0,1,0], g: [0,5,0,1,0], "ŋ": [0,5,4,1,1],
    x: [0,5,1,0,0], "ɣ": [0,5,1,1,0], w: [0,5,5,1,0], q: [0,5,0,0,0], "ʁ": [0,5,1,1,0],
    h: [0,6,1,0,0], "ɦ": [0,6,1,1,0], "ʕ": [0,6,1,1,0], "ħ": [0,6,1,0,0],
  };

  const ARTICULATORY_TIPS = {
    "θ": "Place the tip of your tongue gently between your front teeth and blow soft air for /θ/ (as in 'think').",
    "ð": "Keep your tongue tip lightly between your teeth and turn on your voice for /ð/ (as in 'this').",
    "ɹ": "Curl the tip of your tongue slightly back without touching the roof of your mouth for English /ɹ/.",
    r: "Tap or trill the tip of your tongue lightly against the ridge behind your upper teeth for /r/.",
    "ʁ": "Release a gentle uvular friction at the back of the throat for French/Portuguese /ʁ/.",
    "ʃ": "Round your lips slightly and push smooth air across the middle of your tongue for /ʃ/ ('sh').",
    "ʒ": "Use the same lip shape as 'sh' while vibrating your vocal cords for /ʒ/.",
    "ɲ": "Press the middle of your tongue against the hard palate for nasal /ɲ/ (as in 'nh' / 'gn' / 'ñ').",
    "ʎ": "Touch the blade of your tongue to the palate and let air flow around the sides for /ʎ/ ('lh' / 'gli').",
    "ã": "Relax your soft palate so air resonates smoothly through your nose on nasal /ã/ without adding a hard 'ng'.",
    "õ": "Keep your lips rounded while letting air resonate through your nose for nasal /õ/.",
    y: "Say a crisp 'ee' with your tongue while rounding your lips tightly into an 'oo' shape for /y/.",
    "ø": "Say 'eh' with your tongue while rounding your lips forward for /ø/.",
    "ɨ": "Pull the center of your tongue slightly back while keeping your lips unrounded for /ɨ/ (ы).",
    x: "Narrow the passage between the back of your tongue and soft palate for crisp velar /x/.",
  };

  function phonemeSubCost(a, b) {
    if (a === b) return 0.0;
    const fa = IPA_FEATURES[a];
    const fb = IPA_FEATURES[b];
    if (!fa || !fb) return 0.85;
    if (fa[0] !== fb[0]) return 1.2;
    let diff = Math.min(0.45, Math.abs(fa[1] - fb[1]) * 0.16) + Math.min(0.40, Math.abs(fa[2] - fb[2]) * 0.16);
    if (fa[3] !== fb[3]) diff += 0.18;
    if (fa[4] !== fb[4]) diff += 0.22;
    return Math.min(1.0, Math.max(0.25, diff));
  }

  function articulatoryEditDistance(seq1, seq2) {
    const s1 = [...String(seq1 || "").replace(/[ˈˌːʲ\s]/g, "")];
    const s2 = [...String(seq2 || "").replace(/[ˈˌːʲ\s]/g, "")];
    const n = s1.length;
    const m = s2.length;
    if (n === 0) return m;
    if (m === 0) return n;
    let prev = new Float64Array(m + 1);
    let curr = new Float64Array(m + 1);
    for (let j = 0; j <= m; j++) prev[j] = j;
    for (let i = 1; i <= n; i++) {
      curr[0] = i;
      const ca = s1[i - 1];
      for (let j = 1; j <= m; j++) {
        const sub = prev[j - 1] + phonemeSubCost(ca, s2[j - 1]);
        const ins = curr[j - 1] + 0.9;
        const del = prev[j] + 0.9;
        curr[j] = sub <= ins && sub <= del ? sub : ins <= del ? ins : del;
      }
      const tmp = prev;
      prev = curr;
      curr = tmp;
    }
    return prev[m];
  }

  function phoneticSimilarity(ipaA, ipaB) {
    const a = String(ipaA || "").replace(/[ˈˌːʲ\s]/g, "");
    const b = String(ipaB || "").replace(/[ˈˌːʲ\s]/g, "");
    if (!a && !b) return 1.0;
    if (!a || !b) return 0.0;
    const dist = articulatoryEditDistance(a, b);
    const denom = Math.max([...a].length, [...b].length);
    return Math.max(0.0, 1.0 - dist / denom);
  }

  function alignWordSequences(targetWords, spokenWords, targetIpas, spokenIpas) {
    const n = targetWords.length;
    const m = spokenWords.length;
    if (n === 0) return { mappedWords: [], mappedIndices: [] };
    if (m === 0) return { mappedWords: targetWords.map(() => "-"), mappedIndices: targetWords.map(() => -1) };

    const gapTarget = -0.55;
    const gapSpoken = -0.35;
    const sim = Array.from({ length: n }, () => new Float64Array(m));
    for (let i = 0; i < n; i++) {
      const tw = targetWords[i].toLowerCase().replace(PUNCT_RE, "");
      const ti = targetIpas[i] || "";
      for (let j = 0; j < m; j++) {
        const sw = spokenWords[j].toLowerCase().replace(PUNCT_RE, "");
        const si = spokenIpas[j] || "";
        if (tw && tw === sw) {
          sim[i][j] = 1.0;
        } else {
          const blended = 0.72 * phoneticSimilarity(ti, si) + 0.28 * phoneticSimilarity(tw, sw);
          sim[i][j] = blended * 1.6 - 0.6;
        }
      }
    }

    const dp = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
    const bt = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1));
    for (let i = 1; i <= n; i++) { dp[i][0] = i * gapTarget; bt[i][0] = 1; }
    for (let j = 1; j <= m; j++) { dp[0][j] = j * gapSpoken; bt[0][j] = 2; }

    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        const diag = dp[i - 1][j - 1] + sim[i - 1][j - 1];
        const up = dp[i - 1][j] + gapTarget;
        const left = dp[i][j - 1] + gapSpoken;
        if (diag >= up && diag >= left) {
          dp[i][j] = diag; bt[i][j] = 0;
        } else if (up >= left) {
          dp[i][j] = up; bt[i][j] = 1;
        } else {
          dp[i][j] = left; bt[i][j] = 2;
        }
      }
    }

    const mappedWords = new Array(n).fill("-");
    const mappedIndices = new Array(n).fill(-1);
    let i = n, j = m;
    while (i > 0 || j > 0) {
      const move = bt[i][j];
      if (i > 0 && j > 0 && move === 0) {
        if (sim[i - 1][j - 1] > -0.45) {
          mappedWords[i - 1] = spokenWords[j - 1];
          mappedIndices[i - 1] = j - 1;
        }
        i--; j--;
      } else if (i > 0 && (j === 0 || move === 1)) {
        i--;
      } else {
        j--;
      }
    }
    return { mappedWords, mappedIndices };
  }

  function letterFlagsForWord(targetWord, targetIpa, spokenIpa, simScore) {
    const chars = [...String(targetWord || "")];
    if (!chars.length) return "";
    if (simScore >= 0.88) return "1".repeat(chars.length);
    if (simScore <= 0.15 || !spokenIpa) return "0".repeat(chars.length);
    const tIpa = [...String(targetIpa || "").replace(/[ˈˌːʲ\s]/g, "")];
    const sIpa = [...String(spokenIpa || "").replace(/[ˈˌːʲ\s]/g, "")];
    const nLet = chars.length;
    const nTi = Math.max(1, tIpa.length);
    let out = "";
    for (let idx = 0; idx < nLet; idx++) {
      const pi = Math.min(nTi - 1, Math.floor((idx * nTi) / nLet));
      const ch = tIpa[pi] || chars[idx].toLowerCase();
      const winStart = Math.max(0, Math.floor((pi * sIpa.length) / nTi) - 2);
      const winEnd = Math.min(sIpa.length, winStart + 5);
      let best = 1.0;
      for (let k = winStart; k < winEnd; k++) {
        const c = phonemeSubCost(ch, sIpa[k]);
        if (c < best) best = c;
      }
      out += best <= 0.40 ? "1" : "0";
    }
    return out;
  }

  // =========================================================================
  // 2. Multi-Language Grapheme-to-Phoneme (IPA) Engine
  // =========================================================================
  async function ensureEnIpaLexicon() {
    if (enIpaLexicon) return enIpaLexicon;
    if (!enIpaPromise) {
      enIpaPromise = fetch("/data/en_ipa_lexicon.json")
        .then((r) => (r.ok ? r.json() : {}))
        .then((d) => {
          enIpaLexicon = d || {};
          return enIpaLexicon;
        })
        .catch(() => {
          enIpaLexicon = {};
          return enIpaLexicon;
        });
    }
    return enIpaPromise;
  }

  function azWordToIpa(word) {
    const map = {
      a: "ɑ", b: "b", c: "dʒ", ç: "tʃ", d: "d", e: "e", ə: "æ", f: "f",
      g: "ɟ", ğ: "ɣ", h: "h", x: "x", ı: "ɯ", i: "i", j: "ʒ", k: "c",
      q: "ɡ", l: "l", m: "m", n: "n", o: "o", ö: "œ", p: "p", r: "ɾ",
      s: "s", ş: "ʃ", t: "t", u: "u", ü: "y", v: "v", y: "j", z: "z",
    };
    const low = word.replace(/\u0130/g, "i").toLowerCase().replace(/\u0307/g, "");
    let out = "";
    for (const ch of low) out += map[ch] || ch;
    return out;
  }

  function idWordToIpa(word) {
    let s = word.toLowerCase();
    s = s.replace(/ng/g, "ŋ").replace(/ny/g, "ɲ").replace(/sy/g, "ʃ").replace(/kh/g, "x");
    const map = { c: "tʃ", j: "dʒ", y: "j", r: "r", g: "ɡ" };
    return s.replace(/[cjyrg]/g, (c) => map[c] || c);
  }

  function esWordToIpa(word) {
    let s = word.toLowerCase();
    s = s.replace(/ch/g, "tʃ").replace(/ll/g, "ʝ").replace(/rr/g, "r").replace(/qu(?=[eiéí])/g, "k");
    s = s.replace(/c(?=[eiéí])/g, "s").replace(/g(?=[eiéí])/g, "x").replace(/h/g, "");
    const map = { j: "x", ñ: "ɲ", v: "b", z: "s", y: "ʝ", á: "a", é: "e", í: "i", ó: "o", ú: "u" };
    return s.replace(/[jñvzyáéíóú]/g, (c) => map[c] || c);
  }

  function deWordToIpa(word) {
    let s = word.toLowerCase();
    s = s
      .replace(/sch/g, "ʃ")
      .replace(/ch/g, "ç")
      .replace(/ck/g, "k")
      .replace(/ie/g, "iː")
      .replace(/ei|ai/g, "aɪ")
      .replace(/eu|äu/g, "ɔʏ")
      .replace(/au/g, "aʊ")
      .replace(/ng/g, "ŋ")
      .replace(/ß/g, "s")
      .replace(/ä/g, "ɛ")
      .replace(/ö/g, "ø")
      .replace(/ü/g, "y")
      .replace(/j/g, "j")
      .replace(/w/g, "v")
      .replace(/z/g, "ts");
    return s;
  }

  const EN_IPA_OVERRIDES = {
    us: "ʌs", "it's": "ɪts", "i'm": "aɪm", "don't": "doʊnt", "doesn't": "ˈdʌzənt",
    "can't": "kænt", "won't": "woʊnt", "we're": "wɪr", "they're": "ðɛr",
    "you're": "jʊr", "he's": "hiz", "she's": "ʃiz", "that's": "ðæts",
    "what's": "wʌts", "let's": "lɛts", "i've": "aɪv", "i'll": "aɪl",
  };

  function enWordToIpaFallback(word) {
    let s = word.toLowerCase().replace(/[^a-z']/g, "").replace(/^'+|'+$/g, "");
    if (!s) return "";
    if (EN_IPA_OVERRIDES[s]) return EN_IPA_OVERRIDES[s];
    if (enIpaLexicon && enIpaLexicon[s]) return enIpaLexicon[s];
    // Try stripping common suffixes
    if (s.endsWith("s") && enIpaLexicon?.[s.slice(0, -1)]) return enIpaLexicon[s.slice(0, -1)] + "z";
    if (s.endsWith("ed") && enIpaLexicon?.[s.slice(0, -2)]) return enIpaLexicon[s.slice(0, -2)] + "d";
    if (s.endsWith("ing") && enIpaLexicon?.[s.slice(0, -3)]) return enIpaLexicon[s.slice(0, -3)] + "ɪŋ";
    return s
      .replace(/tion$/g, "ʃən")
      .replace(/th/g, "θ")
      .replace(/sh/g, "ʃ")
      .replace(/ch/g, "tʃ")
      .replace(/ng/g, "ŋ")
      .replace(/ph/g, "f")
      .replace(/ee|ea/g, "i")
      .replace(/oo/g, "u")
      .replace(/ou|ow/g, "aʊ")
      .replace(/ai|ay/g, "eɪ")
      .replace(/ck/g, "k")
      .replace(/c(?=[eiy])/g, "s")
      .replace(/c/g, "k");
  }

  function trWordToIpa(word) {
    const map = {
      a: "a", b: "b", c: "dʒ", ç: "tʃ", d: "d", e: "e", f: "f", g: "ɡ",
      ğ: "ː", h: "h", ı: "ɯ", i: "i", j: "ʒ", k: "k", l: "l", m: "m",
      n: "n", o: "o", ö: "ø", p: "p", r: "ɾ", s: "s", ş: "ʃ", t: "t",
      u: "u", ü: "y", v: "v", y: "j", z: "z",
    };
    const low = word.replace(/\u0130/g, "i").toLowerCase().replace(/\u0307/g, "");
    let out = "";
    for (const ch of low) out += map[ch] || ch;
    return out;
  }

  function itWordToIpa(word) {
    let s = word.toLowerCase();
    s = s
      .replace(/gli(?=[aeiouàèéìòù])/g, "ʎ")
      .replace(/gn/g, "ɲ")
      .replace(/sc(?=[eièéì])/g, "ʃ")
      .replace(/ch/g, "k")
      .replace(/gh/g, "ɡ")
      .replace(/c(?=[eièéì])/g, "tʃ")
      .replace(/g(?=[eièéì])/g, "dʒ")
      .replace(/qu/g, "kw")
      .replace(/z/g, "ts")
      .replace(/h/g, "");
    return s;
  }

  function ruWordToIpa(word) {
    const map = {
      а: "a", б: "b", в: "v", г: "ɡ", д: "d", е: "je", ё: "jo", ж: "ʐ",
      з: "z", и: "i", й: "j", к: "k", л: "l", м: "m", н: "n", о: "o",
      п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "x", ц: "ts",
      ч: "tɕ", ш: "ʂ", щ: "ɕː", ъ: "", ы: "ɨ", ь: "ʲ", э: "e", ю: "ju", я: "ja",
    };
    const low = word.toLowerCase();
    let out = "";
    for (const ch of low) out += map[ch] !== undefined ? map[ch] : ch;
    return out;
  }

  function frWordToIpa(word) {
    let s = word.toLowerCase();
    s = s
      .replace(/eaux?$/g, "o")
      .replace(/eau/g, "o")
      .replace(/aux?$/g, "o")
      .replace(/au/g, "o")
      .replace(/ou|où/g, "u")
      .replace(/oi/g, "wa")
      .replace(/ch/g, "ʃ")
      .replace(/gn/g, "ɲ")
      .replace(/ph/g, "f")
      .replace(/qu/g, "k")
      .replace(/ai|ei|è|ê/g, "ɛ")
      .replace(/é/g, "e")
      .replace(/ç|c(?=[eiy])/g, "s")
      .replace(/g(?=[eiy])/g, "ʒ")
      .replace(/j/g, "ʒ")
      .replace(/u/g, "y")
      .replace(/r/g, "ʁ")
      .replace(/h/g, "");
    if (s.length > 2) s = s.replace(/[estdxz]$/, "");
    return s;
  }

  function hiWordToIpa(word) {
    const cons = {
      क: "k", ख: "kʰ", ग: "ɡ", घ: "ɡʱ", ङ: "ŋ", च: "tʃ", छ: "tʃʰ", ज: "dʒ", झ: "dʒʱ", ञ: "ɲ",
      ट: "ʈ", ठ: "ʈʰ", ड: "ɖ", ढ: "ɖʱ", ण: "ɳ", त: "t̪", थ: "t̪ʰ", द: "d̪", ध: "d̪ʱ", न: "n",
      प: "p", फ: "pʰ", ब: "b", भ: "bʱ", म: "m", य: "j", र: "ɾ", ल: "l", व: "ʋ", श: "ʃ",
      ष: "ʂ", स: "s", ह: "ɦ", ड़: "ɽ", ढ़: "ɽʱ",
    };
    const vowels = {
      अ: "ə", आ: "aː", इ: "ɪ", ई: "iː", उ: "ʊ", ऊ: "uː", ऋ: "ɾɪ", ए: "eː", ऐ: "ɛː", ओ: "oː", औ: "ɔː",
    };
    const matras = {
      "ा": "aː", "ि": "ɪ", "ी": "iː", "ु": "ʊ", "ू": "uː", "ृ": "ɾɪ", "े": "eː", "ै": "ɛː", "ो": "oː", "ौ": "ɔː",
      "ं": "̃", "ँ": "̃", "ः": "h", "्": "",
    };
    const chars = [...word];
    let out = "";
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (cons[ch]) {
        const next = chars[i + 1];
        if (next === "्") {
          out += cons[ch];
          i++;
        } else if (next && matras[next] !== undefined) {
          out += cons[ch] + matras[next];
          i++;
        } else {
          out += cons[ch] + (i === chars.length - 1 ? "" : "ə");
        }
      } else if (vowels[ch]) {
        out += vowels[ch];
      } else if (matras[ch] !== undefined) {
        out += matras[ch];
      } else {
        out += ch;
      }
    }
    return out;
  }

  function urWordToIpa(word) {
    const map = {
      ا: "ɑː", آ: "ɑː", ب: "b", پ: "p", ت: "t̪", ٹ: "ʈ", ث: "s", ج: "dʒ", چ: "tʃ",
      ح: "h", خ: "x", د: "d̪", ڈ: "ɖ", ذ: "z", ر: "ɾ", ڑ: "ɽ", ز: "z", ژ: "ʒ",
      س: "s", ش: "ʃ", ص: "s", ض: "z", ط: "t̪", ظ: "z", ع: "ʔ", غ: "ɣ", ف: "f",
      ق: "q", ک: "k", گ: "ɡ", ل: "l", م: "m", ن: "n", ں: "̃", و: "oː", ہ: "ɦ",
      ھ: "ʰ", ء: "ʔ", ی: "iː", ے: "eː",
    };
    let out = "";
    for (const ch of word) out += map[ch] !== undefined ? map[ch] : ch;
    return out;
  }

  function jaWordToIpa(word) {
    const di = {
      きゃ: "kʲa", きゅ: "kʲɯ", きょ: "kʲo", しゃ: "ɕa", しゅ: "ɕɯ", しょ: "ɕo",
      ちゃ: "tɕa", ちゅ: "tɕɯ", ちょ: "tɕo", にゃ: "ɲa", にゅ: "ɲɯ", にょ: "ɲo",
      ひゃ: "ça", ひゅ: "çɯ", ひょ: "ço", みゃ: "mʲa", みゅ: "mʲɯ", みょ: "mʲo",
      りゃ: "ɾʲa", りゅ: "ɾʲɯ", りょ: "ɾʲo", ぎゃ: "ɡʲa", ぎゅ: "ɡʲɯ", ぎょ: "ɡʲo",
      じゃ: "dʑa", じゅ: "dʑɯ", じょ: "dʑo", びゃ: "bʲa", びゅ: "bʲɯ", びょ: "bʲo",
      ぴゃ: "pʲa", ぴゅ: "pʲɯ", ぴょ: "pʲo",
    };
    const mono = {
      あ: "a", い: "i", う: "ɯ", え: "e", お: "o",
      か: "ka", き: "ki", く: "kɯ", け: "ke", こ: "ko",
      さ: "sa", し: "ɕi", す: "sɯ", せ: "se", そ: "so",
      た: "ta", ち: "tɕi", つ: "tsɯ", て: "te", と: "to",
      な: "na", に: "ɲi", ぬ: "nɯ", ね: "ne", の: "no",
      は: "ha", ひ: "çi", ふ: "ɸɯ", へ: "he", ほ: "ho",
      ま: "ma", み: "mi", む: "mɯ", め: "me", も: "mo",
      や: "ja", ゆ: "jɯ", よ: "jo",
      ら: "ɾa", り: "ɾi", る: "ɾɯ", れ: "ɾe", ろ: "ɾo",
      わ: "ɰa", を: "o", ん: "ɴ",
      が: "ɡa", ぎ: "ɡi", ぐ: "ɡɯ", げ: "ɡe", ご: "ɡo",
      ざ: "za", じ: "dʑi", ず: "zɯ", ぜ: "ze", ぞ: "zo",
      だ: "da", ぢ: "dʑi", づ: "zɯ", で: "de", ど: "do",
      ば: "ba", び: "bi", ぶ: "bɯ", べ: "be", ぼ: "bo",
      ぱ: "pa", ぴ: "pi", ぷ: "pɯ", ぺ: "pe", ぽ: "po",
      っ: "ʔ", ー: "ː",
    };
    // Convert Katakana to Hiragana
    let hira = "";
    for (const ch of word) {
      const code = ch.charCodeAt(0);
      hira += code >= 0x30a1 && code <= 0x30f6 ? String.fromCharCode(code - 0x60) : ch;
    }
    let out = "";
    for (let i = 0; i < hira.length; i++) {
      const pair = hira.slice(i, i + 2);
      if (di[pair]) {
        out += di[pair];
        i++;
      } else if (mono[hira[i]]) {
        out += mono[hira[i]];
      } else {
        out += hira[i];
      }
    }
    return out;
  }

  function koWordToIpa(word) {
    const L = ["k", "k͈", "n", "t", "t͈", "ɾ", "m", "p", "p͈", "s", "s͈", "", "tɕ", "tɕ͈", "tɕʰ", "kʰ", "tʰ", "pʰ", "h"];
    const V = ["a", "ɛ", "ja", "jɛ", "ʌ", "e", "jʌ", "je", "o", "wa", "wɛ", "ø", "jo", "u", "wʌ", "we", "wi", "ju", "ɯ", "ɰi", "i"];
    const T = ["", "k̚", "k̚", "k̚", "n", "n", "n", "t̚", "l", "k̚", "m", "p̚", "l", "l", "p̚", "l", "m", "p̚", "p̚", "t̚", "t̚", "ŋ", "t̚", "t̚", "k̚", "t̚", "p̚", "t̚"];
    let out = "";
    for (const ch of word) {
      const code = ch.charCodeAt(0);
      if (code >= 0xac00 && code <= 0xd7a3) {
        const sIdx = code - 0xac00;
        const lIdx = Math.floor(sIdx / 588);
        const vIdx = Math.floor((sIdx % 588) / 28);
        const tIdx = sIdx % 28;
        out += L[lIdx] + V[vIdx] + T[tIdx];
      } else {
        out += ch;
      }
    }
    return out;
  }

  function convertWordToIpa(word, lang, zhMap = null) {
    if (!word || word === "-") return "-";
    const clean = word.replace(EDGE_PUNCT_RE, "");
    if (!clean) return word;
    if (lang === "en") return enWordToIpaFallback(clean);
    if (lang === "az") return azWordToIpa(clean);
    if (lang === "id") return idWordToIpa(clean);
    if (lang === "es") return esWordToIpa(clean);
    if (lang === "de") return deWordToIpa(clean);
    if (lang === "tr") return trWordToIpa(clean);
    if (lang === "it") return itWordToIpa(clean);
    if (lang === "ru") return ruWordToIpa(clean);
    if (lang === "fr") return frWordToIpa(clean);
    if (lang === "hi") return hiWordToIpa(clean);
    if (lang === "ur") return urWordToIpa(clean);
    if (lang === "ja") return jaWordToIpa(clean);
    if (lang === "ko") return koWordToIpa(clean);
    if (lang === "ar") return arWordToIpa(clean);
    if (lang === "pt") return ptWordToIpa(clean);
    if (lang === "zh") {
      if (zhMap && zhMap[clean]) return zhMap[clean];
      return [...clean].map((c) => (zhMap && zhMap[c]) || c).join(" ");
    }
    return clean;
  }

  const AR_IPA_MAP = {
    "ا": "aː", "أ": "ʔa", "إ": "ʔi", "آ": "ʔaː", "ب": "b", "ت": "t", "ث": "θ",
    "ج": "dʒ", "ح": "ħ", "خ": "x", "د": "d", "ذ": "ð", "ر": "r", "ز": "z",
    "س": "s", "ش": "ʃ", "ص": "sˤ", "ض": "dˤ", "ط": "tˤ", "ظ": "ðˤ", "ع": "ʕ",
    "غ": "ɣ", "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n",
    "ه": "h", "ة": "a", "و": "uː", "ي": "iː", "ى": "aː", "ئ": "ʔ", "ؤ": "ʔ",
    "ء": "ʔ", "َ": "a", "ِ": "i", "ُ": "u", "ً": "an", "ٍ": "in", "ٌ": "un", "ّ": "ː",
  };
  function arWordToIpa(word) {
    return [...String(word || "")].map((c) => AR_IPA_MAP[c] || "").join("");
  }

  function ptWordToIpa(word) {
    let s = String(word || "").toLowerCase();
    s = s
      .replace(/ção$/g, "sãw")
      .replace(/ções$/g, "sõjs")
      .replace(/ão/g, "ãw")
      .replace(/ões/g, "õjs")
      .replace(/õe/g, "õj")
      .replace(/ãe/g, "ãj")
      .replace(/lh/g, "ʎ")
      .replace(/nh/g, "ɲ")
      .replace(/ch/g, "ʃ")
      .replace(/qu(?=[eiéêí])/g, "k")
      .replace(/gu(?=[eiéêí])/g, "ɡ")
      .replace(/rr|^r/g, "ʁ")
      .replace(/ss/g, "s")
      .replace(/([aeiouáéíóúâêôãõ])s([aeiouáéíóúâêôãõ])/g, "$1z$2")
      .replace(/ç|c(?=[eiéêí])/g, "s")
      .replace(/c/g, "k")
      .replace(/g(?=[eiéêí])|j/g, "ʒ")
      .replace(/x/g, "ʃ")
      .replace(/h/g, "")
      .replace(/l$/g, "w")
      .replace(/[áà]/g, "a")
      .replace(/â/g, "ɐ")
      .replace(/é/g, "ɛ")
      .replace(/ê/g, "e")
      .replace(/í/g, "i")
      .replace(/ó/g, "ɔ")
      .replace(/ô/g, "o")
      .replace(/ú/g, "u")
      .replace(/r/g, "ɾ");
    return s;
  }

  function tokenize(text, lang) {
    const clean = String(text || "").trim();
    if (!clean) return [];
    if (lang === "zh") return clean.match(CJK_TOKEN_RE) || [];
    if (lang === "ja") return clean.match(JA_TOKEN_RE) || [];
    return clean.split(/\s+/);
  }

  // =========================================================================
  // 3. Static Sample Packs & Offline Azerbaijani Dictionary
  // =========================================================================
  async function loadSamplePack(lang) {
    const l = (lang || "en").toLowerCase();
    if (sampleCache.has(l)) return sampleCache.get(l);
    const res = await fetch(`/data/samples_${l}.json`);
    if (!res.ok) throw new Error(`Missing samples pack for ${l}`);
    const data = await res.json();
    sampleCache.set(l, data);
    return data;
  }

  function cleanToken(tok) {
    return String(tok || "")
      .replace(/\u0130/g, "i")
      .toLowerCase()
      .replace(/\u0307/g, "")
      .replace(EDGE_PUNCT_RE, "");
  }

  function normSentence(text) {
    return String(text || "")
      .trim()
      .replace(/\s+/g, " ")
      .replace(/\u0130/g, "i")
      .toLowerCase()
      .replace(/\u0307/g, "");
  }

  async function ensureOfflinePack(lang) {
    const l = (lang || "en").toLowerCase();
    if (offlinePackCache.has(l)) return offlinePackCache.get(l);
    if (!OFFLINE_LANG_META[l]) return null;
    if (!offlinePackPromises.has(l)) {
      const meta = OFFLINE_LANG_META[l];
      const fetches = [
        fetch(`/data/offline_${l}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ];
      if (l === "az") {
        fetches.push(fetch("/data/stories_az.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
      }
      const p = Promise.all(fetches).then(([offRaw, storiesRaw]) => {
        if (!offRaw) {
          offlinePackCache.set(l, null);
          return null;
        }
        const sentences = {};
        const lexicon = {};
        const rawSentences = offRaw.sentences || {};
        for (const [orig, entry] of Object.entries(rawSentences)) {
          const nk = normSentence(orig);
          if (typeof entry === "string") {
            sentences[nk] = { trans: entry, words: [] };
          } else if (entry && typeof entry === "object") {
            const trans = entry.trans || entry.en || entry.id || "";
            sentences[nk] = { trans, words: entry.words || [] };
            for (const w of entry.words || []) {
              const k = cleanToken(w.word);
              if (k && !lexicon[k]) {
                lexicon[k] = { meaning: w.meaning || "", note: w.note || "" };
              }
            }
          }
        }
        const rawLex = offRaw.lexicon || {};
        for (const [wordKey, info] of Object.entries(rawLex)) {
          const k = cleanToken(wordKey);
          if (!k || lexicon[k]) continue;
          if (typeof info === "string") {
            lexicon[k] = { meaning: info, note: "" };
          } else if (info && typeof info === "object") {
            lexicon[k] = { meaning: info.meaning || "", note: info.note || "" };
          }
        }
        if (storiesRaw && storiesRaw.lexicon) {
          for (const [wordKey, info] of Object.entries(storiesRaw.lexicon)) {
            const k = cleanToken(wordKey);
            if (k && !lexicon[k]) {
              lexicon[k] = { meaning: info.meaning || "", note: info.note || "" };
            }
          }
        }
        const pack = {
          language: l,
          language_name: offRaw.language_name || meta.name,
          target_lang: offRaw.target_lang || meta.targetLang,
          target_lang_name: offRaw.target_lang_name || meta.targetName,
          sentences,
          lexicon,
        };
        offlinePackCache.set(l, pack);
        return pack;
      });
      offlinePackPromises.set(l, p);
    }
    return offlinePackPromises.get(l);
  }

  async function ensureAzOfflinePack() {
    return ensureOfflinePack("az");
  }

  async function getOfflineTranslation(text, language) {
    const lang = (language || "en").toLowerCase();
    const pack = await ensureOfflinePack(lang);
    if (!pack) {
      return {
        available: false,
        language: lang,
        target_lang: lang === "en" ? "id" : "en",
        target_lang_name: lang === "en" ? "Indonesian" : "English",
        translation: "",
        english: "",
        words: [],
      };
    }

    const cleanText = String(text || "").trim();
    if (!cleanText) {
      return {
        available: true,
        language: lang,
        language_name: pack.language_name,
        target_lang: pack.target_lang,
        target_lang_name: pack.target_lang_name,
        translation: "",
        english: "",
        words: [],
      };
    }

    const exact = pack.sentences[normSentence(cleanText)] || null;
    const sentMap = {};
    if (exact && Array.isArray(exact.words)) {
      for (const item of exact.words) {
        const k = cleanToken(item.word);
        if (k) sentMap[k] = item;
      }
    }

    const tokens = tokenize(cleanText, lang);
    const words = [];
    const glossParts = [];
    for (const tok of tokens) {
      const key = cleanToken(tok);
      let info = sentMap[key] || pack.lexicon[key] || null;
      if (!info && key.includes("-")) {
        const parts = key.split("-").filter(Boolean);
        const pMeanings = parts.map((p) => pack.lexicon[p]?.meaning).filter(Boolean);
        if (pMeanings.length) info = { meaning: pMeanings.join(" + "), note: "compound" };
      }
      const meaning = info?.meaning || "";
      const note = info?.note || "";
      glossParts.push(meaning ? meaning.split("/")[0].trim() : tok);
      words.push({ word: tok, clean: key, meaning, note });
    }

    const translation =
      exact && exact.trans
        ? exact.trans
        : words.some((w) => w.meaning)
        ? `${glossParts.join(" ")} (word-by-word gloss)`
        : "";

    return {
      available: true,
      exact_match: Boolean(exact && exact.trans),
      language: lang,
      language_name: pack.language_name,
      target_lang: pack.target_lang,
      target_lang_name: pack.target_lang_name,
      translation,
      english: translation,
      words,
    };
  }

  const sampleDecks = new Map(); // key: `${lang}:${cat}` -> shuffled queue of indices
  const lastSampleText = new Map(); // key: `${lang}:${cat}` -> last served text

  function shuffleIndicesPhonemeBalanced(bucket) {
    // Fisher-Yates shuffle, then greedily promote early cards that maximize unique IPA phoneme coverage
    const idxs = bucket.map((_, i) => i);
    for (let i = idxs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = idxs[i];
      idxs[i] = idxs[j];
      idxs[j] = tmp;
    }
    if (idxs.length <= 6) return idxs;

    const seenPhones = new Set();
    const ordered = [];
    const remaining = idxs.slice();
    const frontCount = Math.min(24, remaining.length);

    for (let step = 0; step < frontCount; step++) {
      let bestPos = 0;
      let bestGain = -1;
      const scanLimit = Math.min(remaining.length, 30);
      for (let k = 0; k < scanLimit; k++) {
        const ipa = String(bucket[remaining[k]]?.ipa || "").replace(/[\sˈˌ.,!?;:'"()-]/g, "");
        let gain = 0;
        const localSeen = new Set();
        for (const ch of ipa) {
          if (!seenPhones.has(ch) && !localSeen.has(ch)) {
            localSeen.add(ch);
            gain++;
          }
        }
        if (gain > bestGain) {
          bestGain = gain;
          bestPos = k;
        }
      }
      const pickedIdx = remaining.splice(bestPos, 1)[0];
      ordered.push(pickedIdx);
      const ipa = String(bucket[pickedIdx]?.ipa || "").replace(/[\sˈˌ.,!?;:'"()-]/g, "");
      for (const ch of ipa) seenPhones.add(ch);
    }
    return ordered.concat(remaining);
  }

  async function getNextSample(language, category) {
    const lang = (language || "en").toLowerCase();
    const cat = parseInt(category, 10) || 0;

    // Fetch sample pack & offline translation dictionary in parallel (2x faster language switching)
    const [pack] = await Promise.all([
      loadSamplePack(lang),
      ensureOfflinePack(lang),
      lang === "en" ? ensureEnIpaLexicon() : Promise.resolve(),
    ]);

    const all = pack.samples || [];
    let bucket = cat === 0 ? all : all.filter((s) => s.cat === cat);
    if (!bucket.length) {
      bucket = cat === 3 ? all.filter((s) => s.cat === 2) : [];
      if (!bucket.length) bucket = all;
    }

    const deckKey = `${lang}:${cat}:${bucket.length}`;
    let deck = sampleDecks.get(deckKey);
    if (!deck || deck.length === 0) {
      deck = shuffleIndicesPhonemeBalanced(bucket);
      const prevText = lastSampleText.get(deckKey);
      if (deck.length > 1 && prevText && bucket[deck[0]]?.text === prevText) {
        deck.push(deck.shift());
      }
      sampleDecks.set(deckKey, deck);
    }

    const chosenIdx = deck.shift();
    const chosen = bucket[chosenIdx] || { text: "Hello world.", ipa: "" };
    lastSampleText.set(deckKey, chosen.text);
    const offlineTrans = await getOfflineTranslation(chosen.text, lang);

    return {
      real_transcript: [chosen.text],
      ipa_transcript: chosen.ipa || "",
      audio_url: chosen.audio || null,
      transcript_translation: "",
      offline_translation: offlineTrans,
    };
  }

  // =========================================================================
  // 4. Groq Whisper Proxy Call + Full Client-Side Phonetic Scoring
  // =========================================================================
  async function ensureAzWordAudioMap() {
    if (azWordAudioMap) return azWordAudioMap;
    if (!azWordAudioPromise) {
      azWordAudioPromise = fetch("/data/az_word_audio.json")
        .then((r) => (r.ok ? r.json() : {}))
        .then((d) => {
          azWordAudioMap = d || {};
          return azWordAudioMap;
        })
        .catch(() => {
          azWordAudioMap = {};
          return azWordAudioMap;
        });
    }
    return azWordAudioPromise;
  }

  function getWordAudioUrlSync(word, language) {
    const clean = String(word || "").trim().replace(EDGE_PUNCT_RE, "");
    if (!clean) return null;
    const lang = (language || "en").toLowerCase();
    if (lang === "az" && azWordAudioMap) {
      const key = cleanToken(clean);
      if (azWordAudioMap[key]) return azWordAudioMap[key];
    }
    return `/api/tts?text=${encodeURIComponent(clean)}&lang=${encodeURIComponent(lang)}`;
  }

  async function getWordAudioUrl(word, language) {
    const clean = String(word || "").trim().replace(EDGE_PUNCT_RE, "");
    if (!clean) return null;
    const lang = (language || "en").toLowerCase();
    if (lang === "az") {
      const map = await ensureAzWordAudioMap();
      const key = cleanToken(clean);
      if (map[key]) return map[key];
    }
    return `/api/tts?text=${encodeURIComponent(clean)}&lang=${encodeURIComponent(lang)}`;
  }

  async function transcribeAudio(audioBlob, language, mode = "words", opts = {}) {
    const form = new FormData();
    const mime = audioBlob.type || "audio/webm";
    const ext = mime.includes("mp4") ? "mp4" : mime.includes("wav") ? "wav" : mime.includes("ogg") ? "ogg" : "webm";
    form.append("audio", audioBlob, `recording.${ext}`);
    form.append("language", language || "en");
    form.append("mode", mode || "words");
    if (opts && opts.dualDetect) {
      form.append("dual_detect", "true");
      if (opts.nativeLang) form.append("native_lang", opts.nativeLang);
    }
    if (opts && opts.contextPrompt) {
      form.append("context_prompt", String(opts.contextPrompt).slice(0, 360));
    }

    const res = await fetch("/api/transcribe", { method: "POST", body: form });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Transcription failed (${res.status})`);
    }
    return data;
  }

  async function evaluatePronunciation(realText, asrResult, language) {
    const lang = (language || "en").toLowerCase();
    if (lang === "en") await ensureEnIpaLexicon();
    const zhMap = lang === "zh" ? (await loadSamplePack("zh")).char_pinyin || {} : null;

    const recordingTranscript = String(asrResult.text || "").trim();
    const wordsReal = tokenize(realText, lang);
    const wordsEstimated = tokenize(recordingTranscript, lang);
    const rawWords = Array.isArray(asrResult.words) ? asrResult.words : [];

    // Build per-estimated-word start/end timestamps in seconds
    let estStarts = [];
    let estEnds = [];
    if (rawWords.length === wordsEstimated.length && rawWords.length > 0) {
      estStarts = rawWords.map((w) => Math.max(0, (w.start || 0) - 0.05));
      estEnds = rawWords.map((w) => (w.end || (w.start || 0) + 0.4) + 0.05);
    } else if (wordsEstimated.length > 0) {
      const totalDur = Math.max(1.0, Number(asrResult.duration || 0) || wordsEstimated.length * 0.45);
      const step = totalDur / wordsEstimated.length;
      estStarts = wordsEstimated.map((_, idx) => Math.max(0, idx * step - 0.05));
      estEnds = wordsEstimated.map((_, idx) => (idx + 1) * step + 0.05);
    }

    const realIpaList = wordsReal.map((w) => convertWordToIpa(w, lang, zhMap));
    const estIpaList = wordsEstimated.map((w) => convertWordToIpa(w, lang, zhMap));
    const { mappedWords, mappedIndices } = alignWordSequences(wordsReal, wordsEstimated, realIpaList, estIpaList);

    const matchedIpaList = [];
    const startTimes = [];
    const endTimes = [];
    const categories = [];
    const letterFlags = [];
    const wordScores = [];
    const weakCounts = {};

    for (let i = 0; i < wordsReal.length; i++) {
      const realW = wordsReal[i];
      const estW = mappedWords[i] || "-";
      const estIdx = mappedIndices[i];
      const rIpa = realIpaList[i];
      const mIpa = estIdx >= 0 && estIdx < estIpaList.length ? estIpaList[estIdx] : "-";
      matchedIpaList.push(mIpa || "-");

      if (estIdx >= 0 && estIdx < estStarts.length) {
        startTimes.push(estStarts[estIdx].toFixed(3));
        endTimes.push(estEnds[estIdx].toFixed(3));
      } else {
        startTimes.push("0.0");
        endTimes.push("0.0");
      }

      const sim = estW === "-" ? 0.0 : phoneticSimilarity(rIpa, mIpa);
      wordScores.push(sim);

      if (sim >= 0.80) {
        categories.push(0);
      } else if (sim >= 0.50) {
        categories.push(1);
      } else {
        categories.push(2);
        for (const ch of [...String(rIpa || "").replace(/[ˈˌːʲ\s]/g, "")]) {
          if (ARTICULATORY_TIPS[ch]) weakCounts[ch] = (weakCounts[ch] || 0) + 1;
        }
      }

      const rClean = realW.toLowerCase().replace(KEEP_WORD_CHARS_RE, "") || realW.toLowerCase();
      letterFlags.push(letterFlagsForWord(rClean, rIpa, mIpa === "-" ? "" : mIpa, sim));
    }

    const phoneticScore = Math.round(
      (wordScores.reduce((a, b) => a + b, 0) / Math.max(1, wordScores.length)) * 100
    );
    const totalDur = Math.max(0.6, Number(asrResult.duration || 0) || (estEnds.length ? estEnds[estEnds.length - 1] : wordsEstimated.length * 0.45));
    const wpm = wordsEstimated.length > 0 ? Math.round((wordsEstimated.length / totalDur) * 60) : 0;
    const paceScore = wpm >= 75 && wpm <= 185 ? 100 : Math.max(55, 100 - Math.abs(wpm - 125) * 0.45);
    const fluencyScore = wordsEstimated.length > 0 ? Math.round(paceScore) : 0;
    const overallAcc = wordsEstimated.length > 0
      ? Math.max(0, Math.min(100, Math.round(0.86 * phoneticScore + 0.14 * fluencyScore)))
      : 0;

    const weakPhonemes = Object.entries(weakCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([p]) => p);

    let coachingTip = "";
    if (overallAcc >= 90) {
      coachingTip = `Crisp articulation at ${wpm} WPM! Try shadowing at 1.1x speed to lock in natural rhythm.`;
    } else if (weakPhonemes.length) {
      coachingTip = ARTICULATORY_TIPS[weakPhonemes[0]];
    } else if (overallAcc >= 70) {
      coachingTip = "Good clarity overall! Tap any amber or red word below to hear the target sound and repeat it slowly.";
    } else {
      coachingTip = "Speak a little closer to the mic and break longer words into clear syllables before linking them.";
    }

    return {
      engine: "talkvance-v2-proprietary",
      real_transcript: recordingTranscript,
      ipa_transcript: estIpaList.join(" "),
      pronunciation_accuracy: String(overallAcc),
      real_transcripts: wordsReal.join(" "),
      matched_transcripts: mappedWords.join(" "),
      real_transcripts_ipa: realIpaList.join(" "),
      matched_transcripts_ipa: matchedIpaList.join(" "),
      pair_accuracy_category: categories.join(" "),
      start_time: startTimes.join(" "),
      end_time: endTimes.join(" "),
      is_letter_correct_all_words: letterFlags.join(" ") + (letterFlags.length ? " " : ""),
      speaking_wpm: wpm,
      phonetic_score: phoneticScore,
      fluency_score: fluencyScore,
      audio_duration_sec: Number(totalDur.toFixed(2)),
      coaching_tip: coachingTip,
      weak_phonemes: weakPhonemes,
    };
  }

  // =========================================================================
  // 5. Client-Side Acoustic Pause Detector & Frameworks Analyzer
  // =========================================================================
  const FILLERS = new Set(["um", "uh", "er", "ah", "like", "actually", "basically", "literally", "so", "right", "anyway", "well"]);
  const MULTI_FILLERS = ["you know", "sort of", "kind of", "i mean"];
  const STOP_WORDS = new Set([
    "a","an","the","and","or","but","if","in","on","at","to","for","of","with","by",
    "from","as","is","am","are","was","were","be","been","being","have","has","had",
    "do","does","did","it","its","this","that","these","those","i","you","he","she",
    "we","they","my","your","his","her","our","their","me","him","us","them",
  ]);

  const FRAMEWORK_STAGES = {
    PREP: [
      { name: "Point", markers: ["in my opinion","firmly believe","i believe","my view","i think","best approach","recommend one option","would say","the best","the most","recommend","should","essential","key point"] },
      { name: "Reason", markers: ["main reason","primarily because","makes this so effective","because","reason","since","due to","why","first of all","primarily","as a result"] },
      { name: "Example", markers: ["for instance","in my own experience","in my experience","great example","to illustrate","for example","such as","case in point","recently","consider","once"] },
      { name: "Point (Restate)", markers: ["for these reasons","truly think","ultimately","why i recommend","all in all","comes down to","therefore","that is why","to conclude","in conclusion","in summary","overall","in the end"] },
    ],
    WHAT_SO_WHAT_NOW_WHAT: [
      { name: "What?", markers: ["recently","we noticed","core situation","give you some context","what happened","the situation","we faced","challenge","team","trend","issue","problem","event"] },
      { name: "So What?", markers: ["significant because","biggest impact","why this matters","this means","impact","important because","consequently","result","significant","affected","implication","matters"] },
      { name: "Now What?", markers: ["moving forward","as a next step","i propose","address this effectively","our focus needs to be","now what","next step","going forward","we should","we need to","recommendation","action"] },
    ],
    PAST_PRESENT_FUTURE: [
      { name: "Past", markers: ["couple of years ago","i used to","when this first started","looking back","initial approach","in the past","originally","when i started","previously","years ago","last year","began","started"] },
      { name: "Present", markers: ["today, however","today","currently","at a stage where","right now","biggest difference","at present","these days","so far","now","developed","present state"] },
      { name: "Future", markers: ["looking ahead","my goal is","over the next year","i plan to","expect this will lead","in the future","moving forward","aspirations","plan to","will","aim to","hope to"] },
    ],
    STAR: [
      { name: "Situation", markers: ["at my previous","there was a time","when i was","at that time","in my last","during a project","on a project","we were facing","to give context","to give you some context","the situation was","situation","a while ago","last year","recently","while working on","in college","at university","at work","in school","our team"] },
      { name: "Task", markers: ["my responsibility","i was tasked","my goal was","i needed to","responsible for","objective was","my role was","assigned to","challenge was","had to make sure","target was","expected to","task","i had to","my job was"] },
      { name: "Action", markers: ["so i","first i","i took the initiative","i stepped in","i organized","i created","i spoke with","i implemented","i worked with","what i did","i led","i analyzed","i designed","i redesigned","i automated","i resolved","i fixed","i built","i developed","i coordinated","i collaborated","i solved","i reached out","i set up","i prepared","specifically i","i proposed","i decided","action"] },
      { name: "Result", markers: ["as a result","in the end","ultimately","which led to","we achieved","improved by","reduced by","increased by","outcome was","learned that","successfully","ended up","impact was","resulted in","result","we delivered","we finished"] },
    ],
  };

  function percentile(arr, p) {
    if (!arr.length) return 0;
    const sorted = Array.from(arr).sort((a, b) => a - b);
    const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor((p / 100) * (sorted.length - 1))));
    return sorted[idx];
  }

  async function detectSpeechPausesFromBlob(audioBlob) {
    const empty = (totalSec, status, feedback) => ({
      pauses: [],
      pause_count: 0,
      strategic_pauses: 0,
      long_pauses: 0,
      total_pause_sec: 0,
      longest_pause_sec: 0,
      pause_ratio_pct: 0,
      speech_start_sec: 0,
      speech_end_sec: totalSec,
      pause_status: status,
      pause_feedback: feedback,
      _duration_sec: totalSec,
    });

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const arrBuf = await audioBlob.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrBuf);
      const samples = decoded.getChannelData(0);
      const sr = decoded.sampleRate || 16000;
      const totalSec = Number((samples.length / sr).toFixed(2));
      try { await ctx.close(); } catch (_) {}

      const frameSec = 0.05;
      const frameLen = Math.max(1, Math.floor(sr * frameSec));
      const nFrames = Math.floor(samples.length / frameLen);
      if (nFrames < 4) return empty(totalSec, "good", "Recording too short for pause rhythm analysis.");

      const rms = new Float32Array(nFrames);
      for (let f = 0; f < nFrames; f++) {
        let sumSq = 0;
        const base = f * frameLen;
        for (let i = 0; i < frameLen; i++) {
          const v = samples[base + i];
          sumSq += v * v;
        }
        rms[f] = Math.sqrt(sumSq / frameLen);
      }

      const peakRms = percentile(rms, 95);
      const noiseFloor = percentile(rms, 10);
      if (peakRms < 1e-4) {
        return empty(totalSec, "hesitant", "No clear speech volume detected. Try speaking closer to the microphone.");
      }

      const thresh = Math.max(noiseFloor * 1.8, peakRms * 0.09, 0.004);
      let firstSpeech = -1;
      let lastSpeech = -1;
      const isSpeech = new Uint8Array(nFrames);
      for (let f = 0; f < nFrames; f++) {
        if (rms[f] >= thresh) {
          isSpeech[f] = 1;
          if (firstSpeech === -1) firstSpeech = f;
          lastSpeech = f;
        }
      }

      if (firstSpeech === -1) {
        return empty(totalSec, "hesitant", "Audio level was very quiet. Try speaking louder for accurate pause tracking.");
      }

      const speechStartSec = Number((firstSpeech * frameSec).toFixed(2));
      const speechEndSec = Number(((lastSpeech + 1) * frameSec).toFixed(2));
      const activeSpanSec = Math.max(0.1, speechEndSec - speechStartSec);

      const pauses = [];
      let inSil = false;
      let silStart = 0;
      for (let idx = firstSpeech; idx <= lastSpeech; idx++) {
        if (!isSpeech[idx]) {
          if (!inSil) {
            inSil = true;
            silStart = idx;
          }
        } else if (inSil) {
          const dur = Number(((idx - silStart) * frameSec).toFixed(2));
          if (dur >= 0.4) {
            pauses.push({
              start_sec: Number((silStart * frameSec).toFixed(2)),
              end_sec: Number((idx * frameSec).toFixed(2)),
              duration_sec: dur,
              type: dur >= 1.2 ? "long" : "strategic",
            });
          }
          inSil = false;
        }
      }

      const pauseCount = pauses.length;
      const strategicPauses = pauses.filter((p) => p.type === "strategic").length;
      const longPauses = pauseCount - strategicPauses;
      const totalPauseSec = Number(pauses.reduce((acc, p) => acc + p.duration_sec, 0).toFixed(2));
      const longestPauseSec = pauses.length ? Math.max(...pauses.map((p) => p.duration_sec)) : 0;
      const pauseRatioPct = Math.round(Math.min(100, (totalPauseSec / activeSpanSec) * 100));

      let pauseStatus = "good";
      let pauseFeedback =
        strategicPauses > 0
          ? `Balanced delivery with ${strategicPauses} strategic pause(s) and zero awkward stalls.`
          : "Steady, fluent delivery with no hesitation stalls.";

      if (longPauses >= 2 || longestPauseSec >= 2.0 || pauseRatioPct > 30) {
        pauseStatus = "hesitant";
        pauseFeedback = `${longPauses} long hesitation pause(s) detected (longest: ${longestPauseSec}s). Use a framework starter to bridge thoughts smoothly.`;
      } else if (activeSpanSec >= 12.0 && pauseCount === 0) {
        pauseStatus = "rushed";
        pauseFeedback = "No clear pauses detected across a long answer. Add brief 0.5–1.0s strategic pauses between framework stages so key points land.";
      } else if (longPauses === 1) {
        pauseStatus = "moderate";
        pauseFeedback = `${strategicPauses} natural pause(s) and 1 longer pause (${longestPauseSec}s). Good overall control, keep transitions crisp.`;
      }

      return {
        pauses,
        pause_count: pauseCount,
        strategic_pauses: strategicPauses,
        long_pauses: longPauses,
        total_pause_sec: totalPauseSec,
        longest_pause_sec: longestPauseSec,
        pause_ratio_pct: pauseRatioPct,
        speech_start_sec: speechStartSec,
        speech_end_sec: speechEndSec,
        pause_status: pauseStatus,
        pause_feedback: pauseFeedback,
        _duration_sec: totalSec,
      };
    } catch (e) {
      console.warn("Pause decode fallback:", e);
      return empty(0, "good", "Pause analysis unavailable on this audio codec.");
    }
  }

  async function analyzeCommunication(audioBlob, transcript, framework = "PREP", fallbackDuration = 0) {
    const pauseMetrics = await detectSpeechPausesFromBlob(audioBlob);
    const durationSec = Number((pauseMetrics._duration_sec || fallbackDuration || 0).toFixed(1));
    delete pauseMetrics._duration_sec;

    const lower = String(transcript || "").toLowerCase();
    const words = lower.match(/\b[a-z'-]+\b/g) || [];
    const wordCount = words.length;
    const wpm = durationSec >= 0.3 ? Math.round((wordCount / durationSec) * 60) : 0;

    const fillerCounts = {};
    for (const w of words) {
      if (FILLERS.has(w)) fillerCounts[w] = (fillerCounts[w] || 0) + 1;
    }
    for (const mwf of MULTI_FILLERS) {
      const re = new RegExp(`\\b${mwf.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "g");
      const matches = lower.match(re);
      if (matches && matches.length) fillerCounts[mwf] = matches.length;
    }

    const freq = {};
    for (const w of words) {
      if (!STOP_WORDS.has(w) && !FILLERS.has(w) && w.length > 2) {
        freq[w] = (freq[w] || 0) + 1;
      }
    }
    const overlyRepeated = Object.entries(freq)
      .filter(([, c]) => c >= 3)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([word, count]) => ({ word, count }));

    const stages = FRAMEWORK_STAGES[framework] || FRAMEWORK_STAGES.PAST_PRESENT_FUTURE;
    let detectedCount = 0;
    const frameworkStages = stages.map((stg) => {
      const found = stg.markers.some((m) => new RegExp(`\\b${m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(lower));
      if (found) detectedCount++;
      return { stage: stg.name, detected: found };
    });

    const structureScore = stages.length ? Math.round((detectedCount / stages.length) * 100) : 0;
    let pacingStatus = "good";
    let pacingFeedback = "Optimal Conversational Flow (110–160 WPM). Natural, authoritative, and engaging.";
    if (wpm < 110) {
      pacingStatus = "slow";
      pacingFeedback = "Deliberate / Hesitant pace (< 110 WPM). Aim for more fluid momentum.";
    } else if (wpm > 160) {
      pacingStatus = "fast";
      pacingFeedback = "Rapid / Rushed pace (> 160 WPM). Use strategic pauses to let your key points land.";
    }

    const fillersArr = Object.entries(fillerCounts).map(([word, count]) => ({ word, count }));
    return {
      transcript: String(transcript || "").trim(),
      duration_sec: durationSec,
      word_count: wordCount,
      wpm,
      pacing_status: pacingStatus,
      pacing_feedback: pacingFeedback,
      fillers: fillersArr,
      total_fillers: fillersArr.reduce((acc, f) => acc + f.count, 0),
      overly_repeated: overlyRepeated,
      framework_stages: frameworkStages,
      structure_score: structureScore,
      ...pauseMetrics,
    };
  }

  // Pre-warm lightweight default dictionaries immediately so first load & tap are synchronous & instant
  ensureEnIpaLexicon();
  ensureOfflinePack("en");
  ensureAzWordAudioMap();

  global.TalkVanceEngine = {
    getNextSample,
    getOfflineTranslation,
    getWordAudioUrl,
    getWordAudioUrlSync,
    ensureAzWordAudioMap,
    ensureOfflinePack,
    transcribeAudio,
    evaluatePronunciation,
    analyzeCommunication,
    loadSamplePack,
    ensureAzOfflinePack,
    tokenize,
  };
})(window);
