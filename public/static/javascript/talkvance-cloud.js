/**
 * TalkVance Cloud Accounts, Cross-Device Progress Sync & SM-2 Spaced Repetition Engine
 * - Firebase Auth (Email/Password + Google Sign-In) + Cloud Firestore (Spark Free Plan)
 * - Offline-safe: dynamic ESM import so Guest Mode & local SRS work 100% offline too.
 * - Quota-friendly: stores progress & SRS in 2 compact Firestore docs per student
 *   (users/{uid}/sync/progress and users/{uid}/sync/srs) with 2.2s debounced writes.
 */
(function (global) {
    'use strict';

    const FIREBASE_VER = '13.4.0';
    const FIREBASE_CONFIG = {
        apiKey: 'AIzaSyB3kWVyv3lZhJICbtoHCFGrvTfBnPOjP00',
        authDomain: 'talkvance-3d888.firebaseapp.com',
        projectId: 'talkvance-3d888',
        storageBucket: 'talkvance-3d888.firebasestorage.app',
        messagingSenderId: '869732200043',
        appId: '1:869732200043:web:fdc7365751985471800b2e',
        measurementId: 'G-NXVJ3Z3428'
    };

    const SRS_KEY = 'talkvance_srs_deck_v1';
    const STREAK_KEY = 'talkvance_streak_v1';
    const IELTS_PROG_KEY = 'talkvance_ielts_progress_v1';
    const ROLEPLAY_PROG_KEY = 'talkvance_conv_progress_v1';
    const LAST_ACT_KEY = 'talkvance_last_activity_v1';
    const CLASS_JOINED_KEY = 'talkvance_joined_class_v1';
    const TEACHER_CLASSES_KEY = 'talkvance_teacher_classes_v1';
    const SYNC_KEYS = [
        'talkvance_grammar_progress_v2',
        'talkvance_grammar_exams_v1',
        IELTS_PROG_KEY,
        ROLEPLAY_PROG_KEY,
        LAST_ACT_KEY,
        'talkvance_site_lang',
        'talkvance_theme',
        STREAK_KEY
    ];

    const STARTER_PACKS = {
        en: [
            { front: 'To be honest, ...', back: 'Natural opener to share a candid opinion (IELTS & everyday speech)', example: 'To be honest, I prefer studying in the morning when the house is quiet.' },
            { front: 'Strike a balance', back: 'Find a fair middle ground between two competing priorities', example: 'Remote workers often try to strike a balance between focus and flexibility.' },
            { front: 'End up (+ V-ing)', back: 'Unexpectedly reach a final result or situation', example: 'We planned a short coffee chat, but we ended up talking for two hours.' },
            { front: 'It depends on ...', back: 'Flexible bridge when an answer varies by situation', example: 'It depends on the weather, though I usually walk to work.' },
            { front: 'Get used to (+ V-ing)', back: 'Gradually become comfortable with something new', example: 'It took a month to get used to waking up at 6 AM.' },
            { front: 'On the other hand, ...', back: 'Smooth contrast linker to present a second perspective', example: 'City life is exciting; on the other hand, rent can be exhausting.' }
        ],
        fr: [
            { front: 'Je voudrais ...', back: 'I would like ... (polite request in cafes and shops)', example: 'Bonjour, je voudrais un café allongé, s’il vous plaît.' },
            { front: 'En fait, ...', back: 'Actually / In fact (natural spoken conversation linker)', example: 'En fait, j’habite à Lyon depuis deux ans.' },
            { front: 'Ça marche !', back: 'Sounds good! / Deal! (everyday spoken agreement)', example: 'On se retrouve à 18 heures ? Oui, ça marche !' },
            { front: 'Il faut (+ infinitive)', back: 'One must / It is necessary to ...', example: 'Il faut pratiquer dix minutes chaque jour.' },
            { front: 'Du coup, ...', back: 'So / As a result (very common French spoken connector)', example: 'Le train était annulé, du coup j’ai pris le bus.' },
            { front: 'Avoir hâte de ...', back: 'To look forward to ...', example: 'J’ai hâte de visiter Paris cet été.' }
        ],
        de: [
            { front: 'Ich hätte gern ...', back: 'I would like ... (polite ordering in cafes/restaurants)', example: 'Ich hätte gern einen Kaffee mit Hafermilch, bitte.' },
            { front: 'Eigentlich ...', back: 'Actually / Really (softens opinions in natural German)', example: 'Eigentlich lerne ich am liebsten morgens.' },
            { front: 'Es kommt darauf an', back: 'It depends (essential spoken bridge)', example: 'Es kommt darauf an, wie viel Zeit ich habe.' },
            { front: 'Auf jeden Fall!', back: 'Definitely! / In any case!', example: 'Kommst du morgen mit? Auf jeden Fall!' },
            { front: 'Lust haben auf (+ Akk.)', back: 'To feel like / be in the mood for ...', example: 'Ich habe heute Lust auf frische Pasta.' },
            { front: 'Deshalb ... (+ Verb)', back: 'Therefore / That is why (verb comes right after in Position 2)', example: 'Es regnet stark, deshalb nehme ich den Zug.' }
        ],
        it: [
            { front: 'Vorrei ...', back: 'I would like ... (polite everyday request)', example: 'Buongiorno, vorrei un cappuccino e un cornetto, per favore.' },
            { front: 'Secondo me, ...', back: 'In my opinion, ...', example: 'Secondo me, parlare ogni giorno è il metodo migliore.' },
            { front: 'Non vedo l’ora di ...', back: 'I can’t wait to ...', example: 'Non vedo l’ora di viaggiare in Italia.' },
            { front: 'Dipende da ...', back: 'It depends on ...', example: 'Dipende dal traffico, ma di solito arrivo in venti minuti.' },
            { front: 'Va bene!', back: 'Sounds good! / Okay!', example: 'Ci vediamo alle sette? Sì, va bene!' },
            { front: 'Avere bisogno di ...', back: 'To need ...', example: 'Ho bisogno di un po’ di tempo per pensarci.' }
        ],
        es: [
            { front: 'Quisiera ... / Me gustaría ...', back: 'I would like ... (polite request)', example: 'Hola, quisiera un café con leche, por favor.' },
            { front: 'En realidad, ...', back: 'Actually / In reality, ...', example: 'En realidad, prefiero estudiar con audios reales.' },
            { front: 'Depende de ...', back: 'It depends on ...', example: 'Depende del día, pero casi siempre salgo a caminar.' },
            { front: 'Tener ganas de ...', back: 'To feel like doing something', example: 'Hoy tengo muchas ganas de cocinar algo nuevo.' },
            { front: 'Por otro lado, ...', back: 'On the other hand, ...', example: 'Trabajar desde casa ahorra tiempo; por otro lado, extraño al equipo.' },
            { front: '¡Qué buena idea!', back: 'What a great idea!', example: '¿Practicamos diez minutos ahora? ¡Qué buena idea!' }
        ],
        az: [
            { front: 'Zəhmət olmasa', back: 'Please (polite essential phrase)', example: 'Bir çay, zəhmət olmasa.' },
            { front: 'Məncə, ...', back: 'In my opinion, ...', example: 'Məncə, hər gün danışmaq ən yaxşı yoldur.' },
            { front: 'Əslində, ...', back: 'Actually, ...', example: 'Əslində, mən səhərlər daha yaxşı öyrənirəm.' },
            { front: 'Buna görə də ...', back: 'Therefore / Because of this ...', example: 'Vaxtım az idi, buna görə də taksi götürdüm.' },
            { front: 'Xahiş edirəm', back: 'Please / You’re welcome (formal polite)', example: 'Xahiş edirəm, bir az yavaş danışın.' },
            { front: 'Çox sağ olun', back: 'Thank you very much', example: 'Köməyiniz üçün çox sağ olun!' }
        ],
        ja: [
            { front: 'すみません', back: 'Excuse me / Sorry (polite attention getter)', example: 'すみません、メニューをおねがいします。' },
            { front: '〜をおねがいします', back: 'Please give me ... (ordering & requests)', example: 'コーヒーをひとつおねがいします。' },
            { front: 'じつは、...', back: 'Actually / To tell the truth, ...', example: 'じつは、まいにちにほんごをはなしています。' },
            { front: '〜とおもいます', back: 'I think that ...', example: 'まいにちれんしゅうするのがいちばんだとおもいます。' },
            { front: 'だいじょうぶです', back: 'It’s okay / I’m fine / No thank you', example: 'ふくろはいりますか？いいえ、だいじょうぶです。' },
            { front: 'なるほど', back: 'I see / That makes sense (active listening)', example: 'なるほど、そうやってつかうんですね。' }
        ],
        ko: [
            { front: '〜 주세요', back: 'Please give me ... (ordering & polite requests)', example: '아이스 아메리카노 한 잔 주세요.' },
            { front: '사실은 ...', back: 'Actually / To be honest, ...', example: '사실은 매일 조금씩 한국어를 연습해요.' },
            { front: '괜찮아요', back: 'It’s okay / I’m fine', example: '조금 늦어도 괜찮아요.' },
            { front: '〜(으)ㄴ 것 같아요', back: 'I think / It seems like ... (natural polite softener)', example: '오늘 날씨가 정말 좋은 것 같아요.' },
            { front: '그래서 ...', back: 'So / Therefore ...', example: '시간이 없어서 택시를 탔어요.' },
            { front: '감사합니다', back: 'Thank you very much', example: '도와주셔서 정말 감사합니다!' }
        ]
    };

    // Firebase runtime handles (populated lazily by initFirebase)
    let fbAuth = null;
    let fbDb = null;
    let fbMod = null;
    let currentUser = null;
    let firebaseReady = false;
    let syncStatus = 'guest'; // 'guest' | 'syncing' | 'synced' | 'offline' | 'error'
    let lastSyncedAt = null;
    let pushTimer = null;
    let isApplyingCloud = false;

    function esc(s) {
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function safeJsonParse(raw, fallback) {
        try {
            const v = JSON.parse(raw);
            return v !== null && v !== undefined ? v : fallback;
        } catch (_) {
            return fallback;
        }
    }

    function todayKey() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    // -------------------------------------------------------------------------
    // Daily Study Streak Tracking
    // -------------------------------------------------------------------------
    function loadStreak() {
        const st = safeJsonParse(localStorage.getItem(STREAK_KEY), null);
        if (st && typeof st === 'object') {
            return {
                dates: Array.isArray(st.dates) ? st.dates : [],
                totalReviews: Number(st.totalReviews || 0),
                updatedAt: Number(st.updatedAt || 0),
            };
        }
        return { dates: [], totalReviews: 0, updatedAt: 0 };
    }

    function computeStreakDays(dates) {
        if (!Array.isArray(dates) || !dates.length) return 0;
        const set = new Set(dates);
        const cur = new Date();
        const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        if (!set.has(fmt(cur))) {
            cur.setDate(cur.getDate() - 1);
            if (!set.has(fmt(cur))) return 0;
        }
        let streak = 0;
        while (set.has(fmt(cur))) {
            streak += 1;
            cur.setDate(cur.getDate() - 1);
        }
        return streak;
    }

    function recordStudyActivity(reviewsDelta = 1) {
        const st = loadStreak();
        const td = todayKey();
        if (!st.dates.includes(td)) st.dates.push(td);
        if (st.dates.length > 365) st.dates = st.dates.slice(-365);
        st.totalReviews = Number(st.totalReviews || 0) + reviewsDelta;
        st.updatedAt = Date.now();
        localStorage.setItem(STREAK_KEY, JSON.stringify(st));
        scheduleCloudPush();
        if (typeof updateHeaderAccountUI === 'function') updateHeaderAccountUI();
        return st;
    }

    // -------------------------------------------------------------------------
    // SM-2 Spaced Repetition Flashcard Engine
    // -------------------------------------------------------------------------
    function loadDeckRaw() {
        const raw = safeJsonParse(localStorage.getItem(SRS_KEY), []);
        return Array.isArray(raw) ? raw : [];
    }

    function saveDeckRaw(cards) {
        localStorage.setItem(SRS_KEY, JSON.stringify(cards));
        scheduleCloudPush();
        updateHeaderAccountUI();
        window.dispatchEvent(new CustomEvent('talkvance:srs-updated'));
    }

    function getActiveCards(langFilter = 'all') {
        const all = loadDeckRaw().filter(c => c && !c._deleted);
        if (!langFilter || langFilter === 'all') return all;
        return all.filter(c => (c.lang || 'en').toLowerCase() === langFilter.toLowerCase());
    }

    function getDueCards(langFilter = 'all') {
        const now = Date.now();
        return getActiveCards(langFilter)
            .filter(c => !c.dueAt || Number(c.dueAt) <= now)
            .sort((a, b) => Number(a.dueAt || 0) - Number(b.dueAt || 0));
    }

    function makeCardId(front, lang) {
        const base = `${(lang || 'en').toLowerCase()}_${String(front || '').toLowerCase().trim().slice(0, 40)}`;
        let h = 0;
        for (let i = 0; i < base.length; i++) h = ((h << 5) - h + base.charCodeAt(i)) | 0;
        return 'srs_' + Math.abs(h).toString(36) + '_' + Date.now().toString(36).slice(-4);
    }

    function addSrsCard({ front, back, example = '', lang = 'en', source = 'custom' }) {
        const f = String(front || '').trim();
        const b = String(back || '').trim();
        if (!f || !b) return null;
        const l = String(lang || 'en').toLowerCase().trim();
        const deck = loadDeckRaw();
        const dup = deck.find(c => !c._deleted && (c.lang || 'en') === l && String(c.front || '').toLowerCase().trim() === f.toLowerCase());
        if (dup) {
            dup.back = b;
            if (example) dup.example = String(example).trim();
            dup.updatedAt = Date.now();
            saveDeckRaw(deck);
            return { card: dup, duplicate: true };
        }
        const card = {
            id: makeCardId(f, l),
            front: f,
            back: b,
            example: String(example || '').trim(),
            lang: l,
            source: String(source || 'custom'),
            reps: 0,
            interval: 0,      // days
            ease: 2.5,
            lapses: 0,
            dueAt: Date.now(),
            createdAt: Date.now(),
            updatedAt: Date.now(),
        };
        deck.unshift(card);
        saveDeckRaw(deck);
        return { card, duplicate: false };
    }

    function deleteSrsCard(cardId) {
        const deck = loadDeckRaw();
        const hit = deck.find(c => c && c.id === cardId);
        if (!hit) return false;
        hit._deleted = true;
        hit.updatedAt = Date.now();
        saveDeckRaw(deck);
        return true;
    }

    /**
     * Exact SM-2 interval preview for ratings 1 (Again), 2 (Hard), 3 (Good), 4 (Easy)
     */
    function computeSm2Next(card, rating) {
        const now = Date.now();
        const DAY = 86400000;
        let reps = Number(card.reps || 0);
        let interval = Number(card.interval || 0);
        let ease = Number(card.ease || 2.5);
        let lapses = Number(card.lapses || 0);

        if (rating === 1) {
            // Again: re-learn in 10 minutes
            reps = 0;
            interval = 0;
            ease = Math.max(1.3, Number((ease - 0.2).toFixed(2)));
            lapses += 1;
            return { reps, interval, ease, lapses, dueAt: now + 10 * 60 * 1000, label: '<10m' };
        }
        if (rating === 2) {
            // Hard
            ease = Math.max(1.3, Number((ease - 0.15).toFixed(2)));
            interval = reps === 0 ? 1 : Math.max(1, Math.round(interval * 1.2));
            reps = Math.max(1, reps);
            return { reps, interval, ease, lapses, dueAt: now + interval * DAY, label: `${interval}d` };
        }
        if (rating === 3) {
            // Good
            if (reps === 0) interval = 1;
            else if (reps === 1) interval = 6;
            else interval = Math.max(interval + 1, Math.round(interval * ease));
            reps += 1;
            return { reps, interval, ease, lapses, dueAt: now + interval * DAY, label: `${interval}d` };
        }
        // Easy (4)
        ease = Math.min(3.2, Number((ease + 0.15).toFixed(2)));
        if (reps === 0) interval = 4;
        else if (reps === 1) interval = 8;
        else interval = Math.max(interval + 2, Math.round(interval * ease * 1.3));
        reps += 1;
        return { reps, interval, ease, lapses, dueAt: now + interval * DAY, label: `${interval}d` };
    }

    function rateSrsCard(cardId, rating) {
        const deck = loadDeckRaw();
        const card = deck.find(c => c && c.id === cardId && !c._deleted);
        if (!card) return null;
        const next = computeSm2Next(card, rating);
        card.reps = next.reps;
        card.interval = next.interval;
        card.ease = next.ease;
        card.lapses = next.lapses;
        card.dueAt = next.dueAt;
        card.lastReviewedAt = Date.now();
        card.updatedAt = Date.now();
        saveDeckRaw(deck);
        recordStudyActivity(1);
        return card;
    }

    function loadStarterPack(langCode) {
        const code = String(langCode || 'en').toLowerCase();
        const pack = STARTER_PACKS[code] || STARTER_PACKS.en;
        let added = 0;
        pack.forEach(item => {
            const res = addSrsCard({ ...item, lang: code, source: 'starter_pack' });
            if (res && !res.duplicate) added += 1;
        });
        return added;
    }

    function exportDeckJson() {
        return JSON.stringify({
            version: 1,
            exportedAt: new Date().toISOString(),
            cards: getActiveCards('all'),
        }, null, 2);
    }

    /**
     * Generates an official Anki 2.1.54+ import-ready UTF-8 TSV (.txt) file.
     * Students simply open Anki -> File -> Import -> choose the .txt file.
     */
    function exportAnkiTsv(langFilter = 'all') {
        const cards = getActiveCards(langFilter);
        const cleanCell = (s) => String(s || '')
            .replace(/\r?\n/g, '<br>')
            .replace(/\t/g, ' ')
            .trim();
        const header = [
            '#separator:tab',
            '#html:true',
            '#notetype:Basic',
            '#deck:TalkVance Flashcards',
            '#tags column:3',
        ];
        const rows = cards.map(c => {
            const front = cleanCell(c.front);
            const backParts = [cleanCell(c.back)];
            if (c.example) {
                backParts.push(`<br><br><i>${cleanCell(c.example)}</i>`);
            }
            const langTag = `lang_${String(c.lang || 'en').replace(/[^a-z0-9_-]/gi, '').toLowerCase()}`;
            const tags = `talkvance ${langTag}`;
            return `${front}\t${backParts.join('')}\t${tags}`;
        });
        return header.concat(rows).join('\n');
    }

    function importDeckJson(jsonText) {
        const parsed = safeJsonParse(jsonText, null);
        const list = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.cards) ? parsed.cards : []);
        let added = 0;
        list.forEach(item => {
            if (item && item.front && item.back) {
                const res = addSrsCard({
                    front: item.front,
                    back: item.back,
                    example: item.example || '',
                    lang: item.lang || 'en',
                    source: item.source || 'import',
                });
                if (res && !res.duplicate) added += 1;
            }
        });
        return added;
    }

    // -------------------------------------------------------------------------
    // Cloud Progress & SRS Union-Merge (Never Loses Local Work!)
    // -------------------------------------------------------------------------
    function mergeGrammarProgress(localObj, cloudObj) {
        const out = { ...(cloudObj || {}), ...(localObj || {}) };
        const allKeys = new Set([...Object.keys(localObj || {}), ...Object.keys(cloudObj || {})]);
        allKeys.forEach(k => {
            const a = (localObj || {})[k];
            const b = (cloudObj || {})[k];
            if (a && b && typeof a === 'object' && typeof b === 'object') {
                out[k] = {
                    ...b,
                    ...a,
                    completed: Boolean(a.completed || b.completed),
                    bestScore: Math.max(Number(a.bestScore || a.score || 0), Number(b.bestScore || b.score || 0)),
                    score: Math.max(Number(a.score || 0), Number(b.score || 0)),
                };
            }
        });
        return out;
    }

    function mergeExamStore(localObj, cloudObj) {
        const out = { ...(cloudObj || {}), ...(localObj || {}) };
        const allKeys = new Set([...Object.keys(localObj || {}), ...Object.keys(cloudObj || {})]);
        allKeys.forEach(k => {
            const a = (localObj || {})[k];
            const b = (cloudObj || {})[k];
            if (a && b && typeof a === 'object' && typeof b === 'object') {
                out[k] = {
                    ...b,
                    ...a,
                    passed: Boolean(a.passed || b.passed),
                    score: Math.max(Number(a.score || 0), Number(b.score || 0)),
                };
            }
        });
        return out;
    }

    function mergeSrsDecks(localArr, cloudArr) {
        const map = new Map();
        [...(cloudArr || []), ...(localArr || [])].forEach(c => {
            if (!c || !c.id) return;
            const prev = map.get(c.id);
            if (!prev || Number(c.updatedAt || 0) >= Number(prev.updatedAt || 0)) {
                map.set(c.id, c);
            }
        });
        return Array.from(map.values());
    }

    function mergeStreaks(localSt, cloudSt) {
        const dates = Array.from(new Set([...(cloudSt?.dates || []), ...(localSt?.dates || [])])).sort().slice(-365);
        return {
            dates,
            totalReviews: Math.max(Number(localSt?.totalReviews || 0), Number(cloudSt?.totalReviews || 0)),
            updatedAt: Math.max(Number(localSt?.updatedAt || 0), Number(cloudSt?.updatedAt || 0)),
        };
    }

    function mergeRoleplayProgress(localObj, cloudObj) {
        const lObj = (localObj && typeof localObj === 'object') ? localObj : {};
        const cObj = (cloudObj && typeof cloudObj === 'object') ? cloudObj : {};
        const merged = { ...cObj, ...lObj };
        Object.keys(cObj).forEach(k => {
            const a = lObj[k];
            const b = cObj[k];
            if (a && b && typeof a === 'object' && typeof b === 'object') {
                merged[k] = {
                    ...b,
                    ...a,
                    completed: Boolean(a.completed || b.completed),
                    best: Math.max(Number(a.best || a.bestScore || 0), Number(b.best || b.bestScore || 0)),
                };
            }
        });
        return merged;
    }

    function mergeIeltsProgress(localObj, cloudObj) {
        const lMocks = Array.isArray(localObj?.mockHistory) ? localObj.mockHistory : [];
        const cMocks = Array.isArray(cloudObj?.mockHistory) ? cloudObj.mockHistory : [];
        const map = new Map();
        [...cMocks, ...lMocks].forEach(m => {
            if (!m) return;
            const k = `${m.mockId || m.title || 'm'}_${m.completedAt || 0}`;
            map.set(k, m);
        });
        const mergedMocks = Array.from(map.values())
            .sort((a, b) => Number(b.completedAt || 0) - Number(a.completedAt || 0))
            .slice(0, 30);
        const lParts = (localObj && localObj.partsDone) || {};
        const cParts = (cloudObj && cloudObj.partsDone) || {};
        const partsDone = { ...cParts, ...lParts };
        Object.keys(cParts).forEach(k => { partsDone[k] = Boolean(lParts[k] || cParts[k]); });
        const lastBand = mergedMocks[0]?.overallBand ?? localObj?.lastBand ?? cloudObj?.lastBand ?? null;
        return {
            partsDone,
            mockHistory: mergedMocks,
            lastBand,
            updatedAt: Math.max(Number(localObj?.updatedAt || 0), Number(cloudObj?.updatedAt || 0), Date.now()),
        };
    }

    function buildLocalProgressPayload() {
        return {
            grammarProgress: safeJsonParse(localStorage.getItem('talkvance_grammar_progress_v2'), {}),
            grammarExams: safeJsonParse(localStorage.getItem('talkvance_grammar_exams_v1'), {}),
            ieltsProgress: safeJsonParse(localStorage.getItem(IELTS_PROG_KEY), {}),
            roleplayProgress: safeJsonParse(localStorage.getItem(ROLEPLAY_PROG_KEY), {}),
            lastActivity: safeJsonParse(localStorage.getItem(LAST_ACT_KEY), null),
            streak: loadStreak(),
            siteLang: localStorage.getItem('talkvance_site_lang') || 'en',
            theme: localStorage.getItem('talkvance_theme') || 'light',
            updatedAt: Date.now(),
        };
    }

    async function pullAndMergeFromCloud(user) {
        if (!user || !fbDb || !fbMod) return;
        syncStatus = 'syncing';
        updateHeaderAccountUI();
        try {
            const { doc, getDoc, setDoc } = fbMod;
            const progRef = doc(fbDb, 'users', user.uid, 'sync', 'progress');
            const srsRef = doc(fbDb, 'users', user.uid, 'sync', 'srs');
            const [progSnap, srsSnap] = await Promise.all([getDoc(progRef), getDoc(srsRef)]);

            const localProg = buildLocalProgressPayload();
            const cloudProg = progSnap.exists() ? (progSnap.data() || {}) : {};
            const lAct = localProg.lastActivity;
            const cAct = cloudProg.lastActivity;
            const bestAct = (Number(cAct?.updatedAt || 0) > Number(lAct?.updatedAt || 0)) ? cAct : lAct;
            const mergedProg = {
                grammarProgress: mergeGrammarProgress(localProg.grammarProgress, cloudProg.grammarProgress),
                grammarExams: mergeExamStore(localProg.grammarExams, cloudProg.grammarExams),
                ieltsProgress: mergeIeltsProgress(localProg.ieltsProgress, cloudProg.ieltsProgress),
                roleplayProgress: mergeRoleplayProgress(localProg.roleplayProgress, cloudProg.roleplayProgress),
                lastActivity: bestAct || null,
                streak: mergeStreaks(localProg.streak, cloudProg.streak),
                siteLang: localProg.siteLang || cloudProg.siteLang || 'en',
                theme: localProg.theme || cloudProg.theme || 'light',
                updatedAt: Date.now(),
                displayName: user.displayName || '',
                email: user.email || '',
            };

            const localDeck = loadDeckRaw();
            const cloudDeck = srsSnap.exists() ? (srsSnap.data()?.cards || []) : [];
            const mergedDeck = mergeSrsDecks(localDeck, cloudDeck);

            isApplyingCloud = true;
            try {
                localStorage.setItem('talkvance_grammar_progress_v2', JSON.stringify(mergedProg.grammarProgress));
                localStorage.setItem('talkvance_grammar_exams_v1', JSON.stringify(mergedProg.grammarExams));
                localStorage.setItem(IELTS_PROG_KEY, JSON.stringify(mergedProg.ieltsProgress));
                localStorage.setItem(ROLEPLAY_PROG_KEY, JSON.stringify(mergedProg.roleplayProgress));
                if (mergedProg.lastActivity) {
                    localStorage.setItem(LAST_ACT_KEY, JSON.stringify(mergedProg.lastActivity));
                }
                localStorage.setItem(STREAK_KEY, JSON.stringify(mergedProg.streak));
                localStorage.setItem(SRS_KEY, JSON.stringify(mergedDeck));
            } finally {
                isApplyingCloud = false;
            }

            await Promise.all([
                setDoc(progRef, mergedProg, { merge: true }),
                setDoc(srsRef, { cards: mergedDeck, updatedAt: Date.now() }, { merge: true }),
            ]);
            await syncStudentClassroomSnapshot();

            syncStatus = 'synced';
            lastSyncedAt = Date.now();
            updateHeaderAccountUI();
            renderHomeResumeBanner();
            window.dispatchEvent(new CustomEvent('talkvance:cloud-synced'));
            window.dispatchEvent(new CustomEvent('talkvance:srs-updated'));
        } catch (err) {
            console.warn('TalkVance cloud sync warning:', err && err.message ? err.message : err);
            syncStatus = navigator.onLine === false ? 'offline' : 'error';
            updateHeaderAccountUI();
        }
    }

    async function pushToCloudNow() {
        if (!currentUser || !fbDb || !fbMod || isApplyingCloud) return;
        syncStatus = 'syncing';
        updateHeaderAccountUI();
        try {
            const { doc, setDoc } = fbMod;
            const progRef = doc(fbDb, 'users', currentUser.uid, 'sync', 'progress');
            const srsRef = doc(fbDb, 'users', currentUser.uid, 'sync', 'srs');
            const payload = buildLocalProgressPayload();
            payload.displayName = currentUser.displayName || '';
            payload.email = currentUser.email || '';
            await Promise.all([
                setDoc(progRef, payload, { merge: true }),
                setDoc(srsRef, { cards: loadDeckRaw(), updatedAt: Date.now() }, { merge: true }),
            ]);
            await syncStudentClassroomSnapshot();
            syncStatus = 'synced';
            lastSyncedAt = Date.now();
            updateHeaderAccountUI();
        } catch (err) {
            console.warn('TalkVance cloud push warning:', err && err.message ? err.message : err);
            syncStatus = navigator.onLine === false ? 'offline' : 'error';
            updateHeaderAccountUI();
        }
    }

    function scheduleCloudPush() {
        if (!currentUser || isApplyingCloud) return;
        if (pushTimer) clearTimeout(pushTimer);
        pushTimer = setTimeout(() => { pushToCloudNow(); }, 2200);
    }

    // Non-invasively listen to localStorage writes for TalkVance progress keys so
    // Grammar, Gate Exams, and IELTS automatically sync to Firestore!
    try {
        const rawSetItem = Storage.prototype.setItem;
        if (!Storage.prototype.__tvCloudPatched) {
            Storage.prototype.__tvCloudPatched = true;
            Storage.prototype.setItem = function (key, value) {
                rawSetItem.call(this, key, value);
                if (!isApplyingCloud && this === window.localStorage && (SYNC_KEYS.includes(key) || key === SRS_KEY)) {
                    scheduleCloudPush();
                }
            };
        }
    } catch (_) {}

    // -------------------------------------------------------------------------
    // Dynamic Firebase Initialization (Offline-Safe!)
    // -------------------------------------------------------------------------
    async function initFirebase() {
        if (firebaseReady || navigator.onLine === false) return;
        try {
            const [appMod, authMod, fsMod] = await Promise.all([
                import(`https://www.gstatic.com/firebasejs/${FIREBASE_VER}/firebase-app.js`),
                import(`https://www.gstatic.com/firebasejs/${FIREBASE_VER}/firebase-auth.js`),
                import(`https://www.gstatic.com/firebasejs/${FIREBASE_VER}/firebase-firestore.js`),
            ]);
            const app = appMod.getApps().length ? appMod.getApps()[0] : appMod.initializeApp(FIREBASE_CONFIG);
            fbAuth = authMod.getAuth(app);
            fbDb = fsMod.getFirestore(app);
            fbMod = { ...authMod, ...fsMod };
            firebaseReady = true;
            try { window.dispatchEvent(new CustomEvent('talkvance:firebase-ready')); } catch (_) {}

            authMod.onAuthStateChanged(fbAuth, (user) => {
                currentUser = user || null;
                if (currentUser) {
                    pullAndMergeFromCloud(currentUser);
                } else {
                    syncStatus = 'guest';
                    updateHeaderAccountUI();
                }
                refreshAccountModalBody();
            });
            initVisitorPresenceAndCap();
        } catch (err) {
            console.warn('TalkVance Firebase unavailable (offline mode active):', err && err.message ? err.message : err);
            syncStatus = 'offline';
            updateHeaderAccountUI();
            updateVisitorChipUI(1, null, true);
        }
    }

    // -------------------------------------------------------------------------
    // Header Account Pill & Clean Sign-In / Profile Modal
    // -------------------------------------------------------------------------
    const SVG_USER = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
    const SVG_GOOGLE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"/><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.5l3.7 2.9c2.2-2 3.7-5 3.7-8.6z"/><path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.8-.4-2.8s.2-2 .4-2.8L1.6 6.4C.6 8.1 0 10 0 12s.6 3.9 1.6 5.6l3.7-2.8z"/><path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.4 7.4 23 12 23z"/></svg>';

    function getUserInitials(user) {
        const src = (user?.displayName || user?.email || 'S').trim();
        const parts = src.split(/\s+/);
        return (parts.length >= 2 ? (parts[0][0] + parts[1][0]) : src.slice(0, 2)).toUpperCase();
    }

    function getProgressSummary() {
        const gm = safeJsonParse(localStorage.getItem('talkvance_grammar_progress_v2'), {});
        const ex = safeJsonParse(localStorage.getItem('talkvance_grammar_exams_v1'), {});
        const ie = safeJsonParse(localStorage.getItem(IELTS_PROG_KEY), {});
        const rp = safeJsonParse(localStorage.getItem(ROLEPLAY_PROG_KEY), {});
        const completedMods = Object.values(gm || {}).filter(v => v && (v.completed || Number(v.score || v.best || 0) >= 70)).length;
        const passedExams = Object.values(ex?.results || ex || {}).filter(v => v && v.passed).length;
        const roleplaysDone = Object.values(rp || {}).filter(v => v && typeof v === 'object' && v.completed).length;
        const lastBand = ie && typeof ie.lastBand === 'number' ? Number(ie.lastBand.toFixed(1)) : null;
        const dueCount = getDueCards('all').length;
        const totalCards = getActiveCards('all').length;
        const streakDays = computeStreakDays(loadStreak().dates);
        return { completedMods, passedExams, roleplaysDone, lastBand, dueCount, totalCards, streakDays };
    }

    // -------------------------------------------------------------------------
    // Optional Teacher / Classroom Engine (Class Code, Roster & Shared Decks)
    // -------------------------------------------------------------------------
    function normalizeClassCode(raw) {
        return String(raw || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24);
    }

    function getJoinedClassCode() {
        try { return normalizeClassCode(localStorage.getItem(CLASS_JOINED_KEY) || ''); } catch (_) { return ''; }
    }

    function setJoinedClassCode(code) {
        const clean = normalizeClassCode(code);
        try {
            if (clean) localStorage.setItem(CLASS_JOINED_KEY, clean);
            else localStorage.removeItem(CLASS_JOINED_KEY);
        } catch (_) {}
        return clean;
    }

    function getTeacherClasses() {
        const arr = safeJsonParse(localStorage.getItem(TEACHER_CLASSES_KEY), []);
        return Array.isArray(arr) ? arr : [];
    }

    function saveTeacherClassLocal(entry) {
        const list = getTeacherClasses().filter(c => c && c.code !== entry.code);
        list.unshift(entry);
        try { localStorage.setItem(TEACHER_CLASSES_KEY, JSON.stringify(list.slice(0, 20))); } catch (_) {}
    }

    async function syncStudentClassroomSnapshot() {
        const code = getJoinedClassCode();
        if (!code || !currentUser || !fbDb || !fbMod) return;
        try {
            const { doc, setDoc } = fbMod;
            const s = getProgressSummary();
            const lastAct = safeJsonParse(localStorage.getItem(LAST_ACT_KEY), null);
            await setDoc(doc(fbDb, 'classes', code, 'students', currentUser.uid), {
                uid: currentUser.uid,
                displayName: currentUser.displayName || (currentUser.email || 'Student').split('@')[0],
                streakDays: s.streakDays,
                completedMods: s.completedMods,
                passedExams: s.passedExams,
                roleplaysDone: s.roleplaysDone,
                lastBand: s.lastBand,
                totalCards: s.totalCards,
                dueCount: s.dueCount,
                lastActivityTitle: (lastAct && (lastAct.title || lastAct.label)) || '',
                updatedAt: Date.now(),
            }, { merge: true });
        } catch (err) {
            console.warn('Classroom snapshot sync skipped:', err && err.message ? err.message : err);
        }
    }

    async function joinClassroom(rawCode) {
        const code = normalizeClassCode(rawCode);
        if (!code || code.length < 3) throw new Error('Enter a valid Class Code (at least 3 letters/numbers).');
        if (!currentUser || !fbDb || !fbMod) throw new Error('Sign in first to join a class.');
        const { doc, getDoc } = fbMod;
        const classSnap = await getDoc(doc(fbDb, 'classes', code));
        if (!classSnap.exists()) {
            throw new Error(`Class "${code}" not found. Double-check the code with your teacher.`);
        }
        setJoinedClassCode(code);
        await syncStudentClassroomSnapshot();
        return { code, ...(classSnap.data() || {}) };
    }

    async function leaveClassroom() {
        const code = getJoinedClassCode();
        setJoinedClassCode('');
        if (code && currentUser && fbDb && fbMod && fbMod.deleteDoc) {
            try {
                await fbMod.deleteDoc(fbMod.doc(fbDb, 'classes', code, 'students', currentUser.uid));
            } catch (_) {}
        }
    }

    async function fetchClassDecks(code) {
        const clean = normalizeClassCode(code);
        if (!clean || !fbDb || !fbMod) return [];
        const { collection, getDocs } = fbMod;
        const snap = await getDocs(collection(fbDb, 'classes', clean, 'decks'));
        const list = [];
        snap.forEach(d => list.push({ id: d.id, ...(d.data() || {}) }));
        return list.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
    }

    async function createTeacherClass(className, rawCode) {
        if (!currentUser || !fbDb || !fbMod) throw new Error('Sign in first to create a class.');
        const cleanName = String(className || '').trim() || 'My TalkVance Class';
        let code = normalizeClassCode(rawCode);
        if (!code) {
            const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
            code = `TV-${rand}`;
        }
        if (code.length < 3) throw new Error('Class code must be at least 3 characters.');
        const { doc, setDoc } = fbMod;
        const meta = {
            code,
            className: cleanName,
            teacherUid: currentUser.uid,
            teacherName: currentUser.displayName || (currentUser.email || 'Teacher').split('@')[0],
            createdAt: Date.now(),
        };
        await setDoc(doc(fbDb, 'classes', code), meta, { merge: true });
        saveTeacherClassLocal({ code, className: cleanName });
        return meta;
    }

    async function fetchClassRoster(code) {
        const clean = normalizeClassCode(code);
        if (!clean || !fbDb || !fbMod) return [];
        const { collection, getDocs } = fbMod;
        const snap = await getDocs(collection(fbDb, 'classes', clean, 'students'));
        const list = [];
        snap.forEach(d => list.push({ id: d.id, ...(d.data() || {}) }));
        return list.sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0));
    }

    function parseDeckLines(rawText) {
        const lines = String(rawText || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const cards = [];
        for (const line of lines) {
            let parts = line.split('\t');
            if (parts.length < 2) parts = line.split(/\s+[-:|]\s+/);
            if (parts.length < 2) parts = line.split('=');
            if (parts.length >= 2) {
                const front = parts[0].trim();
                const back = parts.slice(1).join(' - ').trim();
                if (front && back) cards.push({ front, back });
            }
        }
        return cards;
    }

    async function publishClassDeck(code, title, lang, rawCardsText) {
        const clean = normalizeClassCode(code);
        if (!clean || !currentUser || !fbDb || !fbMod) throw new Error('Select or create a class first.');
        const cards = parseDeckLines(rawCardsText);
        if (!cards.length) throw new Error('Add at least 1 card line in "word - meaning" or "word [tab] meaning" format.');
        const { doc, setDoc } = fbMod;
        const deckId = `deck_${Date.now()}`;
        const payload = {
            title: String(title || '').trim() || 'Weekly Class Deck',
            lang: String(lang || 'en').trim().toLowerCase(),
            cards,
            teacherUid: currentUser.uid,
            teacherName: currentUser.displayName || (currentUser.email || 'Teacher').split('@')[0],
            createdAt: Date.now(),
        };
        await setDoc(doc(fbDb, 'classes', clean, 'decks', deckId), payload);
        return { id: deckId, ...payload };
    }

    function importSharedClassDeck(deck) {
        if (!deck || !Array.isArray(deck.cards)) return 0;
        let added = 0;
        deck.cards.forEach(c => {
            if (c && c.front && c.back) {
                addSrsCard({
                    front: c.front,
                    back: c.back,
                    lang: deck.lang || 'en',
                    source: `class:${deck.title || 'shared'}`,
                });
                added += 1;
            }
        });
        return added;
    }

    const PRESENCE_CAP = 5;
    const PRESENCE_TTL_MS = 95000;
    const PRESENCE_STALE_DELETE_MS = 125000;
    let presenceHeartbeatTimer = null;
    let presenceRetryTimer = null;
    let presenceSessionId = '';
    let presenceJoined = false;

    function getPresenceSessionId() {
        if (presenceSessionId) return presenceSessionId;
        try {
            let sid = sessionStorage.getItem('tv_presence_sid') || '';
            if (!sid || !/^[a-z0-9]{10,36}$/i.test(sid)) {
                sid = (Date.now().toString(36) + Math.random().toString(36).slice(2, 12)).replace(/[^a-z0-9]/gi, '').slice(0, 32);
                sessionStorage.setItem('tv_presence_sid', sid);
            }
            presenceSessionId = sid;
        } catch (_) {
            presenceSessionId = 'tv' + Math.random().toString(36).slice(2, 14);
        }
        return presenceSessionId;
    }

    function isVisitorCapBypassed() {
        try {
            if (global.TalkVanceAccess && typeof global.TalkVanceAccess.isUnlocked === 'function' && global.TalkVanceAccess.isUnlocked()) {
                return true;
            }
            if (localStorage.getItem('talkvance_dev_unlock') === '3333') return true;
            if (localStorage.getItem('talkvance_private_student')) return true;
        } catch (_) {}
        return false;
    }

    function updateVisitorChipUI(liveCount, totalVisits, isLocalFallback = false) {
        const chip = document.getElementById('tvVisitorStatsChip');
        if (!chip) return;
        const safeLive = Math.max(1, Math.min(PRESENCE_CAP, Number(liveCount || 1)));
        const lvlCls = safeLive <= 2 ? 'lvl-green' : (safeLive <= 4 ? 'lvl-yellow' : 'lvl-red');
        chip.classList.remove('lvl-green', 'lvl-yellow', 'lvl-red');
        chip.classList.add(lvlCls);
        const dotEl = chip.querySelector('#tvLiveDot');
        if (dotEl) {
            dotEl.classList.remove('lvl-green', 'lvl-yellow', 'lvl-red');
            dotEl.classList.add(lvlCls);
        }
        const liveEl = chip.querySelector('#tvLiveCount');
        const totWrap = chip.querySelector('#tvTotalVisitsWrap');
        const totEl = chip.querySelector('#tvTotalVisits');
        const tipEl = chip.querySelector('#tvVisitorTooltip');
        if (liveEl) liveEl.textContent = String(safeLive);
        const statusWord = safeLive >= PRESENCE_CAP ? 'At Capacity' : 'Online';
        if (typeof totalVisits === 'number' && !isNaN(totalVisits) && totalVisits > 0) {
            if (totEl) totEl.textContent = totalVisits.toLocaleString();
            if (totWrap) totWrap.classList.remove('hidden');
            const summary = `AI Speech Engine: ${statusWord} · ${safeLive}/${PRESENCE_CAP} active room slots · ${totalVisits.toLocaleString()} total sessions`;
            chip.title = summary;
            if (tipEl) tipEl.textContent = summary;
        } else {
            if (totWrap) totWrap.classList.add('hidden');
            const summary = isLocalFallback
                ? `AI Speech Engine: Ready · ${safeLive}/${PRESENCE_CAP} active room slots`
                : `AI Speech Engine: ${statusWord} · ${safeLive}/${PRESENCE_CAP} active room slots`;
            chip.title = summary;
            if (tipEl) tipEl.textContent = summary;
        }
    }

    function showCapacityOverlay(activeCount) {
        if (isVisitorCapBypassed()) return;
        let ov = document.getElementById('tvCapacityOverlay');
        if (!ov) {
            ov = document.createElement('div');
            ov.id = 'tvCapacityOverlay';
            ov.className = 'tv-capacity-backdrop';
            ov.innerHTML = `
                <div class="tv-capacity-card" role="dialog" aria-modal="true" aria-labelledby="tvCapTitle">
                    <div class="tv-cap-pill"><span class="tv-live-dot full"></span> Live Limit Reached (<span id="tvCapCount">${activeCount}</span>/${PRESENCE_CAP})</div>
                    <h2 id="tvCapTitle">TalkVance Practice Room is Currently Full</h2>
                    <p>To keep AI speech grading fast and responsive, simultaneous live visitors are capped at <strong>${PRESENCE_CAP} learners</strong> at once. Your slot opens automatically as soon as someone finishes.</p>
                    <div class="tv-cap-actions">
                        <button type="button" id="tvCapRetryBtn" class="tv-acct-primary-btn">Check Availability Now</button>
                        <button type="button" id="tvCapStudentBtn" class="tv-acct-link-btn">Private Student Code</button>
                    </div>
                    <p class="tv-cap-sub">Auto-checking every 15 seconds...</p>
                </div>
            `;
            document.body.appendChild(ov);
            ov.querySelector('#tvCapRetryBtn')?.addEventListener('click', () => checkPresenceAndJoin());
            ov.querySelector('#tvCapStudentBtn')?.addEventListener('click', () => {
                if (global.TalkVanceAccess && typeof global.TalkVanceAccess.openModal === 'function') {
                    global.TalkVanceAccess.openModal();
                } else if (typeof openAccountModal === 'function') {
                    openAccountModal();
                }
            });
        }
        const cnt = ov.querySelector('#tvCapCount');
        if (cnt) cnt.textContent = String(Math.max(PRESENCE_CAP, Number(activeCount || PRESENCE_CAP)));
        ov.classList.remove('hidden');
        if (!presenceRetryTimer) {
            presenceRetryTimer = setInterval(() => checkPresenceAndJoin(), 15000);
        }
    }

    function hideCapacityOverlay() {
        const ov = document.getElementById('tvCapacityOverlay');
        if (ov) ov.classList.add('hidden');
        if (presenceRetryTimer) {
            clearInterval(presenceRetryTimer);
            presenceRetryTimer = null;
        }
    }

    async function bumpAndReadTotalVisits() {
        if (!fbDb || !fbMod) return null;
        try {
            const { doc, getDoc, setDoc, updateDoc, increment } = fbMod;
            const statsRef = doc(fbDb, 'siteStats', 'visitors');
            let counted = false;
            try { counted = sessionStorage.getItem('tv_visit_counted') === '1'; } catch (_) {}
            if (!counted) {
                try {
                    await updateDoc(statsRef, { totalVisits: increment(1), updatedAt: Date.now() });
                } catch (_) {
                    await setDoc(statsRef, { totalVisits: 1, updatedAt: Date.now() });
                }
                try { sessionStorage.setItem('tv_visit_counted', '1'); } catch (_) {}
            }
            const snap = await getDoc(statsRef);
            const val = snap.exists() ? Number(snap.data()?.totalVisits || 1) : 1;
            try { localStorage.setItem('tv_cached_total_visits', String(val)); } catch (_) {}
            return val;
        } catch (_) {
            const cached = Number(localStorage.getItem('tv_cached_total_visits') || 0);
            return cached > 0 ? cached : null;
        }
    }

    async function checkPresenceAndJoin() {
        if (!fbDb || !fbMod || navigator.onLine === false) {
            updateVisitorChipUI(1, null, true);
            return;
        }
        try {
            const { collection, getDocs, doc, setDoc, deleteDoc } = fbMod;
            const sid = getPresenceSessionId();
            const now = Date.now();
            const snap = await getDocs(collection(fbDb, 'presence'));
            const activeOthers = [];
            snap.forEach((d) => {
                const data = d.data() || {};
                const ts = Number(data.lastSeen || 0);
                if (now - ts > PRESENCE_STALE_DELETE_MS) {
                    deleteDoc(doc(fbDb, 'presence', d.id)).catch(() => {});
                } else if (now - ts <= PRESENCE_TTL_MS && d.id !== sid) {
                    activeOthers.push(d.id);
                }
            });

            if (activeOthers.length >= PRESENCE_CAP && !isVisitorCapBypassed()) {
                const tot = await bumpAndReadTotalVisits();
                updateVisitorChipUI(PRESENCE_CAP, tot, false);
                showCapacityOverlay(activeOthers.length);
                return;
            }

            await setDoc(doc(fbDb, 'presence', sid), { lastSeen: now });
            presenceJoined = true;
            hideCapacityOverlay();
            const tot = await bumpAndReadTotalVisits();
            updateVisitorChipUI(Math.min(PRESENCE_CAP, activeOthers.length + 1), tot, false);
        } catch (_) {
            hideCapacityOverlay();
            updateVisitorChipUI(1, Number(localStorage.getItem('tv_cached_total_visits') || 0) || null, true);
        }
    }

    function initVisitorPresenceAndCap() {
        checkPresenceAndJoin();
        if (!presenceHeartbeatTimer) {
            presenceHeartbeatTimer = setInterval(() => {
                checkPresenceAndJoin();
            }, 40000);
        }
        if (!global.__tvPresenceUnloadHooked) {
            global.__tvPresenceUnloadHooked = true;
            const cleanupSlot = () => {
                if (!presenceJoined || !fbDb || !fbMod || !presenceSessionId) return;
                try {
                    const { doc, deleteDoc } = fbMod;
                    deleteDoc(doc(fbDb, 'presence', presenceSessionId)).catch(() => {});
                } catch (_) {}
            };
            global.addEventListener('pagehide', cleanupSlot);
            global.addEventListener('beforeunload', cleanupSlot);
            global.addEventListener('talkvance:access-changed', () => {
                if (isVisitorCapBypassed()) hideCapacityOverlay();
            });
        }
    }

    function buildFireStreakHtml(days) {
        const d = Number(days || 0);
        const cls = d > 0 ? 'lit' : 'cold';
        return `<span class="tv-acct-streak ${cls}" id="tvHeaderStreakPill" title="${d > 0 ? d + '-day active study streak' : 'Practice today to light your streak flame!'}"><svg class="tv-fire-svg" viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><defs><linearGradient id="tvFlameGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="55%" stop-color="#f97316"/><stop offset="100%" stop-color="#ef4444"/></linearGradient></defs><path fill="${d > 0 ? 'url(#tvFlameGrad)' : 'currentColor'}" d="M13.5 2.2c.2 2.4-1.3 4.2-2.7 5.7-1.1 1.2-2.3 2.5-2.3 4.4 0 1.4.8 2.6 1.8 3.2-.5-1.1-.2-2.3.7-3.1.8-.7 1.3-1.6 1.4-2.6 1.7 1.3 3.1 3.3 3.1 5.5 0 2.9-2.2 5.2-5 5.6 4.7-.1 8.5-3.8 8.5-8.4 0-3.8-2.2-7.3-5.5-10.3zM12 22c-3.9 0-7-3-7-6.8 0-2.8 1.5-5 3.6-7.1C10.5 6.2 12 4.3 12 2c4.4 2.8 7 6.8 7 11.2C19 18.1 15.9 22 12 22z"/></svg><span class="tv-fire-count">${d}</span></span>`;
    }

    function mountHeaderAccountButton() {
        const actions = document.querySelector('.header-actions');
        const themeBtn = actions ? actions.querySelector('#themeToggleBtn') : null;
        if (actions && !document.getElementById('tvVisitorStatsChip')) {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.id = 'tvVisitorStatsChip';
            chip.className = 'tv-visitor-chip lvl-green';
            chip.title = 'AI Speech Engine: Ready · 1/5 active room slots';
            chip.setAttribute('aria-describedby', 'tvVisitorTooltip');
            chip.innerHTML = `<span id="tvLiveDot" class="tv-live-dot lvl-green"></span><span id="tvLiveCount">1</span><span class="tv-live-slash">/${PRESENCE_CAP}</span><span id="tvTotalVisitsWrap" class="tv-live-total hidden"><span class="tv-live-sep">&middot;</span><span id="tvTotalVisits"></span></span><span id="tvVisitorTooltip" class="tv-status-tooltip" role="tooltip">AI Speech Engine: Ready &middot; 1/${PRESENCE_CAP} active room slots</span>`;
            if (themeBtn) actions.insertBefore(chip, themeBtn);
            else actions.appendChild(chip);
        }
        const staleStreakHost = document.getElementById('tvHeaderStreakHost');
        if (staleStreakHost && staleStreakHost.parentNode) staleStreakHost.parentNode.removeChild(staleStreakHost);
        if (actions && !document.getElementById('tvAccountBtn')) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.id = 'tvAccountBtn';
            btn.className = 'tv-account-btn';
            btn.addEventListener('click', openAccountModal);
            actions.appendChild(btn);
        }
        const drawer = document.getElementById('mobileNavDrawer');
        if (drawer && !document.getElementById('tvMobileAccountBtn')) {
            const mbtn = document.createElement('button');
            mbtn.type = 'button';
            mbtn.id = 'tvMobileAccountBtn';
            mbtn.className = 'tv-mobile-account-btn';
            mbtn.addEventListener('click', () => {
                if (typeof global.closeMobileNav === 'function') global.closeMobileNav();
                openAccountModal();
            });
            drawer.appendChild(mbtn);
        }
        updateHeaderAccountUI();
    }

    function updateHeaderAccountUI() {
        const btn = document.getElementById('tvAccountBtn');
        const mbtn = document.getElementById('tvMobileAccountBtn');
        const due = getDueCards('all').length;
        const streakDays = computeStreakDays(loadStreak().dates);
        const streakHtml = buildFireStreakHtml(streakDays);
        const mStreakHtml = `<span class="tv-acct-streak ${streakDays > 0 ? 'lit' : 'cold'}">🔥 ${streakDays}</span>`;
        if (currentUser) {
            const name = (currentUser.displayName || currentUser.email || 'Student').split('@')[0].split(' ')[0];
            const initials = getUserInitials(currentUser);
            const dotCls = syncStatus === 'synced' ? 'synced' : (syncStatus === 'syncing' ? 'syncing' : 'warn');
            const avatar = currentUser.photoURL
                ? `<img src="${esc(currentUser.photoURL)}" alt="" class="tv-acct-avatar-img" referrerpolicy="no-referrer">`
                : `<span class="tv-acct-avatar">${esc(initials)}</span>`;
            if (btn) {
                btn.classList.add('signed-in');
                btn.innerHTML = `${avatar}<span class="tv-acct-name">${esc(name)}</span>${streakHtml}<span class="tv-sync-dot ${dotCls}" title="Cloud Sync: ${esc(syncStatus)}"></span>${due > 0 ? `<span class="tv-due-pill" title="${due} flashcards due">${due}</span>` : ''}`;
                btn.setAttribute('aria-label', `Account: ${name}`);
            }
            if (mbtn) {
                mbtn.innerHTML = `${avatar} <span>${esc(name)} &bull; Cloud Synced</span>${mStreakHtml}${due > 0 ? `<span class="tv-due-pill">${due} due</span>` : ''}`;
            }
        } else {
            if (btn) {
                btn.classList.remove('signed-in');
                btn.innerHTML = `${SVG_USER}<span class="tv-acct-label">Sign In</span>${streakHtml}${due > 0 ? `<span class="tv-due-pill" title="${due} flashcards due">${due}</span>` : ''}`;
                btn.setAttribute('aria-label', 'Sign in to sync progress and flashcards');
            }
            if (mbtn) {
                mbtn.innerHTML = `${SVG_USER} <span>Sign In / Sync Progress</span>${mStreakHtml}`;
            }
        }
    }

    function friendlyAuthError(err) {
        const code = String(err?.code || '');
        if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
            return 'Email or password is incorrect. Double-check or click Forgot Password.';
        }
        if (code.includes('email-already-in-use')) {
            return 'An account with this email already exists. Switch to Sign In instead.';
        }
        if (code.includes('weak-password')) {
            return 'Please choose a password with at least 6 characters.';
        }
        if (code.includes('invalid-email')) {
            return 'Please enter a valid email address.';
        }
        if (code.includes('popup-closed-by-user')) {
            return 'Google sign-in popup was closed before completing.';
        }
        if (code.includes('unauthorized-domain')) {
            return `Add "${window.location.hostname}" to Firebase Console -> Authentication -> Settings -> Authorized domains.`;
        }
        if (code.includes('operation-not-allowed')) {
            return 'Enable this sign-in method in Firebase Console -> Authentication -> Sign-in method.';
        }
        return err?.message || 'Could not sign in right now. Please try again.';
    }

    let modalTab = 'signin';
    let signedInTab = 'profile'; // 'profile' | 'classroom' | 'teacher'
    let activeTeacherCode = (getTeacherClasses()[0] && getTeacherClasses()[0].code) || '';

    function ensureAccountModal() {
        let modal = document.getElementById('tvAccountModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'tvAccountModal';
            modal.className = 'tv-acct-modal-backdrop hidden';
            modal.innerHTML = `
                <div class="tv-acct-modal" role="dialog" aria-modal="true" aria-labelledby="tvAcctModalTitle">
                    <button type="button" class="tv-acct-close" aria-label="Close">&times;</button>
                    <div id="tvAcctModalBody"></div>
                </div>
            `;
            document.body.appendChild(modal);
            modal.addEventListener('click', (e) => {
                if (e.target === modal || e.target.classList.contains('tv-acct-close')) closeAccountModal();
            });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeAccountModal();
            });
        }
        return modal;
    }

    function openAccountModal() {
        const modal = ensureAccountModal();
        refreshAccountModalBody();
        modal.classList.remove('hidden');
        if (!firebaseReady) initFirebase();
    }

    function closeAccountModal() {
        const modal = document.getElementById('tvAccountModal');
        if (modal) modal.classList.add('hidden');
    }

    function refreshAccountModalBody() {
        const body = document.getElementById('tvAcctModalBody');
        if (!body) return;
        const stats = getProgressSummary();

        if (currentUser) {
            const name = currentUser.displayName || currentUser.email || 'Student';
            const syncLabel = syncStatus === 'synced'
                ? 'Cloud Synced' + (lastSyncedAt ? ' · Just now' : '')
                : syncStatus === 'syncing' ? 'Syncing with Cloud...' : 'Saved locally (offline)';
            const joinedCode = getJoinedClassCode();
            const teacherClasses = getTeacherClasses();
            if (!activeTeacherCode && teacherClasses[0]) activeTeacherCode = teacherClasses[0].code;

            const tabBarHtml = `
                <div class="tv-acct-tabs tv-prof-tabs" role="tablist">
                    <button type="button" class="tv-acct-tab ${signedInTab === 'profile' ? 'active' : ''}" data-ptab="profile">Profile</button>
                    <button type="button" class="tv-acct-tab ${signedInTab === 'classroom' ? 'active' : ''}" data-ptab="classroom">Classroom${joinedCode ? ' · ' + esc(joinedCode) : ''}</button>
                    <button type="button" class="tv-acct-tab ${signedInTab === 'teacher' ? 'active' : ''}" data-ptab="teacher">Teacher View</button>
                </div>
            `;

            let tabContentHtml = '';
            if (signedInTab === 'profile') {
                tabContentHtml = `
                    <div class="tv-acct-stats-grid">
                        <div class="tv-acct-stat"><strong>${stats.streakDays}</strong><span>Day Streak</span></div>
                        <div class="tv-acct-stat"><strong>${stats.completedMods}</strong><span>Grammar Done</span></div>
                        <div class="tv-acct-stat"><strong>${stats.roleplaysDone}</strong><span>Roleplays Done</span></div>
                        <div class="tv-acct-stat"><strong>${stats.lastBand !== null ? stats.lastBand.toFixed(1) : '-'}</strong><span>IELTS Band</span></div>
                        <div class="tv-acct-stat"><strong>${stats.passedExams}</strong><span>Gate Exams</span></div>
                        <div class="tv-acct-stat"><strong>${stats.dueCount}/${stats.totalCards}</strong><span>SRS Due</span></div>
                    </div>
                    <div class="tv-acct-actions">
                        <a href="/vocabulary#srsStudio" class="tv-acct-primary-btn">Study Flashcards (${stats.dueCount} Due) &rarr;</a>
                        <div class="tv-acct-btn-row">
                            <button type="button" id="tvAcctSyncNowBtn" class="tv-acct-sec-btn">Sync Now</button>
                            <button type="button" id="tvAcctSignOutBtn" class="tv-acct-danger-btn">Sign Out</button>
                        </div>
                    </div>
                `;
            } else if (signedInTab === 'classroom') {
                tabContentHtml = `
                    <div class="tv-cls-box">
                        <p class="tv-cls-note">Optional: enter your teacher's Class Code to share your study summary (streak, grammar count, roleplays, IELTS band) and receive shared weekly flashcard decks.</p>
                        ${joinedCode ? `
                            <div class="tv-cls-joined-pill">
                                <span>Joined Class: <strong>${esc(joinedCode)}</strong></span>
                                <button type="button" id="tvClsLeaveBtn" class="tv-acct-danger-btn tv-cls-sm-btn">Leave</button>
                            </div>
                            <div class="tv-cls-decks-head">
                                <strong>Shared Class Flashcard Decks</strong>
                                <button type="button" id="tvClsRefreshDecksBtn" class="tv-acct-sec-btn tv-cls-sm-btn">Refresh</button>
                            </div>
                            <div id="tvClsDecksList" class="tv-cls-decks-list"><div class="tv-loading-inline compact"><span class="tv-spinner" aria-hidden="true"></span><span>Loading class decks...</span></div></div>
                        ` : `
                            <form id="tvClsJoinForm" class="tv-cls-join-row">
                                <input type="text" id="tvClsCodeInput" class="tv-acct-input" placeholder="Class Code (e.g. BAYU-IELTS-26)" maxlength="24" required>
                                <button type="submit" class="tv-acct-primary-btn">Join Class</button>
                            </form>
                        `}
                        <div id="tvClsStudentMsg" class="tv-acct-msg hidden"></div>
                    </div>
                `;
            } else {
                const classChips = teacherClasses.map(c => `
                    <button type="button" class="tv-cls-chip ${c.code === activeTeacherCode ? 'active' : ''}" data-tcode="${esc(c.code)}">
                        <strong>${esc(c.code)}</strong> <span>${esc(c.className || '')}</span>
                    </button>
                `).join('');
                tabContentHtml = `
                    <div class="tv-cls-box">
                        <form id="tvTeacherCreateForm" class="tv-cls-create-grid">
                            <input type="text" id="tvTeacherClassName" class="tv-acct-input" placeholder="Class Name (e.g. IELTS Batch 1)" required>
                            <input type="text" id="tvTeacherClassCode" class="tv-acct-input" placeholder="Custom Code (optional, e.g. BAYU-26)" maxlength="24">
                            <button type="submit" class="tv-acct-primary-btn">Create / Open Class</button>
                        </form>
                        ${classChips ? `<div class="tv-cls-chip-row">${classChips}</div>` : ''}
                        <div id="tvTeacherMsg" class="tv-acct-msg hidden"></div>
                        ${activeTeacherCode ? `
                            <div class="tv-cls-active-bar">
                                <span>Active Code: <strong>${esc(activeTeacherCode)}</strong></span>
                                <div class="tv-cls-bar-btns">
                                    <button type="button" id="tvCopyClassCodeBtn" class="tv-acct-sec-btn tv-cls-sm-btn">Copy Code</button>
                                    <button type="button" id="tvRefreshRosterBtn" class="tv-acct-sec-btn tv-cls-sm-btn">Refresh Roster</button>
                                </div>
                            </div>
                            <div id="tvTeacherRosterWrap" class="tv-cls-roster-wrap"><div class="tv-loading-inline compact"><span class="tv-spinner" aria-hidden="true"></span><span>Loading student roster...</span></div></div>
                            <form id="tvTeacherDeckForm" class="tv-cls-deck-form">
                                <strong>Push Shared Weekly Flashcard Deck</strong>
                                <div class="tv-cls-deck-meta-row">
                                    <input type="text" id="tvDeckTitle" class="tv-acct-input" placeholder="Deck Title (e.g. Week 1 Vocab)" required>
                                    <select id="tvDeckLang" class="tv-acct-input">
                                        <option value="en">English</option>
                                        <option value="id">Bahasa Indonesia</option>
                                        <option value="fr">Français</option>
                                        <option value="it">Italiano</option>
                                        <option value="az">Azərbaycan dili</option>
                                        <option value="es">Español</option>
                                        <option value="de">Deutsch</option>
                                        <option value="ja">Japanese</option>
                                        <option value="ko">Korean</option>
                                    </select>
                                </div>
                                <textarea id="tvDeckLines" class="tv-acct-input tv-cls-textarea" rows="4" placeholder="One card per line: word - meaning (or tab-separated)&#10;mitigate - make less severe&#10;ubiquitous - found everywhere" required></textarea>
                                <button type="submit" class="tv-acct-primary-btn">Publish Deck to ${esc(activeTeacherCode)}</button>
                            </form>
                        ` : `<p class="tv-cls-muted">Create a class above to view student streaks, Grammar/Roleplay progress, IELTS bands, and push shared weekly flashcard decks.</p>`}
                    </div>
                `;
            }

            body.innerHTML = `
                <div class="tv-acct-prof-head">
                    ${currentUser.photoURL
                        ? `<img src="${esc(currentUser.photoURL)}" class="tv-acct-prof-img" alt="" referrerpolicy="no-referrer">`
                        : `<div class="tv-acct-prof-circle">${esc(getUserInitials(currentUser))}</div>`}
                    <div>
                        <h3 id="tvAcctModalTitle" class="tv-acct-title">${esc(name)}</h3>
                        <div class="tv-acct-email">${esc(currentUser.email || '')}</div>
                        <span class="tv-acct-sync-pill ${syncStatus}">${esc(syncLabel)}</span>
                    </div>
                </div>
                ${tabBarHtml}
                ${tabContentHtml}
            `;

            body.querySelectorAll('[data-ptab]').forEach(btn => {
                btn.addEventListener('click', () => {
                    signedInTab = btn.getAttribute('data-ptab') || 'profile';
                    refreshAccountModalBody();
                });
            });

            if (signedInTab === 'profile') {
                body.querySelector('#tvAcctSyncNowBtn')?.addEventListener('click', async () => {
                    await pullAndMergeFromCloud(currentUser);
                    refreshAccountModalBody();
                });
                body.querySelector('#tvAcctSignOutBtn')?.addEventListener('click', async () => {
                    if (fbAuth && fbMod) await fbMod.signOut(fbAuth);
                    closeAccountModal();
                });
            } else if (signedInTab === 'classroom') {
                const showSMsg = (txt, ok) => {
                    const el = body.querySelector('#tvClsStudentMsg');
                    if (!el) return;
                    el.textContent = txt;
                    el.className = `tv-acct-msg ${ok ? 'ok' : 'err'}`;
                };
                body.querySelector('#tvClsJoinForm')?.addEventListener('submit', async (ev) => {
                    ev.preventDefault();
                    const code = body.querySelector('#tvClsCodeInput')?.value || '';
                    try {
                        const info = await joinClassroom(code);
                        showSMsg(`Joined ${info.className || info.code}!`, true);
                        setTimeout(refreshAccountModalBody, 450);
                    } catch (err) {
                        showSMsg(err?.message || 'Could not join class.');
                    }
                });
                body.querySelector('#tvClsLeaveBtn')?.addEventListener('click', async () => {
                    await leaveClassroom();
                    refreshAccountModalBody();
                });
                const loadDecksUI = async () => {
                    const listEl = body.querySelector('#tvClsDecksList');
                    if (!listEl || !joinedCode) return;
                    try {
                        const decks = await fetchClassDecks(joinedCode);
                        if (!decks.length) {
                            listEl.innerHTML = '<div class="tv-cls-muted">No shared flashcard decks published by your teacher yet.</div>';
                            return;
                        }
                        listEl.innerHTML = decks.map((dk, idx) => `
                            <div class="tv-cls-deck-row">
                                <div>
                                    <strong>${esc(dk.title || 'Class Deck')}</strong>
                                    <div class="tv-cls-muted">${esc((dk.lang || 'en').toUpperCase())} · ${(dk.cards || []).length} cards</div>
                                </div>
                                <button type="button" class="tv-acct-sec-btn tv-cls-sm-btn" data-import-deck="${idx}">+ Import Deck</button>
                            </div>
                        `).join('');
                        listEl.querySelectorAll('[data-import-deck]').forEach(ib => {
                            ib.addEventListener('click', () => {
                                const dk = decks[Number(ib.getAttribute('data-import-deck'))];
                                const n = importSharedClassDeck(dk);
                                ib.textContent = `Imported ${n}!`;
                                ib.disabled = true;
                                showSMsg(`Added ${n} cards from "${dk.title}" to your SRS flashcards!`, true);
                            });
                        });
                    } catch (err) {
                        listEl.innerHTML = `<div class="tv-cls-muted">Could not load class decks (${esc(err?.message || 'check Firestore rules')}).</div>`;
                    }
                };
                body.querySelector('#tvClsRefreshDecksBtn')?.addEventListener('click', loadDecksUI);
                if (joinedCode) loadDecksUI();
            } else if (signedInTab === 'teacher') {
                const showTMsg = (txt, ok) => {
                    const el = body.querySelector('#tvTeacherMsg');
                    if (!el) return;
                    el.textContent = txt;
                    el.className = `tv-acct-msg ${ok ? 'ok' : 'err'}`;
                };
                body.querySelector('#tvTeacherCreateForm')?.addEventListener('submit', async (ev) => {
                    ev.preventDefault();
                    const cname = body.querySelector('#tvTeacherClassName')?.value || '';
                    const ccode = body.querySelector('#tvTeacherClassCode')?.value || '';
                    try {
                        const meta = await createTeacherClass(cname, ccode);
                        activeTeacherCode = meta.code;
                        showTMsg(`Class "${meta.className}" ready! Share code ${meta.code} with your students.`, true);
                        setTimeout(refreshAccountModalBody, 450);
                    } catch (err) {
                        showTMsg(err?.message || 'Could not create class (check Firestore rules).');
                    }
                });
                body.querySelectorAll('[data-tcode]').forEach(ch => {
                    ch.addEventListener('click', () => {
                        activeTeacherCode = ch.getAttribute('data-tcode') || '';
                        refreshAccountModalBody();
                    });
                });
                body.querySelector('#tvCopyClassCodeBtn')?.addEventListener('click', () => {
                    if (activeTeacherCode && navigator.clipboard) {
                        navigator.clipboard.writeText(activeTeacherCode).then(() => showTMsg(`Copied "${activeTeacherCode}"!`, true));
                    }
                });
                const loadRosterUI = async () => {
                    const wrap = body.querySelector('#tvTeacherRosterWrap');
                    if (!wrap || !activeTeacherCode) return;
                    try {
                        const students = await fetchClassRoster(activeTeacherCode);
                        if (!students.length) {
                            wrap.innerHTML = `<div class="tv-cls-muted">No students have joined <strong>${esc(activeTeacherCode)}</strong> yet. Share the code so students can join from Account -> Classroom!</div>`;
                            return;
                        }
                        wrap.innerHTML = `
                            <div class="tv-cls-table-scroll">
                                <table class="tv-cls-table">
                                    <thead><tr><th>Student</th><th>Streak</th><th>Grammar</th><th>Roleplay</th><th>IELTS</th><th>Cards</th></tr></thead>
                                    <tbody>
                                        ${students.map(st => `
                                            <tr>
                                                <td><strong>${esc(st.displayName || 'Student')}</strong></td>
                                                <td>${Number(st.streakDays || 0)}d</td>
                                                <td>${Number(st.completedMods || 0)}</td>
                                                <td>${Number(st.roleplaysDone || 0)}</td>
                                                <td>${st.lastBand !== null && st.lastBand !== undefined ? Number(st.lastBand).toFixed(1) : '-'}</td>
                                                <td>${Number(st.totalCards || 0)}</td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        `;
                    } catch (err) {
                        wrap.innerHTML = `<div class="tv-cls-muted">Could not load roster (${esc(err?.message || 'update Firestore rules')}).</div>`;
                    }
                };
                body.querySelector('#tvRefreshRosterBtn')?.addEventListener('click', loadRosterUI);
                body.querySelector('#tvTeacherDeckForm')?.addEventListener('submit', async (ev) => {
                    ev.preventDefault();
                    const title = body.querySelector('#tvDeckTitle')?.value || '';
                    const lang = body.querySelector('#tvDeckLang')?.value || 'en';
                    const lines = body.querySelector('#tvDeckLines')?.value || '';
                    try {
                        const res = await publishClassDeck(activeTeacherCode, title, lang, lines);
                        showTMsg(`Published "${res.title}" (${res.cards.length} cards) to ${activeTeacherCode}!`, true);
                        const ta = body.querySelector('#tvDeckLines');
                        if (ta) ta.value = '';
                    } catch (err) {
                        showTMsg(err?.message || 'Could not publish deck.');
                    }
                });
                if (activeTeacherCode) loadRosterUI();
            }
            return;
        }

        body.innerHTML = `
            <h3 id="tvAcctModalTitle" class="tv-acct-title">Save Your Progress &amp; Flashcards</h3>
            <p class="tv-acct-sub">Sign in to sync your Grammar modules, Gate Exams, and Spaced Repetition cards across phone and PC.</p>
            <button type="button" id="tvGoogleAuthBtn" class="tv-google-btn">${SVG_GOOGLE} <span>Continue with Google</span></button>
            <div class="tv-acct-divider"><span>or with email</span></div>
            <div class="tv-acct-tabs">
                <button type="button" class="tv-acct-tab ${modalTab === 'signin' ? 'active' : ''}" data-tab="signin">Sign In</button>
                <button type="button" class="tv-acct-tab ${modalTab === 'signup' ? 'active' : ''}" data-tab="signup">Create Account</button>
            </div>
            <form id="tvEmailAuthForm" class="tv-acct-form">
                ${modalTab === 'signup' ? `<input type="text" id="tvAuthName" class="tv-acct-input" placeholder="Your name (e.g. Aysel, Budi)" autocomplete="name" required>` : ''}
                <input type="email" id="tvAuthEmail" class="tv-acct-input" placeholder="Email address" autocomplete="email" required>
                <input type="password" id="tvAuthPass" class="tv-acct-input" placeholder="Password (min. 6 characters)" autocomplete="${modalTab === 'signup' ? 'new-password' : 'current-password'}" minlength="6" required>
                <div id="tvAuthMsg" class="tv-acct-msg hidden"></div>
                <button type="submit" id="tvAuthSubmitBtn" class="tv-acct-primary-btn">${modalTab === 'signup' ? 'Create Free Account' : 'Sign In'}</button>
            </form>
            ${modalTab === 'signin' ? `<button type="button" id="tvForgotPassBtn" class="tv-acct-link-btn">Forgot password?</button>` : ''}
            <p class="tv-acct-guest-note">Guest mode always stays 100% free - your local progress (${stats.completedMods} modules, ${stats.totalCards} cards) will merge automatically when you sign in.</p>
        `;

        body.querySelectorAll('.tv-acct-tab').forEach(tabBtn => {
            tabBtn.addEventListener('click', () => {
                modalTab = tabBtn.getAttribute('data-tab') || 'signin';
                refreshAccountModalBody();
            });
        });

        const showMsg = (txt, isOk) => {
            const el = body.querySelector('#tvAuthMsg');
            if (!el) return;
            el.textContent = txt;
            el.className = `tv-acct-msg ${isOk ? 'ok' : 'err'}`;
        };

        body.querySelector('#tvGoogleAuthBtn')?.addEventListener('click', async () => {
            await initFirebase();
            if (!fbAuth || !fbMod) return showMsg('Cannot reach Firebase right now. Check your internet connection.');
            try {
                const provider = new fbMod.GoogleAuthProvider();
                await fbMod.signInWithPopup(fbAuth, provider);
                closeAccountModal();
            } catch (err) {
                showMsg(friendlyAuthError(err));
            }
        });

        body.querySelector('#tvEmailAuthForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await initFirebase();
            if (!fbAuth || !fbMod) return showMsg('Cannot reach Firebase right now. Check your internet connection.');
            const email = String(body.querySelector('#tvAuthEmail')?.value || '').trim();
            const pass = String(body.querySelector('#tvAuthPass')?.value || '');
            const name = String(body.querySelector('#tvAuthName')?.value || '').trim();
            const subBtn = body.querySelector('#tvAuthSubmitBtn');
            if (subBtn) subBtn.disabled = true;
            try {
                if (modalTab === 'signup') {
                    const cred = await fbMod.createUserWithEmailAndPassword(fbAuth, email, pass);
                    if (name && cred.user) {
                        await fbMod.updateProfile(cred.user, { displayName: name });
                    }
                } else {
                    await fbMod.signInWithEmailAndPassword(fbAuth, email, pass);
                }
                closeAccountModal();
            } catch (err) {
                showMsg(friendlyAuthError(err));
            } finally {
                if (subBtn) subBtn.disabled = false;
            }
        });

        body.querySelector('#tvForgotPassBtn')?.addEventListener('click', async () => {
            await initFirebase();
            const email = String(body.querySelector('#tvAuthEmail')?.value || '').trim();
            if (!email) return showMsg('Enter your email above first, then click Forgot password.');
            try {
                await fbMod.sendPasswordResetEmail(fbAuth, email);
                showMsg('Password reset email sent! Check your inbox.', true);
            } catch (err) {
                showMsg(friendlyAuthError(err));
            }
        });
    }

    function setLastActivity(item) {
        if (!item) return;
        const payload = { ...item, updatedAt: Date.now() };
        try { localStorage.setItem(LAST_ACT_KEY, JSON.stringify(payload)); } catch (_) {}
        scheduleCloudPush();
        renderHomeResumeBanner();
    }

    function renderHomeResumeBanner() {
        const mount = document.getElementById('tvHomeResumeMount');
        if (!mount) return;
        const stats = getProgressSummary();
        const ieltsProg = safeJsonParse(localStorage.getItem(IELTS_PROG_KEY), {});
        const rpProg = safeJsonParse(localStorage.getItem(ROLEPLAY_PROG_KEY), {});
        const lastAct = safeJsonParse(localStorage.getItem(LAST_ACT_KEY), null);
        const rpDone = Object.values(rpProg || {}).filter(s => s && typeof s === 'object' && s.completed).length;
        const lastBand = ieltsProg && typeof ieltsProg.lastBand === 'number' ? ieltsProg.lastBand.toFixed(1) : null;

        const hasAnything = Boolean(currentUser || stats.completedMods > 0 || stats.totalCards > 0 || lastBand || rpDone > 0 || lastAct);
        mount.classList.remove('hidden');
        if (!hasAnything) {
            mount.innerHTML = `
                <div class="tv-quickstart-strip">
                    <span class="tv-qs-label">Quick Start:</span>
                    <div class="tv-qs-links">
                        <a href="/arena" class="tv-qs-pill">1. Check IPA Pronunciation &rarr;</a>
                        <a href="/ielts" class="tv-qs-pill">2. Try IELTS 21 Mock &rarr;</a>
                        <a href="/grammar" class="tv-qs-pill">3. Speak Grammar Aloud &rarr;</a>
                    </div>
                </div>
            `;
            return;
        }

        const firstName = currentUser ? (currentUser.displayName || currentUser.email || '').split('@')[0].split(' ')[0] : '';
        const greet = firstName ? `Welcome back, ${firstName}` : 'Welcome back';
        const resumeHref = (lastAct && (lastAct.href || lastAct.url)) || (stats.completedMods > 0 ? '/grammar' : (lastBand ? '/ielts' : '/vocabulary#srsStudio'));
        const resumeLabel = (lastAct && (lastAct.label || lastAct.title)) || (stats.completedMods > 0 ? 'Continue Grammar' : 'Continue Learning');

        const chips = [];
        if (stats.dueCount > 0) {
            chips.push(`<a href="/vocabulary#srsStudio" class="tv-resume-chip due"><strong>${stats.dueCount}</strong> Flashcards Due</a>`);
        }
        if (lastBand) {
            chips.push(`<a href="/ielts" class="tv-resume-chip ielts">Last IELTS Band: <strong>${esc(lastBand)}</strong></a>`);
        }
        if (stats.completedMods > 0) {
            chips.push(`<a href="/grammar" class="tv-resume-chip"><strong>${stats.completedMods}</strong> Grammar Done</a>`);
        }
        if (rpDone > 0) {
            chips.push(`<a href="/conversations" class="tv-resume-chip"><strong>${rpDone}</strong> Roleplays Done</a>`);
        }
        if (stats.streakDays > 0) {
            chips.push(`<span class="tv-resume-chip streak"><strong>${stats.streakDays}</strong>-Day Streak</span>`);
        }

        mount.innerHTML = `
            <div class="tv-resume-bar">
                <div class="tv-resume-left">
                    <span class="tv-resume-greet">${esc(greet)}</span>
                    <div class="tv-resume-chips">${chips.join('')}</div>
                </div>
                <a href="${esc(resumeHref)}" class="tv-resume-cta">${esc(resumeLabel)} &rarr;</a>
            </div>
        `;
    }

    function bootCloud() {
        mountHeaderAccountButton();
        renderHomeResumeBanner();
        initFirebase();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootCloud);
    } else {
        bootCloud();
    }

    global.TalkVanceCloud = {
        getUser: () => currentUser,
        getFirestore: () => (firebaseReady && fbDb && fbMod ? { db: fbDb, mod: fbMod } : null),
        getSyncStatus: () => ({ status: syncStatus, lastSyncedAt }),
        openAccountModal,
        closeAccountModal,
        syncNow: () => (currentUser ? pullAndMergeFromCloud(currentUser) : Promise.resolve()),
        recordStudyActivity,
        setLastActivity,
        renderHomeResumeBanner,
        getStreakDays: () => computeStreakDays(loadStreak().dates),
        classroom: {
            getJoinedClassCode,
            joinClassroom,
            leaveClassroom,
            fetchClassDecks,
            createTeacherClass,
            fetchClassRoster,
            publishClassDeck,
            importSharedClassDeck,
        },
        srs: {
            getActiveCards,
            getDueCards,
            addCard: addSrsCard,
            deleteCard: deleteSrsCard,
            rateCard: rateSrsCard,
            previewNext: computeSm2Next,
            loadStarterPack,
            exportJson: exportDeckJson,
            exportAnkiTsv,
            importJson: importDeckJson,
            STARTER_PACKS,
        },
    };
})(window);
