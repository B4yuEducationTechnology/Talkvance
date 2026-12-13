/**
 * TalkVance Site-Wide UI Internationalization (i18n) Engine (12 Languages)
 * Languages: English (en), Bahasa Indonesia (id), Azərbaycan dili (az), Español (es),
 *            Italiano (it), Français (fr), 日本語 (ja), 한국어 (ko), Deutsch (de).
 * Translates navigation, buttons, switches, controls, modals, Vocabulary Acquisition Science,
 * and Phoneme guides across the entire site - strictly EXEMPTING Grammar lessons & exams.
 */
(function (global) {
    'use strict';

    const STORAGE_KEY = 'talkvance_ui_lang';
    const PH_CACHE_PREFIX = 'tv_ph_tr_v1_';

    const UI_LANGUAGES = [
        { code: 'en', short: 'EN', label: 'English' },
        { code: 'id', short: 'ID', label: 'Bahasa Indonesia' },
        { code: 'az', short: 'AZ', label: 'Azərbaycan dili' },
        { code: 'es', short: 'ES', label: 'Español' },
        { code: 'it', short: 'IT', label: 'Italiano' },
        { code: 'fr', short: 'FR', label: 'Français' },
        { code: 'ja', short: 'JA', label: '日本語 (Japanese)' },
        { code: 'ko', short: 'KO', label: '한국어 (Korean)' },
        { code: 'de', short: 'DE', label: 'Deutsch' },
        { code: 'ru', short: 'RU', label: 'Русский (Russian)' },
        { code: 'pt', short: 'PT', label: 'Português' },
        { code: 'tr', short: 'TR', label: 'Türkçe' },
    ];

    const CANONICAL_LANG_NAMES = {
        en: 'English',
        id: 'Bahasa Indonesia',
        az: 'Azərbaycan dili',
        es: 'Español',
        it: 'Italiano',
        fr: 'Français',
        de: 'Deutsch',
        ja: '日本語 (Japanese)',
        ko: '한국어 (Korean)',
        tr: 'Türkçe',
        pt: 'Português',
        ru: 'Русский (Russian)',
        ar: 'العربية (Arabic)',
        zh: '中文 (Chinese)',
        hi: 'हिन्दी (Hindi)',
        ur: 'اردو (Urdu)',
    };

    const MINI_FLAGS = {
        en: '<svg viewBox="0 0 36 36" width="18" height="18"><rect width="36" height="36" fill="#012169"/><path d="M0 0L36 36M36 0L0 36" stroke="#fff" stroke-width="6.5"/><path d="M0 0L36 36M36 0L0 36" stroke="#C8102E" stroke-width="3.2"/><path d="M18 0V36M0 18H36" stroke="#fff" stroke-width="9"/><path d="M18 0V36M0 18H36" stroke="#C8102E" stroke-width="5.2"/></svg>',
        id: '<svg viewBox="0 0 36 36" width="18" height="18"><rect width="36" height="18" fill="#CE1126"/><rect y="18" width="36" height="18" fill="#fff"/></svg>',
        az: '<svg viewBox="0 0 36 36" width="18" height="18"><rect width="36" height="12" fill="#00B5E2"/><rect y="12" width="36" height="12" fill="#EF3340"/><rect y="24" width="36" height="12" fill="#509E2F"/><circle cx="16.5" cy="18" r="4.1" fill="#fff"/><circle cx="18.1" cy="18" r="3.3" fill="#EF3340"/><circle cx="21.5" cy="18" r="1.5" fill="#fff"/></svg>',
        es: '<svg viewBox="0 0 36 36" width="18" height="18"><rect width="36" height="9" fill="#AA151B"/><rect y="9" width="36" height="18" fill="#F1BF00"/><rect y="27" width="36" height="9" fill="#AA151B"/></svg>',
        it: '<svg viewBox="0 0 36 36" width="18" height="18"><rect width="12" height="36" fill="#009246"/><rect x="12" width="12" height="36" fill="#fff"/><rect x="24" width="12" height="36" fill="#CE2B37"/></svg>',
        fr: '<svg viewBox="0 0 36 36" width="18" height="18"><rect width="12" height="36" fill="#002395"/><rect x="12" width="12" height="36" fill="#fff"/><rect x="24" width="12" height="36" fill="#ED2939"/></svg>',
        ja: '<svg viewBox="0 0 36 36" width="18" height="18"><rect width="36" height="36" fill="#fff"/><circle cx="18" cy="18" r="8.2" fill="#BC002D"/></svg>',
        ko: '<svg viewBox="0 0 36 36" width="18" height="18"><rect width="36" height="36" fill="#fff"/><path d="M11 18A7 7 0 0 1 25 18A3.5 3.5 0 0 1 18 18A3.5 3.5 0 0 0 11 18Z" fill="#CD2E3A"/><path d="M25 18A7 7 0 0 1 11 18A3.5 3.5 0 0 1 18 18A3.5 3.5 0 0 0 25 18Z" fill="#0047A0"/></svg>',
        de: '<svg viewBox="0 0 36 36" width="18" height="18"><rect width="36" height="12" fill="#18181B"/><rect y="12" width="36" height="12" fill="#DD0000"/><rect y="24" width="36" height="12" fill="#FFCE00"/></svg>',
        ru: '<svg viewBox="0 0 36 36" width="18" height="18"><rect width="36" height="12" fill="#FFFFFF"/><rect y="12" width="36" height="12" fill="#0039A6"/><rect y="24" width="36" height="12" fill="#D52B1E"/></svg>',
        pt: '<svg viewBox="0 0 36 36" width="18" height="18"><rect width="15" height="36" fill="#046A38"/><rect x="15" width="21" height="36" fill="#DA291C"/><circle cx="15" cy="18" r="6.2" fill="#FFE900"/><circle cx="15" cy="18" r="3.6" fill="#DA291C"/><circle cx="15" cy="18" r="2.1" fill="#FFFFFF"/></svg>',
        tr: '<svg viewBox="0 0 36 36" width="18" height="18"><rect width="36" height="36" fill="#E30A17"/><circle cx="15.5" cy="18" r="7.5" fill="#FFFFFF"/><circle cx="17.5" cy="18" r="6" fill="#E30A17"/><polygon points="24,14.5 25.1,17.2 28,17.2 25.7,18.9 26.5,21.6 24,20 21.5,21.6 22.3,18.9 20,17.2 22.9,17.2" fill="#FFFFFF"/></svg>',
    };

    const DICT = {
    "en": {
        "nav_home": "Home",
        "nav_speaking": "Speaking",
        "nav_speaking_acc": "Speaking Accuracy",
        "nav_phonemes": "Phonemes",
        "nav_grammar": "Grammar",
        "nav_vocabulary": "Vocabulary",
        "nav_roleplay": "Roleplay",
        "nav_frameworks": "Frameworks",
        "nav_stories": "Stories",
        "nav_arena": "Speaking Accuracy",
        "nav_ielts": "IELTS",
        "nav_more": "More",
        "nav_real_conv": "Real Conversations",
        "nav_private": "Private Classes",
        "nav_support": "Support Us",
        "nav_menu": "Menu",
        "theme_light": "Light",
        "theme_dark": "Dark",
        "site_lang": "Site Language",
        "home_headline": "A Fun and Practical Way to Learn Languages!",
        "home_cta_acc": "Practice Your Accuracy",
        "home_cta_ielts": "Prepare for IELTS Speaking!",
        "home_slogan": "ADVANCE YOUR VOICE",
        "home_stage_title": "Bring Your Thoughts to The International Stage",
        "home_f1_title": "Free. Practical. Speaking-first.",
        "home_f1_desc": "Speak into your mic and see how accurate your speech is to the native tongue, clarity feedback backed by Whisper ASR and IPA phoneme alignment.",
        "home_f1_btn": "Open Practice Arena",
        "home_f2_title": "Speak Your Grammar!",
        "home_f2_desc": "Some people understand the theory but struggle to use it in speech, now you can learn by doing using our interactive modules.",
        "home_f2_btn": "Explore Grammar",
        "home_f3_title": "Real-life Fluency & IELTS.",
        "home_f3_desc": "Use our roleplay scenarios to immerse yourself in real-life situations and use our IELTS guide alongside mocktests to practice for your upcoming IELTS test.",
        "home_f3_btn": "Start Roleplay",
        "home_f4_title": "Structure your thoughts!",
        "home_f4_desc": "Speech clarity is achieved by having a clear idea of what you want to say, so practice to plan and structure your mind, and achieve fluency.",
        "home_f4_btn": "Open Frameworks",
        "speaking_hub_title": "Choose Your Speaking Studio",
        "speaking_hub_sub": "Train pronunciation accuracy, speech organs, real-life roleplays, structured frameworks, and stories.",
        "phonemes_video_title": "Watch Videos on Speech Organs",
        "phonemes_video_cons": "Consonants",
        "phonemes_video_vowels": "Vowels",
        "home_who_title": "Who is TalkVance for?",
        "home_who_sub": "Built for anyone who wants to speak clearly and confidently.",
        "home_who1_t": "IELTS Candidates",
        "home_who1_d": "Timed Parts 1-3 practice, mock tests, idioms & cohesive linkers.",
        "home_who2_t": "Language Learners",
        "home_who2_d": "Pronunciation and phonics, grammar, vocabulary with spaced repetition guide, with fun stories and roleplays.",
        "home_who3_t": "Professionals",
        "home_who3_d": "Structured executive frameworks and realistic workplace roleplays.",
        "home_who4_t": "Everyday Speakers",
        "home_who4_d": "Objective, judgment-free voice coaching anytime at your own pace.",
        "home_about_title": "Built by a Teacher, Open to Everyone",
        "home_about_desc": "TalkVance is an independent open-source passion project by Bayuaji, built for learners who want real speaking practice without paywalls. It was engineered around the pedagogy of language acquisition that he has acquired as a teacher, with custom grammar courses, IELTS guides, roleplays, vocabulary guide, phonemes guide, stories, and organised frameworks.",
        "home_about_more": "How the AI works",
        "home_c1_t": "Real Conversations",
        "home_c1_d": "Talk live with learners worldwide on TalkTastic & Episoden.",
        "home_c2_t": "Private 1-on-1 Classes",
        "home_c2_d": "Tailored IELTS, interview & pronunciation coaching.",
        "home_c3_t": "Support Us",
        "home_c3_d": "Help maintain the server and grow TalkVance free.",
        "home_end_title": "Ready to advance your voice?",
        "home_end_cta": "Start Speaking Free",
        "choose_lang": "Choose Language",
        "phonemes_title": "Master Every Sound with Articulatory AI",
        "grammar_title": "Let's learn grammar by speaking it!",
        "grammar_sub": "If you have trouble bringing the theory into practice, this is the perfect way to go.",
        "roleplay_title": "Practice Real-Life Conversations Out Loud",
        "frameworks_title": "Structure Your Thoughts to Improve Your Coherency",
        "stories_title": "Story-Based Phonemic Shadowing",
        "ielts_badge": "Learn IELTS Speaking by doing them",
        "ielts_sub": "Learn IELTS speaking from zero and use directly what you learn.",
        "rc_sub": "Talk with others! Practice live with real speakers",
        "support_title": "Support us!",
        "support_sub": "Keep TalkVance free & growing for every learner",
        "arena_reference": "Reference",
        "vocab_eyebrow": "Vocabulary Acquisition Science",
        "vocab_title": "How to Acquire Vocabulary That Actually Sticks",
        "vocab_lead": "If you have trouble remembering and understanding words in your target language, try doing these!",
        "vocab_pill_a": "A. Zipf's Law",
        "vocab_pill_b": "B. Forgetting Curve & Spaced Repetition",
        "vocab_pill_c": "C. Active Recall",
        "vocab_pill_d": "D. Anki & Shared Decks",
        "vocab_part_a": "Part A",
        "vocab_part_b": "Part B",
        "vocab_part_c": "Part C",
        "vocab_part_d": "Part D",
        "vocab_a_h2": "Zipf's Law: Why the Top 2,000 Words Matter Most",
        "vocab_a_sub": "Not all words carry equal value. Prioritize frequency first before chasing rare words.",
        "vocab_a_p1": "Discovered by linguist George Kingsley Zipf, Zipf's Law shows that in almost every human language, word frequency follows a steep power law: the 2nd most common word appears roughly half as often as the 1st, the 3rd appears a third as often, and so on.",
        "vocab_a_b1": "Top ~100 words account for roughly 45-50% of everyday written and spoken text.",
        "vocab_a_b2": "Top ~1,000 to 2,000 word families cover about 80-85% of daily spoken conversation.",
        "vocab_a_b3": "The Long Tail: Tens of thousands of rare words appear less than once per 100,000 words. Learning them early burns time with tiny speaking return.",
        "vocab_a_rule": "Practical Rule: Start every new language with a frequency-ranked deck (Top 1,000-2,000 words) before studying specialized or rare vocabulary.",
        "vocab_a_chart": "Zipf's Law: Word Frequency vs. Rank",
        "vocab_b_h2": "Ebbinghaus Forgetting Curve & Spaced Repetition",
        "vocab_b_sub": "Memory decays exponentially unless you interrupt forgetting at the exact right moment.",
        "vocab_b_p1": "In 1885, psychologist Hermann Ebbinghaus proved that without review, we forget the majority of newly learned words within days. Cramming 100 words in one night creates an illusion of learning that vanishes by the weekend.",
        "vocab_b_p2": "Spaced Repetition (SRS) defeats the forgetting curve by scheduling a quick review right before your brain is about to forget a word. Each successful recall flattens the decay curve and pushes the next review further into the future:",
        "vocab_b_b1": "Review 1 (Day 1): Resets memory back near 100% and slows decay.",
        "vocab_b_b2": "Review 2 (Day 3-4) & Review 3 (Day 7-10): Moves the word from short-term into medium-term recall.",
        "vocab_b_b3": "Review 4+ (Day 21 -> Day 60 -> Months): Locks the word into durable long-term memory with only seconds of maintenance.",
        "vocab_b_rule": "Practical Rule: 15 minutes every day beats a 3-hour cram session on Sunday by an enormous margin.",
        "vocab_b_chart": "Memory Retention: No Review vs. Spaced Repetition",
        "vocab_c_h2": "Active Recall: Pulling Words Out Instead of Staring at Them",
        "vocab_c_sub": "Re-reading word lists feels comfortable, but forcing retrieval is what wires speech pathways.",
        "vocab_c_p1": "Active Recall (also known as the Testing Effect) means closing your notes and forcing your brain to retrieve a word or meaning from scratch before checking the answer.",
        "vocab_c_p2": "Speaking a language in real time is pure active recall under time pressure. Every time you struggle briefly to pull a word out and say it aloud, you physically strengthen the neural route to that word.",
        "vocab_c_low": "Low Retention",
        "vocab_c_low_h": "Passive Re-Reading",
        "vocab_c_low_p": "Highlighting lists, scrolling flashcards with answers visible, or nodding 'oh yeah, I recognize that word.'",
        "vocab_c_high": "High Retention",
        "vocab_c_high_h": "Active Recall + Voice",
        "vocab_c_high_p": "Seeing only a cue, pausing to retrieve the target word from memory, speaking it aloud in a sentence, then verifying.",
        "vocab_d_h2": "Using Anki Flashcards & Downloading Shared Decks",
        "vocab_d_sub": "Combine Zipf's Law, Spaced Repetition, and Active Recall in one free open-source tool.",
        "vocab_d_p1": "Anki is the gold-standard free spaced-repetition flashcard app (free on Windows, macOS, Linux, Android via AnkiDroid, and Web). It automates Ebbinghaus review scheduling for you so you never have to guess what to review today.",
        "vocab_d_dl": "Download Anki (Official) ->",
        "vocab_d_decks": "Browse AnkiWeb Shared Decks ->",
        "vocab_d_tut": "Step-by-Step Tutorial: How to Download & Use Anki Shared Decks",
        "vocab_s1_h": "Install Anki & Create a Free Sync Account",
        "vocab_s1_p": "Download Anki from apps.ankiweb.net for your computer (and AnkiDroid on Android). Create a free account on ankiweb.net so your daily progress syncs across phone and laptop.",
        "vocab_s2_h": "Find a High-Frequency Shared Deck",
        "vocab_s2_p": "Go to ankiweb.net/shared/decks and search for your target language plus 'frequency' or 'Core 2000'. Prefer decks with native audio and example sentences.",
        "vocab_s3_h": "Download & Import the .apkg File",
        "vocab_s3_p": "Scroll to the bottom of the shared deck page and click Download to save the .apkg file. Open Anki, click File -> Import (or double-click the file) and it appears immediately on your home screen.",
        "vocab_s4_h": "Configure Sustainable Daily Settings",
        "vocab_s4_p": "Click the gear icon beside your deck -> Options: set New cards/day to 10-20, set Maximum reviews/day to 9999, and enable FSRS for fewer reviews with higher retention.",
        "vocab_s5_h": "Speak Every Card Aloud & Activate It in TalkVance",
        "vocab_s5_p": "Do not just read silently: say the target word and example sentence out loud before pressing Show Answer. Then jump into TalkVance's Grammar, Roleplay, or IELTS studios to use those words in real speech."
    },
    "id": {
        "nav_home": "Beranda",
        "nav_speaking": "Berbicara",
        "nav_speaking_acc": "Akurasi Bicara",
        "nav_phonemes": "Fonem",
        "nav_grammar": "Tata Bahasa",
        "nav_vocabulary": "Kosakata",
        "nav_roleplay": "Roleplay",
        "nav_frameworks": "Kerangka",
        "nav_stories": "Cerita",
        "nav_arena": "Akurasi Bicara",
        "nav_ielts": "IELTS",
        "nav_more": "Lainnya",
        "nav_real_conv": "Percakapan Nyata",
        "nav_private": "Kelas Privat",
        "nav_support": "Dukung Kami",
        "nav_menu": "Menu",
        "theme_light": "Terang",
        "theme_dark": "Gelap",
        "site_lang": "Bahasa Situs",
        "home_headline": "Cara Seru dan Praktis untuk Belajar Bahasa!",
        "home_cta_acc": "Latih Akurasi Pelafalan",
        "home_cta_ielts": "Persiapan IELTS Speaking!",
        "home_slogan": "TINGKATKAN SUARAMU",
        "home_stage_title": "Bawa Gagasanmu ke Panggung Internasional",
        "home_f1_title": "gratis. praktis. fokus suara.",
        "home_f1_desc": "Bicara ke mikrofon dan dapatkan umpan balik pelafalan per suku kata secara instan dengan Whisper ASR dan analisis fonem IPA.",
        "home_f1_btn": "Buka Arena Latihan",
        "home_f2_title": "kuasai tata bahasa lewat berbicara.",
        "home_f2_desc": "Tinggalkan teori membosankan. Bangun kalimat nyata dengan rumus visual berwarna, latihan suara, dan ujian naik level.",
        "home_f2_btn": "Jelajahi Tata Bahasa",
        "home_f3_title": "kelancaran nyata & IELTS.",
        "home_f3_desc": "Latih 215 skenario percakapan sehari-hari, 34 cerita fonetik dengan terjemahan ketuk-kata, dan 20 simulasi tes IELTS Speaking.",
        "home_f3_btn": "Mulai Roleplay",
        "home_f4_title": "susun pikiranmu dengan rapi!",
        "home_f4_desc": "Berhenti berputar-putar saat berbicara. Susun opini, wawancara, dan presentasi secara runtut dengan 5 kerangka: PREP, STAR, PPF, What? So What? Now What?, dan AAA.",
        "home_f4_btn": "Buka Kerangka Bicara",
        "speaking_hub_title": "Pilih Studio Berbicaramu",
        "speaking_hub_sub": "Latih akurasi pelafalan, organ bicara, roleplay nyata, kerangka bicara, dan cerita.",
        "phonemes_video_title": "Tonton Video Organ Bicara",
        "phonemes_video_cons": "Konsonan",
        "phonemes_video_vowels": "Vokal",
        "home_who_title": "Untuk siapa TalkVance?",
        "home_who_sub": "Dirancang untuk siapa saja yang ingin berbicara jelas dan percaya diri.",
        "home_who1_t": "Peserta IELTS",
        "home_who1_d": "Latihan Part 1-3 berwaktu, tes simulasi, idiom & kata penghubung.",
        "home_who2_t": "Pembelajar Bahasa",
        "home_who2_d": "Pelafalan 15 bahasa, 8 kursus tata bahasa, 10 alfabet, dan 34 cerita.",
        "home_who3_t": "Profesional",
        "home_who3_d": "Kerangka bicara terstruktur dan simulasi percakapan dunia kerja.",
        "home_who4_t": "Penutur Sehari-hari",
        "home_who4_d": "Pelatihan suara objektif tanpa rasa malu kapan saja sesuai ritmemu.",
        "home_about_title": "Dibangun oleh Pengajar, Terbuka untuk Semua",
        "home_about_desc": "TalkVance adalah proyek independen oleh Bayuaji yang dibangun dari pedagogi pengajaran bahasa, lengkap dengan tata bahasa bicara, panduan IELTS, roleplay, kosakata, fonem, cerita, dan kerangka bicara.",
        "home_about_more": "Cara kerja AI",
        "home_c1_t": "Percakapan Nyata",
        "home_c1_d": "Berbicara langsung dengan pembelajar dunia di TalkTastic & Episoden.",
        "home_c2_t": "Kelas Privat 1-on-1",
        "home_c2_d": "Bimbingan IELTS, wawancara & pelafalan yang dipersonalisasi.",
        "home_c3_t": "Dukung Kami",
        "home_c3_d": "Bantu biaya server dan pengembangan TalkVance agar tetap gratis.",
        "home_end_title": "Siap meningkatkan kemampuan bicaramu?",
        "home_end_cta": "Mulai Berbicara Gratis",
        "choose_lang": "Pilih Bahasa",
        "phonemes_title": "Kuasai Setiap Bunyi dengan AI Artikulasi",
        "grammar_title": "Belajar Tata Bahasa dengan Mengucapkannya",
        "grammar_sub": "Di sini, kita belajar tata bahasa dengan langsung mempraktikkannya.",
        "roleplay_title": "Latih Percakapan Dunia Nyata Secara Lisan",
        "frameworks_title": "Susun Pikiranmu untuk Meningkatkan Koherensi",
        "stories_title": "Shadowing Fonemik Berbasis Cerita",
        "ielts_badge": "Belajar IELTS Speaking dengan praktik langsung",
        "ielts_sub": "Pelajari IELTS Speaking dari nol dan langsung gunakan.",
        "rc_sub": "Ngobrol langsung dengan penutur nyata!",
        "support_title": "Dukung Kami!",
        "support_sub": "Bantu TalkVance tetap gratis dan terus berkembang",
        "arena_reference": "Referensi",
        "vocab_eyebrow": "Ilmu Pemerolehan Kosakata",
        "vocab_title": "Cara Menguasai Kosakata yang Benar-Benar Menempel",
        "vocab_lead": "Panduan ini menyajikan empat prinsip kognitif terbukti dan alat praktis agar kamu bisa menyerap kosakata frekuensi tinggi sendiri lalu langsung memakainya di studio bicara TalkVance.",
        "vocab_pill_a": "A. Hukum Zipf",
        "vocab_pill_b": "B. Kurva Lupa & Pengulangan Berjarak",
        "vocab_pill_c": "C. Active Recall",
        "vocab_pill_d": "D. Anki & Dek Bersama",
        "vocab_part_a": "Bagian A",
        "vocab_part_b": "Bagian B",
        "vocab_part_c": "Bagian C",
        "vocab_part_d": "Bagian D",
        "vocab_a_h2": "Hukum Zipf: Mengapa 2.000 Kata Teratas Paling Penting",
        "vocab_a_sub": "Tidak semua kata bernilai sama. Prioritaskan kata paling sering dipakai sebelum mengejar kata langka.",
        "vocab_a_p1": "Ditemukan oleh ahli bahasa George Kingsley Zipf, Hukum Zipf menunjukkan bahwa di hampir semua bahasa manusia, frekuensi kata mengikuti hukum pangkat tajam: kata tersering ke-2 muncul sekitar setengah dari kata ke-1, kata ke-3 sepertiganya, dan seterusnya.",
        "vocab_a_b1": "Sekitar 100 kata teratas mencakup 45-50% teks dan percakapan sehari-hari.",
        "vocab_a_b2": "Sekitar 1.000-2.000 keluarga kata teratas mencakup 80-85% percakapan harian.",
        "vocab_a_b3": "Ekor Panjang: Puluhan ribu kata langka muncul kurang dari sekali per 100.000 kata. Menghafalnya terlalu awal membuang waktu.",
        "vocab_a_rule": "Aturan Praktis: Mulailah setiap bahasa baru dengan dek berbasis frekuensi (1.000-2.000 kata teratas) sebelum kosakata langka.",
        "vocab_a_chart": "Hukum Zipf: Frekuensi Kata vs. Peringkat",
        "vocab_b_h2": "Kurva Lupa Ebbinghaus & Pengulangan Berjarak (SRS)",
        "vocab_b_sub": "Ingatan memudar secara eksponensial kecuali kamu mengulang tepat sebelum lupa.",
        "vocab_b_p1": "Pada 1885, psikolog Hermann Ebbinghaus membuktikan bahwa tanpa pengulangan, kita melupakan sebagian besar kata baru dalam beberapa hari. Sistem kebut semalam 100 kata hanya menciptakan ilusi belajar.",
        "vocab_b_p2": "Spaced Repetition (SRS) mengalahkan kurva lupa dengan menjadwalkan tinjauan cepat tepat sebelum otakmu lupa. Setiap ingatan yang berhasil memperpanjang daya simpan memorimu:",
        "vocab_b_b1": "Ulang 1 (Hari 1): Mengembalikan ingatan mendekati 100% dan memperlambat pelupaan.",
        "vocab_b_b2": "Ulang 2 (Hari 3-4) & Ulang 3 (Hari 7-10): Memindahkan kata ke memori jangka menengah.",
        "vocab_b_b3": "Ulang 4+ (Hari 21 -> Hari 60 -> Bulanan): Mengunci kata ke memori jangka panjang hanya dalam hitungan detik.",
        "vocab_b_rule": "Aturan Praktis: 15 menit setiap hari jauh lebih efektif daripada 3 jam belajar dadakan di hari Minggu.",
        "vocab_b_chart": "Retensi Memori: Tanpa Ulang vs. Pengulangan Berjarak",
        "vocab_c_h2": "Active Recall: Menarik Kata dari Memori, Bukan Sekadar Membaca",
        "vocab_c_sub": "Membaca ulang daftar kata terasa nyaman, tetapi memaksa otak mengingatlah yang membentuk jalur bicara.",
        "vocab_c_p1": "Active Recall (Efek Pengujian) berarti menutup catatan dan memaksa otakmu mengambil arti atau kata dari ingatan sebelum melihat jawabannya.",
        "vocab_c_p2": "Berbicara bahasa asing secara langsung adalah active recall murni. Setiap kali kamu berusaha menarik kata dan mengucapkannya lantang, jalur saraf menuju kata itu makin kuat.",
        "vocab_c_low": "Retensi Rendah",
        "vocab_c_low_h": "Membaca Ulang Pasif",
        "vocab_c_low_p": "Menandai daftar kata, menggulir kartu dengan jawaban terbuka, atau sekadar merasa 'oh iya aku tahu kata itu.'",
        "vocab_c_high": "Retensi Tinggi",
        "vocab_c_high_h": "Active Recall + Suara",
        "vocab_c_high_p": "Melihat petunjuk saja, mengingat kata target dari memori, mengucapkannya lantang dalam kalimat, lalu memeriksa.",
        "vocab_d_h2": "Menggunakan Kartu Anki & Mengunduh Dek Bersama",
        "vocab_d_sub": "Gabungkan Hukum Zipf, Pengulangan Berjarak, dan Active Recall dalam satu aplikasi gratis open-source.",
        "vocab_d_p1": "Anki adalah aplikasi flashcard pengulangan berjarak gratis terbaik (Windows, macOS, Linux, AnkiDroid di Android, dan Web). Anki mengatur jadwal ulasan Ebbinghaus otomatis untukmu.",
        "vocab_d_dl": "Unduh Anki (Resmi) ->",
        "vocab_d_decks": "Jelajahi Dek Bersama AnkiWeb ->",
        "vocab_d_tut": "Tutorial Langkah demi Langkah: Mengunduh & Memakai Dek Anki",
        "vocab_s1_h": "Pasang Anki & Buat Akun Sinkronisasi Gratis",
        "vocab_s1_p": "Unduh Anki dari apps.ankiweb.net untuk komputer (dan AnkiDroid di Android). Buat akun gratis di ankiweb.net agar progres harian tersinkronisasi.",
        "vocab_s2_h": "Cari Dek Bersama Frekuensi Tinggi",
        "vocab_s2_p": "Buka ankiweb.net/shared/decks lalu cari bahasa target + 'frequency' atau 'Core 2000'. Pilih dek yang punya audio penutur asli dan contoh kalimat.",
        "vocab_s3_h": "Unduh & Impor File .apkg",
        "vocab_s3_p": "Gulir ke bawah halaman dek, klik Download untuk menyimpan file .apkg. Buka Anki, pilih File -> Import (atau klik dua kali file tersebut).",
        "vocab_s4_h": "Atur Pengaturan Harian yang Konsisten",
        "vocab_s4_p": "Klik ikon roda gigi -> Options: atur New cards/day ke 10-20, Maximum reviews/day ke 9999, dan aktifkan algoritma FSRS untuk retensi lebih tinggi.",
        "vocab_s5_h": "Ucapkan Setiap Kartu Lantang & Praktikkan di TalkVance",
        "vocab_s5_p": "Jangan hanya membaca dalam hati: ucapkan kata dan contoh kalimat keras-keras sebelum membuka jawaban. Lalu gunakan kata tersebut di studio Tata Bahasa, Roleplay, atau IELTS TalkVance."
    },
    "az": {
        "nav_home": "Ana Səhifə",
        "nav_speaking": "Danışıq",
        "nav_speaking_acc": "Danışıq Dəqiqliyi",
        "nav_phonemes": "Fonemlər",
        "nav_grammar": "Qrammatika",
        "nav_vocabulary": "Lüğət",
        "nav_roleplay": "Rol Oyunu",
        "nav_frameworks": "Struktur",
        "nav_stories": "Hekayələr",
        "nav_arena": "Danışıq Dəqiqliyi",
        "nav_ielts": "IELTS",
        "nav_more": "Daha çox",
        "nav_real_conv": "Real Söhbətlər",
        "nav_private": "Fərdi Dərslər",
        "nav_support": "Dəstək Ol",
        "nav_menu": "Menyu",
        "theme_light": "İşıqlı",
        "theme_dark": "Tünd",
        "site_lang": "Sayt Dili",
        "home_headline": "Dilləri Öyrənməyin Əyləncəli və Praktik Yolu!",
        "home_cta_acc": "Tələffüz Dəqiqliyini Məşq Et",
        "home_cta_ielts": "IELTS Danışığına Hazırlaş!",
        "home_slogan": "SƏSİNİ İNKİŞAF ETDİR",
        "home_stage_title": "Fikirlərini Beynəlxalq Səhnəyə Çıxar",
        "home_f1_title": "pulsuz. praktik. səs-mərkəzli.",
        "home_f1_desc": "Mikrofona danış və Whisper ASR və IPA fonem analizi ilə hər heca üzrə ani aydınlıq rəyi al.",
        "home_f1_btn": "Təcrübə Arenasını Aç",
        "home_f2_title": "qrammatikanı danışaraq öyrən.",
        "home_f2_desc": "Quru qaydaları unudun. Rəngli vizual düsturlar, səs məşqləri və səviyyə imtahanları ilə real cümlələr qurun.",
        "home_f2_btn": "Qrammatikaya Bax",
        "home_f3_title": "real həyat axıcılığı və IELTS.",
        "home_f3_desc": "215 gündəlik rol oyunu, sözə toxunaraq tərcümə edilən 34 hekayə və 20 tam IELTS Speaking sınaq imtahanı.",
        "home_f3_btn": "Rol Oyununa Başla",
        "home_f4_title": "fikirlərini strukturlaşdır!",
        "home_f4_desc": "Cümlə ortasında çaşmağa son. PREP, STAR, PPF, What? So What? Now What? və AAA nitq modelləri ilə fikirlərini aydın ifadə et.",
        "home_f4_btn": "Strukturları Aç",
        "speaking_hub_title": "Danışıq Studiyanı Seç",
        "speaking_hub_sub": "Tələffüz dəqiqliyi, nitq orqanları, real rol oyunları, strukturlar və hekayələri məşq et.",
        "phonemes_video_title": "Nitq Orqanları Haqqında Videolar",
        "phonemes_video_cons": "Samitlər",
        "phonemes_video_vowels": "Saitlər",
        "home_who_title": "TalkVance kimlər üçündür?",
        "home_who_sub": "Aydın və inamlı danışmaq istəyən hər kəs üçün yaradılıb.",
        "home_who1_t": "IELTS Namizədləri",
        "home_who1_d": "Vaxtlı Part 1-3 məşqləri, sınaq imtahanları, idiomlar və bağlayıcılar.",
        "home_who2_t": "Dil Öyrənənlər",
        "home_who2_d": "15 dildə tələffüz, 8 tam qrammatika kursu, 10 əlifba və 34 hekayə.",
        "home_who3_t": "Peşəkarlar",
        "home_who3_d": "Strukturlaşdırılmış nitq modelləri və real iş mühiti dialoqları.",
        "home_who4_t": "Gündəlik Danışanlar",
        "home_who4_d": "İstənilən vaxt obyektiv və tənqidsiz səs məşqi.",
        "home_about_title": "Müəllim Tərəfindən Yaradılıb, Hamı Üçün Açıq",
        "home_about_desc": "TalkVance müəllim təcrübəsi əsasında Bayuaji tərəfindən qrammatika, IELTS, dialoq, lüğət, fonemlər, hekayələr və çıxış strukturları ilə hər kəs üçün pulsuz yaradılıb.",
        "home_about_more": "Süni intellekt necə işləyir",
        "home_c1_t": "Real Söhbətlər",
        "home_c1_d": "TalkTastic və Episoden vasitəsilə dünya üzrə insanlarla canlı danış.",
        "home_c2_t": "Fərdi 1-ə-1 Dərslər",
        "home_c2_d": "Fərdi IELTS, müsahibə və tələffüz məşqləri.",
        "home_c3_t": "Dəstək Ol",
        "home_c3_d": "Serveri saxlamağa və TalkVance-ı inkişaf etdirməyə kömək et.",
        "home_end_title": "Səsini inkişaf etdirməyə hazırsan?",
        "home_end_cta": "Pulsuz Danışmağa Başla",
        "choose_lang": "Dil Seçin",
        "phonemes_title": "Artikulyasiya AI ilə Hər Səsi Mənimsə",
        "grammar_title": "Qrammatikanı Ucadan Danışaraq Öyrən",
        "grammar_sub": "Burada qrammatikanı birbaşa istifadə edərək öyrənirik.",
        "roleplay_title": "Real Həyat Söhbətlərini Ucadan Məşq Et",
        "frameworks_title": "Fikirlərini Strukturlaşdır və Nitqini Aydınlaşdır",
        "stories_title": "Hekayə Əsaslı Fonemik Kölgələmə",
        "ielts_badge": "IELTS Danışığını praktika edərək öyrən",
        "ielts_sub": "IELTS danışığını sıfırdan öyrən və dərhal tətbiq et.",
        "rc_sub": "Digərləri ilə canlı danış!",
        "support_title": "Bizə Dəstək Ol!",
        "support_sub": "TalkVance-ın pulsuz qalmasına kömək et",
        "arena_reference": "Nümunə Səs",
        "vocab_eyebrow": "Lüğət Mənimsəmə Elmi",
        "vocab_title": "Yaddaşda Həqiqətən Qalan Sözləri Necə Öyrənməli",
        "vocab_lead": "Bu bələdçi sizə yüksək tezlikli sözləri müstəqil şəkildə mənimsəmək və onları TalkVance danışıq studiyalarında dərhal tətbiq etmək üçün 4 sübut olunmuş elmi prinsipi təqdim edir.",
        "vocab_pill_a": "A. Zipf Qanunu",
        "vocab_pill_b": "B. Unutma Əyrisi & Aralıqlı Təkrar",
        "vocab_pill_c": "C. Aktiv Xatırlama",
        "vocab_pill_d": "D. Anki & Hazır Dəstlər",
        "vocab_part_a": "Hissə A",
        "vocab_part_b": "Hissə B",
        "vocab_part_c": "Hissə C",
        "vocab_part_d": "Hissə D",
        "vocab_a_h2": "Zipf Qanunu: Niyə İlk 2.000 Söz Ən Vacibdir",
        "vocab_a_sub": "Bütün sözlər bərabər dəyərə malik deyil. Nadir sözlərdən əvvəl ən çox işlənənləri öyrənin.",
        "vocab_a_p1": "Dilçi Corc Kinqsli Zipf tərəfindən kəşf edilən Zipf Qanunu göstərir ki, demək olar ki, bütün dillərdə 2-ci ən çox işlənən söz 1-cidən təxminən iki dəfə, 3-cü isə üç dəfə az rast gəlinir.",
        "vocab_a_b1": "İlk ~100 söz gündəlik yazılı və şifahi nitqin təxminən 45-50%-ni təşkil edir.",
        "vocab_a_b2": "İlk ~1.000-2.000 söz ailəsi gündəlik danışığın təxminən 80-85%-ni əhatə edir.",
        "vocab_a_b3": "Uzun Quyruq: On minlərlə nadir söz 100.000 sözdə birdən az rast gəlinir. Onları tez öyrənmək vaxt itkisidir.",
        "vocab_a_rule": "Praktik Qayda: Hər yeni dilə nadir sözlərdən əvvəl tezlik sıralamalı dəstlə (ilk 1.000-2.000 söz) başlayın.",
        "vocab_a_chart": "Zipf Qanunu: Söz Tezliyi və Sıra",
        "vocab_b_h2": "Ebbinqhaus Unutma Əyrisi & Aralıqlı Təkrar (SRS)",
        "vocab_b_sub": "Təkrar etməsəniz yaddaş sürətlə zəifləyir; doğru anda təkrar unutmanı dayandırır.",
        "vocab_b_p1": "1885-ci ildə psixoloq Herman Ebbinqhaus sübut etdi ki, təkrar olmadan yeni sözlərin əksəriyyəti bir neçə günə unudulur. Bir gecədə 100 söz əzbərləmək qalıcı deyil.",
        "vocab_b_p2": "Aralıqlı Təkrar (SRS) beyniniz sözü unutmaq üzrə olanda qısa təkrar planlayaraq unutma əyrisini məğlub edir:",
        "vocab_b_b1": "Təkrar 1 (Gün 1): Yaddaşı 100%-ə yaxın bərpa edir və unutmanı ləngidir.",
        "vocab_b_b2": "Təkrar 2 (Gün 3-4) & Təkrar 3 (Gün 7-10): Sözü orta müddətli yaddaşa keçirir.",
        "vocab_b_b3": "Təkrar 4+ (Gün 21 -> Gün 60 -> Aylar): Sözü qalıcı uzunmüddətli yaddaşa həkk edir.",
        "vocab_b_rule": "Praktik Qayda: Hər gün 15 dəqiqə çalışmaq bazar günü 3 saatlıq əzbərləmədən qat-qat güclüdür.",
        "vocab_b_chart": "Yaddaşda Qalma: Təkrarsız vs. Aralıqlı Təkrar",
        "vocab_c_h2": "Aktiv Xatırlama: Sözlərə Baxmaq Əvəzinə Onları Yaddaşdan Çıxarmaq",
        "vocab_c_sub": "Siyahını təkrar oxumaq rahat görünür, amma danışıq yollarını yaradan aktiv xatırlamadır.",
        "vocab_c_p1": "Aktiv Xatırlama (Test Effekti) qeydləri bağlayıb cavaba baxmadan əvvəl sözü və mənasını yaddaşdan çıxarmağa çalışmaqdır.",
        "vocab_c_p2": "Real vaxtda danışmaq saf aktiv xatırlamadır. Sözü xatırlayıb ucadan dediyiniz hər dəfə həmin sinir yolu möhkəmlənir.",
        "vocab_c_low": "Aşağı Yadda Qalma",
        "vocab_c_low_h": "Passiv Təkrar Oxuma",
        "vocab_c_low_p": "Siyahıları işarələmək, cavabı açıq kartlara baxmaq və ya 'hə, bu sözü tanıyıram' demək.",
        "vocab_c_high": "Yüksək Yadda Qalma",
        "vocab_c_high_h": "Aktiv Xatırlama + Səs",
        "vocab_c_high_p": "Yalnız ipucunu görüb sözü yaddaşdan çıxarmaq, cümlədə ucadan demək və sonra yoxlamaq.",
        "vocab_d_h2": "Anki Kartları & Hazır Dəstlərin Yüklənməsi",
        "vocab_d_sub": "Zipf Qanunu, Aralıqlı Təkrar və Aktiv Xatırlamanı bir pulsuz açıq mənbə alətdə birləşdirin.",
        "vocab_d_p1": "Anki ən etibarlı pulsuz aralıqlı təkrar kart tətbiqidir (Windows, macOS, Linux, Android-də AnkiDroid və Veb). O, təkrar cədvəlini avtomatik qurur.",
        "vocab_d_dl": "Anki Yüklə (Rəsmi) ->",
        "vocab_d_decks": "AnkiWeb Dəstlərinə Bax ->",
        "vocab_d_tut": "Addım-Addım Bələdçi: Anki Dəstlərini Necə Yükləyib İstifadə Etməli",
        "vocab_s1_h": "Anki Quraşdırın & Pulsuz Hesab Açın",
        "vocab_s1_p": "apps.ankiweb.net saytından kompüter üçün Anki (Android üçün AnkiDroid) yükləyin və gündəlik sinxronizasiya üçün ankiweb.net-də pulsuz hesab yaradın.",
        "vocab_s2_h": "Yüksək Tezlikli Dəst Tapın",
        "vocab_s2_p": "ankiweb.net/shared/decks bölməsində hədəf dil + 'frequency' və ya 'Core 2000' axtarın. Ana dili səsi və nümunə cümlələri olan dəstlərə üstünlük verin.",
        "vocab_s3_h": ".apkg Faylını Yükləyin və İdxal Edin",
        "vocab_s3_p": "Dəst səhifəsinin altında Download düyməsinə basın. Anki-ni açın, File -> Import seçin (və ya fayla iki dəfə klikləyin).",
        "vocab_s4_h": "Davamlı Gündəlik Ayarları Seçin",
        "vocab_s4_p": "Dəstin yanındakı dişli işarəsi -> Options: New cards/day = 10-20, Maximum reviews/day = 9999 qoyun və FSRS alqoritmini aktivləşdirin.",
        "vocab_s5_h": "Hər Kartı Ucadan Deyin & TalkVance-da İşlədin",
        "vocab_s5_p": "Səssiz oxumayın: cavaba baxmadan sözü və cümləni ucadan deyin. Sonra həmin sözləri TalkVance-ın Qrammatika, Rol Oyunu və IELTS bölmələrində danışın."
    },
    "es": {
        "nav_home": "Inicio",
        "nav_speaking": "Hablar",
        "nav_speaking_acc": "Precisión al Hablar",
        "nav_phonemes": "Fonemas",
        "nav_grammar": "Gramática",
        "nav_vocabulary": "Vocabulario",
        "nav_roleplay": "Roleplay",
        "nav_frameworks": "Estructuras",
        "nav_stories": "Historias",
        "nav_arena": "Precisión al Hablar",
        "nav_ielts": "IELTS",
        "nav_more": "Más",
        "nav_real_conv": "Conversaciones Reales",
        "nav_private": "Clases Privadas",
        "nav_support": "Apóyanos",
        "nav_menu": "Menú",
        "theme_light": "Claro",
        "theme_dark": "Oscuro",
        "site_lang": "Idioma del sitio",
        "home_headline": "¡Una Forma Divertida y Práctica de Aprender Idiomas!",
        "home_cta_acc": "Practica tu Precisión",
        "home_cta_ielts": "¡Prepárate para IELTS Speaking!",
        "home_slogan": "IMPULSA TU VOZ",
        "home_stage_title": "Lleva tus Ideas al Escenario Internacional",
        "home_f1_title": "gratis. práctico. basado en voz.",
        "home_f1_desc": "Habla al micrófono y recibe análisis instantáneo sílaba por sílaba con Whisper ASR y alineación fonética AFI.",
        "home_f1_btn": "Abrir Zona de Práctica",
        "home_f2_title": "habla la gramática en voz alta.",
        "home_f2_desc": "Olvida ejercicios aburridos. Construye frases reales con fórmulas visuales de colores, práctica oral y exámenes de nivel.",
        "home_f2_btn": "Explorar Gramática",
        "home_f3_title": "fluidez real e IELTS.",
        "home_f3_desc": "Practica 215 situaciones reales, 34 historias fonéticas con traducción al tocar cada palabra y 20 exámenes IELTS completos.",
        "home_f3_btn": "Empezar Roleplay",
        "home_f4_title": "¡estructura tus ideas!",
        "home_f4_desc": "Deja de divagar al hablar. Organiza opiniones, entrevistas y presentaciones con los 5 marcos: PREP, STAR, PPF, What? So What? Now What? y AAA.",
        "home_f4_btn": "Abrir Estructuras",
        "speaking_hub_title": "Elige tu Estudio de Expresión Oral",
        "speaking_hub_sub": "Entrena precisión de pronunciación, órganos del habla, roleplays reales, estructuras e historias.",
        "phonemes_video_title": "Videos sobre los Órganos del Habla",
        "phonemes_video_cons": "Consonantes",
        "phonemes_video_vowels": "Vocales",
        "home_who_title": "¿Para quién es TalkVance?",
        "home_who_sub": "Pensado para cualquiera que quiera hablar con claridad y confianza.",
        "home_who1_t": "Candidatos IELTS",
        "home_who1_d": "Práctica cronometrada Partes 1-3, simulacros, modismos y conectores.",
        "home_who2_t": "Estudiantes de Idiomas",
        "home_who2_d": "Pronunciación en 15 idiomas, 8 cursos de gramática, 10 alfabetos y 34 historias.",
        "home_who3_t": "Profesionales",
        "home_who3_d": "Estructuras ejecutivas y simulaciones laborales realistas.",
        "home_who4_t": "Hablantes Diarios",
        "home_who4_d": "Feedback objetivo y sin juicios a tu propio ritmo.",
        "home_about_title": "Creado por un Profesor, Abierto a Todos",
        "home_about_desc": "Proyecto independiente de Bayuaji, diseñado desde la pedagogía docente con gramática hablada, IELTS, roleplays, vocabulario, fonemas, historias y estructuras.",
        "home_about_more": "Cómo funciona la IA",
        "home_c1_t": "Conversaciones Reales",
        "home_c1_d": "Habla en vivo con personas del mundo en TalkTastic y Episoden.",
        "home_c2_t": "Clases Privadas 1 a 1",
        "home_c2_d": "Preparación personalizada de IELTS, entrevistas y pronunciación.",
        "home_c3_t": "Apóyanos",
        "home_c3_d": "Ayuda a mantener el servidor y seguir mejorando TalkVance.",
        "home_end_title": "¿Listo para impulsar tu voz?",
        "home_end_cta": "Empieza a Hablar Gratis",
        "choose_lang": "Elige un Idioma",
        "phonemes_title": "Domina Cada Sonido con IA Articulatoria",
        "grammar_title": "Aprende Gramática Hablándola en Voz Alta",
        "grammar_sub": "Aquí aprendemos gramática usándola directamente.",
        "roleplay_title": "Practica Conversaciones Reales en Voz Alta",
        "frameworks_title": "Estructura tus Ideas para Mejorar tu Coherencia",
        "stories_title": "Shadowing Fonémico Basado en Historias",
        "ielts_badge": "Aprende IELTS Speaking practicando",
        "ielts_sub": "Aprende IELTS Speaking desde cero y úsalo de inmediato.",
        "rc_sub": "¡Habla en vivo con personas reales!",
        "support_title": "¡Apóyanos!",
        "support_sub": "Mantén TalkVance gratis y en crecimiento",
        "arena_reference": "Referencia",
        "vocab_eyebrow": "Ciencia de Adquisición de Vocabulario",
        "vocab_title": "Cómo Adquirir Vocabulario que Realmente Permanece",
        "vocab_lead": "Esta guía presenta cuatro principios cognitivos probados y herramientas para dominar vocabulario de alta frecuencia por tu cuenta y aplicarlo al hablar en TalkVance.",
        "vocab_pill_a": "A. Ley de Zipf",
        "vocab_pill_b": "B. Curva del Olvido y Repetición Espaciada",
        "vocab_pill_c": "C. Recuerdo Activo",
        "vocab_pill_d": "D. Anki y Mazos Compartidos",
        "vocab_part_a": "Parte A",
        "vocab_part_b": "Parte B",
        "vocab_part_c": "Parte C",
        "vocab_part_d": "Parte D",
        "vocab_a_h2": "Ley de Zipf: Por Qué las 2.000 Palabras Más Comunes Importan Más",
        "vocab_a_sub": "No todas las palabras valen igual. Prioriza la frecuencia antes de buscar palabras raras.",
        "vocab_a_p1": "Descubierta por el lingüista George Kingsley Zipf, la Ley de Zipf muestra que en casi todos los idiomas la frecuencia sigue una ley de potencia: la 2.ª palabra más común aparece la mitad de veces que la 1.ª.",
        "vocab_a_b1": "Las ~100 palabras principales representan el 45-50% del uso diario.",
        "vocab_a_b2": "Las ~1.000-2.000 familias de palabras cubren el 80-85% de la conversación cotidiana.",
        "vocab_a_b3": "La Cola Larga: Decenas de miles de palabras raras aparecen muy poco; estudiarlas pronto rinde poco al hablar.",
        "vocab_a_rule": "Regla Práctica: Empieza cada idioma con un mazo de frecuencia (Top 1.000-2.000 palabras).",
        "vocab_a_chart": "Ley de Zipf: Frecuencia vs. Rango",
        "vocab_b_h2": "Curva del Olvido de Ebbinghaus y Repetición Espaciada",
        "vocab_b_sub": "La memoria decae rápidamente salvo que interrumpas el olvido en el momento justo.",
        "vocab_b_p1": "En 1885, Hermann Ebbinghaus demostró que sin repaso olvidamos la mayoría de palabras nuevas en días. Atracarse de 100 palabras en una noche no funciona.",
        "vocab_b_p2": "La Repetición Espaciada (SRS) programa un repaso rápido justo antes de que olvides una palabra, fortaleciendo la retención cada vez:",
        "vocab_b_b1": "Repaso 1 (Día 1): Restaura el recuerdo cerca del 100% y frena el olvido.",
        "vocab_b_b2": "Repaso 2 (Días 3-4) y Repaso 3 (Días 7-10): Pasa la palabra a memoria a mediano plazo.",
        "vocab_b_b3": "Repaso 4+ (Día 21 -> Día 60 -> Meses): Consolida la palabra a largo plazo en segundos.",
        "vocab_b_rule": "Regla Práctica: 15 minutos diarios superan por mucho a 3 horas el domingo.",
        "vocab_b_chart": "Retención de Memoria: Sin Repaso vs. Repetición Espaciada",
        "vocab_c_h2": "Recuerdo Activo: Extraer Palabras en Lugar de Solo Mirarlas",
        "vocab_c_sub": "Releer listas parece cómodo, pero forzar la recuperación es lo que crea fluidez oral.",
        "vocab_c_p1": "El Recuerdo Activo (Efecto de Prueba) consiste en cerrar tus notas y obligar al cerebro a recuperar la palabra antes de ver la respuesta.",
        "vocab_c_p2": "Hablar en tiempo real es puro recuerdo activo. Cada vez que buscas una palabra y la dices en voz alta, refuerzas esa ruta neuronal.",
        "vocab_c_low": "Baja Retención",
        "vocab_c_low_h": "Relectura Pasiva",
        "vocab_c_low_p": "Subrayar listas, mirar tarjetas con la respuesta visible o pensar 'sí, la reconozco'.",
        "vocab_c_high": "Alta Retención",
        "vocab_c_high_h": "Recuerdo Activo + Voz",
        "vocab_c_high_p": "Ver solo la pista, recuperar la palabra de memoria, decirla en voz alta en una frase y verificar.",
        "vocab_d_h2": "Uso de Anki y Descarga de Mazos Compartidos",
        "vocab_d_sub": "Combina Ley de Zipf, Repetición Espaciada y Recuerdo Activo en una herramienta gratuita.",
        "vocab_d_p1": "Anki es la aplicación gratuita de referencia para repetición espaciada (Windows, macOS, Linux, AnkiDroid y Web). Automatiza tus repasos diarios.",
        "vocab_d_dl": "Descargar Anki (Oficial) ->",
        "vocab_d_decks": "Explorar Mazos AnkiWeb ->",
        "vocab_d_tut": "Tutorial Paso a Paso: Cómo Descargar y Usar Mazos de Anki",
        "vocab_s1_h": "Instala Anki y Crea una Cuenta Gratuita",
        "vocab_s1_p": "Descarga Anki en apps.ankiweb.net (y AnkiDroid en Android) y crea una cuenta gratuita en ankiweb.net para sincronizar tu progreso.",
        "vocab_s2_h": "Encuentra un Mazo de Alta Frecuencia",
        "vocab_s2_p": "Visita ankiweb.net/shared/decks y busca tu idioma + 'frequency' o 'Core 2000' con audio nativo y frases de ejemplo.",
        "vocab_s3_h": "Descarga e Importa el Archivo .apkg",
        "vocab_s3_p": "Descarga el archivo .apkg al final de la página y ábrelo en Anki con Archivo -> Importar.",
        "vocab_s4_h": "Configura Ajustes Diarios Sostenibles",
        "vocab_s4_p": "En Opciones del mazo: fija 10-20 tarjetas nuevas/día, 9999 repasos máximos y activa FSRS.",
        "vocab_s5_h": "Pronuncia Cada Tarjeta en Voz Alta y Actívala en TalkVance",
        "vocab_s5_p": "Di cada palabra y frase en voz alta antes de ver la respuesta y luego úsalas en Gramática, Roleplay o IELTS de TalkVance."
    },
    "it": {
        "nav_home": "Home",
        "nav_speaking": "Parlato",
        "nav_speaking_acc": "Precisione nel Parlato",
        "nav_phonemes": "Fonemi",
        "nav_grammar": "Grammatica",
        "nav_vocabulary": "Vocabolario",
        "nav_roleplay": "Roleplay",
        "nav_frameworks": "Strutture",
        "nav_stories": "Storie",
        "nav_arena": "Precisione nel Parlato",
        "nav_ielts": "IELTS",
        "nav_more": "Altro",
        "nav_real_conv": "Conversazioni Reali",
        "nav_private": "Lezioni Private",
        "nav_support": "Supportaci",
        "nav_menu": "Menu",
        "theme_light": "Chiaro",
        "theme_dark": "Scuro",
        "site_lang": "Lingua del sito",
        "home_headline": "Un Modo Divertente e Pratico per Imparare le Lingue!",
        "home_cta_acc": "Allena la Pronuncia",
        "home_cta_ielts": "Preparati per IELTS Speaking!",
        "home_slogan": "MIGLIORA LA TUA VOCE",
        "home_stage_title": "Porta le Tue Idee sul Palco Internazionale",
        "home_f1_title": "gratis. pratico. basato sulla voce.",
        "home_f1_desc": "Parla al microfono e ricevi feedback istantaneo sillaba per sillaba grazie a Whisper ASR e all'analisi fonetica IPA.",
        "home_f1_btn": "Apri Arena Pratica",
        "home_f2_title": "parla la grammatica ad alta voce.",
        "home_f2_desc": "Basta schede noiose. Costruisci frasi vere con formule visive a colori, esercizi vocali ed esami di passaggio livello.",
        "home_f2_btn": "Esplora Grammatica",
        "home_f3_title": "fluidità reale e IELTS.",
        "home_f3_desc": "215 roleplay quotidiani, 34 storie fonetiche con traduzione al tocco di ogni parola e 20 simulazioni IELTS complete.",
        "home_f3_btn": "Inizia Roleplay",
        "home_f4_title": "struttura i tuoi pensieri!",
        "home_f4_desc": "Basta perdere il filo. Organizza opinioni, colloqui e presentazioni con i 5 framework: PREP, STAR, PPF, What? So What? Now What? e AAA.",
        "home_f4_btn": "Apri Strutture",
        "speaking_hub_title": "Scegli il Tuo Studio di Parlato",
        "speaking_hub_sub": "Allena pronuncia, organi articolatori, roleplay reali, strutture comunicative e storie.",
        "phonemes_video_title": "Guarda i Video sugli Organi del Linguaggio",
        "phonemes_video_cons": "Consonanti",
        "phonemes_video_vowels": "Vocali",
        "home_who_title": "Per chi è TalkVance?",
        "home_who_sub": "Pensato per chiunque voglia parlare con chiarezza e sicurezza.",
        "home_who1_t": "Candidati IELTS",
        "home_who1_d": "Pratica cronometrata Parti 1-3, simulazioni, modi di dire e connettivi.",
        "home_who2_t": "Studenti di Lingue",
        "home_who2_d": "Pronuncia in 15 lingue, 8 corsi di grammatica, 10 alfabeti e 34 storie.",
        "home_who3_t": "Professionisti",
        "home_who3_d": "Strutture comunicative e roleplay realistici per il lavoro.",
        "home_who4_t": "Parlanti Quotidiani",
        "home_who4_d": "Feedback vocale oggettivo e senza giudizi al tuo ritmo.",
        "home_about_title": "Creato da un Insegnante, Aperto a Tutti",
        "home_about_desc": "Progetto indipendente di Bayuaji, progettato attorno alla pedagogia dell'insegnamento con grammatica parlata, IELTS, roleplay, vocabolario, fonemi, storie e framework.",
        "home_about_more": "Come funziona l'IA",
        "home_c1_t": "Conversazioni Reali",
        "home_c1_d": "Parla dal vivo con studenti di tutto il mondo su TalkTastic ed Episoden.",
        "home_c2_t": "Lezioni Private 1-a-1",
        "home_c2_d": "Coaching personalizzato per IELTS, colloqui e pronuncia.",
        "home_c3_t": "Supportaci",
        "home_c3_d": "Aiutaci a mantenere i server e far crescere TalkVance gratis.",
        "home_end_title": "Pronto a potenziare la tua voce?",
        "home_end_cta": "Inizia a Parlare Gratis",
        "choose_lang": "Scegli Lingua",
        "phonemes_title": "Padroneggia Ogni Suono con l'IA Articolatoria",
        "grammar_title": "Impara la Grammatica Parlandola ad Alta Voce",
        "grammar_sub": "Qui impariamo la grammatica usandola subito.",
        "roleplay_title": "Allena Conversazioni Reali ad Alta Voce",
        "frameworks_title": "Struttura i Tuoi Pensieri per Migliorare la Coerenza",
        "stories_title": "Shadowing Fonemico Basato su Storie",
        "ielts_badge": "Impara IELTS Speaking praticando",
        "ielts_sub": "Impara IELTS Speaking da zero e applicalo subito.",
        "rc_sub": "Parla dal vivo con persone reali!",
        "support_title": "Supportaci!",
        "support_sub": "Mantieni TalkVance gratuito e in crescita",
        "arena_reference": "Riferimento",
        "vocab_eyebrow": "Scienza dell'Acquisizione Lessicale",
        "vocab_title": "Come Acquisire Vocabolario che Resta Davvero",
        "vocab_lead": "Quattro principi cognitivi dimostrati e strumenti pratici per imparare le parole più frequenti e usarle subito negli studi vocali di TalkVance.",
        "vocab_pill_a": "A. Legge di Zipf",
        "vocab_pill_b": "B. Curva dell'Oblio e Ripetizione Dilazionata",
        "vocab_pill_c": "C. Richiamo Attivo",
        "vocab_pill_d": "D. Anki e Mazzi Condivisi",
        "vocab_part_a": "Parte A",
        "vocab_part_b": "Parte B",
        "vocab_part_c": "Parte C",
        "vocab_part_d": "Parte D",
        "vocab_a_h2": "Legge di Zipf: Perché le Prime 2.000 Parole Contano di Più",
        "vocab_a_sub": "Non tutte le parole hanno lo stesso valore. Dai priorità alla frequenza prima delle parole rare.",
        "vocab_a_p1": "Scoperta dal linguista George Kingsley Zipf, la legge mostra che la 2ª parola più comune appare circa la metà delle volte della 1ª, e così via.",
        "vocab_a_b1": "Le prime ~100 parole coprono il 45-50% dei testi e del parlato quotidiano.",
        "vocab_a_b2": "Le prime ~1.000-2.000 famiglie di parole coprono l'80-85% delle conversazioni giornaliere.",
        "vocab_a_b3": "La Coda Lunga: Decine di migliaia di parole rare compaiono pochissimo; studiarle subito rende poco.",
        "vocab_a_rule": "Regola Pratica: Inizia ogni nuova lingua con un mazzo di frequenza (Top 1.000-2.000 parole).",
        "vocab_a_chart": "Legge di Zipf: Frequenza vs. Rango",
        "vocab_b_h2": "Curva dell'Oblio di Ebbinghaus e Ripetizione Dilazionata",
        "vocab_b_sub": "La memoria cala rapidamente se non interrompi l'oblio al momento giusto.",
        "vocab_b_p1": "Nel 1885 Hermann Ebbinghaus dimostrò che senza ripasso dimentichiamo la maggior parte delle parole nuove in pochi giorni.",
        "vocab_b_p2": "La Ripetizione Dilazionata (SRS) pianifica un breve ripasso proprio prima che tu dimentichi una parola, consolidandola nel tempo:",
        "vocab_b_b1": "Ripasso 1 (Giorno 1): Riporta il ricordo vicino al 100%.",
        "vocab_b_b2": "Ripasso 2 (Giorni 3-4) e Ripasso 3 (Giorni 7-10): Sposta la parola nella memoria a medio termine.",
        "vocab_b_b3": "Ripasso 4+ (Giorno 21 -> Giorno 60 -> Mesi): Fissa la parola nella memoria a lungo termine.",
        "vocab_b_rule": "Regola Pratica: 15 minuti al giorno battono di gran lunga 3 ore la domenica.",
        "vocab_b_chart": "Ritenzione della Memoria: Nessun Ripasso vs. SRS",
        "vocab_c_h2": "Richiamo Attivo: Estrarre Parole Invece di Fissarle",
        "vocab_c_sub": "Rileggere liste sembra facile, ma recuperare attivamente crea la fluidità orale.",
        "vocab_c_p1": "Il Richiamo Attivo significa chiudere gli appunti e costringere il cervello a ricordare una parola prima di verificare la risposta.",
        "vocab_c_p2": "Parlare in tempo reale è puro richiamo attivo. Ogni volta che recuperi una parola e la pronunci ad alta voce, rafforzi quel percorso neurale.",
        "vocab_c_low": "Bassa Ritenzione",
        "vocab_c_low_h": "Rilettura Passiva",
        "vocab_c_low_p": "Evidenziare liste o scorrere flashcard con le risposte già visibili.",
        "vocab_c_high": "Alta Ritenzione",
        "vocab_c_high_h": "Richiamo Attivo + Voce",
        "vocab_c_high_p": "Vedere solo lo spunto, recuperare la parola dalla memoria, dirla ad alta voce in una frase e verificare.",
        "vocab_d_h2": "Usare Anki e Scaricare Mazzi Condivisi",
        "vocab_d_sub": "Unisci Legge di Zipf, SRS e Richiamo Attivo in un'unica app gratuita open-source.",
        "vocab_d_p1": "Anki è l'app gratuita di riferimento per flashcard a ripetizione dilazionata (Windows, macOS, Linux, AnkiDroid e Web).",
        "vocab_d_dl": "Scarica Anki (Ufficiale) ->",
        "vocab_d_decks": "Esplora Mazzi AnkiWeb ->",
        "vocab_d_tut": "Guida Passo-Passo: Come Scaricare e Usare Mazzi Anki",
        "vocab_s1_h": "Installa Anki e Crea un Account Gratuito",
        "vocab_s1_p": "Scarica Anki da apps.ankiweb.net (e AnkiDroid su Android) e registra un account gratuito su ankiweb.net.",
        "vocab_s2_h": "Trova un Mazzo ad Alta Frequenza",
        "vocab_s2_p": "Cerca su ankiweb.net/shared/decks la tua lingua + 'frequency' o 'Core 2000' con audio nativo e frasi d'esempio.",
        "vocab_s3_h": "Scarica e Importa il File .apkg",
        "vocab_s3_p": "Scarica il file .apkg e importalo in Anki tramite File -> Importa.",
        "vocab_s4_h": "Imposta Parametri Giornalieri Sostenibili",
        "vocab_s4_p": "Imposta 10-20 carte nuove/giorno, 9999 ripassi massimi e attiva FSRS nelle Opzioni.",
        "vocab_s5_h": "Pronuncia Ogni Carta ad Alta Voce e Usala in TalkVance",
        "vocab_s5_p": "Pronuncia parola e frase ad alta voce prima di mostrare la risposta, poi usale negli studi di Grammatica, Roleplay e IELTS."
    },
    "fr": {
        "nav_home": "Accueil",
        "nav_speaking": "Expression Orale",
        "nav_speaking_acc": "Précision Orale",
        "nav_phonemes": "Phonèmes",
        "nav_grammar": "Grammaire",
        "nav_vocabulary": "Vocabulaire",
        "nav_roleplay": "Jeux de Rôle",
        "nav_frameworks": "Structures",
        "nav_stories": "Histoires",
        "nav_arena": "Précision Orale",
        "nav_ielts": "IELTS",
        "nav_more": "Plus",
        "nav_real_conv": "Vraies Conversations",
        "nav_private": "Cours Privés",
        "nav_support": "Nous Soutenir",
        "nav_menu": "Menu",
        "theme_light": "Clair",
        "theme_dark": "Sombre",
        "site_lang": "Langue du site",
        "home_headline": "Une Façon Ludique et Pratique d'Apprendre les Langues !",
        "home_cta_acc": "Travailler la Prononciation",
        "home_cta_ielts": "Préparer IELTS Speaking !",
        "home_slogan": "ÉLEVEZ VOTRE VOIX",
        "home_stage_title": "Portez Vos Idées sur la Scène Internationale",
        "home_f1_title": "gratuit. pratique. axé sur la voix.",
        "home_f1_desc": "Parlez au micro et obtenez un retour instantané syllabe par syllabe grâce à Whisper ASR et l'alignement phonétique API.",
        "home_f1_btn": "Ouvrir l'Arène",
        "home_f2_title": "parlez la grammaire à voix haute.",
        "home_f2_desc": "Oubliez les fiches ennuyeuses. Construisez de vraies phrases avec des formules colorées, des exercices vocaux et des examens de niveau.",
        "home_f2_btn": "Explorer la Grammaire",
        "home_f3_title": "aisance réelle et IELTS.",
        "home_f3_desc": "Pratiquez 215 jeux de rôle quotidiens, 34 histoires phonétiques avec traduction au toucher et 20 examens blancs IELTS complets.",
        "home_f3_btn": "Lancer un Jeu de Rôle",
        "home_f4_title": "structurez vos idées !",
        "home_f4_desc": "Ne vous perdez plus en parlant. Organisez opinions, entretiens et présentations avec nos 5 cadres : PREP, STAR, PPF, What? So What? Now What? et AAA.",
        "home_f4_btn": "Ouvrir les Structures",
        "speaking_hub_title": "Choisissez Votre Studio Oral",
        "speaking_hub_sub": "Entraînez votre prononciation, vos organes vocaux, des jeux de rôle, des structures et des histoires.",
        "phonemes_video_title": "Vidéos sur les Organes de la Parole",
        "phonemes_video_cons": "Consonnes",
        "phonemes_video_vowels": "Voyelles",
        "home_who_title": "Pour qui est TalkVance ?",
        "home_who_sub": "Conçu pour tous ceux qui veulent parler clairement et avec assurance.",
        "home_who1_t": "Candidats IELTS",
        "home_who1_d": "Parties 1-3 chronométrées, examens blancs, expressions et connecteurs.",
        "home_who2_t": "Apprenants de Langues",
        "home_who2_d": "Prononciation en 15 langues, 8 cours de grammaire, 10 alphabets et 34 histoires.",
        "home_who3_t": "Professionnels",
        "home_who3_d": "Structures orales professionnelles et mises en situation réalistes.",
        "home_who4_t": "Locuteurs du Quotidien",
        "home_who4_d": "Coaching vocal objectif et bienveillant à votre propre rythme.",
        "home_about_title": "Créé par un Enseignant, Ouvert à Tous",
        "home_about_desc": "Projet indépendant par Bayuaji, conçu autour de sa pédagogie d'enseignant avec grammaire parlée, IELTS, jeux de rôle, vocabulaire, phonèmes, histoires et structures.",
        "home_about_more": "Comment fonctionne l'IA",
        "home_c1_t": "Vraies Conversations",
        "home_c1_d": "Parlez en direct avec le monde entier sur TalkTastic & Episoden.",
        "home_c2_t": "Cours Privés 1-à-1",
        "home_c2_d": "Coaching sur mesure pour IELTS, entretiens et prononciation.",
        "home_c3_t": "Nous Soutenir",
        "home_c3_d": "Aidez à maintenir le serveur et garder TalkVance gratuit.",
        "home_end_title": "Prêt à élever votre voix ?",
        "home_end_cta": "Commencer Gratuitement",
        "choose_lang": "Choisir la Langue",
        "phonemes_title": "Maîtrisez Chaque Son avec l'IA Articulatoire",
        "grammar_title": "Apprenez la Grammaire en Parlant à Voix Haute",
        "grammar_sub": "Ici, on apprend la grammaire en l'utilisant directement.",
        "roleplay_title": "Pratiquez des Conversations Réelles à Voix Haute",
        "frameworks_title": "Structurez Vos Idées pour Gagner en Cohérence",
        "stories_title": "Shadowing Phonémique par les Histoires",
        "ielts_badge": "Apprenez IELTS Speaking par la pratique",
        "ielts_sub": "Apprenez IELTS Speaking de zéro et appliquez-le immédiatement.",
        "rc_sub": "Parlez en direct avec de vraies personnes !",
        "support_title": "Soutenez-nous !",
        "support_sub": "Gardez TalkVance gratuit pour chaque apprenant",
        "arena_reference": "Référence",
        "vocab_eyebrow": "Science de l'Acquisition du Vocabulaire",
        "vocab_title": "Comment Acquérir du Vocabulaire qui Reste Vraiment",
        "vocab_lead": "Ce guide présente quatre principes cognitifs prouvés et des outils gratuits pour maîtriser les mots les plus fréquents et les réutiliser à l'oral sur TalkVance.",
        "vocab_pill_a": "A. Loi de Zipf",
        "vocab_pill_b": "B. Courbe de l'Oubli & Répétition Espacée",
        "vocab_pill_c": "C. Rappel Actif",
        "vocab_pill_d": "D. Anki & Paquets Partagés",
        "vocab_part_a": "Partie A",
        "vocab_part_b": "Partie B",
        "vocab_part_c": "Partie C",
        "vocab_part_d": "Partie D",
        "vocab_a_h2": "Loi de Zipf : Pourquoi les 2 000 Premiers Mots Comptent le Plus",
        "vocab_a_sub": "Tous les mots n'ont pas la même valeur. Priorisez la fréquence avant les mots rares.",
        "vocab_a_p1": "Découverte par George Kingsley Zipf, cette loi montre que dans presque toute langue, le 2e mot le plus courant apparaît environ deux fois moins souvent que le 1er.",
        "vocab_a_b1": "Les ~100 premiers mots représentent 45 à 50 % des textes et dialogues quotidiens.",
        "vocab_a_b2": "Les ~1 000 à 2 000 premières familles de mots couvrent 80 à 85 % des conversations courantes.",
        "vocab_a_b3": "La Longue Traîne : Des dizaines de milliers de mots rares apparaissent très peu ; les apprendre tôt freine votre progression orale.",
        "vocab_a_rule": "Règle Pratique : Commencez chaque langue par un paquet de fréquence (Top 1 000-2 000 mots).",
        "vocab_a_chart": "Loi de Zipf : Fréquence vs. Rang",
        "vocab_b_h2": "Courbe de l'Oubli d'Ebbinghaus & Répétition Espacée",
        "vocab_b_sub": "La mémoire chute rapidement sauf si vous révisez juste avant d'oublier.",
        "vocab_b_p1": "En 1885, Hermann Ebbinghaus a prouvé que sans révision nous oublions la majorité des mots nouveaux en quelques jours.",
        "vocab_b_p2": "La Répétition Espacée (SRS) planifie une révision rapide juste avant l'oubli, consolidant la mémoire durablement :",
        "vocab_b_b1": "Révision 1 (Jour 1) : Remonte la mémoire près de 100 %.",
        "vocab_b_b2": "Révision 2 (Jours 3-4) & Révision 3 (Jours 7-10) : Ancre le mot à moyen terme.",
        "vocab_b_b3": "Révision 4+ (Jour 21 -> Jour 60 -> Mois) : Verrouille le mot en mémoire à long terme.",
        "vocab_b_rule": "Règle Pratique : 15 minutes par jour battent largement 3 heures de bachotage le dimanche.",
        "vocab_b_chart": "Rétention : Sans Révision vs. Répétition Espacée",
        "vocab_c_h2": "Rappel Actif : Extraire les Mots au Lieu de les Relire",
        "vocab_c_sub": "Relire des listes rassure, mais forcer la récupération construit les réflexes de parole.",
        "vocab_c_p1": "Le Rappel Actif consiste à fermer vos notes et obliger votre cerveau à retrouver le mot avant de vérifier la réponse.",
        "vocab_c_p2": "Parler en temps réel est du rappel actif pur. Dire le mot à voix haute renforce directement votre mémoire orale.",
        "vocab_c_low": "Faible Rétention",
        "vocab_c_low_h": "Relecture Passive",
        "vocab_c_low_p": "Surligner des listes ou faire défiler des cartes avec la réponse déjà visible.",
        "vocab_c_high": "Forte Rétention",
        "vocab_c_high_h": "Rappel Actif + Voix",
        "vocab_c_high_p": "Voir uniquement l'indice, retrouver le mot de mémoire, le prononcer à voix haute dans une phrase, puis vérifier.",
        "vocab_d_h2": "Utiliser Anki & Télécharger des Paquets Partagés",
        "vocab_d_sub": "Réunissez Loi de Zipf, Répétition Espacée et Rappel Actif dans un outil open-source gratuit.",
        "vocab_d_p1": "Anki est l'application gratuite de référence pour les cartes à répétition espacée (Windows, macOS, Linux, AnkiDroid et Web).",
        "vocab_d_dl": "Télécharger Anki (Officiel) ->",
        "vocab_d_decks": "Parcourir les Paquets AnkiWeb ->",
        "vocab_d_tut": "Tutoriel Étape par Étape : Télécharger & Utiliser les Paquets Anki",
        "vocab_s1_h": "Installez Anki & Créez un Compte Gratuit",
        "vocab_s1_p": "Téléchargez Anki sur apps.ankiweb.net (et AnkiDroid sur Android) puis créez un compte gratuit sur ankiweb.net.",
        "vocab_s2_h": "Trouvez un Paquet de Haute Fréquence",
        "vocab_s2_p": "Recherchez sur ankiweb.net/shared/decks votre langue + 'frequency' ou 'Core 2000' avec audio natif et phrases d'exemple.",
        "vocab_s3_h": "Téléchargez & Importez le Fichier .apkg",
        "vocab_s3_p": "Téléchargez le fichier .apkg puis ouvrez-le dans Anki via Fichier -> Importer.",
        "vocab_s4_h": "Configurez un Rythme Quotidien Durable",
        "vocab_s4_p": "Dans les Options : 10-20 nouvelles cartes/jour, 9999 révisions max et activez FSRS.",
        "vocab_s5_h": "Dites Chaque Carte à Voix Haute & Pratiquez sur TalkVance",
        "vocab_s5_p": "Prononcez chaque mot et phrase à voix haute avant d'afficher la réponse, puis utilisez-les dans Grammaire, Jeux de Rôle ou IELTS."
    },
    "ja": {
        "nav_home": "ホーム",
        "nav_speaking": "スピーキング",
        "nav_speaking_acc": "発音精度",
        "nav_phonemes": "音素",
        "nav_grammar": "文法",
        "nav_vocabulary": "語彙",
        "nav_roleplay": "ロールプレイ",
        "nav_frameworks": "構成フレーム",
        "nav_stories": "ストーリー",
        "nav_arena": "発音精度",
        "nav_ielts": "IELTS",
        "nav_more": "その他",
        "nav_real_conv": "リアル会話",
        "nav_private": "個別レッスン",
        "nav_support": "応援する",
        "nav_menu": "メニュー",
        "theme_light": "ライト",
        "theme_dark": "ダーク",
        "site_lang": "表示言語",
        "home_headline": "楽しく実践的に語学を身につけよう！",
        "home_cta_acc": "発音精度を練習する",
        "home_cta_ielts": "IELTSスピーキング対策！",
        "home_slogan": "あなたの声をレベルアップ",
        "home_stage_title": "あなたの考えを世界の舞台へ",
        "home_f1_title": "無料。実践的。音声ファースト。",
        "home_f1_desc": "マイクに向かって話すだけで、Whisper ASRとIPA音素解析により音節ごとの発音フィードバックを即座に表示。",
        "home_f1_btn": "練習アリーナを開く",
        "home_f2_title": "声に出して文法を習得。",
        "home_f2_desc": "退屈な暗記は卒業。色分け公式、音声ドリル、飛び級レベルアップ試験で実践的な文を構築。",
        "home_f2_btn": "文法を学ぶ",
        "home_f3_title": "実践会話とIELTS対策。",
        "home_f3_desc": "215の日常ロールプレイ、タップ翻訳付き34ストーリー、20セットのIELTS模擬試験を収録。",
        "home_f3_btn": "ロールプレイ開始",
        "home_f4_title": "思考を構造化しよう！",
        "home_f4_desc": "話がまとまらない悩みを解消。PREP、STAR、PPF、WSNW、AAAの5つのフレームワークで面接やプレゼンを明快に。",
        "home_f4_btn": "フレームを開く",
        "speaking_hub_title": "スピーキングスタジオを選ぶ",
        "speaking_hub_sub": "発音精度、発声器官、ロールプレイ、構成フレームワーク、ストーリーをトレーニング。",
        "phonemes_video_title": "発声器官の解説動画を見る",
        "phonemes_video_cons": "子音",
        "phonemes_video_vowels": "母音",
        "home_who_title": "TalkVanceは誰のため？",
        "home_who_sub": "クリアで自信のあるスピーキングを目指す全ての人のために。",
        "home_who1_t": "IELTS受験者",
        "home_who1_d": "Part 1-3の時間計測練習、模試、イディオム、つなぎ言葉。",
        "home_who2_t": "語学学習者",
        "home_who2_d": "15言語の発音練習、8つの文法コース、10文字体系、34ストーリー。",
        "home_who3_t": "ビジネスパーソン",
        "home_who3_d": "論理的スピーキング構成と実践的な職場ロールプレイ。",
        "home_who4_t": "日常の話し手",
        "home_who4_d": "いつでも自分のペースで客観的な発音コーチング。",
        "home_about_title": "教師が作り、すべての人へ開放",
        "home_about_desc": "教師としての言語習得メソッドを基にBayuajiが制作したオープンソースプロジェクト。文法、IELTS、ロールプレイ、語彙、音素、ストーリー、フレームワークを無料公開。",
        "home_about_more": "AIの仕組み",
        "home_c1_t": "リアル会話",
        "home_c1_d": "TalkTasticやEpisodenで世界中の学習者とライブ会話。",
        "home_c2_t": "1対1プライベート授業",
        "home_c2_d": "IELTS・面接・発音のオーダーメイド指導。",
        "home_c3_t": "プロジェクトを支援",
        "home_c3_d": "サーバー維持と無料開発の継続を応援。",
        "home_end_title": "声を磨く準備はできましたか？",
        "home_end_cta": "無料で話し始める",
        "choose_lang": "言語を選ぶ",
        "phonemes_title": "調音AIですべての音をマスター",
        "grammar_title": "声に出して文法を身につける",
        "grammar_sub": "ここでは文法を実際に話しながら学びます。",
        "roleplay_title": "リアルな会話を声に出して練習",
        "frameworks_title": "思考を構造化して伝わるスピーチへ",
        "stories_title": "ストーリーで学ぶ音素シャドーイング",
        "ielts_badge": "実践しながらIELTSスピーキングを習得",
        "ielts_sub": "ゼロからIELTSスピーキングを学び、すぐ実践。",
        "rc_sub": "世界中の人とライブで話そう！",
        "support_title": "応援お願いします！",
        "support_sub": "TalkVanceを無料で続けられるよう支援する",
        "arena_reference": "お手本音声",
        "vocab_eyebrow": "語彙習得の科学",
        "vocab_title": "本当に定着する語彙の習得法",
        "vocab_lead": "高頻度語を自力で効率よく身につけ、TalkVanceのスピーキング練習で即座に使いこなすための4つの認知科学原則とツールを紹介します。",
        "vocab_pill_a": "A. ジップの法則",
        "vocab_pill_b": "B. 忘却曲線と間隔反復",
        "vocab_pill_c": "C. アクティブリコール",
        "vocab_pill_d": "D. Ankiと共有デッキ",
        "vocab_part_a": "パート A",
        "vocab_part_b": "パート B",
        "vocab_part_c": "パート C",
        "vocab_part_d": "パート D",
        "vocab_a_h2": "ジップの法則：上位2,000語が最重要である理由",
        "vocab_a_sub": "すべての単語の価値は同じではありません。希少語より頻出語を最優先しましょう。",
        "vocab_a_p1": "言語学者ジップが発見した法則では、2番目に多い単語は1番目の約半分、3番目は約3分の1の頻度で現れます。",
        "vocab_a_b1": "上位約100語で日常の会話・文章の45〜50%を占めます。",
        "vocab_a_b2": "上位1,000〜2,000語族で日常会話の約80〜85%をカバーします。",
        "vocab_a_b3": "ロングテール：数万の希少語を最初に覚えても会話での見返りはごくわずかです。",
        "vocab_a_rule": "実践ルール：新しい言語は必ず頻度順デッキ（上位1,000〜2,000語）から始めましょう。",
        "vocab_a_chart": "ジップの法則：単語の出現頻度と順位",
        "vocab_b_h2": "エビングハウスの忘却曲線と間隔反復（SRS）",
        "vocab_b_sub": "忘れる直前のタイミングで復習しないと記憶は急速に薄れます。",
        "vocab_b_p1": "1885年、エビングハウスは復習なしでは新しい単語の多くを数日で忘れることを証明しました。",
        "vocab_b_p2": "間隔反復（SRS）は忘れる直前に短い復習を自動スケジュールし、記憶を長期定着させます。",
        "vocab_b_b1": "復習1（1日後）：記憶をほぼ100%に回復し忘却を遅らせます。",
        "vocab_b_b2": "復習2（3〜4日後）・復習3（7〜10日後）：中期記憶へ移行します。",
        "vocab_b_b3": "復習4以降（21日→60日→数ヶ月）：数秒の確認で長期記憶に固定されます。",
        "vocab_b_rule": "実践ルール：毎日15分は日曜日の3時間詰め込みを圧倒的に上回ります。",
        "vocab_b_chart": "記憶保持率：復習なし vs. 間隔反復",
        "vocab_c_h2": "アクティブリコール：眺めるのではなく思い出す",
        "vocab_c_sub": "単語帳を眺めるだけでは話せません。思い出す負荷が会話回路を作ります。",
        "vocab_c_p1": "アクティブリコールとは、答えを見る前にノートを閉じて自力で記憶から引き出す学習法です。",
        "vocab_c_p2": "リアルタイムの会話は純粋なアクティブリコールです。声に出して思い出すたびに神経回路が強化されます。",
        "vocab_c_low": "定着率・低",
        "vocab_c_low_h": "受動的な読み返し",
        "vocab_c_low_p": "マーカーを引く、答えを見ながら眺める、『知っている気がする』で終わる。",
        "vocab_c_high": "定着率・高",
        "vocab_c_high_h": "アクティブリコール＋発声",
        "vocab_c_high_p": "ヒントだけを見て記憶から引き出し、文の中で声に出してから答えを確認する。",
        "vocab_d_h2": "Ankiフラッシュカードと共有デッキの使い方",
        "vocab_d_sub": "ジップの法則・間隔反復・アクティブリコールを1つの無料オープンソースツールで実践。",
        "vocab_d_p1": "Ankiは無料の間隔反復カードアプリの定番（Windows/macOS/Linux/AnkiDroid/Web対応）です。",
        "vocab_d_dl": "Anki公式ダウンロード ->",
        "vocab_d_decks": "AnkiWeb共有デッキを見る ->",
        "vocab_d_tut": "ステップ別ガイド：Anki共有デッキの導入方法",
        "vocab_s1_h": "Ankiをインストールし無料アカウント作成",
        "vocab_s1_p": "apps.ankiweb.netから導入し、ankiweb.netで無料同期アカウントを作成します。",
        "vocab_s2_h": "高頻度共有デッキを探す",
        "vocab_s2_p": "ankiweb.net/shared/decksで目標言語＋'frequency'や'Core 2000'を検索（音声・例文付き推奨）。",
        "vocab_s3_h": ".apkgファイルをダウンロードしてインポート",
        "vocab_s3_p": "ページ下部から.apkgを保存し、Ankiでファイル→インポートを実行します。",
        "vocab_s4_h": "無理のない毎日の設定にする",
        "vocab_s4_p": "オプションで新規カード10〜20枚/日、最大復習9999、FSRSを有効化します。",
        "vocab_s5_h": "すべてのカードを声に出しTalkVanceで使う",
        "vocab_s5_p": "必ず声に出してから答えを確認し、TalkVanceの文法・ロールプレイ・IELTSで実際に話しましょう。"
    },
    "ko": {
        "nav_home": "홈",
        "nav_speaking": "스피킹",
        "nav_speaking_acc": "발음 정확도",
        "nav_phonemes": "음소",
        "nav_grammar": "문법",
        "nav_vocabulary": "어휘",
        "nav_roleplay": "롤플레이",
        "nav_frameworks": "말하기 구조",
        "nav_stories": "스토리",
        "nav_arena": "발음 정확도",
        "nav_ielts": "IELTS",
        "nav_more": "더보기",
        "nav_real_conv": "실전 회화",
        "nav_private": "1:1 수업",
        "nav_support": "후원하기",
        "nav_menu": "메뉴",
        "theme_light": "라이트",
        "theme_dark": "다크",
        "site_lang": "사이트 언어",
        "home_headline": "재미있고 실용적인 외국어 학습!",
        "home_cta_acc": "발음 정확도 연습",
        "home_cta_ielts": "IELTS 스피킹 준비!",
        "home_slogan": "당신의 목소리를 업그레이드",
        "home_stage_title": "당신의 생각을 국제 무대로",
        "home_f1_title": "무료. 실용적. 음성 중심.",
        "home_f1_desc": "마이크에 말하면 Whisper ASR과 IPA 음소 정렬로 음절별 명료도 피드백을 즉시 제공합니다.",
        "home_f1_btn": "연습 아레나 열기",
        "home_f2_title": "소리 내어 문법 익히기.",
        "home_f2_desc": "지루한 문제집 대신 색상 공식, 음성 드릴, 레벨업 시험으로 살아 있는 문장을 만드세요.",
        "home_f2_btn": "문법 탐색하기",
        "home_f3_title": "실전 회화와 IELTS.",
        "home_f3_desc": "215개 일상 롤플레이, 탭 번역 지원 34개 스토리, 20개 IELTS 스피킹 모의고사를 연습하세요.",
        "home_f3_btn": "롤플레이 시작",
        "home_f4_title": "생각을 구조화하세요!",
        "home_f4_desc": "말이 길어지는 고민 해결. PREP, STAR, PPF, WSNW, AAA 5가지 프레임워크로 면접과 발표를 깔끔하게 정리하세요.",
        "home_f4_btn": "프레임워크 열기",
        "speaking_hub_title": "스피킹 스튜디오 선택",
        "speaking_hub_sub": "발음 정확도, 발음 기관, 실전 롤플레이, 말하기 구조, 스토리를 훈련하세요.",
        "phonemes_video_title": "발음 기관 영상 보기",
        "phonemes_video_cons": "자음",
        "phonemes_video_vowels": "모음",
        "home_who_title": "TalkVance는 누구를 위한 곳인가요?",
        "home_who_sub": "명확하고 자신 있게 말하고 싶은 모든 분을 위해 만들었습니다.",
        "home_who1_t": "IELTS 응시생",
        "home_who1_d": "Part 1-3 타이머 연습, 모의고사, 이디엄 및 연결어.",
        "home_who2_t": "언어 학습자",
        "home_who2_d": "15개 언어 발음, 8개 문법 코스, 10개 문자, 34개 스토리.",
        "home_who3_t": "직장인/전문가",
        "home_who3_d": "체계적인 발표 프레임워크와 실전 비즈니스 롤플레이.",
        "home_who4_t": "일상 학습자",
        "home_who4_d": "부담 없이 내 속도에 맞춘 객관적 음성 코칭.",
        "home_about_title": "교사가 만들고 모두에게 열려 있는 플랫폼",
        "home_about_desc": "교사로서 쌓은 언어 습득 교육학을 바탕으로 Bayuaji가 만든 무료 오픈소스 프로젝트로, 문법, IELTS, 롤플레이, 어휘, 음소, 스토리, 프레임워크를 제공합니다.",
        "home_about_more": "AI 작동 원리",
        "home_c1_t": "실전 회화",
        "home_c1_d": "TalkTastic & Episoden에서 전 세계 학습자와 실시간 대화.",
        "home_c2_t": "1:1 개인 수업",
        "home_c2_d": "맞춤형 IELTS, 면접, 발음 코칭.",
        "home_c3_t": "후원하기",
        "home_c3_d": "서버 유지와 무료 성장을 함께 응원해 주세요.",
        "home_end_title": "목소리를 한 단계 높일 준비가 되셨나요?",
        "home_end_cta": "무료로 말하기 시작",
        "choose_lang": "언어 선택",
        "phonemes_title": "조음 AI로 모든 발음 완벽 마스터",
        "grammar_title": "소리 내어 말하며 배우는 문법",
        "grammar_sub": "직접 말하고 사용하면서 문법을 익힙니다.",
        "roleplay_title": "실생활 대화를 소리 내어 연습하기",
        "frameworks_title": "생각을 구조화해 논리적으로 말하기",
        "stories_title": "스토리 기반 음소 섀도잉",
        "ielts_badge": "직접 말하며 배우는 IELTS 스피킹",
        "ielts_sub": "기초부터 IELTS 스피킹을 배우고 바로 실전에 적용하세요.",
        "rc_sub": "실제 원어민·학습자와 라이브로 대화하세요!",
        "support_title": "후원해 주세요!",
        "support_sub": "TalkVance가 계속 무료로 성장하도록 도와주세요",
        "arena_reference": "표준 발음",
        "vocab_eyebrow": "어휘 습득 과학",
        "vocab_title": "진짜로 기억에 남는 어휘 습득법",
        "vocab_lead": "고빈도 어휘를 스스로 습득하고 TalkVance 말하기 스튜디오에서 바로 활용할 수 있는 4가지 인지과학 원리와 도구를 소개합니다.",
        "vocab_pill_a": "A. 지프의 법칙",
        "vocab_pill_b": "B. 망각 곡선과 간격 반복",
        "vocab_pill_c": "C. 능동 회상",
        "vocab_pill_d": "D. Anki & 공유 덱",
        "vocab_part_a": "파트 A",
        "vocab_part_b": "파트 B",
        "vocab_part_c": "파트 C",
        "vocab_part_d": "파트 D",
        "vocab_a_h2": "지프의 법칙: 상위 2,000단어가 가장 중요한 이유",
        "vocab_a_sub": "모든 단어의 가치는 같지 않습니다. 희귀 단어보다 빈도 높은 단어를 먼저 익히세요.",
        "vocab_a_p1": "언어학자 지프가 발견한 법칙에 따르면 2위 단어는 1위 단어의 약 절반, 3위 단어는 약 3분의 1 빈도로 등장합니다.",
        "vocab_a_b1": "상위 약 100단어가 일상 텍스트와 대화의 45~50%를 차지합니다.",
        "vocab_a_b2": "상위 1,000~2,000어족이 일상 회화의 약 80~85%를 커버합니다.",
        "vocab_a_b3": "롱테일: 수만 개의 희귀 단어를 먼저 외우는 것은 말하기 효율이 낮습니다.",
        "vocab_a_rule": "실전 규칙: 새 언어는 항상 빈도순 덱(상위 1,000~2,000단어)으로 시작하세요.",
        "vocab_a_chart": "지프의 법칙: 단어 빈도 vs. 순위",
        "vocab_b_h2": "에빙하우스 망각 곡선 & 간격 반복(SRS)",
        "vocab_b_sub": "잊기 직전의 타이밍에 복습하지 않으면 기억은 빠르게 사라집니다.",
        "vocab_b_p1": "1885년 에빙하우스는 복습 없이 새 단어 대부분을 며칠 만에 잊는다는 사실을 입증했습니다.",
        "vocab_b_p2": "간격 반복(SRS)은 잊기 직전 짧은 복습을 예약해 기억을 장기 기억으로 전환합니다.",
        "vocab_b_b1": "복습 1(1일차): 기억을 100% 가까이 복원하고 망각을 늦춥니다.",
        "vocab_b_b2": "복습 2(3~4일차) & 복습 3(7~10일차): 단어를 중기 기억으로 옮깁니다.",
        "vocab_b_b3": "복습 4+(21일 -> 60일 -> 수개월): 짧은 유지로 장기 기억에 고정합니다.",
        "vocab_b_rule": "실전 규칙: 매일 15분이 일요일 3시간 벼락치기보다 압도적으로 효과적입니다.",
        "vocab_b_chart": "기억 유지율: 복습 없음 vs. 간격 반복",
        "vocab_c_h2": "능동 회상: 쳐다보지 말고 머릿속에서 꺼내기",
        "vocab_c_sub": "단어장을 반복해 읽는 것보다 직접 떠올리는 훈련이 말하기 회로를 만듭니다.",
        "vocab_c_p1": "능동 회상은 노트를 덮고 답을 확인하기 전에 기억에서 단어를 스스로 꺼내는 연습입니다.",
        "vocab_c_p2": "실시간 말하기는 순수한 능동 회상입니다. 단어를 떠올려 소리 내어 말할수록 신경 경로가 강화됩니다.",
        "vocab_c_low": "낮은 유지율",
        "vocab_c_low_h": "수동적 재독",
        "vocab_c_low_p": "단어 목록에 밑줄 치기, 답이 보이는 카드 훑어보기.",
        "vocab_c_high": "높은 유지율",
        "vocab_c_high_h": "능동 회상 + 음성",
        "vocab_c_high_p": "힌트만 보고 기억에서 꺼내 문장으로 소리 내어 말한 뒤 확인하기.",
        "vocab_d_h2": "Anki 플래시카드 및 공유 덱 활용",
        "vocab_d_sub": "지프의 법칙, 간격 반복, 능동 회상을 하나의 무료 오픈소스 도구로 결합하세요.",
        "vocab_d_p1": "Anki는 대표적인 무료 간격 반복 플래시카드 앱입니다(Windows, macOS, Linux, AnkiDroid, Web).",
        "vocab_d_dl": "Anki 공식 다운로드 ->",
        "vocab_d_decks": "AnkiWeb 공유 덱 둘러보기 ->",
        "vocab_d_tut": "단계별 가이드: Anki 공유 덱 다운로드 및 사용법",
        "vocab_s1_h": "Anki 설치 및 무료 동기화 계정 생성",
        "vocab_s1_p": "apps.ankiweb.net에서 설치하고 ankiweb.net 무료 계정으로 기기 간 동기화를 설정하세요.",
        "vocab_s2_h": "고빈도 공유 덱 찾기",
        "vocab_s2_p": "ankiweb.net/shared/decks에서 목표 언어 + 'frequency' 또는 'Core 2000'을 검색하세요(원어민 음성·예문 포함 권장).",
        "vocab_s3_h": ".apkg 파일 다운로드 및 가져오기",
        "vocab_s3_p": ".apkg 파일을 저장한 뒤 Anki에서 파일 -> 가져오기로 불러옵니다.",
        "vocab_s4_h": "꾸준한 일일 설정 맞추기",
        "vocab_s4_p": "옵션에서 하루 새 카드 10~20장, 최대 복습 9999로 설정하고 FSRS를 켜세요.",
        "vocab_s5_h": "모든 카드를 소리 내어 말하고 TalkVance에서 실전 활용",
        "vocab_s5_p": "정답을 보기 전 꼭 소리 내어 말하고, TalkVance의 문법·롤플레이·IELTS 스튜디오에서 직접 써 보세요."
    },
    "de": {
        "nav_home": "Start",
        "nav_speaking": "Sprechen",
        "nav_speaking_acc": "Aussprache-Präzision",
        "nav_phonemes": "Phoneme",
        "nav_grammar": "Grammatik",
        "nav_vocabulary": "Wortschatz",
        "nav_roleplay": "Rollenspiel",
        "nav_frameworks": "Strukturen",
        "nav_stories": "Geschichten",
        "nav_arena": "Aussprache-Präzision",
        "nav_ielts": "IELTS",
        "nav_more": "Mehr",
        "nav_real_conv": "Echte Gespräche",
        "nav_private": "Privatunterricht",
        "nav_support": "Unterstützen",
        "nav_menu": "Menü",
        "theme_light": "Hell",
        "theme_dark": "Dunkel",
        "site_lang": "Seitensprache",
        "home_headline": "Eine unterhaltsame und praktische Art, Sprachen zu lernen!",
        "home_cta_acc": "Aussprache trainieren",
        "home_cta_ielts": "Für IELTS Speaking üben!",
        "home_slogan": "STÄRKE DEINE STIMME",
        "home_stage_title": "Bring Deine Gedanken auf die Internationale Bühne",
        "home_f1_title": "kostenlos. praktisch. sprachbasiert.",
        "home_f1_desc": "Sprich ins Mikrofon und erhalte sofortiges Silben-Feedback mit Whisper ASR und IPA-Phonem-Abgleich.",
        "home_f1_btn": "Übungsarena öffnen",
        "home_f2_title": "Grammatik laut sprechen.",
        "home_f2_desc": "Schluss mit trockenen Arbeitsblättern. Bilde echte Sätze mit farbigen Formeln, Sprachübungen und Einstufungstests.",
        "home_f2_btn": "Grammatik entdecken",
        "home_f3_title": "echte Sprachflüssigkeit & IELTS.",
        "home_f3_desc": "Übe 215 Alltags-Rollenspiele, 34 phonetische Geschichten mit Tipp-Übersetzung und 20 vollständige IELTS-Tests.",
        "home_f3_btn": "Rollenspiel starten",
        "home_f4_title": "strukturiere deine Gedanken!",
        "home_f4_desc": "Nie mehr den Faden verlieren. Strukturiere Meinungen, Interviews und Präsentationen mit allen 5 Frameworks: PREP, STAR, PPF, What? So What? Now What? und AAA.",
        "home_f4_btn": "Strukturen öffnen",
        "speaking_hub_title": "Wähle Dein Sprachstudio",
        "speaking_hub_sub": "Trainiere Aussprache, Sprechorgane, reale Rollenspiele, klare Strukturen und Geschichten.",
        "phonemes_video_title": "Videos über Sprechorgane ansehen",
        "phonemes_video_cons": "Konsonanten",
        "phonemes_video_vowels": "Vokale",
        "home_who_title": "Für wen ist TalkVance?",
        "home_who_sub": "Für alle, die klar und selbstbewusst sprechen möchten.",
        "home_who1_t": "IELTS-Kandidaten",
        "home_who1_d": "Zeitgesteuerte Teile 1-3, Probetests, Redewendungen & Konnektoren.",
        "home_who2_t": "Sprachlernende",
        "home_who2_d": "Aussprache in 15 Sprachen, 8 Grammatikkurse, 10 Alphabete und 34 Geschichten.",
        "home_who3_t": "Berufstätige",
        "home_who3_d": "Klare Rede-Frameworks und realistische Berufs-Rollenspiele.",
        "home_who4_t": "Alltagssprecher",
        "home_who4_d": "Objektives Stimm-Coaching ohne Druck im eigenen Tempo.",
        "home_about_title": "Von einem Lehrer gebaut, offen für alle",
        "home_about_desc": "Unabhängiges Sprachlernprojekt von Bayuaji, entwickelt aus seiner Lehrerpädagogik mit gesprochener Grammatik, IELTS, Rollenspielen, Wortschatz, Phonemen, Geschichten und Frameworks.",
        "home_about_more": "Wie die KI arbeitet",
        "home_c1_t": "Echte Gespräche",
        "home_c1_d": "Sprich live mit Lernenden weltweit auf TalkTastic & Episoden.",
        "home_c2_t": "1-zu-1 Privatstunden",
        "home_c2_d": "Individuelles IELTS-, Interview- & Aussprache-Coaching.",
        "home_c3_t": "Unterstützen",
        "home_c3_d": "Hilf mit, Server und TalkVance dauerhaft kostenlos zu halten.",
        "home_end_title": "Bereit, deine Stimme zu stärken?",
        "home_end_cta": "Kostenlos sprechen",
        "choose_lang": "Sprache wählen",
        "phonemes_title": "Meistere Jeden Laut mit Artikulations-KI",
        "grammar_title": "Lerne Grammatik durch Lautes Sprechen",
        "grammar_sub": "Hier lernen wir Grammatik, indem wir sie direkt anwenden.",
        "roleplay_title": "Übe Echte Alltagsgespräche Laut",
        "frameworks_title": "Strukturiere Deine Gedanken für Mehr Klarheit",
        "stories_title": "Geschichten-basiertes Phonem-Shadowing",
        "ielts_badge": "IELTS Speaking durch aktives Üben lernen",
        "ielts_sub": "Lerne IELTS Speaking von Grund auf und wende es sofort an.",
        "rc_sub": "Sprich live mit echten Menschen!",
        "support_title": "Unterstütze uns!",
        "support_sub": "Halte TalkVance für alle kostenlos",
        "arena_reference": "Referenz",
        "vocab_eyebrow": "Wissenschaft des Wortschatzerwerbs",
        "vocab_title": "Wie Du Vokabeln Lernst, die Wirklich Bleiben",
        "vocab_lead": "Vier bewährte kognitive Prinzipien und kostenlose Tools, mit denen du hochfrequenten Wortschatz nachhaltig lernst und direkt in TalkVance sprichst.",
        "vocab_pill_a": "A. Zipfsches Gesetz",
        "vocab_pill_b": "B. Vergessenskurve & Spaced Repetition",
        "vocab_pill_c": "C. Aktiver Abruf",
        "vocab_pill_d": "D. Anki & Geteilte Stapel",
        "vocab_part_a": "Teil A",
        "vocab_part_b": "Teil B",
        "vocab_part_c": "Teil C",
        "vocab_part_d": "Teil D",
        "vocab_a_h2": "Zipfsches Gesetz: Warum die Top 2.000 Wörter am Wichtigsten Sind",
        "vocab_a_sub": "Nicht jedes Wort ist gleich wichtig. Lerne zuerst die häufigsten Wörter.",
        "vocab_a_p1": "Nach dem Linguisten George Kingsley Zipf tritt das zweithäufigste Wort etwa halb so oft auf wie das erste, das dritte ein Drittel so oft.",
        "vocab_a_b1": "Die Top ~100 Wörter machen rund 45-50 % alltäglicher Texte und Sprache aus.",
        "vocab_a_b2": "Die Top ~1.000-2.000 Wortfamilien decken etwa 80-85 % normaler Gespräche ab.",
        "vocab_a_b3": "Der lange Schwanz: Zehntausende seltene Wörter bringen anfangs kaum Nutzen beim Sprechen.",
        "vocab_a_rule": "Praxisregel: Starte jede Sprache mit einem Häufigkeits-Stapel (Top 1.000-2.000 Wörter).",
        "vocab_a_chart": "Zipfsches Gesetz: Häufigkeit vs. Rang",
        "vocab_b_h2": "Ebbinghaus-Vergessenskurve & Spaced Repetition",
        "vocab_b_sub": "Erinnerung zerfällt schnell, wenn du das Vergessen nicht rechtzeitig unterbrichst.",
        "vocab_b_p1": "1885 zeigte Hermann Ebbinghaus, dass wir ohne Wiederholung die meisten neuen Wörter binnen Tagen vergessen.",
        "vocab_b_p2": "Spaced Repetition (SRS) plant eine kurze Wiederholung genau vor dem Vergessen und verankert Wörter langfristig:",
        "vocab_b_b1": "Wiederholung 1 (Tag 1): Hebt die Erinnerung zurück auf fast 100 %.",
        "vocab_b_b2": "Wiederholung 2 (Tag 3-4) & 3 (Tag 7-10): Überführt das Wort ins mittelfristige Gedächtnis.",
        "vocab_b_b3": "Wiederholung 4+ (Tag 21 -> Tag 60 -> Monate): Verankert das Wort dauerhaft.",
        "vocab_b_rule": "Praxisregel: 15 Minuten täglich schlagen 3 Stunden Pauken am Sonntag bei Weitem.",
        "vocab_b_chart": "Behaltensquote: Ohne Wiederholung vs. SRS",
        "vocab_c_h2": "Aktiver Abruf: Wörter Abrufen Statt Nur Anzusehen",
        "vocab_c_sub": "Listen erneut zu lesen fühlt sich leicht an, doch aktives Abrufen trainiert echtes Sprechen.",
        "vocab_c_p1": "Aktiver Abruf bedeutet, Notizen zu schließen und das Gehirn zu zwingen, ein Wort aus dem Gedächtnis zu holen.",
        "vocab_c_p2": "Freies Sprechen ist purer aktiver Abruf. Jedes laute Aussprechen stärkt die neuronale Verbindung.",
        "vocab_c_low": "Geringe Behaltensquote",
        "vocab_c_low_h": "Passives Wiederlesen",
        "vocab_c_low_p": "Listen markieren oder Karten mit sichtbarer Antwort durchblättern.",
        "vocab_c_high": "Hohe Behaltensquote",
        "vocab_c_high_h": "Aktiver Abruf + Stimme",
        "vocab_c_high_p": "Nur den Hinweis sehen, das Wort aus dem Gedächtnis abrufen, laut in einem Satz sagen und prüfen.",
        "vocab_d_h2": "Anki-Karteikarten & Geteilte Stapel Nutzen",
        "vocab_d_sub": "Kombiniere Zipfsches Gesetz, SRS und Aktiven Abruf in einem kostenlosen Open-Source-Tool.",
        "vocab_d_p1": "Anki ist die führende kostenlose Spaced-Repetition-App (Windows, macOS, Linux, AnkiDroid & Web).",
        "vocab_d_dl": "Anki herunterladen (Offiziell) ->",
        "vocab_d_decks": "AnkiWeb-Stapel entdecken ->",
        "vocab_d_tut": "Schritt-für-Schritt-Anleitung: Anki-Stapel Herunterladen & Nutzen",
        "vocab_s1_h": "Anki installieren & kostenloses Konto anlegen",
        "vocab_s1_p": "Lade Anki auf apps.ankiweb.net herunter (AnkiDroid für Android) und erstelle ein kostenloses Konto auf ankiweb.net.",
        "vocab_s2_h": "Häufigkeits-Stapel finden",
        "vocab_s2_p": "Suche auf ankiweb.net/shared/decks nach deiner Sprache + 'frequency' oder 'Core 2000' mit Audio & Beispielsätzen.",
        "vocab_s3_h": ".apkg-Datei herunterladen & importieren",
        "vocab_s3_p": "Lade die .apkg-Datei herunter und öffne sie in Anki über Datei -> Importieren.",
        "vocab_s4_h": "Nachhaltige Tageswerte einstellen",
        "vocab_s4_p": "Stelle 10-20 neue Karten/Tag, 9999 maximale Wiederholungen und FSRS in den Optionen ein.",
        "vocab_s5_h": "Jede Karte laut sprechen & in TalkVance anwenden",
        "vocab_s5_p": "Sprich Wort und Beispielsatz laut aus, bevor du die Antwort prüfst, und nutze sie in Grammatik, Rollenspiel oder IELTS."
    },
    "ru": {
        "nav_home": "Главная",
        "nav_speaking": "Разговор",
        "nav_speaking_acc": "Точность речи",
        "nav_phonemes": "Фонемы",
        "nav_grammar": "Грамматика",
        "nav_vocabulary": "Словарь",
        "nav_roleplay": "Ролевые игры",
        "nav_frameworks": "Структуры",
        "nav_stories": "Истории",
        "nav_arena": "Точность речи",
        "nav_ielts": "IELTS",
        "nav_more": "Ещё",
        "nav_real_conv": "Живое общение",
        "nav_private": "Личные уроки",
        "nav_support": "Поддержать",
        "nav_menu": "Меню",
        "theme_light": "Светлая",
        "theme_dark": "Тёмная",
        "site_lang": "Язык сайта",
        "home_headline": "Увлекательный и практичный способ учить языки!",
        "home_cta_acc": "Тренировать точность речи",
        "home_cta_ielts": "Подготовка к IELTS Speaking!",
        "home_slogan": "РАЗВИВАЙ СВОЙ ГОЛОС",
        "home_stage_title": "Выведи свои мысли на международную сцену",
        "home_f1_title": "Бесплатно. Практично. Сначала речь.",
        "home_f1_desc": "Говори в микрофон и смотри, насколько точно твоё произношение совпадает с носителем, с помощью Whisper ASR и выравнивания фонем IPA.",
        "home_f1_btn": "Открыть Арену речи",
        "home_f2_title": "Говори грамматикой!",
        "home_f2_desc": "Многие понимают теорию, но затрудняются использовать её в речи. Теперь учись на практике в наших интерактивных модулях.",
        "home_f2_btn": "Изучать грамматику",
        "home_f3_title": "Живая беглость и IELTS.",
        "home_f3_desc": "Погружайся в реальные жизненные ситуации в ролевых играх и используй наш гид по IELTS с пробными тестами.",
        "home_f3_btn": "Начать ролевую игру",
        "home_f4_title": "Структурируй свои мысли!",
        "home_f4_desc": "Чёткость речи начинается с ясной структуры. Тренируйся организовывать мысли и говори уверенно.",
        "home_f4_btn": "Открыть структуры",
        "speaking_hub_title": "Выбери разговорную студию",
        "speaking_hub_sub": "Тренируй произношение, органы речи, ролевые диалоги, речевые структуры и истории.",
        "phonemes_video_title": "Смотри видео об органах речи",
        "phonemes_video_cons": "Согласные",
        "phonemes_video_vowels": "Гласные",
        "home_who_title": "Для кого создан TalkVance?",
        "home_who_sub": "Для всех, кто хочет говорить чисто, ясно и уверенно.",
        "home_who1_t": "Кандидаты IELTS",
        "home_who1_d": "Практика частей 1-3 по таймеру, пробные тесты, идиомы и связки.",
        "home_who2_t": "Изучающие языки",
        "home_who2_d": "Произношение, фонетика, грамматика, словарь с интервальным повторением, истории и ролевые игры.",
        "home_who3_t": "Специалисты",
        "home_who3_d": "Чёткие деловые структуры и реалистичные рабочие диалоги.",
        "home_who4_t": "Повседневная речь",
        "home_who4_d": "Объективная голосовая обратная связь в любое время и в удобном темпе.",
        "home_about_title": "Создано преподавателем для каждого",
        "home_about_desc": "TalkVance - независимый образовательный проект Баюаджи для тех, кто хочет настоящую разговорную практику без преград. Он построен на педагогике освоения языков с курсами грамматики, гидами IELTS, ролевыми играми, словарём, фонетикой, историями и речевыми структурами.",
        "home_about_more": "Как работает ИИ",
        "home_c1_t": "Живое общение",
        "home_c1_d": "Общайся вживую с учениками со всего мира в TalkTastic и Episoden.",
        "home_c2_t": "Личные уроки 1 на 1",
        "home_c2_d": "Индивидуальные занятия по IELTS, собеседованиям и произношению.",
        "home_c3_t": "Поддержать нас",
        "home_c3_d": "Помоги поддерживать сервер и развивать TalkVance бесплатно.",
        "home_end_title": "Готов прокачать свой голос?",
        "home_end_cta": "Начать говорить бесплатно",
        "choose_lang": "Выберите язык",
        "phonemes_title": "Освой каждый звук с артикуляционным ИИ",
        "grammar_title": "Давай учить грамматику, говоря на ней!",
        "grammar_sub": "Если сложно перенести теорию в живую речь, это идеальный путь.",
        "roleplay_title": "Практикуй реальные диалоги вслух",
        "frameworks_title": "Структурируй мысли для связной речи",
        "stories_title": "Фонетическое чтение историй",
        "ielts_badge": "Осваивай IELTS Speaking на практике",
        "ielts_sub": "Изучай IELTS Speaking с нуля и сразу применяй знания в речи.",
        "rc_sub": "Общайся с другими! Практикуйся вживую с реальными собеседниками",
        "support_title": "Поддержите нас!",
        "support_sub": "Помогите TalkVance оставаться бесплатным и расти",
        "arena_reference": "Образец",
        "vocab_eyebrow": "Наука запоминания слов",
        "vocab_title": "Как учить слова, чтобы они оставались в памяти",
        "vocab_lead": "Если трудно запоминать и понимать слова на изучаемом языке, попробуй эти методы!",
        "vocab_pill_a": "A. Закон Ципфа",
        "vocab_pill_b": "B. Кривая забывания и SRS",
        "vocab_pill_c": "C. Активное припоминание",
        "vocab_pill_d": "D. Anki и готовые колоды",
        "vocab_part_a": "Часть A",
        "vocab_part_b": "Часть B",
        "vocab_part_c": "Часть C",
        "vocab_part_d": "Часть D",
        "vocab_a_h2": "Закон Ципфа: почему первые 2000 слов важнее всего",
        "vocab_a_sub": "Не все слова одинаково полезны. Сначала учи самые частые.",
        "vocab_a_p1": "Открытый лингвистом Джорджем Ципфом закон показывает, что частотность слов подчиняется степенному распределению: самые частые слова покрывают огромную долю живой речи.",
        "vocab_a_b1": "Первые ~100 слов составляют около 45-50% повседневной речи и текстов.",
        "vocab_a_b2": "Первые 1000-2000 семейств слов покрывают 80-85% ежедневного общения.",
        "vocab_a_b3": "Длинный хвост: десятки тысяч редких слов встречаются крайне редко и мало помогают на старте.",
        "vocab_a_rule": "Правило: начинай любой язык с частотной колоды (Топ 1000-2000 слов).",
        "vocab_a_chart": "Закон Ципфа: частота слов и ранг",
        "vocab_b_h2": "Кривая забывания Эббингауза и интервальное повторение",
        "vocab_b_sub": "Память угасает, пока ты не повторишь слово в нужный момент.",
        "vocab_b_p1": "В 1885 году Герман Эббингауз доказал, что без повторения мы быстро забываем новые слова. Зубрёжка за одну ночь почти не работает.",
        "vocab_b_p2": "Интервальное повторение (SRS) планирует короткую проверку прямо перед моментом забывания:",
        "vocab_b_b1": "Повторение 1 (День 1): возвращает память почти к 100%.",
        "vocab_b_b2": "Повторение 2 (День 3-4) и 3 (День 7-10): переводит слово в среднесрочную память.",
        "vocab_b_b3": "Повторение 4+ (День 21 -> День 60 -> Месяцы): закрепляет слово надолго.",
        "vocab_b_rule": "Правило: 15 минут каждый день намного эффективнее 3 часов зубрёжки раз в неделю.",
        "vocab_b_chart": "Удержание памяти: без повторения и с SRS",
        "vocab_c_h2": "Активное припоминание: доставай слова из памяти",
        "vocab_c_sub": "Пассивное перечитывание списков создаёт иллюзию знания, а припоминание строит речевые связи.",
        "vocab_c_p1": "Активное припоминание значит закрыть подсказки и самому вспомнить слово до проверки ответа.",
        "vocab_c_p2": "Живая речь - это чистое активное припоминание. Каждая попытка вспомнить и сказать слово вслух укрепляет память.",
        "vocab_c_low": "Низкое запоминание",
        "vocab_c_low_h": "Пассивное чтение",
        "vocab_c_low_p": "Выделение списков и просмотр карточек с уже открытым переводом.",
        "vocab_c_high": "Высокое запоминание",
        "vocab_c_high_h": "Припоминание + Голос",
        "vocab_c_high_p": "Видишь подсказку, вспоминаешь слово, произносишь его вслух в предложении и проверяешь.",
        "vocab_d_h2": "Карточки Anki и готовые общие колоды",
        "vocab_d_sub": "Объедини закон Ципфа, SRS и активное припоминание в бесплатном приложении.",
        "vocab_d_p1": "Anki - бесплатное приложение для интервального повторения (Windows, macOS, Linux, AnkiDroid и Web).",
        "vocab_d_dl": "Скачать Anki (Официально) ->",
        "vocab_d_decks": "Открыть колоды AnkiWeb ->",
        "vocab_d_tut": "Пошаговая инструкция: как скачать и использовать колоды Anki",
        "vocab_s1_h": "Установи Anki и создай бесплатный аккаунт",
        "vocab_s1_p": "Скачай Anki с apps.ankiweb.net (и AnkiDroid для Android) и создай аккаунт на ankiweb.net для синхронизации.",
        "vocab_s2_h": "Найди частотную колоду",
        "vocab_s2_p": "На ankiweb.net/shared/decks ищи свой язык + 'frequency' или 'Core 2000' с аудио и примерами.",
        "vocab_s3_h": "Скачай и импортируй файл .apkg",
        "vocab_s3_p": "Нажми Download внизу страницы колоды и открой файл .apkg в Anki (Файл -> Импорт).",
        "vocab_s4_h": "Настрой удобный ежедневный ритм",
        "vocab_s4_p": "Поставь 10-20 новых карточек в день, максимум повторений 9999 и включи алгоритм FSRS.",
        "vocab_s5_h": "Проговаривай карточки вслух и закрепляй в TalkVance",
        "vocab_s5_p": "Произноси слово и пример вслух перед проверкой, а затем используй их в Грамматике, Ролевых играх и IELTS."
    },
    "pt": {
        "nav_home": "Início",
        "nav_speaking": "Fala",
        "nav_speaking_acc": "Precisão da Fala",
        "nav_phonemes": "Fonemas",
        "nav_grammar": "Gramática",
        "nav_vocabulary": "Vocabulário",
        "nav_roleplay": "Roleplay",
        "nav_frameworks": "Estruturas",
        "nav_stories": "Histórias",
        "nav_arena": "Precisão da Fala",
        "nav_ielts": "IELTS",
        "nav_more": "Mais",
        "nav_real_conv": "Conversas Reais",
        "nav_private": "Aulas Particulares",
        "nav_support": "Apoie-nos",
        "nav_menu": "Menu",
        "theme_light": "Claro",
        "theme_dark": "Escuro",
        "site_lang": "Idioma do Site",
        "home_headline": "Um jeito divertido e prático de aprender idiomas!",
        "home_cta_acc": "Pratique sua Precisão",
        "home_cta_ielts": "Prepare-se para o IELTS Speaking!",
        "home_slogan": "EVOLUA SUA VOZ",
        "home_stage_title": "Leve suas ideias ao palco internacional",
        "home_f1_title": "Gratuito. Prático. Foco na fala.",
        "home_f1_desc": "Fale no microfone e veja quão próxima sua pronúncia está da fala nativa, com feedback de clareza por Whisper ASR e alinhamento IPA.",
        "home_f1_btn": "Abrir Arena de Fala",
        "home_f2_title": "Fale a Gramática!",
        "home_f2_desc": "Muita gente entende a teoria mas trava na hora de falar. Agora você aprende praticando em voz alta nos nossos módulos interativos.",
        "home_f2_btn": "Explorar Gramática",
        "home_f3_title": "Fluência Real e IELTS.",
        "home_f3_desc": "Mergulhe em situações reais com nossos roleplays e use nosso guia de IELTS com simulados completos.",
        "home_f3_btn": "Iniciar Roleplay",
        "home_f4_title": "Estruture seus pensamentos!",
        "home_f4_desc": "A clareza na fala nasce de ideias organizadas. Pratique estruturar sua mente e conquiste fluência.",
        "home_f4_btn": "Abrir Estruturas",
        "speaking_hub_title": "Escolha seu Estúdio de Fala",
        "speaking_hub_sub": "Treine precisão de pronúncia, órgãos da fala, roleplays reais, estruturas de discurso e histórias.",
        "phonemes_video_title": "Assista a vídeos sobre os órgãos da fala",
        "phonemes_video_cons": "Consoantes",
        "phonemes_video_vowels": "Vogais",
        "home_who_title": "Para quem é o TalkVance?",
        "home_who_sub": "Feito para quem quer falar com clareza e confiança.",
        "home_who1_t": "Candidatos ao IELTS",
        "home_who1_d": "Prática cronometrada das Partes 1 a 3, simulados, expressões e conectores.",
        "home_who2_t": "Estudantes de Idiomas",
        "home_who2_d": "Pronúncia, fonética, gramática, vocabulário com repetição espaçada, histórias e roleplays.",
        "home_who3_t": "Profissionais",
        "home_who3_d": "Estruturas executivas claras e roleplays realistas de trabalho.",
        "home_who4_t": "Falantes do Dia a Dia",
        "home_who4_d": "Treino de voz objetivo e sem julgamentos no seu próprio ritmo.",
        "home_about_title": "Criado por um Professor, Aberto a Todos",
        "home_about_desc": "TalkVance é um projeto educacional independente criado por Bayuaji para quem busca prática real de fala sem barreiras. Foi desenvolvido com pedagogia de aquisição de idiomas, incluindo cursos de gramática, guia IELTS, roleplays, vocabulário, fonemas, histórias e estruturas.",
        "home_about_more": "Como a IA funciona",
        "home_c1_t": "Conversas Reais",
        "home_c1_d": "Converse ao vivo com estudantes do mundo todo no TalkTastic e Episoden.",
        "home_c2_t": "Aulas Particulares 1-a-1",
        "home_c2_d": "Treino personalizado de IELTS, entrevistas e pronúncia.",
        "home_c3_t": "Apoie-nos",
        "home_c3_d": "Ajude a manter o servidor e expandir o TalkVance gratuitamente.",
        "home_end_title": "Pronto para evoluir sua voz?",
        "home_end_cta": "Começar a Falar Grátis",
        "choose_lang": "Escolha o Idioma",
        "phonemes_title": "Domine Cada Som com IA Articulatória",
        "grammar_title": "Vamos aprender gramática falando!",
        "grammar_sub": "Se você tem dificuldade em levar a teoria para a prática, este é o caminho ideal.",
        "roleplay_title": "Pratique Conversas Reais em Voz Alta",
        "frameworks_title": "Estruture Suas Ideias para Falar com Coerência",
        "stories_title": "Shadowing Fonêmico com Histórias",
        "ielts_badge": "Aprenda IELTS Speaking na prática",
        "ielts_sub": "Aprenda IELTS Speaking do zero e aplique tudo imediatamente falando.",
        "rc_sub": "Converse com outras pessoas! Pratique ao vivo com falantes reais",
        "support_title": "Apoie-nos!",
        "support_sub": "Mantenha o TalkVance gratuito e crescendo para todos",
        "arena_reference": "Referência",
        "vocab_eyebrow": "Ciência da Aquisição de Vocabulário",
        "vocab_title": "Como Aprender Vocabulário que Realmente Fica",
        "vocab_lead": "Se você tem dificuldade para lembrar e entender palavras no seu idioma-alvo, experimente isto!",
        "vocab_pill_a": "A. Lei de Zipf",
        "vocab_pill_b": "B. Curva do Esquecimento e SRS",
        "vocab_pill_c": "C. Recordação Ativa",
        "vocab_pill_d": "D. Anki e Baralhos",
        "vocab_part_a": "Parte A",
        "vocab_part_b": "Parte B",
        "vocab_part_c": "Parte C",
        "vocab_part_d": "Parte D",
        "vocab_a_h2": "Lei de Zipf: Por que as 2.000 Palavras Mais Comuns Importam Mais",
        "vocab_a_sub": "Nem todas as palavras têm o mesmo peso. Priorize a frequência antes das palavras raras.",
        "vocab_a_p1": "Descoberta pelo linguista George Zipf, a Lei de Zipf mostra que um pequeno núcleo de palavras frequentes domina a fala cotidiana em qualquer idioma.",
        "vocab_a_b1": "As ~100 palavras mais comuns representam cerca de 45-50% da fala diária.",
        "vocab_a_b2": "As 1.000 a 2.000 famílias mais usadas cobrem 80-85% das conversas do dia a dia.",
        "vocab_a_b3": "Cauda longa: dezenas de milhares de palavras raras aparecem muito pouco no início.",
        "vocab_a_rule": "Regra prática: comece todo idioma com um baralho de frequência (Top 1.000-2.000 palavras).",
        "vocab_a_chart": "Lei de Zipf: Frequência vs. Posição",
        "vocab_b_h2": "Curva do Esquecimento de Ebbinghaus e Repetição Espaçada",
        "vocab_b_sub": "A memória decai rapidamente se você não revisar no momento certo.",
        "vocab_b_p1": "Em 1885, Hermann Ebbinghaus provou que esquecemos a maior parte das palavras novas em poucos dias sem revisão.",
        "vocab_b_p2": "A Repetição Espaçada (SRS) agenda uma revisão rápida pouco antes de você esquecer a palavra:",
        "vocab_b_b1": "Revisão 1 (Dia 1): restaura a memória perto de 100%.",
        "vocab_b_b2": "Revisão 2 (Dia 3-4) e 3 (Dia 7-10): move a palavra para a memória de médio prazo.",
        "vocab_b_b3": "Revisão 4+ (Dia 21 -> Dia 60 -> Meses): fixa a palavra na memória de longo prazo.",
        "vocab_b_rule": "Regra prática: 15 minutos por dia vencem de longe 3 horas de estudo só no domingo.",
        "vocab_b_chart": "Retenção de Memória: Sem Revisão vs. Repetição Espaçada",
        "vocab_c_h2": "Recordação Ativa: Buscar Palavras na Memória em Vez de Só Ler",
        "vocab_c_sub": "Reler listas parece fácil, mas forçar a recuperação é o que cria fluência real.",
        "vocab_c_p1": "Recordação Ativa significa fechar as anotações e puxar a palavra da memória antes de conferir a resposta.",
        "vocab_c_p2": "Falar um idioma ao vivo é recordação ativa pura. Cada esforço para lembrar e falar em voz alta fortalece o caminho neural.",
        "vocab_c_low": "Baixa Retenção",
        "vocab_c_low_h": "Leitura Passiva",
        "vocab_c_low_p": "Sublinhar listas ou passar cartões já vendo a tradução.",
        "vocab_c_high": "Alta Retenção",
        "vocab_c_high_h": "Recordação Ativa + Voz",
        "vocab_c_high_p": "Ver apenas a pista, puxar a palavra da memória, dizê-la em voz alta numa frase e depois conferir.",
        "vocab_d_h2": "Usando Flashcards Anki e Baralhos Compartilhados",
        "vocab_d_sub": "Combine Lei de Zipf, SRS e Recordação Ativa em uma ferramenta gratuita.",
        "vocab_d_p1": "O Anki é o aplicativo gratuito referência em repetição espaçada (Windows, macOS, Linux, AnkiDroid e Web).",
        "vocab_d_dl": "Baixar Anki (Oficial) ->",
        "vocab_d_decks": "Explorar Baralhos no AnkiWeb ->",
        "vocab_d_tut": "Tutorial Passo a Passo: Como Baixar e Usar Baralhos no Anki",
        "vocab_s1_h": "Instale o Anki e crie uma conta gratuita",
        "vocab_s1_p": "Baixe o Anki em apps.ankiweb.net (e AnkiDroid no Android) e crie uma conta gratuita em ankiweb.net.",
        "vocab_s2_h": "Encontre um baralho de alta frequência",
        "vocab_s2_p": "Em ankiweb.net/shared/decks, busque seu idioma + 'frequency' ou 'Core 2000' com áudio e frases.",
        "vocab_s3_h": "Baixe e importe o arquivo .apkg",
        "vocab_s3_p": "Clique em Download no final da página e abra o arquivo .apkg no Anki (Arquivo -> Importar).",
        "vocab_s4_h": "Configure uma rotina diária sustentável",
        "vocab_s4_p": "Defina 10-20 cartões novos/dia, máximo de 9999 revisões e ative o algoritmo FSRS.",
        "vocab_s5_h": "Fale cada cartão em voz alta e pratique no TalkVance",
        "vocab_s5_p": "Diga a palavra e a frase em voz alta antes de ver a resposta, depois use-as em Gramática, Roleplay ou IELTS."
    },
    "tr": {
        "nav_home": "Ana Sayfa",
        "nav_speaking": "Konuşma",
        "nav_speaking_acc": "Konuşma Doğruluğu",
        "nav_phonemes": "Sesler",
        "nav_grammar": "Dil Bilgisi",
        "nav_vocabulary": "Kelime",
        "nav_roleplay": "Rol Yapma",
        "nav_frameworks": "Çerçeveler",
        "nav_stories": "Hikâyeler",
        "nav_arena": "Konuşma Doğruluğu",
        "nav_ielts": "IELTS",
        "nav_more": "Diğer",
        "nav_real_conv": "Gerçek Sohbetler",
        "nav_private": "Özel Dersler",
        "nav_support": "Bizi Destekle",
        "nav_menu": "Menü",
        "theme_light": "Açık",
        "theme_dark": "Koyu",
        "site_lang": "Site Dili",
        "home_headline": "Dil Öğrenmenin Eğlenceli ve Pratik Yolu!",
        "home_cta_acc": "Telaffuzunu Geliştir",
        "home_cta_ielts": "IELTS Speaking'e Hazırlan!",
        "home_slogan": "SESİNİ GELİŞTİR",
        "home_stage_title": "Düşüncelerini Uluslararası Sahneye Taşı",
        "home_f1_title": "Ücretsiz. Pratik. Önce Konuşma.",
        "home_f1_desc": "Mikrofona konuş ve telaffuzunun ana dile ne kadar yakın olduğunu Whisper ASR ve IPA fonem hizalamasıyla anında gör.",
        "home_f1_btn": "Konuşma Arenasını Aç",
        "home_f2_title": "Dil Bilgisini Konuşarak Öğren!",
        "home_f2_desc": "Birçok kişi teoriyi anlar ama konuşurken zorlanır. Şimdi etkileşimli modüllerimizle doğrudan konuşarak öğren.",
        "home_f2_btn": "Dil Bilgisini Keşfet",
        "home_f3_title": "Gerçek Akıcılık ve IELTS.",
        "home_f3_desc": "Gerçek yaşam senaryolarıyla rol yapma pratiği yap ve IELTS rehberi ile deneme sınavlarına hazırlan.",
        "home_f3_btn": "Rol Yapmaya Başla",
        "home_f4_title": "Düşüncelerini Yapılandır!",
        "home_f4_desc": "Anlaşılır konuşma net bir zihin yapısıyla başlar. Düşüncelerini düzenleme pratiği yap ve akıcılığa ulaş.",
        "home_f4_btn": "Çerçeveleri Aç",
        "speaking_hub_title": "Konuşma Stüdyonu Seç",
        "speaking_hub_sub": "Telaffuz doğruluğu, konuşma organları, gerçek diyaloglar, konuşma çerçeveleri ve hikâyelerle çalış.",
        "phonemes_video_title": "Konuşma Organları Videolarını İzle",
        "phonemes_video_cons": "Ünsüzler",
        "phonemes_video_vowels": "Ünlüler",
        "home_who_title": "TalkVance Kimler İçin?",
        "home_who_sub": "Net ve özgüvenli konuşmak isteyen herkes için tasarlandı.",
        "home_who1_t": "IELTS Adayları",
        "home_who1_d": "Süreli Bölüm 1-3 pratiği, deneme sınavları, deyimler ve bağlaçlar.",
        "home_who2_t": "Dil Öğrencileri",
        "home_who2_d": "Telaffuz, fonetik, dil bilgisi, aralıklı tekrar rehberi, hikâyeler ve rol yapma.",
        "home_who3_t": "Profesyoneller",
        "home_who3_d": "Yapılandırılmış iş sunumu çerçeveleri ve gerçekçi iş yeri diyalogları.",
        "home_who4_t": "Günlük Konuşmacılar",
        "home_who4_d": "Kendi hızında, yargısız ve objektif sesli koçluk.",
        "home_about_title": "Bir Öğretmen Tarafından, Herkes İçin",
        "home_about_desc": "TalkVance, Bayuaji tarafından gerçek konuşma pratiği arayan öğrenciler için geliştirilen bağımsız bir eğitim platformudur. Öğretmenlik pedagojisiyle hazırlanmış dil bilgisi kursları, IELTS rehberi, rol yapma senaryoları, kelime bilimi, fonemler, hikâyeler ve çerçeveler sunar.",
        "home_about_more": "Yapay zekâ nasıl çalışır?",
        "home_c1_t": "Gerçek Sohbetler",
        "home_c1_d": "TalkTastic ve Episoden'de dünyanın dört bir yanından öğrencilerle canlı konuş.",
        "home_c2_t": "Birebir Özel Dersler",
        "home_c2_d": "Kişiye özel IELTS, mülakat ve telaffuz koçluğu.",
        "home_c3_t": "Bizi Destekle",
        "home_c3_d": "Sunucuyu ayakta tutmamıza ve TalkVance'i büyütmemize destek ol.",
        "home_end_title": "Sesini bir üst seviyeye taşımaya hazır mısın?",
        "home_end_cta": "Ücretsiz Konuşmaya Başla",
        "choose_lang": "Dil Seçin",
        "phonemes_title": "Artikülasyon Yapay Zekâsıyla Her Sesi Ustalaş",
        "grammar_title": "Dil bilgisini konuşarak öğrenelim!",
        "grammar_sub": "Teoriyi konuşmaya dökmekte zorlanıyorsan en doğru yerdesin.",
        "roleplay_title": "Gerçek Hayat Diyaloglarını Sesli Pratik Yap",
        "frameworks_title": "Akıcı Konuşmak İçin Düşüncelerini Yapılandır",
        "stories_title": "Hikâye Tabanlı Fonemik Gölgeleme",
        "ielts_badge": "IELTS Speaking'i Yaparak Öğren",
        "ielts_sub": "IELTS Speaking'i sıfırdan öğren ve öğrendiklerini hemen konuşarak uygula.",
        "rc_sub": "Başkalarıyla konuş! Gerçek konuşmacılarla canlı pratik yap",
        "support_title": "Bizi destekle!",
        "support_sub": "TalkVance'in ücretsiz kalmasına ve büyümesine yardımcı ol",
        "arena_reference": "Referans",
        "vocab_eyebrow": "Kelime Edinimi Bilimi",
        "vocab_title": "Gerçekten Kalıcı Kelime Nasıl Öğrenilir?",
        "vocab_lead": "Hedef dildeki kelimeleri hatırlamakta ve anlamakta zorlanıyorsan bunları dene!",
        "vocab_pill_a": "A. Zipf Yasası",
        "vocab_pill_b": "B. Unutma Eğrisi ve SRS",
        "vocab_pill_c": "C. Aktif Hatırlama",
        "vocab_pill_d": "D. Anki ve Hazır Desteler",
        "vocab_part_a": "Bölüm A",
        "vocab_part_b": "Bölüm B",
        "vocab_part_c": "Bölüm C",
        "vocab_part_d": "Bölüm D",
        "vocab_a_h2": "Zipf Yasası: İlk 2.000 Kelime Neden En Önemlisidir?",
        "vocab_a_sub": "Her kelime aynı değerde değildir. Nadir kelimelerden önce en sık kullanılanlara odaklan.",
        "vocab_a_p1": "Dilbilimci George Zipf tarafından keşfedilen yasa, neredeyse her dilde en sık kullanılan küçük bir kelime grubunun günlük konuşmanın büyük bölümünü oluşturduğunu gösterir.",
        "vocab_a_b1": "En sık ~100 kelime günlük konuşma ve metinlerin yaklaşık %45-50'sini kapsar.",
        "vocab_a_b2": "İlk 1.000-2.000 kelime ailesi günlük konuşmaların %80-85'ini karşılar.",
        "vocab_a_b3": "Uzun kuyruk: On binlerce nadir kelime başlangıçta çok az konuşma getirisi sağlar.",
        "vocab_a_rule": "Pratik Kural: Her yeni dile frekans sıralı bir desteyle (İlk 1.000-2.000 kelime) başla.",
        "vocab_a_chart": "Zipf Yasası: Kelime Sıklığı ve Sıralaması",
        "vocab_b_h2": "Ebbinghaus Unutma Eğrisi ve Aralıklı Tekrar (SRS)",
        "vocab_b_sub": "Tam unutmak üzereyken tekrar etmezsen hafıza hızla zayıflar.",
        "vocab_b_p1": "1885'te Hermann Ebbinghaus, tekrar edilmeyen yeni kelimelerin birkaç gün içinde büyük ölçüde unutulduğunu kanıtladı.",
        "vocab_b_p2": "Aralıklı Tekrar (SRS), beynin bir kelimeyi tam unutmak üzere olduğu anda kısa bir tekrar planlar:",
        "vocab_b_b1": "1. Tekrar (1. Gün): Hafızayı neredeyse %100'e çıkarır.",
        "vocab_b_b2": "2. Tekrar (3-4. Gün) ve 3. Tekrar (7-10. Gün): Kelimeyi orta vadeli hafızaya taşır.",
        "vocab_b_b3": "4+ Tekrar (21. Gün -> 60. Gün -> Aylar): Kelimeyi uzun süreli hafızaya kilitler.",
        "vocab_b_rule": "Pratik Kural: Her gün 15 dakika çalışmak, pazar günü 3 saat ezber yapmaktan kat kat etkilidir.",
        "vocab_b_chart": "Hafıza Tutma: Tekrarsız ve Aralıklı Tekrar",
        "vocab_c_h2": "Aktif Hatırlama: Listeye Bakmak Yerine Zihinden Çağırma",
        "vocab_c_sub": "Tekrar tekrar okumak kolay hissettirir ama konuşma yollarını asıl güçlendiren aktif hatırlamadır.",
        "vocab_c_p1": "Aktif hatırlama, notları kapatıp cevaba bakmadan önce kelimeyi kendi hafızandan çağırmaktır.",
        "vocab_c_p2": "Canlı konuşma saf aktif hatırlamadır. Bir kelimeyi hatırlayıp sesli söylediğin her an o sinir yolu güçlenir.",
        "vocab_c_low": "Düşük Kalıcılık",
        "vocab_c_low_h": "Pasif Okuma",
        "vocab_c_low_p": "Listelerin altını çizmek veya cevabı açık kartlara göz gezdirmek.",
        "vocab_c_high": "Yüksek Kalıcılık",
        "vocab_c_high_h": "Aktif Hatırlama + Ses",
        "vocab_c_high_p": "Sadece ipucunu görüp kelimeyi hafızadan bulmak, cümle içinde sesli söylemek ve sonra kontrol etmek.",
        "vocab_d_h2": "Anki Kartları ve Paylaşılan Desteleri Kullanma",
        "vocab_d_sub": "Zipf Yasası, SRS ve Aktif Hatırlamayı ücretsiz bir uygulamada birleştir.",
        "vocab_d_p1": "Anki, Windows, macOS, Linux, AnkiDroid ve Web'de çalışan en güçlü aralıklı tekrar kart uygulamasıdır.",
        "vocab_d_dl": "Anki'yi İndir (Resmî) ->",
        "vocab_d_decks": "AnkiWeb Destelerini Keşfet ->",
        "vocab_d_tut": "Adım Adım Rehber: Anki Desteleri Nasıl İndirilir ve Kullanılır?",
        "vocab_s1_h": "Anki'yi kur ve ücretsiz senkronizasyon hesabı aç",
        "vocab_s1_p": "apps.ankiweb.net adresinden Anki'yi indir (Android için AnkiDroid) ve ankiweb.net'te ücretsiz hesap aç.",
        "vocab_s2_h": "Yüksek frekanslı bir deste bul",
        "vocab_s2_p": "ankiweb.net/shared/decks sayfasında hedef dilin + 'frequency' veya 'Core 2000' diye ara.",
        "vocab_s3_h": ".apkg dosyasını indir ve içe aktar",
        "vocab_s3_p": "Sayfanın altından Download'a tıkla ve .apkg dosyasını Anki'de Dosya -> İçe Aktar ile aç.",
        "vocab_s4_h": "Sürdürülebilir günlük ayarlar yap",
        "vocab_s4_p": "Günde 10-20 yeni kart, maksimum 9999 tekrar belirle ve FSRS algoritmasını aç.",
        "vocab_s5_h": "Her kartı sesli oku ve TalkVance'te kullan",
        "vocab_s5_p": "Cevabı açmadan önce kelimeyi ve örnek cümleyi sesli söyle, ardından Dil Bilgisi, Rol Yapma veya IELTS'te pratik yap."
    }
};

    const UI_PHRASES = {
    "Easy": {
        "id": "Mudah",
        "az": "Asan",
        "es": "Fácil",
        "it": "Facile",
        "fr": "Facile",
        "ja": "初級",
        "ko": "쉬움",
        "de": "Leicht"
    },
    "Medium": {
        "id": "Sedang",
        "az": "Orta",
        "es": "Medio",
        "it": "Medio",
        "fr": "Moyen",
        "ja": "中級",
        "ko": "보통",
        "de": "Mittel"
    },
    "Hard": {
        "id": "Sulit",
        "az": "Çətin",
        "es": "Difícil",
        "it": "Difficile",
        "fr": "Difficile",
        "ja": "上級",
        "ko": "어려움",
        "de": "Schwer"
    },
    "Reference": {
        "id": "Referensi",
        "az": "Nümunə Səs",
        "es": "Referencia",
        "it": "Riferimento",
        "fr": "Référence",
        "ja": "お手本音声",
        "ko": "표준 발음",
        "de": "Referenz"
    },
    "Record": {
        "id": "Rekam",
        "az": "Səs Yaz",
        "es": "Grabar",
        "it": "Registra",
        "fr": "Enregistrer",
        "ja": "録音",
        "ko": "녹음",
        "de": "Aufnehmen"
    },
    "Next": {
        "id": "Berikutnya",
        "az": "Növbəti",
        "es": "Siguiente",
        "it": "Avanti",
        "fr": "Suivant",
        "ja": "次へ",
        "ko": "다음",
        "de": "Weiter"
    },
    "Next Phrase": {
        "id": "Kalimat Berikutnya",
        "az": "Növbəti Cümlə",
        "es": "Siguiente Frase",
        "it": "Frase Successiva",
        "fr": "Phrase Suivante",
        "ja": "次のフレーズ",
        "ko": "다음 문장",
        "de": "Nächster Satz"
    },
    "Edit": {
        "id": "Ubah",
        "az": "Düzəlt",
        "es": "Editar",
        "it": "Modifica",
        "fr": "Modifier",
        "ja": "編集",
        "ko": "편집",
        "de": "Bearbeiten"
    },
    "Save": {
        "id": "Simpan",
        "az": "Saxla",
        "es": "Guardar",
        "it": "Salva",
        "fr": "Enregistrer",
        "ja": "保存",
        "ko": "저장",
        "de": "Speichern"
    },
    "Cancel": {
        "id": "Batal",
        "az": "Ləğv et",
        "es": "Cancelar",
        "it": "Annulla",
        "fr": "Annuler",
        "ja": "キャンセル",
        "ko": "취소",
        "de": "Abbrechen"
    },
    "Listen": {
        "id": "Dengarkan",
        "az": "Dinlə",
        "es": "Escuchar",
        "it": "Ascolta",
        "fr": "Écouter",
        "ja": "聞く",
        "ko": "듣기",
        "de": "Anhören"
    },
    "Replay": {
        "id": "Putar Ulang",
        "az": "Təkrar Dinlə",
        "es": "Repetir",
        "it": "Riascolta",
        "fr": "Réécouter",
        "ja": "もう一度",
        "ko": "다시 듣기",
        "de": "Wiederholen"
    },
    "Close": {
        "id": "Tutup",
        "az": "Bağla",
        "es": "Cerrar",
        "it": "Chiudi",
        "fr": "Fermer",
        "ja": "閉じる",
        "ko": "닫기",
        "de": "Schließen"
    },
    "My schedule": {
        "id": "Jadwal saya",
        "az": "Mənim cədvəlim",
        "es": "Mi horario",
        "it": "Il mio calendario",
        "fr": "Mon emploi du temps",
        "ja": "スケジュール",
        "ko": "내 일정",
        "de": "Mein Zeitplan"
    },
    "Back to Languages": {
        "id": "Kembali ke Bahasa",
        "az": "Dillərə Qayıt",
        "es": "Volver a Idiomas",
        "it": "Torna alle Lingue",
        "fr": "Retour aux Langues",
        "ja": "言語一覧へ",
        "ko": "언어 목록으로",
        "de": "Zurück zu Sprachen"
    },
    "Showing Sounds": {
        "id": "Menampilkan Bunyi",
        "az": "Göstərilən Səslər",
        "es": "Mostrando Sonidos",
        "it": "Suoni Visualizzati",
        "fr": "Sons Affichés",
        "ja": "表示中の音素",
        "ko": "표시 중인 음소",
        "de": "Angezeigte Laute"
    },
    "Tricky": {
        "id": "Sulit",
        "az": "Çətin",
        "es": "Difícil",
        "it": "Difficile",
        "fr": "Difficile",
        "ja": "難音",
        "ko": "주의음",
        "de": "Knifflig"
    },
    "Vowel": {
        "id": "Vokal",
        "az": "Sait",
        "es": "Vocal",
        "it": "Vocale",
        "fr": "Voyelle",
        "ja": "母音",
        "ko": "모음",
        "de": "Vokal"
    },
    "Consonant": {
        "id": "Konsonan",
        "az": "Samit",
        "es": "Consonante",
        "it": "Consonante",
        "fr": "Consonne",
        "ja": "子音",
        "ko": "자음",
        "de": "Konsonant"
    },
    "Diphthong": {
        "id": "Diftong",
        "az": "Diftonq",
        "es": "Diptongo",
        "it": "Dittongo",
        "fr": "Diphtongue",
        "ja": "二重母音",
        "ko": "이중모음",
        "de": "Diphthong"
    },
    "Special": {
        "id": "Khusus",
        "az": "Xüsusi",
        "es": "Especial",
        "it": "Speciale",
        "fr": "Spécial",
        "ja": "特殊",
        "ko": "특수",
        "de": "Spezial"
    },
    "How to pronounce": {
        "id": "Cara melafalkan",
        "az": "Necə tələffüz etməli",
        "es": "Cómo pronunciar",
        "it": "Come pronunciare",
        "fr": "Comment prononcer",
        "ja": "発音方法",
        "ko": "발음 방법",
        "de": "So spricht man es aus"
    },
    "How to Pronounce": {
        "id": "Cara Melafalkan",
        "az": "Necə Tələffüz Etməli",
        "es": "Cómo Pronunciar",
        "it": "Come Pronunciare",
        "fr": "Comment Prononcer",
        "ja": "発音ガイド",
        "ko": "발음 가이드",
        "de": "Aussprache-Guide"
    },
    "English Phonemes": {
        "id": "Fonem Bahasa Inggris",
        "az": "İngilis Fonemləri",
        "es": "Fonemas de Inglés",
        "it": "Fonemi Inglesi",
        "fr": "Phonèmes Anglais",
        "ja": "英語の音素",
        "ko": "영어 음소",
        "de": "Englische Phoneme"
    },
    "Alphabets": {
        "id": "Alfabet",
        "az": "Əlifbalar",
        "es": "Alfabetos",
        "it": "Alfabeti",
        "fr": "Alphabets",
        "ja": "文字・アルファベット",
        "ko": "알파벳·문자",
        "de": "Alphabete"
    },
    "All Sounds": {
        "id": "Semua Bunyi",
        "az": "Bütün Səslər",
        "es": "Todos los Sonidos",
        "it": "Tutti i Suoni",
        "fr": "Tous les Sons",
        "ja": "すべての音",
        "ko": "모든 소리",
        "de": "Alle Laute"
    },
    "Difficult / Tricky": {
        "id": "Bunyi Sulit",
        "az": "Çətin Səslər",
        "es": "Sonidos Difíciles",
        "it": "Suoni Difficili",
        "fr": "Sons Difficiles",
        "ja": "難しい音",
        "ko": "어려운 소리",
        "de": "Schwierige Laute"
    },
    "All Levels": {
        "id": "Semua Level",
        "az": "Bütün Səviyyələr",
        "es": "Todos los Niveles",
        "it": "Tutti i Livelli",
        "fr": "Tous les Niveaux",
        "ja": "全レベル",
        "ko": "모든 레벨",
        "de": "Alle Stufen"
    },
    "Start Roleplay →": {
        "id": "Mulai Roleplay →",
        "az": "Rol Oyununa Başla →",
        "es": "Iniciar Roleplay →",
        "it": "Inizia Roleplay →",
        "fr": "Lancer le Jeu de Rôle →",
        "ja": "ロールプレイ開始 →",
        "ko": "롤플레이 시작 →",
        "de": "Rollenspiel starten →"
    },
    "Roll Prompt": {
        "id": "Acak Topik",
        "az": "Yeni Sual Seç",
        "es": "Nuevo Tema",
        "it": "Cambia Traccia",
        "fr": "Nouveau Sujet",
        "ja": "お題を変更",
        "ko": "주제 바꾸기",
        "de": "Neues Thema"
    },
    "Structure Score": {
        "id": "Skor Struktur",
        "az": "Struktur Balı",
        "es": "Puntuación de Estructura",
        "it": "Punteggio Struttura",
        "fr": "Score de Structure",
        "ja": "構成スコア",
        "ko": "구조 점수",
        "de": "Struktur-Score"
    },
    "Words Per Minute": {
        "id": "Kata per Menit",
        "az": "Dəqiqədə Söz",
        "es": "Palabras por Minuto",
        "it": "Parole al Minuto",
        "fr": "Mots par Minute",
        "ja": "1分あたりの語数",
        "ko": "분당 단어 수",
        "de": "Wörter pro Minute"
    },
    "Filler Words": {
        "id": "Kata Pengisi",
        "az": "Parazit Sözlər",
        "es": "Muletillas",
        "it": "Riempitivi",
        "fr": "Mots de Remplissage",
        "ja": "フィラー語",
        "ko": "추임새",
        "de": "Füllwörter"
    },
    "Copy Transcript": {
        "id": "Salin Transkrip",
        "az": "Mətni Kopyala",
        "es": "Copiar Transcripción",
        "it": "Copia Trascrizione",
        "fr": "Copier la Transcription",
        "ja": "文字起こしをコピー",
        "ko": "스크립트 복사",
        "de": "Transkript kopieren"
    },
    "Replay Recording": {
        "id": "Putar Rekaman",
        "az": "Səsi Təkrar Dinlə",
        "es": "Reproducir Grabación",
        "it": "Riascolta Registrazione",
        "fr": "Réécouter l'Enregistrement",
        "ja": "録音を再生",
        "ko": "녹음 다시 듣기",
        "de": "Aufnahme abspielen"
    },
    "Choose Another Mock Test": {
        "id": "Pilih Tes Simulasi Lain",
        "az": "Başqa Sınaq İmtahanı Seç",
        "es": "Elegir Otro Simulacro",
        "it": "Scegli un Altro Mock",
        "fr": "Choisir un Autre Examen Blanc",
        "ja": "別の模試を選ぶ",
        "ko": "다른 모의고사 선택",
        "de": "Anderen Probetest wählen"
    },
    "Hear Question": {
        "id": "Dengar Pertanyaan",
        "az": "Sualı Dinlə",
        "es": "Escuchar Pregunta",
        "it": "Ascolta Domanda",
        "fr": "Écouter la Question",
        "ja": "質問を聞く",
        "ko": "질문 듣기",
        "de": "Frage anhören"
    },
    "Shadow / Listen": {
        "id": "Dengar & Tiru",
        "az": "Dinlə və Təkrarla",
        "es": "Escuchar y Repetir",
        "it": "Ascolta e Ripeti",
        "fr": "Écouter & Répéter",
        "ja": "聞いてシャドーイング",
        "ko": "듣고 따라하기",
        "de": "Anhören & Nachsprechen"
    },
    "About TalkVance": {
        "id": "Tentang TalkVance",
        "az": "TalkVance Haqqında",
        "es": "Acerca de TalkVance",
        "it": "Chi siamo",
        "fr": "À propos de TalkVance",
        "ja": "TalkVanceについて",
        "ko": "TalkVance 소개",
        "de": "Über TalkVance"
    },
    "Mission & Approach": {
        "id": "Misi & Pendekatan",
        "az": "Missiya və Yanaşma",
        "es": "Misión y Enfoque",
        "it": "Missione e Metodo",
        "fr": "Mission & Approche",
        "ja": "ミッションと手法",
        "ko": "미션 및 접근법",
        "de": "Mission & Ansatz"
    },
    "Connect & Legal": {
        "id": "Kontak & Legal",
        "az": "Əlaqə və Hüquqi",
        "es": "Contacto y Legal",
        "it": "Contatti e Note Legali",
        "fr": "Contact & Mentions",
        "ja": "リンクと法務",
        "ko": "연결 및 법적 고지",
        "de": "Kontakt & Rechtliches"
    },
    "Privacy Policy": {
        "id": "Kebijakan Privasi",
        "az": "Məxfilik Siyasəti",
        "es": "Política de Privacidad",
        "it": "Informativa Privacy",
        "fr": "Politique de Confidentialité",
        "ja": "プライバシーポリシー",
        "ko": "개인정보 처리방침",
        "de": "Datenschutz"
    },
    "Trademarks & References": {
        "id": "Merek Dagang & Referensi",
        "az": "Ticarət Nişanları və Mənbələr",
        "es": "Marcas y Referencias",
        "it": "Marchi e Riferimenti",
        "fr": "Marques & Références",
        "ja": "商標・参考文献",
        "ko": "상표 및 출처",
        "de": "Marken & Quellen"
    },
    "Open on YouTube →": {
        "id": "Buka di YouTube →",
        "az": "YouTube-da Aç →",
        "es": "Abrir en YouTube →",
        "it": "Apri su YouTube →",
        "fr": "Ouvrir sur YouTube →",
        "ja": "YouTubeで開く →",
        "ko": "YouTube에서 열기 →",
        "de": "Auf YouTube öffnen →"
    },
    "Open on YouTube": {
        "id": "Buka di YouTube",
        "az": "YouTube-da Aç",
        "es": "Abrir en YouTube",
        "it": "Apri su YouTube",
        "fr": "Ouvrir sur YouTube",
        "ja": "YouTubeで開く",
        "ko": "YouTube에서 열기",
        "de": "Auf YouTube öffnen"
    }
};

    const NAV_HREF_KEY = {
        '/': 'nav_home',
        '/home': 'nav_home',
        '/speaking': 'nav_speaking',
        '/arena': 'nav_speaking_acc',
        '/phonics': 'nav_phonemes',
        '/grammar': 'nav_grammar',
        '/vocabulary': 'nav_vocabulary',
        '/conversations': 'nav_roleplay',
        '/frameworks': 'nav_frameworks',
        '/stories': 'nav_stories',
        '/ielts': 'nav_ielts',
    };

    const GRAMMAR_EXEMPT_SELECTOR = '#grammarLessonView, #grammarExamView, #gmModulesStage, #gmLevelBento, #gmEnTrackStage, [data-i18n-exempt], code, pre, .phoneme-ipa-badge, #original_script, #ipa_script';

    function isGrammarExempt(el) {
        return Boolean(el && el.closest && el.closest(GRAMMAR_EXEMPT_SELECTOR));
    }

    function getLang() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved && DICT[saved]) return saved;
        } catch (e) {}
        return 'en';
    }

    function t(key) {
        const lang = getLang();
        return (DICT[lang] && DICT[lang][key]) || DICT.en[key] || '';
    }

    function translateUiPhrases(lang) {
        const selector = 'button, a, label, span, h1, h2, h3, h4, strong, th, .ph-leg-item, .ph-cue-text, .articulatory-label, .vocab-cmp-tag';
        document.querySelectorAll(selector).forEach(el => {
            if (isGrammarExempt(el) || el.hasAttribute('data-i18n')) return;
            // Only translate leaf-like elements (no nested complex blocks)
            if (el.children.length > 1) return;
            if (el.children.length === 1 && el.children[0].tagName !== 'I') return;
            const textNodes = Array.from(el.childNodes).filter(n => n.nodeType === 3 && n.nodeValue && n.nodeValue.trim());
            if (textNodes.length !== 1) return;
            const tn = textNodes[0];
            if (!el.dataset.tvOrig) {
                const raw = tn.nodeValue.trim();
                if (UI_PHRASES[raw]) {
                    el.dataset.tvOrig = raw;
                } else {
                    return;
                }
            }
            const orig = el.dataset.tvOrig;
            const pack = UI_PHRASES[orig];
            if (!pack) return;
            const nextTxt = lang === 'en' ? orig : (pack[lang] || orig);
            if (tn.nodeValue.trim() !== nextTxt) {
                tn.nodeValue = tn.nodeValue.replace(tn.nodeValue.trim(), nextTxt);
            }
        });
    }

    async function translatePhonemeExplanation(el, targetLang) {
        if (!el) return;
        if (!el.dataset.tvOrigDesc) {
            el.dataset.tvOrigDesc = el.textContent.trim();
        }
        const orig = el.dataset.tvOrigDesc;
        if (!orig) return;
        if (targetLang === 'en') {
            el.textContent = orig;
            return;
        }
        const cacheKey = `${PH_CACHE_PREFIX}${targetLang}_${orig.slice(0, 48)}`;
        try {
            const cached = localStorage.getItem(cacheKey);
            if (cached) {
                el.textContent = cached;
                return;
            }
        } catch (e) {}
        if (navigator.onLine === false) return;
        const isNetlify = typeof window.TalkVanceEngine !== 'undefined';
        try {
            const res = await fetch(isNetlify ? '/api/translate' : '/translate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: orig, target_lang: targetLang, source_lang: 'auto' }),
            });
            if (!res.ok) return;
            const data = await res.json();
            const translated = String(data.translated_text || data.translation || '').trim();
            if (translated && getLang() === targetLang) {
                el.textContent = translated;
                try { localStorage.setItem(cacheKey, translated); } catch (e) {}
            }
        } catch (e) {}
    }

    function syncOpenPhonemeExplanations(lang) {
        if (!window.location.pathname.startsWith('/phonics')) return;
        document.querySelectorAll('.phoneme-card.is-open .articulatory-desc').forEach(el => {
            translatePhonemeExplanation(el, lang);
        });
        // Restore English on closed cards when returning to EN
        if (lang === 'en') {
            document.querySelectorAll('.phoneme-card .articulatory-desc').forEach(el => {
                if (el.dataset.tvOrigDesc) el.textContent = el.dataset.tvOrigDesc;
            });
        }
    }

    let applyingLock = false;

    function applyTranslations() {
        if (applyingLock) return;
        applyingLock = true;
        try {
            const lang = getLang();
            const d = DICT[lang] || DICT.en;
            document.documentElement.setAttribute('lang', lang);

            // 1. Explicit data-i18n elements (never inside exempt Grammar lessons)
            document.querySelectorAll('[data-i18n]').forEach(el => {
                if (isGrammarExempt(el)) return;
                const k = el.getAttribute('data-i18n');
                if (k && d[k]) el.textContent = d[k];
            });

            // 2. Desktop & mobile navbar links by href
            document.querySelectorAll('.main-navbar a.nav-tab, .main-navbar a.nav-more-item, .mobile-nav-drawer a.mobile-drawer-item').forEach(a => {
                const href = a.getAttribute('href');
                const key = NAV_HREF_KEY[href];
                if (!key || !d[key]) return;
                const spans = a.querySelectorAll('span');
                if (spans.length) spans[spans.length - 1].textContent = d[key];
            });

            // 3. Speaking & More dropdown buttons + menu items + mobile modal buttons
            document.querySelectorAll('.nav-speaking-btn .nav-speaking-lbl').forEach(sp => { sp.textContent = d.nav_speaking; });
            document.querySelectorAll('.nav-more-only-btn .nav-more-lbl').forEach(sp => { sp.textContent = d.nav_more; });
            document.querySelectorAll('button[onclick*="openRealConvModal"]').forEach(btn => {
                if (btn.classList.contains('nav-more-item') || btn.classList.contains('mobile-drawer-item')) {
                    const spans = btn.querySelectorAll('span');
                    if (spans.length) spans[spans.length - 1].textContent = d.nav_real_conv;
                }
            });
            document.querySelectorAll('button[onclick*="openPrivateCourseModal"]').forEach(btn => {
                if (btn.classList.contains('nav-more-item') || btn.classList.contains('mobile-drawer-item')) {
                    const spans = btn.querySelectorAll('span');
                    if (spans.length) spans[spans.length - 1].textContent = d.nav_private;
                }
            });
            document.querySelectorAll('button[onclick*="openSupportUsModal"]').forEach(btn => {
                if (btn.classList.contains('nav-more-item') || btn.classList.contains('mobile-drawer-item')) {
                    const spans = btn.querySelectorAll('span');
                    if (spans.length) spans[spans.length - 1].textContent = d.nav_support;
                }
            });

            // 4. Mobile menu FAB & Theme toggle label
            const fabLbl = document.querySelector('#mobileMenuBtn .mobile-menu-lbl');
            if (fabLbl) {
                fabLbl.textContent = d.nav_menu;
            } else {
                const fabSpans = Array.from(document.querySelectorAll('#mobileMenuBtn > span')).filter(sp => !sp.querySelector('svg') && !sp.classList.contains('hamburger-icon'));
                if (fabSpans.length) fabSpans[fabSpans.length - 1].textContent = d.nav_menu;
            }
            const themeLbl = document.getElementById('themeToggleLabel');
            if (themeLbl) {
                const isDark = (document.documentElement.getAttribute('data-theme') || 'light') === 'dark';
                themeLbl.textContent = isDark ? d.theme_dark : d.theme_light;
            }

            // 5. Studio page hero titles & stage headings
            const path = window.location.pathname;
            if (path.startsWith('/phonics')) {
                const h1 = document.querySelector('.phonics-title, h1');
                if (h1) h1.textContent = d.phonemes_title;
            } else if (path.startsWith('/grammar')) {
                const h1 = document.querySelector('.gm-hero-title');
                const sub = document.querySelector('.gm-hero-sub');
                const st1 = document.querySelector('#gmLangStage .gm-stage-title');
                if (h1) h1.textContent = d.grammar_title;
                if (sub) sub.textContent = d.grammar_sub;
                if (st1) st1.textContent = d.choose_lang;
            } else if (path.startsWith('/conversations')) {
                const h1 = document.querySelector('.gm-hero-title');
                if (h1) h1.textContent = d.roleplay_title;
            } else if (path.startsWith('/frameworks')) {
                const h1 = document.querySelector('.framework-title, .fw-title, h1');
                if (h1) h1.textContent = d.frameworks_title;
            } else if (path.startsWith('/stories')) {
                const h1 = document.querySelector('.story-title');
                const st1 = document.querySelector('#storyLangStage .gm-stage-title');
                if (h1) h1.textContent = d.stories_title;
                if (st1) st1.textContent = d.choose_lang;
            } else if (path.startsWith('/ielts')) {
                const sub = document.querySelector('#ieltsHubHero .gm-hero-sub');
                if (sub) sub.textContent = d.ielts_sub;
            }

            // 6. Full UI control/switch/label sweep (strictly exempting Grammar lessons!)
            translateUiPhrases(lang);
            syncOpenPhonemeExplanations(lang);

            // 7. Update switcher buttons in Desktop More menu & Mobile Drawer
            const curMeta = UI_LANGUAGES.find(x => x.code === lang) || UI_LANGUAGES[0];
            const btnFlag = document.getElementById('tvSiteLangFlag');
            const btnCode = document.getElementById('tvSiteLangCode');
            if (btnFlag) btnFlag.innerHTML = MINI_FLAGS[curMeta.code] || MINI_FLAGS.en;
            if (btnCode) btnCode.textContent = curMeta.short;
            const moreFlag = document.getElementById('tvMoreLangFlag');
            const moreCode = document.getElementById('tvMoreLangCode');
            if (moreFlag) moreFlag.innerHTML = MINI_FLAGS[curMeta.code] || MINI_FLAGS.en;
            if (moreCode) moreCode.textContent = curMeta.short;

            document.querySelectorAll('.tv-site-lang-opt, .tv-lang-choice-btn').forEach(opt => {
                opt.classList.toggle('active', opt.getAttribute('data-lang') === lang);
            });
        } finally {
            applyingLock = false;
        }
    }

    function setLang(code) {
        if (!DICT[code]) return;
        try { localStorage.setItem(STORAGE_KEY, code); } catch (e) {}
        closeSiteLangMenu();
        applyTranslations();
        if (global.TalkVanceMascots && typeof global.TalkVanceMascots.hydrateStaticBanners === 'function') {
            global.TalkVanceMascots.hydrateStaticBanners(true);
        }
    }

    function closeSiteLangMenu() {
        const menu = document.getElementById('tvSiteLangMenu');
        const btn = document.getElementById('tvSiteLangBtn');
        if (menu) menu.classList.add('hidden');
        if (btn) btn.setAttribute('aria-expanded', 'false');
        const mGrid = document.getElementById('tvMoreLangGrid');
        const mBtn = document.getElementById('tvMoreLangBtn');
        if (mGrid) mGrid.classList.add('hidden');
        if (mBtn) mBtn.setAttribute('aria-expanded', 'false');
    }

    function toggleSiteLangMenu() {
        const grid = document.getElementById('tvMoreLangGrid');
        const btn = document.getElementById('tvMoreLangBtn');
        if (!grid) return;
        const willOpen = grid.classList.contains('hidden');
        grid.classList.toggle('hidden', !willOpen);
        if (btn) btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    }

    function mountSiteLangSwitcher() {
        const cur = UI_LANGUAGES.find(x => x.code === getLang()) || UI_LANGUAGES[0];

        // 1. Desktop "More" dropdown settings (Appearance + Language with flags)
        const moreMenu = document.querySelector('.nav-more-wrap:not(.nav-speaking-wrap) .nav-more-menu');
        if (moreMenu && !document.getElementById('tvMoreSettingsBlock')) {
            const block = document.createElement('div');
            block.id = 'tvMoreSettingsBlock';
            block.className = 'tv-more-settings-block';
            block.innerHTML = `
                <div class="tv-more-divider"></div>
                <button type="button" id="tvMoreThemeBtn" class="nav-more-item tv-more-theme-btn" role="menuitem">
                    <span class="tv-more-theme-ico">${SUN_SVG}</span>
                    <span class="tv-more-theme-lbl">Light Mode</span>
                    <span class="tv-theme-pill-indicator" aria-hidden="true"><span class="tv-theme-pill-dot"></span></span>
                </button>
                <div class="tv-more-lang-wrap">
                    <button type="button" id="tvMoreLangBtn" class="nav-more-item tv-more-lang-btn" aria-expanded="false">
                        <span id="tvMoreLangFlag" class="tv-mini-flag">${MINI_FLAGS[cur.code] || MINI_FLAGS.en}</span>
                        <span data-i18n="site_lang">Language</span>
                        <span id="tvMoreLangCode" class="tv-more-lang-code">${cur.short}</span>
                        <svg class="tv-ico tv-more-lang-chev" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
                    </button>
                    <div id="tvMoreLangGrid" class="tv-more-lang-grid hidden">
                        ${UI_LANGUAGES.map(l => `
                            <button type="button" class="tv-lang-choice-btn ${l.code === cur.code ? 'active' : ''}" data-lang="${l.code}" title="${l.label}">
                                <span class="tv-mini-flag">${MINI_FLAGS[l.code] || ''}</span>
                                <span>${l.short}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>
            `;
            moreMenu.appendChild(block);

            block.querySelector('#tvMoreThemeBtn')?.addEventListener('click', (e) => {
                e.stopPropagation();
                runCelestialThemeToggle();
            });
            block.querySelector('#tvMoreLangBtn')?.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleSiteLangMenu();
            });
            block.querySelectorAll('.tv-lang-choice-btn').forEach(opt => {
                opt.addEventListener('click', (e) => {
                    e.stopPropagation();
                    setLang(opt.getAttribute('data-lang'));
                });
            });
        }

        // 2. Mobile Hamburger Drawer settings (Light/Dark Mode + Language with flags)
        const drawer = document.getElementById('mobileNavDrawer');
        if (drawer && !document.getElementById('tvMobileSettingsBlock')) {
            const sec = document.createElement('div');
            sec.id = 'tvMobileSettingsBlock';
            sec.className = 'tv-drawer-settings';
            sec.innerHTML = `
                <button type="button" id="tvDrawerThemeBtn" class="tv-drawer-theme-btn">
                    <span class="tv-drawer-theme-left">
                        <span class="tv-drawer-theme-ico">${SUN_SVG}</span>
                        <span class="tv-drawer-theme-lbl">Light Mode</span>
                    </span>
                    <span class="tv-theme-pill-indicator" aria-hidden="true"><span class="tv-theme-pill-dot"></span></span>
                </button>
                <div class="tv-drawer-lang-section">
                    <div class="tv-drawer-lang-head" data-i18n="site_lang">Website Language</div>
                    <div id="tvDrawerLangGrid" class="tv-drawer-lang-grid">
                        ${UI_LANGUAGES.map(l => `
                            <button type="button" class="tv-lang-choice-btn ${l.code === cur.code ? 'active' : ''}" data-lang="${l.code}">
                                <span class="tv-mini-flag">${MINI_FLAGS[l.code] || ''}</span>
                                <span>${l.label}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>
            `;
            drawer.appendChild(sec);

            sec.querySelector('#tvDrawerThemeBtn')?.addEventListener('click', () => {
                runCelestialThemeToggle();
            });
            sec.querySelectorAll('.tv-lang-choice-btn').forEach(opt => {
                opt.addEventListener('click', () => {
                    setLang(opt.getAttribute('data-lang'));
                });
            });
        }
    }

    document.addEventListener('click', (e) => {
        if (!e.target || !e.target.closest || !e.target.closest('#tvSiteLangWrap')) {
            closeSiteLangMenu();
        }
        // Translate newly opened phoneme explanation card immediately in chosen Site Language
        const phCard = e.target && e.target.closest && e.target.closest('.phoneme-card');
        if (phCard) {
            setTimeout(() => syncOpenPhonemeExplanations(getLang()), 40);
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeSiteLangMenu();
    });

    // Observe dynamic DOM renders (modals, phoneme cards, roleplay cards, IELTS tabs) - exempting Grammar lessons
    let obsTimer = null;
    function startDynamicObserver() {
        if (typeof MutationObserver === 'undefined' || !document.body) return;
        const obs = new MutationObserver((mutations) => {
            if (applyingLock || getLang() === 'en') return;
            const relevant = mutations.some(m => m.addedNodes && m.addedNodes.length > 0 && !isGrammarExempt(m.target));
            if (!relevant) return;
            if (obsTimer) clearTimeout(obsTimer);
            obsTimer = setTimeout(() => applyTranslations(), 80);
        });
        obs.observe(document.body, { childList: true, subtree: true });
    }

    // =========================================================================
    // Option B: Celestial Sun / Moon Header Button + Daylight-Cycle Transition
    // =========================================================================
    const SUN_SVG = `<svg viewBox="0 0 36 36" width="24" height="24" aria-hidden="true">
        <defs><radialGradient id="tvSunG" cx="38%" cy="34%" r="65%"><stop offset="0%" stop-color="#fff7ae"/><stop offset="55%" stop-color="#facc15"/><stop offset="100%" stop-color="#f59e0b"/></radialGradient></defs>
        <g stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round">
            <line x1="18" y1="2.5" x2="18" y2="6.2"/><line x1="18" y1="29.8" x2="18" y2="33.5"/>
            <line x1="2.5" y1="18" x2="6.2" y2="18"/><line x1="29.8" y1="18" x2="33.5" y2="18"/>
            <line x1="7.1" y1="7.1" x2="9.7" y2="9.7"/><line x1="26.3" y1="26.3" x2="28.9" y2="28.9"/>
            <line x1="28.9" y1="7.1" x2="26.3" y2="9.7"/><line x1="9.7" y1="26.3" x2="7.1" y2="28.9"/>
        </g>
        <circle cx="18" cy="18" r="8.4" fill="url(#tvSunG)"/>
    </svg>`;

    const MOON_SVG = `<svg viewBox="0 0 36 36" width="24" height="24" aria-hidden="true">
        <defs><linearGradient id="tvMoonG" x1="20%" y1="10%" x2="85%" y2="90%"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs>
        <path d="M24.2 21.8A10.2 10.2 0 0 1 12.6 8.3a10.6 10.6 0 1 0 14.8 14.1c-1 .4-2.1.6-3.2-.6z" fill="url(#tvMoonG)"/>
        <circle cx="25.5" cy="9.5" r="1.4" fill="#fef9c3"/><circle cx="29" cy="14.5" r="1" fill="#fde047"/>
    </svg>`;

    const SKY_SUN_SVG = `<svg viewBox="0 0 80 80" width="76" height="76" aria-hidden="true">
        <defs><radialGradient id="tvSkySun" cx="38%" cy="34%" r="65%"><stop offset="0%" stop-color="#fffbeb"/><stop offset="48%" stop-color="#fde047"/><stop offset="100%" stop-color="#f59e0b"/></radialGradient></defs>
        <circle cx="40" cy="40" r="24" fill="url(#tvSkySun)"/>
    </svg>`;

    const SKY_MOON_SVG = `<svg viewBox="0 0 80 80" width="74" height="74" aria-hidden="true">
        <defs><linearGradient id="tvSkyMoon" x1="15%" y1="10%" x2="85%" y2="90%"><stop offset="0%" stop-color="#fef9c3"/><stop offset="60%" stop-color="#facc15"/><stop offset="100%" stop-color="#eab308"/></linearGradient></defs>
        <path d="M53 47A23 23 0 0 1 26 17a24 24 0 1 0 34 32c-2.2 1-4.8.6-7-2z" fill="url(#tvSkyMoon)"/>
    </svg>`;

    let themeCycleLock = false;
    let origToggleTheme = null;

    function syncThemeLogosAndButton(theme) {
        const isDark = theme === 'dark';
        const btn = document.getElementById('themeToggleBtn');
        if (btn) {
            btn.classList.toggle('dark-active', isDark);
            btn.setAttribute('aria-label', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
            btn.setAttribute('title', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
        }
        const moreThemeBtn = document.getElementById('tvMoreThemeBtn');
        if (moreThemeBtn) {
            moreThemeBtn.classList.toggle('dark-active', isDark);
            const ico = moreThemeBtn.querySelector('.tv-more-theme-ico');
            const lbl = moreThemeBtn.querySelector('.tv-more-theme-lbl');
            if (ico) ico.innerHTML = isDark ? MOON_SVG : SUN_SVG;
            if (lbl) lbl.textContent = isDark ? 'Dark Mode' : 'Light Mode';
        }
        const drawerThemeBtn = document.getElementById('tvDrawerThemeBtn');
        if (drawerThemeBtn) {
            drawerThemeBtn.classList.toggle('dark-active', isDark);
            const ico = drawerThemeBtn.querySelector('.tv-drawer-theme-ico');
            const lbl = drawerThemeBtn.querySelector('.tv-drawer-theme-lbl');
            if (ico) ico.innerHTML = isDark ? MOON_SVG : SUN_SVG;
            if (lbl) lbl.textContent = isDark ? 'Dark Mode' : 'Light Mode';
        }
        document.querySelectorAll('img[data-light-src][data-dark-src]').forEach(img => {
            img.src = isDark ? img.getAttribute('data-dark-src') : img.getAttribute('data-light-src');
        });
        // Keep known brand/ielts dark/light images synced across all pages
        document.querySelectorAll('img').forEach(img => {
            const src = img.getAttribute('src') || '';
            if (src.includes('talkvance_logo_v2')) {
                img.src = isDark
                    ? src.replace('talkvance_logo_v2.png', 'talkvance_logo_v2_dark.png')
                    : src.replace('talkvance_logo_v2_dark.png', 'talkvance_logo_v2.png');
            } else if (src.includes('talkvance_mark')) {
                img.src = isDark
                    ? src.replace('talkvance_mark.png', 'talkvance_mark_dark.png')
                    : src.replace('talkvance_mark_dark.png', 'talkvance_mark.png');
            } else if (src.includes('ielts_logo')) {
                img.src = isDark
                    ? src.replace('ielts_logo.png', 'ielts_logo_dark.png')
                    : src.replace('ielts_logo_dark.png', 'ielts_logo.png');
            }
        });
    }

    function applyThemeDirect(nextTheme) {
        document.documentElement.setAttribute('data-theme', nextTheme);
        try { localStorage.setItem('talkvance_theme', nextTheme); } catch (_) {}
        if (typeof global.updateThemeUI === 'function') {
            try { global.updateThemeUI(nextTheme); } catch (_) {}
        }
        syncThemeLogosAndButton(nextTheme);
    }

    function runCelestialThemeToggle() {
        if (themeCycleLock) return;
        const cur = document.documentElement.getAttribute('data-theme') || 'light';
        const next = cur === 'dark' ? 'light' : 'dark';
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced || !document.body) {
            applyThemeDirect(next);
            return;
        }
        themeCycleLock = true;
        const overlay = document.createElement('div');
        overlay.className = `tv-sky-transition ${next === 'dark' ? 'to-dark' : 'to-light'}`;
        overlay.setAttribute('aria-hidden', 'true');
        overlay.innerHTML = `
            <div class="tv-sky-veil"></div>
            <div class="tv-sky-stars"></div>
            <div class="tv-sky-body tv-sky-setting ${next === 'dark' ? 'tv-sky-sun-glow' : 'tv-sky-moon-glow'}">
                ${next === 'dark' ? SKY_SUN_SVG : SKY_MOON_SVG}
            </div>
            <div class="tv-sky-body tv-sky-rising ${next === 'dark' ? 'tv-sky-moon-glow' : 'tv-sky-sun-glow'}">
                ${next === 'dark' ? SKY_MOON_SVG : SKY_SUN_SVG}
            </div>
        `;
        document.body.appendChild(overlay);
        // Flip theme right at twilight/dawn peak so the transition feels seamless
        setTimeout(() => applyThemeDirect(next), 360);
        setTimeout(() => {
            if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
            themeCycleLock = false;
        }, 900);
    }

    function mountCelestialThemeToggle() {
        const btn = document.getElementById('themeToggleBtn');
        if (btn && !btn.classList.contains('tv-celestial-btn')) {
            btn.classList.add('tv-celestial-btn');
            btn.innerHTML = `<span class="tv-cel-orb tv-cel-sun">${SUN_SVG}</span><span class="tv-cel-orb tv-cel-moon">${MOON_SVG}</span>`;
        }
        const cur = document.documentElement.getAttribute('data-theme') || localStorage.getItem('talkvance_theme') || 'light';
        syncThemeLogosAndButton(cur);
        if (global.toggleTheme !== runCelestialThemeToggle) {
            origToggleTheme = typeof global.toggleTheme === 'function' ? global.toggleTheme : null;
            global.toggleTheme = runCelestialThemeToggle;
        }
    }

    function mountCloudScript() {
        if (document.getElementById('tvCloudScriptLoader') || global.TalkVanceCloud) return;
        const s = document.createElement('script');
        s.id = 'tvCloudScriptLoader';
        s.src = '/static/javascript/talkvance-cloud.js?v=60';
        s.defer = true;
        document.head.appendChild(s);
    }

    function boot() {
        mountSiteLangSwitcher();
        mountCelestialThemeToggle();
        mountCloudScript();
        applyTranslations();
        startDynamicObserver();
        // Re-bind once after late inline scripts finish so every page uses the celestial cycle
        setTimeout(mountCelestialThemeToggle, 60);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }

    global.TalkVanceLangNames = CANONICAL_LANG_NAMES;
    global.TalkVanceI18n = { getLang, setLang, t, applyTranslations, translatePhonemeExplanation, toggleTheme: runCelestialThemeToggle, UI_LANGUAGES, CANONICAL_LANG_NAMES };
})(window);
