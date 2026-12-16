/**
 * TalkVance - AI Pronunciation Assessment Platform
 * Controller & Audio Processing Engine
 */

// Application State
let currentLanguage = 'en'; // Default to English
let currentDifficulty = 1;  // Default: Easy (3-5 simpler words)
let sampleRequestSeq = 0;
let currentText = "The quick brown fox jumps over the lazy dog.";
let currentIpa = "";
let currentSampleAudioUrl = null;
let currentReferenceSpeed = 1.0; // 0.25, 0.5, 0.75, 1.0
let isEditingScript = false;
let hasEvaluatedCurrentPhrase = false;
let currentScore = 0;
let practicedCount = 0;
let isRecording = false;

// Audio Context & Recording
let audioContext = null;
let mediaStream = null;
let mediaRecorder = null;
let audioChunks = [];
let audioBlob = null;
let recordedAudioPlayer = null;
let recordingTimerInterval = null;
let recordingSeconds = 0;

// Waveform Visualizer
let analyser = null;
let visualizerAnimationId = null;

// Word Breakdown Data
let wordsReal = [];
let wordsSpoken = [];
let wordsIpaReal = [];
let wordsIpaSpoken = [];
let wordsCategories = [];
let wordsStartTimes = [];
let wordsEndTimes = [];

// Feedback Sound Buffers
let soundGood = null;
let soundOk = null;
let soundBad = null;

// Speech Synthesis
const synth = window.speechSynthesis;
let currentVoice = null;

// --- Theme Switcher (Light / Dark Theme) ---
function initTheme() {
    const savedTheme = localStorage.getItem('talkvance_theme') || 'light';
    applyTheme(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
    localStorage.setItem('talkvance_theme', newTheme);
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (document.body) {
        document.body.classList.toggle('light-theme', theme === 'light');
        document.body.classList.toggle('dark-theme', theme === 'dark');
    }

    const switchBtn = document.getElementById('themeToggleBtn');
    const label = document.getElementById('themeToggleLabel');
    if (switchBtn) {
        switchBtn.classList.toggle('dark-active', theme === 'dark');
    }
    if (label) {
        label.innerText = theme === 'dark' ? 'Dark' : 'Light';
    }
}


// --- Mobile Floating Hamburger Drawer ---
function toggleMobileNav() {
    const drawer = document.getElementById('mobileNavDrawer');
    const backdrop = document.getElementById('mobileNavBackdrop');
    const btn = document.getElementById('mobileMenuBtn');
    if (!drawer) return;
    const willOpen = !drawer.classList.contains('open');
    drawer.classList.toggle('open', willOpen);
    if (backdrop) backdrop.classList.toggle('open', willOpen);
    if (btn) btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
}

function closeMobileNav() {
    const drawer = document.getElementById('mobileNavDrawer');
    const backdrop = document.getElementById('mobileNavBackdrop');
    const btn = document.getElementById('mobileMenuBtn');
    if (drawer) drawer.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
}

// --- IELTS & Private Course Modals ---
function openIeltsModal() {
    const modal = document.getElementById('ieltsModal');
    if (modal) modal.classList.remove('hidden');
}

function closeIeltsModal() {
    const modal = document.getElementById('ieltsModal');
    if (modal) modal.classList.add('hidden');
}

function openPrivateCourseModal() {
    const modal = document.getElementById('privateCourseModal');
    if (modal) modal.classList.remove('hidden');
}

function closePrivateCourseModal() {
    const modal = document.getElementById('privateCourseModal');
    if (modal) modal.classList.add('hidden');
}

function copyPrivateEmail() {
    const email = "talkvance@gmail.com";
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(() => {
            const btnText = document.getElementById('copyEmailBtnText');
            if (btnText) {
                btnText.innerText = '✓ Copied!';
                setTimeout(() => { btnText.innerText = 'Copy'; }, 2500);
            }
        }).catch(() => {
            prompt('Contact email for TalkVance Private Course:', email);
        });
    } else {
        prompt('Contact email for TalkVance Private Course:', email);
    }
}

function closeModalOnBackdrop(e, modalId) {
    if (e.target.id === modalId) {
        const el = document.getElementById(modalId);
        if (el) el.classList.add('hidden');
    }
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initSpeechSynthesis();
    loadFeedbackSounds();
    initAudioDevices();
    getNextSample();
});

// --- Speech Synthesis Setup & Language Fallback ---
function initSpeechSynthesis() {
    if (!synth) return;
    const populateVoices = () => {
        const voices = synth.getVoices();
        const langCode = (currentLanguage || 'en').toLowerCase();
        currentVoice = voices.find(v => v.lang.toLowerCase().startsWith(langCode) || v.lang.replace('_', '-').toLowerCase().startsWith(langCode)) || null;
    };
    populateVoices();
    if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = populateVoices;
    }
}

function speakWithSynthFallback(text, lang, onEndCallback = null) {
    if (!synth || !text) {
        if (onEndCallback) onEndCallback();
        return;
    }

    const langTagMap = {
        'en': 'en-US',
        'de': 'de-DE',
        'az': 'az-AZ',
        'id': 'id-ID',
        'es': 'es-ES',
        'zh': 'zh-CN',
        'tr': 'tr-TR',
        'it': 'it-IT',
        'ru': 'ru-RU',
        'fr': 'fr-FR',
        'pt': 'pt-BR',
        'hi': 'hi-IN',
        'ur': 'ur-PK',
        'ja': 'ja-JP',
        'ko': 'ko-KR',
        'ar': 'ar-SA',
        'vi': 'vi-VN',
        'th': 'th-TH',
        'ms': 'ms-MY'
    };
    const familyFallback = { 'az': 'tr', 'ur': 'hi', 'id': 'ms', 'ms': 'id' };
    const code = (lang || 'en').toLowerCase();
    const targetTag = langTagMap[code] || 'en-US';

    const voices = synth.getVoices() || [];
    const findVoice = (prefix) =>
        voices.find(v => v.lang && (v.lang.toLowerCase().startsWith(prefix) || v.lang.replace('_', '-').toLowerCase().startsWith(prefix))) || null;

    let matchVoice = findVoice(code);
    if (!matchVoice && familyFallback[code]) {
        matchVoice = findVoice(familyFallback[code]);
    }

    // Avoid Chrome's cancel()+speak() silent drop bug: only cancel if actively speaking/pending
    try {
        if (synth.paused) synth.resume();
        if (synth.speaking || synth.pending) synth.cancel();
    } catch (e) {}

    let finished = false;
    const finishOnce = () => {
        if (finished) return;
        finished = true;
        if (onEndCallback) onEndCallback();
    };

    const launchUtter = (voiceObj, langOverride, allowDefaultRetry) => {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = langOverride;
        if (voiceObj) utter.voice = voiceObj;
        utter.rate = Math.max(0.25, Math.min(2.0, currentReferenceSpeed || 1.0));
        // Keep global reference so Chrome never garbage-collects utterance mid-speech
        window._activeTalkVanceUtterance = utter;

        utter.onend = finishOnce;
        utter.onerror = (ev) => {
            if (allowDefaultRetry && voices.length > 0) {
                // Retry once with default OS voice if the requested language pack isn't installed offline
                const defVoice = voices.find(v => v.default) || voices[0];
                launchUtter(defVoice, defVoice.lang || 'en-US', false);
            } else {
                finishOnce();
            }
        };
        synth.speak(utter);
    };

    launchUtter(matchVoice, matchVoice ? matchVoice.lang : targetTag, !matchVoice);
}

// --- Load Sound Effects (Handled instantly via zero-latency TalkVanceSFX Web Audio engine) ---
async function loadFeedbackSounds() {
    // Zero-network gentle acoustic chimes are synthesized on demand by TalkVanceSFX
}

function getAudioContext() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
    return audioContext;
}

function playToneFeedback(score) {
    if (window.TalkVanceSFX) {
        window.TalkVanceSFX.playByScore(score);
        return;
    }
}

// --- Media Device & Audio Stream ---
async function initAudioDevices() {
    try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            console.warn('getUserMedia not supported in this browser');
            return;
        }
        mediaStream = await navigator.mediaDevices.getUserMedia({
            audio: { channelCount: 1, sampleRate: 16000 }
        });
    } catch (err) {
        console.warn('Microphone permission required:', err);
    }
}

// --- Difficulty Selector ---
function setDifficulty(diff) {
    currentDifficulty = diff;
    document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.diff) === diff);
    });
    getNextSample();
}

// --- Language Dropdown & Mobile Action Sheet ---
function toggleLangDropdown(forceState) {
    const menu = document.getElementById('langMenu');
    const backdrop = document.getElementById('langMenuBackdrop');
    if (!menu) return;

    const shouldShow = typeof forceState === 'boolean' ? forceState : !menu.classList.contains('show');
    if (shouldShow) {
        menu.classList.add('show');
        if (backdrop) backdrop.classList.add('show');
        document.body.classList.add('sheet-open');
        if (window.TalkVanceAudio && typeof window.TalkVanceAudio.primeVoices === 'function') {
            window.TalkVanceAudio.primeVoices();
        }
    } else {
        menu.classList.remove('show');
        if (backdrop) backdrop.classList.remove('show');
        document.body.classList.remove('sheet-open');
    }
}

