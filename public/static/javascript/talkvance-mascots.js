/**
 * TalkVance Mascot Personality & Costume Engine (Update 14.3)
 * Cast:
 *   - Mike     (Speaking Arena & Phonemes): Confident, energetic microphone buddy
 *   - Aya      (IELTS Guide, Examiner & Advice): Encouraging, supportive cheerleader
 *   - Paige    (Stories): Shy, timid, gently encouraging book companion
 *   - Romeo    (Roleplay): Flamboyant, active actor who wears scenario costumes!
 *   - Mr. Fray (Frameworks): Elegant, calm, composed gentleman sipping coffee
 *   - Graham   (Grammar): Smart, nerdy grammar teacher & exam coach
 */
(function (global) {
    'use strict';

    const V = '32';

    const MASCOTS = {
        mike: {
            id: 'mike',
            name: 'Mike',
            role: 'Pronunciation',
            accent: '#3b82f6',
            accentDark: '#60a5fa',
            accentSoft: 'rgba(59, 130, 246, 0.14)',
            glow: 'rgba(59, 130, 246, 0.22)',
            img: `/static/mascots/mike.png?v=${V}`,
            anim: `/static/mascots/mike.webp?v=${V}`,
        },
        aya: {
            id: 'aya',
            name: 'Aya',
            role: 'IELTS',
            accent: '#dc2626',
            accentDark: '#f87171',
            accentSoft: 'rgba(220, 38, 38, 0.14)',
            glow: 'rgba(239, 68, 68, 0.22)',
            img: `/static/mascots/aya.png?v=${V}`,
            anim: `/static/mascots/aya.webp?v=${V}`,
        },
        paige: {
            id: 'paige',
            name: 'Paige',
            role: 'Stories',
            accent: '#16a34a',
            accentDark: '#4ade80',
            accentSoft: 'rgba(22, 163, 74, 0.14)',
            glow: 'rgba(34, 197, 94, 0.22)',
            img: `/static/mascots/paige.png?v=${V}`,
            anim: `/static/mascots/paige.webp?v=${V}`,
        },
        romeo: {
            id: 'romeo',
            name: 'Romeo',
            role: 'Roleplay',
            accent: '#d97706',
            accentDark: '#fbbf24',
            accentSoft: 'rgba(245, 158, 11, 0.15)',
            glow: 'rgba(251, 191, 36, 0.22)',
            img: `/static/mascots/romeo.png?v=${V}`,
            anim: `/static/mascots/romeo.webp?v=${V}`,
        },
        fray: {
            id: 'fray',
            name: 'Mr. Fray',
            role: 'Frameworks',
            accent: '#ea580c',
            accentDark: '#fb923c',
            accentSoft: 'rgba(234, 88, 12, 0.15)',
            glow: 'rgba(249, 115, 22, 0.22)',
            img: `/static/mascots/fray.png?v=${V}`,
            anim: `/static/mascots/fray.webp?v=${V}`,
        },
        graham: {
            id: 'graham',
            name: 'Graham',
            role: 'Grammar',
            accent: '#7c3aed',
            accentDark: '#c084fc',
            accentSoft: 'rgba(124, 58, 237, 0.15)',
            glow: 'rgba(168, 85, 247, 0.22)',
            img: `/static/mascots/graham.png?v=${V}`,
            anim: `/static/mascots/graham.webp?v=${V}`,
        },
    };

    // Romeo's Theatrical Costume Closet (crisp vector hats + props overlaid on Romeo!)
    const ROMEO_COSTUMES = {
        barista: {
            key: 'barista',
            label: 'Barista Costume',
            accent: '#15803d',
            hatSvg: '<svg viewBox="0 0 80 42" class="tv-costume-hat"><path d="M14 30 C16 10 64 10 66 30 Z" fill="#166534"/><rect x="10" y="27" width="60" height="8" rx="4" fill="#14532d"/><circle cx="40" cy="20" r="5" fill="#bbf7d0"/></svg>',
            propSvg: '<svg viewBox="0 0 46 46" class="tv-costume-prop"><rect x="10" y="16" width="22" height="22" rx="4" fill="#166534"/><rect x="8" y="12" width="26" height="5" rx="2.5" fill="#f8fafc"/><path d="M32 20 C39 20 39 30 32 30" fill="none" stroke="#166534" stroke-width="3.5" stroke-linecap="round"/><path d="M17 8 Q19 4 17 2 M24 8 Q26 4 24 2" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/></svg>',
            intro: 'Step right up to my espresso bar! I slipped on my finest barista apron just for your order!',
        },
        waiter: {
            key: 'waiter',
            label: 'Chef & Server Costume',
            accent: '#b91c1c',
            hatSvg: '<svg viewBox="0 0 80 46" class="tv-costume-hat"><path d="M22 34 L20 20 C12 18 14 6 26 8 C30 1 50 1 54 8 C66 6 68 18 60 20 L58 34 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/><rect x="21" y="30" width="38" height="7" rx="2" fill="#dc2626"/></svg>',
            propSvg: '<svg viewBox="0 0 48 40" class="tv-costume-prop"><polygon points="10,14 24,22 10,30" fill="#dc2626"/><polygon points="38,14 24,22 38,30" fill="#dc2626"/><circle cx="24" cy="22" r="4.5" fill="#991b1b"/></svg>',
            intro: 'Bonsoir! Tonight I am your finest server in full bow-tie attire. Let us make this dining scene shine!',
        },
        doctor: {
            key: 'doctor',
            label: 'Doctor Costume',
            accent: '#0284c7',
            hatSvg: '<svg viewBox="0 0 80 38" class="tv-costume-hat"><rect x="14" y="24" width="52" height="6" rx="3" fill="#0f172a"/><circle cx="40" cy="20" r="12" fill="#e2e8f0" stroke="#0284c7" stroke-width="3"/><circle cx="40" cy="20" r="4" fill="#38bdf8"/></svg>',
            propSvg: '<svg viewBox="0 0 46 46" class="tv-costume-prop"><rect x="8" y="8" width="30" height="30" rx="8" fill="#ffffff" stroke="#0284c7" stroke-width="2.5"/><path d="M23 14 V32 M14 23 H32" stroke="#dc2626" stroke-width="5" stroke-linecap="round"/></svg>',
            intro: 'Doctor Romeo is on call! Fresh white coat, stethoscope ready. Tell me every detail clearly!',
        },
        interviewer: {
            key: 'interviewer',
            label: 'Executive Suit Costume',
            accent: '#1e3a8a',
            hatSvg: '<svg viewBox="0 0 80 36" class="tv-costume-hat"><path d="M22 28 L26 10 L54 10 L58 28 Z" fill="#1e293b"/><rect x="12" y="26" width="56" height="6" rx="3" fill="#0f172a"/><rect x="25" y="22" width="30" height="4" fill="#3b82f6"/></svg>',
            propSvg: '<svg viewBox="0 0 46 46" class="tv-costume-prop"><polygon points="23,6 29,14 25,38 23,42 21,38 17,14" fill="#dc2626"/><polygon points="18,6 28,6 25,13 21,13" fill="#991b1b"/></svg>',
            intro: 'Pressed suit, sharp silk tie! I am playing your executive interviewer today. Impress the room!',
        },
        travel: {
            key: 'travel',
            label: 'Aviation & Travel Costume',
            accent: '#0369a1',
            hatSvg: '<svg viewBox="0 0 84 40" class="tv-costume-hat"><path d="M14 24 L20 10 L64 10 L70 24 Z" fill="#1e3a8a"/><rect x="12" y="24" width="60" height="8" rx="4" fill="#0f172a"/><path d="M32 17 H52 L48 21 H36 Z" fill="#fbbf24"/></svg>',
            propSvg: '<svg viewBox="0 0 46 46" class="tv-costume-prop"><rect x="11" y="14" width="24" height="24" rx="4" fill="#0284c7" stroke="#0f172a" stroke-width="2"/><path d="M18 14 V9 H28 V14" fill="none" stroke="#0f172a" stroke-width="2.5"/><rect x="16" y="22" width="14" height="6" rx="2" fill="#fde047"/></svg>',
            intro: 'All aboard! Captain Romeo at your terminal gate. Keep your travel answers crisp and natural!',
        },
        hotel: {
            key: 'hotel',
            label: 'Concierge Costume',
            accent: '#7c2d12',
            hatSvg: '<svg viewBox="0 0 80 38" class="tv-costume-hat"><rect x="22" y="12" width="36" height="18" rx="6" fill="#991b1b"/><rect x="20" y="25" width="40" height="5" rx="2" fill="#f59e0b"/><circle cx="40" cy="19" r="3" fill="#fde68a"/></svg>',
            propSvg: '<svg viewBox="0 0 46 46" class="tv-costume-prop"><path d="M8 32 H38 C38 20 31 14 23 14 C15 14 8 20 8 32 Z" fill="#f59e0b"/><rect x="6" y="32" width="34" height="5" rx="2" fill="#b45309"/><circle cx="23" cy="11" r="3" fill="#fbbf24"/></svg>',
            intro: 'Welcome to the Grand Hotel! Bellhop cap polished and desk bell ready. How may I assist you?',
        },
        teacher: {
            key: 'teacher',
            label: 'Campus Scholar Costume',
            accent: '#4338ca',
            hatSvg: '<svg viewBox="0 0 84 40" class="tv-costume-hat"><polygon points="42,6 76,18 42,30 8,18" fill="#1e293b"/><path d="M24 23 V32 C24 35 60 35 60 32 V23" fill="#312e81"/><line x1="68" y1="19" x2="68" y2="33" stroke="#fbbf24" stroke-width="2.5"/><circle cx="68" cy="34" r="3" fill="#fbbf24"/></svg>',
            propSvg: '<svg viewBox="0 0 46 46" class="tv-costume-prop"><rect x="10" y="10" width="26" height="26" rx="4" fill="#4f46e5"/><rect x="15" y="15" width="16" height="4" rx="2" fill="#e0e7ff"/><rect x="15" y="23" width="12" height="3" rx="1.5" fill="#c7d2fe"/></svg>',
            intro: 'Mortarboard on and lecture notes ready! Let us turn this campus scene into an A-plus conversation!',
        },
        shop: {
            key: 'shop',
            label: 'Boutique Clerk Costume',
            accent: '#db2777',
            hatSvg: '<svg viewBox="0 0 80 36" class="tv-costume-hat"><path d="M16 28 C18 12 62 12 64 28 Z" fill="#db2777"/><rect x="12" y="25" width="56" height="7" rx="3.5" fill="#9d174d"/><circle cx="40" cy="19" r="4" fill="#fbcfe8"/></svg>',
            propSvg: '<svg viewBox="0 0 46 46" class="tv-costume-prop"><rect x="10" y="16" width="26" height="24" rx="4" fill="#ec4899"/><path d="M17 16 C17 8 29 8 29 16" fill="none" stroke="#9d174d" stroke-width="3"/></svg>',
            intro: 'Welcome to my boutique! Shopping bag ready, fabulous deals waiting. Ask me anything you need!',
        },
        police: {
            key: 'police',
            label: 'Officer Costume',
            accent: '#1d4ed8',
            hatSvg: '<svg viewBox="0 0 84 40" class="tv-costume-hat"><path d="M14 24 L22 10 L62 10 L70 24 Z" fill="#1e3a8a"/><rect x="12" y="24" width="60" height="7" rx="3" fill="#0f172a"/><polygon points="42,12 44,17 49,17 45,20 46,24 42,21 38,24 39,20 35,17 40,17" fill="#fbbf24"/></svg>',
            propSvg: '<svg viewBox="0 0 46 46" class="tv-costume-prop"><path d="M23 6 L37 12 V24 C37 33 23 40 23 40 C23 40 9 33 9 24 V12 Z" fill="#fbbf24" stroke="#b45309" stroke-width="2"/><circle cx="23" cy="22" r="5" fill="#1e3a8a"/></svg>',
            intro: 'Officer Romeo reporting for duty! Badge gleaming. Tell me calmly and clearly what happened!',
        },
        driver: {
            key: 'driver',
            label: 'Chauffeur Costume',
            accent: '#0f766e',
            hatSvg: '<svg viewBox="0 0 80 38" class="tv-costume-hat"><path d="M16 26 C18 12 62 12 64 26 Z" fill="#334155"/><rect x="12" y="25" width="56" height="7" rx="3" fill="#0f172a"/><rect x="26" y="21" width="28" height="3.5" fill="#14b8a6"/></svg>',
            propSvg: '<svg viewBox="0 0 46 46" class="tv-costume-prop"><circle cx="23" cy="23" r="15" fill="none" stroke="#0f766e" stroke-width="4"/><circle cx="23" cy="23" r="4" fill="#0f766e"/><line x1="23" y1="23" x2="23" y2="38" stroke="#0f766e" stroke-width="3"/><line x1="10" y1="20" x2="36" y2="20" stroke="#0f766e" stroke-width="3"/></svg>',
            intro: 'Hop in, my friend! Chauffeur cap on and engine humming. Where are we heading today?',
        },
        theater: {
            key: 'theater',
            label: 'Spotlight Actor Costume',
            accent: '#d97706',
            hatSvg: '<svg viewBox="0 0 80 38" class="tv-costume-hat"><path d="M18 28 C14 14 44 6 64 18 C68 22 64 29 56 29 H22 Z" fill="#b45309"/><circle cx="42" cy="11" r="4" fill="#fbbf24"/></svg>',
            propSvg: '<svg viewBox="0 0 46 46" class="tv-costume-prop"><polygon points="23,6 27,17 39,17 29,24 33,36 23,29 13,36 17,24 7,17 19,17" fill="#f59e0b"/></svg>',
            intro: 'Lights, camera, conversation! I am in character and ready for our scene. Give me your best line!',
        },
    };

    function esc(s) {
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function getRomeoCostume(textHint) {
        const t = String(textHint || '').toLowerCase();
        if (/(barista|coffee|caf[eé]|latte|espresso|tea shop|bakery)/.test(t)) return ROMEO_COSTUMES.barista;
        if (/(waiter|waitress|server|chef|restaurant|diner|menu|bistro|pizza|sushi|food|table for)/.test(t)) return ROMEO_COSTUMES.waiter;
        if (/(doctor|nurse|clinic|hospital|pharmac|dentist|medicine|patient|health|sick|symptom)/.test(t)) return ROMEO_COSTUMES.doctor;
        if (/(interview|manager|boss|hr |recruiter|office|client|meeting|salary|coworker|colleague|startup|business|negotiation|presentation|job)/.test(t)) return ROMEO_COSTUMES.interviewer;
        if (/(airport|flight|pilot|airline|check-in|boarding|customs|immigration|passport|luggage|plane|travel agent)/.test(t)) return ROMEO_COSTUMES.travel;
        if (/(hotel|reception|concierge|hostel|room key|check in|front desk|resort)/.test(t)) return ROMEO_COSTUMES.hotel;
        if (/(teacher|professor|student|campus|university|class|library|school|tutor|advisor|exam)/.test(t)) return ROMEO_COSTUMES.teacher;
        if (/(shop|store|cashier|clerk|boutique|market|supermarket|grocery|mall|clothes|shoes|return|refund|buy|price)/.test(t)) return ROMEO_COSTUMES.shop;
        if (/(police|officer|security|emergency|lost and found|report|guard)/.test(t)) return ROMEO_COSTUMES.police;
        if (/(taxi|driver|uber|bus|train|subway|metro|station|ticket|directions|car rental)/.test(t)) return ROMEO_COSTUMES.driver;
        return ROMEO_COSTUMES.theater;
    }

    function renderAvatar(id, opts = {}) {
        const m = MASCOTS[id] || MASCOTS.mike;
        const size = opts.size || 'md'; // 'sm' | 'md' | 'lg' | 'xl'
        const animated = opts.animated !== false;
        const costume = (id === 'romeo' && opts.costume) ? opts.costume : null;
        const accent = costume ? costume.accent : m.accent;
        const wrapCls = `tv-mascot-avatar tv-mascot-sz-${size} tv-mascot-theme-${m.id}${costume ? ' has-costume' : ''}`;

        const src = (animated && !costume) ? m.anim : m.img;
        const imgCls = (animated && !costume) ? 'tv-mascot-anim' : 'tv-mascot-cutout';

        const mediaHtml = `
            <div class="tv-mascot-stage" style="--m-accent:${accent};--m-glow:${m.glow};">
                <img src="${src}" alt="${esc(m.name)}" class="${imgCls}" decoding="async">
            </div>
        `;

        const costumeHtml = costume
            ? `<span class="tv-costume-layer" aria-hidden="true">${costume.hatSvg}</span>`
            : '';

        return `<div class="${wrapCls}">${mediaHtml}${costumeHtml}</div>`;
    }

    function renderCoachCard(id, opts = {}) {
        const m = MASCOTS[id] || MASCOTS.mike;
        const costume = (id === 'romeo' && opts.costume) ? opts.costume : null;
        const badge = opts.badge !== undefined ? opts.badge : (costume ? costume.label : '');
        const title = opts.title || m.name;
        const message = opts.message || '';
        const tip = opts.tip || '';
        const animated = opts.animated !== false;
        const size = opts.size || 'sm';
        const variant = opts.variant || 'compact'; // 'card' | 'banner' | 'compact'
        const idAttr = opts.idAttr ? ` id="${esc(opts.idAttr)}"` : '';
        const ctaHtml = opts.ctaHtml || '';

        return `
            <div${idAttr} class="tv-mascot-coach tv-mc-${variant} tv-mc-${m.id}" style="--mc-accent:${costume ? costume.accent : m.accent};--mc-accent-dark:${m.accentDark};--mc-soft:${m.accentSoft};--mc-glow:${m.glow};">
                ${renderAvatar(m.id, { animated, size, costume })}
                <div class="tv-mc-bubble">
                    <div class="tv-mc-head">
                        <strong class="tv-mc-name">${esc(title)}</strong>
                        ${badge ? `<span class="tv-mc-badge">${esc(badge)}</span>` : ''}
                    </div>
                    ${message ? `<p class="tv-mc-msg">${esc(message)}</p>` : ''}
                    ${tip ? `<div class="tv-mc-tip"><span>${esc(tip)}</span></div>` : ''}
                    ${ctaHtml}
                </div>
            </div>
        `;
    }

    // -------------------------------------------------------------------------
    // Character-Specific Voice Lines (All 7 Mascots)
    // -------------------------------------------------------------------------
    const MASCOT_L10N = {
    "en": {
        "graham_hub": "Hello, friends! Welcome to Graham's palace! Feel free to pick one and start learning with me.",
        "graham_exam": "Complete all 3 spoken parts and score 75%+ to unlock the next level directly.",
        "graham_correct": "Clicked just like a puzzle!",
        "graham_retry": "We can work on that!",
        "mike_arena_hub": "Hiya, pals. Mike the mic here! Try to speak here and the mighty mike mic might help ya!",
        "mike_phonics_hub": "Hiya, fellas. Mikey can help you learn the sounds in any language! Try following the guides I put here for ya",
        "mike_good": "Terrific news for ya, lad. You did well!",
        "mike_keep": "Just shows how big of an achievement it is to show up here, bud! Keep on!",
        "aya_hub": "Go go go, you can do this, big champ! Let's take it one step at a time, I'll be here for you, champ.",
        "aya_guide": "Pay attention closely, a victor is one who is attentive!",
        "aya_mock": "Listen to the words carefully, sport, you can do it",
        "aya_band8": "Fantastic! You're the champion!",
        "aya_band7": "Great job, sport, I knew you had it in you!",
        "aya_band6": "You're getting there, a true winner always learns from the past!",
        "aya_band_low": "Remember, a smooth sea never made a skilled sailor. Next time, sport!",
        "paige_hub": "Uhm, hey... uhm, so in my library you can choose any book and we can read together, if you'd like. Don't worry about getting things wrong, okay? I will try to guide you along.",
        "paige_read1": "Uhm, okay... let's try this one, together...",
        "paige_read2": "Alright, uhm, this one is nice, let's read slowly",
        "paige_read3": "Okay... I like this story, let's take our time...",
        "paige_word1": "Ah, you asked about this?",
        "paige_word2": "Don't worry, you can ask me...",
        "paige_word3": "You're doing a great job asking, uhm...",
        "paige_good": "Smooth, clear reading. Continue to the next line whenever you are ready.",
        "paige_retry": "Try listening at 0.75x once and shadowing the highlighted words before recording again.",
        "fray_hub": "Greetings, gentlemen and fair ladies... may this humble abode of mine open your heart to the beauty of my arrangements... each part complementing each other like a melody, devoid of any rush.",
        "fray_good": "What a beautiful rhythm you speak with, you have learned well.",
        "fray_mid": "The most mellifluous of arrangements take time to compose, so take yours.",
        "fray_low": "Music is the language of all, may it be the little creatures to the breeze of the wind, and you are no exception.",
        "romeo_hub": "What the role demands, Romeo shall passionately serve... fellow actors, Romeo sees a fire in you. Take the stage and play your part!",
        "romeo_bravo": "Ah, bravo! Romeo knew it... Romeo's eyes are never wrong!",
        "romeo_work": "How we say it is as important as what we say, fellow actor. Romeo and you can work on this together!",
        "romeo_retry": "The art of drama is one that demands immersion, let's read the script and retry"
    },
    "id": {
        "graham_hub": "Halo, kawan-kawan! Selamat datang di istana Graham! Silakan pilih satu dan mari belajar bersamaku.",
        "graham_exam": "Selesaikan 3 bagian berbicara dan raih minimal 75% untuk langsung membuka level berikutnya.",
        "graham_correct": "Pas sekali, klik bagai kepingan teka-teki!",
        "graham_retry": "Tenang, kita bisa menyusun ulang bagian ini bersama!",
        "mike_arena_hub": "Halo, sob! Mike si mikrofon di sini! Coba bicara di sini, dan si mikrofon perkasa bakal bantu kamu!",
        "mike_phonics_hub": "Halo, kawan! Mikey siap bantu kamu kuasai bunyi di bahasa apa pun! Ikuti panduan yang sudah kusiapkan, ya!",
        "mike_good": "Kabar mantap buat kamu, sob! Keren banget hasilnya!",
        "mike_keep": "Sudah berani tampil dan mencoba di sini saja pencapaian besar, kawan! Gas terus!",
        "aya_hub": "Ayo, ayo, kamu pasti bisa, juara! Kita melangkah pelan-pelan ya, aku selalu di sini menyemangatimu!",
        "aya_guide": "Simak baik-baik ya, seorang pemenang selalu jeli memperhatikan detail!",
        "aya_mock": "Dengarkan setiap katanya dengan saksama, jagoan, kamu pasti bisa!",
        "aya_band8": "Luar biasa! Kamu benar-benar sang juara!",
        "aya_band7": "Kerja bagus, jagoan, aku tahu kamu punya bakatnya!",
        "aya_band6": "Sudah makin dekat! Pemenang sejati selalu belajar dari setiap langkah sebelumnya!",
        "aya_band_low": "Ingat, laut yang tenang tak pernah melahirkan pelaut tangguh. Coba lagi ya, jagoan!",
        "paige_hub": "Ehm, hai... ehm, di perpustakaanku kamu boleh pilih buku mana saja, lalu kita baca bareng kalau kamu mau. Jangan takut salah ya, oke? Aku akan pelan-pelan menemanimu.",
        "paige_read1": "Ehm, baiklah... ayo kita coba yang ini, pelan-pelan bareng...",
        "paige_read2": "Oke, ehm, cerita ini bagus, kita baca santai saja ya...",
        "paige_read3": "Baik... aku suka kisah ini, tidak usah buru-buru...",
        "paige_word1": "Eh, kamu menanyakan kata ini?",
        "paige_word2": "Tidak apa-apa kok, tanya saja padaku...",
        "paige_word3": "Kamu hebat sudah berani bertanya, ehm...",
        "paige_good": "Bacaanmu halus dan jelas sekali. Lanjut ke baris berikutnya kapan pun kamu siap, ya.",
        "paige_retry": "Coba dengarkan di kecepatan 0.75x sekali lalu tirukan kata yang disorot sebelum merekam lagi, ya.",
        "fray_hub": "Salam hormat, tuan dan puan sekalian... kiranya kediaman bersahajaku ini membuka hati Anda pada keindahan susunan tutur... tiap bagian saling menyahut bak melodi, tanpa sedikit pun tergesa.",
        "fray_good": "Sungguh elok irama tutur Anda, Anda telah meneladaninya dengan gemilang.",
        "fray_mid": "Gubahan yang paling merdu senantiasa butuh waktu untuk dirangkai, maka ambillah waktu Anda.",
        "fray_low": "Musik adalah bahasa semesta, dari makhluk mungil hingga semilir angin, dan Anda pun tiada terkecuali.",
        "romeo_hub": "Apa yang dititah peran, niscaya Romeo layani dengan penuh berapi... sejawat panggung, tatkala Romeo lihat gelora apimu, majulah dan kuasai peranmu!",
        "romeo_bravo": "Ah, bravo! Romeo sudah menduganya... mata Romeo tak pernah keliru!",
        "romeo_work": "Cara kita bertutur sama agungnya dengan apa yang kita ucapkan, sejawat panggung. Romeo dan engkau akan menyempurnakannya bersama!",
        "romeo_retry": "Seni peran menuntut penghayatan sepenuh jiwa, mari kita telaah naskahnya dan ulangi sekali lagi!"
    },
    "az": {
        "graham_hub": "Salam, dostlar! Qrehemin sarayına xoş gəlmisiniz! İstədiyinizi seçin və mənimlə öyrənməyə başlayın.",
        "graham_exam": "Bütün 3 danışıq hissəsini tamamlayın və növbəti səviyyəni açmaq üçün 75%+ toplayın.",
        "graham_correct": "Tam tapmaca kimi yerinə oturdu!",
        "graham_retry": "Bunun üzərində birlikdə işləyə bilərik!",
        "mike_arena_hub": "Salam, dostlar! Mikrofon Mayk buradadır! Burada danışın, güclü Mayk sizə kömək etsin!",
        "mike_phonics_hub": "Salam, uşaqlar! Mayki istənilən dildə səsləri öyrənməyə kömək edər! Burada hazırladığım bələdçiləri izləyin!",
        "mike_good": "Əla xəbər, dostum! Çox gözəl bacardın!",
        "mike_keep": "Burada olub cəhd etməyin özü böyük uğurdur, dostum! Davam et!",
        "aya_hub": "İrəli, irəli, sən bacararsan, çempion! Addım-addım gedək, mən həmişə yanındayam!",
        "aya_guide": "Diqqətlə izlə, qalib hər detalı görəndir!",
        "aya_mock": "Sözləri diqqətlə dinlə, çempion, sən bacararsan!",
        "aya_band8": "Möhtəşəmsən! Əsl çempionsan!",
        "aya_band7": "Əla işdir, dostum, bilirdim ki, səndə bu güc var!",
        "aya_band6": "Yaxınlaşırsan, əsl qalib həmişə təcrübədən öyrənir!",
        "aya_band_low": "Unutma, sakit dəniz mahir dənizçi yetişdirməz. Növbəti dəfə, çempion!",
        "paige_hub": "Imm, salam... imm, kitabxanamda istədiyin kitabı seçə bilərsən, istəsən birlikdə oxuyarıq. Səhv etməkdən çəkinmə, yaxşı? Sənə yavaş-yavaş bələdçilik edəcəyəm.",
        "paige_read1": "Imm, yaxşı... gəl bunu birlikdə sınayaq...",
        "paige_read2": "Yaxşı, imm, bu gözəl hekayədir, yavaş oxuyaq...",
        "paige_read3": "Yaxşı... bu hekayəni sevirəm, tələsməyək...",
        "paige_word1": "Ah, bunu soruşdun?",
        "paige_word2": "Narahat olma, məndən soruşa bilərsən...",
        "paige_word3": "Sual verməyin çox gözəldir, imm...",
        "paige_good": "Çox rəvan və aydın oxudun. Hazır olanda növbəti sətirə keç.",
        "paige_retry": "0.75x sürətdə bir dəfə dinləyib seçilmiş sözləri təkrar et, sonra yenidən yaz.",
        "fray_hub": "Salamlar, möhtərəm bəylər və zərif xanımlar... qoy bu sadə məkanım qəlbinizi nitq nizamının gözəlliyinə açsın... hər hissə tələsmədən bir melodiya kimi bir-birini tamamlasın.",
        "fray_good": "Nə qədər gözəl ahənglə danışırsınız, çox yaxşı mənimsəmisiniz.",
        "fray_mid": "Ən ahəngdar əsərləri bəstələmək zaman tələb edir, ona görə tələsməyin.",
        "fray_low": "Musiqi hər kəsin dilidir, xırda canlılardan küləyin nəsiminə qədər, siz də istisna deyilsiniz.",
        "romeo_hub": "Rol nə tələb edərsə, Romeo ehtirasla xidmət edər... səhnə yoldaşlarım, Romeo sizdə bir alov görür. Səhnəyə çıxın və rolunuzu canlandırın!",
        "romeo_bravo": "Ah, bravo! Romeo bilirdi... Romeonun gözləri heç vaxt yanılmaz!",
        "romeo_work": "Necə deməyimiz nə deməyimiz qədər önəmlidir, səhnə yoldaşım. Romeo ilə bunu birlikdə cilalayacağıq!",
        "romeo_retry": "Dram sənəti tam qərq olmağı tələb edir, gəl ssenarini oxuyub yenidən oynayaq!"
    },
    "es": {
        "graham_hub": "¡Hola, amigos! ¡Bienvenidos al palacio de Graham! Elegid un tema y empezad a aprender conmigo.",
        "graham_exam": "Completa las 3 partes habladas y saca 75%+ para desbloquear el siguiente nivel al instante.",
        "graham_correct": "¡Encajó como una pieza de rompecabezas!",
        "graham_retry": "¡Podemos pulirlo juntos!",
        "mike_arena_hub": "¡Qué tal, colegas! ¡Aquí Mike el micro! Hablad por aquí y el gran Mike os echará una mano!",
        "mike_phonics_hub": "¡Hola, pandilla! ¡Mikey os ayuda a dominar los sonidos de cualquier idioma! Seguid las guías que os dejé aquí.",
        "mike_good": "¡Menuda noticia, crack! ¡Lo hiciste genial!",
        "mike_keep": "¡Solo presentarte aquí y dar la cara ya es un logro enorme, amigo! ¡Sigue así!",
        "aya_hub": "¡Vamos, vamos, tú puedes, gran campeón! Paso a paso, aquí estaré animándote siempre.",
        "aya_guide": "¡Presta mucha atención, quien vence siempre observa cada detalle!",
        "aya_mock": "Escucha bien cada palabra, campeón, ¡tú puedes lograrlo!",
        "aya_band8": "¡Fantástico! ¡Eres el verdadero campeón!",
        "aya_band7": "¡Gran trabajo, campeón, sabía que lo llevabas dentro!",
        "aya_band6": "¡Ya casi llegas! ¡Un verdadero ganador siempre aprende de cada intento!",
        "aya_band_low": "Recuerda: un mar en calma nunca hizo un marinero experto. ¡A por la próxima, campeón!",
        "paige_hub": "Ehm, hola... ehm, en mi biblioteca puedes elegir cualquier libro y leeremos juntos si quieres. No te preocupes por equivocarte, ¿vale? Te guiaré despacito.",
        "paige_read1": "Ehm, vale... intentemos esta juntos...",
        "paige_read2": "Bien, ehm, esta es muy bonita, leamos despacio...",
        "paige_read3": "Vale... me encanta esta historia, tomémonos nuestro tiempo...",
        "paige_word1": "Ah, ¿preguntaste por esta palabra?",
        "paige_word2": "No te preocupes, puedes preguntarme...",
        "paige_word3": "Lo haces muy bien preguntando, ehm...",
        "paige_good": "Lectura muy fluida y clara. Pasa a la siguiente línea cuando estés listo.",
        "paige_retry": "Prueba a escuchar a 0.75x una vez y repite las palabras destacadas antes de grabar otra vez.",
        "fray_hub": "Saludos, caballeros y distinguidas damas... que esta humilde morada mía abra vuestro corazón a la belleza de mis arreglos... cada parte armonizando como una melodía, sin premura alguna.",
        "fray_good": "Qué ritmo tan hermoso poseéis al hablar; habéis aprendido con maestría.",
        "fray_mid": "Las composiciones más melodiosas requieren tiempo, así que tomaos el vuestro.",
        "fray_low": "La música es el lenguaje de todos, desde las pequeñas criaturas hasta la brisa del viento, y vos no sois la excepción.",
        "romeo_hub": "¡Lo que el papel exija, Romeo lo servirá con ardiente pasión!... colegas actores, Romeo ve una llama en vosotros. ¡Subid al escenario y representad vuestro papel!",
        "romeo_bravo": "¡Ah, bravo! Romeo lo sabía... ¡los ojos de Romeo jamás se equivocan!",
        "romeo_work": "Cómo lo decimos importa tanto como qué decimos, colega actor. ¡Romeo y tú lo perfeccionaremos juntos!",
        "romeo_retry": "El arte del drama exige entrega total; leamos el guion y volvamos a escena."
    },
    "it": {
        "graham_hub": "Ciao, amici! Benvenuti nel palazzo di Graham! Scegliete pure un modulo e iniziate a imparare con me.",
        "graham_exam": "Completa tutte e 3 le parti parlate con almeno il 75% per sbloccare subito il livello successivo.",
        "graham_correct": "Incastrato alla perfezione come un puzzle!",
        "graham_retry": "Ci lavoriamo insieme senza problemi!",
        "mike_arena_hub": "Ehi, amici! Qui è Mike il microfono! Provate a parlare qui e il mitico Mike vi darà una mano!",
        "mike_phonics_hub": "Ciao, ragazzi! Mikey vi aiuta a imparare i suoni di ogni lingua! Seguite le guide che ho preparato per voi.",
        "mike_good": "Notizia grandiosa, amico! Sei andato alla grande!",
        "mike_keep": "Già presentarti qui e metterti in gioco è un grande traguardo, amico! Avanti così!",
        "aya_hub": "Forza, forza, ce la puoi fare, grande campione! Un passo alla volta, io faccio il tifo per te!",
        "aya_guide": "Presta molta attenzione: chi vince coglie ogni dettaglio!",
        "aya_mock": "Ascolta bene ogni parola, campione, ce la farai!",
        "aya_band8": "Fantastico! Sei un vero campione!",
        "aya_band7": "Ottimo lavoro, campione, sapevo che avevi talento!",
        "aya_band6": "Ci sei quasi! Un vero vincitore impara sempre dal passato!",
        "aya_band_low": "Ricorda: un mare calmo non ha mai creato un marinaio esperto. Alla prossima, campione!",
        "paige_hub": "Ehm, ciao... ehm, nella mia biblioteca puoi scegliere qualsiasi libro e leggeremo insieme, se ti va. Non preoccuparti se sbagli, ok? Ti guiderò con calma.",
        "paige_read1": "Ehm, va bene... proviamo questa insieme...",
        "paige_read2": "Ok, ehm, questa è carina, leggiamola piano...",
        "paige_read3": "Va bene... mi piace questa storia, prendiamoci il nostro tempo...",
        "paige_word1": "Ah, hai chiesto di questa parola?",
        "paige_word2": "Non preoccuparti, puoi chiedermi tutto...",
        "paige_word3": "Fai benissimo a chiedere, ehm...",
        "paige_good": "Lettura scorrevole e chiarissima. Passa pure alla riga successiva quando vuoi.",
        "paige_retry": "Prova ad ascoltare a 0.75x una volta e ripeti le parole evidenziate prima di registrare di nuovo.",
        "fray_hub": "Ossequi, gentiluomini e nobili dame... possa questa mia umile dimora aprire il vostro cuore alla bellezza delle mie composizioni... ogni parte in armonia come una melodia, senza alcuna fretta.",
        "fray_good": "Che splendido ritmo avete nel parlare; avete appreso con grande eleganza.",
        "fray_mid": "Le melodie più soavi richiedono tempo per essere composte, dunque prendetevi il vostro.",
        "fray_low": "La musica è il linguaggio di ogni essere, dalle piccole creature alla brezza del vento, e voi non fate eccezione.",
        "romeo_hub": "Ciò che il ruolo impone, Romeo servirà con ardente passione... colleghi attori, Romeo scorge un fuoco in voi. Salite sul palco e interpretate la vostra parte!",
        "romeo_bravo": "Ah, bravo! Romeo lo sapeva... gli occhi di Romeo non sbagliano mai!",
        "romeo_work": "Come lo diciamo conta quanto ciò che diciamo, collega attore. Romeo e te ci lavoreremo insieme!",
        "romeo_retry": "L'arte del teatro esige totale immedesimazione: rileggiamo il copione e riproviamo!"
    },
    "fr": {
        "graham_hub": "Bonjour, les amis ! Bienvenue dans le palais de Graham ! Choisissez un module et commencez à apprendre avec moi.",
        "graham_exam": "Terminez les 3 parties orales avec 75%+ pour débloquer directement le niveau suivant.",
        "graham_correct": "Emboîté comme une pièce de puzzle !",
        "graham_retry": "On peut travailler ça ensemble !",
        "mike_arena_hub": "Salut la compagnie ! Ici Mike le micro ! Parlez ici et le grand Mike va vous aider !",
        "mike_phonics_hub": "Salut les amis ! Mikey peut vous aider à maîtriser les sons de n'importe quelle langue ! Suivez les guides que j'ai préparés pour vous.",
        "mike_good": "Super nouvelle, l'ami ! Tu as assuré !",
        "mike_keep": "Rien que de venir pratiquer ici est déjà une belle victoire, l'ami ! Continue !",
        "aya_hub": "Allez, allez, tu peux le faire, grand champion ! Une étape à la fois, je suis là pour t'encourager !",
        "aya_guide": "Reste bien attentif, un vrai vainqueur ne rate aucun détail !",
        "aya_mock": "Écoute bien chaque mot, champion, tu vas y arriver !",
        "aya_band8": "Fantastique ! Tu es un vrai champion !",
        "aya_band7": "Super travail, champion, je savais que tu en étais capable !",
        "aya_band6": "Tu y arrives ! Un vrai gagnant apprend toujours de ses essais précédents !",
        "aya_band_low": "N'oublie pas : une mer calme n'a jamais formé de marin aguerri. À la prochaine, champion !",
        "paige_hub": "Euh, salut... euh, dans ma bibliothèque tu peux choisir le livre que tu veux et on le lira ensemble, si tu veux. Ne t'inquiète pas si tu te trompes, d'accord ? Je vais te guider doucement.",
        "paige_read1": "Euh, d'accord... essayons celui-ci ensemble...",
        "paige_read2": "Très bien, euh, cette histoire est jolie, lisons doucement...",
        "paige_read3": "D'accord... j'aime bien ce récit, prenons notre temps...",
        "paige_word1": "Ah, tu posais une question sur ce mot ?",
        "paige_word2": "Ne t'inquiète pas, tu peux me demander...",
        "paige_word3": "C'est très bien de poser des questions, euh...",
        "paige_good": "Lecture fluide et claire. Passe à la ligne suivante dès que tu es prêt.",
        "paige_retry": "Essaie d'écouter une fois à 0.75x et de répéter les mots surlignés avant de réenregistrer.",
        "fray_hub": "Salutations, messieurs et nobles dames... puisse ma modeste demeure ouvrir votre cœur à la beauté de mes arrangements... chaque partie s'accordant telle une mélodie, sans la moindre hâte.",
        "fray_good": "Quel rythme magnifique dans votre diction, vous avez fort bien appris.",
        "fray_mid": "Les plus mélodieuses compositions demandent du temps, alors prenez le vôtre.",
        "fray_low": "La musique est le langage de tous, des plus humbles créatures jusqu'à la brise du vent, et vous n'y faites pas exception.",
        "romeo_hub": "Ce que le rôle exige, Roméo le servira avec ardeur... chers confrères de scène, Roméo voit une flamme en vous. Montez sur les planches et jouez votre rôle !",
        "romeo_bravo": "Ah, bravo ! Roméo le savait... les yeux de Roméo ne se trompent jamais !",
        "romeo_work": "La manière compte autant que les mots, cher confrère. Roméo et toi allons peaufiner cela ensemble !",
        "romeo_retry": "L'art dramatique exige une immersion totale : relisons le texte et reprenons la scène !"
    },
    "ja": {
        "graham_hub": "こんにちは、みなさん！グラハムの宮殿へようこそ！好きなコースを選んで、一緒に楽しく学びましょう。",
        "graham_exam": "3つのスピーキング課題をすべて完了し、75%以上で次のレベルを直接解放できます。",
        "graham_correct": "パズルのようにピタッとはまりましたね！",
        "graham_retry": "大丈夫、ここを一緒に仕上げていきましょう！",
        "mike_arena_hub": "やあ、みんな！マイクのマイキーだぜ！ここで話してみな、頼れるマイクがしっかり手伝うよ！",
        "mike_phonics_hub": "やあ、みんな！マイキーがどんな言語の音もコツを教えるよ！ここに用意したガイドを試してみてね！",
        "mike_good": "最高のニュースだぜ、相棒！バッチリ決まったな！",
        "mike_keep": "ここで挑戦しただけでも大きな一歩だぜ、相棒！その調子で続けよう！",
        "aya_hub": "行け行け、君ならできるよ、チャンピオン！一歩ずつ進もう、私がずっと応援してるからね！",
        "aya_guide": "しっかり注目してね、勝者は細部を見逃さないんだよ！",
        "aya_mock": "一言ひとことをよく聞いて、チャンピオン、君なら大丈夫！",
        "aya_band8": "素晴らしい！まさにチャンピオンだよ！",
        "aya_band7": "よくやったね、チャンピオン！君ならできると思ってたよ！",
        "aya_band6": "あと一歩だよ！本当の勝者はいつだって経験から学ぶんだ！",
        "aya_band_low": "覚えておいて、穏やかな海は名船乗りを育てないんだよ。次はいけるよ、チャンピオン！",
        "paige_hub": "あ、あの…えっと、私の図書館では好きな本を選んで、よかったら一緒に読めますよ。間違えても気にしないでくださいね？ゆっくり案内しますから。",
        "paige_read1": "えっと、じゃあ…これを一緒に読んでみましょうか…",
        "paige_read2": "はい、あの、これ素敵なお話なんです、ゆっくり読みましょうね…",
        "paige_read3": "はい…この物語が好きなんです、焦らずにいきましょう…",
        "paige_word1": "あ、この言葉が気になりましたか？",
        "paige_word2": "大丈夫ですよ、何でも聞いてくださいね…",
        "paige_word3": "質問してくれて嬉しいです、えっと…",
        "paige_good": "なめらかでとても綺麗な音読でした。準備ができたら次の行へどうぞ。",
        "paige_retry": "0.75倍速で一度聴いてから、ハイライトされた言葉をまねしてもう一度録音してみてくださいね。",
        "fray_hub": "ごきげんよう、紳士淑女の皆様…このささやかな書斎が、言葉の旋律の美しさへとお心を導きますように…急がず、各節が響き合うように。",
        "fray_good": "実に見事なリズムでお話しになりますな、よくお学びになりました。",
        "fray_mid": "最も美しい編曲には時間がかかるものです、どうぞご自身の歩みで。",
        "fray_low": "音楽は万物の言葉。小さな生き物からそよ風まで、そしてあなた様も例外ではありません。",
        "romeo_hub": "役が求めるなら、ロミオは情熱をもって仕えよう…舞台の仲間たちよ、ロミオには君の内に宿る炎が見える。さあ舞台へ上がり、君の役を演じきるのだ！",
        "romeo_bravo": "おお、ブラボー！ロミオは知っていた…ロミオの目に狂いはない！",
        "romeo_work": "何を語るかと同じく、いかに語るかも重要なのだ、舞台の友よ。ロミオと共に磨き上げよう！",
        "romeo_retry": "演劇の芸術は没入を求める。台本を読み直し、もう一度舞台に立とう！"
    },
    "ko": {
        "graham_hub": "안녕하세요, 친구들! 그레이엄의 궁전에 오신 걸 환영해요! 마음에 드는 걸 골라 저와 함께 배워 봐요.",
        "graham_exam": "3개의 말하기 파트를 모두 완료하고 75% 이상을 받으면 다음 레벨이 바로 열립니다.",
        "graham_correct": "퍼즐처럼 딱 맞아떨어졌어요!",
        "graham_retry": "괜찮아요, 함께 다듬어 봐요!",
        "mike_arena_hub": "안녕, 친구들! 마이크 요정 마이크야! 여기서 말해 봐, 든든한 마이크가 도와줄게!",
        "mike_phonics_hub": "안녕, 친구들! 마이키가 어떤 언어의 소리든 쉽게 알려 줄게! 여기 준비한 가이드를 따라와 봐!",
        "mike_good": "멋진 소식이야, 친구! 정말 잘했어!",
        "mike_keep": "여기 와서 도전한 것만으로도 대단한 성과야, 친구! 계속 가 보자!",
        "aya_hub": "가자 가자, 넌 할 수 있어, 챔피언! 한 걸음씩 나아가자, 내가 늘 곁에서 응원할게!",
        "aya_guide": "집중해서 잘 봐, 승리자는 늘 세심하게 살피는 법이야!",
        "aya_mock": "한 마디 한 마디 귀 기울여 들어 봐, 챔피언, 넌 해낼 수 있어!",
        "aya_band8": "환상적이야! 넌 진정한 챔피언이야!",
        "aya_band7": "정말 잘했어, 챔피언! 해낼 줄 알았어!",
        "aya_band6": "거의 다 왔어! 진정한 승자는 늘 이전 경험에서 배우는 법이야!",
        "aya_band_low": "기억해, 잔잔한 바다는 유능한 선원을 만들지 못해. 다음엔 꼭 해낼 거야, 챔피언!",
        "paige_hub": "음, 안녕... 저기, 내 도서관에서 원하는 책을 골라 같이 읽을 수 있어, 괜찮다면. 틀려도 걱정하지 마, 알았지? 내가 천천히 도와줄게.",
        "paige_read1": "음, 좋아... 이 문장부터 같이 해 볼까...",
        "paige_read2": "좋아, 음, 이 이야기는 참 따뜻해, 천천히 읽어 보자...",
        "paige_read3": "응... 나 이 이야기 좋아해, 서두르지 말자...",
        "paige_word1": "아, 이 단어가 궁금했구나?",
        "paige_word2": "괜찮아, 편하게 물어봐도 돼...",
        "paige_word3": "질문하는 거 정말 잘하고 있어, 음...",
        "paige_good": "부드럽고 또렷한 낭독이었어. 준비되면 다음 줄로 넘어가자.",
        "paige_retry": "0.75배속으로 한 번 듣고 강조된 단어를 따라 말한 뒤 다시 녹음해 볼래?",
        "fray_hub": "안녕하십니까, 신사 숙녀 여러분... 이 소박한 서재가 여러분의 마음을 정갈한 구성의 아름다움으로 이끌기를 바랍니다... 서두름 없이 한 곡의 선율처럼 어우러지게 말입니다.",
        "fray_good": "참으로 아름다운 리듬으로 말씀하시는군요, 훌륭히 익히셨습니다.",
        "fray_mid": "가장 감미로운 악곡일수록 작곡에 시간이 걸리는 법이니, 부디 여유를 가지십시오.",
        "fray_low": "음악은 만물의 언어입니다. 작은 생명에서 산들바람까지, 그리고 당신도 예외는 아닙니다.",
        "romeo_hub": "배역이 명하는 바, 로미오는 열정으로 섬기리라... 무대의 동료들이여, 로미오는 그대 안의 불꽃을 보았소. 무대에 올라 그대의 역할을 펼쳐 보이시오!",
        "romeo_bravo": "아, 브라보! 로미오는 알고 있었소... 로미오의 눈은 결코 틀리지 않소!",
        "romeo_work": "무엇을 말하느냐만큼 어떻게 말하느냐도 중요하오, 무대의 동료여. 로미오와 함께 다듬어 봅시다!",
        "romeo_retry": "연극의 예술은 깊은 몰입을 요구하오. 대본을 다시 읽고 무대에 다시 섭시다!"
    },
    "de": {
        "graham_hub": "Hallo, Freunde! Willkommen in Grahams Palast! Sucht euch einfach ein Modul aus und lernt mit mir.",
        "graham_exam": "Schließe alle 3 Sprechteile mit 75%+ ab, um das nächste Level direkt freizuschalten.",
        "graham_correct": "Das hat gepasst wie ein Puzzleteil!",
        "graham_retry": "Daran können wir gemeinsam feilen!",
        "mike_arena_hub": "Hallo, Leute! Hier ist Mike das Mikro! Sprich einfach los, und der starke Mike hilft dir!",
        "mike_phonics_hub": "Hallo, Freunde! Mikey hilft dir bei den Lauten jeder Sprache! Folge einfach den Tipps, die ich hier hingelegt habe.",
        "mike_good": "Großartige Neuigkeiten, Kumpel! Das hast du stark gemacht!",
        "mike_keep": "Allein dass du hier bist und übst, ist schon ein Riesenerfolg, Kumpel! Weiter so!",
        "aya_hub": "Los, los, du schaffst das, Champion! Schritt für Schritt, ich feure dich die ganze Zeit an!",
        "aya_guide": "Pass gut auf, ein Sieger achtet auf jedes Detail!",
        "aya_mock": "Hör genau auf jedes Wort, Champion, du packst das!",
        "aya_band8": "Fantastisch! Du bist der wahre Champion!",
        "aya_band7": "Klasse gemacht, Champion, ich wusste, dass es in dir steckt!",
        "aya_band6": "Du bist auf dem besten Weg! Ein echter Sieger lernt immer dazu!",
        "aya_band_low": "Denk daran: Eine ruhige See hat noch keinen guten Seemann geformt. Beim nächsten Mal, Champion!",
        "paige_hub": "Ähm, hallo... ähm, in meiner Bibliothek kannst du dir jedes Buch aussuchen und wir lesen zusammen, wenn du magst. Keine Angst vor Fehlern, okay? Ich begleite dich ganz in Ruhe.",
        "paige_read1": "Ähm, okay... probieren wir das hier zusammen...",
        "paige_read2": "Gut, ähm, diese Geschichte ist schön, lesen wir langsam...",
        "paige_read3": "Okay... ich mag diese Geschichte, lassen wir uns Zeit...",
        "paige_word1": "Ah, du hast nach diesem Wort gefragt?",
        "paige_word2": "Keine Sorge, du kannst mich immer fragen...",
        "paige_word3": "Toll, dass du nachfragst, ähm...",
        "paige_good": "Sehr flüssig und klar gelesen. Geh weiter zur nächsten Zeile, wann immer du bereit bist.",
        "paige_retry": "Hör es dir einmal auf 0.75x an und sprich die markierten Wörter nach, bevor du neu aufnimmst.",
        "fray_hub": "Seid gegrüßt, meine Herren und edlen Damen... möge mein bescheidenes Heim euer Herz für die Schönheit meiner Kompositionen öffnen... jeder Teil im Einklang wie eine Melodie, ganz ohne Eile.",
        "fray_good": "Welch ein herrlicher Rhythmus in eurer Sprache, ihr habt vorzüglich gelernt.",
        "fray_mid": "Die wohlklingendsten Arrangements brauchen Zeit, also nehmt euch die eure.",
        "fray_low": "Musik ist die Sprache aller, vom kleinen Geschöpf bis zum sanften Windhauch, und ihr seid keine Ausnahme.",
        "romeo_hub": "Was die Rolle verlangt, wird Romeo mit Leidenschaft erfüllen... werte Mitspieler, Romeo sieht ein Feuer in euch. Betretet die Bühne und spielt euren Part!",
        "romeo_bravo": "Ah, bravo! Romeo wusste es... Romeos Augen täuschen sich nie!",
        "romeo_work": "Wie wir es sagen, zählt ebenso sehr wie was wir sagen, werter Kollege. Romeo und du feilen gemeinsam daran!",
        "romeo_retry": "Die Kunst des Schauspiels verlangt Hingabe: Lesen wir das Skript und wagen einen neuen Auftritt!"
    },
    "ru": {
        "graham_hub": "Привет, друзья! Добро пожаловать во дворец Грэма! Выбирайте любой раздел и начинайте учиться со мной.",
        "graham_exam": "Пройдите все 3 устные части на 75%+, чтобы сразу открыть следующий уровень.",
        "graham_correct": "Сложилось точно как пазл!",
        "graham_retry": "Ничего страшного, мы вместе это отточим!",
        "mike_arena_hub": "Привет, дружище! На связи микрофон Майк! Попробуй сказать фразу здесь, и могучий Майк тебе поможет!",
        "mike_phonics_hub": "Привет, ребята! Майки поможет освоить звуки любого языка! Просто следуй подсказкам, которые я тут оставил.",
        "mike_good": "Потрясные новости, дружище! Отлично справился!",
        "mike_keep": "Уже то, что ты пришёл и тренируешься - большое достижение, приятель! Продолжай!",
        "aya_hub": "Вперёд, вперёд, ты сможешь, чемпион! Шаг за шагом, я всегда рядом и болею за тебя!",
        "aya_guide": "Смотри внимательно: побеждает тот, кто замечает каждую деталь!",
        "aya_mock": "Слушай каждое слово внимательно, чемпион, у тебя всё получится!",
        "aya_band8": "Фантастика! Ты настоящий чемпион!",
        "aya_band7": "Отличная работа, чемпион, я знала, что у тебя получится!",
        "aya_band6": "Ты уже близко! Настоящий победитель всегда учится на опыте!",
        "aya_band_low": "Помни: спокойное море никогда не делало умелого моряка. В следующий раз всё получится, чемпион!",
        "paige_hub": "Эм, привет... эм, в моей библиотеке можешь выбрать любую книгу, и мы почитаем вместе, если хочешь. Не бойся ошибаться, ладно? Я тихонько помогу тебе.",
        "paige_read1": "Эм, хорошо... давай попробуем это вместе...",
        "paige_read2": "Ладно, эм, это красивая история, давай читать не спеша...",
        "paige_read3": "Хорошо... мне нравится эта сказка, не будем торопиться...",
        "paige_word1": "А, ты спрашиваешь про это слово?",
        "paige_word2": "Не волнуйся, можешь спокойно спрашивать меня...",
        "paige_word3": "Ты молодец, что спрашиваешь, эм...",
        "paige_good": "Очень плавное и чистое чтение. Переходи к следующей строке, когда будешь готов.",
        "paige_retry": "Послушай один раз на скорости 0.75x и повтори выделенные слова перед новой записью.",
        "fray_hub": "Приветствую вас, господа и прекрасные дамы... да откроет сия скромная обитель ваши сердца красоте моих композиций... где каждая часть вторит другой подобно мелодии, без всякой спешки.",
        "fray_good": "Какой восхитительный ритм в вашей речи, вы прекрасно овладели искусством.",
        "fray_mid": "Самые благозвучные произведения требуют времени, посему не торопитесь.",
        "fray_low": "Музыка - язык всего сущего, от малых созданий до дуновения ветра, и вы не исключение.",
        "romeo_hub": "Чего требует роль, тому Ромео послужит со всей страстью... товарищи по сцене, Ромео видит в вас пламя. Выходите на подмостки и сыграйте свою партию!",
        "romeo_bravo": "Ах, браво! Ромео знал это... глаза Ромео никогда не ошибаются!",
        "romeo_work": "То, как мы говорим, не менее важно, чем то, что мы говорим, коллега по сцене. Ромео поможет тебе отточить это!",
        "romeo_retry": "Искусство драмы требует полного погружения - перечитаем сценарий и сыграем вновь!"
    },
    "pt": {
        "graham_hub": "Olá, amigos! Bem-vindos ao palácio do Graham! Fiquem à vontade para escolher um módulo e aprender comigo.",
        "graham_exam": "Conclua as 3 partes faladas com 75%+ para desbloquear o próximo nível na hora.",
        "graham_correct": "Encaixou certinho como um quebra-cabeça!",
        "graham_retry": "A gente consegue lapidar isso juntos!",
        "mike_arena_hub": "E aí, galera! Aqui é o Mike, o microfone! Manda ver na fala aqui que o grande Mike te dá uma força!",
        "mike_phonics_hub": "Fala, pessoal! O Mikey ajuda você a dominar os sons de qualquer idioma! Segue os guias que eu deixei aqui pra você.",
        "mike_good": "Notícia sensacional, parceiro! Você mandou bem demais!",
        "mike_keep": "Só de aparecer aqui e treinar já é uma baita conquista, parceiro! Segue firme!",
        "aya_hub": "Vai, vai, você consegue, grande campeão! Um passo de cada vez, estou aqui torcendo por você!",
        "aya_guide": "Preste bastante atenção: quem vence observa cada detalhe!",
        "aya_mock": "Ouça cada palavra com cuidado, campeão, você dá conta!",
        "aya_band8": "Fantástico! Você é o grande campeão!",
        "aya_band7": "Mandou muito bem, campeão, eu sabia que você tinha talento!",
        "aya_band6": "Você está quase lá! Um verdadeiro vencedor sempre aprende com cada tentativa!",
        "aya_band_low": "Lembre-se: mar calmo nunca fez bom marinheiro. Na próxima você brilha, campeão!",
        "paige_hub": "Hum, oi... hum, na minha biblioteca você pode escolher qualquer livro e a gente lê junto, se você quiser. Não se preocupe em errar, tá? Eu vou te guiando devagarinho.",
        "paige_read1": "Hum, tá bom... vamos tentar esta juntos...",
        "paige_read2": "Certo, hum, esta história é bonita, vamos ler com calma...",
        "paige_read3": "Tá bom... eu gosto desse conto, sem pressa...",
        "paige_word1": "Ah, você perguntou sobre essa palavra?",
        "paige_word2": "Não precisa se preocupar, pode me perguntar...",
        "paige_word3": "Você faz muito bem em perguntar, hum...",
        "paige_good": "Leitura bem fluida e clara. Siga para a próxima linha quando estiver pronto.",
        "paige_retry": "Tente ouvir em 0.75x uma vez e repita as palavras destacadas antes de gravar de novo.",
        "fray_hub": "Saudações, distintos cavalheiros e belas damas... que minha humilde morada abra vosso coração à beleza de meus arranjos... cada parte harmonizando como uma melodia, livre de qualquer pressa.",
        "fray_good": "Que ritmo esplêndido tendes ao falar; aprendestes com maestria.",
        "fray_mid": "Os arranjos mais melodiosos levam tempo a compor, portanto tomai o vosso tempo.",
        "fray_low": "A música é a língua de todos, das pequenas criaturas à brisa do vento, e vós não sois exceção.",
        "romeo_hub": "O que o papel exigir, Romeu servirá com ardente paixão... nobres colegas de palco, Romeu vê uma chama em vós. Subi ao palco e vivei o vosso papel!",
        "romeo_bravo": "Ah, bravo! Romeu bem sabia... os olhos de Romeu jamais se enganam!",
        "romeo_work": "A forma como dizemos importa tanto quanto o que dizemos, colega de palco. Romeu e tu aperfeiçoaremos isto juntos!",
        "romeo_retry": "A arte do teatro exige entrega total; releiamos o roteiro e voltemos à cena!"
    },
    "tr": {
        "graham_hub": "Merhaba arkadaşlar! Graham'ın sarayına hoş geldiniz! İstediğiniz bölümü seçin ve benimle öğrenmeye başlayın.",
        "graham_exam": "3 sözlü bölümü de tamamlayın ve sonraki seviyeyi hemen açmak için en az %75 alın.",
        "graham_correct": "Yapboz parçası gibi tam yerine oturdu!",
        "graham_retry": "Merak etmeyin, bunu birlikte parlatabiliriz!",
        "mike_arena_hub": "Selam millet! Mikrofon Mike iş başında! Burada konuşmayı dene, güçlü Mike sana destek olsun!",
        "mike_phonics_hub": "Selam dostlar! Mikey hangi dil olursa olsun sesleri öğrenmene yardım eder! Buraya bıraktığım rehberleri takip et!",
        "mike_good": "Harika haber dostum! Müthiş iş çıkardın!",
        "mike_keep": "Buraya gelip denemek bile kocaman bir başarı dostum! Aynen devam!",
        "aya_hub": "Haydi, haydi, sen yaparsın büyük şampiyon! Adım adım ilerleyelim, ben hep senin yanındayım şampiyon!",
        "aya_guide": "Dikkatle izle, kazanan her ayrıntıya dikkat edendir!",
        "aya_mock": "Kelimeleri dikkatlice dinle şampiyon, sen bunun üstesinden gelirsin!",
        "aya_band8": "Muhteşem! Gerçek şampiyon sensin!",
        "aya_band7": "Harika iş şampiyon, sende bu güç olduğunu biliyordum!",
        "aya_band6": "Çok yaklaştın! Gerçek bir kazanan her denemeden yeni bir şey öğrenir!",
        "aya_band_low": "Unutma, sakin deniz hiçbir zaman usta denizci yetiştirmez. Bir dahaki sefere, şampiyon!",
        "paige_hub": "Şey, merhaba... şey, kütüphanemde istediğin kitabı seçebilirsin, istersen birlikte okuyabiliriz. Hata yapmaktan çekinme, tamam mı? Sana yavaşça rehberlik edeceğim.",
        "paige_read1": "Şey, tamam... bunu birlikte deneyelim...",
        "paige_read2": "Pekâlâ, şey, bu hikâye çok hoş, yavaş yavaş okuyalım...",
        "paige_read3": "Tamam... bu hikâyeyi seviyorum, acele etmeyelim...",
        "paige_word1": "Aa, bu kelimeyi mi sordun?",
        "paige_word2": "Merak etme, bana rahatça sorabilirsin...",
        "paige_word3": "Soru sorman çok güzel, şey...",
        "paige_good": "Çok akıcı ve temiz bir okuma. Hazır olduğunda sonraki satıra geçebilirsin.",
        "paige_retry": "Bir kez 0.75x hızında dinleyip vurgulanan kelimeleri tekrar ettikten sonra yeniden kaydetmeyi dene.",
        "fray_hub": "Selamlar, saygıdeğer beyefendiler ve zarif hanımefendiler... dilerim bu mütevazı mekânım gönlünüzü tertiplerimin güzelliğine açar... her bir bölüm bir melodi gibi acele etmeden birbirini tamamlar.",
        "fray_good": "Ne denli zarif bir ritimle konuşuyorsunuz, hakikaten pek güzel öğrenmişsiniz.",
        "fray_mid": "En ahenkli bestelerin yazılması zaman ister, bu yüzden kendi vaktinizi alın.",
        "fray_low": "Müzik tüm varlıkların dilidir, küçücük canlılardan esen rüzgâra kadar; siz de bunun dışında değilsiniz.",
        "romeo_hub": "Rol ne emrederse, Romeo tutkuyla hizmet eder... sahne yoldaşlarım, Romeo sizde bir ateş görüyor. Sahneye çıkın ve rolünüzü yaşayın!",
        "romeo_bravo": "Ah, bravo! Romeo biliyordu... Romeo'nun gözleri asla yanılmaz!",
        "romeo_work": "Nasıl söylediğimiz, ne söylediğimiz kadar mühimdir sahne yoldaşım. Romeo ile bunu birlikte kusursuzlaştıracağız!",
        "romeo_retry": "Tiyatro sanatı tam bir adanmışlık ister; senaryoyu yeniden okuyup tekrar sahneye çıkalım!"
    }
};

    function getUiLang() {
        try {
            const l = (global.TalkVanceI18n && global.TalkVanceI18n.getLang) ? global.TalkVanceI18n.getLang() : (localStorage.getItem('talkvance_ui_lang') || 'en');
            return MASCOT_L10N[l] ? l : 'en';
        } catch (e) { return 'en'; }
    }

    function mT(key) {
        const lang = getUiLang();
        return (MASCOT_L10N[lang] && MASCOT_L10N[lang][key]) || MASCOT_L10N.en[key] || '';
    }

    function pickRandom(list) {
        return list[Math.floor(Math.random() * list.length)];
    }

    function paigeWordLine() {
        return pickRandom([mT('paige_word1'), mT('paige_word2'), mT('paige_word3')]);
    }

    function mikeArenaFeedback(score, weakWords = []) {
        const s = Number(score) || 0;
        const weakTxt = weakWords && weakWords.length
            ? `Focus on ${weakWords.slice(0, 3).map(w => `"${w}"`).join(', ')}`
            : '';
        if (s >= 50) {
            return {
                title: `Mike · ${s}%`,
                message: mT('mike_good'),
                tip: weakTxt,
            };
        }
        return {
            title: `Mike · ${s}%`,
            message: mT('mike_keep'),
            tip: weakTxt,
        };
    }

    function ayaIeltsAdvice(sectionKey, detail = '') {
        const map = {
            hub: {
                badge: '',
                title: 'Aya',
                message: mT('aya_hub'),
                tip: '',
            },
            guide: {
                badge: '',
                title: 'Aya',
                message: detail || mT('aya_guide'),
                tip: '',
            },
            mock: {
                badge: 'Examiner',
                title: 'Aya',
                message: detail || mT('aya_mock'),
                tip: '',
            },
            practice: {
                badge: '',
                title: 'Aya',
                message: detail || mT('aya_guide'),
                tip: '',
            },
        };
        return map[sectionKey] || map.practice;
    }

    function ayaBandFeedback(band) {
        const b = Number(band) || 0;
        if (b >= 8.0) return mT('aya_band8');
        if (b >= 7.0) return mT('aya_band7');
        if (b >= 6.0) return mT('aya_band6');
        return mT('aya_band_low');
    }

    function paigeStoryLine(event, score = 0) {
        if (event === 'hub') {
            return {
                badge: '',
                title: 'Paige',
                message: mT('paige_hub'),
                tip: '',
            };
        }
        if (event === 'reading') {
            return {
                badge: '',
                title: 'Paige',
                message: pickRandom([mT('paige_read1'), mT('paige_read2'), mT('paige_read3')]),
                tip: '',
            };
        }
        if (event === 'word') {
            return {
                badge: '',
                title: 'Paige',
                message: paigeWordLine(),
                tip: '',
            };
        }
        if (score >= 80) {
            return {
                badge: `${score}%`,
                title: 'Paige',
                message: mT('paige_good'),
                tip: '',
            };
        }
        return {
            badge: `${score}%`,
            title: 'Paige',
            message: mT('paige_retry'),
            tip: '',
        };
    }

    function frayFrameworkAdvice(fwName, stats = {}) {
        const words = Number(stats.words || 0);
        const hasStruct = stats.structureScore !== undefined && stats.structureScore !== null;
        const structScore = hasStruct ? Number(stats.structureScore) : null;
        if (!words && !hasStruct) {
            return {
                badge: '',
                title: 'Mr. Fray',
                message: mT('fray_hub'),
                tip: '',
            };
        }
        const effectiveStruct = hasStruct ? structScore : (words >= 40 ? 80 : (words > 0 ? 50 : 0));
        if (effectiveStruct >= 75) {
            return {
                badge: hasStruct ? `${effectiveStruct}%` : '',
                title: 'Mr. Fray',
                message: mT('fray_good'),
                tip: stats.wpm ? `${stats.wpm} WPM · ${words} words` : '',
            };
        }
        if (effectiveStruct > 0) {
            return {
                badge: hasStruct ? `${effectiveStruct}%` : '',
                title: 'Mr. Fray',
                message: mT('fray_mid'),
                tip: stats.wpm ? `${stats.wpm} WPM · ${words} words` : '',
            };
        }
        return {
            badge: '0%',
            title: 'Mr. Fray',
            message: mT('fray_low'),
            tip: '',
        };
    }

    function grahamGrammarLine(event, score = 0, isId = false) {
        if (event === 'hub') {
            return {
                badge: '',
                title: 'Graham',
                message: mT('graham_hub'),
                tip: '',
            };
        }
        if (event === 'exam') {
            return {
                badge: isId ? 'Ujian Level' : 'Level-Up Exam',
                title: 'Graham',
                message: mT('graham_exam'),
                tip: '',
            };
        }
        if (event === 'correct' || score === true || (typeof score === 'number' && score >= 60)) {
            return {
                badge: typeof score === 'number' && score > 0 ? `${score}%` : '',
                title: 'Graham',
                message: mT('graham_correct'),
                tip: '',
            };
        }
        return {
            badge: typeof score === 'number' && score > 0 ? `${score}%` : '',
            title: 'Graham',
            message: mT('graham_retry'),
            tip: '',
        };
    }

    function romeoRoleplayAdvice(opts = {}) {
        const phase = opts.phase || 'prompt';
        const partner = opts.partnerName || 'your partner';
        const turnNum = Number(opts.turnIndex || 0) + 1;
        const total = Number(opts.totalTurns || 6);
        const goal = opts.goal || 'answer naturally and stay in the scene';
        const score = Number(opts.score || 0);
        const relevant = opts.relevant || 'yes';
        const firstTip = (opts.improvements && opts.improvements[0] && opts.improvements[0].tip) || '';
        const fix = opts.proposed_fix || opts.natural_rewrite || '';
        const hasIssues = Boolean(opts.improvements && opts.improvements.length > 0);

        if (phase === 'summary') {
            if (score >= 88) {
                return {
                    badge: `${score}%`,
                    title: 'Romeo',
                    message: mT('romeo_bravo'),
                    tip: '',
                };
            }
            if (score >= 55) {
                return {
                    badge: `${score}%`,
                    title: 'Romeo',
                    message: mT('romeo_work'),
                    tip: '',
                };
            }
            return {
                badge: `${score}%`,
                title: 'Romeo',
                message: mT('romeo_retry'),
                tip: '',
            };
        }

        if (phase === 'retry') {
            return {
                badge: '',
                title: 'Romeo',
                message: mT('romeo_retry'),
                tip: `Goal: ${goal}`,
            };
        }

        if (phase === 'feedback') {
            if (relevant === 'no') {
                return {
                    badge: 'Off-topic',
                    title: 'Romeo',
                    message: mT('romeo_retry'),
                    tip: fix ? `Example reply: "${fix}"` : firstTip,
                };
            }
            if (relevant === 'yes' && score >= 88 && !hasIssues) {
                return {
                    badge: `${score}%`,
                    title: 'Romeo',
                    message: mT('romeo_bravo'),
                    tip: fix ? `Alternative phrasing: "${fix}"` : '',
                };
            }
            if (relevant === 'yes' && score >= 92) {
                return {
                    badge: `${score}%`,
                    title: 'Romeo',
                    message: mT('romeo_bravo'),
                    tip: fix ? `Alternative phrasing: "${fix}"` : '',
                };
            }
            return {
                badge: `${score}%`,
                title: 'Romeo',
                message: mT('romeo_work'),
                tip: fix ? `Suggested phrasing: "${fix}"` : firstTip,
            };
        }

        if (turnNum === 1) {
            return {
                badge: `Turn 1/${total}`,
                title: 'Romeo',
                message: `Listen to ${partner}'s opening line and reply as you would in real life.`,
                tip: `Goal: ${goal}`,
            };
        }
        if (turnNum === total) {
            return {
                badge: `Final Turn (${turnNum}/${total})`,
                title: 'Romeo',
                message: `Wrap up the conversation with ${partner} clearly and politely.`,
                tip: '',
            };
        }
        return {
            badge: `Turn ${turnNum}/${total}`,
            title: 'Romeo',
            message: `Respond directly to ${partner}'s follow-up. Tap any word in their line to translate it.`,
            tip: '',
        };
    }

    function hydrateStaticBanners(force = false) {
        const mikePhonics = document.getElementById('mikePhonicsBanner');
        if (mikePhonics && (force || !mikePhonics.innerHTML.trim())) {
            mikePhonics.innerHTML = renderCoachCard('mike', {
                variant: 'compact',
                size: 'md',
                animated: true,
                badge: '',
                title: 'Mike',
                message: mT('mike_phonics_hub'),
            });
        }
        const mikeArena = document.getElementById('mikeArenaCoachBox');
        if (mikeArena && (force || !mikeArena.innerHTML.trim())) {
            mikeArena.innerHTML = renderCoachCard('mike', {
                variant: 'compact',
                size: 'sm',
                animated: true,
                badge: '',
                title: 'Mike',
                message: mT('mike_arena_hub'),
            });
        }
        const ayaHub = document.getElementById('ayaIeltsHubBanner');
        if (ayaHub && (force || !ayaHub.innerHTML.trim())) {
            const a = ayaIeltsAdvice('hub');
            ayaHub.innerHTML = renderCoachCard('aya', {
                variant: 'compact',
                size: 'md',
                animated: true,
                badge: '',
                title: a.title,
                message: a.message,
            });
        }
        const paigeHub = document.getElementById('paigeStoriesBanner');
        if (paigeHub && (force || !paigeHub.innerHTML.trim())) {
            const p = paigeStoryLine('hub');
            paigeHub.innerHTML = renderCoachCard('paige', {
                variant: 'compact',
                size: 'md',
                animated: true,
                badge: '',
                title: p.title,
                message: p.message,
            });
        }
        const paigeReader = document.getElementById('paigeReaderCompanion');
        if (paigeReader && (force || !paigeReader.innerHTML.trim())) {
            const pr = paigeStoryLine('reading');
            paigeReader.innerHTML = renderCoachCard('paige', {
                variant: 'compact',
                size: 'sm',
                animated: true,
                badge: '',
                title: pr.title,
                message: pr.message,
            });
        }
        const romeoHub = document.getElementById('romeoRoleplayBanner');
        if (romeoHub && (force || !romeoHub.innerHTML.trim())) {
            romeoHub.innerHTML = renderCoachCard('romeo', {
                variant: 'compact',
                size: 'md',
                animated: true,
                badge: '',
                title: 'Romeo',
                message: mT('romeo_hub'),
            });
        }
        const frayBox = document.getElementById('frayFrameworksAdviceBox');
        if (frayBox && (force || !frayBox.innerHTML.trim())) {
            const f = frayFrameworkAdvice('');
            frayBox.innerHTML = renderCoachCard('fray', {
                variant: 'compact',
                size: 'md',
                animated: true,
                badge: '',
                title: f.title,
                message: f.message,
            });
        }
        const grahamHub = document.getElementById('grahamGrammarBanner');
        if (grahamHub && (force || !grahamHub.innerHTML.trim())) {
            const g = grahamGrammarLine('hub', 0, false);
            grahamHub.innerHTML = renderCoachCard('graham', {
                variant: 'compact',
                size: 'md',
                animated: true,
                badge: '',
                title: g.title,
                message: g.message,
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', hydrateStaticBanners);
    } else {
        hydrateStaticBanners();
    }

    global.TalkVanceMascots = {
        MASCOTS,
        ROMEO_COSTUMES,
        getRomeoCostume,
        renderAvatar,
        renderCoachCard,
        hydrateStaticBanners,
        mikeArenaFeedback,
        ayaIeltsAdvice,
        ayaBandFeedback,
        paigeStoryLine,
        paigeWordLine,
        frayFrameworkAdvice,
        grahamGrammarLine,
        romeoRoleplayAdvice,
    };
})(window);
