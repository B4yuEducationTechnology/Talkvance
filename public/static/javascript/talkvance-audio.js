/**
 * TalkVance Unified Audio Controller & Gentle Web Audio SFX Engine (v1)
 * 1. Eliminates double-playback via a strict global monotonic playSeq lock & AbortError suppression.
 * 2. Eliminates audio delays via in-memory Blob LRU caching, inflight fetch deduplication, and silent preloading.
 * 3. Synthesizes zero-latency, warm, non-intimidating acoustic feedback chimes (Correct / Close / Retry).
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

        // Smooth musical bell envelope (soft attack, natural warm decay, zero clicks)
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
        // Warm, joyful bell ding (C6 -> E6, bright & rewarding)
        playCorrect() {
            if (!isSfxEnabled()) return;
            try {
                const ctx = getSfxContext();
                if (!ctx) return;
                playToneNote(ctx, 1046.5, 0.0, 0.24, 0.11, 'sine');
                playToneNote(ctx, 1318.5, 0.08, 0.32, 0.12, 'triangle');
            } catch (e) {}
        },
        // Encouraging, warm "close / almost there" double-chime (G5 -> A5)
        playClose() {
            if (!isSfxEnabled()) return;
            try {
                const ctx = getSfxContext();
                if (!ctx) return;
                playToneNote(ctx, 784.0, 0.0, 0.20, 0.085, 'sine');
                playToneNote(ctx, 880.0, 0.10, 0.24, 0.085, 'sine');
            } catch (e) {}
        },
        // Ultra-gentle, non-intimidating soft marimba nudge (E4 -> D4, quiet & calm)
        playRetry() {
            if (!isSfxEnabled()) return;
            try {
                const ctx = getSfxContext();
                if (!ctx) return;
                playToneNote(ctx, 329.6, 0.0, 0.16, 0.065, 'sine');
                playToneNote(ctx, 293.7, 0.09, 0.20, 0.055, 'sine');
            } catch (e) {}
        },
        // Score-based convenience helper (0-100 scale)
        playByScore(score) {
            const s = Number(score) || 0;
            if (s >= 80) this.playCorrect();
            else if (s >= 55) this.playClose();
            else this.playRetry();
        },
        // Subtle timer transition cue (e.g., Part 2 Prep -> Speak)
        playCue() {
            if (!isSfxEnabled()) return;
            try {
                const ctx = getSfxContext();
                if (!ctx) return;
                playToneNote(ctx, 880.0, 0.0, 0.28, 0.09, 'sine');
            } catch (e) {}
        },
    };

    // =========================================================================
    // 2. UNIFIED ANTI-DOUBLE-PLAY AUDIO & TTS CONTROLLER
    // =========================================================================
    let playSeq = 0;
    let activePlayer = null;
    const blobCache = new Map();       // absUrl -> blobUrl
    const inflight = new Map();        // absUrl -> Promise<blobUrl|null>
    const MAX_BLOBS = 64;

    const LANG_TAG_MAP = {
        en: 'en-US', de: 'de-DE', az: 'az-AZ', id: 'id-ID', es: 'es-ES',
        zh: 'zh-CN', tr: 'tr-TR', it: 'it-IT', ru: 'ru-RU', fr: 'fr-FR',
        hi: 'hi-IN', ur: 'ur-PK', ja: 'ja-JP', ko: 'ko-KR', ar: 'ar-SA',
        vi: 'vi-VN', th: 'th-TH', ms: 'ms-MY',
    };
    const FAMILY_FALLBACK = { az: 'tr', ur: 'hi', id: 'ms', ms: 'id' };

    function toAbsUrl(url) {
        try { return new URL(url, window.location.origin).href; } catch (e) { return url; }
    }

    function stopAll() {
        playSeq += 1;
        if (activePlayer) {
            try {
                activePlayer.onended = null;
                activePlayer.onerror = null;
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

    function preloadUrl(url) {
        if (!url || navigator.onLine === false) return Promise.resolve(null);
        const abs = toAbsUrl(url);
        if (blobCache.has(abs)) return Promise.resolve(blobCache.get(abs));
        if (inflight.has(abs)) return inflight.get(abs);

        const p = fetch(abs)
            .then(r => (r && r.ok ? r.blob() : null))
            .then(b => {
                inflight.delete(abs);
                if (b && b.size > 128) {
                    if (blobCache.size >= MAX_BLOBS) {
                        const oldest = blobCache.keys().next().value;
                        try { URL.revokeObjectURL(blobCache.get(oldest)); } catch (e) {}
                        blobCache.delete(oldest);
                    }
                    const bUrl = URL.createObjectURL(b);
                    blobCache.set(abs, bUrl);
                    return bUrl;
                }
                return null;
            })
            .catch(() => {
                inflight.delete(abs);
                return null;
            });
        inflight.set(abs, p);
        return p;
    }

    function buildTtsUrl(text, lang = 'en') {
        const isNetlify = typeof window.TalkVanceEngine !== 'undefined';
        return isNetlify
            ? `/api/tts?text=${encodeURIComponent(text)}&lang=${encodeURIComponent(lang)}`
            : `/tts_stream?text=${encodeURIComponent(text)}&lang=${encodeURIComponent(lang)}&rate=+0%`;
    }

    function preloadText(text, lang = 'en') {
        if (!text) return Promise.resolve(null);
        return preloadUrl(buildTtsUrl(text, lang));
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

        // Offline and not cached in memory? Speak synchronously right inside tap gesture!
        if (navigator.onLine === false && !cachedBlob) {
            speakSynth(text, lang, rate, seq, onEnd);
            return;
        }

        const startPlayer = (src) => {
            if (seq !== playSeq) return;
            let settled = false;
            const handleError = (err) => {
                // CRITICAL: Ignore AbortError or stale playSeq so interrupted audio NEVER doubles!
                if (seq !== playSeq) return;
                if (err && err.name === 'AbortError') return;
                if (settled) return;
                settled = true;
                if (activePlayer === player) {
                    try { activePlayer.onended = null; activePlayer.onerror = null; } catch (e) {}
                    activePlayer = null;
                }
                if (text) speakSynth(text, lang, rate, seq, onEnd);
                else if (onEnd) onEnd();
            };

            const player = new Audio(src);
            activePlayer = player;
            player.preservesPitch = true;
            player.playbackRate = rate || 1.0;
            player.onended = () => {
                if (seq !== playSeq) return;
                settled = true;
                if (activePlayer === player) activePlayer = null;
                if (onEnd) onEnd();
            };
            player.onerror = () => handleError(null);

            const pr = player.play();
            if (pr !== undefined) {
                pr.then(() => {
                    if (seq !== playSeq) {
                        try { player.pause(); } catch (e) {}
                        return;
                    }
                    player.preservesPitch = true;
                    player.playbackRate = rate || 1.0;
                }).catch(handleError);
            }
        };

        if (cachedBlob) {
            startPlayer(cachedBlob);
            return;
        }

        // If a preload fetch for this exact URL is already in flight, reuse it instead of fetching twice!
        if (inflight.has(abs)) {
            inflight.get(abs).then(bUrl => {
                if (seq !== playSeq) return;
                startPlayer(bUrl || finalUrl);
            });
            return;
        }

        // Start immediate streaming AND cache in background for instant replays
        startPlayer(finalUrl);
        preloadUrl(finalUrl);
    }

    window.TalkVanceSFX = TalkVanceSFX;
    window.TalkVanceAudio = {
        play,
        playText(text, lang = 'en', rate = 1.0, onEnd = null) {
            play({ url: buildTtsUrl(text, lang), text, lang, rate, onEnd });
        },
        preloadUrl,
        preloadText,
        stopAll,
        speakSynth(text, lang = 'en', rate = 1.0, onEnd = null) {
            const seq = stopAll();
            speakSynth(text, lang, rate, seq, onEnd);
        },
    };
})();