function selectLanguage(lang, fetchNew = true) {
    currentLanguage = lang;
    const flag = document.getElementById('currentLangFlag');
    const text = document.getElementById('currentLangText');

    const langLabels = {
        en: ['EN', 'English'],
        de: ['DE', 'German'],
        az: ['AZ', 'Azərbaycan dili'],
        id: ['ID', 'Bahasa Indonesia'],
        es: ['ES', 'Spanish'],
        zh: ['ZH', 'Mandarin'],
        tr: ['TR', 'Turkish'],
        it: ['IT', 'Italian'],
        ru: ['RU', 'Russian'],
        fr: ['FR', 'French'],
        hi: ['HI', 'Hindi'],
        ur: ['UR', 'Urdu'],
        ja: ['JA', 'Japanese'],
        ko: ['KO', 'Korean'],
        ar: ['AR', 'Arabic'],
        pt: ['PT', 'Português'],
    };
    const [flagEmoji, labelText] = langLabels[lang] || [lang.toUpperCase(), lang.toUpperCase()];
    if (flag) {
        flag.innerHTML = (window.TalkVanceIcons && typeof window.TalkVanceIcons.renderFlag === 'function')
            ? window.TalkVanceIcons.renderFlag(lang, 20)
            : `<span class="tv-lang-pill">${flagEmoji}</span>`;
    }
    if (text) text.innerText = labelText;

    // Set RTL direction for Urdu and Arabic
    const scriptEl = document.getElementById('original_script');
    if (scriptEl) {
        scriptEl.setAttribute('dir', (lang === 'ur' || lang === 'ar') ? 'rtl' : 'ltr');
    }

    // Update Offline pill label immediately (English -> Indonesian, all others -> English)
    updateOfflineTargetLabels(lang);
    if (window.TalkVanceDiagnostics) window.TalkVanceDiagnostics.renderSessionWeaknessTracker(lang);

    // Update active highlight in menu items
    const menu = document.getElementById('langMenu');
    if (menu) {
        const items = menu.querySelectorAll('.dropdown-item');
        items.forEach(btn => {
            const isMatch = btn.getAttribute('onclick')?.includes(`'${lang}'`);
            btn.classList.toggle('active', !!isMatch);
        });
    }

    // Auto-adjust Google Translate target if matching current language
    const transSelect = document.getElementById('targetTransLang');
    if (transSelect) {
        const curTarget = transSelect.value;
        if (lang === 'en' && curTarget === 'en') {
            transSelect.value = 'id';
        } else if (lang !== 'en' && (curTarget === lang || (lang === 'zh' && curTarget === 'zh-CN'))) {
            transSelect.value = 'en';
        }
    }

    toggleLangDropdown(false);
    initSpeechSynthesis();

    if (fetchNew) {
        const langLoader = (window.TalkVanceAudio && typeof window.TalkVanceAudio.startLangLoader === 'function')
            ? window.TalkVanceAudio.startLangLoader(lang, { mascot: 'mike', label: labelText })
            : null;
        getNextSample(langLoader);
    } else if (window.TalkVanceAudio && typeof window.TalkVanceAudio.warmLanguage === 'function') {
        window.TalkVanceAudio.warmLanguage(lang, { mascot: 'mike', label: labelText });
    }
}

function updateOfflineTargetLabels(lang, targetName = null) {
    const isEn = (lang || currentLanguage) === 'en';
    const labelName = targetName || (isEn ? 'Bahasa Indonesia' : 'English');
    const pillLabel = document.getElementById('offlineModePillLabel');
    if (pillLabel) pillLabel.innerHTML = `<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg> ${labelName} (Offline)`;
    const inspectLabel = document.getElementById('inspectMeaningLabel');
    if (inspectLabel) inspectLabel.innerText = isEn ? 'Meaning (ID)' : 'Meaning (EN)';
}

function tokenizeDisplaySentence(sentence, lang) {
    const clean = (sentence || '').trim();
    if (!clean) return [];
    if (lang === 'zh') {
        return clean.match(/[\u4e00-\u9fff]|[A-Za-z0-9]+/g) || clean.split(/\s+/);
    }
    if (lang === 'ja') {
        return clean.match(/[\u4e00-\u9fff]|[\u3040-\u309f]+|[\u30a0-\u30ff]+|[A-Za-z0-9]+/g) || clean.split(/\s+/);
    }
    return clean.split(/\s+/);
}

// Close dropdown on outside click
window.addEventListener('click', (e) => {
    if (!e.target.closest('.language-dropdown-wrapper') && !e.target.closest('#langMenuBackdrop')) {
        toggleLangDropdown(false);
    }
});

const STARTER_PHRASES_BY_LANG = {
    en: { text: 'The weather is nice today.', ipa: 'ðə ˈwɛð.ər ɪz naɪs təˈdeɪ' },
    id: { text: 'Cuaca hari ini sangat cerah.', ipa: 'tʃu.a.tʃa ha.ri i.ni sa.ŋat tʃə.rah' },
    es: { text: 'El clima está muy agradable hoy.', ipa: 'el ˈklima esˈta mwi aɣɾaˈðable oj' },
    de: { text: 'Das Wetter ist heute sehr schön.', ipa: 'das ˈvɛtɐ ɪst ˈhɔɪ̯tə zeːɐ̯ ˈʃøːn' },
    fr: { text: 'Il fait très beau aujourd’hui.', ipa: 'il fɛ tʁɛ bo oʒuʁdɥi' },
    it: { text: 'Oggi il tempo è molto bello.', ipa: 'ˈɔddʒi il ˈtɛmpo ɛ ˈmolto ˈbɛllo' },
    pt: { text: 'O tempo está muito bom hoje.', ipa: 'u ˈtẽpu isˈta ˈmũjtu bõ ˈoʒi' },
    ru: { text: 'Сегодня очень хорошая погода.', ipa: 'sʲɪˈvodnʲə ˈotɕɪnʲ xɐˈroʂəjə pɐˈɡodə' },
    ja: { text: '今日はとてもいい天気です。', ipa: 'kʲoː wa totemo iː teŋki desɯ' },
    ko: { text: '오늘 날씨가 정말 좋네요.', ipa: 'onɯl nalɕ͈iɡa tɕʌŋmal tɕonnejo' },
    tr: { text: 'Bugün hava gerçekten çok güzel.', ipa: 'buˈɟyn haˈva ɟeɾˈtʃekten tʃok ɟyˈzel' },
    az: { text: 'Bu gün hava çox gözəldir.', ipa: 'bu ɟyn hɑˈvɑ tʃox ɟøˈzældiɾ' },
    ar: { text: 'الطقس جميل جداً اليوم.', ipa: 'atˤtˤaqsu dʒamiːlun dʒiddan aljawm' },
    zh: { text: '今天天气非常好。', ipa: 'tɕin˥˥ tʰjɛn˥˥ tʰjɛn˥˥ tɕʰi˥˩ feɪ˥˥ tʂʰɑŋ˧˥ xɑʊ˨˩' },
    hi: { text: 'आज मौसम बहुत अच्छा है।', ipa: 'aːdʒ mɔːsəm bəɦʊt ətʃtʃʰaː ɦɛː' },
    ur: { text: 'آج موسم بہت اچھا ہے۔', ipa: 'aːdʒ mɔːsəm bəɦʊt ətʃtʃʰaː ɦɛː' },
};

