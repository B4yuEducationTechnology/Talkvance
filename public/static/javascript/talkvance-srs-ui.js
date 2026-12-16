/**
 * TalkVance Interactive SM-2 Spaced Repetition (SRS) Flashcard Studio UI
 * Mounts into #srsStudioMount on vocabulary.html (both Local Flask & Netlify).
 * Uses window.TalkVanceCloud.srs + window.TalkVanceAudio for native voice playback.
 */
(function (global) {
    'use strict';

    const LANG_OPTIONS = [
        { code: 'all', label: 'All Languages' },
        { code: 'en', label: 'English' },
        { code: 'fr', label: 'Français' },
        { code: 'de', label: 'Deutsch' },
        { code: 'it', label: 'Italiano' },
        { code: 'es', label: 'Español' },
        { code: 'az', label: 'Azərbaycan dili' },
        { code: 'ja', label: '日本語 (Japanese)' },
        { code: 'ko', label: '한국어 (Korean)' }
    ];

    const LANG_NAME_MAP = Object.fromEntries(LANG_OPTIONS.map(o => [o.code, o.label]));

    let activeLangFilter = 'all';
    let flipped = false;
    let showAddForm = false;
    let showManage = false;
    let searchQuery = '';
    let toastMsg = '';
    let toastTimer = null;

    function esc(s) {
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function showToast(msg) {
        toastMsg = msg;
        if (toastTimer) clearTimeout(toastTimer);
        renderSrsStudio();
        toastTimer = setTimeout(() => {
            toastMsg = '';
            renderSrsStudio();
        }, 2600);
    }

    function speakText(text, lang) {
        if (!text) return;
        if (global.TalkVanceAudio && typeof global.TalkVanceAudio.playText === 'function') {
            global.TalkVanceAudio.playText(text, lang || 'en', 0.92);
        } else if ('speechSynthesis' in window) {
            try {
                window.speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(text);
                u.lang = lang || 'en';
                window.speechSynthesis.speak(u);
            } catch (_) {}
        }
    }

    function renderSrsStudio() {
        const mount = document.getElementById('srsStudioMount');
        if (!mount) return;
        const cloud = global.TalkVanceCloud;
        if (!cloud || !cloud.srs) {
            setTimeout(renderSrsStudio, 120);
            return;
        }

        const allCards = cloud.srs.getActiveCards(activeLangFilter);
        const dueCards = cloud.srs.getDueCards(activeLangFilter);
        const mastered = allCards.filter(c => Number(c.interval || 0) >= 21).length;
        const streak = cloud.getStreakDays ? cloud.getStreakDays() : 0;
        const user = cloud.getUser ? cloud.getUser() : null;
        const syncMeta = cloud.getSyncStatus ? cloud.getSyncStatus() : { status: 'guest' };
        const current = dueCards[0] || null;
        const starterLang = activeLangFilter === 'all' ? 'en' : activeLangFilter;

        let stageHtml = '';
        if (current) {
            const p1 = cloud.srs.previewNext(current, 1);
            const p2 = cloud.srs.previewNext(current, 2);
            const p3 = cloud.srs.previewNext(current, 3);
            const p4 = cloud.srs.previewNext(current, 4);
            const langLabel = LANG_NAME_MAP[current.lang] || (current.lang || 'EN').toUpperCase();
            stageHtml = `
                <div class="srs-card-stage">
                    <div class="srs-flashcard ${flipped ? 'is-flipped' : ''}">
                        <div class="srs-card-top">
                            <span class="srs-lang-chip">${esc(langLabel)}</span>
                            <span class="srs-queue-chip">${dueCards.length} left due</span>
                        </div>
                        <div class="srs-front-block">
                            <div class="srs-front-text">${esc(current.front)}</div>
                            <button type="button" class="srs-audio-btn" id="srsHearFrontBtn">
                                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                                <span>Hear Pronunciation</span>
                            </button>
                        </div>
                        ${flipped ? `
                            <div class="srs-back-block">
                                <div class="srs-back-meaning">${esc(current.back)}</div>
                                ${current.example ? `
                                    <div class="srs-back-example">
                                        <span>"${esc(current.example)}"</span>
                                        <button type="button" class="srs-mini-hear" id="srsHearExBtn" title="Hear example">Hear</button>
                                    </div>
                                ` : ''}
                                <div class="srs-rate-prompt">How well did you recall it out loud?</div>
                                <div class="srs-rate-grid">
                                    <button type="button" class="srs-rate-btn again" data-rate="1"><strong>Again</strong><span>${esc(p1.label)}</span></button>
                                    <button type="button" class="srs-rate-btn hard" data-rate="2"><strong>Hard</strong><span>${esc(p2.label)}</span></button>
                                    <button type="button" class="srs-rate-btn good" data-rate="3"><strong>Good</strong><span>${esc(p3.label)}</span></button>
                                    <button type="button" class="srs-rate-btn easy" data-rate="4"><strong>Easy</strong><span>${esc(p4.label)}</span></button>
                                </div>
                            </div>
                        ` : `
                            <div class="srs-reveal-wrap">
                                <p class="srs-recall-tip">Say the meaning and a quick sentence out loud before flipping.</p>
                                <button type="button" id="srsFlipBtn" class="srs-flip-btn">Show Answer</button>
                            </div>
                        `}
                    </div>
                </div>
            `;
        } else if (allCards.length === 0) {
            stageHtml = `
                <div class="srs-empty-box">
                    <h3>Your Spaced Repetition Deck is Ready</h3>
                    <p>Load a 6-card spoken starter pack for <strong>${esc(LANG_NAME_MAP[starterLang] || 'English')}</strong>, create your own flashcards, or tap any word across Grammar &amp; Roleplay to save it straight here.</p>
                    <div class="srs-empty-actions">
                        <button type="button" id="srsQuickStarterBtn" class="srs-flip-btn">Load ${esc(LANG_NAME_MAP[starterLang] || 'English')} Starter Pack</button>
                        <button type="button" id="srsQuickAddBtn" class="srs-sec-btn">+ Create Custom Card</button>
                    </div>
                </div>
            `;
        } else {
            stageHtml = `
                <div class="srs-empty-box caught-up">
                    <h3>All Caught Up for Today!</h3>
                    <p>You have reviewed all due cards in <strong>${esc(LANG_NAME_MAP[activeLangFilter] || 'All Languages')}</strong>. Come back tomorrow to strengthen your memory curve, or add new words from your lessons.</p>
                    <div class="srs-empty-actions">
                        <button type="button" id="srsQuickAddBtn" class="srs-flip-btn">+ Add New Card</button>
                        <button type="button" id="srsQuickStarterBtn" class="srs-sec-btn">Load ${esc(LANG_NAME_MAP[starterLang] || 'English')} Starter Pack</button>
                    </div>
                </div>
            `;
        }

        const addFormHtml = showAddForm ? `
            <form id="srsAddCardForm" class="srs-add-form">
                <div class="srs-add-grid">
                    <div>
                        <label for="srsNewLang">Language</label>
                        <select id="srsNewLang" class="srs-input">
                            ${LANG_OPTIONS.filter(o => o.code !== 'all').map(o => `<option value="${o.code}" ${o.code === starterLang ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}
                        </select>
                    </div>
                    <div>
                        <label for="srsNewFront">Word or Spoken Phrase (Front)</label>
                        <input id="srsNewFront" type="text" class="srs-input" placeholder="e.g. Strike a balance / Je voudrais..." required>
                    </div>
                    <div>
                        <label for="srsNewBack">Meaning / Translation (Back)</label>
                        <input id="srsNewBack" type="text" class="srs-input" placeholder="e.g. Find a fair middle ground" required>
                    </div>
                    <div>
                        <label for="srsNewExample">Example Sentence (Optional)</label>
                        <input id="srsNewExample" type="text" class="srs-input" placeholder="e.g. We must strike a balance between speed and quality.">
                    </div>
                </div>
                <div class="srs-add-actions">
                    <button type="submit" class="srs-flip-btn">Save Card to Deck</button>
                    <button type="button" id="srsCancelAddBtn" class="srs-sec-btn">Cancel</button>
                </div>
            </form>
        ` : '';

        const filteredList = showManage
            ? allCards.filter(c => !searchQuery || (c.front + ' ' + c.back + ' ' + (c.example || '')).toLowerCase().includes(searchQuery.toLowerCase()))
            : [];

        const manageHtml = showManage ? `
            <div class="srs-manage-panel">
                <div class="srs-manage-bar">
                    <input type="search" id="srsSearchInput" class="srs-input" placeholder="Search cards..." value="${esc(searchQuery)}">
                    <button type="button" id="srsExportBtn" class="srs-sec-btn">Export JSON</button>
                    <label class="srs-sec-btn srs-import-lbl">Import JSON<input type="file" id="srsImportInput" accept=".json" hidden></label>
                </div>
                <div class="srs-manage-list">
                    ${filteredList.length ? filteredList.map(c => `
                        <div class="srs-manage-row">
                            <div class="srs-manage-info">
                                <span class="srs-lang-chip small">${esc((c.lang || 'en').toUpperCase())}</span>
                                <strong>${esc(c.front)}</strong>
                                <span class="srs-manage-back">${esc(c.back)}</span>
                            </div>
                            <div class="srs-manage-btns">
                                <span class="srs-int-tag">${Number(c.interval || 0) > 0 ? `${c.interval}d` : 'New'}</span>
                                <button type="button" class="srs-mini-hear" data-hear-text="${esc(c.front)}" data-hear-lang="${esc(c.lang || 'en')}">Hear</button>
                                <button type="button" class="srs-del-btn" data-del-id="${esc(c.id)}" aria-label="Delete card">&times;</button>
                            </div>
                        </div>
                    `).join('') : '<p class="srs-empty-list">No matching cards yet.</p>'}
                </div>
            </div>
        ` : '';

        mount.innerHTML = `
            <div class="srs-studio-card">
                <div class="srs-studio-head">
                    <div>
                        <span class="srs-eyebrow">Built-In SM-2 Spaced Repetition</span>
                        <h2 class="srs-title">My Flashcards &amp; Daily Review</h2>
                    </div>
                    <div class="srs-sync-callout">
                        ${user
                            ? `<span class="srs-cloud-badge synced">Cloud Synced (${esc((user.displayName || user.email || 'Student').split('@')[0])})</span>`
                            : `<button type="button" id="srsSignInBannerBtn" class="srs-cloud-btn">Sign In to Sync Across Devices</button>`}
                    </div>
                </div>

                <div class="srs-metrics-row">
                    <div class="srs-metric-box due"><strong class="tv-ipa-mono">${dueCards.length}</strong><span>Due Today</span></div>
                    <div class="srs-metric-box total"><strong class="tv-ipa-mono">${allCards.length}</strong><span>Total Cards</span></div>
                    <div class="srs-metric-box mastered"><strong class="tv-ipa-mono">${mastered}</strong><span>Mastered (21d+)</span></div>
                    <div class="srs-metric-box streak"><strong class="tv-ipa-mono">${streak}</strong><span>Day Streak</span></div>
                </div>

                <div class="srs-toolbar">
                    <select id="srsLangFilter" class="srs-select" aria-label="Filter deck by language">
                        ${LANG_OPTIONS.map(o => `<option value="${o.code}" ${o.code === activeLangFilter ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}
                    </select>
                    <div class="srs-toolbar-btns">
                        <button type="button" id="srsToggleAddBtn" class="srs-sec-btn">${showAddForm ? 'Close Form' : '+ Add Card'}</button>
                        <button type="button" id="srsLoadPackBtn" class="srs-sec-btn">Load Starter Pack</button>
                        <button type="button" id="srsExportAnkiTopBtn" class="srs-sec-btn srs-anki-btn" title="Download an Anki-ready .txt file you can import directly into Anki">Export to Anki (.txt)</button>
                        <button type="button" id="srsToggleManageBtn" class="srs-sec-btn">${showManage ? 'Hide Deck' : `Manage Deck (${allCards.length})`}</button>
                    </div>
                </div>
                <p class="srs-anki-note">Building a big deck? Export your flashcards anytime as an <strong>Anki-ready .txt file</strong> (File &rarr; Import in Anki) to store unlimited cards offline.</p>

                ${toastMsg ? `<div class="srs-toast">${esc(toastMsg)}</div>` : ''}
                ${addFormHtml}
                ${stageHtml}
                ${manageHtml}
            </div>
        `;

        // Bind interactions
        mount.querySelector('#srsSignInBannerBtn')?.addEventListener('click', () => cloud.openAccountModal());
        mount.querySelector('#srsLangFilter')?.addEventListener('change', (e) => {
            activeLangFilter = e.target.value || 'all';
            flipped = false;
            renderSrsStudio();
        });
        mount.querySelector('#srsToggleAddBtn')?.addEventListener('click', () => {
            showAddForm = !showAddForm;
            renderSrsStudio();
        });
        mount.querySelector('#srsQuickAddBtn')?.addEventListener('click', () => {
            showAddForm = true;
            renderSrsStudio();
        });
        mount.querySelector('#srsCancelAddBtn')?.addEventListener('click', () => {
            showAddForm = false;
            renderSrsStudio();
        });
        const doLoadStarter = () => {
            const added = cloud.srs.loadStarterPack(starterLang);
            flipped = false;
            showToast(added > 0 ? `Added ${added} starter cards for ${LANG_NAME_MAP[starterLang] || starterLang}!` : 'Starter pack is already in your deck.');
        };
        mount.querySelector('#srsLoadPackBtn')?.addEventListener('click', doLoadStarter);
        mount.querySelector('#srsQuickStarterBtn')?.addEventListener('click', doLoadStarter);
        mount.querySelector('#srsToggleManageBtn')?.addEventListener('click', () => {
            showManage = !showManage;
            renderSrsStudio();
        });

        mount.querySelector('#srsFlipBtn')?.addEventListener('click', () => {
            flipped = true;
            renderSrsStudio();
        });
        if (current) {
            mount.querySelector('#srsHearFrontBtn')?.addEventListener('click', () => speakText(current.front, current.lang));
            mount.querySelector('#srsHearExBtn')?.addEventListener('click', () => speakText(current.example, current.lang));
            mount.querySelectorAll('.srs-rate-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const rating = parseInt(btn.getAttribute('data-rate'), 10) || 3;
                    cloud.srs.rateCard(current.id, rating);
                    flipped = false;
                    renderSrsStudio();
                });
            });
        }

        mount.querySelector('#srsAddCardForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const lang = mount.querySelector('#srsNewLang')?.value || 'en';
            const front = mount.querySelector('#srsNewFront')?.value || '';
            const back = mount.querySelector('#srsNewBack')?.value || '';
            const example = mount.querySelector('#srsNewExample')?.value || '';
            const res = cloud.srs.addCard({ front, back, example, lang, source: 'custom' });
            if (res) {
                showAddForm = false;
                flipped = false;
                showToast(res.duplicate ? 'Updated existing card in your deck!' : 'Card saved to your SRS deck!');
            }
        });

        mount.querySelector('#srsSearchInput')?.addEventListener('input', (e) => {
            searchQuery = e.target.value || '';
            renderSrsStudio();
            const inp = mount.querySelector('#srsSearchInput');
            if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
        });
        const doExportAnki = () => {
            const count = cloud.srs.getActiveCards(activeLangFilter).length;
            if (!count) {
                showToast('Add or load at least 1 card before exporting to Anki.');
                return;
            }
            const tsv = cloud.srs.exportAnkiTsv(activeLangFilter);
            const blob = new Blob([tsv], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = activeLangFilter === 'all' ? 'talkvance_anki_deck.txt' : `talkvance_anki_${activeLangFilter}.txt`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            showToast(`Exported ${count} Anki-ready card(s)! Open Anki -> File -> Import.`);
        };
        mount.querySelector('#srsExportAnkiTopBtn')?.addEventListener('click', doExportAnki);
        mount.querySelector('#srsExportBtn')?.addEventListener('click', () => {
            const blob = new Blob([cloud.srs.exportJson()], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'talkvance_srs_deck.json';
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        });
        mount.querySelector('#srsImportInput')?.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                const n = cloud.srs.importJson(String(reader.result || ''));
                showToast(`Imported ${n} new flashcard(s)!`);
            };
            reader.readAsText(file);
        });
        mount.querySelectorAll('.srs-manage-row .srs-mini-hear').forEach(b => {
            b.addEventListener('click', () => speakText(b.getAttribute('data-hear-text'), b.getAttribute('data-hear-lang')));
        });
        mount.querySelectorAll('.srs-del-btn').forEach(b => {
            b.addEventListener('click', () => {
                cloud.srs.deleteCard(b.getAttribute('data-del-id'));
                flipped = false;
                renderSrsStudio();
            });
        });
    }

    // Keyboard shortcuts for desktop SRS speed (Space = flip, 1-4 = rate)
    document.addEventListener('keydown', (e) => {
        if (!document.getElementById('srsStudioMount')) return;
        const tag = (e.target && e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        const cloud = global.TalkVanceCloud;
        if (!cloud || !cloud.srs) return;
        const due = cloud.srs.getDueCards(activeLangFilter);
        if (!due.length) return;
        if (e.code === 'Space' && !flipped) {
            e.preventDefault();
            flipped = true;
            renderSrsStudio();
        } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
            e.preventDefault();
            cloud.srs.rateCard(due[0].id, parseInt(e.key, 10));
            flipped = false;
            renderSrsStudio();
        }
    });

    window.addEventListener('talkvance:srs-updated', renderSrsStudio);
    window.addEventListener('talkvance:cloud-synced', renderSrsStudio);

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', renderSrsStudio);
    } else {
        renderSrsStudio();
    }

    global.TalkVanceSrsUI = { render: renderSrsStudio };
})(window);
