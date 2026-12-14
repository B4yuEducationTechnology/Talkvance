/**
 * TalkVolve Top 100 Most Used English Verbs Studio
 * Interactive table with Infinitive, V1, V2, V3, V4, V5 explanations, examples, search, filter, and audio.
 */
(function (global) {
    'use strict';

    const VERB_GUIDE = [
        {
            tag: 'Infinitive',
            title: 'to + base verb',
            rule: 'Shows purpose or follows verbs like want, need, plan, decide.',
            example: 'I want to learn English fluently.',
        },
        {
            tag: 'V1 (Base / Present)',
            title: 'I / you / we / they',
            rule: 'Used for Present Simple habits (except he/she/it) and after do, does, will, can.',
            example: 'They make coffee every morning.',
        },
        {
            tag: 'V2 (Past Simple)',
            title: 'Completed past action',
            rule: 'Used for finished actions in the past (yesterday, last week, in 2024).',
            example: 'She went to Jakarta yesterday.',
        },
        {
            tag: 'V3 (Past Participle)',
            title: 'Perfect & Passive',
            rule: 'Used after have / has / had (Present/Past Perfect) and be (Passive voice).',
            example: 'We have already written the report.',
        },
        {
            tag: 'V4 (V-ing)',
            title: 'Present Participle / Gerund',
            rule: 'Used for continuous tenses (am/is/are/was + V-ing) or as a noun activity.',
            example: 'He is speaking with his coach right now.',
        },
        {
            tag: 'V5 (V-s / V-es)',
            title: 'he / she / it (3rd Singular)',
            rule: 'Used in Present Simple statements when the subject is he, she, it, or one person/thing.',
            example: 'She teaches two conversation classes daily.',
        },
    ];

    // 100 most frequently used English verbs [infinitive, v1, v2, v3, v4, v5, regular]
    const TOP_100_VERBS = [
        ['to be', 'be (am/is/are)', 'was / were', 'been', 'being', 'is', false],
        ['to have', 'have', 'had', 'had', 'having', 'has', false],
        ['to do', 'do', 'did', 'done', 'doing', 'does', false],
        ['to say', 'say', 'said', 'said', 'saying', 'says', false],
        ['to go', 'go', 'went', 'gone', 'going', 'goes', false],
        ['to get', 'get', 'got', 'gotten / got', 'getting', 'gets', false],
        ['to make', 'make', 'made', 'made', 'making', 'makes', false],
        ['to know', 'know', 'knew', 'known', 'knowing', 'knows', false],
        ['to think', 'think', 'thought', 'thought', 'thinking', 'thinks', false],
        ['to take', 'take', 'took', 'taken', 'taking', 'takes', false],
        ['to see', 'see', 'saw', 'seen', 'seeing', 'sees', false],
        ['to come', 'come', 'came', 'come', 'coming', 'comes', false],
        ['to want', 'want', 'wanted', 'wanted', 'wanting', 'wants', true],
        ['to look', 'look', 'looked', 'looked', 'looking', 'looks', true],
        ['to use', 'use', 'used', 'used', 'using', 'uses', true],
        ['to find', 'find', 'found', 'found', 'finding', 'finds', false],
        ['to give', 'give', 'gave', 'given', 'giving', 'gives', false],
        ['to tell', 'tell', 'told', 'told', 'telling', 'tells', false],
        ['to work', 'work', 'worked', 'worked', 'working', 'works', true],
        ['to call', 'call', 'called', 'called', 'calling', 'calls', true],
        ['to try', 'try', 'tried', 'tried', 'trying', 'tries', true],
        ['to ask', 'ask', 'asked', 'asked', 'asking', 'asks', true],
        ['to need', 'need', 'needed', 'needed', 'needing', 'needs', true],
        ['to feel', 'feel', 'felt', 'felt', 'feeling', 'feels', false],
        ['to become', 'become', 'became', 'become', 'becoming', 'becomes', false],
        ['to leave', 'leave', 'left', 'left', 'leaving', 'leaves', false],
        ['to put', 'put', 'put', 'put', 'putting', 'puts', false],
        ['to mean', 'mean', 'meant', 'meant', 'meaning', 'means', false],
        ['to keep', 'keep', 'kept', 'kept', 'keeping', 'keeps', false],
        ['to let', 'let', 'let', 'let', 'letting', 'lets', false],
        ['to begin', 'begin', 'began', 'begun', 'beginning', 'begins', false],
        ['to seem', 'seem', 'seemed', 'seemed', 'seeming', 'seems', true],
        ['to help', 'help', 'helped', 'helped', 'helping', 'helps', true],
        ['to talk', 'talk', 'talked', 'talked', 'talking', 'talks', true],
        ['to turn', 'turn', 'turned', 'turned', 'turning', 'turns', true],
        ['to start', 'start', 'started', 'started', 'starting', 'starts', true],
        ['to show', 'show', 'showed', 'shown / showed', 'showing', 'shows', false],
        ['to hear', 'hear', 'heard', 'heard', 'hearing', 'hears', false],
        ['to play', 'play', 'played', 'played', 'playing', 'plays', true],
        ['to run', 'run', 'ran', 'run', 'running', 'runs', false],
        ['to move', 'move', 'moved', 'moved', 'moving', 'moves', true],
        ['to like', 'like', 'liked', 'liked', 'liking', 'likes', true],
        ['to live', 'live', 'lived', 'lived', 'living', 'lives', true],
        ['to believe', 'believe', 'believed', 'believed', 'believing', 'believes', true],
        ['to hold', 'hold', 'held', 'held', 'holding', 'holds', false],
        ['to bring', 'bring', 'brought', 'brought', 'bringing', 'brings', false],
        ['to happen', 'happen', 'happened', 'happened', 'happening', 'happens', true],
        ['to write', 'write', 'wrote', 'written', 'writing', 'writes', false],
        ['to provide', 'provide', 'provided', 'provided', 'providing', 'provides', true],
        ['to sit', 'sit', 'sat', 'sat', 'sitting', 'sits', false],
        ['to stand', 'stand', 'stood', 'stood', 'standing', 'stands', false],
        ['to lose', 'lose', 'lost', 'lost', 'losing', 'loses', false],
        ['to pay', 'pay', 'paid', 'paid', 'paying', 'pays', false],
        ['to meet', 'meet', 'met', 'met', 'meeting', 'meets', false],
        ['to include', 'include', 'included', 'included', 'including', 'includes', true],
        ['to continue', 'continue', 'continued', 'continued', 'continuing', 'continues', true],
        ['to set', 'set', 'set', 'set', 'setting', 'sets', false],
        ['to learn', 'learn', 'learned / learnt', 'learned / learnt', 'learning', 'learns', true],
        ['to change', 'change', 'changed', 'changed', 'changing', 'changes', true],
        ['to lead', 'lead', 'led', 'led', 'leading', 'leads', false],
        ['to understand', 'understand', 'understood', 'understood', 'understanding', 'understands', false],
        ['to watch', 'watch', 'watched', 'watched', 'watching', 'watches', true],
        ['to follow', 'follow', 'followed', 'followed', 'following', 'follows', true],
        ['to stop', 'stop', 'stopped', 'stopped', 'stopping', 'stops', true],
        ['to create', 'create', 'created', 'created', 'creating', 'creates', true],
        ['to speak', 'speak', 'spoke', 'spoken', 'speaking', 'speaks', false],
        ['to read', 'read', 'read', 'read', 'reading', 'reads', false],
        ['to allow', 'allow', 'allowed', 'allowed', 'allowing', 'allows', true],
        ['to add', 'add', 'added', 'added', 'adding', 'adds', true],
        ['to spend', 'spend', 'spent', 'spent', 'spending', 'spends', false],
        ['to grow', 'grow', 'grew', 'grown', 'growing', 'grows', false],
        ['to open', 'open', 'opened', 'opened', 'opening', 'opens', true],
        ['to walk', 'walk', 'walked', 'walked', 'walking', 'walks', true],
        ['to win', 'win', 'won', 'won', 'winning', 'wins', false],
        ['to offer', 'offer', 'offered', 'offered', 'offering', 'offers', true],
        ['to remember', 'remember', 'remembered', 'remembered', 'remembering', 'remembers', true],
        ['to love', 'love', 'loved', 'loved', 'loving', 'loves', true],
        ['to consider', 'consider', 'considered', 'considered', 'considering', 'considers', true],
        ['to appear', 'appear', 'appeared', 'appeared', 'appearing', 'appears', true],
        ['to buy', 'buy', 'bought', 'bought', 'buying', 'buys', false],
        ['to wait', 'wait', 'waited', 'waited', 'waiting', 'waits', true],
        ['to serve', 'serve', 'served', 'served', 'serving', 'serves', true],
        ['to die', 'die', 'died', 'died', 'dying', 'dies', true],
        ['to send', 'send', 'sent', 'sent', 'sending', 'sends', false],
        ['to expect', 'expect', 'expected', 'expected', 'expecting', 'expects', true],
        ['to build', 'build', 'built', 'built', 'building', 'builds', false],
        ['to stay', 'stay', 'stayed', 'stayed', 'staying', 'stays', true],
        ['to fall', 'fall', 'fell', 'fallen', 'falling', 'falls', false],
        ['to cut', 'cut', 'cut', 'cut', 'cutting', 'cuts', false],
        ['to reach', 'reach', 'reached', 'reached', 'reaching', 'reaches', true],
        ['to decide', 'decide', 'decided', 'decided', 'deciding', 'decides', true],
        ['to raise', 'raise', 'raised', 'raised', 'raising', 'raises', true],
        ['to pass', 'pass', 'passed', 'passed', 'passing', 'passes', true],
        ['to sell', 'sell', 'sold', 'sold', 'selling', 'sells', false],
        ['to require', 'require', 'required', 'required', 'requiring', 'requires', true],
        ['to report', 'report', 'reported', 'reported', 'reporting', 'reports', true],
        ['to choose', 'choose', 'chose', 'chosen', 'choosing', 'chooses', false],
        ['to drive', 'drive', 'drove', 'driven', 'driving', 'drives', false],
        ['to eat', 'eat', 'ate', 'eaten', 'eating', 'eats', false],
        ['to teach', 'teach', 'taught', 'taught', 'teaching', 'teaches', false],
    ];

    let searchQuery = '';
    let filterType = 'all'; // 'all' | 'regular' | 'irregular'
    let isRendered = false;

    function esc(s) {
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function speakVerbForms(rowIdx) {
        const row = TOP_100_VERBS[rowIdx];
        if (!row) return;
        const phrase = `${row[1].split(' ')[0]}, ${row[2].split('/')[0].trim()}, ${row[3].split('/')[0].trim()}, ${row[4]}, ${row[5]}`;
        if (typeof global.speakUniversalAudio === 'function') {
            global.speakUniversalAudio(phrase, 'en');
        } else if (typeof global.playCloudAudio === 'function') {
            global.playCloudAudio(phrase, 'en', null);
        } else if (global.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined') {
            try {
                global.speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(phrase);
                u.lang = 'en-US';
                u.rate = 0.92;
                global.speechSynthesis.speak(u);
            } catch (_) {}
        }
    }

    function getFilteredRows() {
        const q = searchQuery.trim().toLowerCase();
        return TOP_100_VERBS.map((r, idx) => ({ r, idx })).filter(({ r }) => {
            if (filterType === 'regular' && !r[6]) return false;
            if (filterType === 'irregular' && r[6]) return false;
            if (!q) return true;
            return r.slice(0, 6).some(cell => String(cell).toLowerCase().includes(q));
        });
    }

    function renderTableBodyOnly() {
        const tbody = document.getElementById('verbsTableBody');
        const countEl = document.getElementById('verbsMatchCount');
        if (!tbody) return;
        const rows = getFilteredRows();
        if (countEl) countEl.textContent = `${rows.length} of ${TOP_100_VERBS.length} verbs`;
        if (!rows.length) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:24px;">No matching verbs found. Try another search term.</td></tr>';
            return;
        }
        tbody.innerHTML = rows.map(({ r, idx }) => `
            <tr>
                <td class="verbs-idx-col">${idx + 1}</td>
                <td><strong>${esc(r[0])}</strong></td>
                <td>${esc(r[1])}</td>
                <td>${esc(r[2])}</td>
                <td>${esc(r[3])}</td>
                <td>${esc(r[4])}</td>
                <td>${esc(r[5])}</td>
                <td>
                    <span class="verb-type-tag ${r[6] ? 'reg' : 'irr'}">${r[6] ? 'Regular' : 'Irregular'}</span>
                    <button type="button" class="verb-speak-btn" data-verb-idx="${idx}" title="Hear forms aloud">🔊</button>
                </td>
            </tr>
        `).join('');
    }

    function renderVerbsPanel() {
        const mount = document.getElementById('verbsStudioMount');
        if (!mount) return;
        const guideHtml = VERB_GUIDE.map(g => `
            <div class="verbs-guide-card">
                <div class="verbs-guide-head">
                    <span class="verbs-form-badge">${esc(g.tag)}</span>
                    <strong>${esc(g.title)}</strong>
                </div>
                <p class="verbs-guide-rule">${esc(g.rule)}</p>
                <div class="verbs-guide-ex"><em>Example:</em> "${esc(g.example)}"</div>
            </div>
        `).join('');

        mount.innerHTML = `
            <div class="verbs-studio-card">
                <div class="verbs-studio-head">
                    <div>
                        <span class="vocab-eyebrow">English Grammar Reference</span>
                        <h2 class="verbs-studio-title">Top 100 Most Used Verbs in English (Infinitive to V5)</h2>
                        <p class="verbs-studio-sub">Learn what each verb form means with quick examples, then study or listen to all 100 essential verbs.</p>
                    </div>
                    <button type="button" class="verbs-close-btn" id="verbsCloseBtn" aria-label="Close Verbs Reference">&times; Close</button>
                </div>

                <div class="verbs-guide-grid">${guideHtml}</div>

                <div class="verbs-controls">
                    <input type="search" id="verbsSearchInput" class="verbs-search-input" placeholder="Search any verb form (e.g. went, written, speaking, tries)..." value="${esc(searchQuery)}">
                    <div class="verbs-filter-pills">
                        <button type="button" class="verbs-filter-btn ${filterType === 'all' ? 'active' : ''}" data-vfilter="all">All (100)</button>
                        <button type="button" class="verbs-filter-btn ${filterType === 'irregular' ? 'active' : ''}" data-vfilter="irregular">Irregular</button>
                        <button type="button" class="verbs-filter-btn ${filterType === 'regular' ? 'active' : ''}" data-vfilter="regular">Regular</button>
                    </div>
                    <span id="verbsMatchCount" class="verbs-match-count">100 of 100 verbs</span>
                </div>

                <div class="verbs-table-wrap">
                    <table class="verbs-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Infinitive</th>
                                <th>V1 (Base)</th>
                                <th>V2 (Past)</th>
                                <th>V3 (Participle)</th>
                                <th>V4 (V-ing)</th>
                                <th>V5 (He/She/It)</th>
                                <th>Pattern &amp; Audio</th>
                            </tr>
                        </thead>
                        <tbody id="verbsTableBody"></tbody>
                    </table>
                </div>
            </div>
        `;

        mount.querySelector('#verbsCloseBtn')?.addEventListener('click', closeVerbs);
        mount.querySelector('#verbsSearchInput')?.addEventListener('input', (e) => {
            searchQuery = e.target.value || '';
            renderTableBodyOnly();
        });
        mount.querySelectorAll('.verbs-filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                filterType = btn.getAttribute('data-vfilter') || 'all';
                mount.querySelectorAll('.verbs-filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                renderTableBodyOnly();
            });
        });
        mount.querySelector('#verbsTableBody')?.addEventListener('click', (e) => {
            const btn = e.target && e.target.closest ? e.target.closest('.verb-speak-btn') : null;
            if (!btn) return;
            const idx = parseInt(btn.getAttribute('data-verb-idx'), 10);
            if (!isNaN(idx)) speakVerbForms(idx);
        });
        isRendered = true;
        renderTableBodyOnly();
    }

    function openVerbs() {
        const sec = document.getElementById('verbsStudioSection');
        if (!sec) return;
        if (!isRendered) renderVerbsPanel();
        sec.classList.remove('hidden');
        sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function closeVerbs() {
        const sec = document.getElementById('verbsStudioSection');
        if (sec) sec.classList.add('hidden');
    }

    function toggleVerbs() {
        const sec = document.getElementById('verbsStudioSection');
        if (!sec) return;
        if (sec.classList.contains('hidden')) openVerbs();
        else closeVerbs();
    }

    global.TalkVanceVerbs = {
        open: openVerbs,
        close: closeVerbs,
        toggle: toggleVerbs,
        count: () => TOP_100_VERBS.length,
    };
})(window);
