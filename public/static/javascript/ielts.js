/**
 * TalkVance IELTS Speaking Coach & 2026 Exam Studio (v2)
 * Dedicated Hub -> 7 Separate Sections: What is IELTS? | Part 1 | Part 2 | Part 3 | IELTS 21 (2026) Mock Tests 1-4 | 32 Idioms | 32 Cohesive Agents
 * Uses TalkVanceAudio (anti-double-play + preloader) and TalkVanceSFX (gentle acoustic chimes).
 */
(function () {
    'use strict';

    const IS_NETLIFY = typeof window.TalkVanceEngine !== 'undefined';
    const DATA_VER = '15';
    const DEV_UNLOCK_KEY = 'talkvance_dev_unlock';
    const DEV_SECRET_CODE = '3333';

    let ieltsData = null;
    let activeSection = 'hub'; // 'hub' | 'overview' | 'part1' | 'part2' | 'part3' | 'mock' | 'idioms' | 'cohesive'
    let selectedL1 = localStorage.getItem('talkvance_grammar_l1') || 'id';

    const partState = {
        part1: { step: 1, maxUnlocked: 1, warmupIdx: 0, guidedIdx: 0, guidedAttempts: {}, freeIdx: 0, results: [] },
        part2: { step: 1, maxUnlocked: 1, sprintSec: 60, sprintNotes: ['', '', '', ''], selectedCardIdx: 0, results: [] },
        part3: { step: 1, maxUnlocked: 1, guidedIdx: 0, guidedAttempts: {}, freeIdx: 0, results: [] },
    };

    let mockState = null;

    // Idioms & Cohesive Agents: clean randomized single-card flow + optional "Others" picker drawer!
    const vocabState = {
        idioms: { filter: 'all', showOthers: false, currentId: null, bag: [], attempts: {}, done: {}, lastRepeat: null, lastEval: null },
        cohesive: { filter: 'all', showOthers: false, currentId: null, bag: [], attempts: {}, done: {}, lastRepeat: null, lastEval: null },
    };

    let activeInterval = null;
    let recTimerInterval = null;
    let recStartTime = 0;
    let mediaStream = null;
    let mediaRecorder = null;
    let audioChunks = [];
    let isRecording = false;
    let activeMicHandler = null;
    let toastTimer = null;

    const ICO = {
        mic: '<svg class="tv-ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/></svg>',
        vol: '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
        clock: '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
        check: '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
        alert: '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
        lock: '<svg class="tv-ico" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
        spark: '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/></svg>',
        eyeOff: '<svg class="tv-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>',
        eye: '<svg class="tv-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
        repeat: '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
        target: '<svg class="tv-ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
        chev: '<svg class="tv-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>',
        info: '<svg class="tv-ico" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
        chat: '<svg class="tv-ico" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
        globe: '<svg class="tv-ico" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
        link: '<svg class="tv-ico" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
        list: '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
    };

    const SECTION_META = {
        overview: { badge: 'Guide', title: 'What is IELTS Speaking?' },
        part1: { badge: 'Part 1 Studio', title: 'Part 1: Short Everyday Answers' },
        part2: { badge: 'Part 2 Studio', title: 'Part 2: The 2-Minute Long Turn' },
        part3: { badge: 'Part 3 Studio', title: 'Part 3: Abstract Two-Way Discussion' },
        mock: { badge: '2026 Exam Simulation', title: 'IELTS 21 Academic 2026 Mock Tests' },
        idioms: { badge: 'Vocabulary Studio', title: '32 Modern Idioms & Natural Phrases' },
        cohesive: { badge: 'Fluency Studio', title: '32 Cohesive Agents & Linkers' },
    };

    function esc(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function isDevUnlocked() {
        try { return localStorage.getItem(DEV_UNLOCK_KEY) === DEV_SECRET_CODE; } catch (e) { return false; }
    }

    function showToast(msg) {
        let toast = document.getElementById('gmLockToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'gmLockToast';
            toast.className = 'gm-lock-toast';
            document.body.appendChild(toast);
        }
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
    }

    function fmtSec(sec) {
        const s = Math.max(0, Math.floor(sec || 0));
        const m = Math.floor(s / 60);
        const r = s % 60;
        return `${m}:${r < 10 ? '0' : ''}${r}`;
    }

    function highlightSpan(sentence, target) {
        if (!target) return esc(sentence);
        const escapedTarget = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`(${escapedTarget})`, 'i');
        return esc(sentence).replace(re, '<span class="ie-orange-hl">$1</span>');
    }

    function playChimeBeep() {
        if (window.TalkVanceSFX) window.TalkVanceSFX.playCue();
    }

    function playBandSfx(band) {
        if (!window.TalkVanceSFX) return;
        const b = Number(band) || 0;
        if (b >= 7.0) window.TalkVanceSFX.playCorrect();
        else if (b >= 6.0) window.TalkVanceSFX.playClose();
        else window.TalkVanceSFX.playRetry();
    }

    function clearTimersAndMedia() {
        if (activeInterval) { clearInterval(activeInterval); activeInterval = null; }
        if (recTimerInterval) { clearInterval(recTimerInterval); recTimerInterval = null; }
        stopRecordingIfActive(true);
        if (window.TalkVanceAudio) window.TalkVanceAudio.stopAll();
    }

    window.playIeltsAudio = function (text, rate = 1.0, onEnd = null) {
        if (!text) return;
        if (window.TalkVanceAudio) {
            window.TalkVanceAudio.playText(text, 'en', rate, onEnd);
        }
    };

    function preloadIeltsAudio(text) {
        if (text && window.TalkVanceAudio) {
            window.TalkVanceAudio.preloadText(text, 'en');
        }
    }

    // -------------------------------------------------------------------------
    // Shared Mic Recording + Transcription Pipeline
    // -------------------------------------------------------------------------
    function blobToBase64(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
        });
    }

    async function transcribeEn(blob, wordTimestamps = false) {
        if (IS_NETLIFY) {
            return await window.TalkVanceEngine.transcribeAudio(blob, 'en', wordTimestamps ? 'words' : 'fast');
        }
        const b64 = await blobToBase64(blob);
        const res = await fetch('/api/transcribe_grammar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ base64Audio: b64 }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Transcription failed');
        return data;
    }

    async function evalReadAloud(targetText, blob) {
        if (IS_NETLIFY) {
            const asr = await window.TalkVanceEngine.transcribeAudio(blob, 'en', 'words');
            return await window.TalkVanceEngine.evaluatePronunciation(targetText, asr, 'en');
        }
        const b64 = await blobToBase64(blob);
        const res = await fetch('/GetAccuracyFromRecordedAudio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: targetText, base64Audio: b64, language: 'en' }),
        });
        return await res.json();
    }

    function stopRecordingIfActive(cancelCallback = false) {
        if (recTimerInterval) { clearInterval(recTimerInterval); recTimerInterval = null; }
        if (cancelCallback) activeMicHandler = null;
        if (isRecording && mediaRecorder && mediaRecorder.state !== 'inactive') {
            isRecording = false;
            try { mediaRecorder.stop(); } catch (e) {}
        }
        isRecording = false;
        document.querySelectorAll('.ie-mic-btn.recording').forEach(b => b.classList.remove('recording'));
    }

    async function toggleMic(btnId, statusId, timerId, onFinishBlob) {
        if (isRecording) {
            const statusEl = document.getElementById(statusId);
            if (statusEl) statusEl.innerText = 'Analyzing your speech...';
            stopRecordingIfActive(false);
            return;
        }
        if (window.TalkVanceAudio) window.TalkVanceAudio.stopAll();
        const btn = document.getElementById(btnId);
        const statusEl = document.getElementById(statusId);
        const timerEl = timerId ? document.getElementById(timerId) : null;

        try {
            if (!mediaStream) {
                try {
                    mediaStream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, sampleRate: 16000 } });
                } catch {
                    mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                }
            }
            audioChunks = [];
            let opts = {};
            if (typeof MediaRecorder !== 'undefined') {
                if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) opts = { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 32000 };
                else if (MediaRecorder.isTypeSupported('audio/mp4')) opts = { mimeType: 'audio/mp4', audioBitsPerSecond: 32000 };
                else if (MediaRecorder.isTypeSupported('audio/webm')) opts = { mimeType: 'audio/webm', audioBitsPerSecond: 32000 };
            }
            activeMicHandler = onFinishBlob;
            recStartTime = Date.now();
            mediaRecorder = opts.mimeType ? new MediaRecorder(mediaStream, opts) : new MediaRecorder(mediaStream);
            mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) audioChunks.push(e.data); };
            mediaRecorder.onstop = () => {
                const durSec = Math.max(1, Math.round((Date.now() - recStartTime) / 1000));
                const mime = (mediaRecorder && mediaRecorder.mimeType) || 'audio/webm';
                const blob = new Blob(audioChunks, { type: mime });
                const cb = activeMicHandler;
                activeMicHandler = null;
                if (cb) cb(blob, durSec);
            };
            mediaRecorder.start(100);
            isRecording = true;
            if (btn) btn.classList.add('recording');
            if (statusEl) statusEl.innerText = 'Recording... tap the mic button again when finished.';
            if (timerEl) {
                timerEl.innerText = '0:00';
                recTimerInterval = setInterval(() => {
                    const el = document.getElementById(timerId);
                    if (el) el.innerText = fmtSec((Date.now() - recStartTime) / 1000);
                }, 250);
            }
        } catch (err) {
            if (statusEl) statusEl.innerText = 'Please allow microphone access to practice speaking.';
        }
    }

    // -------------------------------------------------------------------------
    // Shared Renderers
    // -------------------------------------------------------------------------
    function renderFrameworkRow(label, blocks) {
        return `
            <div class="gm-formula-row">
                <span class="gm-formula-label">${esc(label)}</span>
                <div class="gm-formula-blocks">
                    ${blocks.map(b => b.role === 'op'
                        ? `<span class="gm-op">${esc(b.text)}</span>`
                        : `<span class="ie-fw-block ie-fw-${b.role}">${esc(b.text)}</span>`
                    ).join('')}
                </div>
            </div>
        `;
    }

    function renderPracticeDiagnosticHtml(data, transcript, durSec) {
        const b = data.bands || {};
        const p = data.pointers || {};
        const tCls = data.timing_status === 'green' ? 'ok' : 'warn';
        return `
            <div class="ie-diag-card">
                <div class="ie-diag-top">
                    <div class="ie-band-pill-lg"><span>Est. Band</span><strong>${Number(b.overall || 6.5).toFixed(1)}</strong></div>
                    <div class="ie-band-mini-grid">
                        <div class="ie-band-mini"><span>Fluency</span><strong>${Number(b.fluency || 6.5).toFixed(1)}</strong></div>
                        <div class="ie-band-mini"><span>Lexical</span><strong>${Number(b.lexical || 6.5).toFixed(1)}</strong></div>
                        <div class="ie-band-mini"><span>Grammar</span><strong>${Number(b.grammar || 6.5).toFixed(1)}</strong></div>
                        <div class="ie-band-mini"><span>Articulation</span><strong>${Number(b.pronunciation || 6.5).toFixed(1)}</strong></div>
                    </div>
                </div>
                <div class="ie-heard-box"><strong>Transcript (${durSec}s):</strong> <em>"${esc(transcript)}"</em></div>
                <div class="ie-timing-pill ${tCls}">${ICO.clock} ${esc(data.timing_note || '')}</div>
                ${typeof data.i_count === 'number' && data._showICount ? `<div class="ie-timing-pill ${data.i_count <= 1 ? 'ok' : 'warn'}">"I" Count: <strong>${data.i_count}</strong> (Goal: max 1 in Part 3 Zoom-Out!)</div>` : ''}
                ${(data.linkers_detected && data.linkers_detected.length)
                    ? `<div class="ie-linkers-found">Cohesive Linkers Used: ${data.linkers_detected.map(l => `<span class="ie-orange-hl">${esc(l)}</span>`).join(' ')}</div>`
                    : ''}
                <div class="ie-4color-grid">
                    <div class="ie-ptr ie-ptr-green"><strong>Strength &amp; Logic</strong><p>${esc(p.green || '')}</p></div>
                    <div class="ie-ptr ie-ptr-orange"><strong>Cohesion &amp; Flow</strong><p>${esc(p.orange || '')}</p></div>
                    <div class="ie-ptr ie-ptr-red"><strong>Fix Needed</strong><p>${esc(p.red || '')}</p></div>
                    <div class="ie-ptr ie-ptr-blue"><strong>Band-Up Coaching</strong><p>${esc(p.blue || '')}</p></div>
                </div>
                ${data.lexical_upgrade && data.lexical_upgrade.to ? `<div class="ie-lex-up"><strong>Lexical Upgrade:</strong> ${esc(data.lexical_upgrade.from)} &rarr; <span class="ie-orange-hl">${esc(data.lexical_upgrade.to)}</span></div>` : ''}
                ${data.band_up_rewrite ? `
                    <div class="ie-rewrite-box">
                        <div class="ie-rewrite-head">
                            <strong>Band 7.5 to 8.0 Model Rewrite (Preserving Your Idea)</strong>
                            <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(data.band_up_rewrite).replace(/"/g, '&quot;')})">${ICO.vol} Listen</button>
                        </div>
                        <p>${esc(data.band_up_rewrite)}</p>
                    </div>
                ` : ''}
            </div>
        `;
    }

    // -------------------------------------------------------------------------
    // App Initialization & Hub / Dedicated Section Router
    // -------------------------------------------------------------------------
    async function initIeltsApp() {
        const url = IS_NETLIFY ? `/data/ielts_data.json?v=${DATA_VER}` : '/api/ielts';
        try {
            const res = await fetch(url);
            ieltsData = await res.json();
        } catch (err) {
            const st = document.getElementById('ieltsStage');
            if (st) st.innerHTML = '<div class="gm-empty-state">Could not load IELTS Speaking Studio data. Please refresh.</div>';
            return;
        }
        window.openIeltsHub();
    }

    window.openIeltsHub = function () {
        clearTimersAndMedia();
        activeSection = 'hub';
        mockState = null;
        document.getElementById('ieltsHubHero')?.classList.remove('hidden');
        document.getElementById('ieltsSectionBar')?.classList.add('hidden');
        renderIeltsHub();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.selectIeltsTab = function (section) {
        clearTimersAndMedia();
        activeSection = section;
        if (!ieltsData) return;

        if (section === 'hub') {
            window.openIeltsHub();
            return;
        }

        document.getElementById('ieltsHubHero')?.classList.add('hidden');
        const bar = document.getElementById('ieltsSectionBar');
        if (bar) bar.classList.remove('hidden');
        const meta = SECTION_META[section] || { badge: 'IELTS', title: 'Studio' };
        const bEl = document.getElementById('ieSecBarBadge');
        const hEl = document.getElementById('ieSecBarHeading');
        if (bEl) bEl.innerText = meta.badge;
        if (hEl) hEl.innerText = meta.title;

        if (section === 'overview') renderOverviewTab();
        else if (section === 'part1') renderPart1Tab();
        else if (section === 'part2') renderPart2Tab();
        else if (section === 'part3') renderPart3Tab();
        else if (section === 'mock') renderMockTab();
        else if (section === 'idioms') renderVocabStudio('idioms');
        else if (section === 'cohesive') renderVocabStudio('cohesive');

        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    function renderIeltsHub() {
        const stage = document.getElementById('ieltsStage');
        const cards = [
            {
                id: 'overview',
                icon: ICO.info,
                tag: 'Start Here',
                title: 'What is IELTS Speaking?',
                desc: 'Test timing, 4 official grading criteria (25% each), full Band 0 to 9 descriptors, and a Band 5.5 vs. 7.5 voice warm-up.',
                cta: 'Open Guide',
            },
            {
                id: 'part1',
                icon: ICO.chat,
                tag: '6 Guided Steps',
                title: 'IELTS Part 1 Practice',
                desc: 'Master short everyday answers (15 to 25 seconds) with Mini-PREP, PPF frameworks, cohesive drills, and live AI Band-Up rewrites.',
                cta: 'Practice Part 1',
            },
            {
                id: 'part2',
                icon: ICO.clock,
                tag: '5 Guided Steps',
                title: 'IELTS Part 2: 2-Minute Long Turn',
                desc: 'Train 60-second keyword sprints (max 5 words per box), 45-second narrative bridges, and full 1:00 Prep + 2:00 Cue Card talks.',
                cta: 'Practice Part 2',
            },
            {
                id: 'part3',
                icon: ICO.globe,
                tag: '6 Guided Steps',
                title: 'IELTS Part 3: Abstract Discussion',
                desc: 'Zoom out from personal stories to society and trade-offs with our "I"-counter drill and 35 to 50 second analytical frameworks.',
                cta: 'Practice Part 3',
            },
            {
                id: 'mock',
                icon: ICO.target,
                tag: '4 Official-Style Tests',
                title: 'IELTS 21 (2026) Mock Tests',
                desc: 'Audio-first exam simulation (Tests 1 to 4): hidden-text examiner audio in Parts 1 & 3, Cue Card prep in Part 2, and full Official Band Report.',
                cta: 'Start Mock Exam',
                featured: true,
            },
            {
                id: 'idioms',
                icon: ICO.spark,
                tag: '32 Modern Idioms',
                title: 'Idioms & Natural Phrases',
                desc: 'Speak-to-use mic loop with Indonesian & Turkish hints, fixed-phrase alerts, and 4-color AI pointers. Randomized or pick via Others.',
                cta: 'Practice Idioms',
            },
            {
                id: 'cohesive',
                icon: ICO.link,
                tag: '32 Connectors',
                title: 'Cohesive Agents & Linkers',
                desc: 'Master spoken connectors across 6 logical categories with live AI logic-mismatch detection, pause cues, and Band 7.5+ rewrites.',
                cta: 'Practice Linkers',
            },
        ];

        stage.innerHTML = `
            <div class="ie-hub-grid">
                ${cards.map(c => `
                    <article class="ie-hub-card ${c.featured ? 'featured' : ''}" onclick="selectIeltsTab('${c.id}')">
                        <div class="ie-hub-card-top">
                            <span class="ie-hub-ico">${c.icon}</span>
                            <span class="ie-pill-blue">${esc(c.tag)}</span>
                        </div>
                        <h3>${esc(c.title)}</h3>
                        <p>${esc(c.desc)}</p>
                        <div class="ie-hub-card-foot">
                            <span class="gm-mod-cta">${esc(c.cta)} &rarr;</span>
                        </div>
                    </article>
                `).join('')}
            </div>
        `;
    }

    // =========================================================================
    // SECTION A: WHAT IS IELTS SPEAKING?
    // =========================================================================
    function renderOverviewTab() {
        const ov = ieltsData.overview;
        const stage = document.getElementById('ieltsStage');
        preloadIeltsAudio(ov.warmup_exercise.high_text);
        stage.innerHTML = `
            <div class="ie-card">
                <span class="ie-sec-badge">Module 1 &bull; Complete Beginner's Guide</span>
                <h2 class="ie-card-title">1. Test Overview &amp; Timing (11 to 14 Minutes Total)</h2>
                <p class="ie-lead">${esc(ov.intro)}</p>
                <div class="ie-table-wrap">
                    <table class="ie-table">
                        <thead><tr><th>Test Part</th><th>Total Time</th><th>What Happens</th><th>Ideal Answer Target</th></tr></thead>
                        <tbody>
                            ${ov.parts_table.map(r => `
                                <tr>
                                    <td><strong>${esc(r.part)}</strong></td>
                                    <td><span class="ie-pill-blue">${esc(r.total_time)}</span></td>
                                    <td>${esc(r.what_happens)}</td>
                                    <td><strong>${esc(r.target)}</strong></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="ie-card">
                <h2 class="ie-card-title">2. The 4 Official Grading Criteria (25% Each)</h2>
                <p class="ie-muted">Tap any pillar below to explore how examiners score your voice, including why your native accent is never penalized.</p>
                <div class="ie-acc-list">
                    ${ov.criteria_cards.map((c, idx) => `
                        <div class="ie-acc-item ${idx === 0 ? 'open' : ''}" id="ieAcc_${c.id}">
                            <button type="button" class="ie-acc-head" onclick="toggleIeltsAcc('ieAcc_${c.id}')">
                                <div>
                                    <span class="ie-pill-blue">${esc(c.weight)}</span>
                                    <strong>${esc(c.title)}</strong>
                                    <span class="ie-acc-sub">${esc(c.summary)}</span>
                                </div>
                                <span class="ie-acc-chev">${ICO.chev}</span>
                            </button>
                            <div class="ie-acc-body">
                                ${c.sections.map(sec => `
                                    <div class="ie-acc-sec">
                                        <h4>${esc(sec.heading)}</h4>
                                        <p>${esc(sec.body)}</p>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="ie-card">
                <div class="ie-card-head-row">
                    <h2 class="ie-card-title">3. Band Scores Explained (Quick Reference)</h2>
                    <button type="button" class="action-btn" onclick="toggleOfficialDescriptors()">View Official Bands 0 to 9 Table</button>
                </div>
                <div class="ie-band-ref-grid">
                    ${ov.band_quick_ref.map(b => `
                        <div class="ie-band-ref-card">
                            <div class="ie-band-ref-top"><strong>${esc(b.band)}</strong><span>${esc(b.profile)}</span></div>
                            <p>${esc(b.desc)}</p>
                        </div>
                    `).join('')}
                </div>
                <div id="ieOfficialDescWrap" class="ie-table-wrap hidden" style="margin-top:16px;">
                    <table class="ie-table ie-table-compact">
                        <thead><tr><th>Band</th><th>Fluency &amp; Coherence</th><th>Lexical Resource</th><th>Grammatical Range &amp; Accuracy</th><th>Pronunciation</th></tr></thead>
                        <tbody>
                            ${ov.official_descriptors.map(d => `
                                <tr>
                                    <td><strong>Band ${d.band}</strong></td>
                                    <td>${esc(d.fluency)}</td>
                                    <td>${esc(d.lexical)}</td>
                                    <td>${esc(d.grammar)}</td>
                                    <td>${esc(d.pronunciation)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="ie-card">
                <span class="ie-sec-badge">Interactive Mic Warm-Up</span>
                <h2 class="ie-card-title">${esc(ov.warmup_exercise.title)}</h2>
                <p class="ie-muted">${esc(ov.warmup_exercise.instruction)}</p>
                <div class="ie-compare-grid">
                    <div class="ie-cmp-box ie-cmp-low">
                        <div class="ie-cmp-head">
                            <strong>${esc(ov.warmup_exercise.low_label)}</strong>
                            <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(ov.warmup_exercise.low_text).replace(/"/g, '&quot;')})">${ICO.vol} Listen</button>
                        </div>
                        <p class="ie-cmp-txt">"${esc(ov.warmup_exercise.low_text)}"</p>
                    </div>
                    <div class="ie-cmp-box ie-cmp-high">
                        <div class="ie-cmp-head">
                            <strong>${esc(ov.warmup_exercise.high_label)}</strong>
                            <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(ov.warmup_exercise.high_text).replace(/"/g, '&quot;')})">${ICO.vol} Listen</button>
                        </div>
                        <p class="ie-cmp-txt">"${highlightSpan(highlightSpan(ov.warmup_exercise.high_text, 'although'), 'honestly')}"</p>
                    </div>
                </div>
                <p class="ie-focus-line">${ICO.spark} <strong>AI Diagnostic Focus:</strong> ${esc(ov.warmup_exercise.focus_note)}</p>
                <div class="ie-mic-bar">
                    <button type="button" id="ieOvMicBtn" class="ie-mic-btn" onclick="runOverviewWarmupMic()">${ICO.mic} <span>Read Band 7.5 Version Aloud</span></button>
                    <span id="ieOvMicStatus" class="ie-mic-status">Listen first, then tap the mic to check clarity and rhythm!</span>
                </div>
                <div id="ieOvFeedback" class="hidden"></div>
                <div class="ie-next-cta-row">
                    <button type="button" class="action-btn next-btn" onclick="selectIeltsTab('part1')">Start Part 1 Practice &rarr;</button>
                    <button type="button" class="action-btn" onclick="selectIeltsTab('mock')">Jump to 2026 Mock Tests &rarr;</button>
                </div>
            </div>
        `;
    }

    window.toggleIeltsAcc = function (id) { document.getElementById(id)?.classList.toggle('open'); };
    window.toggleOfficialDescriptors = function () { document.getElementById('ieOfficialDescWrap')?.classList.toggle('hidden'); };
    window.runOverviewWarmupMic = function () {
        const target = ieltsData.overview.warmup_exercise.high_text;
        toggleMic('ieOvMicBtn', 'ieOvMicStatus', null, async (blob) => {
            const st = document.getElementById('ieOvMicStatus');
            const fb = document.getElementById('ieOvFeedback');
            try {
                const ev = await evalReadAloud(target, blob);
                const acc = Math.max(0, Math.min(100, parseInt(ev.pronunciation_accuracy, 10) || 0));
                if (window.TalkVanceSFX) window.TalkVanceSFX.playByScore(acc);
                const words = target.split(/\s+/);
                const cats = (ev.pair_accuracy_category || '').split(/\s+/);
                const hl = words.map((w, i) => {
                    const c = parseInt(cats[i], 10) || 0;
                    return `<span class="${c === 0 ? 'gm-pron-good' : c === 1 ? 'gm-pron-ok' : 'gm-pron-bad'}">${esc(w)}</span>`;
                }).join(' ');
                fb.classList.remove('hidden');
                fb.innerHTML = `
                    <div class="ie-diag-card" style="margin-top:12px;">
                        <div class="gm-fb-head"><strong>Articulation Clarity</strong><span class="gm-fb-score">${acc}%</span></div>
                        <div class="gm-pron-words">${hl}</div>
                        <div class="gm-heard-line">I heard: <em>"${esc(ev.real_transcript || '')}"</em></div>
                    </div>
                `;
                if (st) st.innerText = acc >= 80 ? 'Smooth and clear Band 7.5+ delivery!' : 'Good try! Focus on stressed words like "bustling", "frustrating", and "convenience".';
            } catch (e) {
                if (st) st.innerText = 'Could not evaluate audio. Please try speaking again.';
            }
        });
    };

    // =========================================================================
    // SEQUENTIAL STEPPER HELPER FOR PART 1 / PART 2 / PART 3
    // =========================================================================
    function renderStepper(partKey, labels) {
        const st = partState[partKey];
        const maxU = isDevUnlocked() ? labels.length : st.maxUnlocked;
        return `
            <div class="ie-stepper">
                ${labels.map((lbl, idx) => {
                    const num = idx + 1;
                    const locked = num > maxU;
                    const cls = num === st.step ? 'active' : (num < maxU ? 'done' : (locked ? 'locked' : ''));
                    return `
                        <button type="button" class="ie-step-pill ${cls}" onclick="goIeltsPartStep('${partKey}', ${num})">
                            <span class="ie-step-n">${locked ? ICO.lock : num}</span>
                            <span>${esc(lbl)}</span>
                        </button>
                    `;
                }).join('')}
            </div>
        `;
    }

    window.goIeltsPartStep = function (partKey, num, unlock = false) {
        clearTimersAndMedia();
        const st = partState[partKey];
        if (unlock && num > st.maxUnlocked) st.maxUnlocked = num;
        const maxU = isDevUnlocked() ? 99 : st.maxUnlocked;
        if (num > maxU) {
            showToast(`Complete Step ${st.maxUnlocked} first before moving to Step ${num}.`);
            return;
        }
        st.step = num;
        if (partKey === 'part1') renderPart1Tab();
        else if (partKey === 'part2') renderPart2Tab();
        else if (partKey === 'part3') renderPart3Tab();
    };

    // =========================================================================
    // SECTION B: IELTS PART 1 PRACTICE
    // =========================================================================
    function renderPart1Tab() {
        const p1 = ieltsData.part1;
        const st = partState.part1;
        const stage = document.getElementById('ieltsStage');
        const stepper = renderStepper('part1', ['Rules & Formulas', 'Band Compare', 'Cohesive Warm-Up', 'Guided (5 Qs)', 'Free Challenge', 'Summary']);

        let body = '';
        if (st.step === 1) {
            body = `
                <div class="ie-card">
                    <span class="ie-sec-badge">Part 1 &bull; Step 1 of 6 &bull; Target 15 to 25s per answer</span>
                    <h2 class="ie-card-title">${esc(p1.title)}</h2>
                    <p class="ie-lead">${esc(p1.rules)}</p>
                    <div class="ie-qtype-grid">
                        ${p1.question_types.map((qt, i) => `<div class="ie-qtype-card"><strong>${i + 1}. ${esc(qt.name)}</strong><span>"${esc(qt.example)}"</span></div>`).join('')}
                    </div>
                    <h3 class="ie-sub-title">Color-Coded Speaking Frameworks</h3>
                    ${p1.frameworks.map(fw => renderFrameworkRow(fw.label, fw.blocks)).join('')}
                    <div class="ie-linker-bank"><strong>Orange Cohesive Linkers:</strong> ${p1.linkers.map(l => `<span class="ie-orange-hl">${esc(l)}</span>`).join(' ')}</div>
                    <div class="ie-watchout">${ICO.alert} <div><strong>Watch Out Micro-Tip:</strong> ${esc(p1.watch_out)}</div></div>
                    <div class="ie-slide-nav"><button type="button" class="action-btn next-btn" onclick="goIeltsPartStep('part1', 2, true)">Next: Band 5.5 vs 7.5 Visual &rarr;</button></div>
                </div>
            `;
        } else if (st.step === 2) {
            const cmp = p1.comparison;
            preloadIeltsAudio(cmp.high_text);
            body = `
                <div class="ie-card">
                    <span class="ie-sec-badge">Part 1 &bull; Step 2 of 6 &bull; Visual Band Comparison</span>
                    <h2 class="ie-card-title">${esc(cmp.source)}</h2>
                    <div class="ie-prompt-banner">"${esc(cmp.prompt)}"</div>
                    <div class="ie-compare-grid">
                        <div class="ie-cmp-box ie-cmp-low">
                            <div class="ie-cmp-head"><strong>${esc(cmp.low_band)}</strong><button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(cmp.low_text).replace(/"/g, '&quot;')})">${ICO.vol} Listen</button></div>
                            <p class="ie-cmp-txt">"${esc(cmp.low_text)}"</p>
                            <span class="ie-cmp-note">${esc(cmp.low_note)}</span>
                        </div>
                        <div class="ie-cmp-box ie-cmp-high">
                            <div class="ie-cmp-head"><strong>${esc(cmp.high_band)}</strong><button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(cmp.high_text).replace(/"/g, '&quot;')})">${ICO.vol} Listen</button></div>
                            <p class="ie-cmp-txt">"${cmp.high_segments.map(s => `<span class="ie-seg ie-seg-${s.role}">${esc(s.text)}</span>`).join(' ')}"</p>
                            <span class="ie-cmp-note">${esc(cmp.high_note)}</span>
                        </div>
                    </div>
                    <div class="ie-slide-nav">
                        <button type="button" class="action-btn" onclick="goIeltsPartStep('part1', 1)">&larr; Back</button>
                        <button type="button" class="action-btn next-btn" onclick="goIeltsPartStep('part1', 3, true)">Next: Cohesive Read-Aloud Warm-Up &rarr;</button>
                    </div>
                </div>
            `;
        } else if (st.step === 3) {
            const item = p1.warmup_read_aloud[st.warmupIdx];
            preloadIeltsAudio(item.text);
            if (p1.warmup_read_aloud[st.warmupIdx + 1]) preloadIeltsAudio(p1.warmup_read_aloud[st.warmupIdx + 1].text);
            body = `
                <div class="ie-card">
                    <span class="ie-sec-badge">Part 1 &bull; Step 3 of 6 &bull; Cohesive Warm-Up (${st.warmupIdx + 1}/${p1.warmup_read_aloud.length})</span>
                    <h2 class="ie-card-title">Listen-Then-Read Natural Rhythm</h2>
                    <div class="ie-read-box">
                        <p class="ie-read-text">"${esc(item.text)}"</p>
                        <p class="ie-muted">${ICO.spark} ${esc(item.tip)}</p>
                        <button type="button" class="action-btn" onclick="playIeltsAudio(${JSON.stringify(item.text).replace(/"/g, '&quot;')})">${ICO.vol} Listen to Model Audio</button>
                    </div>
                    <div class="ie-mic-bar">
                        <button type="button" id="ieP1W3Mic" class="ie-mic-btn" onclick="runP1WarmupMic()">${ICO.mic} <span>Speak Sentence Aloud</span></button>
                        <span id="ieP1W3Status" class="ie-mic-status">Listen first, then tap the mic and speak smoothly.</span>
                    </div>
                    <div id="ieP1W3Fb" class="hidden"></div>
                    <div class="ie-slide-nav">
                        <button type="button" class="action-btn" onclick="goIeltsPartStep('part1', 2)">&larr; Back</button>
                        <button type="button" id="ieP1W3Next" class="action-btn next-btn" onclick="advanceP1Warmup()">${st.warmupIdx < p1.warmup_read_aloud.length - 1 ? `Next Sentence (${st.warmupIdx + 2}/${p1.warmup_read_aloud.length}) &rarr;` : 'Next: Guided Timed Practice (Step 4) &rarr;'}</button>
                    </div>
                </div>
            `;
        } else if (st.step === 4) {
            const item = p1.guided_prompts[st.guidedIdx];
            const tries = st.guidedAttempts[st.guidedIdx] || 0;
            preloadIeltsAudio(item.question);
            body = `
                <div class="ie-card">
                    <span class="ie-sec-badge">Part 1 &bull; Step 4 of 6 &bull; Guided Mini-PREP (${st.guidedIdx + 1}/${p1.guided_prompts.length}) &bull; Target 15 to 25s</span>
                    <h2 class="ie-card-title">${esc(item.topic)}</h2>
                    <div class="ie-prompt-banner">
                        <span>"${esc(item.question)}"</span>
                        <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(item.question).replace(/"/g, '&quot;')})">${ICO.vol} Hear Question</button>
                    </div>
                    ${renderFrameworkRow('Mini-PREP', p1.frameworks[0].blocks)}
                    ${tries >= 1 ? `<div class="ie-hint-box"><strong>Starter Hint:</strong> ${esc(item.hint)}</div>` : ''}
                    <div class="ie-mic-bar">
                        <button type="button" id="ieP1G4Mic" class="ie-mic-btn" onclick="runPartPracticeMic('part1', 4)">${ICO.mic} <span>Record 15 to 25s Answer</span></button>
                        <span id="ieP1G4Timer" class="ie-live-timer">0:00</span>
                        <span id="ieP1G4Status" class="ie-mic-status">Aim for 2 to 4 connected sentences (15 to 25 seconds).</span>
                    </div>
                    <div class="ie-model-toggle-row">
                        <button type="button" class="action-btn" onclick="document.getElementById('ieP1G4Model').classList.toggle('hidden')">Toggle Band 7.5 Model Answer</button>
                    </div>
                    <div id="ieP1G4Model" class="ie-model-box hidden">
                        <strong>Band 7.5 Model:</strong> "${esc(item.model)}"
                        <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(item.model).replace(/"/g, '&quot;')})">${ICO.vol} Listen</button>
                    </div>
                    <div id="ieP1G4Fb" class="hidden"></div>
                    <div class="ie-slide-nav">
                        <button type="button" class="action-btn" onclick="goIeltsPartStep('part1', 3)">&larr; Back</button>
                        <button type="button" class="action-btn next-btn" onclick="advanceP1Guided()">${st.guidedIdx < p1.guided_prompts.length - 1 ? `Next Prompt (${st.guidedIdx + 2}/${p1.guided_prompts.length}) &rarr;` : 'Next: Free Part 1 Challenge (Step 5) &rarr;'}</button>
                    </div>
                </div>
            `;
        } else if (st.step === 5) {
            const item = p1.free_prompts[st.freeIdx];
            preloadIeltsAudio(item.question);
            body = `
                <div class="ie-card">
                    <span class="ie-sec-badge">Part 1 &bull; Step 5 of 6 &bull; Unprompted Challenge (${st.freeIdx + 1}/${p1.free_prompts.length}) &bull; Target 15 to 25s</span>
                    <h2 class="ie-card-title">${esc(item.topic)}</h2>
                    <p class="ie-muted">Scaffolds hidden. Answer naturally using your own framework and cohesive linkers!</p>
                    <div class="ie-prompt-banner">
                        <span>"${esc(item.question)}"</span>
                        <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(item.question).replace(/"/g, '&quot;')})">${ICO.vol} Hear Question</button>
                    </div>
                    <div class="ie-mic-bar">
                        <button type="button" id="ieP1F5Mic" class="ie-mic-btn" onclick="runPartPracticeMic('part1', 5)">${ICO.mic} <span>Record Unprompted Answer</span></button>
                        <span id="ieP1F5Timer" class="ie-live-timer">0:00</span>
                        <span id="ieP1F5Status" class="ie-mic-status">Speak 15 to 25 seconds with 1 reason and 1 tiny detail.</span>
                    </div>
                    <div id="ieP1F5Fb" class="hidden"></div>
                    <div class="ie-slide-nav">
                        <button type="button" class="action-btn" onclick="goIeltsPartStep('part1', 4)">&larr; Back</button>
                        <button type="button" class="action-btn next-btn" onclick="advanceP1Free()">${st.freeIdx < p1.free_prompts.length - 1 ? `Next Question (${st.freeIdx + 2}/${p1.free_prompts.length}) &rarr;` : 'View Part 1 Summary (Step 6) &rarr;'}</button>
                    </div>
                </div>
            `;
        } else {
            body = renderPartSummaryCard('part1', 'Part 1 Complete!', 'Next: Master the 2-Minute Long Turn (Part 2)', 'part2');
        }
        stage.innerHTML = stepper + body;
    }

    window.runP1WarmupMic = function () {
        const item = ieltsData.part1.warmup_read_aloud[partState.part1.warmupIdx];
        toggleMic('ieP1W3Mic', 'ieP1W3Status', null, async (blob) => {
            const st = document.getElementById('ieP1W3Status');
            const fb = document.getElementById('ieP1W3Fb');
            try {
                const ev = await evalReadAloud(item.text, blob);
                const acc = Math.max(0, Math.min(100, parseInt(ev.pronunciation_accuracy, 10) || 0));
                if (window.TalkVanceSFX) window.TalkVanceSFX.playByScore(acc);
                fb.classList.remove('hidden');
                fb.innerHTML = `<div class="ie-diag-card" style="margin-top:12px;"><div class="gm-fb-head"><strong>Clarity Score</strong><span class="gm-fb-score">${acc}%</span></div><div class="gm-heard-line">I heard: <em>"${esc(ev.real_transcript || '')}"</em></div></div>`;
                if (st) st.innerText = acc >= 75 ? 'Smooth rhythm! Tap Next Sentence to continue.' : 'Try once more focusing on natural stress and linking.';
            } catch (e) { if (st) st.innerText = 'Could not evaluate audio. Please try again.'; }
        });
    };
    window.advanceP1Warmup = function () {
        const st = partState.part1;
        if (st.warmupIdx < ieltsData.part1.warmup_read_aloud.length - 1) { st.warmupIdx++; renderPart1Tab(); }
        else goIeltsPartStep('part1', 4, true);
    };
    window.advanceP1Guided = function () {
        const st = partState.part1;
        if (st.guidedIdx < ieltsData.part1.guided_prompts.length - 1) { st.guidedIdx++; renderPart1Tab(); }
        else goIeltsPartStep('part1', 5, true);
    };
    window.advanceP1Free = function () {
        const st = partState.part1;
        if (st.freeIdx < ieltsData.part1.free_prompts.length - 1) { st.freeIdx++; renderPart1Tab(); }
        else goIeltsPartStep('part1', 6, true);
    };

    // =========================================================================
    // SECTION C: IELTS PART 2 PRACTICE
    // =========================================================================
    function renderPart2Tab() {
        const p2 = ieltsData.part2;
        const st = partState.part2;
        const stage = document.getElementById('ieltsStage');
        const stepper = renderStepper('part2', ['Rules & Story-PPF', 'Cue Card Demo', '60s Keyword Sprint', 'Full 1+2m Challenge', 'Summary']);

        let body = '';
        if (st.step === 1) {
            body = `
                <div class="ie-card">
                    <span class="ie-sec-badge">Part 2 &bull; Step 1 of 5 &bull; 1-Min Prep + 2-Min Solo Speaking</span>
                    <h2 class="ie-card-title">${esc(p2.title)}</h2>
                    <p class="ie-lead">${esc(p2.rules)}</p>
                    <div class="ie-2col-tips">
                        <div class="ie-tip-box"><strong>How to Use 1-Minute Prep Wisely</strong><p>${esc(p2.prep_tip)}</p></div>
                        <div class="ie-tip-box"><strong>How the Cue Card Works</strong><p>${esc(p2.cue_card_tip)}</p></div>
                    </div>
                    <h3 class="ie-sub-title">Story-PPF 2-Minute Roadmap</h3>
                    ${renderFrameworkRow('Story-PPF', p2.framework)}
                    <div class="ie-linker-bank"><strong>Narrative Bridges:</strong> ${p2.linkers.map(l => `<span class="ie-orange-hl">${esc(l)}</span>`).join(' ')}</div>
                    <div class="ie-watchout">${ICO.alert} <div><strong>Watch Out Micro-Tip (The "Zoom In" Trick):</strong> ${esc(p2.watch_out)}</div></div>
                    <div class="ie-slide-nav"><button type="button" class="action-btn next-btn" onclick="goIeltsPartStep('part2', 2, true)">Next: Annotated Cue Card Demo &rarr;</button></div>
                </div>
            `;
        } else if (st.step === 2) {
            const dc = p2.demo_card;
            preloadIeltsAudio(dc.excerpt_text);
            body = `
                <div class="ie-card">
                    <span class="ie-sec-badge">Part 2 &bull; Step 2 of 5 &bull; Annotated Cue Card &amp; Keyword Note Demo</span>
                    <div class="ie-cue-card">
                        <span class="ie-cue-tag">${esc(dc.source)}</span>
                        <h3>${esc(dc.prompt)}</h3>
                        <p class="ie-muted">You should say:</p>
                        <ul>${dc.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
                    </div>
                    <h3 class="ie-sub-title">60-Second Keyword Scratchpad (Keywords Only, Never Full Sentences)</h3>
                    <div class="ie-scratch-grid">
                        ${dc.scratchpad.map(s => `<div class="ie-scratch-box"><strong>${esc(s.box)}</strong><p>${esc(s.notes)}</p></div>`).join('')}
                    </div>
                    <div class="ie-cmp-box ie-cmp-high" style="margin-top:14px;">
                        <div class="ie-cmp-head">
                            <strong>Color-Coded Excerpt (Details &rarr; Reflection Bridge)</strong>
                            <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(dc.excerpt_text).replace(/"/g, '&quot;')})">${ICO.vol} Listen</button>
                        </div>
                        <p class="ie-cmp-txt">"${dc.excerpt_segments.map(s => `<span class="ie-seg ie-seg-${s.role}">${esc(s.text)}</span>`).join(' ')}"</p>
                    </div>
                    <div class="ie-slide-nav">
                        <button type="button" class="action-btn" onclick="goIeltsPartStep('part2', 1)">&larr; Back</button>
                        <button type="button" class="action-btn next-btn" onclick="goIeltsPartStep('part2', 3, true)">Next: 60s Keyword Sprint &amp; 45s Bridge Drill &rarr;</button>
                    </div>
                </div>
            `;
        } else if (st.step === 3) {
            const dc = p2.demo_card;
            const labels = ['1. Hook (max 5 words)', '2. Size / Setting (max 5 words)', '3. Key Details (max 5 words)', '4. Why / Reflection (max 5 words)'];
            body = `
                <div class="ie-card">
                    <span class="ie-sec-badge">Part 2 &bull; Step 3 of 5 &bull; 60s Keyword Sprint &amp; 45s Bridge Drill</span>
                    <h2 class="ie-card-title">Task 1: 60-Second Keyword Sprint (No Full Sentences)</h2>
                    <div class="ie-cue-card compact">
                        <h3>${esc(dc.prompt)}</h3>
                        <ul>${dc.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
                    </div>
                    <div class="ie-sprint-bar">
                        <button type="button" class="action-btn next-btn" onclick="startKeywordSprint()">${ICO.clock} Start 60s Countdown</button>
                        <span id="ieSprintTimer" class="ie-live-timer">1:00</span>
                        <span class="ie-muted">Each box strictly blocks over 5 words to build real exam note discipline.</span>
                    </div>
                    <div class="ie-sprint-grid">
                        ${labels.map((lbl, idx) => `
                            <div class="ie-sprint-field">
                                <label for="ieSprintBox${idx}">${lbl}</label>
                                <input type="text" id="ieSprintBox${idx}" class="ie-sprint-input" value="${esc(st.sprintNotes[idx])}" placeholder="Type 3 to 5 keywords..." oninput="enforceFiveWords(this, ${idx})">
                                <span id="ieSprintCount${idx}" class="ie-word-cap">0 / 5 words</span>
                            </div>
                        `).join('')}
                    </div>

                    <hr class="ie-divider">
                    <h2 class="ie-card-title">Task 2: 45-Second Narrative Bridge Mic Drill</h2>
                    <p class="ie-muted">Using your notes above, speak ONLY the <strong>Core Details &rarr; Reflection</strong> half (40 to 50 seconds), weaving in at least 2 Orange linkers (<em>What really stood out was..., On top of that..., Looking back...</em>).</p>
                    <div class="ie-mic-bar">
                        <button type="button" id="ieP2BridgeMic" class="ie-mic-btn" onclick="runPartPracticeMic('part2', 3)">${ICO.mic} <span>Record 45s Narrative Bridge</span></button>
                        <span id="ieP2BridgeTimer" class="ie-live-timer">0:00</span>
                        <span id="ieP2BridgeStatus" class="ie-mic-status">Aim for 40 to 50s with 2+ narrative linkers.</span>
                    </div>
                    <div id="ieP2BridgeFb" class="hidden"></div>
                    <div class="ie-slide-nav">
                        <button type="button" class="action-btn" onclick="goIeltsPartStep('part2', 2)">&larr; Back</button>
                        <button type="button" class="action-btn next-btn" onclick="goIeltsPartStep('part2', 4, true)">Next: Full Part 2 Timed Challenges (Step 4) &rarr;</button>
                    </div>
                </div>
            `;
        } else if (st.step === 4) {
            const card = p2.challenge_cards[st.selectedCardIdx] || p2.challenge_cards[0];
            body = `
                <div class="ie-card">
                    <span class="ie-sec-badge">Part 2 &bull; Step 4 of 5 &bull; Full 1-Min Prep + 2-Min Speaking Challenge</span>
                    <div class="ie-card-selector">
                        ${p2.challenge_cards.map((c, idx) => `
                            <button type="button" class="ie-pill-tab ${idx === st.selectedCardIdx ? 'active' : ''}" onclick="selectP2Card(${idx})">${esc(c.label)}</button>
                        `).join('')}
                    </div>
                    <div class="ie-cue-card">
                        <span class="ie-cue-tag">${esc(card.label)}</span>
                        <h3>${esc(card.prompt)}</h3>
                        <p class="ie-muted">You should say:</p>
                        <ul>${card.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
                    </div>
                    <div class="ie-tip-box" style="margin-bottom:12px;">
                        <strong>Suggested Framework:</strong> ${esc(card.framework_hint)}
                        <div class="ie-vocab-row"><strong>Band 7.5 Target Vocab:</strong> ${card.target_vocab.map(v => `<span class="ie-pill-blue">${esc(v)}</span>`).join(' ')}</div>
                    </div>
                    <div class="ie-p2-exam-box">
                        <div class="ie-p2-timer-head">
                            <span id="ieP2PhaseLabel" class="ie-phase-badge">Ready: 1:00 Prep &rarr; Chime &rarr; 2:00 Speaking</span>
                            <span id="ieP2Countdown" class="ie-live-timer lg">1:00</span>
                        </div>
                        <textarea id="ieP2Scratchpad" class="ie-scratch-area" rows="3" placeholder="1-Minute Prep Scratchpad: jot down 6 to 10 keywords only..."></textarea>
                        <div class="ie-mic-bar">
                            <button type="button" id="ieP2StartPrepBtn" class="action-btn next-btn" onclick="startP2PrepPhase()">${ICO.clock} Start 1:00 Prep Timer</button>
                            <button type="button" id="ieP2SpeakMic" class="ie-mic-btn" onclick="runPartPracticeMic('part2', 4)">${ICO.mic} <span>Record 2-Minute Long Turn</span></button>
                            <span id="ieP2SpeakTimer" class="ie-live-timer">0:00</span>
                        </div>
                        <span id="ieP2SpeakStatus" class="ie-mic-status">Start the 1:00 prep timer (a gentle chime cues speaking), or tap Record when ready!</span>
                    </div>
                    <div id="ieP2FullFb" class="hidden"></div>
                    <div class="ie-slide-nav">
                        <button type="button" class="action-btn" onclick="goIeltsPartStep('part2', 3)">&larr; Back</button>
                        <button type="button" class="action-btn next-btn" onclick="goIeltsPartStep('part2', 5, true)">View Part 2 Summary (Step 5) &rarr;</button>
                    </div>
                </div>
            `;
        } else {
            body = renderPartSummaryCard('part2', 'Part 2 Long Turn Complete!', 'Next: Master Abstract Discussions (Part 3)', 'part3');
        }
        stage.innerHTML = stepper + body;
    }

    window.enforceFiveWords = function (inputEl, idx) {
        const words = inputEl.value.trim().split(/\s+/).filter(Boolean);
        if (words.length > 5) {
            inputEl.value = words.slice(0, 5).join(' ');
            showToast('Keywords only! Max 5 words per scratchpad box.');
        }
        const finalCount = inputEl.value.trim() ? inputEl.value.trim().split(/\s+/).filter(Boolean).length : 0;
        partState.part2.sprintNotes[idx] = inputEl.value;
        const cntEl = document.getElementById(`ieSprintCount${idx}`);
        if (cntEl) cntEl.innerText = `${finalCount} / 5 words`;
    };
    window.startKeywordSprint = function () {
        if (activeInterval) clearInterval(activeInterval);
        let left = 60;
        const el = document.getElementById('ieSprintTimer');
        if (el) el.innerText = fmtSec(left);
        activeInterval = setInterval(() => {
            left--;
            const t = document.getElementById('ieSprintTimer');
            if (t) t.innerText = fmtSec(left);
            if (left <= 0) {
                clearInterval(activeInterval);
                activeInterval = null;
                playChimeBeep();
                showToast('Time is up! Now try Task 2: speak your 45s narrative bridge.');
            }
        }, 1000);
    };
    window.selectP2Card = function (idx) { clearTimersAndMedia(); partState.part2.selectedCardIdx = idx; renderPart2Tab(); };
    window.startP2PrepPhase = function () {
        if (activeInterval) clearInterval(activeInterval);
        let left = 60;
        const lbl = document.getElementById('ieP2PhaseLabel');
        const cd = document.getElementById('ieP2Countdown');
        if (lbl) lbl.innerText = 'PREP PHASE: Jot down keywords only!';
        if (cd) cd.innerText = fmtSec(left);
        activeInterval = setInterval(() => {
            left--;
            const t = document.getElementById('ieP2Countdown');
            if (t) t.innerText = fmtSec(left);
            if (left <= 0) {
                clearInterval(activeInterval);
                activeInterval = null;
                playChimeBeep();
                if (lbl) lbl.innerText = 'SPEAK NOW: Target 1:45 to 2:00 uninterrupted!';
                showToast('Prep finished! Tap Record and speak for 2 minutes.');
            }
        }, 1000);
    };

    // =========================================================================
    // SECTION D: IELTS PART 3 PRACTICE
    // =========================================================================
    function renderPart3Tab() {
        const p3 = ieltsData.part3;
        const st = partState.part3;
        const stage = document.getElementById('ieltsStage');
        const stepper = renderStepper('part3', ['Rules & Zoom Out', 'Band Compare', 'Zoom-Out Drill', 'Guided (4 Qs)', 'Free Challenge', 'Summary']);

        let body = '';
        if (st.step === 1) {
            body = `
                <div class="ie-card">
                    <span class="ie-sec-badge">Part 3 &bull; Step 1 of 6 &bull; Target 35 to 50s per answer</span>
                    <h2 class="ie-card-title">${esc(p3.title)}</h2>
                    <p class="ie-lead">${esc(p3.rules)}</p>
                    <div class="ie-tip-box highlight"><strong>The Golden Rule:</strong> ${esc(p3.golden_rule)}</div>
                    <div class="ie-table-wrap" style="margin:14px 0;">
                        <table class="ie-table ie-table-compact">
                            <thead><tr><th>Mock Test</th><th>Part 2 Personal Cue Card</th><th>Part 3 Societal Discussion Themes (Zoomed Out)</th></tr></thead>
                            <tbody>${p3.alignment_table.map(r => `<tr><td><strong>${esc(r.test)}</strong></td><td>${esc(r.part2)}</td><td>${esc(r.part3)}</td></tr>`).join('')}</tbody>
                        </table>
                    </div>
                    <h3 class="ie-sub-title">Analytical Speaking Frameworks</h3>
                    ${p3.frameworks.map(fw => renderFrameworkRow(fw.label, fw.blocks)).join('')}
                    <div class="ie-linker-bank"><strong>Part 3 Linkers &amp; Hedging:</strong> ${p3.linkers.map(l => `<span class="ie-orange-hl">${esc(l)}</span>`).join(' ')}</div>
                    <div class="ie-watchout">${ICO.alert} <div><strong>Watch Out Micro-Tip:</strong> ${esc(p3.watch_out)}</div></div>
                    <div class="ie-slide-nav"><button type="button" class="action-btn next-btn" onclick="goIeltsPartStep('part3', 2, true)">Next: Band 6.0 vs 8.0 Visual &rarr;</button></div>
                </div>
            `;
        } else if (st.step === 2) {
            const cmp = p3.comparison;
            preloadIeltsAudio(cmp.high_text);
            body = `
                <div class="ie-card">
                    <span class="ie-sec-badge">Part 3 &bull; Step 2 of 6 &bull; Visual Band Comparison</span>
                    <h2 class="ie-card-title">${esc(cmp.source)}</h2>
                    <div class="ie-prompt-banner">"${esc(cmp.prompt)}"</div>
                    <div class="ie-compare-grid">
                        <div class="ie-cmp-box ie-cmp-low">
                            <div class="ie-cmp-head"><strong>${esc(cmp.low_band)}</strong><button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(cmp.low_text).replace(/"/g, '&quot;')})">${ICO.vol} Listen</button></div>
                            <p class="ie-cmp-txt">"${esc(cmp.low_text)}"</p>
                            <span class="ie-cmp-note">${esc(cmp.low_note)}</span>
                        </div>
                        <div class="ie-cmp-box ie-cmp-high">
                            <div class="ie-cmp-head"><strong>${esc(cmp.high_band)}</strong><button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(cmp.high_text).replace(/"/g, '&quot;')})">${ICO.vol} Listen</button></div>
                            <p class="ie-cmp-txt">"${cmp.high_segments.map(s => `<span class="ie-seg ie-seg-${s.role}">${esc(s.text)}</span>`).join(' ')}"</p>
                            <span class="ie-cmp-note">${esc(cmp.high_note)}</span>
                        </div>
                    </div>
                    <div class="ie-slide-nav">
                        <button type="button" class="action-btn" onclick="goIeltsPartStep('part3', 1)">&larr; Back</button>
                        <button type="button" class="action-btn next-btn" onclick="goIeltsPartStep('part3', 3, true)">Next: "Zoom Out" Mic Drill &rarr;</button>
                    </div>
                </div>
            `;
        } else if (st.step === 3) {
            const zd = p3.zoom_out_drill;
            preloadIeltsAudio(zd.prompt);
            body = `
                <div class="ie-card">
                    <span class="ie-sec-badge">Part 3 &bull; Step 3 of 6 &bull; "Zoom Out" Personal-to-Societal Drill (30 to 40s)</span>
                    <h2 class="ie-card-title">${esc(zd.source)}</h2>
                    <div class="ie-prompt-banner">
                        <span>"${esc(zd.prompt)}"</span>
                        <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(zd.prompt).replace(/"/g, '&quot;')})">${ICO.vol} Hear Question</button>
                    </div>
                    <div class="ie-watchout">${ICO.target} <div><strong>Challenge Rule:</strong> ${esc(zd.rule)}</div></div>
                    <div class="ie-mic-bar">
                        <button type="button" id="ieP3Z3Mic" class="ie-mic-btn" onclick="runPartPracticeMic('part3', 3)">${ICO.mic} <span>Record 30 to 40s Zoom-Out Answer</span></button>
                        <span id="ieP3Z3Timer" class="ie-live-timer">0:00</span>
                        <span id="ieP3Z3Status" class="ie-mic-status">Use "I" at most ONCE. Talk about parents, children, and society.</span>
                    </div>
                    <div id="ieP3Z3Fb" class="hidden"></div>
                    <div class="ie-slide-nav">
                        <button type="button" class="action-btn" onclick="goIeltsPartStep('part3', 2)">&larr; Back</button>
                        <button type="button" class="action-btn next-btn" onclick="goIeltsPartStep('part3', 4, true)">Next: Guided Analytical Practice (Step 4) &rarr;</button>
                    </div>
                </div>
            `;
        } else if (st.step === 4) {
            const item = p3.guided_prompts[st.guidedIdx];
            preloadIeltsAudio(item.question);
            body = `
                <div class="ie-card">
                    <span class="ie-sec-badge">Part 3 &bull; Step 4 of 6 &bull; Guided Framework (${st.guidedIdx + 1}/${p3.guided_prompts.length}) &bull; Target 35 to 50s</span>
                    <h2 class="ie-card-title">${esc(item.topic)}</h2>
                    <div class="ie-prompt-banner">
                        <span>"${esc(item.question)}"</span>
                        <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(item.question).replace(/"/g, '&quot;')})">${ICO.vol} Hear Question</button>
                    </div>
                    <div class="ie-hint-box"><strong>Assigned Framework:</strong> ${esc(item.framework)} &bull; <strong>Hint:</strong> ${esc(item.hint)}</div>
                    <div class="ie-mic-bar">
                        <button type="button" id="ieP3G4Mic" class="ie-mic-btn" onclick="runPartPracticeMic('part3', 4)">${ICO.mic} <span>Record 35 to 50s Answer</span></button>
                        <span id="ieP3G4Timer" class="ie-live-timer">0:00</span>
                        <span id="ieP3G4Status" class="ie-mic-status">Aim for 4 to 6 analytical sentences (35 to 50 seconds).</span>
                    </div>
                    <div class="ie-model-toggle-row">
                        <button type="button" class="action-btn" onclick="document.getElementById('ieP3G4Model').classList.toggle('hidden')">Toggle Band 7.5+ Model Answer</button>
                    </div>
                    <div id="ieP3G4Model" class="ie-model-box hidden">
                        <strong>Band 7.5+ Model:</strong> "${esc(item.model)}"
                        <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(item.model).replace(/"/g, '&quot;')})">${ICO.vol} Listen</button>
                    </div>
                    <div id="ieP3G4Fb" class="hidden"></div>
                    <div class="ie-slide-nav">
                        <button type="button" class="action-btn" onclick="goIeltsPartStep('part3', 3)">&larr; Back</button>
                        <button type="button" class="action-btn next-btn" onclick="advanceP3Guided()">${st.guidedIdx < p3.guided_prompts.length - 1 ? `Next Prompt (${st.guidedIdx + 2}/${p3.guided_prompts.length}) &rarr;` : 'Next: Free Part 3 Depth Challenge (Step 5) &rarr;'}</button>
                    </div>
                </div>
            `;
        } else if (st.step === 5) {
            const item = p3.free_prompts[st.freeIdx];
            preloadIeltsAudio(item.question);
            body = `
                <div class="ie-card">
                    <span class="ie-sec-badge">Part 3 &bull; Step 5 of 6 &bull; Free Depth Challenge (${st.freeIdx + 1}/${p3.free_prompts.length}) &bull; Target 35 to 50s</span>
                    <h2 class="ie-card-title">${esc(item.topic)}</h2>
                    <p class="ie-muted">No scaffolds. Deliver a balanced, society-level answer in 35 to 50 seconds.</p>
                    <div class="ie-prompt-banner">
                        <span>"${esc(item.question)}"</span>
                        <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(item.question).replace(/"/g, '&quot;')})">${ICO.vol} Hear Question</button>
                    </div>
                    <div class="ie-mic-bar">
                        <button type="button" id="ieP3F5Mic" class="ie-mic-btn" onclick="runPartPracticeMic('part3', 5)">${ICO.mic} <span>Record Unprompted Answer</span></button>
                        <span id="ieP3F5Timer" class="ie-live-timer">0:00</span>
                        <span id="ieP3F5Status" class="ie-mic-status">Weigh both sides, hedge naturally, and explain causes and effects.</span>
                    </div>
                    <div id="ieP3F5Fb" class="hidden"></div>
                    <div class="ie-slide-nav">
                        <button type="button" class="action-btn" onclick="goIeltsPartStep('part3', 4)">&larr; Back</button>
                        <button type="button" class="action-btn next-btn" onclick="advanceP3Free()">${st.freeIdx < p3.free_prompts.length - 1 ? `Next Question (${st.freeIdx + 2}/${p3.free_prompts.length}) &rarr;` : 'View Part 3 Summary (Step 6) &rarr;'}</button>
                    </div>
                </div>
            `;
        } else {
            body = renderPartSummaryCard('part3', 'Part 3 Analytical Practice Complete!', 'Ready for a Full IELTS 21 (2026) Mock Test!', 'mock');
        }
        stage.innerHTML = stepper + body;
    }

    window.advanceP3Guided = function () {
        const st = partState.part3;
        if (st.guidedIdx < ieltsData.part3.guided_prompts.length - 1) { st.guidedIdx++; renderPart3Tab(); }
        else goIeltsPartStep('part3', 5, true);
    };
    window.advanceP3Free = function () {
        const st = partState.part3;
        if (st.freeIdx < ieltsData.part3.free_prompts.length - 1) { st.freeIdx++; renderPart3Tab(); }
        else goIeltsPartStep('part3', 6, true);
    };

    window.runPartPracticeMic = function (partKey, stepNum) {
        let btnId, statusId, timerId, fbId, payload = { mode: 'practice' };
        const st = partState[partKey];

        if (partKey === 'part1' && stepNum === 4) {
            const item = ieltsData.part1.guided_prompts[st.guidedIdx];
            btnId = 'ieP1G4Mic'; statusId = 'ieP1G4Status'; timerId = 'ieP1G4Timer'; fbId = 'ieP1G4Fb';
            Object.assign(payload, { part: 1, question: item.question, target_min: 15, target_max: 25, framework_hint: 'Mini-PREP', model_answer: item.model });
        } else if (partKey === 'part1' && stepNum === 5) {
            const item = ieltsData.part1.free_prompts[st.freeIdx];
            btnId = 'ieP1F5Mic'; statusId = 'ieP1F5Status'; timerId = 'ieP1F5Timer'; fbId = 'ieP1F5Fb';
            Object.assign(payload, { part: 1, question: item.question, target_min: 15, target_max: 25 });
        } else if (partKey === 'part2' && stepNum === 3) {
            btnId = 'ieP2BridgeMic'; statusId = 'ieP2BridgeStatus'; timerId = 'ieP2BridgeTimer'; fbId = 'ieP2BridgeFb';
            Object.assign(payload, { part: 2, question: ieltsData.part2.demo_card.prompt + ' (Details -> Reflection Bridge)', target_min: 40, target_max: 50, model_answer: ieltsData.part2.demo_card.excerpt_text });
        } else if (partKey === 'part2' && stepNum === 4) {
            const card = ieltsData.part2.challenge_cards[st.selectedCardIdx];
            btnId = 'ieP2SpeakMic'; statusId = 'ieP2SpeakStatus'; timerId = 'ieP2SpeakTimer'; fbId = 'ieP2FullFb';
            Object.assign(payload, { part: 2, question: card.prompt, bullets: card.bullets, target_min: 105, target_max: 120, framework_hint: card.framework_hint });
        } else if (partKey === 'part3' && stepNum === 3) {
            const zd = ieltsData.part3.zoom_out_drill;
            btnId = 'ieP3Z3Mic'; statusId = 'ieP3Z3Status'; timerId = 'ieP3Z3Timer'; fbId = 'ieP3Z3Fb';
            Object.assign(payload, { part: 3, question: zd.prompt, target_min: 30, target_max: 40, zoom_out_mode: true });
        } else if (partKey === 'part3' && stepNum === 4) {
            const item = ieltsData.part3.guided_prompts[st.guidedIdx];
            btnId = 'ieP3G4Mic'; statusId = 'ieP3G4Status'; timerId = 'ieP3G4Timer'; fbId = 'ieP3G4Fb';
            Object.assign(payload, { part: 3, question: item.question, target_min: 35, target_max: 50, framework_hint: item.framework, model_answer: item.model });
        } else if (partKey === 'part3' && stepNum === 5) {
            const item = ieltsData.part3.free_prompts[st.freeIdx];
            btnId = 'ieP3F5Mic'; statusId = 'ieP3F5Status'; timerId = 'ieP3F5Timer'; fbId = 'ieP3F5Fb';
            Object.assign(payload, { part: 3, question: item.question, target_min: 35, target_max: 50 });
        }

        toggleMic(btnId, statusId, timerId, async (blob, durSec) => {
            const statusEl = document.getElementById(statusId);
            const fbEl = document.getElementById(fbId);
            if (blob.size < 250) { if (statusEl) statusEl.innerText = 'Recording too short. Please speak clearly into the mic.'; return; }
            try {
                if (statusEl) statusEl.innerText = 'Transcribing and scoring with IELTS AI Coach...';
                const asr = await transcribeEn(blob, false);
                const transcript = String(asr.text || '').trim();
                if (!transcript) { if (statusEl) statusEl.innerText = 'No clear speech detected. Please try again.'; return; }

                const res = await fetch('/api/assess-ielts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...payload, transcript, duration_sec: durSec }),
                });
                const diag = await res.json();
                diag._showICount = Boolean(payload.zoom_out_mode);
                const band = diag.bands?.overall || 6.5;
                playBandSfx(band);
                st.results.push({ question: payload.question, overall: band, durSec });
                if (partKey === 'part1' && stepNum === 4) st.guidedAttempts[st.guidedIdx] = (st.guidedAttempts[st.guidedIdx] || 0) + 1;

                if (fbEl) {
                    fbEl.classList.remove('hidden');
                    fbEl.innerHTML = renderPracticeDiagnosticHtml(diag, transcript, durSec);
                }
                if (statusEl) statusEl.innerText = 'Assessment ready! Review your Band-Up tips or tap Next.';
            } catch (err) {
                if (statusEl) statusEl.innerText = err.message || 'Could not assess audio. Please try again.';
            }
        });
    };

    function renderPartSummaryCard(partKey, heading, nextCta, nextTab) {
        const res = partState[partKey].results || [];
        const avg = res.length ? (Math.round((res.reduce((a, r) => a + r.overall, 0) / res.length) * 2) / 2).toFixed(1) : '7.0';
        return `
            <div class="ie-card ie-summary-card">
                <span class="ie-sec-badge">Session Summary</span>
                <h2 class="ie-card-title">${esc(heading)}</h2>
                <div class="ie-summary-score"><span>Estimated Band Snapshot</span><strong>${avg}</strong></div>
                <p class="ie-muted">Completed ${res.length} spoken diagnostic attempt(s) in this module. Keep practicing aloud to lock in smooth timing and cohesive linkers.</p>
                <div class="ie-next-cta-row">
                    <button type="button" class="action-btn" onclick="goIeltsPartStep('${partKey}', 1)">Review from Step 1</button>
                    <button type="button" class="action-btn next-btn" onclick="selectIeltsTab('${nextTab}')">${esc(nextCta)} &rarr;</button>
                </div>
            </div>
        `;
    }

    // =========================================================================
    // SECTION E: IELTS 21 ACADEMIC 2026 MOCK TESTS (Tests 1-4, Audio-First)
    // =========================================================================
    function renderMockTab() {
        const stage = document.getElementById('ieltsStage');
        if (!mockState) {
            stage.innerHTML = `
                <div class="ie-card">
                    <span class="ie-sec-badge">Official-Style Exam Simulation &bull; IELTS 21 Academic 2026</span>
                    <h2 class="ie-card-title">Choose a 2026 Mock Test (Tests 1 to 4)</h2>
                    <div class="ie-watchout" style="margin-bottom:16px;">
                        ${ICO.eyeOff}
                        <div>
                            <strong>Real Exam Audio-First Simulation:</strong> In Part 1 and Part 3, questions are <strong>audio-only first</strong> (text hidden). Tap <em>Repeat Audio</em> once if needed (still audio-only). Tapping <em>Repeat &amp; Reveal Text</em> a second time replays and shows the written text. Part 2 shows the written Cue Card with an automatic <strong>1:00 Prep &rarr; 2:00 Speaking</strong> timer.
                        </div>
                    </div>
                    <div class="ie-mock-grid">
                        ${ieltsData.mock_tests.map((t, idx) => `
                            <article class="ie-mock-card" onclick="startMockTest(${idx})">
                                <div class="ie-mock-top"><span class="ie-pill-blue">IELTS 21 &bull; 2026</span><strong>Test ${t.number}</strong></div>
                                <h3>${esc(t.title)}</h3>
                                <p class="ie-muted">${esc(t.theme_summary)}</p>
                                <div class="ie-mock-meta"><span>Part 1 (4 Qs)</span> &bull; <span>Part 2 (Cue Card)</span> &bull; <span>Part 3 (6 Qs)</span></div>
                                <span class="gm-mod-cta">Start Mock Test ${t.number} &rarr;</span>
                            </article>
                        `).join('')}
                    </div>
                </div>
            `;
            return;
        }

        if (mockState.phase === 'report') {
            renderMockReport();
            return;
        }

        const test = mockState.test;
        if (mockState.phase === 'part1' || mockState.phase === 'part3') {
            const isP1 = mockState.phase === 'part1';
            const qList = isP1
                ? test.part1.questions.map(q => ({ theme: test.part1.topic, text: q }))
                : test.part3.themes.flatMap(th => th.questions.map(q => ({ theme: th.name, text: q })));
            const qObj = qList[mockState.qIdx];
            // Silently preload next question so switching is instant!
            if (qList[mockState.qIdx + 1]) preloadIeltsAudio(qList[mockState.qIdx + 1].text);

            const plays = mockState.playCount;
            const revealed = plays >= 3;
            const repeatLabel = plays === 0
                ? 'Play Examiner Question (Audio Only)'
                : plays === 1
                ? 'Repeat Audio Once (Text Stays Hidden)'
                : plays === 2
                ? 'Repeat Again & Reveal Question Text'
                : 'Replay Examiner Audio';

            stage.innerHTML = `
                <div class="ie-card">
                    <div class="ie-mock-header">
                        <span class="ie-sec-badge">${esc(test.title)} &bull; ${isP1 ? 'Part 1: Interview' : 'Part 3: Discussion'} (${mockState.qIdx + 1}/${qList.length})</span>
                        <button type="button" class="action-btn" onclick="exitMockTest()">Exit Test</button>
                    </div>
                    <h2 class="ie-card-title">Topic: ${esc(qObj.theme)}</h2>

                    <div class="ie-audio-gate ${revealed ? 'revealed' : ''}">
                        <div class="ie-gate-status">
                            ${revealed ? ICO.eye : ICO.eyeOff}
                            <span>${revealed ? 'Question Text Revealed (Repeat #2)' : (plays === 0 ? 'Audio-First Mode: Tap Play to hear the examiner' : `Audio Play #${plays}: Question text hidden (real exam simulation)`)}</span>
                        </div>
                        ${revealed
                            ? `<p class="ie-revealed-q">"${esc(qObj.text)}"</p>`
                            : `<div class="ie-hidden-q-mask">Examiner question is spoken aloud only. Listen carefully!</div>`
                        }
                        <div class="ie-gate-actions">
                            <button type="button" class="action-btn next-btn" onclick="playMockQuestionAudio()">${plays === 0 ? ICO.vol : ICO.repeat} ${esc(repeatLabel)}</button>
                        </div>
                    </div>

                    <div class="ie-mic-bar" style="margin-top:16px;">
                        <button type="button" id="ieMockMicBtn" class="ie-mic-btn" onclick="recordMockAnswer()">${ICO.mic} <span>Record Your Spoken Answer</span></button>
                        <span id="ieMockTimer" class="ie-live-timer">0:00</span>
                        <span id="ieMockStatus" class="ie-mic-status">${isP1 ? 'Target 15 to 25s (2 to 4 sentences).' : 'Target 35 to 50s (societal, balanced answer).'}</span>
                    </div>
                    <div id="ieMockTranscriptPreview" class="${mockState.currentTranscript ? 'ie-heard-box' : 'hidden'}" style="margin-top:12px;">
                        ${mockState.currentTranscript ? `<strong>Recorded Answer (${mockState.currentDur}s):</strong> <em>"${esc(mockState.currentTranscript)}"</em>` : ''}
                    </div>
                    <div class="ie-slide-nav">
                        <span class="ie-muted">${plays < 1 ? 'Listen to the question first, then record your answer.' : ''}</span>
                        <button type="button" id="ieMockNextBtn" class="action-btn next-btn" ${mockState.currentTranscript ? '' : 'disabled'} onclick="advanceMockQuestion()">
                            ${mockState.qIdx < qList.length - 1
                                ? `Next Question (${mockState.qIdx + 2}/${qList.length}) &rarr;`
                                : (isP1 ? 'Proceed to Part 2 (Cue Card) &rarr;' : 'Finish Exam & Generate Official Band Report &rarr;')}
                        </button>
                    </div>
                </div>
            `;
            const keyNow = `${mockState.phase}_${mockState.qIdx}`;
            if (plays === 0 && mockState.autoPlayedKey !== keyNow) {
                mockState.autoPlayedKey = keyNow;
                window.playMockQuestionAudio();
            }
        } else if (mockState.phase === 'part2') {
            const c = test.part2;
            stage.innerHTML = `
                <div class="ie-card">
                    <div class="ie-mock-header">
                        <span class="ie-sec-badge">${esc(test.title)} &bull; Part 2: The Long Turn (Cue Card)</span>
                        <button type="button" class="action-btn" onclick="exitMockTest()">Exit Test</button>
                    </div>
                    <div class="ie-cue-card">
                        <span class="ie-cue-tag">Official Cue Card (Visible During Prep &amp; Speaking)</span>
                        <h3>${esc(c.prompt)}</h3>
                        <p class="ie-muted">You should say:</p>
                        <ul>${c.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
                    </div>
                    <div class="ie-p2-exam-box">
                        <div class="ie-p2-timer-head">
                            <span id="ieMockP2Phase" class="ie-phase-badge">1:00 Preparation Timer: Jot Keywords Below</span>
                            <span id="ieMockP2Countdown" class="ie-live-timer lg">1:00</span>
                        </div>
                        <textarea id="ieMockP2Notes" class="ie-scratch-area" rows="3" placeholder="Write 6 to 10 keywords only..."></textarea>
                        <div class="ie-mic-bar">
                            <button type="button" class="action-btn" onclick="startMockP2Prep()">${ICO.clock} Start / Restart 1:00 Prep</button>
                            <button type="button" id="ieMockMicBtn" class="ie-mic-btn" onclick="recordMockAnswer()">${ICO.mic} <span>Record 2-Minute Speech</span></button>
                            <span id="ieMockTimer" class="ie-live-timer">0:00</span>
                        </div>
                        <span id="ieMockStatus" class="ie-mic-status">Aim for 1:45 to 2:00 uninterrupted solo speaking!</span>
                    </div>
                    <div id="ieMockTranscriptPreview" class="${mockState.currentTranscript ? 'ie-heard-box' : 'hidden'}" style="margin-top:12px;">
                        ${mockState.currentTranscript ? `<strong>Recorded Part 2 (${mockState.currentDur}s):</strong> <em>"${esc(mockState.currentTranscript)}"</em>` : ''}
                    </div>
                    <div class="ie-slide-nav">
                        <span></span>
                        <button type="button" id="ieMockNextBtn" class="action-btn next-btn" ${mockState.currentTranscript ? '' : 'disabled'} onclick="advanceMockQuestion()">Proceed to Part 3 (Discussion) &rarr;</button>
                    </div>
                </div>
            `;
        }
    }

    window.startMockTest = function (idx) {
        clearTimersAndMedia();
        const t = ieltsData.mock_tests[idx];
        // Preload first 2 Part 1 questions right away for zero-delay audio!
        if (t.part1.questions[0]) preloadIeltsAudio(t.part1.questions[0]);
        if (t.part1.questions[1]) preloadIeltsAudio(t.part1.questions[1]);
        mockState = {
            test: t,
            phase: 'part1',
            qIdx: 0,
            playCount: 0,
            autoPlayedKey: '',
            currentTranscript: '',
            currentDur: 0,
            part1Answers: [],
            part2Answer: null,
            part3Answers: [],
            report: null,
        };
        renderMockTab();
    };
    window.exitMockTest = function () { clearTimersAndMedia(); mockState = null; renderMockTab(); };
    window.playMockQuestionAudio = function () {
        if (!mockState) return;
        const test = mockState.test;
        const qList = mockState.phase === 'part1'
            ? test.part1.questions
            : test.part3.themes.flatMap(th => th.questions);
        const text = qList[mockState.qIdx];
        if (!text) return;
        mockState.playCount += 1;
        renderMockTab();
        playIeltsAudio(text, 0.98);
    };
    window.startMockP2Prep = function () {
        if (activeInterval) clearInterval(activeInterval);
        let left = 60;
        const ph = document.getElementById('ieMockP2Phase');
        const cd = document.getElementById('ieMockP2Countdown');
        if (ph) ph.innerText = 'PREP PHASE: Make keyword notes...';
        if (cd) cd.innerText = fmtSec(left);
        activeInterval = setInterval(() => {
            left--;
            const el = document.getElementById('ieMockP2Countdown');
            if (el) el.innerText = fmtSec(left);
            if (left <= 0) {
                clearInterval(activeInterval);
                activeInterval = null;
                playChimeBeep();
                if (ph) ph.innerText = 'TIME UP: Tap Record and Speak for 2 Minutes!';
                showToast('1 minute prep complete! Begin your 2-minute speech.');
            }
        }, 1000);
    };
    window.recordMockAnswer = function () {
        toggleMic('ieMockMicBtn', 'ieMockStatus', 'ieMockTimer', async (blob, durSec) => {
            const st = document.getElementById('ieMockStatus');
            const prev = document.getElementById('ieMockTranscriptPreview');
            const nextBtn = document.getElementById('ieMockNextBtn');
            if (blob.size < 250) { if (st) st.innerText = 'Recording too short. Please speak clearly.'; return; }
            try {
                if (st) st.innerText = 'Transcribing your response...';
                const asr = await transcribeEn(blob, false);
                const txt = String(asr.text || '').trim();
                if (!txt) { if (st) st.innerText = 'No speech detected. Tap mic to try again.'; return; }
                if (window.TalkVanceSFX) window.TalkVanceSFX.playCorrect();
                mockState.currentTranscript = txt;
                mockState.currentDur = durSec;
                if (prev) {
                    prev.className = 'ie-heard-box';
                    prev.innerHTML = `<strong>Recorded Answer (${durSec}s):</strong> <em>"${esc(txt)}"</em>`;
                }
                if (nextBtn) nextBtn.disabled = false;
                if (st) st.innerText = 'Answer captured! You may re-record or proceed to the next question.';
            } catch (e) {
                if (st) st.innerText = 'Transcription failed. Please try recording again.';
            }
        });
    };
    window.advanceMockQuestion = async function () {
        if (!mockState || !mockState.currentTranscript) return;
        clearTimersAndMedia();
        const test = mockState.test;
        const wc = mockState.currentTranscript.split(/\s+/).filter(Boolean).length;
        const wpm = Math.round((wc / Math.max(1, mockState.currentDur)) * 60);

        if (mockState.phase === 'part1') {
            mockState.part1Answers.push({
                question: test.part1.questions[mockState.qIdx],
                transcript: mockState.currentTranscript,
                duration_sec: mockState.currentDur,
                repeats_used: Math.max(0, mockState.playCount - 1),
                words_count: wc,
                wpm,
            });
            mockState.currentTranscript = '';
            mockState.currentDur = 0;
            mockState.playCount = 0;
            mockState.autoPlayedKey = '';
            if (mockState.qIdx < test.part1.questions.length - 1) mockState.qIdx += 1;
            else { mockState.phase = 'part2'; mockState.qIdx = 0; }
            renderMockTab();
        } else if (mockState.phase === 'part2') {
            mockState.part2Answer = {
                prompt: test.part2.prompt,
                bullets: test.part2.bullets,
                transcript: mockState.currentTranscript,
                duration_sec: mockState.currentDur,
                words_count: wc,
                wpm,
            };
            mockState.currentTranscript = '';
            mockState.currentDur = 0;
            mockState.playCount = 0;
            mockState.autoPlayedKey = '';
            mockState.phase = 'part3';
            mockState.qIdx = 0;
            const p3Qs = test.part3.themes.flatMap(th => th.questions);
            if (p3Qs[0]) preloadIeltsAudio(p3Qs[0]);
            renderMockTab();
        } else if (mockState.phase === 'part3') {
            const p3Qs = test.part3.themes.flatMap(th => th.questions);
            mockState.part3Answers.push({
                question: p3Qs[mockState.qIdx],
                transcript: mockState.currentTranscript,
                duration_sec: mockState.currentDur,
                repeats_used: Math.max(0, mockState.playCount - 1),
                words_count: wc,
                wpm,
            });
            mockState.currentTranscript = '';
            mockState.currentDur = 0;
            mockState.playCount = 0;
            mockState.autoPlayedKey = '';
            if (mockState.qIdx < p3Qs.length - 1) {
                mockState.qIdx += 1;
                renderMockTab();
            } else {
                mockState.phase = 'report';
                await generateMockReport();
            }
        }
    };

    async function generateMockReport() {
        const stage = document.getElementById('ieltsStage');
        stage.innerHTML = `<div class="ie-card"><div class="gm-empty-state">${ICO.spark} Scoring your complete IELTS 21 (2026) Mock Test against Official IELTS Speaking Band Descriptors...</div></div>`;
        try {
            const res = await fetch('/api/assess-ielts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    mode: 'mock_report',
                    test_title: mockState.test.title,
                    part1_answers: mockState.part1Answers,
                    part2_answer: mockState.part2Answer,
                    part3_answers: mockState.part3Answers,
                    phoneme_summary: { avg_clarity: 78, weak_sounds: [] },
                }),
            });
            mockState.report = await res.json();
            if (mockState.report && mockState.report.overall_band) {
                playBandSfx(mockState.report.overall_band);
            }
        } catch (e) {
            mockState.report = { error: 'Could not generate report.' };
        }
        renderMockReport();
    }

    function renderMockReport() {
        const stage = document.getElementById('ieltsStage');
        const rep = mockState.report;
        if (!rep || rep.error) {
            stage.innerHTML = `<div class="ie-card"><p>${esc(rep?.error || 'Error generating report')}</p><button type="button" class="action-btn next-btn" onclick="exitMockTest()">Back to Mock Tests</button></div>`;
            return;
        }
        const c = rep.criteria || {};
        const cards = [
            { key: 'fluency', title: 'Fluency & Coherence (25%)' },
            { key: 'lexical', title: 'Lexical Resource (25%)' },
            { key: 'grammar', title: 'Grammatical Range & Accuracy (25%)' },
            { key: 'pronunciation', title: 'Pronunciation: Articulation, NOT Accent (25%)' },
        ];
        stage.innerHTML = `
            <div class="ie-card">
                <div class="ie-mock-header">
                    <span class="ie-sec-badge">Official Band Descriptor Assessment &bull; ${esc(mockState.test.title)}</span>
                    <button type="button" class="action-btn" onclick="exitMockTest()">Choose Another Mock Test</button>
                </div>
                <div class="ie-overall-hero">
                    <span>Estimated Overall Speaking Band</span>
                    <strong>${Number(rep.overall_band || 6.5).toFixed(1)}</strong>
                    <p>Equal average of all 4 official IELTS Speaking criteria rounded to the nearest 0.5 band.</p>
                </div>

                <div class="ie-criteria-report-grid">
                    ${cards.map(item => {
                        const obj = c[item.key] || {};
                        return `
                            <div class="ie-crit-card">
                                <div class="ie-crit-head"><strong>${esc(item.title)}</strong><span class="ie-band-badge">Band ${Number(obj.band || 6.5).toFixed(1)}</span></div>
                                <p class="ie-crit-str"><strong>Strength:</strong> ${esc(obj.strength || '')}</p>
                                <p class="ie-crit-up"><strong>How to Band Up:</strong> ${esc(obj.how_to_band_up || '')}</p>
                            </div>
                        `;
                    }).join('')}
                </div>

                <div class="ie-2col-tips" style="margin-top:16px;">
                    <div class="ie-tip-box">
                        <strong>Frameworks &amp; Structure Detected</strong>
                        <ul>${(rep.frameworks_detected || []).map(f => `<li>${esc(f)}</li>`).join('')}</ul>
                    </div>
                    <div class="ie-tip-box">
                        <strong>Cohesive Agents Used</strong>
                        <div class="ie-linker-bank" style="margin:6px 0 0;">
                            ${(rep.cohesive_devices_used && rep.cohesive_devices_used.length)
                                ? rep.cohesive_devices_used.map(l => `<span class="ie-orange-hl">${esc(l)}</span>`).join(' ')
                                : '<span class="ie-muted">None detected. Practice our 32 Cohesive Agents studio!</span>'}
                        </div>
                    </div>
                </div>

                <div class="ie-tip-box" style="margin-top:14px;">
                    <strong>Per-Part Performance Highlights</strong>
                    <p><strong>Part 1:</strong> ${esc(rep.part_highlights?.part1 || '')}</p>
                    <p><strong>Part 2:</strong> ${esc(rep.part_highlights?.part2 || '')}</p>
                    <p><strong>Part 3:</strong> ${esc(rep.part_highlights?.part3 || '')}</p>
                </div>
            </div>
        `;
    }

    // =========================================================================
    // SECTION F (32 IDIOMS) & SECTION G (32 COHESIVE AGENTS)
    // Clean Single-Card Randomized Mode + Collapsible "Others" Manual Picker!
    // =========================================================================
    function getFilteredVocab(kind) {
        const st = vocabState[kind];
        const all = kind === 'idioms' ? ieltsData.idioms : ieltsData.cohesive_agents;
        if (st.filter === 'all') return all;
        if (st.filter === 'featured') return all.filter(x => x.featured);
        return all.filter(x => (kind === 'idioms' ? x.theme : x.category) === st.filter);
    }

    function refillShuffleBag(kind) {
        const all = kind === 'idioms' ? ieltsData.idioms : ieltsData.cohesive_agents;
        const ids = all.map(x => x.id);
        for (let i = ids.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [ids[i], ids[j]] = [ids[j], ids[i]];
        }
        vocabState[kind].bag = ids;
    }

    function pickNextRandomId(kind) {
        const st = vocabState[kind];
        if (!st.bag || st.bag.length === 0) refillShuffleBag(kind);
        let nextId = st.bag.pop();
        if (nextId === st.currentId && st.bag.length > 0) {
            st.bag.unshift(nextId);
            nextId = st.bag.pop();
        }
        st.currentId = nextId;
        return nextId;
    }

    function renderVocabStudio(kind) {
        const isIdiom = kind === 'idioms';
        const st = vocabState[kind];
        const all = isIdiom ? ieltsData.idioms : ieltsData.cohesive_agents;
        const groups = isIdiom ? ieltsData.idioms_themes : ieltsData.cohesive_categories;

        if (!st.currentId) pickNextRandomId(kind);
        const item = all.find(x => x.id === st.currentId) || all[0];
        const label = isIdiom ? item.phrase : item.connector;
        const attempts = st.attempts[item.id] || 0;
        const doneCount = Object.keys(st.done).length;
        const groupMeta = groups.find(g => g.id === (isIdiom ? item.theme : item.category));
        const filteredList = getFilteredVocab(kind);

        // Preload current example audio silently so playback is instant!
        preloadIeltsAudio(item.example);

        const stage = document.getElementById('ieltsStage');
        stage.innerHTML = `
            <div class="ie-card">
                <div class="ie-vocab-toolbar">
                    <div>
                        <span class="ie-sec-badge">${isIdiom ? '32 Modern Idioms' : '32 Cohesive Agents'} &bull; ${doneCount}/32 Practiced</span>
                        <h2 class="ie-card-title">${isIdiom ? 'Idioms Speak-to-Use Studio' : 'Cohesive Agents Speak-to-Use Studio'}</h2>
                    </div>
                    <div class="ie-vocab-actions">
                        <div class="gm-l1-picker">
                            <label for="ieL1Sel">L1 Hint:</label>
                            <select id="ieL1Sel" class="gm-l1-select" onchange="changeIeltsL1(this.value)">
                                <option value="id" ${selectedL1 === 'id' ? 'selected' : ''}>[ID] Indonesian</option>
                                <option value="tr" ${selectedL1 === 'tr' ? 'selected' : ''}>[TR] Turkish</option>
                            </select>
                        </div>
                        <button type="button" class="action-btn ${st.showOthers ? 'next-btn' : ''}" onclick="toggleVocabOthers('${kind}')">
                            ${ICO.list} <span>${st.showOthers ? 'Hide Others' : 'Others (Choose from 32)'}</span>
                        </button>
                    </div>
                </div>

                <!-- Collapsible "Others" Manual Picker (Hidden by Default to Keep Screen Clean!) -->
                <div class="ie-others-drawer ${st.showOthers ? '' : 'hidden'}">
                    <div class="ie-others-head">
                        <strong>Choose Any ${isIdiom ? 'Idiom' : 'Cohesive Agent'} Manually</strong>
                        <span class="ie-muted">Filter by ${isIdiom ? 'theme' : 'category'} or pick one directly.</span>
                    </div>
                    <div class="ie-filter-row">
                        <button type="button" class="ie-pill-tab ${st.filter === 'all' ? 'active' : ''}" onclick="setVocabFilter('${kind}', 'all')">All 32</button>
                        <button type="button" class="ie-pill-tab ${st.filter === 'featured' ? 'active' : ''}" onclick="setVocabFilter('${kind}', 'featured')">Featured 10</button>
                        ${groups.map(g => `<button type="button" class="ie-pill-tab ${st.filter === g.id ? 'active' : ''}" onclick="setVocabFilter('${kind}', '${g.id}')">${esc(g.name.split(':')[0].split('-')[0].trim())}</button>`).join('')}
                    </div>
                    <div class="ie-item-strip">
                        ${filteredList.map(it => `
                            <button type="button" class="ie-item-chip ${it.id === item.id ? 'active' : ''} ${st.done[it.id] ? 'done' : ''}" onclick="selectVocabById('${kind}', ${it.id})">
                                ${st.done[it.id] ? ICO.check : ''} ${esc(isIdiom ? it.phrase : it.connector)}
                            </button>
                        `).join('')}
                    </div>
                </div>

                <!-- Active 4-Step Speak-to-Use Loop -->
                <div class="ie-loop-box">
                    <div class="ie-loop-step">
                        <span class="ie-step-tag">Step 1 &bull; Quick Teaching Card (#${item.id} of 32)</span>
                        <div class="ie-teach-head">
                            <h3 class="ie-target-phrase">${esc(label)}</h3>
                            <span class="ie-pill-blue">${esc(item.register)}</span>
                            <span class="ie-l1-badge">${selectedL1.toUpperCase()}: ${esc(item.id_tr[selectedL1] || item.id_tr.id)}</span>
                        </div>
                        ${!isIdiom && groupMeta ? `<p class="ie-logic-rule"><strong>Logical Test (${esc(groupMeta.name)}):</strong> ${esc(groupMeta.logic_test)}</p>` : ''}
                        <p class="ie-lead">${esc(item.meaning)}</p>
                        <div class="ie-alert-inline">${ICO.alert} ${esc(item.alert)}</div>
                    </div>

                    <div class="ie-loop-step">
                        <span class="ie-step-tag">Step 2 &bull; Listen-Then-Repeat Model</span>
                        <p class="ie-example-sent">"${highlightSpan(item.example, item.highlight)}"</p>
                        <div class="ie-mic-bar">
                            <button type="button" class="action-btn" onclick="playIeltsAudio(${JSON.stringify(item.example).replace(/"/g, '&quot;')})">${ICO.vol} Listen to Model</button>
                            <button type="button" id="ieVocRepeatMic" class="ie-mic-btn compact" onclick="runVocabRepeatMic('${kind}')">${ICO.mic} <span>Repeat Sentence into Mic</span></button>
                            <span id="ieVocRepeatStatus" class="ie-mic-status">Lock in rhythm and natural stress first.</span>
                        </div>
                        <div id="ieVocRepeatFb" class="${st.lastRepeat ? '' : 'hidden'}">${st.lastRepeat || ''}</div>
                    </div>

                    <div class="ie-loop-step">
                        <span class="ie-step-tag">Step 3 &bull; Speak-to-Use Mic Task</span>
                        <p class="ie-task-prompt">Make your own spoken sentence using <span class="ie-orange-hl">${esc(label)}</span>.</p>
                        ${attempts >= 1 ? `<div class="ie-hint-box"><strong>Context Hint (Unlocked after Try #1):</strong> ${esc(item.hint)}</div>` : ''}
                        ${attempts >= 3 ? `
                            <div class="ie-model-box">
                                <strong>Natural Model Answer (Unlocked after Try #3):</strong> "${esc(item.model)}"
                                <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(item.model).replace(/"/g, '&quot;')})">${ICO.vol} Listen</button>
                            </div>
                        ` : ''}
                        <div class="ie-mic-bar">
                            <button type="button" id="ieVocUseMic" class="ie-mic-btn" onclick="runVocabUseMic('${kind}')">${ICO.mic} <span>Speak Your Own Sentence</span></button>
                            <span id="ieVocUseStatus" class="ie-mic-status">TalkVance checks logic, phrasing, and gives 4-color pointers!</span>
                        </div>
                        <div id="ieVocUseFb" class="${st.lastEval ? '' : 'hidden'}">${st.lastEval || ''}</div>
                    </div>

                    <div class="ie-slide-nav">
                        <button type="button" class="action-btn" onclick="retryVocabItem('${kind}')">${ICO.repeat} Retry This ${isIdiom ? 'Idiom' : 'Agent'}</button>
                        <button type="button" class="action-btn next-btn" onclick="nextVocabItem('${kind}')">Next Random ${isIdiom ? 'Idiom' : 'Agent'} &rarr;</button>
                    </div>
                </div>
            </div>
        `;
    }

    window.changeIeltsL1 = function (code) {
        selectedL1 = code || 'id';
        try { localStorage.setItem('talkvance_grammar_l1', selectedL1); } catch (e) {}
        if (activeSection === 'idioms' || activeSection === 'cohesive') renderVocabStudio(activeSection);
    };
    window.toggleVocabOthers = function (kind) {
        vocabState[kind].showOthers = !vocabState[kind].showOthers;
        renderVocabStudio(kind);
    };
    window.setVocabFilter = function (kind, f) {
        vocabState[kind].filter = f;
        renderVocabStudio(kind);
    };
    window.selectVocabById = function (kind, id) {
        clearTimersAndMedia();
        vocabState[kind].currentId = id;
        vocabState[kind].showOthers = false; // Auto-collapse drawer once chosen!
        vocabState[kind].lastRepeat = null;
        vocabState[kind].lastEval = null;
        renderVocabStudio(kind);
    };
    window.retryVocabItem = function (kind) {
        vocabState[kind].lastRepeat = null;
        vocabState[kind].lastEval = null;
        renderVocabStudio(kind);
    };
    window.nextVocabItem = function (kind) {
        clearTimersAndMedia();
        pickNextRandomId(kind);
        vocabState[kind].lastRepeat = null;
        vocabState[kind].lastEval = null;
        renderVocabStudio(kind);
    };

    window.runVocabRepeatMic = function (kind) {
        const all = kind === 'idioms' ? ieltsData.idioms : ieltsData.cohesive_agents;
        const item = all.find(x => x.id === vocabState[kind].currentId) || all[0];
        toggleMic('ieVocRepeatMic', 'ieVocRepeatStatus', null, async (blob) => {
            const st = document.getElementById('ieVocRepeatStatus');
            const fb = document.getElementById('ieVocRepeatFb');
            try {
                const ev = await evalReadAloud(item.example, blob);
                const acc = Math.max(0, Math.min(100, parseInt(ev.pronunciation_accuracy, 10) || 0));
                if (window.TalkVanceSFX) window.TalkVanceSFX.playByScore(acc);
                const html = `<div class="ie-heard-box" style="margin-top:8px;"><strong>Repeat Clarity: ${acc}%</strong> &bull; I heard: <em>"${esc(ev.real_transcript || '')}"</em></div>`;
                vocabState[kind].lastRepeat = html;
                if (fb) { fb.classList.remove('hidden'); fb.innerHTML = html; }
                if (st) st.innerText = acc >= 75 ? 'Smooth delivery! Now build your own sentence in Step 3.' : 'Good try. Listen again and match the natural rhythm.';
            } catch (e) { if (st) st.innerText = 'Could not check audio. Please try again.'; }
        });
    };

    window.runVocabUseMic = function (kind) {
        const isIdiom = kind === 'idioms';
        const stObj = vocabState[kind];
        const all = isIdiom ? ieltsData.idioms : ieltsData.cohesive_agents;
        const item = all.find(x => x.id === stObj.currentId) || all[0];
        const groups = isIdiom ? ieltsData.idioms_themes : ieltsData.cohesive_categories;
        const gMeta = groups.find(g => g.id === (isIdiom ? item.theme : item.category));

        toggleMic('ieVocUseMic', 'ieVocUseStatus', null, async (blob) => {
            const statusEl = document.getElementById('ieVocUseStatus');
            if (blob.size < 250) { if (statusEl) statusEl.innerText = 'Recording too short. Speak a full sentence.'; return; }
            try {
                if (statusEl) statusEl.innerText = 'Analyzing logic, phrasing, and register with AI...';
                const asr = await transcribeEn(blob, false);
                const transcript = String(asr.text || '').trim();
                if (!transcript) { if (statusEl) statusEl.innerText = 'No clear speech detected. Please try again.'; return; }

                const body = isIdiom
                    ? { mode: 'idiom', phrase: item.phrase, meaning: item.meaning, alert: item.alert, register: item.register, model_answer: item.model, transcript }
                    : { mode: 'cohesive', connector: item.connector, category_name: gMeta?.name || '', logic_test: gMeta?.logic_test || '', alert: item.alert, register: item.register, model_answer: item.model, transcript };

                const res = await fetch('/api/assess-ielts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(body),
                });
                const data = await res.json();
                const pts = data.pointers || {};
                if (data.passed) {
                    stObj.done[item.id] = true;
                    if (window.TalkVanceSFX) window.TalkVanceSFX.playCorrect();
                } else {
                    stObj.attempts[item.id] = (stObj.attempts[item.id] || 0) + 1;
                    if (window.TalkVanceSFX) {
                        if ((data.score || 0) >= 50) window.TalkVanceSFX.playClose();
                        else window.TalkVanceSFX.playRetry();
                    }
                }

                stObj.lastEval = `
                    <div class="ie-diag-card" style="margin-top:12px;">
                        <div class="gm-fb-head">
                            <strong>${data.passed ? `${ICO.check} Natural Usage!` : `${ICO.alert} Needs a Quick Tweak (Try #${stObj.attempts[item.id] || 1})`}</strong>
                            <span class="gm-fb-score">${data.score || 0}%</span>
                        </div>
                        <div class="ie-heard-box"><strong>I heard:</strong> <em>"${esc(transcript)}"</em></div>
                        <div class="ie-4color-grid">
                            <div class="ie-ptr ie-ptr-green"><strong>Logic &amp; Meaning</strong><p>${esc(pts.green_logic || '')}</p></div>
                            <div class="ie-ptr ie-ptr-orange"><strong>${isIdiom ? 'Fixed Phrasing & Flow' : 'Placement, Syntax & Pause'}</strong><p>${esc(isIdiom ? pts.orange_phrasing : pts.orange_placement)}</p></div>
                            <div class="ie-ptr ie-ptr-red"><strong>Fix Needed</strong><p>${esc(pts.red_fix || 'None. Clean delivery!')}</p></div>
                            <div class="ie-ptr ie-ptr-blue"><strong>Register &amp; Band-Up Rewrite</strong><p>${esc(pts.blue_rewrite || data.band_up_rewrite || transcript)}</p></div>
                        </div>
                    </div>
                `;
                renderVocabStudio(kind);
            } catch (e) {
                if (statusEl) statusEl.innerText = 'Could not evaluate sentence. Please try again.';
            }
        });
    };

    document.addEventListener('DOMContentLoaded', initIeltsApp);
})();
