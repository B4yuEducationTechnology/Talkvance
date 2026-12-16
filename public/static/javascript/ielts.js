/**
 * TalkVance IELTS Speaking Coach & 2026 Exam Studio (v2)
 * Dedicated Hub -> 7 Separate Sections: What is IELTS? | Part 1 | Part 2 | Part 3 | IELTS 21 (2026) Mock Tests 1-4 | 32 Idioms | 32 Cohesive Agents
 * Uses TalkVanceAudio (anti-double-play + preloader) and TalkVanceSFX (gentle acoustic chimes).
 */
(function () {
    'use strict';

    const IS_NETLIFY = typeof window.TalkVanceEngine !== 'undefined';
    const DATA_VER = '36';
    const DEV_UNLOCK_KEY = 'talkvance_dev_unlock';
    const DEV_SECRET_CODE = '3333';
    const SVG_DEV_KEY = '<svg class="tv-ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>';
    const SVG_DEV_LOCK = '<svg class="tv-ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';

    function isDevOnlyUnlocked() {
        try { return localStorage.getItem(DEV_UNLOCK_KEY) === DEV_SECRET_CODE; } catch (e) { return false; }
    }

    function updateIeltsDevButtonUI() {
        const btn = document.getElementById('ieDevUnlockBtn');
        if (!btn) return;
        const unlocked = isDevUnlocked();
        const isDev = isDevOnlyUnlocked();
        btn.classList.toggle('hidden', !unlocked);
        btn.classList.toggle('unlocked', unlocked);
        btn.innerHTML = unlocked
            ? (isDev ? `${SVG_DEV_LOCK} <span>Lock Dev</span>` : `${SVG_DEV_LOCK} <span>Student Access</span>`)
            : SVG_DEV_KEY;
        btn.title = unlocked
            ? (isDev ? 'Developer Mode active. Click to re-lock.' : 'Private Student Access active. Click to lock.')
            : '';
    }

    window.handleIeltsDevUnlockClick = function () {
        if (isDevUnlocked()) {
            try { localStorage.removeItem(DEV_UNLOCK_KEY); } catch (e) {}
            if (window.TalkVanceAccess && typeof window.TalkVanceAccess.lockStudent === 'function') {
                window.TalkVanceAccess.lockStudent();
            } else {
                try { localStorage.removeItem('talkvance_private_student'); } catch (e) {}
            }
            updateIeltsDevButtonUI();
            if (activeSection !== 'hub') window.selectIeltsTab(activeSection);
            return;
        }
        const modal = document.getElementById('ieDevCodeModal');
        const inp = document.getElementById('ieDevCodeInput');
        const err = document.getElementById('ieDevCodeErr');
        if (modal) {
            modal.classList.remove('hidden');
            if (err) err.classList.add('hidden');
            if (inp) { inp.value = ''; setTimeout(() => inp.focus(), 50); }
        }
    };

    window.closeIeltsDevModal = function () {
        document.getElementById('ieDevCodeModal')?.classList.add('hidden');
    };

    window.submitIeltsDevCode = function (ev) {
        if (ev) ev.preventDefault();
        const inp = document.getElementById('ieDevCodeInput');
        const err = document.getElementById('ieDevCodeErr');
        if (String((inp && inp.value) || '').trim() === DEV_SECRET_CODE) {
            try { localStorage.setItem(DEV_UNLOCK_KEY, DEV_SECRET_CODE); } catch (e) {}
            window.closeIeltsDevModal();
            updateIeltsDevButtonUI();
            if (activeSection === 'mock' && mockState) renderMockTab();
            else if (activeSection !== 'hub') window.selectIeltsTab(activeSection);
        } else if (err) {
            err.textContent = 'Incorrect code. Please try again.';
            err.classList.remove('hidden');
        }
    };

    let ieltsData = null;
    let ieltsMocksData = null;
    let mockEditionFilter = 'all';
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
    let swIntervals = {};
    let swElapsed = {};
    let ayaSeqToken = 0;
    let ayaSeqTimeout = null;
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
        try {
            if (isDevOnlyUnlocked()) return true;
            if (window.TalkVanceAccess && typeof window.TalkVanceAccess.isPrivateStudent === 'function') {
                return window.TalkVanceAccess.isPrivateStudent();
            }
            return Boolean(localStorage.getItem('talkvance_private_student'));
        } catch (e) { return false; }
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

    function highlightSpans(sentence, targets) {
        const list = (Array.isArray(targets) ? targets : [targets]).filter(Boolean);
        if (!list.length) return esc(sentence);
        const alt = list.map(t => String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
        const re = new RegExp(`(${alt})`, 'gi');
        return esc(sentence).replace(re, '<span class="ie-orange-hl">$1</span>');
    }

    function highlightSpan(sentence, target) {
        return highlightSpans(sentence, target ? [target] : []);
    }

    function cleanUpgradeText(raw) {
        let s = String(raw || '').trim();
        if (!s) return '';
        s = s.replace(/^(?:answer|upgraded(?:\s+version)?|model(?:\s+answer)?|band\s*[\d.]+\s*(?:polish|upgrade)?)\s*[:\-]\s*/i, '').trim();
        for (let i = 0; i < 3; i++) {
            if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'")) || (s.startsWith('\u201c') && s.endsWith('\u201d'))) {
                s = s.slice(1, -1).trim();
            } else {
                break;
            }
        }
        return s.replace(/^"{2,}|"{2,}$/g, '').trim();
    }

    function dedupeListCI(arr) {
        const seen = new Set();
        const out = [];
        for (const x of (Array.isArray(arr) ? arr : [])) {
            const s = String(x || '').trim();
            const k = s.toLowerCase();
            if (s && !seen.has(k)) { seen.add(k); out.push(s); }
        }
        return out;
    }

    function renderSmartTimerHtml(timerId, minSec = 15, maxSec = 25, idealLabel = 'Ideal Zone ✓') {
        return `
            <div class="tv-smart-timer-wrap" data-timer-id="${esc(timerId)}">
                <div class="tv-smart-timer-top">
                    <span class="tv-smart-clock"><span id="${esc(timerId)}" class="ie-live-timer" data-target-min="${minSec}" data-target-max="${maxSec}" data-ideal-label="${esc(idealLabel)}">0:00</span> <span class="ie-muted">/ ${fmtSec(maxSec)}</span></span>
                    <span id="${esc(timerId)}_zone" class="tv-smart-zone-lbl ie-muted">Target ${minSec}-${maxSec}s</span>
                </div>
                <div class="tv-smart-bar"><div id="${esc(timerId)}_bar" class="tv-smart-bar-fill"></div></div>
            </div>
        `;
    }

    window.togglePrepSegmentHighlight = function (role, active) {
        document.querySelectorAll(`.ie-seg-${role}`).forEach(el => {
            el.classList.toggle('is-hl-pulse', Boolean(active));
        });
    };

    function playChimeBeep() {
        if (window.TalkVanceSFX) window.TalkVanceSFX.playCue();
    }

    function playPracticeSfx(diag) {
        if (!window.TalkVanceSFX) return;
        if (diag && diag.timing_status === 'green' && (diag.linkers_detected || []).length >= 1) {
            window.TalkVanceSFX.playCorrect();
        } else if (diag && diag.timing_status === 'green') {
            window.TalkVanceSFX.playClose();
        } else {
            window.TalkVanceSFX.playCue();
        }
    }

    function stopAyaSequence() {
        ayaSeqToken += 1;
        if (ayaSeqTimeout) {
            clearTimeout(ayaSeqTimeout);
            ayaSeqTimeout = null;
        }
        const pill = document.getElementById('ieAyaSpeakingPill');
        if (pill) pill.classList.add('hidden');
    }

    function clearTimersAndMedia() {
        if (activeInterval) { clearInterval(activeInterval); activeInterval = null; }
        if (recTimerInterval) { clearInterval(recTimerInterval); recTimerInterval = null; }
        Object.keys(swIntervals).forEach(k => {
            if (swIntervals[k]) { clearInterval(swIntervals[k]); delete swIntervals[k]; }
        });
        stopAyaSequence();
        stopRecordingIfActive(true);
        if (window.TalkVanceAudio) window.TalkVanceAudio.stopAll();
    }

    function speakAyaSequence(segments, opts = {}) {
        const list = (Array.isArray(segments) ? segments : []).filter(s => s && s.text);
        stopAyaSequence();
        if (!list.length) {
            if (typeof opts.onDone === 'function') opts.onDone();
            return;
        }
        const myToken = ayaSeqToken;
        const setPill = (active, txt) => {
            const p = document.getElementById(opts.pillId || 'ieAyaSpeakingPill');
            if (!p) return;
            p.classList.toggle('hidden', !active);
            const lbl = p.querySelector('.ie-aya-pill-txt');
            if (lbl && txt) lbl.textContent = txt;
        };
        setPill(true, opts.label || 'Examiner Aya is speaking...');

        function runAt(idx) {
            if (myToken !== ayaSeqToken) return;
            if (idx >= list.length) {
                setPill(false);
                if (typeof opts.onDone === 'function') opts.onDone();
                return;
            }
            const seg = list[idx];
            if (list[idx + 1] && list[idx + 1].text) {
                preloadIeltsAudio(list[idx + 1].text);
            }
            const advance = () => {
                if (myToken !== ayaSeqToken) return;
                const pauseMs = typeof seg.pauseMs === 'number' ? seg.pauseMs : 600;
                ayaSeqTimeout = setTimeout(() => {
                    ayaSeqTimeout = null;
                    runAt(idx + 1);
                }, pauseMs);
            };
            if (window.TalkVanceAudio && typeof window.TalkVanceAudio.playText === 'function') {
                window.TalkVanceAudio.playText(seg.text, 'en', seg.rate || 0.94, advance);
            } else {
                advance();
            }
        }
        runAt(0);
    }

    function formatExamDateNatural() {
        try {
            return new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
        } catch (_) {
            return 'today';
        }
    }

    function getTimeOfDayGreeting() {
        const hr = new Date().getHours();
        if (hr < 12) return 'Good morning';
        if (hr < 18) return 'Good afternoon';
        return 'Good evening';
    }

    function extractFirstName(raw) {
        let s = String(raw || '').trim();
        if (!s) return '';
        s = s.replace(/^(?:hello|hi|hey|good\s+(?:morning|afternoon|evening))[,.\s!]*/i, '');
        s = s.replace(/^(?:my\s+full\s+name\s+is|my\s+name\s+is|you\s+can\s+call\s+me|call\s+me|this\s+is|it'?s|i\s+am|i'?m)\s+/i, '');
        s = s.replace(/[^a-zA-Z\s'-]/g, ' ').trim();
        const first = (s.split(/\s+/).filter(Boolean)[0] || '').slice(0, 24);
        if (!first) return '';
        return first.charAt(0).toUpperCase() + first.slice(1);
    }

    function formatPart2DescribeTopic(prompt) {
        let s = String(prompt || '').trim().replace(/[.!?]+$/, '');
        if (/^describe\b/i.test(s)) return s.charAt(0).toLowerCase() + s.slice(1);
        return 'describe ' + (s.charAt(0).toLowerCase() + s.slice(1));
    }

    function formatPart2SummaryPhrase(part2Obj) {
        const raw = (part2Obj && (part2Obj.title || part2Obj.prompt)) || 'that topic';
        let s = String(raw).trim().replace(/^describe\s+/i, '').replace(/[.!?]+$/, '');
        if (!s) return 'that topic';
        return s.charAt(0).toLowerCase() + s.slice(1);
    }

    function renderIeltsStopwatchHtml(swKey, targetSec = 0) {
        const sec = Number(swElapsed[swKey] || 0);
        const running = Boolean(swIntervals[swKey]);
        const over = targetSec > 0 && sec > targetSec ? (sec - targetSec) : 0;
        const overBadge = over > 0 ? `+${fmtSec(over)} over ${fmtSec(targetSec)}` : '';
        return `
            <div class="ie-stopwatch-bar" data-sw-key="${esc(swKey)}" data-sw-target="${targetSec}">
                <span class="ie-sw-label">${ICO.clock} Stopwatch</span>
                <span id="ieSwTime_${esc(swKey)}" class="ie-sw-time ${over > 0 ? 'overrun' : ''}">${fmtSec(sec)}</span>
                <span id="ieSwOver_${esc(swKey)}" class="ie-sw-overrun ${over > 0 ? '' : 'hidden'}">${esc(overBadge)}</span>
                <button type="button" id="ieSwToggle_${esc(swKey)}" class="ie-sw-btn ${running ? 'running' : ''}" onclick="toggleIeltsStopwatch('${esc(swKey)}', ${targetSec})">${running ? 'Pause' : (sec > 0 ? 'Resume' : 'Start Stopwatch')}</button>
                <button type="button" class="ie-sw-btn reset" onclick="resetIeltsStopwatch('${esc(swKey)}', ${targetSec})">Reset</button>
            </div>
        `;
    }

    window.toggleIeltsStopwatch = function (swKey, targetSec = 0) {
        if (!swKey) return;
        const timeEl = document.getElementById(`ieSwTime_${swKey}`);
        const overEl = document.getElementById(`ieSwOver_${swKey}`);
        const btnEl = document.getElementById(`ieSwToggle_${swKey}`);
        if (swIntervals[swKey]) {
            clearInterval(swIntervals[swKey]);
            delete swIntervals[swKey];
            if (btnEl) {
                btnEl.classList.remove('running');
                btnEl.textContent = (swElapsed[swKey] || 0) > 0 ? 'Resume' : 'Start Stopwatch';
            }
            return;
        }
        if (btnEl) {
            btnEl.classList.add('running');
            btnEl.textContent = 'Pause';
        }
        swIntervals[swKey] = setInterval(() => {
            swElapsed[swKey] = Number(swElapsed[swKey] || 0) + 1;
            const s = swElapsed[swKey];
            const tEl = document.getElementById(`ieSwTime_${swKey}`);
            const oEl = document.getElementById(`ieSwOver_${swKey}`);
            if (!tEl) {
                clearInterval(swIntervals[swKey]);
                delete swIntervals[swKey];
                return;
            }
            tEl.textContent = fmtSec(s);
            if (targetSec > 0 && s > targetSec) {
                const diff = s - targetSec;
                tEl.classList.add('overrun');
                if (oEl) {
                    oEl.textContent = `+${fmtSec(diff)} over ${fmtSec(targetSec)}`;
                    oEl.classList.remove('hidden');
                }
            }
        }, 1000);
        if (timeEl) timeEl.textContent = fmtSec(swElapsed[swKey] || 0);
        if (overEl && (!targetSec || (swElapsed[swKey] || 0) <= targetSec)) overEl.classList.add('hidden');
    };

    window.resetIeltsStopwatch = function (swKey, targetSec = 0) {
        if (!swKey) return;
        if (swIntervals[swKey]) { clearInterval(swIntervals[swKey]); delete swIntervals[swKey]; }
        swElapsed[swKey] = 0;
        const timeEl = document.getElementById(`ieSwTime_${swKey}`);
        const overEl = document.getElementById(`ieSwOver_${swKey}`);
        const btnEl = document.getElementById(`ieSwToggle_${swKey}`);
        if (timeEl) {
            timeEl.textContent = '0:00';
            timeEl.classList.remove('overrun');
        }
        if (overEl) {
            overEl.textContent = '';
            overEl.classList.add('hidden');
        }
        if (btnEl) {
            btnEl.classList.remove('running');
            btnEl.textContent = 'Start Stopwatch';
        }
    };

    let activePlayingBtn = null;
    let activePlayingHost = null;
    function clearActivePlayButton() {
        if (activePlayingBtn && activePlayingBtn.dataset.origHtml !== undefined) {
            activePlayingBtn.innerHTML = activePlayingBtn.dataset.origHtml;
            delete activePlayingBtn.dataset.origHtml;
        }
        if (activePlayingHost) activePlayingHost.classList.remove('is-audio-playing');
        activePlayingBtn = null;
        activePlayingHost = null;
    }

    window.playIeltsAudio = function (text, rate = 1.0, onEndOrBtn = null) {
        if (!text) return;
        const btnEl = (onEndOrBtn && typeof onEndOrBtn === 'object' && onEndOrBtn.nodeType === 1) ? onEndOrBtn : null;
        const cb = typeof onEndOrBtn === 'function' ? onEndOrBtn : null;
        clearActivePlayButton();
        if (btnEl) {
            btnEl.dataset.origHtml = btnEl.innerHTML;
            btnEl.innerHTML = '<span class="tv-eq-bars" aria-hidden="true"><span></span><span></span><span></span><span></span></span> Playing';
            activePlayingBtn = btnEl;
            const host = btnEl.closest('.ie-cmp-box, .ie-read-box, .ie-pq-upgrade, .ie-audio-gate, .ie-loop-step, .ie-model-box, .ie-rewrite-box');
            if (host) {
                host.classList.add('is-audio-playing');
                activePlayingHost = host;
            }
        }
        const done = () => {
            clearActivePlayButton();
            if (cb) cb();
        };
        if (window.TalkVanceAudio) {
            window.TalkVanceAudio.playText(text, 'en', rate, done);
        } else {
            done();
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

    async function encodeAudioForAI(blob) {
        if (!blob || blob.size < 250 || blob.size > 3500000) return {};
        try {
            const dataUrl = await blobToBase64(blob);
            const rawB64 = String(dataUrl || '').includes(',') ? String(dataUrl).split(',')[1] : String(dataUrl || '');
            if (!rawB64 || rawB64.length < 200) return {};
            return {
                audio_base64: rawB64,
                audio_mime: (blob.type || 'audio/webm').split(';')[0].trim() || 'audio/webm',
            };
        } catch (e) {
            return {};
        }
    }

    const IELTS_CULTURAL_CONTEXT = 'IELTS Speaking response. Common proper nouns and holidays: Eid al-Fitr, Eid al-Adha, Ramadan, Lebaran, Diwali, Nowruz, Lunar New Year, Hanukkah, Christmas, Thanksgiving, Jakarta, Bali, Baku, Istanbul, Tokyo, Seoul.';

    async function transcribeEn(blob, wordTimestamps = false, contextPrompt = '') {
        const nativeLang = (window.TalkVanceDualTrans && window.TalkVanceDualTrans.getNativeLang()) || 'en';
        const fullPrompt = contextPrompt
            ? `${IELTS_CULTURAL_CONTEXT} Question: ${String(contextPrompt).slice(0, 140)}`
            : IELTS_CULTURAL_CONTEXT;
        let data;
        if (IS_NETLIFY) {
            data = await window.TalkVanceEngine.transcribeAudio(blob, 'en', wordTimestamps ? 'words' : 'fast', {
                dualDetect: true,
                nativeLang,
                contextPrompt: fullPrompt,
            });
        } else {
            const b64 = await blobToBase64(blob);
            const res = await fetch('/api/transcribe_grammar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    base64Audio: b64,
                    language: 'en',
                    native_lang: nativeLang,
                    dual_detect: true,
                    context_prompt: fullPrompt,
                }),
            });
            data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Transcription failed');
        }
        const text = String(data?.text || '').trim();
        const detectedLang = String(data?.detected_language || 'en').toLowerCase().trim();
        let englishTrans = String(data?.english_translation || '').trim();
        if (text && !englishTrans && detectedLang !== 'en' && window.TalkVanceDualTrans) {
            englishTrans = await window.TalkVanceDualTrans.fetchEnglish(text, detectedLang);
        }
        return { ...data, text, detected_language: detectedLang, english_translation: englishTrans };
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
                const tMin = parseInt(timerEl.dataset.targetMin || '0', 10) || 0;
                const tMax = parseInt(timerEl.dataset.targetMax || '0', 10) || 0;
                const idealLbl = timerEl.dataset.idealLabel || 'Ideal Zone ✓';
                const zElInit = document.getElementById(`${timerId}_zone`);
                const bElInit = document.getElementById(`${timerId}_bar`);
                if (zElInit && tMax > 0) zElInit.innerText = 'Keep going...';
                if (bElInit) { bElInit.style.width = '0%'; bElInit.classList.remove('zone-ideal', 'zone-over'); }
                recTimerInterval = setInterval(() => {
                    const secNow = (Date.now() - recStartTime) / 1000;
                    const el = document.getElementById(timerId);
                    if (el) el.innerText = fmtSec(secNow);
                    const zEl = document.getElementById(`${timerId}_zone`);
                    const bEl = document.getElementById(`${timerId}_bar`);
                    if (bEl && tMax > 0) {
                        const pct = Math.min(100, Math.round((secNow / tMax) * 100));
                        bEl.style.width = `${pct}%`;
                        bEl.classList.toggle('zone-ideal', secNow >= tMin && secNow <= tMax);
                        bEl.classList.toggle('zone-over', secNow > tMax);
                    }
                    if (zEl && tMax > 0) {
                        if (secNow > tMax) zEl.innerText = `Wrap up soon (+${fmtSec(secNow - tMax)} over)`;
                        else if (secNow >= tMin) zEl.innerText = idealLbl;
                        else zEl.innerText = 'Keep going...';
                    }
                    if (btnId === 'ieMockMicBtn' && mockState && mockState.phase === 'part2' && secNow >= 120 && !mockState.p2TwoMinCued) {
                        mockState.p2TwoMinCued = true;
                        playIeltsAudio('Thank you.', 0.94);
                        const stEl = document.getElementById('ieMockStatus');
                        if (stEl) stEl.innerText = '2:00 reached. Examiner Aya: "Thank you." Tap Stop whenever you finish your sentence.';
                    }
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

    function formatBoldMarkers(raw) {
        return esc(String(raw || '')).replace(/\*\*([^*]+)\*\*/g, '<strong class="ie-cohesive-bold">$1</strong>');
    }

    function renderTier1DiagnosticBlock(t1, isRel, isMultimodalAudio) {
        if (!t1 || !Array.isArray(t1.criteria_table)) return '';
        const qBand = typeof t1.question_overall_band === 'number' ? t1.question_overall_band.toFixed(1) : null;
        const slotsHtml = (t1.framework_slots || []).map(s =>
            `<span class="ie-slot-pill ${s.hit ? 'hit' : 'miss'}">${esc(s.slot)} ${s.hit ? '&#10003;' : '&#10007;'}</span>`
        ).join('<span class="ie-slot-arr">&rarr;</span>');
        const rwPlain = String(t1.band75_rewrite || '').replace(/\*\*/g, '');
        return `
            <div class="ie-tier-panel ie-tier1-panel">
                <div class="ie-tier-head">
                    <div>
                        <span class="ie-tier-badge">Tier 1 &bull; Single-Question Criterion Diagnostic${isMultimodalAudio ? ' &bull; Direct Audio' : ''}</span>
                        <div class="ie-tier-meta">${esc(t1.pace_verdict || '')}</div>
                    </div>
                    ${qBand ? `<div class="ie-band-pill"><span>Est. Band</span><strong>${qBand}</strong></div>` : ''}
                </div>
                ${slotsHtml ? `
                    <div class="ie-fw-slot-bar">
                        <span class="ie-fw-slot-name">${esc(t1.framework_name || 'Framework')}:</span>
                        <div class="ie-fw-slots">${slotsHtml}</div>
                    </div>
                ` : ''}
                <div class="ie-table-scroll">
                    <table class="ie-handbook-table">
                        <thead>
                            <tr>
                                <th>Criterion</th>
                                <th>Band</th>
                                <th>Transcript Evidence &amp; Diagnosis</th>
                                <th>Targeted Band-Up Correction</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${t1.criteria_table.map(row => `
                                <tr>
                                    <td><strong>${esc(row.criterion)}</strong> <span class="ie-crit-code">(${esc(row.short)})</span></td>
                                    <td><span class="ie-band-chip">${Number(row.band || 6).toFixed(1)}</span></td>
                                    <td>${esc(row.evidence_diagnosis || '')}</td>
                                    <td class="ie-td-up">${esc(row.targeted_band_up || '')}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                ${t1.band75_rewrite ? `
                    <div class="ie-rewrite-box" style="margin-top:12px;">
                        <div class="ie-rewrite-head">
                            <strong>${isRel ? 'Band 7.5+ Model Rewrite of Your Own Idea (Cohesive Markers Bolded)' : 'Suggested Band 7.5+ On-Topic Model Answer'}</strong>
                            <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(rwPlain).replace(/"/g, '&quot;')})">${ICO.vol} Shadow / Listen</button>
                        </div>
                        <p>${formatBoldMarkers(t1.band75_rewrite)}</p>
                    </div>
                ` : ''}
            </div>
        `;
    }

    function renderTier2PartBlock(t2) {
        if (!t2 || !t2.snapshot) return '';
        const s = t2.snapshot;
        return `
            <div class="ie-tier-panel ie-tier2-panel">
                <div class="ie-tier-head">
                    <div>
                        <span class="ie-tier-badge">${esc(t2.title || `Tier 2 • Part ${t2.part} Diagnostic`)}</span>
                        <div class="ie-tier-meta">
                            Duration: <strong>${fmtSec(s.total_duration_sec || 0)}</strong>
                            ${s.questions_answered ? ` &bull; Answered: <strong>${s.questions_answered}</strong>` : ''}
                            ${s.avg_turn_sec && t2.part !== 2 ? ` &bull; Avg Turn: <strong>${s.avg_turn_sec}s</strong>` : ''}
                            &bull; Target: <strong>${esc(s.target_zone || '')}</strong>
                            ${s.perspective_shift ? ` &bull; Perspective Shift: <strong>${esc(s.perspective_shift)}</strong>` : ''}
                        </div>
                    </div>
                    ${typeof s.estimated_band === 'number' ? `<div class="ie-band-pill"><span>Part ${t2.part} Band</span><strong>${s.estimated_band.toFixed(1)}</strong></div>` : ''}
                </div>
                <div class="ie-table-scroll">
                    <table class="ie-handbook-table">
                        <thead>
                            <tr><th>Criterion</th><th>Band</th><th>Part ${t2.part} Performance Audit</th></tr>
                        </thead>
                        <tbody>
                            ${(t2.part_audit || []).map(row => `
                                <tr>
                                    <td><strong>${esc(row.criterion)}</strong> <span class="ie-crit-code">(${esc(row.short)})</span></td>
                                    <td><span class="ie-band-chip">${Number(row.band || 6).toFixed(1)}</span></td>
                                    <td>${esc(row.audit || '')}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                ${t2.action_drill ? `<div class="ie-action-drill"><strong>Single Highest-Leverage Action Drill:</strong> ${esc(t2.action_drill)}</div>` : ''}
            </div>
        `;
    }

    function renderPracticeDiagnosticHtml(data, transcript, durSec, asrMeta = {}) {
        const p = data.pointers || {};
        const tCls = data.timing_status === 'green' ? 'ok' : 'warn';
        const isRel = data.relevant !== false;
        const pScore = typeof data.practice_score === 'number' ? data.practice_score : null;
        const dualBar = window.TalkVanceDualTrans
            ? window.TalkVanceDualTrans.renderHtml({
                text: transcript,
                targetLang: 'en',
                detectedLang: asrMeta.detected_language || 'en',
                englishTranslation: asrMeta.english_translation || '',
            })
            : '';
        const propEsc = JSON.stringify(data.proposed_fix || '').replace(/"/g, '&quot;');
        const showProposed = Boolean(
            isRel && data.proposed_fix && data.proposed_fix.toLowerCase() !== String(transcript || '').toLowerCase()
        );
        const tier1Html = renderTier1DiagnosticBlock(data.tier1, isRel, Boolean(data.multimodal_audio));
        const fallbackBoxes = {
            relevancy: {
                status: isRel ? 'good' : 'off_topic',
                text: p.green || data.timing_note || 'Evaluated for task achievement and topic relevance.',
            },
            grammar: {
                text: (data.proposed_explanation || p.red || 'Check complex structures and clause accuracy.')
                    + (data.proposed_fix ? ` Fix: "${data.proposed_fix}"` : ''),
            },
            pronunciation: {
                text: (data.tier1 && Array.isArray(data.tier1.criteria_table)
                    ? ((data.tier1.criteria_table.find(r => r && r.short === 'P') || {}).evidence_diagnosis || '')
                    : '') || 'Stress key content words and pause clearly between thought groups.',
            },
            lexical: {
                text: ((data.lexical_upgrade && data.lexical_upgrade.to)
                    ? `Upgrade "${data.lexical_upgrade.from}" toward: ${data.lexical_upgrade.to}. `
                    : '') + (p.orange || p.red || 'Use precise topic collocations and natural cohesive linkers.'),
            },
            suggestion: {
                text: String(data.band_up_rewrite || (data.tier1 && data.tier1.band75_rewrite) || '').replace(/\*\*/g, '').trim(),
                is_improved_answer: isRel,
            },
        };
        const boxesHtml = window.TalkVanceFeedbackBoxes
            ? window.TalkVanceFeedbackBoxes.render(data.feedback_boxes || fallbackBoxes, { section: 'ielts', lang: 'en' })
            : '';
        const candName = (mockState && mockState.candidateFirstName) ? mockState.candidateFirstName : '';
        const nameGreetingBanner = candName && !mockState?.introStep
            ? `<div class="ie-candidate-praise" style="font-weight:700;font-size:0.9rem;margin-bottom:8px;color:var(--accent-secondary,#0284c7);">${isRel ? `Good job, ${esc(candName)}! Review your personalized feedback below:` : `Nice effort, ${esc(candName)}. Let's get back on topic together:`}</div>`
            : '';
        return `
            <div class="ie-diag-card">
                ${nameGreetingBanner}
                <div class="ie-diag-top-row" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
                    <span class="cv-rel-badge ${isRel ? 'rel-yes' : 'rel-no'}">${isRel ? 'On-Topic' : 'Off-Topic / Wrong Language'}</span>
                    ${pScore !== null ? `<span class="cv-score-pill">${pScore}% Practice Score</span>` : ''}
                </div>
                <div class="ie-heard-box"><strong>Transcript (${durSec}s):</strong> <em>"${esc(transcript)}"</em>${dualBar}</div>
                ${showProposed ? `
                    <div class="tv-proposed-card" style="margin:10px 0;">
                        <div class="tv-proposed-head">
                            <span class="tv-proposed-badge">Proposed Fix (Partial Credit Awarded)</span>
                            <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${propEsc})">${ICO.vol} Hear Proposed</button>
                        </div>
                        <div class="tv-proposed-text">&ldquo;${esc(data.proposed_fix)}&rdquo;</div>
                        ${data.proposed_explanation ? `<div class="tv-proposed-exp"><strong>Explanation:</strong> ${esc(data.proposed_explanation)}</div>` : ''}
                    </div>
                ` : ''}
                <div class="ie-timing-pill ${tCls}">${ICO.clock} ${esc(data.timing_note || '')}</div>
                ${typeof data.i_count === 'number' && data._showICount ? `<div class="ie-timing-pill ${data.i_count <= 1 ? 'ok' : 'warn'}">"I" Count: <strong>${data.i_count}</strong> (Goal: max 1 in Part 3 Zoom-Out!)</div>` : ''}
                ${(data.linkers_detected && data.linkers_detected.length)
                    ? `<div class="ie-linkers-found">Cohesive Linkers Used: ${data.linkers_detected.map(l => `<span class="ie-orange-hl">${esc(l)}</span>`).join(' ')}</div>`
                    : ''}
                ${boxesHtml}
                ${tier1Html || `
                    <div class="ie-4color-grid">
                        <div class="ie-ptr ie-ptr-green"><strong>Strength &amp; Logic</strong><p>${esc(p.green || '')}</p></div>
                        <div class="ie-ptr ie-ptr-orange"><strong>Cohesion &amp; Flow</strong><p>${esc(p.orange || '')}</p></div>
                        <div class="ie-ptr ie-ptr-red"><strong>Fix Needed</strong><p>${esc(p.red || '')}</p></div>
                        <div class="ie-ptr ie-ptr-blue"><strong>Coaching Tip</strong><p>${esc(p.blue || '')}</p></div>
                    </div>
                `}
                ${data.lexical_upgrade && data.lexical_upgrade.to ? `<div class="ie-lex-up"><strong>Lexical Upgrade:</strong> ${esc(data.lexical_upgrade.from)} &rarr; <span class="ie-orange-hl">${esc(data.lexical_upgrade.to)}</span></div>` : ''}
                ${!tier1Html && data.band_up_rewrite ? `
                    <div class="ie-rewrite-box">
                        <div class="ie-rewrite-head">
                            <strong>${isRel ? 'Natural Model Rewrite (Preserving Your Idea)' : 'Suggested On-Topic Model Answer'}</strong>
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
        updateIeltsDevButtonUI();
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

    function renderIeltsCircleIcon(svgHtml, bg, size) {
        const sz = size || 44;
        return `<span class="ie-circle-ico" style="width:${sz}px;height:${sz}px;background:${bg};" aria-hidden="true">${svgHtml}</span>`;
    }

    function renderIeltsHub() {
        const stage = document.getElementById('ieltsStage');
        const svgBook = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>';
        const svgChat = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8"/><path d="M8 13h5"/></svg>';
        const svgClock = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
        const svgGlobe = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';
        const svgTarget = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>';
        const svgSpark = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>';
        const svgLink = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
        const svgArrow = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';

        const partsRow = [
            { id: 'part1', icon: svgChat, bg: '#0D9488', pill: '4-5 min', title: 'IELTS Part 1', desc: 'Short everyday interview answers', theme: 'ie-sym-teal' },
            { id: 'part2', icon: svgClock, bg: '#0284C7', pill: '3 min', title: 'IELTS Part 2', desc: '1-min prep & 2-min cue-card talk', theme: 'ie-sym-blue' },
            { id: 'part3', icon: svgGlobe, bg: '#4F46E5', pill: '4-5 min', title: 'IELTS Part 3', desc: 'Abstract two-way discussion', theme: 'ie-sym-indigo' },
        ];

        const toolsRow = [
            { id: 'mock', icon: svgTarget, bg: '#DC2626', pill: '20 Full Tests', title: 'Mock Tests', desc: 'Timed IELTS 17-21 Academic simulations', theme: 'ie-sym-red' },
            { id: 'idioms', icon: svgSpark, bg: '#9333EA', pill: '32 Idioms', title: 'Idioms and Phrases', desc: 'Natural figurative expressions', theme: 'ie-sym-purple' },
            { id: 'cohesive', icon: svgLink, bg: '#16A34A', pill: '32 Linkers', title: 'Cohesive Agents', desc: 'Logical connectors & smooth flow', theme: 'ie-sym-green' },
        ];

        const renderSymCard = (c) => `
            <article class="ie-hub-sym-card ${c.theme}" onclick="selectIeltsTab('${c.id}')" tabindex="0" role="button" onkeydown="if(event.key==='Enter'||event.key===' ')selectIeltsTab('${c.id}')">
                <div class="ie-sym-card-top">
                    ${renderIeltsCircleIcon(c.icon, c.bg, 44)}
                    <span class="ie-sym-pill">${esc(c.pill)}</span>
                </div>
                <div class="ie-sym-card-body">
                    <h3>${esc(c.title)}</h3>
                    <p>${esc(c.desc)}</p>
                </div>
                <div class="ie-sym-card-foot">
                    <span>Open Studio</span>
                    ${svgArrow}
                </div>
            </article>
        `;

        stage.innerHTML = `
            <div class="ie-hub-sym-wrap">
                <article class="ie-hub-anchor-card" onclick="selectIeltsTab('overview')" tabindex="0" role="button" onkeydown="if(event.key==='Enter'||event.key===' ')selectIeltsTab('overview')">
                    <div class="ie-anchor-left">
                        ${renderIeltsCircleIcon(svgBook, 'linear-gradient(135deg, #2563EB, #0284C7)', 48)}
                        <div class="ie-anchor-text">
                            <div class="ie-anchor-title-row">
                                <h3>What is IELTS?</h3>
                                <span class="ie-sym-pill ie-start-shimmer">Start Here</span>
                            </div>
                            <p>Test structure, 11-14 minute timing, and the 4 official speaking assessment criteria.</p>
                        </div>
                    </div>
                    <span class="ie-anchor-cta">Read Guide ${svgArrow}</span>
                </article>

                <div class="ie-hub-row-3">
                    ${partsRow.map(renderSymCard).join('')}
                </div>

                <div class="ie-hub-row-3">
                    ${toolsRow.map(renderSymCard).join('')}
                </div>
            </div>
        `;
    }

    // =========================================================================
    const IELTS_PROG_KEY = 'talkvance_ielts_progress_v1';

    function loadIeltsProgress() {
        try {
            const p = JSON.parse(localStorage.getItem(IELTS_PROG_KEY) || '{}');
            return (p && typeof p === 'object') ? p : {};
        } catch (_) { return {}; }
    }

    function saveIeltsPartDone(partKey) {
        const prog = loadIeltsProgress();
        prog.partsDone = prog.partsDone || {};
        prog.partsDone[partKey] = true;
        prog.updatedAt = Date.now();
        try { localStorage.setItem(IELTS_PROG_KEY, JSON.stringify(prog)); } catch (_) {}
        if (window.TalkVanceCloud) {
            window.TalkVanceCloud.recordStudyActivity(1);
            window.TalkVanceCloud.setLastActivity({ label: `Continue IELTS (${partKey.toUpperCase()})`, href: '/ielts' });
        }
    }

    function saveIeltsMockScore(test, officialBand) {
        if (!test) return;
        const prog = loadIeltsProgress();
        const hist = Array.isArray(prog.mockHistory) ? prog.mockHistory : [];
        const bandNum = Number(officialBand);
        const safeBand = Number.isFinite(bandNum) ? Number(bandNum.toFixed(1)) : null;
        hist.unshift({
            mockId: test.id || test.title,
            title: test.title || `Test ${test.number || ''}`,
            overallBand: safeBand,
            completedAt: Date.now(),
        });
        prog.mockHistory = hist.slice(0, 30);
        if (safeBand !== null) prog.lastBand = safeBand;
        prog.updatedAt = Date.now();
        try { localStorage.setItem(IELTS_PROG_KEY, JSON.stringify(prog)); } catch (_) {}
        if (window.TalkVanceCloud) {
            window.TalkVanceCloud.recordStudyActivity(3);
            window.TalkVanceCloud.setLastActivity({
                label: safeBand !== null ? `IELTS Mock (Band ${safeBand.toFixed(1)})` : 'Continue IELTS Mock',
                href: '/ielts',
            });
        }
    }

    function getBestMockBand(testId) {
        const prog = loadIeltsProgress();
        const hits = (prog.mockHistory || []).filter(m => m && m.mockId === testId && typeof m.overallBand === 'number');
        if (!hits.length) return null;
        return Math.max(...hits.map(h => h.overallBand));
    }

    function renderOfficialIeltsNoticeHtml() {
        return `
            <div class="ie-official-notice" role="note" style="margin-top:16px;">
                <div class="ie-official-copy">
                    <strong>Practice Estimate Notice:</strong> This AI score is for practice only and is <span class="ie-not-official">not an official IELTS test</span>. Certified human examiners remain the most accurate authority for official IELTS scoring.
                </div>
                <div class="ie-official-partners">
                    <a href="https://takeielts.britishcouncil.org/" target="_blank" rel="noopener noreferrer" class="ie-partner-link" title="British Council IELTS">
                        <img src="/static/images/british_council_logo.png" alt="British Council IELTS" class="ie-partner-logo">
                    </a>
                    <a href="https://ielts.idp.com/prepare" target="_blank" rel="noopener noreferrer" class="ie-partner-link" title="IDP IELTS Prepare">
                        <img src="/static/images/idp_logo.png" alt="IDP IELTS" class="ie-partner-logo">
                    </a>
                </div>
            </div>
        `;
    }

    function renderAyaCard(sectionKey, customTitle, customMsg, customTip, variant = 'compact') {
        if (!window.TalkVanceMascots) return '';
        const base = window.TalkVanceMascots.ayaIeltsAdvice(sectionKey, customMsg);
        return window.TalkVanceMascots.renderCoachCard('aya', {
            variant,
            size: variant === 'banner' ? 'md' : 'sm',
            animated: true,
            badge: base.badge,
            title: customTitle || base.title,
            message: customMsg || base.message,
            tip: customTip !== undefined ? customTip : base.tip,
        });
    }

    // SECTION A: WHAT IS IELTS SPEAKING?
    // =========================================================================
    function renderOverviewTab() {
        const ov = ieltsData.overview;
        const stage = document.getElementById('ieltsStage');
        preloadIeltsAudio(ov.warmup_exercise.high_text);
        stage.innerHTML = `
            ${renderAyaCard('guide', 'Aya', 'Pay attention closely, a victor is one who is attentive!', '', 'banner')}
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
                            <div class="ie-acc-body"><div class="ie-acc-body-inner">
                                ${c.sections.map(sec => `
                                    <div class="ie-acc-sec">
                                        <h4>${esc(sec.heading)}</h4>
                                        <p>${esc(sec.body)}</p>
                                    </div>
                                `).join('')}
                            </div></div>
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
                    ${ov.band_quick_ref.map((b, idx) => `
                        <div class="ie-band-ref-card ie-band-tier-${Math.min(3, idx)}">
                            <div class="ie-band-ref-top"><strong class="ie-band-nowrap">${esc(b.band)}</strong><span>${esc(b.profile)}</span></div>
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
                                    <td><strong class="ie-band-nowrap">Band ${d.band}</strong></td>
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
                            <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(ov.warmup_exercise.low_text).replace(/"/g, '&quot;')}, 1.0, this)">${ICO.vol} Listen</button>
                        </div>
                        <p class="ie-cmp-txt">"${esc(ov.warmup_exercise.low_text)}"</p>
                    </div>
                    <div class="ie-cmp-box ie-cmp-high">
                        <div class="ie-cmp-head">
                            <strong>${esc(ov.warmup_exercise.high_label)}</strong>
                            <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(ov.warmup_exercise.high_text).replace(/"/g, '&quot;')}, 1.0, this)">${ICO.vol} Listen</button>
                        </div>
                        <p class="ie-cmp-txt">"${highlightSpans(ov.warmup_exercise.high_text, ['although', 'honestly'])}"</p>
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
        const pct = Math.max(8, Math.min(100, Math.round((Math.max(1, st.step) / labels.length) * 100)));
        const devBar = isDevUnlocked()
            ? `
                <div class="tv-dev-skip-bar" style="margin-top:10px;">
                    <span class="tv-dev-tag">${SVG_DEV_KEY} Dev Mode</span>
                    ${st.step < labels.length ? `<button type="button" class="tv-dev-skip-btn" onclick="goIeltsPartStep('${partKey}', ${st.step + 1}, true)">Skip to Step ${st.step + 1} →</button>` : ''}
                    <button type="button" class="tv-dev-skip-btn primary" onclick="goIeltsPartStep('${partKey}', ${labels.length}, true)">Jump to Summary →</button>
                </div>
            `
            : '';
        return `
            <div class="ie-stepper-wrap">
                <div class="ie-stepper-track" aria-hidden="true"><div class="ie-stepper-fill" style="width:${pct}%"></div></div>
                <div class="ie-stepper">
                    ${labels.map((lbl, idx) => {
                        const num = idx + 1;
                        const locked = num > maxU;
                        const isDone = num < st.step || (num < maxU && num !== st.step);
                        const cls = num === st.step ? 'active' : (isDone ? 'done' : (locked ? 'locked' : ''));
                        return `
                            <button type="button" class="ie-step-pill ${cls}" onclick="goIeltsPartStep('${partKey}', ${num})">
                                <span class="ie-step-n">${locked ? ICO.lock : (num < st.step ? ICO.check : num)}</span>
                                <span>${esc(lbl)}</span>
                            </button>
                        `;
                    }).join('')}
                </div>
            </div>
            ${devBar}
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
    const AYA_P1_STEP_TIPS = {
        1: 'Keep answers to 2-4 sentences - short, natural, and connected!',
        2: 'Notice how Band 7.5 uses orange linkers to sound effortless.',
        3: 'Listen to the rhythm first, then match the natural stress!',
        4: 'Follow the Mini-PREP colors below - aim for the 15-25s green zone!',
        5: 'Scaffolds off! Speak 15-25s with 1 clear reason and 1 tiny detail.',
        6: 'Great Part 1 finish - carry this 20-second fluency rhythm into Part 2!',
    };

    function renderPart1Tab() {
        const p1 = ieltsData.part1;
        const st = partState.part1;
        const stage = document.getElementById('ieltsStage');
        const stepper = renderStepper('part1', ['Rules & Formulas', 'Band Compare', 'Cohesive Warm-Up', 'Guided (5 Qs)', 'Free Challenge', 'Summary']);
        const ayaTip = renderAyaCard('practice', 'Aya · Part 1 Coach', AYA_P1_STEP_TIPS[st.step] || AYA_P1_STEP_TIPS[1], '', 'compact ie-aya-compact ie-step-enter');

        let body = '';
        if (st.step === 1) {
            body = `
                <div class="ie-card ie-step-enter">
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
            const prepRoles = [
                { role: 'blue', lbl: 'Natural Opener' },
                { role: 'green', lbl: 'Direct Point' },
                { role: 'orange', lbl: 'Reason Linker' },
                { role: 'purple', lbl: 'Tiny Detail' },
            ];
            body = `
                <div class="ie-card ie-step-enter">
                    <span class="ie-sec-badge">Part 1 &bull; Step 2 of 6 &bull; Visual Band Comparison</span>
                    <h2 class="ie-card-title">${esc(cmp.source)}</h2>
                    <div class="ie-prompt-banner">"${esc(cmp.prompt)}"</div>
                    <div class="ie-fw-slot-bar" style="margin:10px 0 14px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                        <span class="ie-fw-slot-name" onmouseover="['blue','green','orange','purple'].forEach(r=>togglePrepSegmentHighlight(r,true))" onmouseout="['blue','green','orange','purple'].forEach(r=>togglePrepSegmentHighlight(r,false))" style="cursor:default;font-weight:800;font-size:0.78rem;">MINI-PREP:</span>
                        ${prepRoles.map(p => `<span class="ie-seg ie-seg-${p.role}" style="cursor:pointer;padding:3px 9px;border-radius:8px;font-size:0.75rem;font-weight:700;" onmouseenter="togglePrepSegmentHighlight('${p.role}', true)" onmouseleave="togglePrepSegmentHighlight('${p.role}', false)">${p.lbl}</span>`).join('')}
                    </div>
                    <div class="ie-compare-grid">
                        <div class="ie-cmp-box ie-cmp-low">
                            <div class="ie-cmp-head"><strong>${esc(cmp.low_band)}</strong><button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(cmp.low_text).replace(/"/g, '&quot;')}, 1.0, this)">${ICO.vol} Listen</button></div>
                            <p class="ie-cmp-txt">"${esc(cmp.low_text)}"</p>
                            <span class="ie-cmp-note">${esc(cmp.low_note)}</span>
                        </div>
                        <div class="ie-cmp-box ie-cmp-high">
                            <div class="ie-cmp-head"><strong>${esc(cmp.high_band)}</strong><button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(cmp.high_text).replace(/"/g, '&quot;')}, 1.0, this)">${ICO.vol} Listen</button></div>
                            <p class="ie-cmp-txt">"${cmp.high_segments.map(s => `<span class="ie-seg ie-seg-${s.role}" onmouseenter="togglePrepSegmentHighlight('${s.role}', true)" onmouseleave="togglePrepSegmentHighlight('${s.role}', false)">${esc(s.text)}</span>`).join(' ')}"</p>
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
                <div class="ie-card ie-step-enter">
                    <span class="ie-sec-badge">Part 1 &bull; Step 3 of 6 &bull; Cohesive Warm-Up (${st.warmupIdx + 1}/${p1.warmup_read_aloud.length})</span>
                    <h2 class="ie-card-title">Listen-Then-Read Natural Rhythm</h2>
                    <div class="ie-read-box">
                        <p class="ie-read-text">"${esc(item.text)}"</p>
                        <p class="ie-muted">${ICO.spark} ${esc(item.tip)}</p>
                        <button type="button" class="action-btn" onclick="playIeltsAudio(${JSON.stringify(item.text).replace(/"/g, '&quot;')}, 1.0, this)">${ICO.vol} Listen to Model Audio</button>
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
                <div class="ie-card ie-step-enter">
                    <span class="ie-sec-badge">Part 1 &bull; Step 4 of 6 &bull; Guided Mini-PREP (${st.guidedIdx + 1}/${p1.guided_prompts.length}) &bull; Target 15 to 25s</span>
                    <h2 class="ie-card-title">${esc(item.topic)}</h2>
                    <div class="ie-prompt-banner">
                        <span>"${esc(item.question)}"</span>
                        <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(item.question).replace(/"/g, '&quot;')}, 1.0, this)">${ICO.vol} Hear Question</button>
                    </div>
                    ${renderFrameworkRow('Mini-PREP', p1.frameworks[0].blocks)}
                    ${tries >= 1 ? `<div class="ie-hint-box"><strong>Starter Hint:</strong> ${esc(item.hint)}</div>` : ''}
                    <div class="ie-mic-bar">
                        <button type="button" id="ieP1G4Mic" class="ie-mic-btn" onclick="runPartPracticeMic('part1', 4)">${ICO.mic} <span>Record 15 to 25s Answer</span></button>
                        ${renderSmartTimerHtml('ieP1G4Timer', 15, 25, 'Ideal Part 1 Zone ✓')}
                        <span id="ieP1G4Status" class="ie-mic-status">Aim for 2 to 4 connected sentences (15 to 25 seconds).</span>
                    </div>
                    <div class="ie-model-toggle-row">
                        <button type="button" class="action-btn" onclick="document.getElementById('ieP1G4Model').classList.toggle('hidden')">Toggle Band 7.5 Model Answer</button>
                    </div>
                    <div id="ieP1G4Model" class="ie-model-box ie-step-enter hidden">
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                            <strong>Band 7.5 Model (Mini-PREP Highlights)</strong>
                            <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(item.model).replace(/"/g, '&quot;')}, 1.0, this)">${ICO.vol} Listen</button>
                        </div>
                        <p style="margin:0;">"${highlightSpans(item.model, ['honestly', 'to be honest', 'mainly because', 'for example', 'for instance', 'since', 'although'])}"</p>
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
                <div class="ie-card ie-step-enter">
                    <span class="ie-sec-badge">Part 1 &bull; Step 5 of 6 &bull; Unprompted Challenge (${st.freeIdx + 1}/${p1.free_prompts.length}) &bull; Target 15 to 25s</span>
                    <h2 class="ie-card-title">${esc(item.topic)}</h2>
                    <p class="ie-muted">Scaffolds hidden. Answer naturally using your own framework and cohesive linkers!</p>
                    <div class="ie-prompt-banner">
                        <span>"${esc(item.question)}"</span>
                        <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(item.question).replace(/"/g, '&quot;')}, 1.0, this)">${ICO.vol} Hear Question</button>
                    </div>
                    <div class="ie-mic-bar">
                        <button type="button" id="ieP1F5Mic" class="ie-mic-btn" onclick="runPartPracticeMic('part1', 5)">${ICO.mic} <span>Record Unprompted Answer</span></button>
                        ${renderSmartTimerHtml('ieP1F5Timer', 15, 25, 'Ideal Part 1 Zone ✓')}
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
        stage.innerHTML = stepper + ayaTip + body;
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
        const ayaTip = renderAyaCard('practice', 'Aya', 'Pay attention closely, a victor is one who is attentive!');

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
                        ${renderSmartTimerHtml('ieP2BridgeTimer', 40, 50, 'Ideal Bridge Zone ✓')}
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
                            <span id="ieP2PhaseLabel" class="ie-phase-badge">Ready: 1:00 Prep &rarr; Chime &rarr; Open Speaking Stopwatch (2:00 Mark)</span>
                            <span id="ieP2Countdown" class="ie-live-timer lg">1:00</span>
                        </div>
                        <textarea id="ieP2Scratchpad" class="ie-scratch-area" rows="3" placeholder="1-Minute Prep Scratchpad: jot down 6 to 10 keywords only..."></textarea>
                        <div class="ie-mic-bar">
                            <button type="button" id="ieP2StartPrepBtn" class="action-btn next-btn" onclick="startP2PrepPhase()">${ICO.clock} Start 1:00 Prep Timer</button>
                            <button type="button" id="ieP2SpeakMic" class="ie-mic-btn" onclick="runPartPracticeMic('part2', 4)">${ICO.mic} <span>Record Long Turn (2:00+ Timed)</span></button>
                            ${renderSmartTimerHtml('ieP2SpeakTimer', 105, 120, 'Ideal Part 2 Zone ✓')}
                        </div>
                        <span id="ieP2SpeakStatus" class="ie-mic-status">Use the 1:00 prep timer, then tap Record when ready (green zone hits at 1:45 to 2:00)!</span>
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
        stage.innerHTML = stepper + ayaTip + body;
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
        const ayaTip = renderAyaCard('practice', 'Aya', 'Pay attention closely, a victor is one who is attentive!');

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
                        ${renderSmartTimerHtml('ieP3Z3Timer', 30, 40, 'Ideal Zoom-Out Zone ✓')}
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
                        ${renderSmartTimerHtml('ieP3G4Timer', 35, 50, 'Ideal Part 3 Zone ✓')}
                        <span id="ieP3G4Status" class="ie-mic-status">Aim for 4 to 6 analytical sentences (35 to 50 seconds).</span>
                    </div>
                    <div class="ie-model-toggle-row">
                        <button type="button" class="action-btn" onclick="document.getElementById('ieP3G4Model').classList.toggle('hidden')">Toggle Band 7.5+ Model Answer</button>
                    </div>
                    <div id="ieP3G4Model" class="ie-model-box hidden">
                        <strong>Band 7.5+ Model:</strong> "${esc(item.model)}"
                        <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(item.model).replace(/"/g, '&quot;')}, 1.0, this)">${ICO.vol} Listen</button>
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
                        ${renderSmartTimerHtml('ieP3F5Timer', 35, 50, 'Ideal Part 3 Zone ✓')}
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
        stage.innerHTML = stepper + ayaTip + body;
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
            Object.assign(payload, { part: 1, topic: item.topic, question: item.question, target_min: 15, target_max: 25, framework_hint: 'Mini-PREP', model_answer: item.model });
        } else if (partKey === 'part1' && stepNum === 5) {
            const item = ieltsData.part1.free_prompts[st.freeIdx];
            btnId = 'ieP1F5Mic'; statusId = 'ieP1F5Status'; timerId = 'ieP1F5Timer'; fbId = 'ieP1F5Fb';
            Object.assign(payload, { part: 1, topic: item.topic, question: item.question, target_min: 15, target_max: 25 });
        } else if (partKey === 'part2' && stepNum === 3) {
            btnId = 'ieP2BridgeMic'; statusId = 'ieP2BridgeStatus'; timerId = 'ieP2BridgeTimer'; fbId = 'ieP2BridgeFb';
            Object.assign(payload, { part: 2, topic: ieltsData.part2.demo_card.source, cue_card: ieltsData.part2.demo_card.prompt, bullets: ieltsData.part2.demo_card.bullets, question: ieltsData.part2.demo_card.prompt + ' (Details -> Reflection Bridge)', target_min: 40, target_max: 50, model_answer: ieltsData.part2.demo_card.excerpt_text });
        } else if (partKey === 'part2' && stepNum === 4) {
            const card = ieltsData.part2.challenge_cards[st.selectedCardIdx];
            btnId = 'ieP2SpeakMic'; statusId = 'ieP2SpeakStatus'; timerId = 'ieP2SpeakTimer'; fbId = 'ieP2FullFb';
            Object.assign(payload, { part: 2, topic: card.label, cue_card: card.prompt, question: card.prompt, bullets: card.bullets, target_min: 105, target_max: 120, framework_hint: card.framework_hint });
        } else if (partKey === 'part3' && stepNum === 3) {
            const zd = ieltsData.part3.zoom_out_drill;
            btnId = 'ieP3Z3Mic'; statusId = 'ieP3Z3Status'; timerId = 'ieP3Z3Timer'; fbId = 'ieP3Z3Fb';
            Object.assign(payload, { part: 3, topic: zd.source, question: zd.prompt, target_min: 30, target_max: 40, zoom_out_mode: true });
        } else if (partKey === 'part3' && stepNum === 4) {
            const item = ieltsData.part3.guided_prompts[st.guidedIdx];
            btnId = 'ieP3G4Mic'; statusId = 'ieP3G4Status'; timerId = 'ieP3G4Timer'; fbId = 'ieP3G4Fb';
            Object.assign(payload, { part: 3, topic: item.topic, question: item.question, target_min: 35, target_max: 50, framework_hint: item.framework, model_answer: item.model });
        } else if (partKey === 'part3' && stepNum === 5) {
            const item = ieltsData.part3.free_prompts[st.freeIdx];
            btnId = 'ieP3F5Mic'; statusId = 'ieP3F5Status'; timerId = 'ieP3F5Timer'; fbId = 'ieP3F5Fb';
            Object.assign(payload, { part: 3, topic: item.topic, question: item.question, target_min: 35, target_max: 50 });
        }

        toggleMic(btnId, statusId, timerId, async (blob, durSec) => {
            const statusEl = document.getElementById(statusId);
            const fbEl = document.getElementById(fbId);
            if (blob.size < 250) { if (statusEl) statusEl.innerText = 'Recording too short. Please speak clearly into the mic.'; return; }
            try {
                if (statusEl) statusEl.innerText = 'Transcribing and scoring with IELTS AI Coach...';
                const [asr, audioFields] = await Promise.all([
                    transcribeEn(blob, false),
                    encodeAudioForAI(blob),
                ]);
                const transcript = String(asr.text || '').trim();
                if (!transcript) { if (statusEl) statusEl.innerText = 'No clear speech detected. Please try again.'; return; }

                const res = await fetch('/api/assess-ielts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...payload,
                        transcript,
                        detected_language: asr.detected_language || 'en',
                        duration_sec: durSec,
                        ...audioFields,
                    }),
                });
                const diag = await res.json();
                diag._showICount = Boolean(payload.zoom_out_mode);
                playPracticeSfx(diag);
                st.results.push({
                    question: payload.question || payload.cue_card || payload.topic || '',
                    transcript,
                    duration_sec: durSec,
                    durSec,
                    word_count: transcript.split(/\s+/).filter(Boolean).length,
                    linkers: (diag.linkers_detected || []).length,
                });
                if (partKey === 'part1' && stepNum === 4) st.guidedAttempts[st.guidedIdx] = (st.guidedAttempts[st.guidedIdx] || 0) + 1;

                if (fbEl) {
                    fbEl.classList.remove('hidden');
                    fbEl.innerHTML = renderPracticeDiagnosticHtml(diag, transcript, durSec, asr);
                }
                if (statusEl) statusEl.innerText = 'Coaching ready! Review your transcript and suggestions or tap Next.';
            } catch (err) {
                if (statusEl) statusEl.innerText = err.message || 'Could not assess audio. Please try again.';
            }
        });
    };

    window.loadTier2PartDiagnostic = async function (partKey) {
        const host = document.getElementById(`ieTier2Host_${partKey}`);
        if (!host) return;
        const partNum = partKey === 'part1' ? 1 : partKey === 'part2' ? 2 : 3;
        const answers = (partState[partKey] && partState[partKey].results) || [];
        if (!answers.length) {
            host.innerHTML = '<div class="ie-muted" style="margin-top:8px;">Record at least 1 spoken practice answer in this part to generate your Tier 2 Post-Part Diagnostic Report.</div>';
            return;
        }
        host.innerHTML = window.TalkVanceUI
            ? window.TalkVanceUI.spinner('Generating Official Tier 2 Post-Part Diagnostic Report...')
            : '<div class="ie-muted" style="margin-top:8px;">Generating Official Tier 2 Post-Part Diagnostic Report...</div>';
        try {
            const res = await fetch('/api/assess-ielts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mode: 'part_report', part: partNum, answers }),
            });
            const rep = await res.json();
            host.innerHTML = renderTier2PartBlock(rep);
        } catch (_) {
            host.innerHTML = '<div class="ie-muted" style="margin-top:8px;">Could not load Tier 2 report right now.</div>';
        }
    };

    function renderPartSummaryCard(partKey, heading, nextCta, nextTab) {
        const res = partState[partKey].results || [];
        const totalSec = res.reduce((a, r) => a + (Number(r.durSec) || 0), 0);
        if (res.length) saveIeltsPartDone(partKey);
        setTimeout(() => { if (res.length) window.loadTier2PartDiagnostic(partKey); }, 30);
        return `
            <div class="ie-card ie-summary-card">
                <span class="ie-sec-badge">Tier 2 &bull; Post-Part Diagnostic Summary</span>
                <h2 class="ie-card-title">${esc(heading)}</h2>
                <div class="ie-summary-score"><span>Spoken Practice Attempts</span><strong>${res.length}</strong></div>
                <p class="ie-muted">Total active speaking time: <strong>${fmtSec(totalSec)}</strong>. Review your Official Tier 2 Post-Part Diagnostic Report below before advancing.</p>
                <div id="ieTier2Host_${partKey}" style="margin:14px 0;"></div>
                <div class="ie-next-cta-row">
                    <button type="button" class="action-btn" onclick="goIeltsPartStep('${partKey}', 1)">Review from Step 1</button>
                    <button type="button" class="action-btn next-btn" onclick="selectIeltsTab('${nextTab}')">${esc(nextCta)} &rarr;</button>
                </div>
            </div>
        `;
    }

    // =========================================================================
    // SECTION E: IELTS ACADEMIC MOCK TESTS (IELTS 19, 20, 21 • Lazy-Loaded)
    // =========================================================================
    async function ensureMocksLoaded() {
        if (ieltsMocksData) return ieltsMocksData;
        const url = IS_NETLIFY ? `/data/ielts_mocks.json?v=${DATA_VER}` : '/api/ielts/mocks';
        const res = await fetch(url);
        if (!res.ok) throw new Error('Could not load mock tests');
        ieltsMocksData = await res.json();
        return ieltsMocksData;
    }

    window.setMockEditionFilter = function (edId) {
        mockEditionFilter = edId || 'all';
        renderMockTab();
    };

    function renderMockTab() {
        const stage = document.getElementById('ieltsStage');
        if (!ieltsMocksData) {
            stage.innerHTML = window.TalkVanceUI
                ? `<div class="ie-card">${window.TalkVanceUI.spinner('Loading IELTS Academic Mock Tests (17-21)...')}${window.TalkVanceUI.skeletonCards(6)}</div>`
                : `<div class="ie-card"><div class="gm-empty-state">Loading IELTS Academic Mock Tests (17-21)...</div></div>`;
            ensureMocksLoaded()
                .then(() => { if (activeSection === 'mock') renderMockTab(); })
                .catch(() => { stage.innerHTML = '<div class="ie-card"><div class="gm-empty-state">Could not load mock tests. Please refresh.</div></div>'; });
            return;
        }
        const allTests = ieltsMocksData.mock_tests || [];
        const editions = ieltsMocksData.editions || [
            { id: 'all', label: 'All 20 Tests' },
            { id: 'ielts_21', label: 'IELTS 21 Academic (2026)' },
            { id: 'ielts_20', label: 'IELTS 20 Academic (2025)' },
            { id: 'ielts_19', label: 'IELTS 19 Academic (2024)' },
            { id: 'ielts_18', label: 'IELTS 18 Academic (2023)' },
            { id: 'ielts_17', label: 'IELTS 17 Academic (2022)' }
        ];
        if (!mockState) {
            const visible = mockEditionFilter === 'all'
                ? allTests
                : allTests.filter(t => t.edition_id === mockEditionFilter);

            // Group tests by release year/edition (4 tests per release row)
            const releaseEditions = editions.filter(ed => ed.id !== 'all');
            const groups = [];
            releaseEditions.forEach((ed) => {
                const items = visible.filter(t => t.edition_id === ed.id);
                if (items.length) {
                    groups.push({
                        id: ed.id,
                        label: ed.label.replace(/\s*\((\d{4})\)/, ' $1'),
                        tests: items,
                    });
                }
            });
            // Fallback in case a test doesn't match a listed edition
            const groupedIds = new Set(groups.flatMap(g => g.tests.map(t => t.id)));
            const leftover = visible.filter(t => !groupedIds.has(t.id));
            if (leftover.length) {
                groups.push({ id: 'other', label: 'Additional IELTS Academic Mocks', tests: leftover });
            }

            stage.innerHTML = `
                ${renderAyaCard('mock', 'Examiner Aya', 'Listen to the words carefully, sport, you can do it', '', 'banner')}
                <div class="ie-card">
                    <span class="ie-sec-badge">Official-Style Exam Simulation &bull; IELTS 17-21 Academic</span>
                    <h2 class="ie-card-title">Choose an Academic Mock Test (${visible.length} Available)</h2>
                    <div class="ie-filter-row" style="margin:12px 0 14px;">
                        ${editions.map(ed => `
                            <button type="button" class="ie-pill-tab ${mockEditionFilter === ed.id ? 'active' : ''}" onclick="setMockEditionFilter('${ed.id}')">${esc(ed.label)}</button>
                        `).join('')}
                    </div>
                    <div class="ie-watchout" style="margin-bottom:22px;">
                        ${ICO.eyeOff}
                        <div>
                            <strong>Real Exam Audio-First Simulation:</strong> In Part 1 and Part 3, questions are <strong>audio-only first</strong> (text hidden). Tap <em>Repeat Audio</em> once if needed (still audio-only). Tapping <em>Repeat &amp; Reveal Text</em> a second time replays and shows the written text. Part 2 shows the written Cue Card with an automatic <strong>1:00 Prep &rarr; 2:00 Speaking</strong> timer.
                        </div>
                    </div>
                    <div class="ie-release-sections">
                        ${groups.map(grp => `
                            <section class="ie-release-group">
                                <h3 class="ie-release-heading">${esc(grp.label)}</h3>
                                <div class="ie-mock-grid ie-mock-grid-4">
                                    ${grp.tests.map((t) => {
                                        const globalIdx = allTests.findIndex(x => x.id === t.id);
                                        const bestBand = getBestMockBand(t.id);
                                        return `
                                            <article class="ie-mock-card ie-mock-card-v2" onclick="startMockTest(${globalIdx})">
                                                <div class="ie-mock-card-head">
                                                    <strong class="ie-mock-test-num">Test ${t.number}</strong>
                                                    <span class="ie-mock-test-pill${bestBand !== null ? ' done' : ''}">${bestBand !== null ? `Band ${bestBand.toFixed(1)}` : 'Speaking'}</span>
                                                </div>
                                                <div class="ie-mock-card-body">
                                                    <p class="ie-mock-topics">${esc(t.theme_summary)}</p>
                                                    <ul class="ie-mock-parts-list">
                                                        <li><span>Part 1</span><strong>4 Qs</strong></li>
                                                        <li><span>Part 2</span><strong>Cue Card</strong></li>
                                                        <li><span>Part 3</span><strong>6 Qs</strong></li>
                                                    </ul>
                                                </div>
                                                <div class="ie-mock-card-foot">
                                                    <span class="gm-mod-cta">Start Test ${t.number} &rarr;</span>
                                                </div>
                                            </article>
                                        `;
                                    }).join('')}
                                </div>
                            </section>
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
        if (mockState.phase === 'intro') {
            const isReady = mockState.introStep !== 'greeting';
            const dateStr = formatExamDateNatural();
            const greetingStr = getTimeOfDayGreeting();
            const p3Themes = (test.part3.themes || []).map(th => th.name).join(' & ');
            if (isReady) {
                stage.innerHTML = `
                    <div class="ie-card">
                        <div class="ie-mock-header">
                            <span class="ie-sec-badge">${esc(test.title)} &bull; Full Official Simulation</span>
                            <button type="button" class="action-btn" onclick="exitMockTest()">&larr; All Mock Tests</button>
                        </div>
                        ${renderAyaCard('mock', 'Examiner Aya', 'Take a slow breath. When you press Start Mock Test, I will open the official IELTS exam recording just like a live test room.', '', 'compact')}
                        <h2 class="ie-card-title" style="margin-top:10px;">${esc(test.title)}</h2>
                        <div class="ie-aya-script-card">
                            <div class="ie-aya-script-line"><strong>Exam Room Setup (3 Parts):</strong></div>
                            <div class="ie-aya-script-line">&bull; <strong>Part 1 (Interview):</strong> ${esc(test.part1.topic)} (${test.part1.questions.length} audio-first questions)</div>
                            <div class="ie-aya-script-line">&bull; <strong>Part 2 (Long Turn):</strong> Official 1:00 briefing &amp; note-taking &rarr; 1 to 2 minute solo cue card talk</div>
                            <div class="ie-aya-script-line">&bull; <strong>Part 3 (Two-Way Discussion):</strong> ${esc(p3Themes)}</div>
                        </div>
                        <div class="ie-slide-nav" style="margin-top:16px;">
                            <button type="button" class="action-btn" onclick="exitMockTest()">Back</button>
                            <button type="button" class="action-btn next-btn" onclick="beginMockExaminerIntro()">Start Mock Test &rarr;</button>
                        </div>
                    </div>
                `;
            } else {
                stage.innerHTML = `
                    <div class="ie-card">
                        <div class="ie-mock-header">
                            <span class="ie-sec-badge">${esc(test.title)} &bull; Official Examiner Introduction</span>
                            <button type="button" class="action-btn" onclick="exitMockTest()">Exit Test</button>
                        </div>
                        <div id="ieAyaSpeakingPill" class="ie-aya-script-pill hidden"><span class="tv-spinner" style="width:13px;height:13px;border-width:2px;"></span><span class="ie-aya-pill-txt">Examiner Aya is speaking...</span></div>
                        ${renderAyaCard('mock', 'Examiner Aya', 'Listen carefully to the official test greeting, then tell me or type your full name.', '', 'compact')}
                        <div class="ie-aya-script-card">
                            <p class="ie-aya-script-line"><em>"This is the Speaking Test of the International English Language Testing System, taking place on <strong>${esc(dateStr)}</strong>, at <strong>TalkVance</strong>, Centre number <strong>1</strong>."</em></p>
                            <p class="ie-aya-script-line"><em>"${esc(greetingStr)}. My name is Aya. Welcome to the IELTS Speaking Test. Can you tell me your full name, please?"</em></p>
                            <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
                                <button type="button" class="gm-mini-speak-btn" onclick="playMockIntroAudio()">${ICO.repeat} Replay Examiner Intro</button>
                            </div>
                        </div>
                        <div class="ie-name-entry-box">
                            <label for="ieMockNameInput" style="font-weight:700;font-size:0.9rem;">Your Full Name (type or speak aloud for personalized feedback):</label>
                            <div class="ie-name-input-row">
                                <input type="text" id="ieMockNameInput" class="ie-name-input" value="${esc(mockState.candidateName || '')}" placeholder="e.g. Alex Morgan" maxlength="60" onkeydown="if(event.key==='Enter'){event.preventDefault();confirmMockNameAndBegin();}">
                                <button type="button" id="ieMockNameMicBtn" class="ie-mic-btn" onclick="recordMockCandidateName()">${ICO.mic} <span>Speak Your Name</span></button>
                            </div>
                            <span id="ieMockNameStatus" class="ie-mic-status">Optional: enter your name or speak it, then press Begin.</span>
                        </div>
                        <div class="ie-slide-nav" style="margin-top:16px;">
                            <button type="button" class="action-btn" onclick="exitMockTest()">Exit Test</button>
                            <button type="button" class="action-btn next-btn" onclick="confirmMockNameAndBegin()">Begin &rarr;</button>
                        </div>
                    </div>
                `;
            }
            return;
        }

        const devMockBar = isDevUnlocked()
            ? `
                <div class="tv-dev-skip-bar" style="margin-bottom:14px;">
                    <span class="tv-dev-tag">${SVG_DEV_KEY} Dev Mode Mock Skip</span>
                    ${mockState.phase !== 'part2' ? `<button type="button" class="tv-dev-skip-btn" onclick="devRevealMockQuestion()">Reveal Text</button>` : `<button type="button" class="tv-dev-skip-btn" onclick="devSkipMockPrepTimer()">Skip 1:00 Prep</button>`}
                    <button type="button" class="tv-dev-skip-btn" onclick="devSkipMockQuestion()">Skip Question →</button>
                    <button type="button" class="tv-dev-skip-btn" onclick="devJumpMockPhase('part1')">Part 1</button>
                    <button type="button" class="tv-dev-skip-btn" onclick="devJumpMockPhase('part2')">Part 2</button>
                    <button type="button" class="tv-dev-skip-btn" onclick="devJumpMockPhase('part3')">Part 3</button>
                    <button type="button" class="tv-dev-skip-btn primary" onclick="devFinishMockReport()">Finish -> Examiner Report</button>
                </div>
            `
            : '';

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

            const keyNow = `${mockState.phase}_${mockState.qIdx}`;
            const needP1Intro = isP1 && !mockState.p1IntroPlayed && mockState.qIdx === 0;
            const needP3Intro = !isP1 && !mockState.p3IntroPlayed && mockState.qIdx === 0;
            const needP3ThemeBridge = !isP1 && mockState.p3IntroPlayed && mockState.lastP3Theme && qObj.theme !== mockState.lastP3Theme;
            const displayPlays = (plays === 0 && (needP1Intro || needP3Intro || needP3ThemeBridge || mockState.autoPlayedKey !== keyNow)) ? 1 : plays;
            const displayRevealed = displayPlays >= 3;
            const displayRepeatLabel = displayPlays <= 1
                ? 'Repeat Audio Once (Text Stays Hidden)'
                : displayPlays === 2
                ? 'Repeat Again & Reveal Question Text'
                : 'Replay Examiner Audio';

            stage.innerHTML = `
                <div class="ie-card ie-step-enter">
                    ${devMockBar}
                    <div class="ie-mock-header">
                        <span class="ie-sec-badge">${esc(test.title)} &bull; ${isP1 ? 'Part 1: Interview' : 'Part 3: Discussion'} (${mockState.qIdx + 1}/${qList.length})</span>
                        <button type="button" class="action-btn" onclick="exitMockTest()">Exit Test</button>
                    </div>
                    <div id="ieAyaSpeakingPill" class="ie-aya-script-pill hidden"><span class="ie-live-crimson-pill"><span class="ie-live-crimson-dot"></span>LIVE</span><span class="ie-aya-pill-txt">Examiner Aya is speaking...</span></div>
                    ${renderAyaCard('mock', 'Examiner Aya', isP1 ? `Part 1 Topic: ${test.part1.topic}. Listen carefully and answer naturally.` : `Part 3 Discussion: ${qObj.theme}. Zoom out to general ideas.`, '', 'compact ie-aya-compact')}
                    <h2 class="ie-card-title">Topic: ${esc(qObj.theme)}</h2>

                    <div class="ie-audio-gate ${displayRevealed ? 'revealed' : ''}">
                        <div class="ie-gate-status">
                            ${displayRevealed ? ICO.eye : ICO.eyeOff}
                            <span>${displayRevealed ? 'Question Text Revealed (Repeat #2)' : (displayPlays === 0 ? 'Audio-First Mode: Tap Play to hear the examiner' : `Audio Play #${displayPlays}: Question text hidden (real exam simulation)`)}</span>
                        </div>
                        ${displayRevealed
                            ? `<p class="ie-revealed-q">"${esc(qObj.text)}"</p>`
                            : `
                                <div class="ie-audio-radar" aria-live="polite">
                                    <div class="ie-radar-rings" aria-hidden="true"><span></span><span></span>${ICO.vol}</div>
                                    <div style="text-align:left;">
                                        <strong style="display:block;font-size:0.9rem;">Examiner Audio Simulation</strong>
                                        <span class="ie-muted" style="font-size:0.8rem;">Question spoken aloud only - listen carefully!</span>
                                    </div>
                                    <span class="tv-eq-bars" style="margin-left:auto;color:rgb(14,165,233);" aria-hidden="true"><span></span><span></span><span></span><span></span></span>
                                </div>
                            `
                        }
                        <div class="ie-gate-actions">
                            <button type="button" class="action-btn next-btn" onclick="playMockQuestionAudio()">${displayPlays === 0 ? ICO.vol : ICO.repeat} ${esc(displayRepeatLabel)}</button>
                        </div>
                    </div>

                    <div class="ie-mic-bar" style="margin-top:16px;">
                        <button type="button" id="ieMockMicBtn" class="ie-mic-btn" onclick="recordMockAnswer()">${ICO.mic} <span>Record Your Spoken Answer</span></button>
                        ${renderSmartTimerHtml('ieMockTimer', isP1 ? 15 : 35, isP1 ? 25 : 50, isP1 ? 'Ideal Part 1 Zone ✓' : 'Ideal Part 3 Zone ✓')}
                        <span id="ieMockStatus" class="ie-mic-status">${isP1 ? 'Target 15 to 25s (2 to 4 sentences).' : 'Target 35 to 50s (societal, balanced answer).'}</span>
                    </div>
                    <div id="ieMockTranscriptPreview" class="${mockState.currentTranscript ? 'ie-heard-box' : 'hidden'}" style="margin-top:12px;">
                        ${mockState.currentTranscript ? `
                            <div class="ie-mock-prev-head">
                                <strong>Recorded Answer (${mockState.currentDur}s):</strong>
                                <button type="button" class="gm-mini-speak-btn" onclick="fetchMockQuestionFeedback(null)">Refresh Question Feedback</button>
                            </div>
                            <textarea class="ie-mock-edit-box" rows="2" oninput="updateMockTranscriptManual(this.value)">${esc(mockState.currentTranscript)}</textarea>
                        ` : ''}
                    </div>
                    <div id="ieMockQuestionFeedback" class="${mockState.currentFeedback ? '' : 'hidden'}" style="margin-top:14px;">
                        ${mockState.currentFeedback ? renderPracticeDiagnosticHtml(mockState.currentFeedback.diag, mockState.currentFeedback.transcript, mockState.currentFeedback.durSec, {}) : ''}
                    </div>
                    <div class="ie-slide-nav">
                        <span class="ie-muted">${displayPlays < 1 ? 'Listen to the question first, then record your answer.' : ''}</span>
                        <button type="button" id="ieMockNextBtn" class="action-btn next-btn" ${mockState.currentTranscript ? '' : 'disabled'} onclick="advanceMockQuestion()">
                            ${mockState.qIdx < qList.length - 1
                                ? `Next Question (${mockState.qIdx + 2}/${qList.length}) &rarr;`
                                : (isP1 ? 'Proceed to Part 2 (Cue Card) &rarr;' : 'Finish Exam &amp; Get Examiner Assessment &rarr;')}
                        </button>
                    </div>
                </div>
            `;
            if (needP1Intro) {
                mockState.p1IntroPlayed = true;
                mockState.autoPlayedKey = keyNow;
                mockState.playCount = 1;
                const fn = mockState.candidateFirstName ? `, ${mockState.candidateFirstName}` : '';
                speakAyaSequence([
                    { text: `Thank you${fn}.`, pauseMs: 550, rate: 0.94 },
                    { text: "Now, in this first part, I'd like to ask you some questions about yourself.", pauseMs: 700, rate: 0.94 },
                    { text: `Now, let's talk about ${test.part1.topic.toLowerCase()}.`, pauseMs: 750, rate: 0.94 },
                    { text: qObj.text, pauseMs: 100, rate: 0.96 },
                ], { label: 'Examiner Aya is opening Part 1...' });
            } else if (needP3Intro) {
                mockState.p3IntroPlayed = true;
                mockState.lastP3Theme = qObj.theme;
                mockState.autoPlayedKey = keyNow;
                mockState.playCount = 1;
                speakAyaSequence([
                    { text: `We've been talking about ${formatPart2SummaryPhrase(test.part2)}, and now I'd like to discuss with you one or two more general questions related to this.`, pauseMs: 650, rate: 0.94 },
                    { text: `Let's consider first of all, ${qObj.theme.toLowerCase()}.`, pauseMs: 700, rate: 0.94 },
                    { text: qObj.text, pauseMs: 100, rate: 0.96 },
                ], { label: 'Examiner Aya is introducing Part 3...' });
            } else if (needP3ThemeBridge) {
                mockState.lastP3Theme = qObj.theme;
                mockState.autoPlayedKey = keyNow;
                mockState.playCount = 1;
                speakAyaSequence([
                    { text: `Now, let's consider ${qObj.theme.toLowerCase()}.`, pauseMs: 600, rate: 0.94 },
                    { text: qObj.text, pauseMs: 100, rate: 0.96 },
                ], { label: 'Examiner Aya is introducing next topic...' });
            } else if (plays === 0 && mockState.autoPlayedKey !== keyNow) {
                if (!isP1) mockState.lastP3Theme = qObj.theme;
                mockState.autoPlayedKey = keyNow;
                mockState.playCount = 1;
                playIeltsAudio(qObj.text, 0.96);
            }
        } else if (mockState.phase === 'part2') {
            const c = test.part2;
            stage.innerHTML = `
                <div class="ie-card">
                    ${devMockBar}
                    <div class="ie-mock-header">
                        <span class="ie-sec-badge">${esc(test.title)} &bull; Part 2: The Long Turn (Cue Card)</span>
                        <button type="button" class="action-btn" onclick="exitMockTest()">Exit Test</button>
                    </div>
                    <div id="ieAyaSpeakingPill" class="ie-aya-script-pill hidden"><span class="ie-live-crimson-pill"><span class="ie-live-crimson-dot"></span>LIVE</span><span class="ie-aya-pill-txt">Examiner Aya is briefing Part 2...</span></div>
                    ${renderAyaCard('mock', 'Examiner Aya (Part 2)', "You'll have one minute to prepare your notes before speaking for one to two minutes.", '', 'compact ie-aya-compact')}
                    <div class="ie-cue-card">
                        <span class="ie-cue-tag">Official Cue Card (Visible During Prep &amp; Speaking)</span>
                        <h3>${esc(c.prompt)}</h3>
                        <p class="ie-muted">You should say:</p>
                        <ul>${c.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
                    </div>
                    <div class="ie-p2-exam-box">
                        <div class="ie-p2-timer-head">
                            <span id="ieMockP2Phase" class="ie-phase-badge">1:00 Prep Timer &rarr; Smart Speaking Timer (1:45 - 2:00 Target)</span>
                            <span id="ieMockP2Countdown" class="ie-live-timer lg">1:00</span>
                        </div>
                        <textarea id="ieMockP2Notes" class="ie-scratch-area" rows="3" placeholder="Make brief keyword notes here during your 1-minute prep (please do not write on the card)..."></textarea>
                        <div class="ie-mic-bar">
                            <button type="button" class="action-btn" onclick="stopAyaSequenceAndPrep()">${ICO.clock} Start / Restart 1:00 Prep</button>
                            <button type="button" id="ieMockMicBtn" class="ie-mic-btn" onclick="recordMockAnswer()">${ICO.mic} <span>Record Long Turn (2:00+ Timed)</span></button>
                            ${renderSmartTimerHtml('ieMockTimer', 105, 120, 'Ideal Part 2 Zone ✓')}
                        </div>
                        <span id="ieMockStatus" class="ie-mic-status">Aim for 1:45+ uninterrupted solo speaking (Smart Timer tracks exact seconds &amp; overtime past 2:00)!</span>
                        <div id="ieMockFollowUpBanner" class="ie-examiner-followup-banner ${mockState.part2ShortWarned ? '' : 'hidden'}">
                            <strong>Examiner Aya:</strong> "Would you like to add anything? Can you tell me anything more about that?"
                        </div>
                    </div>
                    <div id="ieMockTranscriptPreview" class="${mockState.currentTranscript ? 'ie-heard-box' : 'hidden'}" style="margin-top:12px;">
                        ${mockState.currentTranscript ? `
                            <div class="ie-mock-prev-head">
                                <strong>Recorded Part 2 (${mockState.currentDur}s):</strong>
                                <button type="button" class="gm-mini-speak-btn" onclick="fetchMockQuestionFeedback(null)">Refresh Question Feedback</button>
                            </div>
                            <textarea class="ie-mock-edit-box" rows="2" oninput="updateMockTranscriptManual(this.value)">${esc(mockState.currentTranscript)}</textarea>
                        ` : ''}
                    </div>
                    <div id="ieMockQuestionFeedback" class="${mockState.currentFeedback ? '' : 'hidden'}" style="margin-top:14px;">
                        ${mockState.currentFeedback ? renderPracticeDiagnosticHtml(mockState.currentFeedback.diag, mockState.currentFeedback.transcript, mockState.currentFeedback.durSec, {}) : ''}
                    </div>
                    <div class="ie-slide-nav">
                        <span></span>
                        <button type="button" id="ieMockNextBtn" class="action-btn next-btn" ${mockState.currentTranscript ? '' : 'disabled'} onclick="advanceMockQuestion()">Proceed to Part 3 (Discussion) &rarr;</button>
                    </div>
                </div>
            `;
            if (!mockState.p2IntroPlayed) {
                mockState.p2IntroPlayed = true;
                speakAyaSequence([
                    { text: "Now, I'm going to give you a topic, and I'd like you to talk about it for one to two minutes.", pauseMs: 550, rate: 0.94 },
                    { text: "Before you talk, you'll have one minute to think about what you're going to say. You can make some notes if you wish. Do you understand?", pauseMs: 750, rate: 0.94 },
                    { text: `Here is some paper and a pencil for making notes, and here is your topic. Please don't write anything on the booklet or card. I'd like you to ${formatPart2DescribeTopic(c.prompt)}.`, pauseMs: 650, rate: 0.94 },
                    { text: "Your one-minute preparation time starts now.", pauseMs: 250, rate: 0.95 },
                ], {
                    label: 'Examiner Aya is briefing Part 2...',
                    onDone: () => {
                        if (mockState && mockState.phase === 'part2' && !mockState.p2PrepStarted) {
                            window.startMockP2Prep();
                        }
                    },
                });
            }
        }
    }

    window.startMockTest = function (idx) {
        clearTimersAndMedia();
        const allTests = (ieltsMocksData && ieltsMocksData.mock_tests) || [];
        const t = allTests[idx];
        if (!t) return;
        // Preload first 2 Part 1 questions right away for zero-delay audio!
        if (t.part1.questions[0]) preloadIeltsAudio(t.part1.questions[0]);
        if (t.part1.questions[1]) preloadIeltsAudio(t.part1.questions[1]);
        const acctUser = window.TalkVanceCloud && typeof window.TalkVanceCloud.getUser === 'function' ? window.TalkVanceCloud.getUser() : null;
        const acctName = (acctUser && acctUser.displayName) ? String(acctUser.displayName).trim() : '';
        mockState = {
            test: t,
            phase: 'intro',
            introStep: 'ready',
            candidateName: acctName,
            candidateFirstName: extractFirstName(acctName),
            p1IntroPlayed: false,
            p2IntroPlayed: false,
            p2PrepStarted: false,
            p2TwoMinCued: false,
            part2ShortWarned: false,
            p3IntroPlayed: false,
            lastP3Theme: '',
            qIdx: 0,
            playCount: 0,
            autoPlayedKey: '',
            currentTranscript: '',
            currentDur: 0,
            currentAudioUrl: '',
            currentFeedback: null,
            part1Answers: [],
            part2Answer: null,
            part3Answers: [],
            report: null,
        };
        renderMockTab();
    };

    window.playMockIntroAudio = function () {
        if (!mockState) return;
        const dateStr = formatExamDateNatural();
        const greetingStr = getTimeOfDayGreeting();
        speakAyaSequence([
            {
                text: `This is the Speaking Test of the International English Language Testing System, taking place on ${dateStr}, at TalkVance, Centre number 1.`,
                pauseMs: 800,
                rate: 0.94,
            },
            {
                text: `${greetingStr}.`,
                pauseMs: 450,
                rate: 0.94,
            },
            {
                text: 'My name is Aya. Welcome to the IELTS Speaking Test. Can you tell me your full name, please?',
                pauseMs: 150,
                rate: 0.94,
            },
        ], { label: 'Examiner Aya is speaking...' });
    };

    window.beginMockExaminerIntro = function () {
        if (!mockState) return;
        mockState.introStep = 'greeting';
        renderMockTab();
        window.playMockIntroAudio();
    };

    window.recordMockCandidateName = function () {
        toggleMic('ieMockNameMicBtn', 'ieMockNameStatus', null, async (blob) => {
            const st = document.getElementById('ieMockNameStatus');
            const inp = document.getElementById('ieMockNameInput');
            if (blob.size < 200) {
                if (st) st.innerText = 'Recording too short. Say your full name clearly or type it above.';
                return;
            }
            try {
                if (st) st.innerText = 'Listening to your name...';
                const asr = await transcribeEn(blob, false, 'Candidate stating full name in IELTS Speaking Test intro.');
                const txt = String(asr.text || '').trim().replace(/[.!?]+$/, '');
                if (!txt) {
                    if (st) st.innerText = 'Could not catch your name. Please type it or tap Speak Your Name again.';
                    return;
                }
                const first = extractFirstName(txt);
                if (inp) inp.value = txt;
                if (mockState) {
                    mockState.candidateName = txt;
                    mockState.candidateFirstName = first;
                }
                if (st) st.innerText = first ? `Nice to meet you, ${first}! Press Begin to enter Part 1.` : 'Name saved! Press Begin to enter Part 1.';
            } catch (_) {
                if (st) st.innerText = 'Voice capture unavailable. Type your name above and press Begin.';
            }
        });
    };

    window.confirmMockNameAndBegin = function () {
        if (!mockState) return;
        const inp = document.getElementById('ieMockNameInput');
        if (inp) {
            const raw = String(inp.value || '').trim();
            mockState.candidateName = raw;
            mockState.candidateFirstName = extractFirstName(raw);
        }
        clearTimersAndMedia();
        mockState.phase = 'part1';
        mockState.qIdx = 0;
        mockState.playCount = 0;
        mockState.autoPlayedKey = '';
        renderMockTab();
    };

    window.stopAyaSequenceAndPrep = function () {
        stopAyaSequence();
        if (window.TalkVanceAudio) window.TalkVanceAudio.stopAll();
        window.startMockP2Prep();
    };
    window.exitMockTest = function () { clearTimersAndMedia(); mockState = null; renderMockTab(); };
    window.devRevealMockQuestion = function () {
        if (!isDevUnlocked() || !mockState) return;
        mockState.playCount = Math.max(3, mockState.playCount || 0);
        renderMockTab();
    };
    window.devSkipMockPrepTimer = function () {
        if (!isDevUnlocked() || !mockState) return;
        if (activeInterval) { clearInterval(activeInterval); activeInterval = null; }
        const ph = document.getElementById('ieMockP2Phase');
        const cd = document.getElementById('ieMockP2Countdown');
        if (ph) ph.innerText = 'PREP SKIPPED (DEV MODE): Ready to speak or skip!';
        if (cd) cd.innerText = '0:00';
    };
    window.devSkipMockQuestion = async function () {
        if (!isDevUnlocked() || !mockState) return;
        if (!mockState.currentTranscript) {
            const p = mockState.phase;
            mockState.currentTranscript = p === 'part2'
                ? 'In this developer mode test skip, I am describing the cue card topic in detail, covering when it happened, who was involved, and why it remained personally meaningful to me over time.'
                : 'In this developer mode test skip, I enjoy this topic because it helps me stay balanced and learn from everyday experiences in my community.';
            mockState.currentDur = p === 'part2' ? 95 : 18;
        }
        await window.advanceMockQuestion();
    };
    window.devJumpMockPhase = function (phase) {
        if (!isDevUnlocked() || !mockState) return;
        clearTimersAndMedia();
        mockState.phase = phase;
        mockState.qIdx = 0;
        mockState.playCount = 0;
        mockState.autoPlayedKey = '';
        mockState.currentTranscript = '';
        mockState.currentDur = 0;
        renderMockTab();
    };
    window.devFinishMockReport = async function () {
        if (!isDevUnlocked() || !mockState) return;
        clearTimersAndMedia();
        const t = mockState.test;
        const p1Qs = t.part1.questions || [];
        for (let i = mockState.part1Answers.length; i < p1Qs.length; i++) {
            mockState.part1Answers.push({
                question: p1Qs[i],
                transcript: 'Generally speaking, I find this topic quite enjoyable in my daily routine because it helps me unwind and connect with people around me.',
                duration_sec: 16,
                repeats_used: 0,
                words_count: 24,
                wpm: 90,
            });
        }
        if (!mockState.part2Answer) {
            mockState.part2Answer = {
                prompt: t.part2.prompt,
                bullets: t.part2.bullets,
                transcript: 'I would like to talk about a memorable experience related to this topic. It happened about two years ago when I was preparing for an important milestone with a close friend. At first I felt slightly nervous, yet once we started planning each step carefully, everything became much clearer and far more rewarding than I had expected. Looking back, the main reason this moment still stands out is that it taught me patience, preparation, and how much easier challenges become when you share them with supportive people.',
                duration_sec: 102,
                words_count: 89,
                wpm: 112,
            };
        }
        const p3Qs = t.part3.themes.flatMap(th => th.questions);
        for (let i = mockState.part3Answers.length; i < p3Qs.length; i++) {
            mockState.part3Answers.push({
                question: p3Qs[i],
                transcript: 'From a broader societal perspective, there are clear advantages as well as trade-offs. On the one hand, modern habits make daily life far more convenient, whereas on the other hand, communities still need thoughtful policies to keep progress sustainable.',
                duration_sec: 28,
                repeats_used: 0,
                words_count: 38,
                wpm: 108,
            });
        }
        mockState.phase = 'report';
        await generateMockReport();
    };
    window.updateMockTranscriptManual = function (val) {
        if (!mockState) return;
        mockState.currentTranscript = String(val || '').trim();
        const nextBtn = document.getElementById('ieMockNextBtn');
        if (nextBtn) nextBtn.disabled = !mockState.currentTranscript;
    };
    window.playMockUserAudio = function (idx) {
        if (!mockState) return;
        const urls = mockState.audioUrls || [];
        const u = urls[idx];
        if (!u) return;
        try {
            const a = new Audio(u);
            a.play().catch(() => {});
        } catch (e) {}
    };
    window.playMockNativeUpgrade = function (idx, btnEl) {
        if (!mockState || !mockState.report) return;
        const rev = (mockState.report.per_question_reviews || [])[idx];
        if (rev && rev.proposed_upgrade) {
            playIeltsAudio(cleanUpgradeText(rev.proposed_upgrade), 0.96, btnEl || null);
        }
    };
    window.shadowMockUpgrade = function (idx) {
        if (!mockState || !mockState.report) return;
        const rev = (mockState.report.per_question_reviews || [])[idx];
        const target = rev ? cleanUpgradeText(rev.proposed_upgrade) : '';
        if (!target) return;
        toggleMic(`iePqShadowBtn_${idx}`, `iePqShadowStatus_${idx}`, null, async (blob) => {
            const st = document.getElementById(`iePqShadowStatus_${idx}`);
            if (blob.size < 250) { if (st) st.innerText = 'Recording too short - speak clearly.'; return; }
            try {
                if (st) st.innerText = 'Checking clarity...';
                const ev = await evalReadAloud(target, blob);
                const acc = Math.max(0, Math.min(100, parseInt(ev.pronunciation_accuracy, 10) || 0));
                if (window.TalkVanceSFX) window.TalkVanceSFX.playByScore(acc);
                if (st) st.innerHTML = `<strong style="color:rgb(16,185,129);">${acc}% Clarity</strong> &middot; Heard: <em>"${esc(ev.real_transcript || '')}"</em>`;
            } catch (_) {
                if (st) st.innerText = 'Could not check audio right now.';
            }
        });
    };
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
        if (mockState) mockState.p2PrepStarted = true;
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
                if (ph) ph.innerText = 'TIME UP: Tap Record and Speak for 1 to 2 Minutes!';
                showToast('1 minute prep complete! Begin your Part 2 speech.');
                speakAyaSequence([
                    {
                        text: "All right? Remember, you have one to two minutes for this, so don't worry if I stop you. I'll tell you when the time is up.",
                        pauseMs: 550,
                        rate: 0.94,
                    },
                    {
                        text: 'Can you start speaking now, please?',
                        pauseMs: 100,
                        rate: 0.95,
                    },
                ], { label: 'Examiner Aya: Your turn to speak...' });
            }
        }, 1000);
    };
    function getCurrentMockPromptText() {
        if (!mockState || !mockState.test) return '';
        const t = mockState.test;
        if (mockState.phase === 'part1') return t.part1.questions[mockState.qIdx] || '';
        if (mockState.phase === 'part2') return t.part2.prompt || '';
        const p3Qs = t.part3.themes.flatMap(th => th.questions);
        return p3Qs[mockState.qIdx] || '';
    }
    window.fetchMockQuestionFeedback = async function (audioBlob = null) {
        if (!mockState || !mockState.currentTranscript) return;
        const fbHost = document.getElementById('ieMockQuestionFeedback');
        const t = mockState.test;
        const partNum = mockState.phase === 'part1' ? 1 : mockState.phase === 'part2' ? 2 : 3;
        const payload = {
            mode: 'practice',
            part: partNum,
            candidate_name: mockState.candidateFirstName || '',
            transcript: mockState.currentTranscript,
            duration_sec: mockState.currentDur || 0,
        };
        if (partNum === 1) {
            payload.topic = t.part1.topic;
            payload.question = t.part1.questions[mockState.qIdx] || '';
            payload.target_min = 15;
            payload.target_max = 25;
        } else if (partNum === 2) {
            payload.topic = 'Cue Card Long Turn';
            payload.cue_card = t.part2.prompt || '';
            payload.question = t.part2.prompt || '';
            payload.bullets = t.part2.bullets || [];
            payload.target_min = 105;
            payload.target_max = 120;
        } else {
            const p3List = t.part3.themes.flatMap(th => th.themes ? [] : th.questions.map(q => ({ theme: th.name, text: q })));
            const qObj = p3List[mockState.qIdx] || {};
            payload.topic = qObj.theme || 'Part 3 Discussion';
            payload.question = qObj.text || '';
            payload.target_min = 35;
            payload.target_max = 50;
            payload.zoom_out_mode = true;
        }
        if (fbHost) {
            fbHost.classList.remove('hidden');
            fbHost.innerHTML = window.TalkVanceUI
                ? window.TalkVanceUI.skeletonBlock('Scoring this question with Examiner AI (5-color diagnostic)...')
                : '<div class="ie-muted" style="padding:10px 0;">Scoring this question with Examiner AI (5-color diagnostic)...</div>';
        }
        try {
            const audioFields = audioBlob ? await encodeAudioForAI(audioBlob) : {};
            const res = await fetch('/api/assess-ielts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...payload, ...audioFields }),
            });
            const diag = await res.json();
            diag._showICount = Boolean(payload.zoom_out_mode);
            mockState.currentFeedback = { diag, transcript: mockState.currentTranscript, durSec: mockState.currentDur || 0 };
            if (fbHost) {
                fbHost.classList.remove('hidden');
                fbHost.innerHTML = renderPracticeDiagnosticHtml(diag, mockState.currentTranscript, mockState.currentDur || 0, {});
            }
        } catch (err) {
            if (fbHost) fbHost.innerHTML = '<div class="ie-muted">Could not fetch per-question feedback right now.</div>';
        }
    };

    window.recordMockAnswer = function () {
        toggleMic('ieMockMicBtn', 'ieMockStatus', 'ieMockTimer', async (blob, durSec) => {
            const st = document.getElementById('ieMockStatus');
            const prev = document.getElementById('ieMockTranscriptPreview');
            const nextBtn = document.getElementById('ieMockNextBtn');
            if (blob.size < 250) { if (st) st.innerText = 'Recording too short. Please speak clearly.'; return; }
            try {
                if (st) st.innerText = 'Transcribing your response...';
                const qContext = getCurrentMockPromptText();
                const asr = await transcribeEn(blob, false, qContext);
                const txt = String(asr.text || '').trim();
                if (!txt) { if (st) st.innerText = 'No speech detected. Tap mic to try again.'; return; }
                if (window.TalkVanceSFX) window.TalkVanceSFX.playCorrect();
                mockState.currentTranscript = txt;
                mockState.currentDur = durSec;
                mockState.currentAudioUrl = URL.createObjectURL(blob);
                mockState.currentFeedback = null;
                mockState.part2ShortWarned = mockState.phase === 'part2' && durSec < 60;
                const fBanner = document.getElementById('ieMockFollowUpBanner');
                if (fBanner) fBanner.classList.toggle('hidden', !mockState.part2ShortWarned);
                if (mockState.part2ShortWarned) {
                    speakAyaSequence([
                        { text: 'Would you like to add anything?', pauseMs: 450, rate: 0.94 },
                        { text: 'Can you tell me anything more about that?', pauseMs: 100, rate: 0.94 },
                    ], { label: 'Examiner Aya follow-up...' });
                }
                const wc = txt.split(/\s+/).filter(Boolean).length;
                const minWarn = mockState.phase === 'part2' ? 45 : (mockState.phase === 'part3' ? 14 : 9);
                const shortWarnHtml = wc < minWarn
                    ? `<div class="ie-mock-short-warn">Only ${wc} ${wc === 1 ? 'word' : 'words'} detected - in IELTS Part ${mockState.phase === 'part1' ? '1' : mockState.phase === 'part2' ? '2' : '3'}, try re-recording with a full reason &amp; example (or continue to review Aya's feedback at the end).</div>`
                    : '';
                if (prev) {
                    prev.className = 'ie-heard-box';
                    prev.innerHTML = `
                        <div class="ie-mock-prev-head">
                            <strong>Recorded Answer (${durSec}s &bull; ${wc} ${wc === 1 ? 'word' : 'words'}):</strong>
                            <button type="button" class="gm-mini-speak-btn" onclick="fetchMockQuestionFeedback(null)">Refresh Question Feedback</button>
                        </div>
                        <span class="ie-muted" style="font-size:0.78rem;display:block;margin-bottom:6px;">Misheard a proper noun (e.g., holiday or place name)? You can tweak it below:</span>
                        <textarea class="ie-mock-edit-box" rows="2" oninput="updateMockTranscriptManual(this.value)">${esc(txt)}</textarea>
                        ${shortWarnHtml}
                    `;
                }
                if (nextBtn) nextBtn.disabled = false;
                if (st) st.innerText = 'Answer captured! Generating instant per-question AI feedback below...';
                window.fetchMockQuestionFeedback(blob);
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
        if (!mockState.audioUrls) mockState.audioUrls = [];
        mockState.audioUrls.push(mockState.currentAudioUrl || '');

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
            mockState.currentAudioUrl = '';
            mockState.currentFeedback = null;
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
            mockState.currentAudioUrl = '';
            mockState.currentFeedback = null;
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
            mockState.currentAudioUrl = '';
            mockState.currentFeedback = null;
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
        stage.innerHTML = window.TalkVanceUI
            ? `<div class="ie-card">${window.TalkVanceUI.skeletonBlock(`Examiner Aya is assessing every response from ${mockState.test.title}...`)}</div>`
            : `<div class="ie-card"><div class="gm-empty-state">${ICO.spark} Examiner Aya is assessing every single response from ${esc(mockState.test.title)} (relevance, length, grammar fixes, and upgraded phrasings)...</div></div>`;
        try {
            const res = await fetch('/api/assess-ielts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    mode: 'mock_report',
                    candidate_name: mockState.candidateFirstName || '',
                    test_title: mockState.test.title,
                    part1_answers: mockState.part1Answers,
                    part2_answer: mockState.part2Answer,
                    part3_answers: mockState.part3Answers,
                }),
            });
            mockState.report = await res.json();
            if (window.TalkVanceSFX && mockState.report && !mockState.report.error) {
                window.TalkVanceSFX.playCorrect();
            }
        } catch (e) {
            mockState.report = { error: 'Could not generate coaching review.' };
        }
        renderMockReport();
    }

    let debriefFilter = 'all';
    let debriefAllExpanded = false;

    window.setDebriefFilter = function (f) {
        debriefFilter = f || 'all';
        document.querySelectorAll('.ie-pq-filter-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === debriefFilter));
        document.querySelectorAll('.ie-pq-card').forEach(card => {
            const p = card.dataset.part;
            const fix = card.dataset.needsFix === '1';
            const show = debriefFilter === 'all' || (debriefFilter === 'fix' ? fix : p === debriefFilter);
            card.classList.toggle('hidden', !show);
        });
    };

    window.toggleAllDebriefCards = function () {
        debriefAllExpanded = !debriefAllExpanded;
        document.querySelectorAll('.ie-pq-card').forEach(c => c.classList.toggle('is-open', debriefAllExpanded));
        const btn = document.getElementById('iePqExpandAllBtn');
        if (btn) btn.textContent = debriefAllExpanded ? 'Collapse All' : 'Expand All';
    };

    function animateBandCountUp(elId, targetVal) {
        const el = document.getElementById(elId);
        if (!el) return;
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) { el.textContent = targetVal.toFixed(1); return; }
        const start = performance.now();
        const dur = 680;
        const step = (ts) => {
            const t = Math.min(1, (ts - start) / dur);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = (targetVal * eased).toFixed(1);
            if (t < 1) window.requestAnimationFrame(step);
            else el.textContent = targetVal.toFixed(1);
        };
        window.requestAnimationFrame(step);
    }

    function renderMockReport() {
        const stage = document.getElementById('ieltsStage');
        const rep = mockState.report;
        if (!rep || rep.error) {
            stage.innerHTML = `<div class="ie-card"><p>${esc(rep?.error || 'Error generating coaching review')}</p><button type="button" class="action-btn next-btn" onclick="exitMockTest()">Back to Mock Tests</button></div>`;
            return;
        }
        const c = rep.criteria || {};
        const cards = [
            { key: 'fluency', title: 'Fluency & Coherence' },
            { key: 'lexical', title: 'Lexical Resource' },
            { key: 'grammar', title: 'Grammatical Range & Accuracy' },
            { key: 'pronunciation', title: 'Pronunciation & Delivery (NOT Accent)' },
        ];
        const p1List = mockState.part1Answers || [];
        const p2Obj = mockState.part2Answer || null;
        const p3List = mockState.part3Answers || [];
        const totalAnswered = p1List.length + (p2Obj ? 1 : 0) + p3List.length;
        const p1SecClient = Math.round(p1List.reduce((a, x) => a + (Number(x.duration_sec) || 0), 0));
        const p2SecClient = Math.round(p2Obj ? (Number(p2Obj.duration_sec) || 0) : 0);
        const p3SecClient = Math.round(p3List.reduce((a, x) => a + (Number(x.duration_sec) || 0), 0));
        const totalSpeakSec = p1SecClient + p2SecClient + p3SecClient;

        const t3 = rep.tier3_report || null;
        const t2 = rep.tier2_reports || null;
        const p1DurFinal = (t3 && t3.part_durations && t3.part_durations.part1 > 0) ? t3.part_durations.part1 : p1SecClient;
        const p2DurFinal = (t3 && t3.part_durations && t3.part_durations.part2 > 0) ? t3.part_durations.part2 : p2SecClient;
        const p3DurFinal = (t3 && t3.part_durations && t3.part_durations.part3 > 0) ? t3.part_durations.part3 : p3SecClient;
        const sumDurFinal = p1DurFinal + p2DurFinal + p3DurFinal || totalSpeakSec;

        const offTopicRe = /\b(off-topic|off topic|unrelated|not relevant|irrelevant|did not answer|does not directly answer|wrong language)\b/i;
        const rawReviews = Array.isArray(rep.per_question_reviews) ? rep.per_question_reviews : [];
        const pqReviews = rawReviews.map(r => {
            const copy = { ...r };
            copy.proposed_upgrade = cleanUpgradeText(copy.proposed_upgrade || '');
            copy.linkers_used = dedupeListCI(copy.linkers_used || []);
            if (copy.assessment) {
                copy.assessment = String(copy.assessment).replace(/\busing\s+([^.]+)\./i, (m, inner) => {
                    if (inner.includes(',')) {
                        const uniq = dedupeListCI(inner.split(',').map(s => s.replace(/^['"]|['"]$/g, '').trim()));
                        if (uniq.length > 1) return `using ${uniq.slice(0, -1).map(u => `'${u}'`).join(', ')} and '${uniq[uniq.length - 1]}'.`;
                        if (uniq.length === 1) return `using '${uniq[0]}'.`;
                    }
                    return m;
                });
            }
            if ((copy.word_count || 0) > 0 && offTopicRe.test(copy.assessment || '')) {
                copy.verdict = 'off_topic';
                copy.verdict_label = 'Off-Topic';
            }
            return copy;
        });

        const stats = {
            ...(rep.summary_stats || {}),
            total_questions: totalAnswered || pqReviews.length,
            strong_count: pqReviews.filter(r => r.verdict === 'strong').length,
            needs_polish_count: pqReviews.filter(r => r.verdict === 'needs_polish').length,
            too_short_count: pqReviews.filter(r => r.verdict === 'too_short' || r.verdict === 'empty').length,
            off_topic_count: pqReviews.filter(r => r.verdict === 'off_topic').length,
            total_words: rep.summary_stats?.total_words || 0,
            avg_wpm: rep.summary_stats?.avg_wpm || 0,
        };
        const audioUrls = mockState.audioUrls || [];
        const uniqueCohesiveChips = dedupeListCI(rep.cohesive_devices_used || []);

        const bc = t3 && t3.band_calculation ? t3.band_calculation : null;
        const estBand = bc && typeof bc.official_band === 'number' ? Number(bc.official_band) : 6.0;
        if (!mockState._savedToProgress) {
            mockState._savedToProgress = true;
            saveIeltsMockScore(mockState.test, estBand);
        }

        const candFirst = mockState.candidateFirstName || '';
        const nameComma = candFirst ? `, ${candFirst}` : '';
        const ayaHeadline = 'Aya · Band ' + estBand.toFixed(1) + (candFirst ? ` · ${candFirst}` : '');
        const ayaMsg = estBand >= 8.0
            ? `Fantastic work${nameComma}! You are the champion!`
            : estBand >= 7.0
            ? `Great job${nameComma || ', sport'}! I knew you had it in you!`
            : estBand >= 6.0
            ? `Good job${nameComma}, you are getting there! Keep improving with the roadmap below.`
            : `Keep going${nameComma || ', sport'}! A smooth sea never made a skilled sailor.`;

        const tier3Html = t3 ? `
                    ${renderOfficialIeltsNoticeHtml()}
                    <div class="ie-tier-panel ie-tier3-panel" style="margin-top:18px;">
                        <div class="ie-tier-head">
                            <div>
                                <span class="ie-tier-badge">Tier 3 &bull; Official Overall IELTS Speaking Evaluation Report</span>
                                <div class="ie-tier-meta">
                                    Total Test Duration: <strong>${fmtSec(sumDurFinal)}</strong>
                                    (P1: ${fmtSec(p1DurFinal)} | P2: ${fmtSec(p2DurFinal)} | P3: ${fmtSec(p3DurFinal)})
                                </div>
                            </div>
                            ${bc ? `<div class="ie-band-pill ie-band-official"><span>Official Rounded Band</span><strong>${Number(bc.official_band || 6).toFixed(1)}</strong></div>` : ''}
                        </div>
                        <div class="ie-table-scroll">
                            <table class="ie-handbook-table">
                                <thead>
                                    <tr>
                                        <th>Assessment Criterion</th>
                                        <th>P1</th>
                                        <th>P2</th>
                                        <th>P3</th>
                                        <th>Final Band</th>
                                        <th>Holistic Descriptor Justification (Why This Band &amp; Not +0.5)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${(t3.scorecard || []).map(row => `
                                        <tr>
                                            <td><strong>${esc(row.criterion)}</strong> <span class="ie-crit-code">(${esc(row.short)})</span></td>
                                            <td>${Number(row.p1 || 6).toFixed(1)}</td>
                                            <td>${Number(row.p2 || 6).toFixed(1)}</td>
                                            <td>${Number(row.p3 || 6).toFixed(1)}</td>
                                            <td><span class="ie-band-chip">${Number(row.final_band || 6).toFixed(1)}</span></td>
                                            <td>${esc(row.justification || '')}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                        ${bc ? `<div class="ie-formula-strip"><strong>Official Speaking Band Calculation (Rounded Down to Nearest 0.5):</strong> <code>${esc(bc.formula_text)}</code></div>` : ''}
                        ${t3.cross_part_trajectory ? `<div class="ie-trajectory-box"><strong>Cross-Part Trajectory Analysis:</strong> ${esc(t3.cross_part_trajectory)}</div>` : ''}
                        ${t3.roadmap_2_week ? `
                            <div class="ie-roadmap-box">
                                <strong>Prioritized 2-Week Mentorship Roadmap</strong>
                                <div class="ie-roadmap-steps">
                                    <div class="ie-roadmap-item"><span class="ie-roadmap-num">01</span><div><strong>Primary Bottleneck:</strong> ${esc(t3.roadmap_2_week.primary_bottleneck || '')}</div></div>
                                    <div class="ie-roadmap-item"><span class="ie-roadmap-num">02</span><div><strong>Secondary Upgrade:</strong> ${esc(t3.roadmap_2_week.secondary_upgrade || '')}</div></div>
                                    <div class="ie-roadmap-item"><span class="ie-roadmap-num">03</span><div><strong>Next Mock Benchmark:</strong> ${esc(t3.roadmap_2_week.next_mock_benchmark || '')}</div></div>
                                </div>
                            </div>
                        ` : ''}
                    </div>
                    ${t2 ? `
                        <details class="ie-tier2-details" style="margin-top:16px;">
                            <summary class="ie-tier2-summary">View Tier 2 Post-Part Diagnostic Reports (2A Part 1 &bull; 2B Part 2 &bull; 2C Part 3)</summary>
                            <div style="display:flex;flex-direction:column;gap:14px;margin-top:12px;">
                                ${renderTier2PartBlock(t2.part1)}
                                ${renderTier2PartBlock(t2.part2)}
                                ${renderTier2PartBlock(t2.part3)}
                            </div>
                        </details>
                    ` : ''}
                ` : '';

        const p1Count = pqReviews.filter(r => r.part === 1).length;
        const p2Count = pqReviews.filter(r => r.part === 2).length;
        const p3Count = pqReviews.filter(r => r.part === 3).length;
        const needsFixCount = pqReviews.filter(r => r.verdict !== 'strong').length;
        debriefFilter = 'all';
        debriefAllExpanded = false;

        stage.innerHTML = `
            ${renderAyaCard('mock', ayaHeadline, ayaMsg, 'Tip from Examiner Aya: Read the Proposed Upgraded Answers aloud once - that builds real exam-day muscle memory!', 'banner')}
            <div class="ie-card ie-step-enter">
                <div class="ie-mock-header">
                    <span class="ie-sec-badge">Official 3-Tier Examiner Debrief &bull; ${esc(mockState.test.title)}</span>
                    <button type="button" class="action-btn" onclick="exitMockTest()">Choose Another Mock Test</button>
                </div>
                <div class="ie-overall-hero">
                    <span>${bc ? 'Official Estimated IELTS Speaking Band' : 'Mock Test Complete'}</span>
                    <strong style="font-size:1.85rem;">${bc ? `Band <span id="ieHeroBandNum">${Number(bc.official_band).toFixed(1)}</span> &bull; ` : ''}${totalAnswered} Responses &bull; ${fmtSec(sumDurFinal)} &bull; ${stats.total_words} Words</strong>
                    <p>Calibrated to Official IELTS Public Speaking Band Descriptors (Bands 4-9) with official floor-to-0.5 rounding across Fluency, Lexical Resource, Grammar, and Pronunciation.</p>
                </div>

                <div class="ie-mock-score-strip">
                    <div class="ie-ms-chip ok"><strong>${stats.strong_count}</strong><span>Strong Answers</span></div>
                    <div class="ie-ms-chip warn"><strong>${stats.needs_polish_count}</strong><span>Needs Polish / Expansion</span></div>
                    <div class="ie-ms-chip bad"><strong>${stats.too_short_count + stats.off_topic_count}</strong><span>Too Short / Off-Topic</span></div>
                    <div class="ie-ms-chip info"><strong>${stats.avg_wpm || 0} WPM</strong><span>Average Speaking Pace</span></div>
                </div>

                ${tier3Html}

                <div class="ie-criteria-report-grid">
                    ${cards.map(item => {
                        const obj = c[item.key] || {};
                        return `
                            <div class="ie-crit-card">
                                <div class="ie-crit-head"><strong>${esc(item.title)}</strong></div>
                                <div class="ie-crit-diag-block"><strong>Diagnostic:</strong> ${esc(obj.strength || '')}</div>
                                <div class="ie-crit-tip-block"><strong>Coaching Tip:</strong> ${esc(obj.how_to_band_up || obj.tip || '')}</div>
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
                            ${uniqueCohesiveChips.length
                                ? uniqueCohesiveChips.map(l => `<span class="ie-orange-hl">${esc(l)}</span>`).join(' ')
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

                <div class="ie-pq-section" style="margin-top:22px;">
                    <h3 class="ie-pq-heading">Question-by-Question Examiner Assessment (${pqReviews.length} Responses)</h3>
                    <div class="ie-pq-filter-bar" role="region" aria-label="Filter Responses">
                        <div class="ie-pq-filter-tabs">
                            <button type="button" class="ie-pill-tab ie-pq-filter-btn active" data-filter="all" onclick="setDebriefFilter('all')">All (${pqReviews.length})</button>
                            <button type="button" class="ie-pill-tab ie-pq-filter-btn" data-filter="1" onclick="setDebriefFilter('1')">Part 1 (${p1Count})</button>
                            <button type="button" class="ie-pill-tab ie-pq-filter-btn" data-filter="2" onclick="setDebriefFilter('2')">Part 2 (${p2Count})</button>
                            <button type="button" class="ie-pill-tab ie-pq-filter-btn" data-filter="3" onclick="setDebriefFilter('3')">Part 3 (${p3Count})</button>
                            <button type="button" class="ie-pill-tab ie-pq-filter-btn" data-filter="fix" onclick="setDebriefFilter('fix')"><span class="ie-pq-fix-dot"></span>Needs Fix (${needsFixCount})</button>
                        </div>
                        <button type="button" id="iePqExpandAllBtn" class="action-btn" onclick="toggleAllDebriefCards()">Expand All</button>
                    </div>
                    <div class="ie-pq-list">
                        ${pqReviews.map((rev, idx) => {
                            const vCls = rev.verdict === 'strong' ? 'ok' : (rev.verdict === 'needs_polish' ? 'warn' : 'bad');
                            const hasAudio = Boolean(audioUrls[idx]);
                            const needsFix = rev.verdict !== 'strong';
                            const openByDefault = idx === 0 || needsFix;
                            const upgradeTitle = rev.verdict === 'strong' ? 'Band 8.0 Polish Suggestion' : 'Proposed Upgraded Version';
                            return `
                                <article class="ie-pq-card ie-pq-${vCls} ${openByDefault ? 'is-open' : ''}" data-part="${rev.part || 1}" data-needs-fix="${needsFix ? '1' : '0'}">
                                    <button type="button" class="ie-pq-toggle-head" onclick="this.closest('.ie-pq-card').classList.toggle('is-open')">
                                        <div class="ie-pq-head" style="width:100%;">
                                            <div class="ie-pq-qmeta">
                                                <span class="ie-pq-part-tag">${esc(rev.label)}</span>
                                                <span class="ie-pq-verdict ${vCls}">${esc(rev.verdict_label || rev.verdict)}</span>
                                                <span class="ie-pq-stats">${rev.word_count || 0} words &bull; ${rev.duration_sec || 0}s${rev.wpm ? ` &bull; ${rev.wpm} WPM` : ''}</span>
                                            </div>
                                            <span class="ie-pq-chev" aria-hidden="true">${ICO.chev}</span>
                                        </div>
                                        <div class="ie-pq-question">${esc(rev.question)}</div>
                                    </button>
                                    <div class="ie-pq-body"><div class="ie-pq-body-inner">
                                        <div class="ie-pq-compare">
                                            <div class="ie-pq-said">
                                                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
                                                    <span class="ie-pq-lbl">What You Said</span>
                                                    ${hasAudio ? `<button type="button" class="ie-pq-mini-btn" onclick="playMockUserAudio(${idx})">${ICO.vol} Replay My Voice</button>` : ''}
                                                </div>
                                                <p>${rev.transcript ? `"${esc(rev.transcript)}"` : '<em>(No speech detected)</em>'}</p>
                                            </div>
                                            ${rev.proposed_upgrade ? `
                                                <div class="ie-pq-upgrade">
                                                    <div class="ie-pq-upgrade-head">
                                                        <span class="ie-pq-lbl">${upgradeTitle}</span>
                                                        <div style="display:flex;gap:6px;flex-wrap:wrap;">
                                                            <button type="button" class="ie-pq-mini-btn" onclick="playMockNativeUpgrade(${idx}, this)">${ICO.vol} Hear Native</button>
                                                            <button type="button" id="iePqShadowBtn_${idx}" class="ie-pq-mini-btn" onclick="shadowMockUpgrade(${idx})">${ICO.mic} Practice This</button>
                                                        </div>
                                                    </div>
                                                    <p>"${esc(rev.proposed_upgrade)}"</p>
                                                    <div id="iePqShadowStatus_${idx}" class="ie-muted" style="font-size:0.78rem;margin-top:4px;"></div>
                                                </div>
                                            ` : ''}
                                        </div>
                                        <div class="ie-pq-coaching-unified">
                                            <div class="ie-pq-assess" style="margin:0 0 6px;">
                                                <span class="ie-pq-lbl">Examiner Aya's Assessment</span>
                                                <p style="margin:4px 0 0;">${esc(rev.assessment || '')}</p>
                                            </div>
                                            ${rev.fix_explanation ? `<div class="ie-pq-fix" style="margin:0;padding:6px 0 0;background:transparent;border:none;"><strong>How to Improve:</strong> ${esc(rev.fix_explanation)}</div>` : ''}
                                        </div>
                                    </div></div>
                                </article>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;
        if (bc) animateBandCountUp('ieHeroBandNum', Number(bc.official_band || 6));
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
        const progPct = Math.min(100, Math.round((doneCount / 32) * 100));
        stage.innerHTML = `
            ${renderAyaCard('practice', 'Aya · Lexical Coach', 'Say it naturally inside your own sentence so it sticks for exam day!', '', 'compact ie-aya-compact')}
            <div class="ie-card ie-step-enter">
                <div class="ie-vocab-toolbar">
                    <div>
                        <span class="ie-sec-badge">${isIdiom ? '32 Modern Idioms' : '32 Cohesive Agents'} &bull; ${doneCount}/32 Practiced</span>
                        <h2 class="ie-card-title">${isIdiom ? 'Idioms Speak-to-Use Studio' : 'Cohesive Agents Speak-to-Use Studio'}</h2>
                        <div class="ie-vocab-prog-bar" aria-label="${doneCount} of 32 practiced"><div class="ie-vocab-prog-fill" style="width:${progPct}%"></div></div>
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

                <!-- Collapsible "Others" Manual Picker (Smooth Expand/Collapse) -->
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

                <!-- Active 3-Step Connected Speak-to-Use Loop -->
                <div class="ie-loop-box ie-loop-flow ie-step-enter">
                    <div class="ie-loop-step">
                        <span class="ie-step-dot-num" aria-hidden="true">1</span>
                        <span class="ie-step-tag">Step 1 &bull; Quick Teaching Card (#${item.id} of 32)</span>
                        <div class="ie-teach-head">
                            <h3 class="ie-target-phrase">${esc(label)}</h3>
                            <span class="ie-pill-blue tv-ipa-mono">${esc(item.ipa ? `${item.register} · ${item.ipa}` : item.register)}</span>
                            <span class="ie-l1-badge">${selectedL1.toUpperCase()}: ${esc(item.id_tr[selectedL1] || item.id_tr.id)}</span>
                        </div>
                        ${!isIdiom && groupMeta ? `<p class="ie-logic-rule"><strong>Logical Test (${esc(groupMeta.name)}):</strong> ${esc(groupMeta.logic_test)}</p>` : ''}
                        <p class="ie-lead">${esc(item.meaning)}</p>
                        <div class="ie-alert-inline">${ICO.alert} ${esc(item.alert)}</div>
                    </div>

                    <div class="ie-loop-step">
                        <span class="ie-step-dot-num" aria-hidden="true">2</span>
                        <span class="ie-step-tag">Step 2 &bull; Listen-Then-Repeat Model</span>
                        <p class="ie-example-sent">"${highlightSpan(item.example, item.highlight)}"</p>
                        <div class="ie-mic-bar">
                            <button type="button" class="action-btn" onclick="playIeltsAudio(${JSON.stringify(item.example).replace(/"/g, '&quot;')}, 1.0, this)">${ICO.vol} Listen to Model</button>
                            <button type="button" id="ieVocRepeatMic" class="ie-mic-btn compact" onclick="runVocabRepeatMic('${kind}')">${ICO.mic} <span>Repeat Sentence into Mic</span></button>
                            <span id="ieVocRepeatStatus" class="ie-mic-status">Lock in rhythm and natural stress first.</span>
                        </div>
                        <div id="ieVocRepeatFb" class="${st.lastRepeat ? '' : 'hidden'}">${st.lastRepeat || ''}</div>
                    </div>

                    <div class="ie-loop-step">
                        <span class="ie-step-dot-num" aria-hidden="true">3</span>
                        <span class="ie-step-tag">Step 3 &bull; Speak-to-Use Mic Task</span>
                        <p class="ie-task-prompt">Make your own spoken sentence using <span class="ie-orange-hl">${esc(label)}</span>.</p>
                        ${attempts >= 1 ? `<div class="ie-hint-box"><strong>Context Hint (Unlocked after Try #1):</strong> ${esc(item.hint)}</div>` : ''}
                        ${attempts >= 3 ? `
                            <div class="ie-model-box">
                                <strong>Natural Model Answer (Unlocked after Try #3):</strong> "${esc(item.model)}"
                                <button type="button" class="gm-mini-speak-btn" onclick="playIeltsAudio(${JSON.stringify(item.model).replace(/"/g, '&quot;')}, 1.0, this)">${ICO.vol} Listen</button>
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

    window.addEventListener('talkvance:access-changed', () => {
        try {
            updateIeltsDevButtonUI();
            if (activeSection === 'mock' && mockState) renderMockTab();
            else if (activeSection !== 'hub') window.selectIeltsTab(activeSection);
        } catch (_) {}
    });

    window.addEventListener('talkvance:cloud-synced', () => {
        try {
            if (activeSection === 'hub' && ieltsData) renderIeltsHub();
            else if (activeSection === 'mock' && !mockState && ieltsMocksData) renderMockTab();
        } catch (_) {}
    });

    document.addEventListener('DOMContentLoaded', initIeltsApp);
})();
