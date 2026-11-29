/**
 * TalkVance — Arena Phoneme Weakness Diagnostics & Per-Session Tracker
 * Isolates mispronounced IPA phonemes within each spoken sentence, groups
 * affected words (e.g., /θ/ in "thin" and "path"), delivers plain-English
 * articulatory coaching, and tracks the user's most-struggled phonemes
 * across the entire session per language.
 */
(function (global) {
    'use strict';

    const SESSION_KEY_PREFIX = 'talkvance_session_phonemes_v1_';

    // Comprehensive IPA Articulatory Knowledge Base (English + Multilingual)
    const PHONEME_GUIDE = {
        // English & Universal Consonants
        'θ': {
            cue: 'th (soft, unvoiced)',
            name: 'Voiceless Dental Fricative',
            tip: 'Place the tip of your tongue lightly between your upper and lower front teeth and blow air out with gentle friction without vibrating your vocal cords.'
        },
        'ð': {
            cue: 'th (voiced, as in "this")',
            name: 'Voiced Dental Fricative',
            tip: 'Place the tip of your tongue lightly between your upper and lower front teeth and turn your voice ON so you feel a gentle buzz in your throat.'
        },
        'ʃ': {
            cue: 'sh',
            name: 'Voiceless Postalveolar Fricative',
            tip: 'Round your lips slightly, raise the blade of your tongue near the roof of your mouth behind the upper teeth, and blow a smooth continuous "shh" stream of air.'
        },
        'ʒ': {
            cue: 'zh (as in "measure")',
            name: 'Voiced Postalveolar Fricative',
            tip: 'Use the exact same mouth shape as "sh", but vibrate your vocal cords continuously like a soft buzz.'
        },
        'tʃ': {
            cue: 'ch',
            name: 'Voiceless Affricate',
            tip: 'Press your tongue tip firmly behind your upper front teeth as if starting a "t", then release crisply into a short "sh" puff of air.'
        },
        'ʧ': {
            cue: 'ch',
            name: 'Voiceless Affricate',
            tip: 'Press your tongue tip firmly behind your upper front teeth as if starting a "t", then release crisply into a short "sh" puff of air.'
        },
        'dʒ': {
            cue: 'j / soft g',
            name: 'Voiced Affricate',
            tip: 'Press your tongue behind your upper teeth like a "d", then release cleanly into a voiced "zh" buzz.'
        },
        'ʤ': {
            cue: 'j / soft g',
            name: 'Voiced Affricate',
            tip: 'Press your tongue behind your upper teeth like a "d", then release cleanly into a voiced "zh" buzz.'
        },
        'ŋ': {
            cue: 'ng (as in "sing")',
            name: 'Velar Nasal',
            tip: 'Lift the back of your tongue against the soft roof of your mouth and let the sound hum smoothly through your nose without adding a hard "g" at the end.'
        },
        'v': {
            cue: 'v',
            name: 'Voiced Labiodental Fricative',
            tip: 'Rest your upper front teeth gently on your lower lip and push voiced air through so your lip vibrates softly (avoid turning it into a "b" or "w").'
        },
        'f': {
            cue: 'f',
            name: 'Voiceless Labiodental Fricative',
            tip: 'Touch your upper front teeth lightly to your lower lip and blow steady air out without using your voice.'
        },
        'w': {
            cue: 'w',
            name: 'Labio-Velar Approximant',
            tip: 'Round your lips tightly into a small "oo" circle first, then glide smoothly into the following vowel without touching your teeth to your lip.'
        },
        'r': {
            cue: 'r',
            name: 'Alveolar / Approximant R',
            tip: 'Curl or bunch the tongue slightly back in the center of your mouth without letting the tip touch the roof of your mouth (or give a clean tap/trill in Spanish, Russian, or Italian).'
        },
        'ɹ': {
            cue: 'r (English)',
            name: 'English Approximant R',
            tip: 'Pull the tongue tip slightly back and round your lips lightly without touching the roof of your mouth.'
        },
        'ɾ': {
            cue: 'soft r (tap)',
            name: 'Alveolar Tap',
            tip: 'Give one quick, light flick of your tongue tip against the ridge just behind your upper front teeth.'
        },
        'ʁ': {
            cue: 'r (French / German)',
            name: 'Uvular Fricative R',
            tip: 'Keep the tip of your tongue resting behind your lower teeth and create a gentle, relaxed friction at the very back of your throat.'
        },
        'l': {
            cue: 'l',
            name: 'Alveolar Lateral',
            tip: 'Press the tip of your tongue firmly against the bony ridge right behind your upper front teeth and let voiced air flow around the sides of your tongue.'
        },
        'z': {
            cue: 'z',
            name: 'Voiced Alveolar Fricative',
            tip: 'Keep your tongue just behind your upper teeth like an "s", but turn your vocal cords ON so it buzzes clearly like a bee.'
        },
        's': {
            cue: 's',
            name: 'Voiceless Alveolar Fricative',
            tip: 'Place the tip of your tongue close to the ridge behind your upper front teeth and blow a crisp, focused stream of air with no throat vibration.'
        },
        'p': {
            cue: 'p',
            name: 'Voiceless Bilabial Plosive',
            tip: 'Press both lips together briefly and release with a crisp puff of air (especially at the start of stressed English syllables).'
        },
        'b': {
            cue: 'b',
            name: 'Voiced Bilabial Plosive',
            tip: 'Close both lips and turn your voice ON as you release gently with minimal puff of air.'
        },
        't': {
            cue: 't',
            name: 'Voiceless Alveolar Plosive',
            tip: 'Tap the tip of your tongue cleanly against the ridge behind your upper front teeth and release with a crisp burst of air.'
        },
        'd': {
            cue: 'd',
            name: 'Voiced Alveolar Plosive',
            tip: 'Touch the tip of your tongue to the ridge behind your upper front teeth and release with your voice ON.'
        },
        'k': {
            cue: 'k / hard c',
            name: 'Voiceless Velar Plosive',
            tip: 'Raise the back of your tongue to touch the soft palate and release cleanly with a crisp puff of air.'
        },
        'g': {
            cue: 'hard g',
            name: 'Voiced Velar Plosive',
            tip: 'Raise the back of your tongue against the soft palate and release with throat vibration.'
        },
        'ɡ': {
            cue: 'hard g',
            name: 'Voiced Velar Plosive',
            tip: 'Raise the back of your tongue against the soft palate and release with throat vibration.'
        },
        'h': {
            cue: 'h',
            name: 'Voiceless Glottal Fricative',
            tip: 'Keep your mouth open and relaxed and breathe out a gentle, audible sigh of air before the vowel.'
        },
        'j': {
            cue: 'y (as in "yes")',
            name: 'Palatal Approximant',
            tip: 'Raise the middle of your tongue close to the hard palate like a tight "ee" and glide quickly into the next vowel.'
        },
        'm': {
            cue: 'm',
            name: 'Bilabial Nasal',
            tip: 'Close both lips gently and hum the sound steadily through your nose.'
        },
        'n': {
            cue: 'n',
            name: 'Alveolar Nasal',
            tip: 'Press the tip of your tongue against the ridge behind your upper teeth and let the voiced sound resonate through your nose.'
        },

        // English Vowels & Diphthongs
        'i': {
            cue: 'ee (long, as in "see")',
            name: 'Close Front Unrounded Vowel',
            tip: 'Smile slightly with your tongue high and forward in your mouth, holding a clean, tense "ee" sound.'
        },
        'iː': {
            cue: 'ee (long, as in "see")',
            name: 'Long Close Front Vowel',
            tip: 'Smile lightly with your tongue high and forward, holding the "ee" sound slightly longer and tenser than short "i".'
        },
        'ɪ': {
            cue: 'short i (as in "sit")',
            name: 'Near-Close Front Vowel',
            tip: 'Relax your lips and lower your tongue just a touch from "ee" to produce a brief, relaxed "ih" sound (distinct from "ee").'
        },
        'ɛ': {
            cue: 'short e (as in "bed")',
            name: 'Open-Mid Front Vowel',
            tip: 'Open your jaw slightly wider than "ih" with relaxed lips and keep the tongue mid-front for a crisp "eh" sound.'
        },
        'e': {
            cue: 'e (pure)',
            name: 'Close-Mid Front Vowel',
            tip: 'Keep your tongue mid-high and forward with relaxed unrounded lips for a clean, steady "e" sound.'
        },
        'æ': {
            cue: 'short a (as in "cat" / Aze ə)',
            name: 'Near-Open Front Vowel',
            tip: 'Drop your jaw noticeably lower and keep your tongue flat and forward near your bottom teeth (wider than "eh").'
        },
        'ə': {
            cue: 'uh (schwa, unstressed)',
            name: 'Mid Central Vowel (Schwa)',
            tip: 'Keep your mouth, jaw, and tongue completely relaxed in neutral position and emit a very quick, soft "uh" sound.'
        },
        'ʌ': {
            cue: 'short u (as in "cup")',
            name: 'Open-Mid Back Unrounded Vowel',
            tip: 'Relax your lips without rounding and open your jaw slightly for a short, crisp central "uh" sound.'
        },
        'ɑ': {
            cue: 'ah (as in "father")',
            name: 'Open Back Unrounded Vowel',
            tip: 'Open your jaw wide and keep your tongue low and back for a resonant, open "ah" sound.'
        },
        'ɑː': {
            cue: 'ah (long, as in "car")',
            name: 'Long Open Back Vowel',
            tip: 'Drop your jaw wide with a relaxed throat and tongue resting low and back for a steady "ah".'
        },
        'ɔ': {
            cue: 'aw (as in "thought")',
            name: 'Open-Mid Back Rounded Vowel',
            tip: 'Round your lips gently into an oval and pull your tongue back for a rich "aw" sound.'
        },
        'ɔː': {
            cue: 'aw (long, as in "more")',
            name: 'Long Open-Mid Back Rounded Vowel',
            tip: 'Round your lips moderately and keep your tongue back, holding a smooth, steady "aw" vowel.'
        },
        'ʊ': {
            cue: 'short oo (as in "book")',
            name: 'Near-Close Back Rounded Vowel',
            tip: 'Keep your lips only loosely rounded and relax your tongue for a quick "uh/oo" sound (shorter and more relaxed than "blue").'
        },
        'u': {
            cue: 'oo (long, as in "blue")',
            name: 'Close Back Rounded Vowel',
            tip: 'Push your lips forward into a tight small circle and raise the back of your tongue high for a clear "oo".'
        },
        'uː': {
            cue: 'oo (long, as in "blue")',
            name: 'Long Close Back Rounded Vowel',
            tip: 'Purse your lips tightly forward and lift the back of your tongue high, holding a smooth "oo" sound.'
        },
        'ɜ': {
            cue: 'er (as in "bird")',
            name: 'Mid Central R-Colored Vowel',
            tip: 'Keep lips relaxed and bunch the center of your tongue slightly up and back for a steady "er" sound.'
        },
        'ɜː': {
            cue: 'er (long, as in "learn")',
            name: 'Long Mid Central Vowel',
            tip: 'Relax your lips and hold a steady central "er" vowel without dropping into "ah".'
        },
        'eɪ': {
            cue: 'ay (as in "day")',
            name: 'Diphthong /eɪ/',
            tip: 'Start with a clear "eh" and smoothly glide your tongue upward toward "ee" before ending the syllable.'
        },
        'aɪ': {
            cue: 'eye / long i (as in "time")',
            name: 'Diphthong /aɪ/',
            tip: 'Open your jaw cleanly on "ah", then glide smoothly up to a high "ee" position.'
        },
        'ɔɪ': {
            cue: 'oy (as in "boy")',
            name: 'Diphthong /ɔɪ/',
            tip: 'Start with rounded lips on "aw" and glide smoothly into a wide "ee" position.'
        },
        'aʊ': {
            cue: 'ow (as in "house")',
            name: 'Diphthong /aʊ/',
            tip: 'Begin with an open "ah" and smoothly round your lips forward into "oo".'
        },
        'oʊ': {
            cue: 'oh (as in "go")',
            name: 'Diphthong /oʊ/',
            tip: 'Start with rounded lips on "o" and tighten the lip circle smoothly into "oo" at the end.'
        },

        // Signature Multilingual Phonemes (AZ, TR, DE, FR, ES, IT, RU, HI, UR, JA, KO)
        'ɣ': {
            cue: 'ğ (voiced velar)',
            name: 'Voiced Velar Fricative',
            tip: 'Bring the back of your tongue close to the soft palate and gently vibrate your voice with light friction (or smoothly lengthen the vowel in Turkish).'
        },
        'x': {
            cue: 'x / kh / ch (as in "Bach")',
            name: 'Voiceless Velar Fricative',
            tip: 'Lift the back of your tongue near the soft palate and blow a steady, rough stream of air without vibrating your voice.'
        },
        'ç': {
            cue: 'ch (soft German "ich")',
            name: 'Voiceless Palatal Fricative',
            tip: 'Shape your tongue as if saying "ee", keep it close to the hard palate, and blow a soft hiss of air through the narrow gap.'
        },
        'ɯ': {
            cue: 'ı (dotless i / Japanese u)',
            name: 'Close Back Unrounded Vowel',
            tip: 'Pull your tongue back as if saying "oo", but keep your lips flat and completely unrounded (spread gently like a relaxed smile).'
        },
        'y': {
            cue: 'ü / French u',
            name: 'Close Front Rounded Vowel',
            tip: 'Position your tongue forward as if saying "ee", then purse your lips tightly into a small "oo" circle while keeping the tongue forward.'
        },
        'ø': {
            cue: 'ö / French eu',
            name: 'Close-Mid Front Rounded Vowel',
            tip: 'Set your tongue in the "e/eh" position, then round your lips firmly into an "o" shape.'
        },
        'œ': {
            cue: 'open ö / eu',
            name: 'Open-Mid Front Rounded Vowel',
            tip: 'Place your tongue as if saying "eh" and gently round your lips.'
        },
        'ɲ': {
            cue: 'ñ / gn / ny',
            name: 'Palatal Nasal',
            tip: 'Press the flat middle of your tongue gently against the hard roof of your mouth while letting the sound resonate through your nose.'
        },
        'ʎ': {
            cue: 'gli (Italian)',
            name: 'Palatal Lateral',
            tip: 'Press the middle of your tongue against the hard palate while letting voiced air pass cleanly around the sides.'
        },
        'ɕ': {
            cue: 'sh / щ (soft palatal)',
            name: 'Voiceless Alveolo-Palatal Fricative',
            tip: 'Raise the front-middle of your tongue close to the roof of your mouth with relaxed lips and blow a light, crisp "sh" air stream.'
        },
        'tɕ': {
            cue: 'ch (soft palatal)',
            name: 'Voiceless Alveolo-Palatal Affricate',
            tip: 'Start with the front of your tongue touching the palate, then release smoothly into a soft "sh" sound.'
        },
        'ɸ': {
            cue: 'f (Japanese fu)',
            name: 'Voiceless Bilabial Fricative',
            tip: 'Bring both lips very close together (without biting your lower lip) and blow a gentle puff of air through the narrow opening.'
        },
        'q': {
            cue: 'q (deep uvular)',
            name: 'Voiceless Uvular Plosive',
            tip: 'Touch the very back of your tongue against the uvula (farther back than "k") and release cleanly.'
        },
        'ʈ': {
            cue: 'retroflex t (ट / ٹ)',
            name: 'Voiceless Retroflex Plosive',
            tip: 'Curl the tip of your tongue slightly back against the roof of your mouth and release crisply.'
        },
        'ɖ': {
            cue: 'retroflex d (ड / ڈ)',
            name: 'Voiced Retroflex Plosive',
            tip: 'Curl the tip of your tongue slightly back against the roof of your mouth and release with your voice ON.'
        },
        'ɨ': {
            cue: 'ы (Russian)',
            name: 'Close Central Unrounded Vowel',
            tip: 'Keep your lips gently spread (not rounded) while pulling the body of your tongue toward the center-back of your mouth.'
        },
        'ɑ̃': {
            cue: 'an / en (French nasal)',
            name: 'Nasal Open Back Vowel',
            tip: 'Open your mouth for a relaxed "ah" while lowering your soft palate so air flows gently through both mouth and nose without pronouncing an "n".'
        },
        'ɔ̃': {
            cue: 'on (French nasal)',
            name: 'Nasal Rounded Back Vowel',
            tip: 'Round your lips for "oh" and let the vowel resonate softly through your nose without touching your tongue up for an "n".'
        },
        'ɛ̃': {
            cue: 'in / ain (French nasal)',
            name: 'Nasal Open-Mid Front Vowel',
            tip: 'Smile slightly for "eh" and let the sound resonate gently through your nose without adding a final "n" consonant.'
        },
    };

    const MULTI_TOKENS = [
        'tʃ', 'dʒ', 'tɕ', 'dʑ', 'ts', 'dz', 'pf',
        'iː', 'uː', 'ɑː', 'ɔː', 'ɜː', 'yː', 'øː',
        'eɪ', 'aɪ', 'ɔɪ', 'aʊ', 'oʊ', 'ɪə', 'eə', 'ʊə',
        'ɑ̃', 'ɔ̃', 'ɛ̃', 'œ̃',
        'pʰ', 'tʰ', 'kʰ', 'bʱ', 'dʱ', 'ɡʱ', 'ʈʰ', 'ɖʱ',
    ];

    const IGNORE_CHARS = new Set(['ˈ', 'ˌ', '.', ',', '!', '?', ';', ':', '-', '—', '–', '(', ')', '"', "'", '/', ' ', '\u200c', '\u200d']);

    function esc(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function cleanDisplayWord(w) {
        return String(w || '').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '') || String(w || '');
    }

    // Tokenize an IPA word into atomic phoneme symbols
    function tokenizeIpa(ipaStr) {
        const s = String(ipaStr || '').trim();
        const tokens = [];
        let i = 0;
        while (i < s.length) {
            const ch = s[i];
            if (IGNORE_CHARS.has(ch)) {
                i++;
                continue;
            }
            let matched = null;
            for (const multi of MULTI_TOKENS) {
                if (s.startsWith(multi, i)) {
                    matched = multi;
                    break;
                }
            }
            if (matched) {
                tokens.push(matched);
                i += matched.length;
            } else {
                // Attach combining diacritics (like nasalization \u0303 or length ː) if present
                let tok = ch;
                i++;
                while (i < s.length && (s.charCodeAt(i) >= 0x0300 && s.charCodeAt(i) <= 0x036f || s[i] === 'ː' || s[i] === 'ʲ' || s[i] === 'ʰ')) {
                    tok += s[i];
                    i++;
                }
                tokens.push(tok);
            }
        }
        return tokens;
    }

    // Standard LCS / edit alignment between target IPA tokens and spoken IPA tokens
    // Returns target phonemes that were substituted or deleted by the speaker
    function findMissedPhonemes(refTokens, spokenTokens) {
        if (!refTokens.length) return [];
        if (!spokenTokens.length) {
            // Word was skipped or completely missed -> flag up to 2 most informative target phonemes
            return refTokens.filter(p => PHONEME_GUIDE[p]).slice(0, 2);
        }

        const n = refTokens.length;
        const m = spokenTokens.length;
        const dp = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
        for (let i = 0; i <= n; i++) dp[i][0] = i;
        for (let j = 0; j <= m; j++) dp[0][j] = j;

        for (let i = 1; i <= n; i++) {
            for (let j = 1; j <= m; j++) {
                const cost = refTokens[i - 1] === spokenTokens[j - 1] ? 0 : 1;
                dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
            }
        }

        const missed = [];
        let i = n, j = m;
        while (i > 0 || j > 0) {
            if (i > 0 && j > 0 && refTokens[i - 1] === spokenTokens[j - 1] && dp[i][j] === dp[i - 1][j - 1]) {
                i--; j--;
            } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
                missed.push(refTokens[i - 1]);
                i--; j--;
            } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
                missed.push(refTokens[i - 1]);
                i--;
            } else {
                j--;
            }
        }
        return missed.reverse();
    }

    function getGuideForPhoneme(sym) {
        const direct = PHONEME_GUIDE[sym];
        if (direct) return { symbol: sym, ...direct };
        const base = sym.replace(/[ːʲʰ\u0300-\u036f]/g, '');
        if (PHONEME_GUIDE[base]) return { symbol: sym, ...PHONEME_GUIDE[base] };
        return {
            symbol: sym,
            cue: sym,
            name: `Sound /${sym}/`,
            tip: 'Listen closely to the native model at 0.75x speed, notice the mouth shape on this syllable, and repeat slowly before speeding up.'
        };
    }

    function formatWordList(words) {
        const uniq = Array.from(new Set(words.filter(Boolean)));
        if (uniq.length === 0) return '';
        if (uniq.length === 1) return `"${esc(uniq[0])}"`;
        if (uniq.length === 2) return `"${esc(uniq[0])}" and "${esc(uniq[1])}"`;
        return uniq.slice(0, -1).map(w => `"${esc(w)}"`).join(', ') + `, and "${esc(uniq[uniq.length - 1])}"`;
    }

    // Minimalist Blue SVG Icons (Zero Emojis)
    const SVG_SPEAKER = '<svg class="tv-ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
    const SVG_ACTIVITY = '<svg class="tv-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>';
    const SVG_CHECK = '<svg class="tv-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>';
    const SVG_TREND = '<svg class="tv-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>';
    const SVG_RESET = '<svg class="tv-ico" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>';

    function loadSessionStats(lang) {
        try {
            return JSON.parse(sessionStorage.getItem(SESSION_KEY_PREFIX + (lang || 'en')) || '{}');
        } catch (e) {
            return {};
        }
    }

    function saveSessionStats(lang, stats) {
        try {
            sessionStorage.setItem(SESSION_KEY_PREFIX + (lang || 'en'), JSON.stringify(stats));
        } catch (e) {}
    }

    function resetSessionStats(lang) {
        const key = lang || (typeof currentLanguage !== 'undefined' ? currentLanguage : 'en');
        try { sessionStorage.removeItem(SESSION_KEY_PREFIX + key); } catch (e) {}
        renderSessionWeaknessTracker(key);
    }

    function analyzeAndRender(params) {
        const {
            lang = 'en',
            wordsReal = [],
            wordsIpaReal = [],
            wordsIpaSpoken = [],
            wordsCategories = [],
            accuracy = 0,
        } = params || {};

        const panel = document.getElementById('phonemeDiagnosticSection');
        const currentBox = document.getElementById('sentencePhonemeDiag');
        if (!panel || !currentBox) return;

        // Collect mispronounced phonemes grouped by canonical symbol
        // Map: phoneme -> { words: Set<string>, count: number, priority: number }
        const errorMap = new Map();

        for (let i = 0; i < wordsReal.length; i++) {
            const cat = parseInt(wordsCategories[i], 10) || 0;
            const refIpa = wordsIpaReal[i] || '';
            const spkIpa = wordsIpaSpoken[i] || '';
            if (!refIpa) continue;

            // Only inspect words that had a pronunciation mismatch or lower accuracy
            const refToks = tokenizeIpa(refIpa);
            const spkToks = spkIpa === '-' ? [] : tokenizeIpa(spkIpa);
            if (cat === 0 && refToks.join('|') === spkToks.join('|')) continue;

            const missed = findMissedPhonemes(refToks, spkToks);
            const displayWord = cleanDisplayWord(wordsReal[i]);
            if (!displayWord) continue;

            // Normalize duplicate symbols inside the same word once
            const uniqInWord = new Set();
            for (const sym of missed) {
                const canonical = sym === 'ʧ' ? 'tʃ' : (sym === 'ʤ' ? 'dʒ' : sym);
                if (uniqInWord.has(canonical)) continue;
                uniqInWord.add(canonical);

                if (!errorMap.has(canonical)) {
                    errorMap.set(canonical, { words: new Set(), count: 0, hasRichTip: Boolean(PHONEME_GUIDE[canonical]) });
                }
                const entry = errorMap.get(canonical);
                entry.words.add(displayWord);
                entry.count += 1;
            }
        }

        // Rank errors: prioritize phonemes missed across multiple words & tricky diagnostic phonemes
        const ranked = Array.from(errorMap.entries())
            .map(([symbol, info]) => ({
                symbol,
                words: Array.from(info.words),
                count: info.count,
                hasRichTip: info.hasRichTip,
                guide: getGuideForPhoneme(symbol),
            }))
            .sort((a, b) => (b.words.length - a.words.length) || (Number(b.hasRichTip) - Number(a.hasRichTip)) || (b.count - a.count));

        // Update session weakness tracker
        const stats = loadSessionStats(lang);
        for (const item of ranked.slice(0, 5)) {
            if (!stats[item.symbol]) {
                stats[item.symbol] = { misses: 0, words: [] };
            }
            stats[item.symbol].misses += item.words.length;
            for (const w of item.words) {
                if (!stats[item.symbol].words.includes(w)) {
                    stats[item.symbol].words.push(w);
                    if (stats[item.symbol].words.length > 8) stats[item.symbol].words.shift();
                }
            }
        }
        saveSessionStats(lang, stats);

        // Render Current Sentence Diagnostic
        panel.classList.remove('hidden');

        if (ranked.length === 0 || accuracy >= 96) {
            currentBox.innerHTML = `
                <div class="pd-header">
                    <span class="pd-title-group">${SVG_CHECK} <strong>Phoneme Diagnostic</strong></span>
                    <span class="pd-badge good">Clean Articulation (${accuracy}%)</span>
                </div>
                <p class="pd-clean-msg">Excellent work! All target sounds in this sentence were pronounced clearly with no major phoneme errors detected.</p>
            `;
        } else {
            const topIssues = ranked.slice(0, 3);
            const itemsHtml = topIssues.map(item => {
                const wordListStr = formatWordList(item.words);
                const wordBtns = item.words.slice(0, 4).map(w => {
                    const safeArg = JSON.stringify(w).replace(/"/g, '&quot;');
                    return `<button type="button" class="pd-word-btn" onclick="playSingleWord(${safeArg})" title="Listen to native pronunciation">${SVG_SPEAKER}<span>${esc(w)}</span></button>`;
                }).join('');

                return `
                    <div class="pd-issue-card">
                        <div class="pd-issue-top">
                            <span class="pd-ipa-chip">/${esc(item.symbol)}/</span>
                            <span class="pd-cue-tag">sounds like "${esc(item.guide.cue)}"</span>
                            <span class="pd-miss-count">${item.words.length} ${item.words.length === 1 ? 'word' : 'words'}</span>
                        </div>
                        <p class="pd-explain">
                            Within the sentence, you incorrectly pronounced the sound <strong>/${esc(item.symbol)}/</strong> (sound like &ldquo;${esc(item.guide.cue)}&rdquo;) in the ${item.words.length === 1 ? 'word' : 'words'} <strong>${wordListStr}</strong>.
                        </p>
                        <p class="pd-tip">
                            <strong>How to fix it:</strong> ${esc(item.guide.tip)}
                        </p>
                        <div class="pd-word-actions">${wordBtns}</div>
                    </div>
                `;
            }).join('');

            currentBox.innerHTML = `
                <div class="pd-header">
                    <span class="pd-title-group">${SVG_ACTIVITY} <strong>Sentence Phoneme Diagnostic</strong></span>
                    <span class="pd-badge warn">${ranked.length} ${ranked.length === 1 ? 'sound' : 'sounds'} to polish</span>
                </div>
                <div class="pd-issue-list">${itemsHtml}</div>
            `;
        }

        renderSessionWeaknessTracker(lang);
    }

    function renderSessionWeaknessTracker(lang) {
        const tracker = document.getElementById('sessionWeaknessTracker');
        const panel = document.getElementById('phonemeDiagnosticSection');
        if (!tracker) return;

        const stats = loadSessionStats(lang);
        const entries = Object.entries(stats)
            .map(([symbol, data]) => ({
                symbol,
                misses: data.misses || 0,
                words: data.words || [],
                guide: getGuideForPhoneme(symbol),
            }))
            .filter(e => e.misses > 0)
            .sort((a, b) => b.misses - a.misses);

        if (entries.length === 0) {
            tracker.classList.add('hidden');
            tracker.innerHTML = '';
            return;
        }

        if (panel) panel.classList.remove('hidden');
        tracker.classList.remove('hidden');

        const maxMiss = entries[0].misses || 1;
        const rowsHtml = entries.slice(0, 6).map((e, idx) => {
            const pct = Math.max(18, Math.round((e.misses / maxMiss) * 100));
            const sampleBtns = e.words.slice(0, 4).map(w => {
                const safeArg = JSON.stringify(w).replace(/"/g, '&quot;');
                return `<button type="button" class="pd-word-btn mini" onclick="playSingleWord(${safeArg})">${SVG_SPEAKER}<span>${esc(w)}</span></button>`;
            }).join('');
            return `
                <details class="pd-session-row" ${idx === 0 ? 'open' : ''}>
                    <summary class="pd-session-summary">
                        <span class="pd-rank">#${idx + 1}</span>
                        <span class="pd-ipa-chip sm">/${esc(e.symbol)}/</span>
                        <span class="pd-session-cue">${esc(e.guide.cue)}</span>
                        <div class="pd-bar-wrap"><div class="pd-bar-fill" style="width:${pct}%"></div></div>
                        <span class="pd-session-cnt">${e.misses} ${e.misses === 1 ? 'miss' : 'misses'}</span>
                    </summary>
                    <div class="pd-session-body">
                        <p class="pd-tip">${esc(e.guide.tip)}</p>
                        <div class="pd-word-actions">${sampleBtns}</div>
                    </div>
                </details>
            `;
        }).join('');

        tracker.innerHTML = `
            <div class="pd-header">
                <span class="pd-title-group">${SVG_TREND} <strong>Session Weakness Tracker (${esc((lang || 'en').toUpperCase())})</strong></span>
                <button type="button" class="pd-reset-btn" onclick="window.TalkVanceDiagnostics.resetSession()" title="Clear tracked weaknesses for this language">${SVG_RESET}<span>Reset</span></button>
            </div>
            <p class="pd-session-sub">Most-struggled sounds across this practice session — tap any sound for coaching or hear your tricky words:</p>
            <div class="pd-session-list">${rowsHtml}</div>
        `;
    }

    function clearCurrentSentenceDiag(lang) {
        const currentBox = document.getElementById('sentencePhonemeDiag');
        if (currentBox) currentBox.innerHTML = '';
        const stats = loadSessionStats(lang);
        const hasSession = Object.keys(stats).length > 0;
        const panel = document.getElementById('phonemeDiagnosticSection');
        if (panel) panel.classList.toggle('hidden', !hasSession);
        renderSessionWeaknessTracker(lang);
    }

    global.TalkVanceDiagnostics = {
        analyzeAndRender,
        renderSessionWeaknessTracker,
        clearCurrentSentenceDiag,
        resetSession: resetSessionStats,
    };
})(window);