// --- Fetch Next Practice Sample ---
async function getNextSample(langLoader = null) {
    const mySeq = ++sampleRequestSeq;
    const reqLang = currentLanguage;
    const reqDiff = currentDifficulty;
    setLoadingState(true);
    resetUserFeedback();

    const applySample = (sentence, ipaText, audioUrl, offlineTrans) => {
        const starter = STARTER_PHRASES_BY_LANG[reqLang] || STARTER_PHRASES_BY_LANG.en;
        currentText = (sentence && String(sentence).trim()) ? String(sentence).trim() : starter.text;
        currentIpa = (ipaText && String(ipaText).trim()) ? String(ipaText).trim() : starter.ipa;
        currentSampleAudioUrl = audioUrl || null;
        hasEvaluatedCurrentPhrase = false;

        const preloadPromise = preloadReferenceAudio(currentText, reqLang, currentSampleAudioUrl);
        if (langLoader && typeof langLoader.waitFor === 'function') {
            langLoader.waitFor(preloadPromise);
        }
        preloadSentenceWords(currentText, reqLang);

        renderInteractivePhrase(currentText, currentIpa);
        document.getElementById('ipa_script').innerText = currentIpa ? `/ ${currentIpa} /` : '';

        const catBadge = document.getElementById('categoryBadge');
        if (catBadge) {
            let catName = 'Short Phrase';
            if (reqLang === 'zh' || reqLang === 'ja') {
                const cjkLen = String(currentText || '').replace(/[\s\p{P}]/gu, '').length;
                if (reqDiff === 3 || cjkLen >= 29) catName = 'Advanced Passage';
                else if (reqDiff === 2 || cjkLen >= 15) catName = 'Intermediate Sentence';
            } else {
                const wc = tokenizeDisplaySentence(currentText, reqLang).length;
                if (reqDiff === 3 || wc >= 11) catName = 'Advanced Passage';
                else if (reqDiff === 2 || wc >= 6) catName = 'Intermediate Sentence';
            }
            catBadge.innerText = catName;
        }

        updateOfflineTargetLabels(reqLang, offlineTrans && offlineTrans.target_lang_name);
        if (offlineTrans && offlineTrans.available) {
            currentOfflineData = offlineTrans;
            setTranslationMode('offline', true);
            renderOfflineTranslation(currentOfflineData);
        } else {
            currentOfflineData = offlineTrans || { available: false, english: '', translation: '', words: [] };
            if (currentTranslationMode === 'offline') {
                setTranslationMode('google', true);
            }
            renderOfflineTranslation(currentOfflineData);
            translateCurrentPhrase();
        }
    };

    try {
        if (!window.TalkVanceEngine || typeof window.TalkVanceEngine.getNextSample !== 'function') {
            applySample(null, null, null, null);
            return;
        }
        const data = await window.TalkVanceEngine.getNextSample(reqLang, reqDiff);
        if (mySeq !== sampleRequestSeq) return;
        const sentence = Array.isArray(data.real_transcript) ? data.real_transcript[0] : data.real_transcript;
        applySample(sentence, data.ipa_transcript || '', data.audio_url || null, data.offline_translation || null);
    } catch (err) {
        if (mySeq === sampleRequestSeq) {
            console.warn('Using starter phrase fallback:', err && err.message ? err.message : err);
            applySample(null, null, null, null);
        }
    } finally {
        if (mySeq === sampleRequestSeq) {
            setLoadingState(false);
        }
    }
}

function resetUserFeedback() {
    document.getElementById('userIpaRow').classList.add('hidden');
    document.getElementById('btnPlayRecorded').classList.add('disabled');
    const inspector = document.getElementById('wordInspector');
    if (inspector) inspector.classList.add('hidden');
    const details = document.getElementById('inspectorDetails');
    if (details) details.classList.add('hidden');
    const cardEl = document.getElementById('offlineWordMeaningCard');
    if (cardEl) cardEl.classList.add('hidden');
    document.getElementById('displayAccuracy').innerText = '-';
    document.getElementById('displayAccuracy').style.color = 'var(--accent-cyan)';
    recordedAudioPlayer = null;
    if (window.TalkVanceDiagnostics && typeof window.TalkVanceDiagnostics.clearCurrentSentenceDiag === 'function') {
        window.TalkVanceDiagnostics.clearCurrentSentenceDiag(currentLanguage);
    }
}

function setLoadingState(loading) {
    const btn = document.getElementById('btnNextSample');
    if (!btn) return;
    const span = btn.querySelector('span');
    if (loading) {
        btn.disabled = true;
        btn.classList.add('disabled');
        if (span) span.innerText = 'Loading...';
    } else {
        btn.disabled = false;
        btn.classList.remove('disabled');
        if (span) span.innerText = 'Next Phrase';
    }
}

