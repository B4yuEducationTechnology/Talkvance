/**
 * TalkVance Universal Tap-a-Word Translation & Pronunciation Popover
 * Powers word-level tap-to-translate + instant audio across Roleplay (7 languages)
 * and Speaking-First Grammar (English & Italian), including Japanese Intl.Segmenter.
 */
(function (global) {
    'use strict';

    const TRANS_CACHE = {};
    const TARGET_KEY = 'talkvance_wordtap_en_target';
    let enTargetLang = localStorage.getItem(TARGET_KEY) || 'id';
    let reqSeq = 0;
    let activeSpan = null;
    let lastWordInfo = null;

    const SVG_VOL = '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';

    function esc(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function cleanWord(tok) {
        return String(tok || '')
            .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
            .trim();
    }

    function renderHtml(text, lang) {
        const raw = String(text || '');
        const l = String(lang || 'en').toLowerCase().trim();
        if (!raw) return '';

        if (l === 'ja') {
            let parts = [];
            if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
                const seg = new Intl.Segmenter('ja', { granularity: 'word' });
                for (const s of seg.segment(raw)) {
                    parts.push({ txt: s.segment, isWord: Boolean(s.isWordLike) });
                }
            } else {
                const re = /[^\s、。「」！？,.\n]+|[\s、。「」！？,.\n]+/g;
                let m;
                while ((m = re.exec(raw)) !== null) {
                    parts.push({ txt: m[0], isWord: !/^[\s、。「」！？,.\n]+$/.test(m[0]) });
                }
            }
            return parts.map(p => {
                const w = cleanWord(p.txt);
                if (!p.isWord || !w) return esc(p.txt);
                return `<span class="tv-tap-word" data-tv-word="${esc(w)}" data-tv-lang="${esc(l)}" title="Tap to translate &amp; hear">${esc(p.txt)}</span>`;
            }).join('');
        }

        return raw.split(/(\s+)/).map(tok => {
            if (!tok || /^\s+$/.test(tok)) return tok;
            const w = cleanWord(tok);
            if (!w) return esc(tok);
            return `<span class="tv-tap-word" data-tv-word="${esc(w)}" data-tv-lang="${esc(l)}" title="Tap to translate &amp; hear">${esc(tok)}</span>`;
        }).join('');
    }

    function ensurePopover() {
        let pop = document.getElementById('tvWordTapPopover');
        if (!pop) {
            pop = document.createElement('div');
            pop.id = 'tvWordTapPopover';
            pop.className = 'tv-wordtap-pop hidden';
            pop.setAttribute('role', 'dialog');
            pop.setAttribute('aria-label', 'Word translation and pronunciation');
            pop.innerHTML = `
                <div class="tv-wt-top">
                    <span id="tvWtWord" class="tv-wt-word"></span>
                    <div class="tv-wt-controls">
                        <select id="tvWtTargetSelect" class="tv-wt-select hidden" aria-label="Target language">
                            <option value="id">ID</option>
                            <option value="tr">TR</option>
                            <option value="es">ES</option>
                            <option value="it">IT</option>
                            <option value="de">DE</option>
                            <option value="az">AZ</option>
                            <option value="ja">JA</option>
                            <option value="ko">KO</option>
                            <option value="ar">AR</option>
                            <option value="fr">FR</option>
                        </select>
                        <button type="button" id="tvWtSpeakBtn" class="tv-wt-speak-btn" title="Hear pronunciation">${SVG_VOL} Hear</button>
                        <button type="button" id="tvWtCloseBtn" class="tv-wt-close" aria-label="Close">&times;</button>
                    </div>
                </div>
                <div id="tvWtMeaning" class="tv-wt-meaning">Translating...</div>
                <div class="tv-wt-footer">
                    <button type="button" id="tvWtSaveSrsBtn" class="tv-wt-srs-btn">+ Save to Flashcards</button>
                </div>
            `;
            document.body.appendChild(pop);

            const closeBtn = pop.querySelector('#tvWtCloseBtn');
            if (closeBtn) closeBtn.addEventListener('click', hidePopover);

            const sel = pop.querySelector('#tvWtTargetSelect');
            if (sel) {
                sel.value = enTargetLang;
                sel.addEventListener('change', () => {
                    enTargetLang = sel.value || 'id';
                    try { localStorage.setItem(TARGET_KEY, enTargetLang); } catch (e) {}
                    if (lastWordInfo) {
                        inspectWord(lastWordInfo.el, lastWordInfo.word, lastWordInfo.lang, true);
                    }
                });
            }
        }
        return pop;
    }

    function hidePopover() {
        const pop = document.getElementById('tvWordTapPopover');
        if (pop) pop.classList.add('hidden');
        if (activeSpan) {
            activeSpan.classList.remove('tv-tap-active');
            activeSpan = null;
        }
    }

    function positionPopover(pop, anchorEl) {
        if (!anchorEl) return;
        const rect = anchorEl.getBoundingClientRect();
        pop.classList.remove('hidden');
        const pw = Math.min(310, window.innerWidth - 20);
        pop.style.width = pw + 'px';
        const ph = pop.offsetHeight || 86;

        let left = rect.left + rect.width / 2 - pw / 2;
        left = Math.max(10, Math.min(window.innerWidth - pw - 10, left));

        let top = rect.top - ph - 10;
        if (top < 12) {
            top = rect.bottom + 10;
        }
        if (top + ph > window.innerHeight - 10) {
            top = Math.max(12, window.innerHeight - ph - 12);
        }

        pop.style.left = Math.round(left) + 'px';
        pop.style.top = Math.round(top) + 'px';
    }

    function playWordAudio(word, lang) {
        if (!word) return;
        if (global.TalkVanceAudio) {
            global.TalkVanceAudio.playText(word, lang || 'en', 0.92);
        }
    }

    async function inspectWord(el, rawWord, lang, skipAudio) {
        const word = cleanWord(rawWord) || String(rawWord || '').trim();
        if (!word) return;
        const srcLang = String(lang || 'en').toLowerCase().trim();

        if (activeSpan) activeSpan.classList.remove('tv-tap-active');
        activeSpan = el || null;
        if (activeSpan) activeSpan.classList.add('tv-tap-active');
        lastWordInfo = { el, word, lang: srcLang };

        const pop = ensurePopover();
        const wordEl = pop.querySelector('#tvWtWord');
        const meaningEl = pop.querySelector('#tvWtMeaning');
        const speakBtn = pop.querySelector('#tvWtSpeakBtn');
        const sel = pop.querySelector('#tvWtTargetSelect');

        if (wordEl) wordEl.textContent = word;
        if (sel) {
            sel.value = enTargetLang;
            sel.classList.toggle('hidden', srcLang !== 'en');
        }
        if (speakBtn) {
            speakBtn.onclick = () => playWordAudio(word, srcLang);
        }
        const saveSrsBtn = pop.querySelector('#tvWtSaveSrsBtn');
        if (saveSrsBtn) {
            saveSrsBtn.disabled = false;
            saveSrsBtn.textContent = '+ Save to Flashcards';
            saveSrsBtn.onclick = () => {
                const meaningTxt = (meaningEl && meaningEl.textContent || '').trim();
                if (!meaningTxt || meaningTxt === 'Translating...') return;
                if (global.TalkVanceCloud && global.TalkVanceCloud.srs) {
                    global.TalkVanceCloud.srs.addCard({
                        front: word,
                        back: meaningTxt,
                        lang: srcLang,
                        source: 'word_tap',
                    });
                    saveSrsBtn.textContent = 'Saved to SRS Deck!';
                    saveSrsBtn.disabled = true;
                }
            };
        }

        if (!skipAudio) {
            playWordAudio(word, srcLang);
        }

        const tgtLang = srcLang === 'en' ? enTargetLang : 'en';
        const cacheKey = `${srcLang}|${tgtLang}|${word.toLowerCase()}`;
        if (TRANS_CACHE[cacheKey]) {
            if (meaningEl) meaningEl.textContent = TRANS_CACHE[cacheKey];
            positionPopover(pop, el);
            return;
        }

        if (meaningEl) meaningEl.textContent = 'Translating...';
        positionPopover(pop, el);

        const mySeq = ++reqSeq;
        try {
            const res = await fetch('/translate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: word, source_lang: srcLang, target_lang: tgtLang }),
            });
            const data = await res.json();
            if (mySeq !== reqSeq) return;
            const tr = String((data && data.translated_text) || '').trim();
            if (tr) {
                TRANS_CACHE[cacheKey] = tr;
                if (meaningEl) meaningEl.textContent = tr;
            } else {
                if (meaningEl) meaningEl.textContent = 'Tap Hear to listen (offline)';
            }
            positionPopover(pop, el);
        } catch (err) {
            if (mySeq !== reqSeq) return;
            if (meaningEl) meaningEl.textContent = 'Tap Hear to listen (offline)';
        }
    }

    document.addEventListener('click', function (e) {
        const tapEl = e.target && e.target.closest ? e.target.closest('.tv-tap-word') : null;
        if (tapEl) {
            e.stopPropagation();
            const w = tapEl.getAttribute('data-tv-word') || tapEl.textContent || '';
            const l = tapEl.getAttribute('data-tv-lang') || 'en';
            inspectWord(tapEl, w, l, false);
            return;
        }
        const pop = document.getElementById('tvWordTapPopover');
        if (pop && !pop.classList.contains('hidden') && !pop.contains(e.target)) {
            hidePopover();
        }
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') hidePopover();
    });

    window.addEventListener('scroll', hidePopover, { passive: true });

    global.TalkVanceWordTap = {
        renderHtml,
        inspectWord,
        hide: hidePopover,
    };
})(window);
