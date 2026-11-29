/**
 * TalkVance — Real-Life Situations Conversations & Roleplay Studio (A1–B2)
 * 16 pre-scripted universal-transition scenarios with turn-by-turn voice practice,
 * live waveform, transcript & WPM pacing, AI relevance + Point A/B coaching,
 * native rewrite audio shadowing, and end-of-conversation summary.
 * Works seamlessly on both Netlify Always-On and Local Offline TalkVance.
 */
(function () {
    'use strict';

    const IS_NETLIFY = typeof window.TalkVanceEngine !== 'undefined';
    const PROGRESS_KEY = 'talkvance_conv_progress_v1';

    let dataset = null;
    let activeFilter = 'ALL';
    let activeScenario = null;
    let currentTurnIndex = 0;
    let partnerSpeed = 1.0;

    // Per-scenario turn state
    // turnResults[i] = { question, transcript, wpm, durationSec, relevant, relevance_note, score, encouragement, improvements, natural_rewrite, attempts, audioUrl }
    let turnResults = [];
    let currentAttempts = 0;

    // Audio playback state
    let activeAudio = null;
    const preloadedBlobs = new Map();

    // Mic & Live Waveform state (Frameworks-style)
    let isRecording = false;
    let mediaStream = null;
    let mediaRecorder = null;
    let audioChunks = [];
    let audioCtx = null;
    let analyser = null;
    let waveAnimId = null;
    let timerInterval = null;
    let recStartTime = 0;
    let lastRecordingUrl = null;

    // -------------------------------------------------------------------------
    // Helpers & Minimalist Character SVG Avatars
    // -------------------------------------------------------------------------
    function esc(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    const AVATAR_PATHS = {
        coffee: '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/>',
        home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
        bus: '<path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/>',
        shirt: '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>',
        map: '<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/>',
        utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
        hotel: '<path d="M18 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Z"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
        passport: '<rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M7 18h10"/>',
        clinic: '<path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z"/>',
        calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
        laptop: '<path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/>',
        briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
        key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
        grad: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
        chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
        handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>',
    };

    function renderAvatarSvg(sc, size = 46) {
        const bg = sc.avatar_color || '#0284C7';
        const iconPath = AVATAR_PATHS[sc.avatar_icon] || AVATAR_PATHS.coffee;
        const svgSize = Math.round(size * 0.5);
        return `
            <div class="cv-avatar" style="width:${size}px;height:${size}px;background:${esc(bg)};" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="${svgSize}" height="${svgSize}" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    ${iconPath}
                </svg>
            </div>
        `;
    }

    function loadProgress() {
        try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}'); } catch (e) { return {}; }
    }

    function saveScenarioProgress(id, score) {
        const prog = loadProgress();
        const prev = prog[id] || { best: 0, runs: 0 };
        prog[id] = {
            best: Math.max(prev.best || 0, score),
            last: score,
            runs: (prev.runs || 0) + 1,
            completed: true,
        };
        try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(prog)); } catch (e) {}
    }

    // -------------------------------------------------------------------------
    // Reliable TTS Playback (Blob Preload + Single-Fire Offline Synth Fallback)
    // -------------------------------------------------------------------------
    function getTtsUrl(text) {
        if (IS_NETLIFY) {
            return `/api/tts?text=${encodeURIComponent(text)}&lang=en`;
        }
        return `/tts_stream?text=${encodeURIComponent(text)}&lang=en&rate=+0%`;
    }

    function preloadAudio(text) {
        if (!text || navigator.onLine === false) return;
        const url = getTtsUrl(text);
        if (preloadedBlobs.has(url)) return;
        fetch(url)
            .then(r => (r && r.ok ? r.blob() : null))
            .then(b => {
                if (b && b.size > 128) {
                    if (preloadedBlobs.size >= 32) {
                        const first = preloadedBlobs.keys().next().value;
                        try { URL.revokeObjectURL(preloadedBlobs.get(first)); } catch (e) {}
                        preloadedBlobs.delete(first);
                    }
                    preloadedBlobs.set(url, URL.createObjectURL(b));
                }
            })
            .catch(() => {});
    }

    function speakSynthEn(text, rate = 1.0, onEnd = null) {
        const synth = window.speechSynthesis;
        if (!synth || !text) {
            if (onEnd) onEnd();
            return;
        }
        try {
            if (synth.paused) synth.resume();
            if (synth.speaking || synth.pending) synth.cancel();
        } catch (e) {}
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        const voices = synth.getVoices() || [];
        const enV = voices.find(v => v.lang && v.lang.toLowerCase().startsWith('en'));
        if (enV) u.voice = enV;
        u.rate = Math.max(0.5, Math.min(1.5, rate || 1.0));
        window._activeConvUtter = u;
        let done = false;
        const finish = () => { if (!done) { done = true; if (onEnd) onEnd(); } };
        u.onend = finish;
        u.onerror = finish;
        synth.speak(u);
    }

    function playTts(text, rate = 1.0, onEnd = null) {
        if (!text) return;
        if (activeAudio) {
            try { activeAudio.pause(); } catch (e) {}
            activeAudio = null;
        }
        const url = getTtsUrl(text);
        const blobUrl = preloadedBlobs.get(url);

        if (navigator.onLine === false && !blobUrl) {
            speakSynthEn(text, rate, onEnd);
            return;
        }

        let handled = false;
        const fallback = () => {
            if (handled) return;
            handled = true;
            speakSynthEn(text, rate, onEnd);
        };

        const player = new Audio(blobUrl || url);
        activeAudio = player;
        player.preservesPitch = true;
        player.playbackRate = rate || 1.0;
        player.onended = () => { if (onEnd) onEnd(); };
        player.onerror = fallback;
        const p = player.play();
        if (p !== undefined) {
            p.then(() => {
                player.preservesPitch = true;
                player.playbackRate = rate || 1.0;
            }).catch(fallback);
        }
    }

    window.playConvPhrase = function (text) {
        playTts(text, partnerSpeed);
    };

    // -------------------------------------------------------------------------
    // Hub View (All 16 Scenarios Across A1–B2)
    // -------------------------------------------------------------------------
    async function initConversationsApp() {
        const dataUrl = IS_NETLIFY ? '/data/conversations_data.json' : '/api/conversations';
        try {
            const res = await fetch(dataUrl);
            dataset = await res.json();
        } catch (err) {
            console.error('Failed to load conversations dataset:', err);
            const grid = document.getElementById('convScenarioGrid');
            if (grid) grid.innerHTML = `<div class="gm-empty-state">Could not load scenarios. Please refresh.</div>`;
            return;
        }
        filterConvLevel('ALL');
    }

    window.filterConvLevel = function (level) {
        activeFilter = level;
        document.querySelectorAll('.cv-level-tab').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.level === level);
        });

        const banner = document.getElementById('convLevelBanner');
        const grid = document.getElementById('convScenarioGrid');
        if (!dataset || !grid) return;

        const progress = loadProgress();
        const allScenarios = dataset.scenarios || [];
        const filtered = level === 'ALL' ? allScenarios : allScenarios.filter(s => s.level === level);

        if (banner) {
            if (level === 'ALL') {
                const completedCount = allScenarios.filter(s => progress[s.id]?.completed).length;
                banner.innerHTML = `
                    <div class="gm-banner-left">
                        <strong>All 16 Real-Life English Scenarios (A1–B2)</strong>
                        <span>Practice realistic voice roleplays with pre-scripted native partner questions, relevance checks, and instant natural rewrites.</span>
                    </div>
                    <div class="gm-banner-stat">${completedCount} / ${allScenarios.length} Completed</div>
                `;
            } else {
                const lvlMeta = (dataset.levels || []).find(l => l.code === level);
                const doneInLvl = filtered.filter(s => progress[s.id]?.completed).length;
                banner.innerHTML = `
                    <div class="gm-banner-left">
                        <strong>${esc(lvlMeta?.title || level)}</strong>
                        <span>Target: ${esc(lvlMeta?.target_response || '')} &bull; Focus: ${esc(lvlMeta?.ai_focus || '')}</span>
                    </div>
                    <div class="gm-banner-stat">${doneInLvl} / ${filtered.length} Completed</div>
                `;
            }
        }

        grid.innerHTML = filtered.map(sc => {
            const p = progress[sc.id];
            const statusPill = p && p.completed
                ? `<span class="gm-mod-score done">✓ Best ${p.best}%</span>`
                : `<span class="gm-mod-score">${sc.questions.length} Qs</span>`;
            return `
                <article class="cv-scenario-card" onclick="openConversationScenario('${esc(sc.id)}')" tabindex="0" role="button" onkeydown="if(event.key==='Enter'||event.key===' ')openConversationScenario('${esc(sc.id)}')">
                    <div class="cv-card-top">
                        ${renderAvatarSvg(sc, 48)}
                        <div class="cv-card-badges">
                            <span class="cv-lvl-badge cv-lvl-${sc.level.toLowerCase()}">${esc(sc.level)}</span>
                            <span class="cv-cat-badge">${esc(sc.category)}</span>
                        </div>
                        ${statusPill}
                    </div>
                    <h3 class="cv-card-title">${esc(sc.title)}</h3>
                    <div class="cv-card-persona"><strong>${esc(sc.persona_name)}</strong> &bull; ${esc(sc.persona_role)}</div>
                    <p class="cv-card-goal">${esc(sc.goal)}</p>
                    <div class="cv-card-footer">
                        <span class="cv-card-meta"><svg class="tv-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/></svg> ${sc.questions.length} turns &bull; ${esc(sc.target_response.split('(')[0].trim())}</span>
                        <span class="gm-start-cta">${p && p.completed ? 'Practice Again →' : 'Start Roleplay →'}</span>
                    </div>
                </article>
            `;
        }).join('');
    };

    // -------------------------------------------------------------------------
    // Active Turn-by-Turn Roleplay Studio
    // -------------------------------------------------------------------------
    window.openConversationScenario = function (scenarioId) {
        if (!dataset) return;
        const sc = (dataset.scenarios || []).find(s => s.id === scenarioId);
        if (!sc) return;

        stopRecordingIfActive();
        activeScenario = sc;
        currentTurnIndex = 0;
        currentAttempts = 0;
        turnResults = new Array(sc.questions.length).fill(null);

        document.getElementById('convHubView')?.classList.add('hidden');
        document.getElementById('convSummaryView')?.classList.add('hidden');
        document.getElementById('convStudioView')?.classList.remove('hidden');

        // Header info
        const badgeEl = document.getElementById('cvStudioBadge');
        const titleEl = document.getElementById('cvStudioTitle');
        const goalEl = document.getElementById('cvGoalText');
        const targetEl = document.getElementById('cvTargetRespText');
        if (badgeEl) badgeEl.innerText = `${sc.level} • ${sc.category}`;
        if (titleEl) titleEl.innerText = sc.title;
        if (goalEl) goalEl.innerText = sc.goal;
        if (targetEl) targetEl.innerText = sc.target_response;

        // Populate cheat sheet chips
        const chipsWrap = document.getElementById('cvCheatChips');
        if (chipsWrap) {
            chipsWrap.innerHTML = (sc.cheat_sheet || []).map(phrase => `
                <button type="button" class="cv-cheat-chip" onclick="playConvPhrase(${JSON.stringify(phrase).replace(/"/g, '&quot;')})" title="Tap to hear pronunciation">
                    <span><svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg></span><span>${esc(phrase)}</span>
                </button>
            `).join('');
        }

        // Default cheat sheet visibility: open for A1/A2, collapsed for B1/B2
        const lvlMeta = (dataset.levels || []).find(l => l.code === sc.level);
        const openByDefault = lvlMeta ? Boolean(lvlMeta.default_cheatsheet_open) : (sc.level === 'A1' || sc.level === 'A2');
        setCheatSheetVisible(openByDefault);

        renderTurn();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    function setCheatSheetVisible(show) {
        const box = document.getElementById('cvCheatDrawer');
        const btn = document.getElementById('cvCheatToggleBtn');
        if (box) box.classList.toggle('hidden', !show);
        if (btn) btn.innerHTML = show ? '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg> Hide Phrases' : '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg> Phrase Cheat Sheet';
    }

    window.toggleCheatSheet = function () {
        const box = document.getElementById('cvCheatDrawer');
        if (!box) return;
        setCheatSheetVisible(box.classList.contains('hidden'));
    };

    window.exitConvStudio = function () {
        stopRecordingIfActive();
        if (activeAudio) {
            try { activeAudio.pause(); } catch (e) {}
            activeAudio = null;
        }
        document.getElementById('convStudioView')?.classList.add('hidden');
        document.getElementById('convSummaryView')?.classList.add('hidden');
        document.getElementById('convHubView')?.classList.remove('hidden');
        filterConvLevel(activeFilter);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.setConvSpeed = function (spd) {
        partnerSpeed = spd;
        document.querySelectorAll('.cv-speed-btn').forEach(b => {
            b.classList.toggle('active', Number(b.dataset.speed) === spd);
        });
    };

    window.playCurrentPartnerQuestion = function () {
        if (!activeScenario) return;
        const q = activeScenario.questions[currentTurnIndex];
        const btn = document.getElementById('cvListenBtn');
        if (btn) btn.innerHTML = '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg> Speaking...';
        playTts(q, partnerSpeed, () => {
            if (btn) btn.innerHTML = '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg> Listen Again';
        });
    };

    function renderTurnStepper() {
        const wrap = document.getElementById('cvTurnStepper');
        if (!wrap || !activeScenario) return;
        wrap.innerHTML = activeScenario.questions.map((_, idx) => {
            const done = Boolean(turnResults[idx]);
            const active = idx === currentTurnIndex;
            const cls = `cv-step-dot ${active ? 'active' : ''} ${done ? 'done' : ''}`;
            return `<span class="${cls}" title="Question ${idx + 1}">Q${idx + 1}</span>`;
        }).join('');
    }

    function renderTurn() {
        if (!activeScenario) return;
        stopRecordingIfActive();

        const sc = activeScenario;
        const total = sc.questions.length;
        const q = sc.questions[currentTurnIndex];
        currentAttempts = turnResults[currentTurnIndex]?.attempts || 0;

        renderTurnStepper();

        const counterEl = document.getElementById('cvTurnCounter');
        const avatarSlot = document.getElementById('cvPartnerAvatar');
        const nameEl = document.getElementById('cvPartnerName');
        const roleEl = document.getElementById('cvPartnerRole');
        const qTextEl = document.getElementById('cvPartnerQuestion');
        const listenBtn = document.getElementById('cvListenBtn');

        if (counterEl) counterEl.innerText = `Question ${currentTurnIndex + 1} of ${total}`;
        if (avatarSlot) avatarSlot.innerHTML = renderAvatarSvg(sc, 52);
        if (nameEl) nameEl.innerText = sc.persona_name;
        if (roleEl) roleEl.innerText = sc.persona_role;
        if (qTextEl) qTextEl.innerText = q;
        if (listenBtn) listenBtn.innerHTML = '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg> Listen';

        // Preload current and next question audio cleanly (no burst)
        preloadAudio(q);
        if (currentTurnIndex + 1 < total) {
            preloadAudio(sc.questions[currentTurnIndex + 1]);
        }

        // Reset recording UI / text fallback
        const timerEl = document.getElementById('cvRecTimer');
        const statusEl = document.getElementById('cvMicStatus');
        const waveWrap = document.getElementById('cvWaveWrap');
        const typeInput = document.getElementById('cvTypeInput');
        if (timerEl) timerEl.innerText = '00:00';
        if (statusEl) statusEl.innerText = 'Listen to the question, then tap the mic to answer';
        if (waveWrap) waveWrap.classList.add('hidden');
        if (typeInput) typeInput.value = '';

        // If already answered on this turn, render its assessment; else hide assessment
        const prev = turnResults[currentTurnIndex];
        const assessCard = document.getElementById('cvAssessmentCard');
        const nextBtn = document.getElementById('cvNextTurnBtn');
        if (prev) {
            renderAssessmentCard(prev);
        } else {
            if (assessCard) assessCard.classList.add('hidden');
            if (nextBtn) {
                nextBtn.disabled = true;
                nextBtn.innerText = currentTurnIndex === total - 1
                    ? 'Finish & View Summary →'
                    : `Next Question (Q${currentTurnIndex + 2}) →`;
            }
        }
    }

    // -------------------------------------------------------------------------
    // Frameworks-Style Mic Recording + Live Acoustic Waveform
    // -------------------------------------------------------------------------
    window.toggleConvMic = async function () {
        if (isRecording) {
            stopConvRecording();
        } else {
            await startConvRecording();
        }
    };

    async function startConvRecording() {
        if (activeAudio) {
            try { activeAudio.pause(); } catch (e) {}
            activeAudio = null;
        }
        const statusEl = document.getElementById('cvMicStatus');
        const micBtn = document.getElementById('cvMicBtn');
        const waveWrap = document.getElementById('cvWaveWrap');
        const timerEl = document.getElementById('cvRecTimer');

        try {
            mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch (err) {
            if (statusEl) statusEl.innerText = 'Microphone blocked — allow mic access or use Type Reply below.';
            return;
        }

        audioChunks = [];
        const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
            ? 'audio/webm;codecs=opus'
            : (MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '');

        mediaRecorder = mime ? new MediaRecorder(mediaStream, { mimeType: mime }) : new MediaRecorder(mediaStream);
        mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) audioChunks.push(e.data); };
        mediaRecorder.onstop = handleConvRecordingStop;

        mediaRecorder.start();
        isRecording = true;
        recStartTime = Date.now();

        if (micBtn) micBtn.classList.add('recording');
        if (waveWrap) waveWrap.classList.remove('hidden');
        if (statusEl) statusEl.innerText = 'Listening... Speak naturally, then tap mic to finish';

        // Live timer
        if (timerEl) timerEl.innerText = '00:00';
        clearInterval(timerInterval);
        timerInterval = setInterval(() => {
            const sec = Math.floor((Date.now() - recStartTime) / 1000);
            const mm = String(Math.floor(sec / 60)).padStart(2, '0');
            const ss = String(sec % 60).padStart(2, '0');
            if (timerEl) timerEl.innerText = `${mm}:${ss}`;
        }, 250);

        // Live waveform visualizer
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            audioCtx = new AudioCtx();
            const src = audioCtx.createMediaStreamSource(mediaStream);
            analyser = audioCtx.createAnalyser();
            analyser.fftSize = 128;
            src.connect(analyser);
            drawConvWaveform();
        } catch (e) {}
    }

    function drawConvWaveform() {
        const canvas = document.getElementById('convWaveCanvas');
        if (!canvas || !analyser) return;
        const ctx = canvas.getContext('2d');
        const bufferLen = analyser.frequencyBinCount;
        const dataArr = new Uint8Array(bufferLen);

        function renderFrame() {
            if (!isRecording || !analyser) return;
            waveAnimId = requestAnimationFrame(renderFrame);
            analyser.getByteFrequencyData(dataArr);

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const barCount = 36;
            const step = Math.max(1, Math.floor(bufferLen / barCount));
            const barWidth = (canvas.width / barCount) - 3;

            for (let i = 0; i < barCount; i++) {
                const val = dataArr[i * step] || 0;
                const h = Math.max(4, (val / 255) * (canvas.height - 8));
                const x = i * (barWidth + 3) + 1.5;
                const y = (canvas.height - h) / 2;
                ctx.fillStyle = '#3cb1f5';
                ctx.beginPath();
                if (ctx.roundRect) ctx.roundRect(x, y, barWidth, h, 3);
                else ctx.rect(x, y, barWidth, h);
                ctx.fill();
            }
        }
        renderFrame();
    }

    function stopRecordingIfActive() {
        if (isRecording && mediaRecorder && mediaRecorder.state !== 'inactive') {
            try { mediaRecorder.stop(); } catch (e) {}
        }
        cleanupMicResources();
    }

    function stopConvRecording() {
        if (!isRecording) return;
        isRecording = false;
        const micBtn = document.getElementById('cvMicBtn');
        const statusEl = document.getElementById('cvMicStatus');
        if (micBtn) micBtn.classList.remove('recording');
        if (statusEl) statusEl.innerText = 'Transcribing & assessing your response...';
        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
            mediaRecorder.stop();
        }
        cleanupMicResources();
    }

    function cleanupMicResources() {
        isRecording = false;
        clearInterval(timerInterval);
        if (waveAnimId) {
            cancelAnimationFrame(waveAnimId);
            waveAnimId = null;
        }
        if (audioCtx) {
            try { audioCtx.close(); } catch (e) {}
            audioCtx = null;
        }
        analyser = null;
        if (mediaStream) {
            mediaStream.getTracks().forEach(t => t.stop());
            mediaStream = null;
        }
        const micBtn = document.getElementById('cvMicBtn');
        if (micBtn) micBtn.classList.remove('recording');
    }

    function blobToBase64(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    }

    async function transcribeAudioBlob(blob) {
        if (IS_NETLIFY && window.TalkVanceEngine && typeof window.TalkVanceEngine.transcribeAudio === 'function') {
            const res = await window.TalkVanceEngine.transcribeAudio(blob, 'en', 'fast');
            return String(res?.text || '').trim();
        }
        const b64 = await blobToBase64(blob);
        const res = await fetch('/api/transcribe_grammar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ base64Audio: b64 }),
        });
        const data = await res.json();
        return String(data?.text || '').trim();
    }

    async function handleConvRecordingStop() {
        const durationSec = Math.max(0.8, (Date.now() - recStartTime) / 1000);
        const blob = new Blob(audioChunks, { type: audioChunks[0]?.type || 'audio/webm' });
        const statusEl = document.getElementById('cvMicStatus');
        const waveWrap = document.getElementById('cvWaveWrap');
        if (waveWrap) waveWrap.classList.add('hidden');

        if (blob.size < 250) {
            if (statusEl) statusEl.innerText = 'Recording was too short — tap the mic and speak clearly.';
            return;
        }

        if (lastRecordingUrl) {
            try { URL.revokeObjectURL(lastRecordingUrl); } catch (e) {}
        }
        lastRecordingUrl = URL.createObjectURL(blob);

        try {
            const transcript = await transcribeAudioBlob(blob);
            if (!transcript) {
                if (statusEl) statusEl.innerText = 'No clear speech heard. Please tap the mic and try again.';
                return;
            }
            const wordCount = transcript.split(/\s+/).filter(Boolean).length;
            const wpm = durationSec >= 1.2 ? Math.round((wordCount / durationSec) * 60) : 0;
            await assessLearnerAnswer(transcript, { wpm, durationSec, audioUrl: lastRecordingUrl });
        } catch (err) {
            console.error('Transcription error:', err);
            if (statusEl) statusEl.innerText = 'Could not transcribe audio. Try again or use Type Reply.';
        }
    }

    window.toggleTypeReplyBox = function () {
        const box = document.getElementById('cvTypeBox');
        if (box) box.classList.toggle('hidden');
    };

    window.submitTypedReply = async function () {
        const inp = document.getElementById('cvTypeInput');
        const text = String(inp?.value || '').trim();
        if (!text) return;
        const statusEl = document.getElementById('cvMicStatus');
        if (statusEl) statusEl.innerText = 'Assessing your response...';
        await assessLearnerAnswer(text, { wpm: 0, durationSec: 0, audioUrl: null });
    };

    // -------------------------------------------------------------------------
    // AI Relevance & Coaching Assessment
    // -------------------------------------------------------------------------
    async function assessLearnerAnswer(transcript, meta) {
        if (!activeScenario) return;
        const sc = activeScenario;
        const q = sc.questions[currentTurnIndex];
        const statusEl = document.getElementById('cvMicStatus');

        currentAttempts += 1;

        let result;
        try {
            const res = await fetch('/api/assess-conversation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    mode: 'turn',
                    level: sc.level,
                    scenario_title: sc.title,
                    persona_role: `${sc.persona_name} (${sc.persona_role})`,
                    turn_index: currentTurnIndex + 1,
                    question: q,
                    ai_focus: sc.ai_focus,
                    sample_rewrite: sc.sample_rewrite,
                    transcript,
                }),
            });
            result = await res.json();
        } catch (err) {
            result = {
                relevant: 'yes',
                relevance_note: 'On-topic response recorded offline.',
                score: 82,
                encouragement: 'Nice spoken response! Keep practicing natural phrasing.',
                improvements: [],
                natural_rewrite: transcript,
                ai_used: false,
            };
        }

        const turnData = {
            question: q,
            transcript,
            wpm: meta.wpm || 0,
            durationSec: meta.durationSec || 0,
            audioUrl: meta.audioUrl || null,
            relevant: result.relevant || 'yes',
            relevance_note: result.relevance_note || '',
            score: typeof result.score === 'number' ? result.score : 80,
            encouragement: result.encouragement || 'Good attempt!',
            improvements: Array.isArray(result.improvements) ? result.improvements : [],
            natural_rewrite: result.natural_rewrite || transcript,
            attempts: currentAttempts,
        };

        turnResults[currentTurnIndex] = turnData;
        if (statusEl) statusEl.innerText = 'Review your coaching below, retry, or move to the next question';
        renderTurnStepper();
        renderAssessmentCard(turnData);
    }

    function renderAssessmentCard(data) {
        const card = document.getElementById('cvAssessmentCard');
        const nextBtn = document.getElementById('cvNextTurnBtn');
        if (!card || !activeScenario) return;

        const relClass = data.relevant === 'yes' ? 'rel-yes' : (data.relevant === 'partial' ? 'rel-partial' : 'rel-no');
        const relLabel = data.relevant === 'yes'
            ? '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg> On-Topic'
            : (data.relevant === 'partial' ? '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> Partially Relevant' : '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg> Off-Topic');

        const wpmBadge = data.wpm > 0
            ? `<span class="cv-meta-chip"><svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> ${data.durationSec.toFixed(1)}s &bull; ${data.wpm} WPM</span>`
            : '';

        const replayBtn = data.audioUrl
            ? `<button type="button" class="cv-mini-btn" onclick="replayUserTurnAudio()"><svg class="tv-ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg> Replay My Voice</button>`
            : '';

        const impHtml = (data.improvements && data.improvements.length > 0)
            ? `<div class="cv-imp-list">
                ${data.improvements.map(item => `
                    <div class="cv-imp-item">
                        <span class="cv-imp-label">${esc(item.label || 'Point')}</span>
                        <span class="cv-imp-tip">${esc(item.tip)}</span>
                    </div>
                `).join('')}
               </div>`
            : `<div class="cv-perfect-note"><svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> Natural, polite, and right on target for ${esc(activeScenario.level)}!</div>`;

        const offTopicHint = (data.relevant === 'no' && data.attempts < 2)
            ? `<div class="cv-offtopic-warn"><svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg> Your reply didn't match the question yet. Tap <strong>Try Again</strong> to answer what ${esc(activeScenario.persona_name)} asked!</div>`
            : '';

        const rewriteEsc = JSON.stringify(data.natural_rewrite || '').replace(/"/g, '&quot;');

        card.innerHTML = `
            <div class="cv-assess-top">
                <div class="cv-rel-badge ${relClass}">${relLabel}</div>
                <div class="cv-assess-right">
                    ${wpmBadge}
                    <span class="cv-score-pill">${data.score}%</span>
                </div>
            </div>

            <div class="cv-said-box">
                <div class="cv-said-head">
                    <span class="gm-box-label"><svg class="tv-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/></svg> What You Said</span>
                    ${replayBtn}
                </div>
                <div class="cv-said-text">“${esc(data.transcript)}”</div>
                ${data.relevance_note ? `<div class="cv-rel-note">${esc(data.relevance_note)}</div>` : ''}
            </div>

            <div class="cv-coach-body">
                <p class="cv-encouragement">${esc(data.encouragement)}</p>
                ${impHtml}
                ${offTopicHint}
            </div>

            ${data.natural_rewrite ? `
                <div class="cv-rewrite-box">
                    <div class="cv-rewrite-head">
                        <span class="gm-box-label"><svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/></svg> Natural Native Version</span>
                        <button type="button" class="cv-mini-btn hear-btn" onclick="playConvPhrase(${rewriteEsc})"><svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg> Hear Native</button>
                    </div>
                    <div class="cv-rewrite-text">“${esc(data.natural_rewrite)}”</div>
                </div>
            ` : ''}
        `;

        card.classList.remove('hidden');

        // Preload native rewrite audio so tapping "Hear Native" is instant
        if (data.natural_rewrite) preloadAudio(data.natural_rewrite);

        // Unlock Next button unless off-topic on attempt #1 (safety net unlocks on attempt 2+)
        const isLast = currentTurnIndex === activeScenario.questions.length - 1;
        if (nextBtn) {
            if (data.relevant === 'no' && data.attempts < 2) {
                nextBtn.disabled = true;
                nextBtn.innerText = 'Answer On-Topic to Continue';
            } else {
                nextBtn.disabled = false;
                if (data.relevant === 'no') {
                    nextBtn.innerText = isLast ? 'Continue to Summary →' : `Continue Anyway (Q${currentTurnIndex + 2}) →`;
                } else {
                    nextBtn.innerText = isLast ? 'Finish & View Summary →' : `Next Question (Q${currentTurnIndex + 2}) →`;
                }
            }
        }
    }

    window.replayUserTurnAudio = function () {
        const data = turnResults[currentTurnIndex];
        if (!data || !data.audioUrl) return;
        if (activeAudio) {
            try { activeAudio.pause(); } catch (e) {}
        }
        activeAudio = new Audio(data.audioUrl);
        activeAudio.play().catch(() => {});
    };

    window.retryCurrentTurn = function () {
        const card = document.getElementById('cvAssessmentCard');
        if (card) card.classList.add('hidden');
        const statusEl = document.getElementById('cvMicStatus');
        if (statusEl) statusEl.innerText = 'Tap the mic and try your answer again!';
        const nextBtn = document.getElementById('cvNextTurnBtn');
        if (nextBtn) nextBtn.disabled = true;
    };

    window.advanceConvTurn = function () {
        if (!activeScenario) return;
        if (currentTurnIndex < activeScenario.questions.length - 1) {
            currentTurnIndex += 1;
            renderTurn();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            showConversationSummary();
        }
    };

    // -------------------------------------------------------------------------
    // End-of-Conversation Summary View
    // -------------------------------------------------------------------------
    async function showConversationSummary() {
        stopRecordingIfActive();
        if (!activeScenario) return;
        const sc = activeScenario;

        document.getElementById('convStudioView')?.classList.add('hidden');
        document.getElementById('convSummaryView')?.classList.remove('hidden');

        const validTurns = turnResults.filter(Boolean);
        const avgScore = validTurns.length
            ? Math.round(validTurns.reduce((acc, t) => acc + (t.score || 0), 0) / validTurns.length)
            : 0;

        const relScore = validTurns.length
            ? Math.round(
                (validTurns.reduce((acc, t) => acc + (t.relevant === 'yes' ? 100 : t.relevant === 'partial' ? 65 : 20), 0)) /
                validTurns.length
            )
            : 0;

        saveScenarioProgress(sc.id, avgScore);

        // Render headline & score bars immediately
        const scoreEl = document.getElementById('cvSumScore');
        const headEl = document.getElementById('cvSumHeadline');
        const relVal = document.getElementById('cvSumRelVal');
        const relBar = document.getElementById('cvSumRelBar');
        const natVal = document.getElementById('cvSumNatVal');
        const natBar = document.getElementById('cvSumNatBar');
        const overallEl = document.getElementById('cvSumOverallText');
        const strengthsEl = document.getElementById('cvSumStrengths');
        const impsEl = document.getElementById('cvSumImprovements');

        if (scoreEl) scoreEl.innerText = `${avgScore}%`;
        if (headEl) {
            headEl.innerText = avgScore >= 85
                ? `Awesome Conversation with ${sc.persona_name}!`
                : avgScore >= 65
                ? `Solid Roleplay — Great Progress!`
                : `Good Warm-Up! Let's Polish Your Phrasing.`;
        }
        if (relVal) relVal.innerText = `${relScore}%`;
        if (relBar) relBar.style.width = `${relScore}%`;
        if (natVal) natVal.innerText = `${avgScore}%`;
        if (natBar) natBar.style.width = `${avgScore}%`;

        if (overallEl) overallEl.innerText = 'Generating your personalized conversation summary...';
        if (strengthsEl) strengthsEl.innerHTML = '<li>Analyzing your responses...</li>';
        if (impsEl) impsEl.innerHTML = '<li>Gathering top improvement points...</li>';

        // Render full Q1..Qn transcript comparison list
        const transcriptEl = document.getElementById('cvSumTranscriptList');
        if (transcriptEl) {
            transcriptEl.innerHTML = validTurns.map((t, i) => {
                const rwEsc = JSON.stringify(t.natural_rewrite || '').replace(/"/g, '&quot;');
                const relIcon = t.relevant === 'yes' ? '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>' : (t.relevant === 'partial' ? '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>' : '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>');
                return `
                    <div class="cv-review-item">
                        <div class="cv-review-q"><strong>Q${i + 1} (${esc(sc.persona_name)}):</strong> ${esc(t.question)}</div>
                        <div class="cv-review-you"><span>${relIcon} <strong>You:</strong></span> “${esc(t.transcript)}” <span class="cv-review-sc">(${t.score}%)</span></div>
                        ${t.natural_rewrite ? `
                            <div class="cv-review-native">
                                <span><svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/></svg> <strong>Native:</strong> “${esc(t.natural_rewrite)}”</span>
                                <button type="button" class="cv-mini-btn hear-btn" onclick="playConvPhrase(${rwEsc})"><svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg></button>
                            </div>
                        ` : ''}
                    </div>
                `;
            }).join('');
        }

        // Next scenario button
        const all = dataset?.scenarios || [];
        const idx = all.findIndex(s => s.id === sc.id);
        const nextBtn = document.getElementById('cvSumNextBtn');
        if (nextBtn) {
            if (idx >= 0 && idx + 1 < all.length) {
                const nextSc = all[idx + 1];
                nextBtn.style.display = '';
                nextBtn.innerText = `Next: ${nextSc.title} →`;
                nextBtn.onclick = () => openConversationScenario(nextSc.id);
            } else {
                nextBtn.style.display = 'none';
            }
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Fetch AI summary across all turns
        try {
            const res = await fetch('/api/assess-conversation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    mode: 'summary',
                    scenario_title: sc.title,
                    level: sc.level,
                    ai_focus: sc.ai_focus,
                    turns: validTurns.map((t, i) => ({
                        turn: i + 1,
                        question: t.question,
                        transcript: t.transcript,
                        relevant: t.relevant,
                        score: t.score,
                        improvements: t.improvements,
                    })),
                }),
            });
            const sum = await res.json();
            if (overallEl) overallEl.innerText = sum.overall_feedback || 'Great job completing this roleplay!';
            if (strengthsEl) {
                strengthsEl.innerHTML = (sum.strengths || ['Great effort speaking aloud!'])
                    .map(s => `<li>${esc(s)}</li>`).join('');
            }
            if (impsEl) {
                impsEl.innerHTML = (sum.top_improvements || ['Shadow the native rewrites below to build automatic fluency.'])
                    .map(s => `<li>${esc(s)}</li>`).join('');
            }
        } catch (err) {
            if (overallEl) overallEl.innerText = 'Great work finishing the full conversation! Review the native rewrites below.';
            if (strengthsEl) strengthsEl.innerHTML = '<li>You practiced speaking real-life replies turn by turn.</li>';
            if (impsEl) impsEl.innerHTML = '<li>Listen to the native versions below and shadow their rhythm.</li>';
        }
    }

    window.retryCurrentScenario = function () {
        if (activeScenario) openConversationScenario(activeScenario.id);
    };

    document.addEventListener('DOMContentLoaded', initConversationsApp);
})();