// --- Pre-Record Tappable Words & Edit Text Toggle ---
function escapeHtmlStr(str) {
    return (str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderInteractivePhrase(sentence, ipaText = '') {
    const scriptElem = document.getElementById('original_script');
    if (!scriptElem) return;

    isEditingScript = false;
    scriptElem.setAttribute('contenteditable', 'false');
    scriptElem.classList.remove('editing-active');

    const editBtn = document.getElementById('btnToggleEditScript');
    if (editBtn) {
        editBtn.innerHTML = '<svg class="tv-ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg> Edit text';
        editBtn.classList.remove('editing');
    }
    const instrText = document.getElementById('promptInstructionText');
    if (instrText) {
        instrText.innerText = 'Tap any word to hear pronunciation & meaning before recording';
    }

    const cleanSentence = (sentence || '').trim();
    if (!cleanSentence) {
        scriptElem.innerText = 'Click "Edit text" to type your own practice sentence.';
        wordsReal = [];
        return;
    }

    wordsReal = tokenizeDisplaySentence(cleanSentence, currentLanguage);
    const ipaTokens = (ipaText || '').trim() ? (ipaText || '').trim().split(/\s+/) : [];
    wordsIpaReal = (ipaTokens.length === wordsReal.length) ? ipaTokens : [];

    scriptElem.setAttribute('dir', (currentLanguage === 'ur' || currentLanguage === 'ar') ? 'rtl' : 'ltr');
    const joiner = (currentLanguage === 'zh' || currentLanguage === 'ja') ? '' : ' ';
    scriptElem.innerHTML = wordsReal.map((word, idx) =>
        `<span class="word-badge pre-record" data-word-idx="${idx}" onclick="inspectPreRecordWord(${idx})" title="Tap to hear &amp; inspect word">${escapeHtmlStr(word)}</span>`
    ).join(joiner);
}

function toggleScriptEditMode() {
    const scriptElem = document.getElementById('original_script');
    if (!scriptElem) return;
    if (isEditingScript) {
        finishScriptEdit();
    } else {
        isEditingScript = true;
        scriptElem.innerText = currentText;
        scriptElem.setAttribute('contenteditable', 'true');
        scriptElem.classList.add('editing-active');
        scriptElem.focus();

        // Place caret at the end
        try {
            const range = document.createRange();
            const sel = window.getSelection();
            range.selectNodeContents(scriptElem);
            range.collapse(false);
            sel.removeAllRanges();
            sel.addRange(range);
        } catch (e) {}

        const editBtn = document.getElementById('btnToggleEditScript');
        if (editBtn) {
            editBtn.innerText = '✓ Done';
            editBtn.classList.add('editing');
        }
        const instrText = document.getElementById('promptInstructionText');
        if (instrText) {
            instrText.innerText = 'Type or paste your custom phrase, then click Done';
        }
    }
}

function finishScriptEdit() {
    const scriptElem = document.getElementById('original_script');
    if (!scriptElem || !isEditingScript) return;
    const edited = scriptElem.innerText.replace(/\s+/g, ' ').trim();
    if (edited && edited !== currentText) {
        currentText = edited;
        currentSampleAudioUrl = null;
    }
    hasEvaluatedCurrentPhrase = false;
    resetUserFeedback();
    renderInteractivePhrase(currentText, '');
    preloadReferenceAudio(currentText, currentLanguage);
    preloadSentenceWords(currentText, currentLanguage);
    translateCurrentPhrase();
}

function inspectPreRecordWord(wIdx) {
    if (isEditingScript) return;
    const word = wordsReal[wIdx];
    if (!word) return;

    // Highlight selected word
    document.querySelectorAll('#original_script .word-badge.pre-record').forEach((el, i) => {
        el.classList.toggle('selected-pre-word', i === wIdx);
    });

    // Play pronunciation immediately at selected Reference speed
    playSingleWord(word);

    const refIpa = wordsIpaReal[wIdx] || '';
    const offlineMatch = findOfflineWordMeaning(word, wIdx);

    // In Offline mode, show the sleek inline word meaning card inside the translation panel
    // without duplicating it in #wordInspector (keeps the distance to mic button compact!)
    if (currentTranslationMode === 'offline' && currentOfflineData && currentOfflineData.available) {
        const inspector = document.getElementById('wordInspector');
        if (inspector) inspector.classList.add('hidden');
        showOfflineWordCard(word, offlineMatch, refIpa);
        return;
    }

    // In Google Translate mode, show compact #wordInspector with Reference + IPA + Meaning
    const inspector = document.getElementById('wordInspector');
    const details = document.getElementById('inspectorDetails');
    if (inspector) inspector.classList.remove('hidden');
    if (details) details.classList.remove('hidden');

    const refEl = document.getElementById('inspectRefWord');
    if (refEl) {
        refEl.innerText = refIpa ? `${word} /${refIpa}/` : word;
    }

    const divEl = document.getElementById('inspectDivider');
    const spokenWrap = document.getElementById('inspectSpokenWrap');
    const btnUser = document.getElementById('btnInspectUserAudio');
    if (divEl) divEl.classList.add('hidden');
    if (spokenWrap) spokenWrap.classList.add('hidden');
    if (btnUser) btnUser.classList.add('hidden');

    const meaningWrap = document.getElementById('inspectMeaningWrap');
    const meaningVal = document.getElementById('inspectWordMeaning');
    if (meaningWrap && meaningVal) {
        if (offlineMatch && offlineMatch.meaning) {
            meaningVal.innerText = offlineMatch.note
                ? `${offlineMatch.meaning} (${offlineMatch.note})`
                : offlineMatch.meaning;
            meaningWrap.classList.remove('hidden');
        } else {
            meaningWrap.classList.add('hidden');
        }
    }

    const btnRef = document.getElementById('btnInspectRefAudio');
    if (btnRef) {
        btnRef.onclick = () => playSingleWord(word);
    }
}

// --- Reference Voice Speed Selector (0.25x, 0.5x, 0.75x, 1x) ---
function setReferenceSpeed(speed) {
    currentReferenceSpeed = parseFloat(speed) || 1.0;
    document.querySelectorAll('.ref-speed-btn').forEach(btn => {
        btn.classList.toggle('active', parseFloat(btn.dataset.speed) === currentReferenceSpeed);
    });
    if (referenceAudioPlayer) {
        try {
            referenceAudioPlayer.preservesPitch = true;
            referenceAudioPlayer.playbackRate = currentReferenceSpeed;
        } catch (e) {}
    }
}

// --- Audio Playback & Preloading Engine (Offline-First & Burst-Safe) ---
let referenceAudioPlayer = null;
const preloadedBlobUrls = new Map();
const inflightPreloads = new Set();
const knownCachedAudioUrls = new Set();

function toAbsAudioUrl(url) {
    try { return new URL(url, window.location.origin).href; } catch (e) { return url; }
}

// Hydrate synchronous index of locally cached MP3s from Service Worker Cache Storage
(function hydrateCachedAudioIndex() {
    if (typeof caches === 'undefined') return;
    ['talkvance-tts-v1', 'talkvance-v6'].forEach(name => {
        caches.open(name).then(c => c.keys()).then(keys => {
            keys.forEach(req => {
                if (req && req.url && (req.url.includes('/api/tts') || req.url.includes('/static/audio/'))) {
                    knownCachedAudioUrls.add(req.url);
                }
            });
        }).catch(() => {});
    });
})();

function rememberPreloadedBlob(url, blob) {
    const abs = toAbsAudioUrl(url);
    knownCachedAudioUrls.add(abs);
    if (preloadedBlobUrls.has(abs)) return preloadedBlobUrls.get(abs);
    if (preloadedBlobUrls.size >= 40) {
        const oldestKey = preloadedBlobUrls.keys().next().value;
        const oldestObj = preloadedBlobUrls.get(oldestKey);
        preloadedBlobUrls.delete(oldestKey);
        try { URL.revokeObjectURL(oldestObj); } catch (e) {}
    }
    const objUrl = URL.createObjectURL(blob);
    preloadedBlobUrls.set(abs, objUrl);
    return objUrl;
}

let refPreloadSeq = 0;

function preloadReferenceAudio(text, lang, staticUrl = null) {
    const url = staticUrl || (text ? `/api/tts?text=${encodeURIComponent(text.trim())}&lang=${encodeURIComponent(lang || 'en')}` : null);
    if (!url) return Promise.resolve(null);
    const seq = ++refPreloadSeq;
    const playBtn = document.getElementById('btnPlayReference');
    const span = playBtn ? playBtn.querySelector('span') : null;
    const restoreBtn = () => {
        if (seq !== refPreloadSeq || !playBtn) return;
        playBtn.classList.remove('loading-audio');
        if (span && span.innerText === 'Loading audio...') {
            span.innerText = (window.TalkVanceI18n && window.TalkVanceI18n.t('arena_reference')) || 'Reference';
        }
    };
    if (playBtn && !playBtn.classList.contains('playing-pulse')) {
        playBtn.classList.add('loading-audio');
        if (span) span.innerText = 'Loading audio...';
    }
    const p = window.TalkVanceAudio
        ? window.TalkVanceAudio.preloadUrl(url)
        : (navigator.onLine === false ? Promise.resolve(null) : (function () {
            const abs = toAbsAudioUrl(url);
            if (preloadedBlobUrls.has(abs) || inflightPreloads.has(abs)) return Promise.resolve(preloadedBlobUrls.get(abs) || null);
            inflightPreloads.add(abs);
            return fetch(url).then(res => (res && res.ok ? res.blob() : null)).then(blob => {
                if (blob && blob.size > 128) return rememberPreloadedBlob(url, blob);
                return null;
            }).catch(() => null).finally(() => { inflightPreloads.delete(abs); });
        })());
    return Promise.resolve(p).finally(restoreBtn);
}

// Avoid bursting /api/tts with 6 simultaneous word calls (prevents upstream throttling & fetch failures)
function preloadSentenceWords() {}

function playAudio() {
    const textToSpeak = (isEditingScript
        ? document.getElementById('original_script').innerText
        : (currentText || document.getElementById('original_script').innerText)).trim();
    if (!textToSpeak) return;

    const playBtn = document.getElementById('btnPlayReference');
    if (playBtn) {
        playBtn.classList.add('playing-pulse');
        const span = playBtn.querySelector('span');
        if (span) span.innerText = 'Playing...';
    }

    const resetPlayBtn = () => {
        if (playBtn) {
            playBtn.classList.remove('playing-pulse');
            const span = playBtn.querySelector('span');
            if (span) span.innerText = 'Reference';
        }
    };

    const targetLang = currentLanguage;
    const audioUrl = (currentSampleAudioUrl && !isEditingScript)
        ? currentSampleAudioUrl
        : `/api/tts?text=${encodeURIComponent(textToSpeak)}&lang=${encodeURIComponent(targetLang)}`;

    if (window.TalkVanceAudio) {
        window.TalkVanceAudio.play({
            url: audioUrl,
            text: textToSpeak,
            lang: targetLang,
            rate: currentReferenceSpeed,
            onEnd: resetPlayBtn,
        });
        return;
    }
    speakWithSynthFallback(textToSpeak, targetLang, resetPlayBtn);
}

let activeSingleWordPlayer = null;
const singleWordUrlCache = new Map();

function playSingleWord(word) {
    if (!word) return;
    const cleanWord = word.trim().replace(/^[\s.,\/#!$%\^&\*;:{}=\-_`~()?"'«»\u2014–…।؟،。、！？]+|[\s.,\/#!$%\^&\*;:{}=\-_`~()?"'«»\u2014–…।؟،。、！？]+$/g, '');
    if (!cleanWord) return;

    const targetLang = currentLanguage;
    const cacheKey = `${targetLang}:${cleanWord.toLowerCase()}`;
    let audioUrl = singleWordUrlCache.get(cacheKey);
    if (!audioUrl) {
        audioUrl = (window.TalkVanceEngine && window.TalkVanceEngine.getWordAudioUrlSync)
            ? window.TalkVanceEngine.getWordAudioUrlSync(cleanWord, targetLang)
            : `/api/tts?text=${encodeURIComponent(cleanWord)}&lang=${encodeURIComponent(targetLang)}`;
        if (audioUrl) singleWordUrlCache.set(cacheKey, audioUrl);
    }

    if (window.TalkVanceAudio) {
        window.TalkVanceAudio.play({
            url: audioUrl || undefined,
            text: cleanWord,
            lang: targetLang,
            rate: currentReferenceSpeed,
        });
        return;
    }
    speakWithSynthFallback(cleanWord, targetLang);
}

function playRecording(startSec = null, endSec = null) {
    if (!recordedAudioPlayer) return;

    if (startSec === null || endSec === null) {
        recordedAudioPlayer.currentTime = 0;
        recordedAudioPlayer.play();
    } else {
        recordedAudioPlayer.currentTime = Math.max(0, startSec);
        recordedAudioPlayer.play();
        const durationMs = Math.max(200, (endSec - startSec) * 1000);
        setTimeout(() => {
            recordedAudioPlayer.pause();
        }, durationMs);
    }
}

// --- Recording Management ---
async function updateRecordingState() {
    if (isRecording) {
        stopRecording();
    } else {
        await startRecording();
    }
}

async function startRecording() {
    try {
        if (!mediaStream) {
            try {
                mediaStream = await navigator.mediaDevices.getUserMedia({
                    audio: { channelCount: 1, sampleRate: 16000 }
                });
            } catch (err) {
                // Fallback for mobile devices that don't support custom sampleRate
                mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            }
        }

        const ctx = getAudioContext();
        const source = ctx.createMediaStreamSource(mediaStream);
        analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        audioChunks = [];
        let recorderOptions = {};
        if (typeof MediaRecorder !== 'undefined') {
            if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
                recorderOptions = { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 32000 };
            } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
                recorderOptions = { mimeType: 'audio/mp4', audioBitsPerSecond: 32000 };
            } else if (MediaRecorder.isTypeSupported('audio/webm')) {
                recorderOptions = { mimeType: 'audio/webm', audioBitsPerSecond: 32000 };
            }
        }
        mediaRecorder = recorderOptions.mimeType ? new MediaRecorder(mediaStream, recorderOptions) : new MediaRecorder(mediaStream);

        mediaRecorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) {
                audioChunks.push(e.data);
            }
        };

        mediaRecorder.onstop = async () => {
            await handleRecordingFinished();
        };

        mediaRecorder.start(100);
        isRecording = true;

        // UI Updates
        const btn = document.getElementById('recordAudio');
        btn.classList.add('recording');
        document.getElementById('micIcon').classList.add('hidden');
        document.getElementById('stopIcon').classList.remove('hidden');
        document.getElementById('recordStatusLabel').innerText = 'Listening... click stop when done';

        // Start Timer & Waveform
        const wfWrap = document.querySelector('.waveform-container');
        if (wfWrap) wfWrap.classList.add('active');
        startRecordingTimer();
        startWaveformAnimation();
    } catch (err) {
        console.error('Error starting recording:', err);
        alert('Please allow microphone access to practice speaking.');
    }
}

