/**
 * TalkVance: Real-Life Situations Conversations & Roleplay Studio (A1–B2)
 * 16 pre-scripted universal-transition scenarios with turn-by-turn voice practice,
 * live waveform, transcript & WPM pacing, AI relevance + Point A/B coaching,
 * native rewrite audio shadowing, and end-of-conversation summary.
 * Works seamlessly on both Netlify Always-On and Local Offline TalkVance.
 */
(function () {
    'use strict';

    const IS_NETLIFY = typeof window.TalkVanceEngine !== 'undefined';
    const DATA_VER = '50';
    const PROGRESS_KEY = 'talkvance_conv_progress_v1';
    const DEV_UNLOCK_KEY = 'talkvance_dev_unlock';
    const DEV_SECRET_CODE = '3333';
    const SVG_DEV_KEY = '<svg class="tv-ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>';
    const SVG_DEV_LOCK = '<svg class="tv-ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';

    function isDevOnlyUnlocked() {
        try { return localStorage.getItem(DEV_UNLOCK_KEY) === DEV_SECRET_CODE; } catch (e) { return false; }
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

    function updateConvDevButtonUI() {
        const btn = document.getElementById('cvDevUnlockBtn');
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

    window.handleConvDevUnlockClick = function () {
        if (isDevUnlocked()) {
            try { localStorage.removeItem(DEV_UNLOCK_KEY); } catch (e) {}
            if (window.TalkVanceAccess && typeof window.TalkVanceAccess.lockStudent === 'function') {
                window.TalkVanceAccess.lockStudent();
            } else {
                try { localStorage.removeItem('talkvance_private_student'); } catch (e) {}
            }
            updateConvDevButtonUI();
            if (activeScenario) renderTurn();
            return;
        }
        const modal = document.getElementById('cvDevCodeModal');
        const inp = document.getElementById('cvDevCodeInput');
        const err = document.getElementById('cvDevCodeErr');
        if (modal) {
            modal.classList.remove('hidden');
            if (err) err.classList.add('hidden');
            if (inp) { inp.value = ''; setTimeout(() => inp.focus(), 50); }
        }
    };

    window.closeConvDevModal = function () {
        document.getElementById('cvDevCodeModal')?.classList.add('hidden');
    };

    window.submitConvDevCode = function (ev) {
        if (ev) ev.preventDefault();
        const inp = document.getElementById('cvDevCodeInput');
        const err = document.getElementById('cvDevCodeErr');
        if (String((inp && inp.value) || '').trim() === DEV_SECRET_CODE) {
            try { localStorage.setItem(DEV_UNLOCK_KEY, DEV_SECRET_CODE); } catch (e) {}
            window.closeConvDevModal();
            updateConvDevButtonUI();
            if (activeScenario) renderTurn();
        } else if (err) {
            err.textContent = 'Incorrect code. Please try again.';
            err.classList.remove('hidden');
        }
    };
    const ROLEPLAY_LANGUAGES = [
        { code: 'en', pill: 'EN', name: 'English', meta: 'A1 to C1' },
        { code: 'fr', pill: 'FR', name: 'Français', meta: 'A1 to C1' },
        { code: 'id', pill: 'ID', name: 'Bahasa Indonesia', meta: 'A1 to C1' },
        { code: 'ru', pill: 'RU', name: 'Русский (Russian)', meta: 'A1 to A2' },
        { code: 'pt', pill: 'PT', name: 'Português', meta: 'A1 to A2' },
        { code: 'tr', pill: 'TR', name: 'Türkçe', meta: 'A1 to A2' },
        { code: 'it', pill: 'IT', name: 'Italiano', meta: 'A1 to C1' },
        { code: 'az', pill: 'AZ', name: 'Azərbaycan dili', meta: 'A1 to C1' },
        { code: 'es', pill: 'ES', name: 'Español', meta: 'A1 to C1' },
        { code: 'de', pill: 'DE', name: 'Deutsch', meta: 'A1 to C1' },
        { code: 'ja', pill: 'JA', name: '日本語 (Japanese)', meta: 'N5 to N1' },
        { code: 'ko', pill: 'KO', name: '한국어 (Korean)', meta: 'TOPIK 1 to 6' }
    ];

    const datasetsByLang = {};
    let dataset = null;
    let activeLang = 'en';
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

    function progressKeyFor(id) {
        return `${activeLang}_${id}`;
    }

    function getScenarioProgress(prog, id) {
        return prog[progressKeyFor(id)] || (activeLang === 'en' ? prog[id] : null) || null;
    }

    function saveScenarioProgress(id, score) {
        const prog = loadProgress();
        const key = progressKeyFor(id);
        const prev = prog[key] || (activeLang === 'en' ? prog[id] : null) || { best: 0, runs: 0 };
        prog[key] = {
            best: Math.max(prev.best || 0, score),
            last: score,
            runs: (prev.runs || 0) + 1,
            completed: true,
        };
        try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(prog)); } catch (e) {}
        if (window.TalkVanceCloud) {
            try {
                window.TalkVanceCloud.recordStudyActivity(1);
                window.TalkVanceCloud.setLastActivity({
                    title: `Roleplay: ${(activeScenario && activeScenario.title) || id}`,
                    subtitle: `${score}% fluency score`,
                    url: '/conversations',
                });
                window.TalkVanceCloud.schedulePush();
            } catch (_) {}
        }
    }

    // -------------------------------------------------------------------------
    // Reliable TTS Playback (Blob Preload + Single-Fire Offline Synth Fallback)
    // -------------------------------------------------------------------------
    function getTtsUrl(text) {
        if (IS_NETLIFY) {
            return `/api/tts?text=${encodeURIComponent(text)}&lang=${encodeURIComponent(activeLang)}`;
        }
        return `/tts_stream?text=${encodeURIComponent(text)}&lang=${encodeURIComponent(activeLang)}&rate=+0%`;
    }

    function preloadAudio(text) {
        if (!text) return;
        if (window.TalkVanceAudio) {
            window.TalkVanceAudio.preloadText(text, activeLang);
            return;
        }
        if (navigator.onLine === false) return;
        const url = getTtsUrl(text);
        if (preloadedBlobs.has(url)) return;
        fetch(url).then(r => (r && r.ok ? r.blob() : null)).then(b => {
            if (b && b.size > 128) preloadedBlobs.set(url, URL.createObjectURL(b));
        }).catch(() => {});
    }

    function playTts(text, rate = 1.0, onEnd = null) {
        if (!text) return;
        if (window.TalkVanceAudio) {
            window.TalkVanceAudio.playText(text, activeLang, rate, onEnd);
            return;
        }
        if (onEnd) onEnd();
    }

    window.playConvPhrase = function (text) {
        playTts(text, partnerSpeed);
    };

    // -------------------------------------------------------------------------
    // Hub View (2-Button Language & Level Pickers + Lazy 7-Language Packs)
    // -------------------------------------------------------------------------
    function getActiveLevels() {
        const scs = (dataset && dataset.scenarios) ? dataset.scenarios : [];
        const rawLevels = (dataset && dataset.levels) ? dataset.levels : [];
        const list = [{ code: 'ALL', pill: 'ALL', name: 'All Levels', meta: `${scs.length} Scenarios` }];
        rawLevels.forEach(lv => {
            const count = scs.filter(s => s.level === lv.code).length;
            const shortPill = lv.code.replace(/^TOPIK\s+/i, 'T');
            list.push({
                code: lv.code,
                pill: shortPill,
                name: lv.name || lv.code,
                meta: `${count} Scenarios`
            });
        });
        return list;
    }

    const ROLEPLAY_SCRIPT_GLYPHS = {
        en: 'Aa', fr: 'ÉÈ', id: 'Aa', ru: 'АБВ', pt: 'ÃÇ', tr: 'ÇŞĞ',
        it: 'ÀÈ', az: 'Əə', es: 'Ññ', de: 'ÄÖÜ', ja: 'あ/ア', ko: '한글'
    };

    function renderConvLangBento() {
        const el = document.getElementById('cvLangBento');
        if (!el) return;
        const icons = window.TalkVanceIcons;
        el.innerHTML = ROLEPLAY_LANGUAGES.map(l => {
            const flagHtml = (icons && typeof icons.renderFlag === 'function')
                ? icons.renderFlag(l.code, 46)
                : `<span class="tv-lang-pill">${esc(l.pill)}</span>`;
            const glyph = ROLEPLAY_SCRIPT_GLYPHS[l.code] || l.pill;
            const isSel = l.code === activeLang;
            return `
            <button type="button" class="alpha-lang-card ${isSel ? 'selected' : ''}" onclick="selectConvLanguage('${l.code}')">
                <div class="alpha-lang-card-top">
                    <span class="alpha-lang-flag">${flagHtml}</span>
                    <span class="alpha-lang-glyph-badge">${esc(glyph)}</span>
                </div>
                <div class="alpha-tile-name">${esc(l.name)}</div>
                <div class="alpha-tile-sub">${esc(l.meta)}</div>
                <span class="alpha-tile-cta">${isSel ? 'Selected ✓' : 'Open Roleplay &rarr;'}</span>
            </button>
            `;
        }).join('');
    }

    function updateConvLangButtonFlag(code) {
        const flagWrap = document.getElementById('cvLangFlag');
        if (!flagWrap) return;
        const icons = window.TalkVanceIcons;
        if (icons && typeof icons.renderFlag === 'function') {
            flagWrap.innerHTML = icons.renderFlag(code || 'en', 20);
        }
    }

    function renderConvLevelBento() {
        const el = document.getElementById('cvLevelBento');
        if (!el) return;
        const levels = getActiveLevels();
        el.innerHTML = levels.map(lvl => `
            <button type="button" class="tv-bento-card live ${lvl.code === activeFilter ? 'selected' : ''}" onclick="selectConvLevel('${esc(lvl.code)}')">
                <div class="tv-bento-top">
                    <span class="tv-lang-pill">${esc(lvl.pill)}</span>
                </div>
                <strong class="tv-bento-title">${esc(lvl.name)}</strong>
                <span class="tv-bento-meta">${esc(lvl.meta)}</span>
            </button>
        `).join('');
    }

    async function loadLanguageDataset(code) {
        if (datasetsByLang[code]) {
            dataset = datasetsByLang[code];
            return dataset;
        }
        const grid = document.getElementById('convScenarioGrid');
        if (grid) {
            const langObj = ROLEPLAY_LANGUAGES.find(l => l.code === code) || ROLEPLAY_LANGUAGES[0];
            grid.innerHTML = window.TalkVanceUI
                ? window.TalkVanceUI.skeletonCards(6)
                : `<div class="gm-empty-state" style="grid-column:1/-1;padding:32px;">Loading ${esc(langObj.name)} scenarios...</div>`;
        }
        const url = IS_NETLIFY
            ? `/data/conversations_${encodeURIComponent(code)}.json?v=${DATA_VER}`
            : `/api/conversations/${encodeURIComponent(code)}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const parsed = await res.json();
        datasetsByLang[code] = parsed;
        dataset = parsed;
        return parsed;
    }

    window.toggleConvLangPicker = function () {
        const langDrawer = document.getElementById('cvLangDrawer');
        const lvlDrawer = document.getElementById('cvLevelDrawer');
        const langBtn = document.getElementById('cvLangToggleBtn');
        const lvlBtn = document.getElementById('cvLevelToggleBtn');
        if (!langDrawer) return;
        const willOpen = langDrawer.classList.contains('hidden');
        langDrawer.classList.toggle('hidden', !willOpen);
        if (lvlDrawer) lvlDrawer.classList.add('hidden');
        if (langBtn) langBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        if (lvlBtn) lvlBtn.setAttribute('aria-expanded', 'false');
        if (willOpen) renderConvLangBento();
    };

    window.toggleConvLevelPicker = function () {
        const langDrawer = document.getElementById('cvLangDrawer');
        const lvlDrawer = document.getElementById('cvLevelDrawer');
        const langBtn = document.getElementById('cvLangToggleBtn');
        const lvlBtn = document.getElementById('cvLevelToggleBtn');
        if (!lvlDrawer) return;
        const willOpen = lvlDrawer.classList.contains('hidden');
        lvlDrawer.classList.toggle('hidden', !willOpen);
        if (langDrawer) langDrawer.classList.add('hidden');
        if (lvlBtn) lvlBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
        if (willOpen) renderConvLevelBento();
    };

    window.selectConvLanguage = async function (code) {
        const langObj = ROLEPLAY_LANGUAGES.find(l => l.code === code);
        if (!langObj) return;
        activeLang = code;
        activeFilter = 'ALL';
        const lbl = document.getElementById('cvLangLabel');
        if (lbl) lbl.textContent = langObj.name;
        updateConvLangButtonFlag(code);
        const lvlLbl = document.getElementById('cvLevelLabel');
        if (lvlLbl) lvlLbl.textContent = 'All Levels';
        const langDrawer = document.getElementById('cvLangDrawer');
        const langBtn = document.getElementById('cvLangToggleBtn');
        if (langDrawer) langDrawer.classList.add('hidden');
        if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
        renderConvLangBento();
        try {
            const langLoader = (window.TalkVanceAudio && typeof window.TalkVanceAudio.startLangLoader === 'function')
                ? window.TalkVanceAudio.startLangLoader(code, { mascot: 'romeo', label: langObj.name })
                : null;
            await loadLanguageDataset(code);
            renderConvLevelBento();
            filterConvLevel('ALL');
            const firstPrompt = dataset && dataset.scenarios && dataset.scenarios[0] && dataset.scenarios[0].turns && dataset.scenarios[0].turns[0]
                ? dataset.scenarios[0].turns[0].partner
                : '';
            if (langLoader && window.TalkVanceAudio) {
                const warmP = firstPrompt
                    ? window.TalkVanceAudio.preloadText(firstPrompt, code, 2800)
                    : Promise.resolve(null);
                langLoader.waitFor(warmP);
            }
        } catch (err) {
            console.error('Failed to load language pack:', code, err);
            const grid = document.getElementById('convScenarioGrid');
            if (grid) grid.innerHTML = `<div class="gm-empty-state" style="grid-column:1/-1;">Could not load ${esc(langObj.name)} scenarios. Please try again.</div>`;
        }
    };

    window.selectConvLevel = function (level) {
        const levels = getActiveLevels();
        const lvlObj = levels.find(l => l.code === level) || levels[0];
        const lbl = document.getElementById('cvLevelLabel');
        if (lbl) lbl.textContent = lvlObj.name;
        const lvlDrawer = document.getElementById('cvLevelDrawer');
        const lvlBtn = document.getElementById('cvLevelToggleBtn');
        if (lvlDrawer) lvlDrawer.classList.add('hidden');
        if (lvlBtn) lvlBtn.setAttribute('aria-expanded', 'false');
        filterConvLevel(level);
    };

    async function initConversationsApp() {
        updateConvLangButtonFlag(activeLang);
        renderConvLangBento();
        try {
            await loadLanguageDataset(activeLang);
            renderConvLevelBento();
        } catch (err) {
            console.error('Failed to load conversations dataset:', err);
            const grid = document.getElementById('convScenarioGrid');
            if (grid) grid.innerHTML = `<div class="gm-empty-state">Could not load scenarios. Please refresh.</div>`;
            return;
        }
        filterConvLevel('ALL');
    }

    window.filterConvLevel = function (level) {
        activeFilter = level || 'ALL';
        const grid = document.getElementById('convScenarioGrid');
        if (!grid || !dataset) return;

        const progress = loadProgress();
        const allScenarios = dataset.scenarios || [];
        const filtered = activeFilter === 'ALL' ? allScenarios : allScenarios.filter(s => s.level === activeFilter);

        grid.innerHTML = filtered.map(sc => {
            const p = getScenarioProgress(progress, sc.id);
            const lvlSlug = String(sc.level || '').toLowerCase().replace(/\s+/g, '-');
            const statusPill = p && p.completed
                ? `<span class="gm-mod-score done">✓ Best ${p.best}%</span>`
                : `<span class="gm-mod-score">${sc.questions.length} Qs</span>`;
            const targetBrief = esc(sc.target_response.split('(')[0].trim());
            return `
                <article class="cv-scenario-card" onclick="openConversationScenario('${esc(sc.id)}')" tabindex="0" role="button" onkeydown="if(event.key==='Enter'||event.key===' ')openConversationScenario('${esc(sc.id)}')">
                    <div class="cv-card-top">
                        ${renderAvatarSvg(sc, 40)}
                        <div class="cv-card-badges">
                            <span class="cv-lvl-badge cv-lvl-${esc(lvlSlug)}">${esc(sc.level)}</span>
                            <span class="cv-cat-badge">${esc(sc.category)}</span>
                        </div>
                        ${statusPill}
                    </div>
                    <h3 class="cv-card-title">${esc(sc.title)}</h3>
                    <div class="cv-card-persona"><strong>${esc(sc.persona_name)}</strong> &bull; ${esc(sc.persona_role)}</div>
                    <div class="cv-card-footer">
                        <span class="cv-card-meta">${targetBrief}</span>
                        <span class="gm-start-cta">${p && p.completed ? 'Practice Again' : 'Start'} <span class="tv-arrow-slide" aria-hidden="true">&#8594;</span></span>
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
        document.getElementById('romeoRoleplayBanner')?.classList.add('hidden');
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

        // Populate cheat sheet chips (speaker plays full phrase, tapping any word translates & speaks that word!)
        const chipsWrap = document.getElementById('cvCheatChips');
        if (chipsWrap) {
            chipsWrap.innerHTML = (sc.cheat_sheet || []).map(phrase => {
                const phraseHtml = window.TalkVanceWordTap
                    ? window.TalkVanceWordTap.renderHtml(phrase, activeLang)
                    : esc(phrase);
                return `
                    <div class="cv-cheat-chip" title="Tap speaker for full phrase, or tap any word to translate">
                        <button type="button" class="cv-chip-play-btn" onclick="playConvPhrase(${JSON.stringify(phrase).replace(/"/g, '&quot;')})" aria-label="Listen to full phrase">
                            <svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                        </button>
                        <span class="cv-chip-words">${phraseHtml}</span>
                    </div>
                `;
            }).join('');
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
        document.getElementById('romeoRoleplayBanner')?.classList.remove('hidden');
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
        if (btn) {
            btn.classList.add('is-audio-playing');
            btn.innerHTML = '<span class="tv-eq-bars" aria-hidden="true"><span></span><span></span><span></span><span></span></span> Speaking...';
        }
        playTts(q, partnerSpeed, () => {
            if (btn) {
                btn.classList.remove('is-audio-playing');
                btn.innerHTML = '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg> Listen Again';
            }
        });
    };

    function renderTurnStepper() {
        const wrap = document.getElementById('cvTurnStepper');
        if (!wrap || !activeScenario) return;
        const dev = isDevUnlocked();
        wrap.innerHTML = activeScenario.questions.map((_, idx) => {
            const done = Boolean(turnResults[idx]);
            const active = idx === currentTurnIndex;
            const cls = `cv-step-dot ${active ? 'active' : ''} ${done ? 'done' : ''} ${dev ? 'dev-clickable' : ''}`;
            return dev
                ? `<button type="button" class="${cls}" title="Dev: Jump to Q${idx + 1}" onclick="devJumpConvTurn(${idx})">Q${idx + 1}</button>`
                : `<span class="${cls}" title="Question ${idx + 1}">Q${idx + 1}</span>`;
        }).join('');
        renderConvDevSkipBar();
    }

    function renderConvDevSkipBar() {
        const bar = document.getElementById('cvDevSkipBar');
        if (!bar) return;
        if (!isDevUnlocked() || !activeScenario) {
            bar.classList.add('hidden');
            bar.innerHTML = '';
            return;
        }
        const total = activeScenario.questions.length;
        bar.classList.remove('hidden');
        bar.innerHTML = `
            <span class="tv-dev-tag">${SVG_DEV_KEY} Dev Mode Roleplay Skip</span>
            <button type="button" class="tv-dev-skip-btn" onclick="devSkipConvTurn()">${currentTurnIndex < total - 1 ? `Skip Q${currentTurnIndex + 1} → Q${currentTurnIndex + 2}` : 'Skip Final Turn → Summary'}</button>
            <button type="button" class="tv-dev-skip-btn primary" onclick="devJumpConvSummary()">Jump to Summary →</button>
        `;
    }

    window.devJumpConvTurn = function (idx) {
        if (!isDevUnlocked() || !activeScenario) return;
        if (idx < 0 || idx >= activeScenario.questions.length) return;
        currentTurnIndex = idx;
        renderTurn();
    };

    window.devSkipConvTurn = function () {
        if (!isDevUnlocked() || !activeScenario) return;
        const sc = activeScenario;
        if (!turnResults[currentTurnIndex]) {
            const fallback = (sc.cheat_sheet && sc.cheat_sheet[currentTurnIndex]) || (sc.cheat_sheet && sc.cheat_sheet[0]) || 'Dev skipped response.';
            turnResults[currentTurnIndex] = {
                question: sc.questions[currentTurnIndex],
                transcript: fallback,
                wpm: 120,
                durationSec: 4,
                relevant: 'yes',
                relevance_note: 'Skipped in Developer Mode.',
                score: 95,
                encouragement: 'Skipped in Developer Mode.',
                improvements: [],
                natural_rewrite: fallback,
                attempts: 1,
                audioUrl: null,
            };
        }
        window.advanceConvTurn();
    };

    window.devJumpConvSummary = function () {
        if (!isDevUnlocked() || !activeScenario) return;
        const sc = activeScenario;
        sc.questions.forEach((q, idx) => {
            if (!turnResults[idx]) {
                const fallback = (sc.cheat_sheet && sc.cheat_sheet[idx % sc.cheat_sheet.length]) || 'Dev sample response.';
                turnResults[idx] = {
                    question: q,
                    transcript: fallback,
                    wpm: 120,
                    durationSec: 4,
                    relevant: 'yes',
                    relevance_note: 'Skipped in Developer Mode.',
                    score: 95,
                    encouragement: 'Skipped in Developer Mode.',
                    improvements: [],
                    natural_rewrite: fallback,
                    attempts: 1,
                    audioUrl: null,
                };
            }
        });
        showConversationSummary();
    };

    function updateRomeoLiveCoach(opts) {
        const box = document.getElementById('romeoLiveCoachBox');
        if (!box || !window.TalkVanceMascots || typeof window.TalkVanceMascots.romeoRoleplayAdvice !== 'function') return;
        const r = window.TalkVanceMascots.romeoRoleplayAdvice(opts);
        box.innerHTML = window.TalkVanceMascots.renderCoachCard('romeo', {
            variant: 'banner',
            size: 'md',
            animated: true,
            badge: r.badge,
            title: r.title,
            message: r.message,
            tip: r.tip,
        });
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
        if (avatarSlot) {
            avatarSlot.className = 'cv-partner-avatar';
            avatarSlot.innerHTML = renderAvatarSvg(sc, 52);
        }
        if (nameEl) nameEl.innerText = sc.persona_name;
        if (roleEl) roleEl.innerText = sc.persona_role;
        if (qTextEl) {
            qTextEl.innerHTML = window.TalkVanceWordTap
                ? window.TalkVanceWordTap.renderHtml(q, activeLang)
                : esc(q);
        }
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

        // If already answered on this turn, render its assessment; else hide assessment and show Romeo's live pre-turn cue
        const prev = turnResults[currentTurnIndex];
        const assessCard = document.getElementById('cvAssessmentCard');
        const nextBtn = document.getElementById('cvNextTurnBtn');
        if (prev) {
            renderAssessmentCard(prev);
        } else {
            if (assessCard) assessCard.classList.add('hidden');
            if (nextBtn) {
                nextBtn.disabled = !isDevUnlocked();
                nextBtn.innerText = currentTurnIndex === total - 1
                    ? 'Finish & View Summary →'
                    : `Next Question (Q${currentTurnIndex + 2}) →`;
            }
            updateRomeoLiveCoach({
                phase: 'prompt',
                turnIndex: currentTurnIndex,
                totalTurns: total,
                partnerName: sc.persona_name,
                partnerRole: sc.persona_role,
                scenarioTitle: sc.title,
                level: sc.level,
                goal: sc.goal,
                question: q,
            });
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
            if (statusEl) statusEl.innerText = 'Microphone blocked, allow mic access or use Type Reply below.';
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
        const nativeLang = (window.TalkVanceDualTrans && window.TalkVanceDualTrans.getNativeLang()) || 'en';
        let raw;
        if (IS_NETLIFY && window.TalkVanceEngine && typeof window.TalkVanceEngine.transcribeAudio === 'function') {
            raw = await window.TalkVanceEngine.transcribeAudio(blob, activeLang, 'fast', {
                dualDetect: true,
                nativeLang,
            });
        } else {
            const b64 = await blobToBase64(blob);
            const res = await fetch('/api/transcribe_grammar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    base64Audio: b64,
                    language: activeLang,
                    native_lang: nativeLang,
                    dual_detect: true,
                }),
            });
            raw = await res.json();
        }
        const text = String(raw?.text || '').trim();
        const detectedLang = String(raw?.detected_language || activeLang).toLowerCase().trim();
        let englishTrans = String(raw?.english_translation || '').trim();
        if (text && !englishTrans && detectedLang !== 'en' && window.TalkVanceDualTrans) {
            englishTrans = await window.TalkVanceDualTrans.fetchEnglish(text, detectedLang);
        }
        return { text, detected_language: detectedLang, english_translation: englishTrans };
    }

    async function handleConvRecordingStop() {
        const durationSec = Math.max(0.8, (Date.now() - recStartTime) / 1000);
        const blob = new Blob(audioChunks, { type: audioChunks[0]?.type || 'audio/webm' });
        const statusEl = document.getElementById('cvMicStatus');
        const waveWrap = document.getElementById('cvWaveWrap');
        if (waveWrap) waveWrap.classList.add('hidden');

        if (blob.size < 250) {
            if (statusEl) statusEl.innerText = 'Recording was too short, tap the mic and speak clearly.';
            return;
        }

        if (lastRecordingUrl) {
            try { URL.revokeObjectURL(lastRecordingUrl); } catch (e) {}
        }
        lastRecordingUrl = URL.createObjectURL(blob);

        try {
            let audioFields = {};
            const encodeP = (blob.size >= 250 && blob.size <= 3500000)
                ? blobToBase64(blob).then((dataUrl) => {
                    const rawB64 = String(dataUrl || '').includes(',') ? String(dataUrl).split(',')[1] : String(dataUrl || '');
                    if (rawB64.length > 200) {
                        audioFields = {
                            audio_base64: rawB64,
                            audio_mime: (blob.type || 'audio/webm').split(';')[0].trim() || 'audio/webm',
                        };
                    }
                }).catch(() => {})
                : Promise.resolve();
            const [asr] = await Promise.all([transcribeAudioBlob(blob), encodeP]);
            const transcript = asr.text;
            if (!transcript) {
                if (statusEl) statusEl.innerText = 'No clear speech heard. Please tap the mic and try again.';
                return;
            }
            const wordCount = transcript.split(/\s+/).filter(Boolean).length;
            const wpm = durationSec >= 1.2 ? Math.round((wordCount / durationSec) * 60) : 0;
            await assessLearnerAnswer(transcript, {
                wpm,
                durationSec,
                audioUrl: lastRecordingUrl,
                detected_language: asr.detected_language,
                english_translation: asr.english_translation,
                ...audioFields,
            });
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
        let englishTrans = '';
        if (activeLang !== 'en' && window.TalkVanceDualTrans) {
            englishTrans = await window.TalkVanceDualTrans.fetchEnglish(text, 'auto');
        }
        await assessLearnerAnswer(text, {
            wpm: 0,
            durationSec: 0,
            audioUrl: null,
            detected_language: '',
            english_translation: englishTrans,
        });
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

        const langObj = ROLEPLAY_LANGUAGES.find(l => l.code === activeLang) || ROLEPLAY_LANGUAGES[0];

        let result;
        try {
            const res = await fetch('/api/assess-conversation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    mode: 'turn',
                    language: activeLang,
                    language_name: langObj.name,
                    detected_language: meta.detected_language || '',
                    level: sc.level,
                    scenario_title: sc.title,
                    goal: sc.goal || '',
                    persona_role: `${sc.persona_name} (${sc.persona_role})`,
                    turn_index: currentTurnIndex + 1,
                    question: q,
                    cheat_sheet: Array.isArray(sc.cheat_sheet) ? sc.cheat_sheet : [],
                    ai_focus: sc.ai_focus,
                    sample_rewrite: sc.sample_rewrite,
                    transcript,
                    ...(meta.audio_base64 ? { audio_base64: meta.audio_base64, audio_mime: meta.audio_mime || 'audio/webm' } : {}),
                }),
            });
            result = await res.json();
        } catch (err) {
            result = {
                relevant: 'partial',
                relevance_note: 'Could not reach grading service. Review the suggested phrasing below.',
                score: 50,
                encouragement: 'Your reply was captured, check that it directly answers the question.',
                improvements: [{ label: 'Point A', tip: sc.goal || 'Make sure your reply directly answers the question.' }],
                natural_rewrite: (Array.isArray(sc.cheat_sheet) && sc.cheat_sheet[0]) || sc.sample_rewrite || '',
                ai_used: false,
            };
        }

        const turnData = {
            question: q,
            transcript,
            detected_language: meta.detected_language || activeLang,
            english_translation: meta.english_translation || '',
            wpm: meta.wpm || 0,
            durationSec: meta.durationSec || 0,
            audioUrl: meta.audioUrl || null,
            relevant: result.relevant || 'yes',
            relevance_note: result.relevance_note || '',
            score: typeof result.score === 'number' ? result.score : 60,
            encouragement: result.encouragement || 'Good attempt!',
            proposed_fix: result.proposed_fix || '',
            proposed_explanation: result.proposed_explanation || '',
            pronunciation_note: result.pronunciation_note || '',
            multimodal_audio: Boolean(result.multimodal_audio),
            improvements: Array.isArray(result.improvements) ? result.improvements : [],
            natural_rewrite: result.natural_rewrite || '',
            attempts: currentAttempts,
        };

        turnResults[currentTurnIndex] = turnData;
        if (window.TalkVanceSFX) {
            if (turnData.relevant === 'no') window.TalkVanceSFX.playRetry();
            else window.TalkVanceSFX.playByScore(turnData.score);
        }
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
            : (data.relevant === 'yes'
                ? `<div class="cv-perfect-note"><svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> Natural, polite, and right on target for ${esc(activeScenario.level)}!</div>`
                : '');

        const offTopicHint = (data.relevant === 'no' && data.attempts < 2)
            ? `<div class="cv-offtopic-warn"><svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg> Your reply didn't match the question yet. Tap <strong>Try Again</strong> to answer what ${esc(activeScenario.persona_name)} asked!</div>`
            : '';

        const dualTransHtml = window.TalkVanceDualTrans
            ? window.TalkVanceDualTrans.renderHtml({
                text: data.transcript,
                targetLang: activeLang,
                detectedLang: data.detected_language || activeLang,
                englishTranslation: data.english_translation || '',
            })
            : '';

        const rewriteEsc = JSON.stringify(data.natural_rewrite || '').replace(/"/g, '&quot;');
        const propEsc = JSON.stringify(data.proposed_fix || '').replace(/"/g, '&quot;');
        const rewriteHeading = data.relevant === 'no' ? 'Suggested On-Topic Reply' : 'Natural Native Version';
        const showProposedCard = Boolean(
            data.relevant !== 'no' &&
            data.proposed_fix &&
            data.proposed_fix.toLowerCase() !== String(data.transcript || '').toLowerCase()
        );
        const proposedHtml = showProposedCard ? `
            <div class="tv-proposed-card">
                <div class="tv-proposed-head">
                    <span class="tv-proposed-badge">Proposed Fix (Partial Credit Awarded)</span>
                    <button type="button" class="cv-mini-btn hear-btn" onclick="playConvPhrase(${propEsc})"><svg class="tv-ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg> Hear Proposed</button>
                </div>
                <div class="tv-proposed-text">&ldquo;${window.TalkVanceWordTap ? window.TalkVanceWordTap.renderHtml(data.proposed_fix, activeLang) : esc(data.proposed_fix)}&rdquo;</div>
                ${data.proposed_explanation ? `<div class="tv-proposed-exp"><strong>Explanation:</strong> ${esc(data.proposed_explanation)}</div>` : ''}
            </div>
        ` : '';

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
                ${dualTransHtml}
                ${data.relevance_note ? `<div class="cv-rel-note">${esc(data.relevance_note)}</div>` : ''}
            </div>

            ${window.TalkVanceFeedbackBoxes ? window.TalkVanceFeedbackBoxes.render(data.feedback_boxes || {
                relevancy: { status: data.relevant === 'no' ? 'off_topic' : (data.relevant === 'partial' ? 'partial' : 'good'), text: data.relevance_note || data.encouragement || '' },
                grammar: { text: data.proposed_explanation || ((data.improvements && data.improvements[0] && data.improvements[0].tip) || 'Clean conversational grammar.') },
                pronunciation: { text: data.pronunciation_note || 'Keep natural stress and conversational intonation throughout your sentence.' },
                suggestion: { text: data.proposed_fix || data.natural_rewrite || '', is_improved_answer: data.relevant !== 'no' },
            }, { section: 'conversations', lang: activeLang }) : ''}

            ${proposedHtml}

            <div class="cv-coach-body">
                <p class="cv-encouragement">${esc(data.encouragement)}</p>
                ${data.pronunciation_note ? `<div class="cv-imp-item" style="margin-bottom:8px;"><span class="cv-imp-label">Vocal Delivery${data.multimodal_audio ? ' &bull; Direct Audio' : ''}</span><span class="cv-imp-tip">${esc(data.pronunciation_note)}</span></div>` : ''}
                ${impHtml}
                ${offTopicHint}
            </div>

            ${data.natural_rewrite && (!showProposedCard || data.natural_rewrite.toLowerCase() !== data.proposed_fix.toLowerCase()) ? `
                <div class="cv-rewrite-box">
                    <div class="cv-rewrite-head">
                        <span class="gm-box-label"><svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/></svg> ${rewriteHeading}</span>
                        <button type="button" class="cv-mini-btn hear-btn" onclick="playConvPhrase(${rewriteEsc})"><svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg> Hear Native</button>
                    </div>
                    <div class="cv-rewrite-text">“${window.TalkVanceWordTap ? window.TalkVanceWordTap.renderHtml(data.natural_rewrite, activeLang) : esc(data.natural_rewrite)}”</div>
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

        // Romeo reacts live from the bottom of the stage!
        updateRomeoLiveCoach({
            phase: 'feedback',
            turnIndex: currentTurnIndex,
            totalTurns: activeScenario.questions.length,
            partnerName: activeScenario.persona_name,
            score: data.score,
            relevant: data.relevant,
            transcript: data.transcript,
            proposed_fix: data.proposed_fix,
            natural_rewrite: data.natural_rewrite,
            improvements: data.improvements,
            isLast,
        });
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
        if (activeScenario) {
            updateRomeoLiveCoach({
                phase: 'retry',
                turnIndex: currentTurnIndex,
                totalTurns: activeScenario.questions.length,
                partnerName: activeScenario.persona_name,
                goal: activeScenario.goal,
            });
        }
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
                ? `Solid Roleplay: Great Progress!`
                : `Good Warm-Up! Let's Polish Your Phrasing.`;
        }
        if (relVal) relVal.innerText = `${relScore}%`;
        if (relBar) relBar.style.width = `${relScore}%`;
        if (natVal) natVal.innerText = `${avgScore}%`;
        if (natBar) natBar.style.width = `${avgScore}%`;

        if (overallEl) {
            overallEl.innerHTML = window.TalkVanceUI
                ? window.TalkVanceUI.spinner('Generating your personalized conversation summary...')
                : 'Generating your personalized conversation summary...';
        }
        if (strengthsEl) strengthsEl.innerHTML = '<li>Analyzing your responses...</li>';
        if (impsEl) impsEl.innerHTML = '<li>Gathering top improvement points...</li>';

        const sumRomeoBox = document.getElementById('romeoSummaryCoachBox');
        if (sumRomeoBox && window.TalkVanceMascots && typeof window.TalkVanceMascots.romeoRoleplayAdvice === 'function') {
            const rs = window.TalkVanceMascots.romeoRoleplayAdvice({
                phase: 'summary',
                score: avgScore,
                totalTurns: sc.questions.length,
                partnerName: sc.persona_name,
                scenarioTitle: sc.title,
            });
            sumRomeoBox.innerHTML = window.TalkVanceMascots.renderCoachCard('romeo', {
                variant: 'banner',
                size: 'md',
                animated: true,
                badge: rs.badge,
                title: rs.title,
                message: rs.message,
                tip: rs.tip,
            });
        }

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
        const langObjSum = ROLEPLAY_LANGUAGES.find(l => l.code === activeLang) || ROLEPLAY_LANGUAGES[0];
        try {
            const res = await fetch('/api/assess-conversation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    mode: 'summary',
                    language: activeLang,
                    language_name: langObjSum.name,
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

    window.addEventListener('talkvance:access-changed', () => {
        try {
            updateConvDevButtonUI();
            if (activeScenario) renderTurn();
        } catch (_) {}
    });

    window.addEventListener('talkvance:cloud-synced', () => {
        try {
            if (typeof renderScenarioGrid === 'function' && dataset) renderScenarioGrid();
        } catch (_) {}
    });

    document.addEventListener('DOMContentLoaded', () => {
        updateConvDevButtonUI();
        initConversationsApp();
    });
})();
