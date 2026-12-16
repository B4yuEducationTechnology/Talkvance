/**
 * TalkVance Unified Audio Controller, Persistent Cache & Gentle Web Audio SFX Engine (v2)
 * 1. Eliminates double-playback via a strict global monotonic playSeq lock & AbortError suppression.
 * 2. Eliminates playback delays via RAM Blob LRU + persistent Cache API + strict 3.2s abort timeout.
 * 3. Eliminates language-switch audio lag via warmLanguage() + mascot-colored readiness loader/timer.
 * 4. Synthesizes zero-latency, warm, non-intimidating acoustic feedback chimes (Correct / Close / Retry).
 */
(function () {
    'use strict';

    // =========================================================================
    // 1. GENTLE WEB AUDIO SFX ENGINE (Zero Network Latency, Never Intimidating)
    // =========================================================================
    let sfxCtx = null;
    const SFX_KEY = 'talkvance_sfx_enabled';

    function isSfxEnabled() {
        try {
            return localStorage.getItem(SFX_KEY) !== 'false';
        } catch (e) {
            return true;
        }
    }

    function getSfxContext() {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        if (!sfxCtx) sfxCtx = new Ctx();
        if (sfxCtx.state === 'suspended') {
            try { sfxCtx.resume(); } catch (e) {}
        }
        return sfxCtx;
    }

    function playToneNote(ctx, freq, startOffset, duration, peakGain, type = 'sine') {
        const now = ctx.currentTime + startOffset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peakGain, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
    }

    const TalkVanceSFX = {
        isEnabled: isSfxEnabled,
        setEnabled(enabled) {
            try { localStorage.setItem(SFX_KEY, enabled ? 'true' : 'false'); } catch (e) {}
        },
        playCorrect() {
            if (!isSfxEnabled()) return;
            try {
                const ctx = getSfxContext();
                if (!ctx) return;
                playToneNote(ctx, 1046.5, 0.0, 0.24, 0.11, 'sine');
                playToneNote(ctx, 1318.5, 0.08, 0.32, 0.12, 'triangle');
            } catch (e) {}
        },
        playClose() {
            if (!isSfxEnabled()) return;
            try {
                const ctx = getSfxContext();
                if (!ctx) return;
                playToneNote(ctx, 784.0, 0.0, 0.20, 0.085, 'sine');
                playToneNote(ctx, 880.0, 0.10, 0.24, 0.085, 'sine');
            } catch (e) {}
        },
        playRetry() {
            if (!isSfxEnabled()) return;
            try {
                const ctx = getSfxContext();
                if (!ctx) return;
                playToneNote(ctx, 329.6, 0.0, 0.16, 0.065, 'sine');
                playToneNote(ctx, 293.7, 0.09, 0.20, 0.055, 'sine');
            } catch (e) {}
        },
        playByScore(score) {
            const s = Number(score) || 0;
            if (s >= 80) this.playCorrect();
            else if (s >= 55) this.playClose();
            else this.playRetry();
        },
        playCue() {
            if (!isSfxEnabled()) return;
            try {
                const ctx = getSfxContext();
                if (!ctx) return;
                playToneNote(ctx, 880.0, 0.0, 0.28, 0.09, 'sine');
            } catch (e) {}
        },
        playDotUnlock() {
            if (!isSfxEnabled()) return;
            try {
                const ctx = getSfxContext();
                if (!ctx) return;
                playToneNote(ctx, 783.99, 0.00, 0.16, 0.09, 'sine');
                playToneNote(ctx, 987.77, 0.07, 0.18, 0.095, 'sine');
                playToneNote(ctx, 1174.66, 0.14, 0.28, 0.11, 'triangle');
            } catch (e) {}
        },
        playPathUnlock() {
            if (!isSfxEnabled()) return;
            try {
                const ctx = getSfxContext();
                if (!ctx) return;
                playToneNote(ctx, 523.25, 0.00, 0.20, 0.09, 'sine');
                playToneNote(ctx, 659.25, 0.08, 0.22, 0.10, 'sine');
                playToneNote(ctx, 783.99, 0.16, 0.24, 0.10, 'triangle');
                playToneNote(ctx, 1046.50, 0.24, 0.42, 0.12, 'triangle');
            } catch (e) {}
        },
        playPageFlip() {
            if (!isSfxEnabled()) return;
            try {
                const ctx = getSfxContext();
                if (!ctx) return;
                const dur = 0.22;
                const len = Math.floor(ctx.sampleRate * dur);
                const buf = ctx.createBuffer(1, len, ctx.sampleRate);
                const data = buf.getChannelData(0);
                for (let i = 0; i < len; i++) {
                    const t = i / len;
                    const env = Math.sin(Math.PI * t) * Math.pow(1 - t, 0.65);
                    data[i] = (Math.random() * 2 - 1) * env * 0.22;
                }
                const src = ctx.createBufferSource();
                src.buffer = buf;
                const filter = ctx.createBiquadFilter();
                filter.type = 'bandpass';
                filter.frequency.setValueAtTime(900, ctx.currentTime);
                filter.frequency.exponentialRampToValueAtTime(2400, ctx.currentTime + dur);
                filter.Q.value = 1.2;
                const gain = ctx.createGain();
                gain.gain.setValueAtTime(0.35, ctx.currentTime);
                src.connect(filter);
                filter.connect(gain);
                gain.connect(ctx.destination);
                src.start();
            } catch (e) {}
        },
    };

    // =========================================================================
    // 2. UNIFIED LOW-LATENCY AUDIO & PERSISTENT CACHE CONTROLLER
    // =========================================================================
    let playSeq = 0;
    let activePlayer = null;
    const blobCache = new Map();       // absUrl -> blobUrl
    const inflight = new Map();        // absUrl -> Promise<blobUrl|null>
    const warmedLangs = new Set();     // lang codes already warmed this session (0ms re-switch)
    const MAX_BLOBS = 128;
    const TTS_CACHE_NAME = 'talkvance-tts-cache-v1';
    const FETCH_TIMEOUT_MS = 4500;

    function primeVoices() {
        try {
            if (window.speechSynthesis && typeof window.speechSynthesis.getVoices === 'function') {
                window.speechSynthesis.getVoices();
            }
        } catch (e) {}
    }

    function isLanguageWarmed(lang) {
        return warmedLangs.has(String(lang || 'en').toLowerCase());
    }

    const LANG_TAG_MAP = {
        en: 'en-US', de: 'de-DE', az: 'az-AZ', id: 'id-ID', es: 'es-ES',
        zh: 'zh-CN', tr: 'tr-TR', it: 'it-IT', ru: 'ru-RU', fr: 'fr-FR',
        hi: 'hi-IN', ur: 'ur-PK', ja: 'ja-JP', ko: 'ko-KR', ar: 'ar-SA',
        vi: 'vi-VN', th: 'th-TH', ms: 'ms-MY', pt: 'pt-BR',
    };
    const LANG_NAMES = {
        en: 'English', de: 'Deutsch', az: 'Azərbaycan dili', id: 'Bahasa Indonesia',
        es: 'Español', zh: '中文 (Chinese)', tr: 'Türkçe', it: 'Italiano',
        ru: 'Русский (Russian)', fr: 'Français', hi: 'हिन्दी (Hindi)', ur: 'اردو (Urdu)',
        ja: '日本語 (Japanese)', ko: '한국어 (Korean)', ar: 'العربية (Arabic)', vi: 'Tiếng Việt',
        th: 'ไทย (Thai)', ms: 'Bahasa Melayu', pt: 'Português',
    };
    const WARMUP_PING_TEXT = {
        en: 'Hello', de: 'Hallo', az: 'Salam', id: 'Halo', es: 'Hola',
        zh: '你好', tr: 'Merhaba', it: 'Ciao', ru: 'Привет', fr: 'Bonjour',
        hi: 'नमस्ते', ur: 'سلام', ja: 'こんにちは', ko: '안녕하세요', ar: 'مرحبا', pt: 'Olá',
    };
    const FAMILY_FALLBACK = { az: 'tr', ur: 'hi', id: 'ms', ms: 'id' };

    // Mascot color themes for the language-switch audio readiness pill
    const MASCOT_PALETTES = {
        mike:   { name: 'Mike',     from: '#0284c7', to: '#38bdf8', glow: 'rgba(56,189,248,0.34)',  ring: '#38bdf8' },
        graham: { name: 'Graham',   from: '#7c3aed', to: '#c084fc', glow: 'rgba(168,85,247,0.34)',  ring: '#a855f7' },
        paige:  { name: 'Paige',    from: '#059669', to: '#34d399', glow: 'rgba(52,211,153,0.34)',  ring: '#10b981' },
        romeo:  { name: 'Romeo',    from: '#d97706', to: '#fbbf24', glow: 'rgba(251,191,36,0.34)',  ring: '#f59e0b' },
        aya:    { name: 'Aya',      from: '#e11d48', to: '#fb7185', glow: 'rgba(251,113,133,0.34)', ring: '#f43f5e' },
        fray:   { name: 'Mr. Fray', from: '#ea580c', to: '#fb923c', glow: 'rgba(251,146,60,0.34)',  ring: '#f97316' },
        all:    { name: 'TalkVance', from: '#0ea5e9', to: '#a855f7', glow: 'rgba(99,102,241,0.34)', ring: '#38bdf8', multi: true },
    };

    function detectPageMascot() {
        const p = (window.location && window.location.pathname || '').toLowerCase();
        if (p.includes('grammar')) return 'graham';
        if (p.includes('stor')) return 'paige';
        if (p.includes('convers') || p.includes('roleplay')) return 'romeo';
        if (p.includes('ielts')) return 'aya';
        if (p.includes('framework')) return 'fray';
        if (p.includes('arena') || p.includes('main') || p.includes('phonic') || p.includes('alphabet')) return 'mike';
        return 'all';
    }

    function toAbsUrl(url) {
        try { return new URL(url, window.location.origin).href; } catch (e) { return url; }
    }

    function putBlobCache(abs, blob) {
        if (!blob || blob.size <= 128) return null;
        if (blobCache.has(abs)) return blobCache.get(abs);
        if (blobCache.size >= MAX_BLOBS) {
            const oldest = blobCache.keys().next().value;
            try { URL.revokeObjectURL(blobCache.get(oldest)); } catch (e) {}
            blobCache.delete(oldest);
        }
        const bUrl = URL.createObjectURL(blob);
        blobCache.set(abs, bUrl);
        return bUrl;
    }

    async function readPersistentCache(abs) {
        if (typeof caches === 'undefined') return null;
        try {
            const c = await caches.open(TTS_CACHE_NAME);
            const match = await c.match(abs);
            if (!match || !match.ok) return null;
            const b = await match.blob();
            return putBlobCache(abs, b);
        } catch (e) {
            return null;
        }
    }

    function writePersistentCache(abs, responseClone) {
        if (typeof caches === 'undefined' || !responseClone) return;
        caches.open(TTS_CACHE_NAME)
            .then(c => c.put(abs, responseClone))
            .catch(() => {});
    }

    function stopAll() {
        playSeq += 1;
        if (activePlayer) {
            try {
                activePlayer.onended = null;
                activePlayer.onerror = null;
                activePlayer.onplaying = null;
                activePlayer.pause();
                activePlayer.removeAttribute('src');
            } catch (e) {}
            activePlayer = null;
        }
        try {
            if (window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
                window.speechSynthesis.cancel();
            }
        } catch (e) {}
        return playSeq;
    }

    function speakSynth(text, lang, rate, seq, onEnd) {
        if (seq !== playSeq) return;
        const synth = window.speechSynthesis;
        if (!synth || !text) {
            if (seq === playSeq && onEnd) onEnd();
            return;
        }
        try {
            if (synth.paused) synth.resume();
            if (synth.speaking || synth.pending) synth.cancel();
        } catch (e) {}

        const code = String(lang || 'en').toLowerCase();
        const targetTag = LANG_TAG_MAP[code] || 'en-US';
        const voices = synth.getVoices() || [];
        const findVoice = (pref) =>
            voices.find(v => v.lang && (v.lang.toLowerCase().startsWith(pref) || v.lang.replace('_', '-').toLowerCase().startsWith(pref))) || null;

        let voice = findVoice(code);
        if (!voice && FAMILY_FALLBACK[code]) voice = findVoice(FAMILY_FALLBACK[code]);

        let done = false;
        const finishOnce = () => {
            if (done) return;
            done = true;
            if (seq === playSeq && onEnd) onEnd();
        };

        const launch = (vObj, tag, allowRetry) => {
            if (seq !== playSeq) return;
            const u = new SpeechSynthesisUtterance(text);
            u.lang = tag;
            if (vObj) u.voice = vObj;
            u.rate = Math.max(0.4, Math.min(2.0, rate || 1.0));
            window._tvActiveUtterance = u;
            u.onend = finishOnce;
            u.onerror = () => {
                if (seq !== playSeq) return;
                if (allowRetry && voices.length > 0) {
                    const defV = voices.find(v => v.default) || voices[0];
                    launch(defV, defV.lang || 'en-US', false);
                } else {
                    finishOnce();
                }
            };
            synth.speak(u);
        };
        launch(voice, voice ? voice.lang : targetTag, !voice);
    }

    function preloadUrl(url, timeoutMs = FETCH_TIMEOUT_MS) {
        if (!url) return Promise.resolve(null);
        const abs = toAbsUrl(url);
        if (blobCache.has(abs)) return Promise.resolve(blobCache.get(abs));
        if (inflight.has(abs)) return inflight.get(abs);

        const p = (async () => {
            try {
                // 1. Check persistent Cache API (~3-5ms, works across reloads & offline!)
                const cached = await readPersistentCache(abs);
                if (cached) return cached;
                if (navigator.onLine === false) return null;

                // 2. Network fetch with strict abort timeout so slow endpoints never stall playback
                const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
                const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
                try {
                    const r = await fetch(abs, ctrl ? { signal: ctrl.signal } : undefined);
                    if (!r || !r.ok) return null;
                    const ct = (r.headers.get('content-type') || '').toLowerCase();
                    if (ct && !ct.includes('audio') && !ct.includes('octet-stream')) return null;
                    try { writePersistentCache(abs, r.clone()); } catch (e) {}
                    const b = await r.blob();
                    return putBlobCache(abs, b);
                } finally {
                    if (timer) clearTimeout(timer);
                }
            } catch (e) {
                return null;
            } finally {
                inflight.delete(abs);
            }
        })();

        inflight.set(abs, p);
        return p;
    }

    function buildTtsUrl(text, lang = 'en') {
        const isNetlify = typeof window.TalkVanceEngine !== 'undefined' || Boolean(window.TALKVANCE_NETLIFY);
        return isNetlify
            ? `/api/tts?text=${encodeURIComponent(text)}&lang=${encodeURIComponent(lang)}`
            : `/tts_stream?text=${encodeURIComponent(text)}&lang=${encodeURIComponent(lang)}&rate=+0%`;
    }

    function preloadText(text, lang = 'en', timeoutMs = FETCH_TIMEOUT_MS) {
        if (!text) return Promise.resolve(null);
        return preloadUrl(buildTtsUrl(text, lang), timeoutMs);
    }

    function play({ url, text = '', lang = 'en', rate = 1.0, onEnd = null }) {
        const seq = stopAll();
        const finalUrl = url || (text ? buildTtsUrl(text, lang) : '');
        if (!finalUrl && !text) {
            if (onEnd) onEnd();
            return;
        }

        const abs = finalUrl ? toAbsUrl(finalUrl) : '';
        const cachedBlob = abs ? blobCache.get(abs) : null;

        const startPlayer = (src) => {
            if (seq !== playSeq) return;
            let settled = false;
            let started = false;
            let stallTimer = null;
            const clearWatchdog = () => {
                if (stallTimer) {
                    clearTimeout(stallTimer);
                    stallTimer = null;
                }
            };
            const handleError = (err) => {
                clearWatchdog();
                if (seq !== playSeq) return;
                if (err && err.name === 'AbortError') return;
                if (settled) return;
                settled = true;
                if (activePlayer === player) {
                    try { activePlayer.onended = null; activePlayer.onerror = null; activePlayer.pause(); } catch (e) {}
                    activePlayer = null;
                }
                if (text) speakSynth(text, lang, rate, seq, onEnd);
                else if (onEnd) onEnd();
            };

            const player = new Audio(src);
            activePlayer = player;
            player.preservesPitch = true;
            player.playbackRate = rate || 1.0;
            player.onplaying = () => {
                started = true;
                clearWatchdog();
            };
            player.onended = () => {
                clearWatchdog();
                if (seq !== playSeq) return;
                settled = true;
                if (activePlayer === player) activePlayer = null;
                if (onEnd) onEnd();
            };
            player.onerror = () => handleError(null);

            if (text && !String(src).startsWith('blob:')) {
                stallTimer = setTimeout(() => {
                    if (!started && !settled && seq === playSeq) {
                        handleError(new Error('Audio timeout'));
                    }
                }, FETCH_TIMEOUT_MS);
            }

            const pr = player.play();
            if (pr !== undefined) {
                pr.then(() => {
                    if (seq !== playSeq) {
                        clearWatchdog();
                        try { player.pause(); } catch (e) {}
                        return;
                    }
                    player.preservesPitch = true;
                    player.playbackRate = rate || 1.0;
                }).catch(handleError);
            }
        };

        // 0ms RAM hit
        if (cachedBlob) {
            startPlayer(cachedBlob);
            return;
        }

        // Fast fetch (checks persistent Cache API first, then 3.2s bounded network fetch)
        preloadUrl(finalUrl, FETCH_TIMEOUT_MS).then(bUrl => {
            if (seq !== playSeq) return;
            if (bUrl) {
                startPlayer(bUrl);
            } else if (text) {
                // Fast fallback to native Web Speech instead of hanging on broken/slow network
                speakSynth(text, lang, rate, seq, onEnd);
            } else if (onEnd) {
                onEnd();
            }
        });
    }

    // =========================================================================
    // 3. MASCOT-COLORED LANGUAGE AUDIO READINESS LOADER & TIMER
    // =========================================================================
    let warmSeq = 0;
    let loaderTimerInterval = null;
    let loaderHideTimeout = null;

    function ensureLoaderStyles() {
        if (document.getElementById('tv-lang-audio-loader-style')) return;
        const style = document.createElement('style');
        style.id = 'tv-lang-audio-loader-style';
        style.textContent = `
            #tvLangAudioLoader {
                position: fixed;
                bottom: 22px;
                right: 22px;
                z-index: 9990;
                min-width: 248px;
                max-width: min(330px, calc(100vw - 32px));
                padding: 12px 15px 11px;
                border-radius: 16px;
                background: var(--tv-loader-bg, rgba(15, 23, 42, 0.94));
                color: var(--tv-loader-fg, #f8fafc);
                border: 1.5px solid var(--tv-mascot-ring, #38bdf8);
                box-shadow: 0 12px 32px rgba(2, 6, 23, 0.28), 0 0 22px var(--tv-mascot-glow, rgba(56, 189, 248, 0.34));
                backdrop-filter: blur(12px);
                -webkit-backdrop-filter: blur(12px);
                font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
                transform: translateY(18px) scale(0.96);
                opacity: 0;
                pointer-events: none;
                transition: opacity 0.22s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
            }
            html[data-theme="light"] #tvLangAudioLoader,
            body.light-theme #tvLangAudioLoader {
                --tv-loader-bg: rgba(255, 255, 255, 0.96);
                --tv-loader-fg: #0f172a;
                box-shadow: 0 12px 28px rgba(15, 23, 42, 0.14), 0 0 18px var(--tv-mascot-glow, rgba(56, 189, 248, 0.26));
            }
            #tvLangAudioLoader.visible {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
            .tv-al-top {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
                font-size: 0.82rem;
                font-weight: 700;
                letter-spacing: -0.01em;
                margin-bottom: 8px;
            }
            .tv-al-left {
                display: flex;
                align-items: center;
                gap: 8px;
                min-width: 0;
            }
            .tv-al-dot {
                width: 10px;
                height: 10px;
                border-radius: 50%;
                flex-shrink: 0;
                background: linear-gradient(135deg, var(--tv-mascot-from, #0284c7), var(--tv-mascot-to, #38bdf8));
                box-shadow: 0 0 10px var(--tv-mascot-glow, rgba(56, 189, 248, 0.6));
                animation: tvAlPulse 1s ease-in-out infinite;
            }
            #tvLangAudioLoader.ready .tv-al-dot {
                animation: none;
            }
            .tv-al-timer {
                font-variant-numeric: tabular-nums;
                font-size: 0.74rem;
                font-weight: 700;
                padding: 2px 7px;
                border-radius: 999px;
                background: var(--tv-mascot-glow, rgba(56, 189, 248, 0.2));
                color: var(--tv-mascot-ring, #38bdf8);
                flex-shrink: 0;
            }
            .tv-al-track {
                width: 100%;
                height: 6px;
                border-radius: 999px;
                background: rgba(148, 163, 184, 0.24);
                overflow: hidden;
            }
            .tv-al-bar {
                height: 100%;
                width: 12%;
                border-radius: 999px;
                background: var(--tv-mascot-grad, linear-gradient(90deg, #0284c7, #38bdf8));
                transition: width 0.18s ease-out;
            }
            .tv-al-sub {
                margin-top: 6px;
                font-size: 0.72rem;
                opacity: 0.78;
                display: flex;
                align-items: center;
                justify-content: space-between;
            }
            @keyframes tvAlPulse {
                0%, 100% { transform: scale(1); opacity: 1; }
                50% { transform: scale(1.28); opacity: 0.65; }
            }
            @media (max-width: 600px) {
                #tvLangAudioLoader {
                    left: 14px;
                    right: 14px;
                    bottom: 14px;
                    max-width: none;
                }
            }
        `;
        document.head.appendChild(style);
    }

    function getLoaderEl(mascotKey) {
        if (!document.body) return null;
        ensureLoaderStyles();
        let el = document.getElementById('tvLangAudioLoader');
        if (!el) {
            el = document.createElement('div');
            el.id = 'tvLangAudioLoader';
            el.setAttribute('role', 'status');
            el.setAttribute('aria-live', 'polite');
            el.innerHTML = `
                <div class="tv-al-top">
                    <div class="tv-al-left">
                        <span class="tv-al-dot" aria-hidden="true"></span>
                        <span id="tvAlTitle">Preparing audio...</span>
                    </div>
                    <span id="tvAlTimer" class="tv-al-timer">0.0s</span>
                </div>
                <div class="tv-al-track"><div id="tvAlBar" class="tv-al-bar"></div></div>
                <div class="tv-al-sub">
                    <span id="tvAlSub">Warming voice cache</span>
                    <span id="tvAlPct">12%</span>
                </div>
            `;
            document.body.appendChild(el);
        }
        const pal = MASCOT_PALETTES[mascotKey] || MASCOT_PALETTES[detectPageMascot()] || MASCOT_PALETTES.all;
        el.style.setProperty('--tv-mascot-from', pal.from);
        el.style.setProperty('--tv-mascot-to', pal.to);
        el.style.setProperty('--tv-mascot-ring', pal.ring);
        el.style.setProperty('--tv-mascot-glow', pal.glow);
        const grad = pal.multi
            ? 'linear-gradient(90deg, #38bdf8, #a855f7, #34d399, #fbbf24, #fb7185, #fb923c)'
            : `linear-gradient(90deg, ${pal.from}, ${pal.to})`;
        el.style.setProperty('--tv-mascot-grad', grad);
        return el;
    }

    function clearLoaderTimers() {
        if (loaderTimerInterval) { clearInterval(loaderTimerInterval); loaderTimerInterval = null; }
        if (loaderHideTimeout) { clearTimeout(loaderHideTimeout); loaderHideTimeout = null; }
    }

    /**
     * Begin a mascot-colored language audio readiness loader.
     * Returns a handle `{ finish(), waitFor(promise) }` so callers can either pass
     * texts/urls directly OR tie it to an async sample fetch + preload.
     */
    function startLangLoader(lang = 'en', opts = {}) {
        const seq = ++warmSeq;
        const code = String(lang || 'en').toLowerCase();
        const langLabel = opts.label || LANG_NAMES[code] || code.toUpperCase();
        const mascot = opts.mascot || detectPageMascot();
        const el = getLoaderEl(mascot);
        clearLoaderTimers();

        // Trigger OS voice list refresh for instant Web Speech readiness too
        primeVoices();

        const startTs = performance.now();
        let pct = warmedLangs.has(code) ? 68 : 22;
        let finished = false;

        const titleEl = el && el.querySelector('#tvAlTitle');
        const timerEl = el && el.querySelector('#tvAlTimer');
        const barEl = el && el.querySelector('#tvAlBar');
        const subEl = el && el.querySelector('#tvAlSub');
        const pctEl = el && el.querySelector('#tvAlPct');

        if (el) {
            el.classList.remove('ready');
            el.classList.add('visible');
            if (titleEl) titleEl.textContent = `Preparing ${langLabel} audio...`;
            if (subEl) subEl.textContent = warmedLangs.has(code) ? 'Loading cached voice' : 'Syncing voice & audio cache';
            if (timerEl) timerEl.textContent = '0.0s';
            if (barEl) barEl.style.width = `${pct}%`;
            if (pctEl) pctEl.textContent = `${pct}%`;
        }

        loaderTimerInterval = setInterval(() => {
            if (seq !== warmSeq || finished) return;
            const elapsed = (performance.now() - startTs) / 1000;
            pct = Math.min(92, pct + (pct < 55 ? 8 : pct < 80 ? 3 : 1));
            if (timerEl) timerEl.textContent = `${elapsed.toFixed(1)}s`;
            if (barEl) barEl.style.width = `${pct}%`;
            if (pctEl) pctEl.textContent = `${Math.round(pct)}%`;
            if (subEl && elapsed >= 2.2) {
                subEl.textContent = 'Still downloading native audio...';
            }
        }, 120);

        const finish = (readyNote, fastHide = false, loadedRealAudio = true) => {
            if (seq !== warmSeq || finished) return;
            finished = true;
            if (loadedRealAudio) {
                warmedLangs.add(code);
            }
            clearLoaderTimers();
            const elapsed = Math.max(0.1, (performance.now() - startTs) / 1000);
            if (el) {
                if (loadedRealAudio) {
                    el.classList.add('ready');
                    if (titleEl) titleEl.textContent = `${langLabel} audio ready`;
                    if (subEl) subEl.textContent = readyNote || 'Native voice cached';
                    if (barEl) barEl.style.width = '100%';
                    if (pctEl) pctEl.textContent = '100%';
                } else {
                    el.classList.remove('ready');
                    if (titleEl) titleEl.textContent = `${langLabel} browser voice active`;
                    if (subEl) subEl.textContent = readyNote || 'Using instant browser voice';
                    if (barEl) barEl.style.width = `${Math.max(50, Math.round(pct))}%`;
                    if (pctEl) pctEl.textContent = 'Fallback';
                }
                if (timerEl) timerEl.textContent = `${elapsed.toFixed(1)}s`;
                loaderHideTimeout = setTimeout(() => {
                    if (seq === warmSeq && el) el.classList.remove('visible');
                }, fastHide ? 520 : (loadedRealAudio ? 800 : 1200));
            }
        };

        // Honest ceiling: never falsely mark native audio "ready" or poison warmedLangs on timeout
        const safetyTimer = setTimeout(() => finish('Using instant browser voice', false, false), opts.maxWaitMs || 5200);

        return {
            seq,
            finish(note, fastHide = false, loadedRealAudio = true) {
                clearTimeout(safetyTimer);
                finish(note, fastHide, loadedRealAudio);
            },
            waitFor(promise) {
                Promise.resolve(promise)
                    .then((val) => {
                        clearTimeout(safetyTimer);
                        const hasReal = Array.isArray(val) ? val.some(Boolean) : Boolean(val);
                        finish(hasReal ? 'Native voice cached' : 'Using instant browser voice', false, hasReal);
                    })
                    .catch(() => {
                        clearTimeout(safetyTimer);
                        finish('Using instant browser voice', false, false);
                    });
            },
        };
    }

    function warmLanguage(lang = 'en', opts = {}) {
        const code = String(lang || 'en').toLowerCase();
        const texts = Array.isArray(opts.texts)
            ? opts.texts.filter(Boolean).slice(0, 2)
            : (opts.text ? [opts.text] : []);

        // 0ms fast-path ONLY when language truly cached real audio in this session and no explicit new clips requested
        if (warmedLangs.has(code) && !opts.url && texts.length === 0) {
            primeVoices();
            if (!opts.silent) {
                const loader = startLangLoader(code, opts);
                loader.finish('Instant (cached)', true, true);
            }
            return Promise.resolve([]);
        }

        const loader = startLangLoader(code, opts);
        const tasks = [];

        if (opts.url) {
            tasks.push(preloadUrl(opts.url, FETCH_TIMEOUT_MS));
        }

        if (texts.length > 0) {
            texts.forEach(t => tasks.push(preloadText(t, code, FETCH_TIMEOUT_MS)));
        } else if (!opts.url) {
            const ping = WARMUP_PING_TEXT[code] || 'Hello';
            tasks.push(preloadText(ping, code, FETCH_TIMEOUT_MS));
        }

        const allP = Promise.all(tasks);
        loader.waitFor(allP);
        return allP;
    }

    window.TalkVanceSFX = TalkVanceSFX;
    window.TalkVanceAudio = {
        play,
        playText(text, lang = 'en', rate = 1.0, onEnd = null) {
            play({ url: buildTtsUrl(text, lang), text, lang, rate, onEnd });
        },
        preloadUrl,
        preloadText,
        buildTtsUrl,
        warmLanguage,
        startLangLoader,
        isLanguageWarmed,
        primeVoices,
        detectPageMascot,
        stopAll,
        stop: stopAll,
        speakSynth(text, lang = 'en', rate = 1.0, onEnd = null) {
            const seq = stopAll();
            speakSynth(text, lang, rate, seq, onEnd);
        },
    };
})();