function stopRecording() {
    if (!mediaRecorder || mediaRecorder.state === 'inactive') return;

    isRecording = false;
    mediaRecorder.stop();

    // UI Updates
    const btn = document.getElementById('recordAudio');
    btn.classList.remove('recording');
    document.getElementById('micIcon').classList.remove('hidden');
    document.getElementById('stopIcon').classList.add('hidden');
    document.getElementById('recordStatusLabel').innerText = 'Analyzing phonemes with Whisper AI...';

    stopRecordingTimer();
    stopWaveformAnimation();
}

function startRecordingTimer() {
    recordingSeconds = 0;
    const timerElem = document.getElementById('recordingTimer');
    timerElem.classList.remove('hidden');
    timerElem.innerText = '00:00';

    recordingTimerInterval = setInterval(() => {
        recordingSeconds++;
        const mins = String(Math.floor(recordingSeconds / 60)).padStart(2, '0');
        const secs = String(recordingSeconds % 60).padStart(2, '0');
        timerElem.innerText = `${mins}:${secs}`;
    }, 1000);
}

function stopRecordingTimer() {
    clearInterval(recordingTimerInterval);
    document.getElementById('recordingTimer').classList.add('hidden');
}

// --- Live Waveform Visualizer ---
function startWaveformAnimation() {
    const canvas = document.getElementById('waveformCanvas');
    const canvasCtx = canvas.getContext('2d');
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    function draw() {
        visualizerAnimationId = requestAnimationFrame(draw);
        analyser.getByteFrequencyData(dataArray);

        canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

        const barWidth = (canvas.width / bufferLength) * 2.2;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
            const barHeight = (dataArray[i] / 255) * canvas.height * 0.9;
            const gradient = canvasCtx.createLinearGradient(0, canvas.height, 0, 0);
            gradient.addColorStop(0, '#6366F1');
            gradient.addColorStop(1, '#38BDF8');

            canvasCtx.fillStyle = gradient;
            canvasCtx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
            x += barWidth + 1;
        }
    }
    draw();
}

function stopWaveformAnimation() {
    if (visualizerAnimationId) {
        cancelAnimationFrame(visualizerAnimationId);
    }
    const wfWrap = document.querySelector('.waveform-container');
    if (wfWrap) wfWrap.classList.remove('active');
    const canvas = document.getElementById('waveformCanvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// --- Process Recording via Backend AI ---
async function handleRecordingFinished(customBlob = null) {
    if (customBlob) {
        audioBlob = customBlob;
    } else {
        const mime = (mediaRecorder && mediaRecorder.mimeType) ? mediaRecorder.mimeType : 'audio/webm';
        audioBlob = new Blob(audioChunks, { type: mime });
    }
    const audioUrl = URL.createObjectURL(audioBlob);
    recordedAudioPlayer = new Audio(audioUrl);
    document.getElementById('btnPlayRecorded').classList.remove('disabled');

    const rawSentence = currentText ? currentText.trim() : document.getElementById('original_script').innerText.trim();

    try {
        document.getElementById('recordStatusLabel').innerText = 'Evaluating pronunciation with Whisper AI...';
        const asrResult = await window.TalkVanceEngine.transcribeAudio(audioBlob, currentLanguage);
        const data = await window.TalkVanceEngine.evaluatePronunciation(rawSentence, asrResult, currentLanguage);
        displayAccuracyResults(data, rawSentence);
    } catch (err) {
        console.error('Error evaluating speech accuracy:', err);
        document.getElementById('recordStatusLabel').innerText = err.message || 'Could not detect clear audio. Please speak louder or closer to mic.';
    }
}

function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onload = () => resolve(reader.result);
        reader.onerror = (e) => reject(e);
    });
}

// --- Display Diagnostic Results ---
function displayAccuracyResults(data, originalSentence) {
    const accuracy = parseInt(data.pronunciation_accuracy) || 0;

    // Update Accuracy Score Display
    const accElem = document.getElementById('displayAccuracy');
    accElem.innerText = accuracy;
    if (accuracy >= 80) {
        accElem.style.color = 'var(--score-good)';
    } else if (accuracy >= 55) {
        accElem.style.color = 'var(--score-ok)';
    } else {
        accElem.style.color = 'var(--score-bad)';
    }

    // Play Feedback Audio
    playToneFeedback(accuracy);

    // Gamification & Session Counter
    practicedCount++;
    currentScore += Math.round(accuracy * (currentDifficulty === 3 ? 1.5 : 1.0));
    document.getElementById('displayCount').innerText = practicedCount;
    document.getElementById('displayScore').innerText = currentScore;

    // Show IPA Transcripts (never wipe existing target IPA if backend returns empty)
    const ipaScriptEl = document.getElementById('ipa_script');
    if (data.real_transcripts_ipa && data.real_transcripts_ipa.trim()) {
        ipaScriptEl.innerText = `/ ${data.real_transcripts_ipa.trim()} /`;
    }
    const recIpaEl = document.getElementById('recorded_ipa_script');
    if (data.ipa_transcript && data.ipa_transcript.trim()) {
        recIpaEl.innerText = `/ ${data.ipa_transcript.trim()} /`;
    } else {
        recIpaEl.innerText = '(no speech detected)';
    }
    document.getElementById('userIpaRow').classList.remove('hidden');

    // Parse Word Breakdown
    wordsReal = tokenizeDisplaySentence(originalSentence, currentLanguage);
    wordsIpaReal = (data.real_transcripts_ipa || '').split(/\s+/);
    wordsIpaSpoken = (data.matched_transcripts_ipa || '').split(/\s+/);
    wordsCategories = (data.pair_accuracy_category || '').split(/\s+/);
    wordsStartTimes = (data.start_time || '').split(/\s+/);
    wordsEndTimes = (data.end_time || '').split(/\s+/);

    const lettersCorrect = (data.is_letter_correct_all_words || '').trim().split(/\s+/);

    // Format Words with Letter-Level Colors
    const joiner = (currentLanguage === 'zh' || currentLanguage === 'ja') ? '' : ' ';
    const parts = wordsReal.map((word, wIdx) => {
        const wordLettersCorrect = lettersCorrect[wIdx] || '';
        let wordSpans = '';

        for (let lIdx = 0; lIdx < word.length; lIdx++) {
            const char = word[lIdx];
            const isCorrect = wordLettersCorrect[lIdx] === '1';
            const className = isCorrect ? 'letter-correct' : 'letter-incorrect';
            wordSpans += `<span class="${className}">${escapeHtmlStr(char)}</span>`;
        }

        const cat = parseInt(wordsCategories[wIdx]) || 0;
        let badgeClass = 'good';
        if (cat === 1) badgeClass = 'ok';
        if (cat === 2) badgeClass = 'bad';

        return `<span class="word-badge ${badgeClass}" onclick="inspectWord(${wIdx})">${wordSpans}</span>`;
    });

    document.getElementById('original_script').innerHTML = parts.join(joiner);
    const wpmTag = data.speaking_wpm ? ` · ${data.speaking_wpm} WPM` : '';
    const tipTag = data.coaching_tip ? ` · ${data.coaching_tip}` : ' - Tap any word to inspect';
    document.getElementById('recordStatusLabel').innerText = `Score: ${accuracy}%${wpmTag}${tipTag}`;

    // Render sentence phoneme diagnostic & update per-session weakness tracker
    if (window.TalkVanceDiagnostics && typeof window.TalkVanceDiagnostics.analyzeAndRender === 'function') {
        window.TalkVanceDiagnostics.analyzeAndRender({
            lang: currentLanguage,
            wordsReal,
            wordsIpaReal,
            wordsIpaSpoken,
            wordsCategories,
            accuracy,
        });
    }

    // Render Mike's energetic bottom feedback card
    const mikeBox = document.getElementById('mikeArenaCoachBox');
    if (mikeBox && window.TalkVanceMascots) {
        const weakWords = wordsReal.filter((w, i) => (parseInt(wordsCategories[i], 10) || 0) >= 1);
        const fb = window.TalkVanceMascots.mikeArenaFeedback(accuracy, weakWords);
        mikeBox.innerHTML = window.TalkVanceMascots.renderCoachCard('mike', {
            variant: 'banner',
            size: 'md',
            animated: true,
            badge: `Mike · ${accuracy}% Accuracy`,
            title: fb.title,
            message: fb.message,
            tip: fb.tip,
        });
    }
}

