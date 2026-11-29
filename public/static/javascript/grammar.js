/**
 * TalkVance — Implementative Grammar 6-Slide Interactive Speaking Studio
 * Supports ALL 6 CEFR Levels: A1–C2 (61 Micro-Teaching Speaking Modules)
 * Includes Developer Unlock Code (3333) with one-click Re-lock toggle.
 * Works seamlessly on both Netlify Always-On (Groq Whisper + Llama) and Local Flask.
 */
(function () {
    'use strict';

    const IS_NETLIFY = typeof window.TalkVanceEngine !== 'undefined';
    const PROGRESS_KEY = 'talkvance_grammar_progress_v2';
    const L1_KEY = 'talkvance_grammar_l1';
    const DEV_UNLOCK_KEY = 'talkvance_dev_unlock';
    const DEV_SECRET_CODE = '3333';
    const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

    const curricula = {}; // { A1: {...}, A2: {...}, ... }
    let activeLevel = 'A1';
    let selectedL1 = localStorage.getItem(L1_KEY) || 'id';
    let activeModule = null;
    let currentStep = 1; // 1..6
    let maxUnlockedStep = 1; // Strictly sequential turn-by-turn progression (1 -> 6), bypassed when dev code 3333 active
    let lockToastTimer = null;

    function isDevUnlocked() {
        try { return localStorage.getItem(DEV_UNLOCK_KEY) === DEV_SECRET_CODE; } catch (e) { return false; }
    }

    // Per-lesson runtime state
    let step3Index = 0;
    let step3Scores = [null, null, null];
    let step3Speed = 1.0;

    let step4Index = 0;
    let step4Scores = [null, null, null, null, null];
    let step4Attempts = [0, 0, 0, 0, 0];
    let step4HintUsed = [false, false, false, false, false];
    let step4Spoken = [];

    let step5Index = 0;
    let step5Scores = [null, null, null];
    let step5Attempts = [0, 0, 0];
    let step5Sentences = [];

    // Audio & Mic state
    let activeAudio = null;
    const preloadedBlobs = new Map();
    let mediaStream = null;
    let mediaRecorder = null;
    let audioChunks = [];
    let isRecording = false;
    let recordingContextStep = null;

    // -------------------------------------------------------------------------
    // Helpers
    // -------------------------------------------------------------------------
    function esc(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function loadProgress() {
        try {
            return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}');
        } catch (e) {
            return {};
        }
    }

    function saveModuleProgress(modId, totalScore) {
        const prog = loadProgress();
        const prev = prog[modId] || { best: 0, attempts: 0 };
        prog[modId] = {
            best: Math.max(prev.best || 0, totalScore),
            last: totalScore,
            attempts: (prev.attempts || 0) + 1,
            completed: true,
        };
        try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(prog)); } catch (e) {}
    }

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
                    if (preloadedBlobs.size >= 30) {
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
        window._activeGrammarUtter = u;
        let done = false;
        const finish = () => { if (!done) { done = true; if (onEnd) onEnd(); } };
        u.onend = finish;
        u.onerror = finish;
        synth.speak(u);
    }

    function playGrammarAudio(text, rate = 1.0, onEnd = null) {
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

    function renderTokenHtml(tok, isFormula = false) {
        if (tok.role === 'op') {
            return `<span class="gm-op">${esc(tok.text)}</span>`;
        }
        const cls = isFormula ? `gm-block gm-role-${tok.role}` : `gm-word gm-role-${tok.role}${tok.highlight ? ' gm-highlight' : ''}`;
        const badge = tok.badge ? `<sup class="gm-vbadge">${esc(tok.badge)}</sup>` : '';
        return `<span class="${cls}">${esc(tok.text)}${badge}</span>`;
    }

    function renderFormulaRows(formulas) {
        return (formulas || []).map(f => `
            <div class="gm-formula-row">
                <span class="gm-formula-label">${esc(f.label)}</span>
                <div class="gm-formula-blocks">
                    ${(f.tokens || []).map(tok => renderTokenHtml(tok, true)).join('')}
                </div>
            </div>
        `).join('');
    }

    function renderLegendStrip(compact = false) {
        const cur = curricula[activeLevel] || curricula.A1;
        const legend = (cur && cur.color_legend) || [];
        return `
            <div class="gm-legend-grid ${compact ? 'compact' : ''}">
                ${legend.map(item => `
                    <div class="gm-legend-item">
                        <span class="gm-block gm-role-${item.role}">${esc(item.label)}${item.badge ? `<sup class="gm-vbadge">${esc(item.badge)}</sup>` : ''}</span>
                        ${compact ? '' : `<span class="gm-legend-ex">${esc(item.examples)}</span>`}
                    </div>
                `).join('')}
            </div>
        `;
    }

    async function loadLevelData(level) {
        const key = String(level || 'A1').toUpperCase();
        if (curricula[key]) return curricula[key];
        const lower = key.toLowerCase();
        const dataUrl = IS_NETLIFY ? `/data/grammar_${lower}.json` : `/api/grammar/${lower}`;
        const res = await fetch(dataUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        curricula[key] = json;
        return json;
    }

    function getAllLoadedModulesOrdered() {
        const all = [];
        LEVELS.forEach(lvl => {
            if (curricula[lvl] && Array.isArray(curricula[lvl].modules)) {
                all.push(...curricula[lvl].modules);
            }
        });
        return all;
    }

    function updateDevUnlockButtonUI() {
        const btn = document.getElementById('gmDevUnlockBtn');
        if (!btn) return;
        const unlocked = isDevUnlocked();
        const SVG_KEY = '<svg class="tv-ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>';
        const SVG_LOCK = '<svg class="tv-ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
        if (unlocked) {
            btn.classList.add('unlocked');
            btn.innerHTML = `${SVG_LOCK} <span>Dev Unlocked · Re-lock</span>`;
            btn.title = 'Developer unlock active (all 61 modules & steps open). Click to re-lock.';
        } else {
            btn.classList.remove('unlocked');
            btn.innerHTML = `${SVG_KEY}`;
            btn.title = 'Developer Test Unlock';
        }
    }

    window.handleDevUnlockClick = function () {
        if (isDevUnlocked()) {
            try { localStorage.removeItem(DEV_UNLOCK_KEY); } catch (e) {}
            updateDevUnlockButtonUI();
            showGrammarLockToast('Developer unlock cleared — normal sequential locking restored.');
            if (activeModule) {
                maxUnlockedStep = currentStep;
                goToGrammarStep(currentStep, false);
            } else {
                selectGrammarLevel(activeLevel);
            }
            return;
        }
        const modal = document.getElementById('gmDevCodeModal');
        const input = document.getElementById('gmDevCodeInput');
        const errEl = document.getElementById('gmDevCodeErr');
        if (modal) {
            modal.classList.remove('hidden');
            if (errEl) errEl.classList.add('hidden');
            if (input) {
                input.value = '';
                setTimeout(() => input.focus(), 50);
            }
        }
    };

    window.closeDevCodeModal = function () {
        const modal = document.getElementById('gmDevCodeModal');
        if (modal) modal.classList.add('hidden');
    };

    window.submitDevCode = function (ev) {
        if (ev) ev.preventDefault();
        const input = document.getElementById('gmDevCodeInput');
        const errEl = document.getElementById('gmDevCodeErr');
        const val = String((input && input.value) || '').trim();
        if (val === DEV_SECRET_CODE) {
            try { localStorage.setItem(DEV_UNLOCK_KEY, DEV_SECRET_CODE); } catch (e) {}
            window.closeDevCodeModal();
            updateDevUnlockButtonUI();
            showGrammarLockToast('Developer Mode Active: All 61 modules (A1–C2) & all 6 steps unlocked!');
            if (activeModule) {
                maxUnlockedStep = 6;
                goToGrammarStep(currentStep, false);
            } else {
                selectGrammarLevel(activeLevel);
            }
        } else {
            if (errEl) {
                errEl.textContent = 'Incorrect code. Please try again.';
                errEl.classList.remove('hidden');
            }
        }
    };

    // -------------------------------------------------------------------------
    // Curriculum Hub (All 6 CEFR Levels A1–C2 • 61 Micro-Modules)
    // -------------------------------------------------------------------------
    async function initGrammarApp() {
        updateDevUnlockButtonUI();
        try {
            await loadLevelData('A1');
        } catch (err) {
            console.error('Failed to load grammar A1 curriculum:', err);
            const hub = document.getElementById('grammarModuleGrid');
            if (hub) hub.innerHTML = `<div class="gm-empty-state">Could not load grammar curriculum. Please refresh.</div>`;
            return;
        }

        populateL1Selectors();
        selectGrammarLevel('A1');

        // Silently warm-cache A2–C2 metadata in background so cross-level unlock checks are instant
        Promise.all(LEVELS.slice(1).map(l => loadLevelData(l).catch(() => null))).then(() => {
            if (!activeModule) selectGrammarLevel(activeLevel);
        });
    }

    function populateL1Selectors() {
        const cur = curricula[activeLevel] || curricula.A1;
        const opts = (cur && cur.l1_options) || [{ code: 'id', label: '[ID] Indonesian' }, { code: 'tr', label: '[TR] Turkish' }];
        const html = opts.map(o => `<option value="${o.code}" ${o.code === selectedL1 ? 'selected' : ''}>${esc(o.label)}</option>`).join('');
        ['hubL1Select', 'step4L1Select'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.innerHTML = html;
        });
    }

    window.changeGrammarL1 = function (code) {
        selectedL1 = code || 'id';
        try { localStorage.setItem(L1_KEY, selectedL1); } catch (e) {}
        ['hubL1Select', 'step4L1Select'].forEach(id => {
            const el = document.getElementById(id);
            if (el && el.value !== selectedL1) el.value = selectedL1;
        });
        if (activeModule && currentStep === 4) {
            renderStep4Prompt();
        }
    };

    function isGlobalModuleUnlocked(mod, prog) {
        if (isDevUnlocked()) return true;
        if (!mod || mod.number <= 1) return true;
        const prevNum = mod.number - 1;
        const allMods = getAllLoadedModulesOrdered();
        const prevMod = allMods.find(m => m.number === prevNum);
        if (prevMod && prog[prevMod.id] && prog[prevMod.id].completed) return true;
        // Also check direct id lookup if previous level wasn't loaded yet
        for (const lvl of LEVELS) {
            const candidateId = `${lvl.toLowerCase()}_m${prevNum}`;
            if (prog[candidateId] && prog[candidateId].completed) return true;
        }
        return false;
    }

    window.selectGrammarLevel = async function (level) {
        activeLevel = String(level || 'A1').toUpperCase();
        document.querySelectorAll('.gm-level-tab').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.level === activeLevel);
        });

        const grid = document.getElementById('grammarModuleGrid');
        const banner = document.getElementById('levelSummaryBanner');
        if (!grid) return;

        let cur = curricula[activeLevel];
        if (!cur) {
            grid.innerHTML = `<div class="gm-empty-state">Loading ${esc(activeLevel)} micro-modules...</div>`;
            try {
                cur = await loadLevelData(activeLevel);
            } catch (e) {
                grid.innerHTML = `<div class="gm-empty-state">Could not load ${esc(activeLevel)} curriculum. Please refresh.</div>`;
                return;
            }
        }

        const prog = loadProgress();
        const mods = (cur && cur.modules) || [];
        const completedCount = mods.filter(m => prog[m.id] && prog[m.id].completed).length;
        const devOpen = isDevUnlocked();
        const SVG_LOCK = '<svg class="tv-ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';

        if (banner) {
            const modeTag = devOpen ? 'Developer Test Mode (All 61 Modules Open)' : 'Sequential turn-by-turn mastery path';
            banner.innerHTML = `<strong>${esc(cur.level_title)}</strong> <span>${completedCount} / ${mods.length} modules completed &bull; ${modeTag}</span>`;
        }

        grid.innerHTML = mods.map((m) => {
            const p = prog[m.id];
            const unlocked = isGlobalModuleUnlocked(m, prog);
            const badge = p && p.completed
                ? `<span class="gm-mod-done">Best ${p.best}%</span>`
                : unlocked
                ? `<span class="gm-mod-tag">6 Guided Slides</span>`
                : `<span class="gm-mod-locked-pill">${SVG_LOCK} Locked</span>`;
            return `
                <article class="gm-module-card ${unlocked ? '' : 'locked'}" onclick="openGrammarModule('${m.id}', '${activeLevel}')" title="${unlocked ? esc(m.title) : `Complete Module ${m.number - 1} first to unlock`}">
                    <div class="gm-mod-top">
                        <span class="gm-mod-num">${esc(m.level)} • Module ${m.number}</span>
                        ${badge}
                    </div>
                    <h3 class="gm-mod-title">${esc(m.title)}</h3>
                    <p class="gm-mod-desc">${esc(m.short_desc)}</p>
                    <div class="gm-mod-footer">
                        <span class="gm-mod-cta">${!unlocked ? `Complete Module ${m.number - 1} to Unlock` : (p && p.completed ? 'Practice Again →' : 'Start Lesson →')}</span>
                    </div>
                </article>
            `;
        }).join('');
    };

    function showGrammarLockToast(msg) {
        let toast = document.getElementById('gmLockToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'gmLockToast';
            toast.className = 'gm-lock-toast';
            document.body.appendChild(toast);
        }
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(lockToastTimer);
        lockToastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
    }

    // -------------------------------------------------------------------------
    // Lesson Studio Open / Close & Sequential 6-Slide Navigation
    // -------------------------------------------------------------------------
    window.openGrammarModule = async function (moduleId, levelHint) {
        const lvl = String(levelHint || activeLevel || 'A1').toUpperCase();
        if (!curricula[lvl]) {
            try { await loadLevelData(lvl); } catch (e) { return; }
        }
        const cur = curricula[lvl];
        const mods = (cur && cur.modules) || [];
        let mod = mods.find(m => m.id === moduleId);
        if (!mod) {
            mod = getAllLoadedModulesOrdered().find(m => m.id === moduleId);
        }
        if (!mod) return;

        const prog = loadProgress();
        if (!isGlobalModuleUnlocked(mod, prog)) {
            showGrammarLockToast(`Complete Module ${mod.number - 1} first to unlock Module ${mod.number} (${mod.title}).`);
            return;
        }

        activeLevel = mod.level || lvl;
        activeModule = mod;
        currentStep = 1;
        maxUnlockedStep = isDevUnlocked() ? 6 : 1;

        step3Index = 0;
        step3Scores = (mod.read_aloud || [null, null, null]).map(() => null);
        step4Index = 0;
        step4Scores = (mod.guided_prompts || [null, null, null, null, null]).map(() => null);
        step4Attempts = step4Scores.map(() => 0);
        step4HintUsed = step4Scores.map(() => false);
        step4Spoken = [];
        step5Index = 0;
        step5Scores = [null, null, null];
        step5Attempts = [0, 0, 0];
        step5Sentences = [];

        document.getElementById('grammarHubView').classList.add('hidden');
        document.getElementById('grammarLessonView').classList.remove('hidden');

        document.getElementById('lessonBadgeText').innerText = `${mod.level || activeLevel} • Module ${mod.number}`;
        document.getElementById('lessonTitleText').innerText = mod.title;
        document.getElementById('lessonLegendDrawer').innerHTML = renderLegendStrip(false);
        document.getElementById('lessonLegendDrawer').classList.add('hidden');

        populateSlide1();
        populateSlide2();
        goToGrammarStep(1, true);

        // Preload first read-aloud audio silently
        if (mod.read_aloud && mod.read_aloud[0]) {
            preloadAudio(mod.read_aloud[0].text);
        }
    };

    window.exitGrammarLesson = function () {
        stopRecordingIfActive();
        if (activeAudio) { try { activeAudio.pause(); } catch (e) {} }
        activeModule = null;
        document.getElementById('grammarLessonView').classList.add('hidden');
        document.getElementById('grammarHubView').classList.remove('hidden');
        selectGrammarLevel(activeLevel);
    };

    window.toggleLessonLegend = function () {
        const d = document.getElementById('lessonLegendDrawer');
        if (d) d.classList.toggle('hidden');
    };

    window.goToGrammarStep = function (stepNum, unlockNext = false) {
        const target = Math.max(1, Math.min(6, stepNum));
        if (unlockNext && target > maxUnlockedStep) {
            maxUnlockedStep = target;
        }
        if (target > maxUnlockedStep) {
            showGrammarLockToast(`Complete Step ${maxUnlockedStep} first before moving to Step ${target}.`);
            return;
        }

        stopRecordingIfActive();
        currentStep = target;

        // Update 6-step sequential progress stepper (lock future steps)
        document.querySelectorAll('.gm-stepper-item').forEach(el => {
            const s = parseInt(el.dataset.step, 10);
            const isLocked = s > maxUnlockedStep;
            el.classList.toggle('active', s === currentStep);
            el.classList.toggle('done', s < maxUnlockedStep && s !== currentStep);
            el.classList.toggle('locked', isLocked);
            el.setAttribute('aria-disabled', isLocked ? 'true' : 'false');
        });

        // Show ONLY the active step's slide
        for (let i = 1; i <= 6; i++) {
            const slide = document.getElementById(`gmSlide${i}`);
            if (slide) {
                slide.classList.toggle('hidden', i !== currentStep);
            }
        }

        if (currentStep === 3) renderStep3Drill();
        if (currentStep === 4) renderStep4Prompt();
        if (currentStep === 5) renderStep5Challenge();
        if (currentStep === 6) renderStep6Summary();

        const lessonEl = document.getElementById('grammarLessonView');
        if (lessonEl) {
            lessonEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    // -------------------------------------------------------------------------
    // Slide 1: Rule Explanation & Visual Formulas
    // -------------------------------------------------------------------------
    function populateSlide1() {
        const mod = activeModule;
        document.getElementById('s1WhatItIs').innerText = mod.what_it_is;
        document.getElementById('s1Formulas').innerHTML = renderFormulaRows(mod.formulas);
        document.getElementById('s1Legend').innerHTML = renderLegendStrip(true);
        document.getElementById('s1WatchOut').innerText = mod.watch_out;
    }

    // -------------------------------------------------------------------------
    // Slide 2: Color-Coded Visual Examples & Side-by-Side Teaching
    // -------------------------------------------------------------------------
    function populateSlide2() {
        const mod = activeModule;
        const cueEl = document.getElementById('s2VisualCue');
        if (cueEl && mod.visual_cue) {
            cueEl.innerHTML = `
                <div class="gm-cue-title"><svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/></svg> ${esc(mod.visual_cue.title)}</div>
                <div class="gm-cue-diagram">${esc(mod.visual_cue.diagram)}</div>
            `;
        }

        const listEl = document.getElementById('s2ExamplesList');
        listEl.innerHTML = (mod.examples || []).map((ex, idx) => `
            <div class="gm-example-card">
                <div class="gm-example-top">
                    <div class="gm-example-tokens">
                        ${(ex.tokens || []).map(tok => renderTokenHtml(tok, false)).join(' ')}
                    </div>
                    <button type="button" class="gm-mini-speak-btn" onclick="speakGrammarExample(${idx})" title="Listen to example">
                        <svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg> Listen
                    </button>
                </div>
                <div class="gm-example-note">${esc(ex.note)}</div>
            </div>
        `).join('');

        const mis = mod.mistake || {};
        document.getElementById('s2MistakeWrong').innerText = mis.wrong || '';
        document.getElementById('s2MistakeRight').innerHTML = (mis.right_tokens || [])
            .map(tok => renderTokenHtml(tok, false))
            .join(' ');
    }

    window.speakGrammarExample = function (idx) {
        if (!activeModule || !activeModule.examples[idx]) return;
        playGrammarAudio(activeModule.examples[idx].text, 1.0);
    };

    // -------------------------------------------------------------------------
    // Slide 3: Listen-Then-Read Mic Practice (25% Weight)
    // -------------------------------------------------------------------------
    window.setStep3Speed = function (spd) {
        step3Speed = parseFloat(spd) || 1.0;
        document.querySelectorAll('.gm-s3-speed-btn').forEach(b => {
            b.classList.toggle('active', parseFloat(b.dataset.speed) === step3Speed);
        });
    };

    function renderStep3Drill() {
        const mod = activeModule;
        const drills = mod.read_aloud || [];
        const item = drills[step3Index];
        if (!item) return;

        document.getElementById('s3Counter').innerText = `Sentence ${step3Index + 1} of ${drills.length}`;
        document.getElementById('s3TargetText').innerText = item.text;
        document.getElementById('s3FocusTip').innerText = item.tip || item.focus || 'Speak clearly at a natural pace.';

        const fb = document.getElementById('s3FeedbackBox');
        const scoreVal = step3Scores[step3Index];
        if (scoreVal !== null) {
            document.getElementById('s3NextBtn').disabled = false;
        } else {
            fb.classList.add('hidden');
            document.getElementById('s3NextBtn').disabled = true;
        }

        const nextBtn = document.getElementById('s3NextBtn');
        nextBtn.innerText = step3Index < drills.length - 1
            ? `Next Sentence (${step3Index + 2}/${drills.length}) →`
            : 'Next: Guided Formation (Step 4) →';

        document.getElementById('s3MicStatus').innerText = 'Step 1: Listen first, then tap the mic and read aloud';

        // Preload current + next sentence audio
        preloadAudio(item.text);
        if (drills[step3Index + 1]) preloadAudio(drills[step3Index + 1].text);
    }

    window.playStep3Model = function () {
        if (!activeModule) return;
        const item = activeModule.read_aloud[step3Index];
        if (!item) return;
        const btn = document.getElementById('s3ListenBtn');
        if (btn) btn.classList.add('playing-pulse');
        playGrammarAudio(item.text, step3Speed, () => {
            if (btn) btn.classList.remove('playing-pulse');
        });
    };

    window.advanceStep3 = function () {
        if (!activeModule) return;
        if (step3Index < activeModule.read_aloud.length - 1) {
            step3Index++;
            renderStep3Drill();
        } else {
            goToGrammarStep(4, true);
        }
    };

    // -------------------------------------------------------------------------
    // Slide 4: Guided Sentence Formation — 5 Word Prompts (45% Weight)
    // -------------------------------------------------------------------------
    function renderStep4Prompt() {
        const mod = activeModule;
        const prompts = mod.guided_prompts || [];
        const item = prompts[step4Index];
        if (!item) return;

        document.getElementById('s4Counter').innerText = `Prompt ${step4Index + 1} of ${prompts.length}`;
        document.getElementById('s4FormulaRef').innerHTML = renderFormulaRows(mod.formulas);

        const trans = (item.translations && item.translations[selectedL1]) || (item.translations && item.translations.id) || '';
        document.getElementById('s4PromptWord').innerText = item.word;
        document.getElementById('s4PromptTrans').innerText = trans ? `(${trans})` : '';

        const attempts = step4Attempts[step4Index] || 0;
        const passed = step4Scores[step4Index] !== null;

        // Progressive Hint (unlocks after Fail #1)
        const hintBox = document.getElementById('s4HintBox');
        if (step4HintUsed[step4Index] || attempts >= 1) {
            document.getElementById('s4HintText').innerText = item.hint;
            hintBox.classList.remove('hidden');
        } else {
            hintBox.classList.add('hidden');
        }

        // 3-Try Safety Net (unlocks after Fail #3)
        const safetyBox = document.getElementById('s4SafetyNetBox');
        if (!passed && attempts >= 3) {
            document.getElementById('s4ModelAnswerText').innerText = item.model;
            safetyBox.classList.remove('hidden');
            preloadAudio(item.model);
        } else {
            safetyBox.classList.add('hidden');
        }

        const fb = document.getElementById('s4FeedbackBox');
        if (!passed && attempts === 0) {
            fb.classList.add('hidden');
        }

        const nextBtn = document.getElementById('s4NextBtn');
        nextBtn.disabled = !passed;
        nextBtn.innerText = step4Index < prompts.length - 1
            ? `Next Prompt (${step4Index + 2}/${prompts.length}) →`
            : 'Next: Free Speaking Challenge (Step 5) →';

        document.getElementById('s4MicStatus').innerText = passed
            ? 'Prompt passed! Tap Next or retry for an even higher score.'
            : `Speak a complete sentence using "${item.word}"`;
    }

    window.playStep4Model = function () {
        if (!activeModule) return;
        const item = activeModule.guided_prompts[step4Index];
        if (item) playGrammarAudio(item.model, 0.95);
    };

    window.useStep4SafetyNet = function () {
        if (!activeModule) return;
        // Light credit after 3 attempts so learners never get stuck
        step4Scores[step4Index] = 45;
        advanceStep4();
    };

    window.advanceStep4 = function () {
        if (!activeModule) return;
        if (step4Index < activeModule.guided_prompts.length - 1) {
            step4Index++;
            renderStep4Prompt();
        } else {
            goToGrammarStep(5, true);
        }
    };

    // -------------------------------------------------------------------------
    // Slide 5: Free Production Challenge — 3 Unprompted Sentences (30% Weight)
    // -------------------------------------------------------------------------
    function renderStep5Challenge() {
        const mod = activeModule;
        document.getElementById('s5Counter').innerText = `Original Sentence ${step5Index + 1} of 3`;
        document.getElementById('s5RuleReminder').innerText = mod.rule_reminder;
        document.getElementById('s5AppPrompt').innerText = mod.free_prompt;

        const completedEl = document.getElementById('s5CompletedList');
        if (step5Sentences.length > 0) {
            completedEl.classList.remove('hidden');
            completedEl.innerHTML = step5Sentences.map((s, idx) => `
                <div class="gm-done-sent-row">
                    <span class="gm-done-check"><svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg> #${idx + 1}</span>
                    <span>"${esc(s)}"</span>
                </div>
            `).join('');
        } else {
            completedEl.classList.add('hidden');
            completedEl.innerHTML = '';
        }

        const passed = step5Scores[step5Index] !== null;
        const attempts = step5Attempts[step5Index] || 0;
        const skipBtn = document.getElementById('s5SafetyContinueBtn');
        if (skipBtn) skipBtn.classList.toggle('hidden', passed || attempts < 3);

        if (!passed && attempts === 0) {
            document.getElementById('s5FeedbackBox').classList.add('hidden');
        }

        const nextBtn = document.getElementById('s5NextBtn');
        nextBtn.disabled = !passed;
        nextBtn.innerText = step5Index < 2
            ? `Next Original Sentence (${step5Index + 2}/3) →`
            : 'Finish & See Weighted Score (Step 6) →';

        document.getElementById('s5MicStatus').innerText = passed
            ? 'Great original sentence! Tap Next to continue.'
            : 'No hints — invent your own sentence and speak into the mic!';
    }

    window.useStep5SafetySkip = function () {
        step5Scores[step5Index] = 45;
        advanceStep5();
    };

    window.advanceStep5 = function () {
        if (step5Index < 2) {
            step5Index++;
            renderStep5Challenge();
        } else {
            goToGrammarStep(6, true);
        }
    };

    // -------------------------------------------------------------------------
    // Slide 6: Weighted Score Calculation (25% / 45% / 30%) & Lesson Summary
    // -------------------------------------------------------------------------
    async function renderStep6Summary() {
        const mod = activeModule;
        const avg = (arr) => {
            const vals = arr.map(v => (typeof v === 'number' ? v : 0));
            return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
        };

        const s3 = avg(step3Scores);
        const s4 = avg(step4Scores);
        const s5 = avg(step5Scores);
        const total = Math.round(s3 * 0.25 + s4 * 0.45 + s5 * 0.30);

        saveModuleProgress(mod.id, total);

        document.getElementById('s6TotalScore').innerText = `${total}%`;
        document.getElementById('s6Step3Score').innerText = `${s3}%`;
        document.getElementById('s6Step4Score').innerText = `${s4}%`;
        document.getElementById('s6Step5Score').innerText = `${s5}%`;

        document.getElementById('s6Step3Bar').style.width = `${s3}%`;
        document.getElementById('s6Step4Bar').style.width = `${s4}%`;
        document.getElementById('s6Step5Bar').style.width = `${s5}%`;

        const headlineEl = document.getElementById('s6ScoreHeadline');
        if (total >= 85) headlineEl.innerText = 'Outstanding! You can speak this rule naturally.';
        else if (total >= 65) headlineEl.innerText = 'Solid progress! You are building real speaking fluency.';
        else headlineEl.innerText = 'Good foundation! Review the formula and retry for an even higher score.';

        // Set default curated Strength & Tip immediately, then upgrade with personalized AI summary
        const strEl = document.getElementById('s6StrengthText');
        const tipEl = document.getElementById('s6QuickTipText');
        strEl.innerText = mod.grading.sample_strength;
        tipEl.innerText = mod.grading.sample_tip;

        // Wire Next Module button (works seamlessly across A1 -> A2 -> B1 -> B2 -> C1 -> C2!)
        const allMods = getAllLoadedModulesOrdered();
        const nextMod = allMods.find(m => m.number === mod.number + 1);
        const nextModBtn = document.getElementById('s6NextModuleBtn');
        if (nextMod) {
            nextModBtn.classList.remove('hidden');
            nextModBtn.innerText = `Next: ${nextMod.level} Module ${nextMod.number} →`;
            nextModBtn.onclick = () => openGrammarModule(nextMod.id, nextMod.level);
        } else {
            nextModBtn.classList.add('hidden');
        }

        // Request personalized AI coaching summary if online
        if (navigator.onLine !== false) {
            try {
                const res = await fetch('/api/grade-grammar', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        mode: 'summary',
                        level: mod.level || activeLevel,
                        module_title: mod.title,
                        must_check: mod.grading.must_check,
                        step3_score: s3,
                        step4_score: s4,
                        step5_score: s5,
                        sentences: [...step4Spoken, ...step5Sentences],
                        sample_strength: mod.grading.sample_strength,
                        sample_tip: mod.grading.sample_tip,
                    }),
                });
                const data = await res.json();
                if (data && data.strength) strEl.innerText = data.strength;
                if (data && data.quick_tip) tipEl.innerText = data.quick_tip;
            } catch (e) {}
        }
    }

    window.retryCurrentModule = function () {
        if (activeModule) openGrammarModule(activeModule.id);
    };

    // -------------------------------------------------------------------------
    // Shared Microphone Recording & AI Evaluation Pipeline (Steps 3, 4 & 5)
    // -------------------------------------------------------------------------
    function stopRecordingIfActive() {
        if (isRecording && mediaRecorder && mediaRecorder.state !== 'inactive') {
            isRecording = false;
            try { mediaRecorder.stop(); } catch (e) {}
        }
        [3, 4, 5].forEach(s => {
            const btn = document.getElementById(`s${s}MicBtn`);
            if (btn) btn.classList.remove('recording');
        });
    }

    window.toggleGrammarMic = async function (stepNum) {
        if (isRecording) {
            stopRecordingIfActive();
            const st = document.getElementById(`s${stepNum}MicStatus`);
            if (st) st.innerText = 'Listening complete — analyzing your speech...';
            return;
        }

        recordingContextStep = stepNum;
        const btn = document.getElementById(`s${stepNum}MicBtn`);
        const statusEl = document.getElementById(`s${stepNum}MicStatus`);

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
                if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
                    opts = { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 32000 };
                } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
                    opts = { mimeType: 'audio/mp4', audioBitsPerSecond: 32000 };
                } else if (MediaRecorder.isTypeSupported('audio/webm')) {
                    opts = { mimeType: 'audio/webm', audioBitsPerSecond: 32000 };
                }
            }
            mediaRecorder = opts.mimeType ? new MediaRecorder(mediaStream, opts) : new MediaRecorder(mediaStream);
            mediaRecorder.ondataavailable = (e) => {
                if (e.data && e.data.size > 0) audioChunks.push(e.data);
            };
            mediaRecorder.onstop = () => {
                const mime = (mediaRecorder && mediaRecorder.mimeType) || 'audio/webm';
                const blob = new Blob(audioChunks, { type: mime });
                processGrammarRecording(stepNum, blob);
            };

            mediaRecorder.start(100);
            isRecording = true;
            if (btn) btn.classList.add('recording');
            if (statusEl) statusEl.innerText = 'Listening... tap mic again when finished speaking';
        } catch (err) {
            console.error('Mic access error:', err);
            if (statusEl) statusEl.innerText = 'Please allow microphone access to practice speaking.';
        }
    };

    function blobToBase64(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
        });
    }

    async function transcribeBlobEn(blob, fastMode = false) {
        if (IS_NETLIFY) {
            return await window.TalkVanceEngine.transcribeAudio(blob, 'en', fastMode ? 'fast' : 'words');
        }
        const b64 = await blobToBase64(blob);
        const res = await fetch('/api/transcribe_grammar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ base64Audio: b64 }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Local transcription failed');
        return data;
    }

    async function processGrammarRecording(stepNum, blob) {
        const statusEl = document.getElementById(`s${stepNum}MicStatus`);
        if (blob.size < 200) {
            if (statusEl) statusEl.innerText = 'Recording too short — tap the mic and speak clearly.';
            return;
        }

        try {
            if (stepNum === 3) {
                await handleStep3Result(blob);
            } else if (stepNum === 4) {
                await handleStep4Result(blob);
            } else if (stepNum === 5) {
                await handleStep5Result(blob);
            }
        } catch (err) {
            console.error(`Step ${stepNum} error:`, err);
            if (statusEl) statusEl.innerText = err.message || 'Could not evaluate audio. Please try speaking again.';
        }
    }

    async function handleStep3Result(blob) {
        const item = activeModule.read_aloud[step3Index];
        const statusEl = document.getElementById('s3MicStatus');
        const fb = document.getElementById('s3FeedbackBox');

        let evalData;
        if (IS_NETLIFY) {
            const asr = await window.TalkVanceEngine.transcribeAudio(blob, 'en', 'words');
            evalData = await window.TalkVanceEngine.evaluatePronunciation(item.text, asr, 'en');
        } else {
            const b64 = await blobToBase64(blob);
            const res = await fetch('/GetAccuracyFromRecordedAudio', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: item.text, base64Audio: b64, language: 'en' }),
            });
            evalData = await res.json();
        }

        const acc = Math.max(0, Math.min(100, parseInt(evalData.pronunciation_accuracy, 10) || 0));
        const heard = (evalData.real_transcript || '').trim();
        const words = item.text.split(/\s+/);
        const cats = (evalData.pair_accuracy_category || '').split(/\s+/);
        const missed = [];

        const highlighted = words.map((w, i) => {
            const c = parseInt(cats[i], 10) || 0;
            if (c >= 2) missed.push(w.replace(/[.,!?]/g, ''));
            const cls = c === 0 ? 'gm-pron-good' : c === 1 ? 'gm-pron-ok' : 'gm-pron-bad';
            return `<span class="${cls}">${esc(w)}</span>`;
        }).join(' ');

        const prevBest = step3Scores[step3Index];
        step3Scores[step3Index] = prevBest === null ? acc : Math.max(prevBest, acc);

        const focusNote = item.tip || item.focus || '';
        const tip = missed.length
            ? `Watch your clarity on: ${missed.slice(0, 3).map(w => `"${w}"`).join(', ')}. ${focusNote}`
            : `Clear pronunciation! ${focusNote}`;

        fb.classList.remove('hidden', 'gm-fb-pass', 'gm-fb-retry');
        fb.classList.add(acc >= 70 ? 'gm-fb-pass' : 'gm-fb-retry');
        fb.innerHTML = `
            <div class="gm-fb-head">
                <strong>${acc >= 80 ? 'Great clarity!' : acc >= 60 ? 'Good effort!' : 'Try once more!'}</strong>
                <span class="gm-fb-score">${acc}%</span>
            </div>
            <div class="gm-pron-words">${highlighted}</div>
            <div class="gm-heard-line">I heard: <em>"${esc(heard || '(unclear audio)')}"</em></div>
            <div class="gm-fb-tip">${esc(tip)}</div>
        `;

        document.getElementById('s3NextBtn').disabled = false;
        if (statusEl) statusEl.innerText = 'Tap Next Sentence or try again to boost your score!';
    }

    async function handleStep4Result(blob) {
        const mod = activeModule;
        const item = mod.guided_prompts[step4Index];
        const statusEl = document.getElementById('s4MicStatus');
        const fb = document.getElementById('s4FeedbackBox');

        if (statusEl) statusEl.innerText = 'Checking grammar rule with AI coach...';
        const asr = await transcribeBlobEn(blob, true);
        const transcript = String(asr.text || '').trim();

        const res = await fetch('/api/grade-grammar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                mode: 'check',
                step: 4,
                level: mod.level || activeLevel,
                module_id: mod.id,
                module_title: mod.title,
                must_check: mod.grading.must_check,
                ignore_rules: mod.grading.ignore_rules || mod.grading.ignore || '',
                prompt_word: item.word,
                model_answer: item.model,
                transcript,
            }),
        });
        const grade = await res.json();

        fb.classList.remove('hidden', 'gm-fb-pass', 'gm-fb-retry');
        if (grade.passed) {
            const penalty = step4HintUsed[step4Index] ? 5 : 0;
            const finalPromptScore = Math.max(60, Math.min(100, (grade.score || 92) - penalty));
            step4Scores[step4Index] = step4Scores[step4Index] === null
                ? finalPromptScore
                : Math.max(step4Scores[step4Index], finalPromptScore);
            if (transcript) step4Spoken.push(transcript);

            fb.classList.add('gm-fb-pass');
            fb.innerHTML = `
                <div class="gm-fb-head">
                    <strong><svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg> ${esc(grade.praise || 'Spot on!')}</strong>
                    <span class="gm-fb-score">${finalPromptScore}%</span>
                </div>
                <div class="gm-heard-line">I heard: <em>"${esc(transcript)}"</em></div>
                ${grade.corrected_sentence && grade.corrected_sentence.toLowerCase() !== transcript.toLowerCase()
                    ? `<div class="gm-fb-tip">Natural phrasing: <strong>${esc(grade.corrected_sentence)}</strong></div>`
                    : ''}
            `;
            document.getElementById('s4NextBtn').disabled = false;
            document.getElementById('s4SafetyNetBox').classList.add('hidden');
            if (statusEl) statusEl.innerText = 'Passed! Tap Next Prompt to continue.';
        } else {
            step4Attempts[step4Index] = (step4Attempts[step4Index] || 0) + 1;
            if (step4Attempts[step4Index] >= 1) step4HintUsed[step4Index] = true;

            fb.classList.add('gm-fb-retry');
            fb.innerHTML = `
                <div class="gm-fb-head">
                    <strong>${esc(grade.praise || 'Almost there!')}</strong>
                    <span class="gm-fb-attempt">Try #${step4Attempts[step4Index]}</span>
                </div>
                <div class="gm-heard-line">I heard: <em>"${esc(transcript || '(no clear speech)')}"</em></div>
                <div class="gm-fb-tip">${esc(grade.fix || 'Check the formula bar above and try again!')}</div>
            `;
            renderStep4Prompt();
        }
    }

    async function handleStep5Result(blob) {
        const mod = activeModule;
        const statusEl = document.getElementById('s5MicStatus');
        const fb = document.getElementById('s5FeedbackBox');

        if (statusEl) statusEl.innerText = 'Evaluating your original sentence...';
        const asr = await transcribeBlobEn(blob, true);
        const transcript = String(asr.text || '').trim();

        // Check for duplicate of previous sentence in Step 5
        const norm = transcript.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
        const isDuplicate = step5Sentences.some(s => s.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim() === norm);
        if (norm && isDuplicate) {
            step5Attempts[step5Index] = (step5Attempts[step5Index] || 0) + 1;
            fb.classList.remove('hidden', 'gm-fb-pass');
            fb.classList.add('gm-fb-retry');
            fb.innerHTML = `
                <div class="gm-fb-head"><strong>Try a new idea!</strong></div>
                <div class="gm-heard-line">I heard: <em>"${esc(transcript)}"</em></div>
                <div class="gm-fb-tip">You already used that sentence — invent a brand-new original one!</div>
            `;
            renderStep5Challenge();
            return;
        }

        const res = await fetch('/api/grade-grammar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                mode: 'check',
                step: 5,
                level: mod.level || activeLevel,
                module_id: mod.id,
                module_title: mod.title,
                must_check: mod.grading.must_check,
                ignore_rules: mod.grading.ignore_rules || mod.grading.ignore || '',
                free_prompt: mod.free_prompt,
                previous_sentences: step5Sentences,
                transcript,
            }),
        });
        const grade = await res.json();

        fb.classList.remove('hidden', 'gm-fb-pass', 'gm-fb-retry');
        if (grade.passed) {
            const sc = Math.max(70, Math.min(100, grade.score || 92));
            step5Scores[step5Index] = sc;
            step5Sentences[step5Index] = transcript;

            fb.classList.add('gm-fb-pass');
            fb.innerHTML = `
                <div class="gm-fb-head">
                    <strong><svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> ${esc(grade.praise || 'Awesome original sentence!')}</strong>
                    <span class="gm-fb-score">${sc}%</span>
                </div>
                <div class="gm-heard-line">I heard: <em>"${esc(transcript)}"</em></div>
                ${grade.corrected_sentence && grade.corrected_sentence.toLowerCase() !== transcript.toLowerCase()
                    ? `<div class="gm-fb-tip">Even more natural: <strong>${esc(grade.corrected_sentence)}</strong></div>`
                    : ''}
            `;
            renderStep5Challenge();
        } else {
            step5Attempts[step5Index] = (step5Attempts[step5Index] || 0) + 1;
            fb.classList.add('gm-fb-retry');
            fb.innerHTML = `
                <div class="gm-fb-head">
                    <strong>${esc(grade.praise || 'Nice attempt!')}</strong>
                    <span class="gm-fb-attempt">Try #${step5Attempts[step5Index]}</span>
                </div>
                <div class="gm-heard-line">I heard: <em>"${esc(transcript || '(no clear speech)')}"</em></div>
                <div class="gm-fb-tip">${esc(grade.fix || 'Double-check the rule reminder above and try again!')}</div>
            `;
            renderStep5Challenge();
        }
    }

    document.addEventListener('DOMContentLoaded', initGrammarApp);
})();