// --- Inspect Specific Word ---
function inspectWord(wIdx) {
    const inspector = document.getElementById('wordInspector');
    const details = document.getElementById('inspectorDetails');

    if (!wordsReal[wIdx]) return;

    // Show post-record comparison columns
    const divEl = document.getElementById('inspectDivider');
    const spokenWrap = document.getElementById('inspectSpokenWrap');
    const btnUser = document.getElementById('btnInspectUserAudio');
    if (divEl) divEl.classList.remove('hidden');
    if (spokenWrap) spokenWrap.classList.remove('hidden');
    if (btnUser) btnUser.classList.remove('hidden');

    if (inspector) inspector.classList.remove('hidden');
    if (details) details.classList.remove('hidden');

    const refWord = wordsReal[wIdx];
    const spokenWord = wordsIpaSpoken[wIdx] || '-';
    const refIpa = wordsIpaReal[wIdx] || '';

    document.getElementById('inspectRefWord').innerText = `${refWord} /${refIpa}/`;
    document.getElementById('inspectSpokenWord').innerText = `/${spokenWord}/`;

    // Show Offline Word Meaning in Word Inspector & inline card if available
    const meaningWrap = document.getElementById('inspectMeaningWrap');
    const meaningVal = document.getElementById('inspectWordMeaning');
    const offlineMatch = findOfflineWordMeaning(refWord, wIdx);
    if (meaningWrap && meaningVal) {
        if (offlineMatch && offlineMatch.meaning) {
            meaningVal.innerText = offlineMatch.note
                ? `${offlineMatch.meaning} (${offlineMatch.note})`
                : offlineMatch.meaning;
            meaningWrap.classList.remove('hidden');
        } else {
            meaningWrap.classList.add('hidden');
        }
    }
    if (currentTranslationMode === 'offline' && offlineMatch) {
        showOfflineWordCard(refWord, offlineMatch, refIpa);
    }

    // Wire Up Word Audio Buttons
    const btnRef = document.getElementById('btnInspectRefAudio');
    btnRef.onclick = () => {
        playSingleWord(refWord);
    };

    const startSec = parseFloat(wordsStartTimes[wIdx]);
    const endSec = parseFloat(wordsEndTimes[wIdx]);

    if (btnUser) {
        if (!isNaN(startSec) && !isNaN(endSec)) {
            btnUser.classList.remove('disabled');
            btnUser.onclick = () => playRecording(startSec, endSec);
        } else {
            btnUser.classList.add('disabled');
        }
    }
}

// --- About Modal ---
function openAboutModal() {
    document.getElementById('aboutModal').classList.remove('hidden');
}

function closeAboutModal(e) {
    if (!e || e.target.id === 'aboutModal' || e.target.classList.contains('modal-close-btn') || e.target.classList.contains('next-btn')) {
        document.getElementById('aboutModal').classList.add('hidden');
    }
}

// --- Dual Translation Engine (Offline All 14 Languages + Google Translate) ---
let translateDebounceTimer = null;
let currentTranslationMode = 'offline'; // 'offline' | 'google'
let currentOfflineData = { available: false, english: '', translation: '', words: [] };

function setTranslationMode(mode, skipFetch = false) {
    currentTranslationMode = mode === 'offline' ? 'offline' : 'google';

    const btnOffline = document.getElementById('btnTransOffline');
    const btnGoogle = document.getElementById('btnTransGoogle');
    const googleControls = document.getElementById('googleTransControls');
    const googlePanel = document.getElementById('googleTransPanel');
    const offlinePanel = document.getElementById('offlineTransPanel');

    if (btnOffline) btnOffline.classList.toggle('active', currentTranslationMode === 'offline');
    if (btnGoogle) btnGoogle.classList.toggle('active', currentTranslationMode === 'google');

    updateOfflineTargetLabels(currentLanguage, currentOfflineData && currentOfflineData.target_lang_name);

    if (currentTranslationMode === 'offline') {
        if (googleControls) googleControls.classList.add('hidden');
        if (googlePanel) googlePanel.classList.add('hidden');
        if (offlinePanel) offlinePanel.classList.remove('hidden');
        if (!skipFetch) {
            fetchOfflineTranslation();
        }
    } else {
        if (googleControls) googleControls.classList.remove('hidden');
        if (googlePanel) googlePanel.classList.remove('hidden');
        if (offlinePanel) offlinePanel.classList.add('hidden');
        if (!skipFetch) {
            translateCurrentPhrase();
        }
    }
}

async function fetchOfflineTranslation() {
    const rawSentence = currentText ? currentText.trim() : document.getElementById('original_script').innerText.trim();
    if (!rawSentence) {
        currentOfflineData = { available: false, english: '', translation: '', words: [] };
        renderOfflineTranslation(currentOfflineData);
        return;
    }

    try {
        const data = await window.TalkVanceEngine.getOfflineTranslation(rawSentence, currentLanguage);
        currentOfflineData = data;
        renderOfflineTranslation(data);
    } catch (err) {
        console.error('Offline translation lookup error:', err);
    }
}

function renderOfflineTranslation(data) {
    const engEl = document.getElementById('offlineEnglishText');
    const cardEl = document.getElementById('offlineWordMeaningCard');
    if (!engEl || !cardEl) return;

    cardEl.classList.add('hidden');
    updateOfflineTargetLabels(currentLanguage, data && data.target_lang_name);

    if (!data || !data.available) {
        engEl.innerText = 'Offline translation unavailable for this language. Switch to Google Translate for online translation.';
        return;
    }

    const translated = data.translation || data.english || '';
    engEl.innerText = translated || 'Tap any word above to inspect its meaning.';
}

function showOfflineWordCard(word, matchObj, refIpa = '') {
    const cardEl = document.getElementById('offlineWordMeaningCard');
    const wordEl = document.getElementById('owcWord');
    const meaningEl = document.getElementById('owcMeaning');
    const noteEl = document.getElementById('owcNote');
    const speakBtn = document.getElementById('owcSpeakBtn');
    if (!cardEl) return;

    if (wordEl) wordEl.innerText = word;
    if (meaningEl) {
        meaningEl.innerText = (matchObj && matchObj.meaning)
            ? matchObj.meaning
            : (refIpa ? `/${refIpa}/` : 'Tap Hear Word to listen');
    }
    const noteText = (matchObj && matchObj.note) ? matchObj.note : (matchObj && matchObj.meaning && refIpa ? `/${refIpa}/` : '');
    if (noteEl) {
        noteEl.innerText = noteText;
        noteEl.classList.toggle('hidden', !noteText);
    }
    if (speakBtn) {
        speakBtn.onclick = () => playSingleWord(word);
    }
    cardEl.classList.remove('hidden');
}

function selectOfflineWord(idx, speakWord = false) {
    const words = (currentOfflineData && currentOfflineData.words) ? currentOfflineData.words : [];
    const item = words[idx];
    if (!item) return;

    showOfflineWordCard(item.word, item, wordsIpaReal[idx] || '');
    if (speakWord) {
        playSingleWord(item.word);
    }
}

function findOfflineWordMeaning(word, wIdx) {
    const words = (currentOfflineData && currentOfflineData.words) ? currentOfflineData.words : [];
    if (words[wIdx] && words[wIdx].meaning) {
        return words[wIdx];
    }
    const clean = (word || '').replace(/\u0130/g, 'i').toLowerCase().replace(/\u0307/g, '').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
    return words.find(w => (w.clean || '').replace(/\u0307/g, '') === clean) || null;
}

function copyOfflineTranslation() {
    const el = document.getElementById('offlineEnglishText');
    if (!el) return;
    const text = el.innerText.trim();
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
        const orig = el.innerText;
        el.innerText = '✓ Copied offline translation!';
        setTimeout(() => { el.innerText = orig; }, 1500);
    });
}

async function translateCurrentPhrase() {
    if (currentTranslationMode === 'offline') {
        await fetchOfflineTranslation();
        return;
    }
    const rawSentence = currentText ? currentText.trim() : document.getElementById('original_script').innerText.trim();
    const transElem = document.getElementById('translated_script');
    if (!transElem) return;

    if (!rawSentence) {
        transElem.innerText = '';
        return;
    }

    const select = document.getElementById('targetTransLang');
    const targetLang = select ? select.value : 'id';

    transElem.innerText = 'Translating with Google...';

    try {
        const res = await fetch('/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                text: rawSentence,
                source_lang: currentLanguage,
                target_lang: targetLang
            })
        });

        const data = await res.json();
        if (data.translated_text) {
            transElem.innerText = data.translated_text;
        } else {
            transElem.innerText = 'Translation unavailable';
        }
    } catch (err) {
        console.error('Translation error:', err);
        transElem.innerText = 'Translation service unreachable';
    }
}

let translatedAudioPlayer = null;

function speakTranslatedPhrase() {
    const text = document.getElementById('translated_script').innerText.trim();
    if (!text || text.includes('Translating')) return;

    const select = document.getElementById('targetTransLang');
    const rawTarget = select ? select.value : 'id';
    const langCode = rawTarget === 'zh-CN' ? 'zh' : rawTarget;

    if (translatedAudioPlayer) {
        try { translatedAudioPlayer.pause(); } catch (e) {}
        translatedAudioPlayer = null;
    }

    if (navigator.onLine === false) {
        speakWithSynthFallback(text, langCode);
        return;
    }

    let handled = false;
    const fallbackOnce = () => {
        if (handled) return;
        handled = true;
        speakWithSynthFallback(text, langCode);
    };

    const audioUrl = `/api/tts?text=${encodeURIComponent(text)}&lang=${encodeURIComponent(langCode)}`;
    translatedAudioPlayer = new Audio(audioUrl);
    translatedAudioPlayer.onerror = fallbackOnce;
    const p = translatedAudioPlayer.play();
    if (p !== undefined) {
        p.catch(fallbackOnce);
    }
}

function copyTranslatedPhrase() {
    const text = document.getElementById('translated_script').innerText.trim();
    if (!text || text.includes('Translating')) return;

    navigator.clipboard.writeText(text).then(() => {
        const transElem = document.getElementById('translated_script');
        const origText = transElem.innerText;
        transElem.innerText = '✓ Copied to clipboard!';
        setTimeout(() => {
            transElem.innerText = origText;
        }, 1500);
    });
}

// Real-time re-translation & Enter-to-finish when user edits target sentence
document.addEventListener('DOMContentLoaded', () => {
    const scriptElem = document.getElementById('original_script');
    if (scriptElem) {
        scriptElem.addEventListener('input', () => {
            if (!isEditingScript) return;
            currentText = scriptElem.innerText.trim();
            clearTimeout(translateDebounceTimer);
            translateDebounceTimer = setTimeout(translateCurrentPhrase, 700);
        });
        scriptElem.addEventListener('keydown', (e) => {
            if (isEditingScript && e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                finishScriptEdit();
            }
        });
    }
});

// ==========================================================================
// Practice Mode Switcher
// ==========================================================================
let currentPracticeMode = 'accuracy'; // 'accuracy' | 'shadowing'

function switchPracticeMode(mode) {
    currentPracticeMode = mode;
    const tabAcc = document.getElementById('tabAccuracy');
    const tabShad = document.getElementById('tabShadowing');
    const viewAcc = document.getElementById('accuracyView');
    const viewShad = document.getElementById('shadowingView');

    if (mode === 'accuracy') {
        if (tabAcc) tabAcc.classList.add('active');
        if (tabShad) tabShad.classList.remove('active');
        if (viewAcc) viewAcc.classList.remove('hidden');
        if (viewShad) viewShad.classList.add('hidden');
    } else {
        if (tabAcc) tabAcc.classList.remove('active');
        if (tabShad) tabShad.classList.add('active');
        if (viewAcc) viewAcc.classList.add('hidden');
        if (viewShad) viewShad.classList.remove('hidden');
    }
}

// ==========================================================================
// Shadowing Studio Engine
// ==========================================================================
let shadowSpeed = 1.0;
let shadowNativeAudio = null;
let shadowLearnerAudio = null;
let shadowLearnerBlob = null;
let shadowNativeDuration = 0;
let shadowLearnerDuration = 0;
let isShadowRecording = false;
let shadowMediaRecorder = null;
let shadowAudioChunks = [];
let shadowCountdownInterval = null;
let shadowRecordTimeout = null;

function setShadowSpeed(speed) {
    shadowSpeed = parseFloat(speed);
    document.querySelectorAll('.shadow-speed-btn').forEach(btn => {
        btn.classList.toggle('active', parseFloat(btn.dataset.speed) === shadowSpeed);
    });
}

function updateShadowBanner(status, title, desc, icon = '') {
    const banner = document.getElementById('shadowStatusBanner');
    const iconEl = document.getElementById('shadowBannerIcon');
    const titleEl = document.getElementById('shadowBannerTitle');
    const descEl = document.getElementById('shadowBannerDesc');

    if (banner) {
        banner.className = `shadow-banner status-${status}`;
    }
    if (iconEl) iconEl.innerText = icon;
    if (titleEl) titleEl.innerText = title;
    if (descEl) descEl.innerText = desc;
}

async function startShadowingFlow() {
    const phrase = document.getElementById('original_script').innerText.trim();
    if (!phrase) return;

    // Reset previous session
    if (shadowNativeAudio) shadowNativeAudio.pause();
    if (shadowLearnerAudio) shadowLearnerAudio.pause();
    if (shadowCountdownInterval) clearInterval(shadowCountdownInterval);
    if (shadowRecordTimeout) clearTimeout(shadowRecordTimeout);

    document.getElementById('shadowDeck').classList.add('hidden');
    document.getElementById('btnStartShadowFlow').classList.add('hidden');
    document.getElementById('btnStopShadowEarly').classList.add('hidden');
    document.getElementById('shadowCountdownOverlay').classList.add('hidden');

    // Stage 1: Play Native Speech Model
    updateShadowBanner('listening', 'Step 1: Listening to Native Model', 'Focus on native rhythm, syllable stress, and vowel pauses...', '');

    const shadowAudioUrl = (currentSampleAudioUrl && !isEditingScript)
        ? currentSampleAudioUrl
        : `/api/tts?text=${encodeURIComponent(phrase)}&lang=${encodeURIComponent(currentLanguage)}`;
    const shadowAbs = toAbsAudioUrl(shadowAudioUrl);
    const shadowReadyBlob = preloadedBlobUrls.get(shadowAbs);

    let shadowAdvanced = false;
    const advanceToCountdownOnce = (startMs) => {
        if (shadowAdvanced) return;
        shadowAdvanced = true;
        if (!shadowNativeDuration || shadowNativeDuration <= 0) {
            shadowNativeDuration = startMs ? Math.max(1.2, (Date.now() - startMs) / 1000) : Math.max(2, phrase.split(/\s+/).length * 0.4);
        }
        document.getElementById('nativeDuration').innerText = `${shadowNativeDuration.toFixed(1)}s`;
        startShadowCountdown();
    };

    if (navigator.onLine === false && !shadowReadyBlob && !knownCachedAudioUrls.has(shadowAbs)) {
        const t0 = Date.now();
        speakWithSynthFallback(phrase, currentLanguage, () => advanceToCountdownOnce(t0));
        return;
    }

    shadowNativeAudio = new Audio(shadowReadyBlob || shadowAudioUrl);
    shadowNativeAudio.preservesPitch = true;
    shadowNativeAudio.playbackRate = shadowSpeed;

    let audioStartTime = 0;

    shadowNativeAudio.onloadedmetadata = () => {
        if (shadowNativeAudio.duration && isFinite(shadowNativeAudio.duration)) {
            shadowNativeDuration = shadowNativeAudio.duration;
        }
    };

    shadowNativeAudio.onplay = () => {
        audioStartTime = Date.now();
    };

    shadowNativeAudio.onended = () => advanceToCountdownOnce(audioStartTime);

    const onShadowAudioFail = () => {
        if (shadowAdvanced) return;
        const t0 = Date.now();
        speakWithSynthFallback(phrase, currentLanguage, () => advanceToCountdownOnce(t0));
    };

    shadowNativeAudio.onerror = onShadowAudioFail;

    try {
        await shadowNativeAudio.play();
    } catch (e) {
        onShadowAudioFail();
    }
}

function startShadowCountdown() {
    updateShadowBanner('countdown', 'Step 2: Get Ready...', 'Inhale gently and prepare your mouth to shadow the phrase.', '');
    const overlay = document.getElementById('shadowCountdownOverlay');
    const digitEl = document.getElementById('countdownNumber');
    const captionEl = document.getElementById('countdownText');

    overlay.classList.remove('hidden');
    let count = 3;
    digitEl.innerText = count;
    captionEl.innerText = 'Prepare to repeat...';

    shadowCountdownInterval = setInterval(() => {
        count--;
        if (count > 0) {
            digitEl.innerText = count;
            digitEl.style.animation = 'none';
            void digitEl.offsetWidth;
            digitEl.style.animation = 'popNumber 0.8s ease';
        } else if (count === 0) {
            digitEl.innerText = 'Speak!';
            captionEl.innerText = 'Shadow with native rhythm!';
        } else {
            clearInterval(shadowCountdownInterval);
            overlay.classList.add('hidden');
            startShadowRecording();
        }
    }, 750);
}

async function startShadowRecording() {
    try {
        if (!mediaStream) {
            mediaStream = await navigator.mediaDevices.getUserMedia({
                audio: { channelCount: 1, sampleRate: 16000 }
            });
        }

        shadowAudioChunks = [];
        shadowMediaRecorder = new MediaRecorder(mediaStream);

        shadowMediaRecorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) {
                shadowAudioChunks.push(e.data);
            }
        };

        const recordStartTime = Date.now();

        shadowMediaRecorder.onstop = () => {
            shadowLearnerDuration = (Date.now() - recordStartTime) / 1000;
            finishShadowSession();
        };

        shadowMediaRecorder.start(100);
        isShadowRecording = true;

        updateShadowBanner('recording', 'Step 3: Recording Shadow Repetition', 'Speak naturally, matching the native tempo...', '');
        document.getElementById('btnStopShadowEarly').classList.remove('hidden');

        // Auto-stop after native duration + 1.8s cushion (or 12s max)
        const maxRecordMs = Math.min(12000, Math.max(3000, (shadowNativeDuration + 1.8) * 1000));
        shadowRecordTimeout = setTimeout(() => {
            if (isShadowRecording) {
                stopShadowRecordingEarly();
            }
        }, maxRecordMs);

    } catch (err) {
        console.error('Shadow recording error:', err);
        alert('Please allow microphone access to practice shadowing.');
        resetShadowControls();
    }
}

function stopShadowRecordingEarly() {
    if (shadowRecordTimeout) clearTimeout(shadowRecordTimeout);
    if (shadowMediaRecorder && shadowMediaRecorder.state !== 'inactive') {
        isShadowRecording = false;
        shadowMediaRecorder.stop();
    }
}

function finishShadowSession() {
    resetShadowControls();
    updateShadowBanner('finished', 'Shadow Complete! Review Your Prosody', 'Compare your recording with the native speaker below.', '');

    shadowLearnerBlob = new Blob(shadowAudioChunks, { type: 'audio/wav' });
    shadowLearnerAudio = new Audio(URL.createObjectURL(shadowLearnerBlob));

    // Update Learner Duration
    document.getElementById('learnerDuration').innerText = `${shadowLearnerDuration.toFixed(1)}s`;

    // Compute Cadence & Rhythm Score
    calculateCadenceMetrics();

    // Show A/B Comparison Deck
    document.getElementById('shadowDeck').classList.remove('hidden');
}

function resetShadowControls() {
    isShadowRecording = false;
    document.getElementById('btnStartShadowFlow').classList.remove('hidden');
    document.getElementById('btnStopShadowEarly').classList.add('hidden');
}

function calculateCadenceMetrics() {
    if (!shadowNativeDuration || shadowNativeDuration <= 0) shadowNativeDuration = 2.5;
    if (!shadowLearnerDuration || shadowLearnerDuration <= 0) shadowLearnerDuration = 2.5;

    const diff = Math.abs(shadowLearnerDuration - shadowNativeDuration);
    const ratio = shadowLearnerDuration / shadowNativeDuration;

    // Cadence match algorithm
    let score = Math.round(100 - (diff / shadowNativeDuration) * 75);
    score = Math.max(52, Math.min(98, score));

    const scoreBadge = document.getElementById('cadenceScoreVal');
    if (scoreBadge) scoreBadge.innerText = `${score}%`;

    const diagIcon = document.getElementById('diagIcon');
    const diagHeadline = document.getElementById('diagHeadline');
    const diagDetails = document.getElementById('diagDetails');

    if (ratio >= 0.85 && ratio <= 1.15) {
        diagIcon.innerText = '';
        diagHeadline.innerText = 'Outstanding Cadence & Rhythm!';
        diagDetails.innerText = 'Your speech tempo closely mirrors the native speaker. Great control of pauses and vowel elongation!';
    } else if (ratio > 1.15) {
        diagIcon.innerText = '';
        diagHeadline.innerText = 'Slightly Slower Than Native';
        diagDetails.innerText = 'Try connecting words more fluidly (linking / liaison) and reducing unstressed grammatical function words.';
    } else {
        diagIcon.innerText = '';
        diagHeadline.innerText = 'A Bit Rushed';
        diagDetails.innerText = 'Give full duration to stressed vowel sounds and ensure consonant clusters are clearly articulated without rushing.';
    }
}

// Track Playbacks
let nativeTrackInterval = null;
let learnerTrackInterval = null;

function playNativeShadow() {
    if (!shadowNativeAudio) return;
    if (shadowLearnerAudio) shadowLearnerAudio.pause();

    shadowNativeAudio.currentTime = 0;
    const bar = document.getElementById('nativeProgressBar');

    if (nativeTrackInterval) clearInterval(nativeTrackInterval);
    nativeTrackInterval = setInterval(() => {
        if (shadowNativeAudio.duration) {
            const pct = (shadowNativeAudio.currentTime / shadowNativeAudio.duration) * 100;
            if (bar) bar.style.width = `${pct}%`;
        }
    }, 50);

    shadowNativeAudio.onended = () => {
        clearInterval(nativeTrackInterval);
        if (bar) bar.style.width = '100%';
        setTimeout(() => { if (bar) bar.style.width = '0%'; }, 500);
    };

    shadowNativeAudio.play();
}

function playLearnerShadow() {
    if (!shadowLearnerAudio) return;
    if (shadowNativeAudio) shadowNativeAudio.pause();

    shadowLearnerAudio.currentTime = 0;
    const bar = document.getElementById('learnerProgressBar');

    if (learnerTrackInterval) clearInterval(learnerTrackInterval);
    learnerTrackInterval = setInterval(() => {
        if (shadowLearnerAudio.duration) {
            const pct = (shadowLearnerAudio.currentTime / shadowLearnerAudio.duration) * 100;
            if (bar) bar.style.width = `${pct}%`;
        }
    }, 50);

    shadowLearnerAudio.onended = () => {
        clearInterval(learnerTrackInterval);
        if (bar) bar.style.width = '100%';
        setTimeout(() => { if (bar) bar.style.width = '0%'; }, 500);
    };

    shadowLearnerAudio.play();
}

function playDualSync() {
    if (!shadowNativeAudio || !shadowLearnerAudio) return;

    shadowNativeAudio.currentTime = 0;
    shadowLearnerAudio.currentTime = 0;

    const nativeBar = document.getElementById('nativeProgressBar');
    const learnerBar = document.getElementById('learnerProgressBar');

    if (nativeTrackInterval) clearInterval(nativeTrackInterval);
    if (learnerTrackInterval) clearInterval(learnerTrackInterval);

    nativeTrackInterval = setInterval(() => {
        if (shadowNativeAudio.duration) {
            const pct = (shadowNativeAudio.currentTime / shadowNativeAudio.duration) * 100;
            if (nativeBar) nativeBar.style.width = `${pct}%`;
        }
    }, 50);

    learnerTrackInterval = setInterval(() => {
        if (shadowLearnerAudio.duration) {
            const pct = (shadowLearnerAudio.currentTime / shadowLearnerAudio.duration) * 100;
            if (learnerBar) learnerBar.style.width = `${pct}%`;
        }
    }, 50);

    shadowNativeAudio.play();
    shadowLearnerAudio.play();
}

async function evaluateShadowWithWhisper() {
    if (!shadowLearnerBlob) return;

    // Switch to accuracy view so the user sees the phoneme breakdown
    switchPracticeMode('accuracy');

    // Transfer shadow audio to main recording state
    audioBlob = shadowLearnerBlob;
    recordedAudioPlayer = new Audio(URL.createObjectURL(audioBlob));
    document.getElementById('btnPlayRecorded').classList.remove('disabled');

    // Trigger full Whisper AI scoring
    document.getElementById('recordStatusLabel').innerText = 'Analyzing shadowing phonemes with Whisper AI...';
    await handleRecordingFinished(shadowLearnerBlob);
}


// --- First-Visit 2-Slide Welcome Onboarding Overlay ---
function initWelcomeOverlay() {
    const overlay = document.getElementById('welcomeOverlay');
    if (!overlay) return;
    if (localStorage.getItem('talkvance_welcome_seen_v2') !== '1') {
        openWelcomeOverlay();
    }
}

function openWelcomeOverlay() {
    const overlay = document.getElementById('welcomeOverlay');
    const slide1 = document.getElementById('welcomeSlide1');
    const slide2 = document.getElementById('welcomeSlide2');
    const video = document.getElementById('welcomeVideo');
    if (!overlay || !slide1 || !slide2) return;

    slide1.classList.remove('slide-hidden', 'slide-fade-out', 'slide-fade-in');
    slide2.classList.add('slide-hidden');
    slide2.classList.remove('slide-fade-out', 'slide-fade-in');
    overlay.classList.remove('hidden', 'fade-out');

    if (video) {
        try {
            video.currentTime = 0;
            const p = video.play();
            if (p !== undefined) p.catch(() => {});
        } catch (e) {}
    }
}

function welcomeNextSlide() {
    const slide1 = document.getElementById('welcomeSlide1');
    const slide2 = document.getElementById('welcomeSlide2');
    const video = document.getElementById('welcomeVideo');
    if (!slide1 || !slide2) return;

    slide1.classList.add('slide-fade-out');
    setTimeout(() => {
        if (video) {
            try { video.pause(); } catch (e) {}
        }
        slide1.classList.add('slide-hidden');
        slide1.classList.remove('slide-fade-out');

        slide2.classList.remove('slide-hidden');
        slide2.classList.add('slide-fade-in');
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                slide2.classList.remove('slide-fade-in');
            });
        });
    }, 280);
}

function finishWelcomeOverlay() {
    const overlay = document.getElementById('welcomeOverlay');
    const video = document.getElementById('welcomeVideo');
    try { localStorage.setItem('talkvance_welcome_seen_v2', '1'); } catch (e) {}
    if (video) {
        try { video.pause(); } catch (e) {}
    }
    if (!overlay) return;
    overlay.classList.add('fade-out');
    setTimeout(() => {
        overlay.classList.add('hidden');
        overlay.classList.remove('fade-out');
    }, 360);
}

document.addEventListener('DOMContentLoaded', initWelcomeOverlay);
