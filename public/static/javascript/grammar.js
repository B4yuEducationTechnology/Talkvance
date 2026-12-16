/**
 * TalkVance: Speaking-First Grammar Studio + Level-Up & Skip-Ahead Exam Engine
 * Live Curricula:
 *   - English: A1 to C2 (61 Micro-Modules + 6 Level-Up & Final Mastery Exams · EN & ID)
 *   - Italian: Pre-A1 to C2 (66 Micro-Modules + 7 Level-Up & Final Mastery Exams)
 *   - Azerbaijani (Azərbaycan dili): Pre-A1 to C2 (66 Micro-Modules + 7 Level-Up & Final Mastery Exams)
 *   - Spanish (Español): Pre-A1 to C2 (66 Micro-Modules + 7 Level-Up & Final Mastery Exams)
 * Skip-Ahead Level-Up Progression:
 *   Higher-level learners can jump directly to any target level (e.g., B2) by
 *   passing its Level-Up Speaking Exam (75%+), unlocking that level and bypassing
 *   all earlier stages automatically.
 * Includes Developer Unlock Code (3333) with one-click Re-lock toggle.
 * Works seamlessly on both Netlify Always-On and Local Offline Flask.
 */
(function () {
    'use strict';

    const IS_NETLIFY = typeof window.TalkVanceEngine !== 'undefined';
    const DATA_VER = '53';
    const PROGRESS_KEY = 'talkvance_grammar_progress_v2';
    const EXAMS_STORAGE_KEY = 'talkvance_grammar_exams_v1';
    const L1_KEY = 'talkvance_grammar_l1';
    const DEV_UNLOCK_KEY = 'talkvance_dev_unlock';
    const DEV_SECRET_CODE = '3333';

    const GRAMMAR_LANGUAGES = [
        { code: 'en', pill: 'EN', name: 'English', live: true, meta: 'Pre-A1 - C2', img: '/static/images/lang_cards/en.webp' },
        { code: 'id', pill: 'ID', name: 'Bahasa Indonesia', live: true, meta: 'Pre-A1 - C2', img: '/static/images/lang_cards/id.webp' },
        { code: 'ru', pill: 'RU', name: 'Русский (Russian)', live: true, meta: 'Pre-A1 - A2', img: '/static/images/lang_cards/ru.webp' },
        { code: 'pt', pill: 'PT', name: 'Português', live: true, meta: 'Pre-A1 - A2', img: '/static/images/lang_cards/pt.webp' },
        { code: 'tr', pill: 'TR', name: 'Türkçe', live: true, meta: 'Pre-A1 - A2', img: '/static/images/lang_cards/tr.webp' },
        { code: 'fr', pill: 'FR', name: 'Français', live: true, meta: 'Pre-A1 - C2', img: '/static/images/lang_cards/fr.webp' },
        { code: 'it', pill: 'IT', name: 'Italiano', live: true, meta: 'Pre-A1 - C2', img: '/static/images/lang_cards/it.webp' },
        { code: 'az', pill: 'AZ', name: 'Azərbaycan dili', live: true, meta: 'Pre-A1 - C2', img: '/static/images/lang_cards/az.webp' },
        { code: 'es', pill: 'ES', name: 'Español', live: true, meta: 'Pre-A1 - C2', img: '/static/images/lang_cards/es.webp' },
        { code: 'de', pill: 'DE', name: 'Deutsch', live: true, meta: 'Pre-A1 - C2', img: '/static/images/lang_cards/de.webp' },
        { code: 'ja', pill: 'JA', name: '日本語 (Japanese)', live: true, meta: 'Pre-N5 - N1', img: '/static/images/lang_cards/ja.webp' },
        { code: 'ko', pill: 'KO', name: '한국어 (Korean)', live: true, meta: 'Pre-TOPIK 1 - Level 6', img: '/static/images/lang_cards/ko.webp' }
    ];

    const LANG_LEVELS = {
        en: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
        en_id: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
        en_az: ['Pre-A1', 'A1', 'A2', 'Pre-B1', 'B1', 'Pre-B2', 'B2', 'C1', 'C2'],
        id: ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
        ru: ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
        pt: ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
        tr: ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
        fr: ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
        it: ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
        az: ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
        es: ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
        de: ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
        ja: ['Pre-N5', 'N5', 'N4', 'N3', 'N2', 'N1'],
        ko: ['Pre-TOPIK 1', 'Level 1', 'Level 2', 'Level 3', 'Level 4', 'Level 5', 'Level 6']
    };

    const LANG_LEVEL_META = {
        en: {
            'A1': { name: 'Beginner', count: 16, range: 'Modules 1 to 16', slug: 'a1', prefix: 'a1_m' },
            'A2': { name: 'Elementary', count: 13, range: 'Modules 17 to 29', slug: 'a2', prefix: 'a2_m' },
            'B1': { name: 'Intermediate', count: 11, range: 'Modules 30 to 40', slug: 'b1', prefix: 'b1_m' },
            'B2': { name: 'Upper Intermediate', count: 9, range: 'Modules 41 to 49', slug: 'b2', prefix: 'b2_m' },
            'C1': { name: 'Advanced', count: 7, range: 'Modules 50 to 56', slug: 'c1', prefix: 'c1_m' },
            'C2': { name: 'Mastery', count: 5, range: 'Modules 57 to 61', slug: 'c2', prefix: 'c2_m' }
        },
        en_id: {
            'A1': { name: 'Pemula dari Nol', count: 16, range: 'Modul 1-16 (Bahasa Indonesia)', slug: 'en_id_a1', prefix: 'en_id_a1_m' },
            'A2': { name: 'Komunikasi Inti', count: 13, range: 'Modul 17-29 (Bahasa Indonesia)', slug: 'en_id_a2', prefix: 'en_id_a2_m' },
            'B1': { name: 'Kefasihan Menengah', count: 11, range: 'Modul 30-40 (Bahasa Indonesia)', slug: 'en_id_b1', prefix: 'en_id_b1_m' },
            'B2': { name: 'Menengah Atas', count: 9, range: 'Modul 41-49 (Bahasa Indonesia)', slug: 'en_id_b2', prefix: 'en_id_b2_m' },
            'C1': { name: 'Kefasihan & Presisi Lanjut', count: 7, range: 'Modul 50-56 (Bahasa Indonesia)', slug: 'en_id_c1', prefix: 'en_id_c1_m' },
            'C2': { name: 'Retorika Lisan & Penguasaan Penuh', count: 5, range: 'Modul 57-61 (Bahasa Indonesia)', slug: 'en_id_c2', prefix: 'en_id_c2_m' }
        },
        en_az: {
            'Pre-A1': { name: 'Başlanğıc (Sıfırdan)', count: 6, range: 'Modullar P1-P6 (Azərbaycan dili · 8 Addım)', slug: 'en_az_pre_a1', prefix: 'en_az_pre_a1_' },
            'A1': { name: 'Başlanğıc (CEFR A1)', count: 16, range: 'Modullar 1-16 (Azərbaycan dili · 8 Addım)', slug: 'en_az_a1', prefix: 'en_az_a1_' },
            'A2': { name: 'Əsas Ünsiyyət (CEFR A2)', count: 13, range: 'Modullar 17-29 (Azərbaycan dili · 8 Addım)', slug: 'en_az_a2', prefix: 'en_az_a2_' },
            'Pre-B1': { name: 'A2+ Keçid Körpüsü', count: 5, range: 'Modullar PB1-PB5 (Azərbaycan dili · 8 Addım)', slug: 'en_az_pre_b1', prefix: 'en_az_pre_b1_' },
            'B1': { name: 'Müstəqil Orta (CEFR B1)', count: 11, range: 'Modullar 30-40 (Azərbaycan dili · 8 Addım)', slug: 'en_az_b1', prefix: 'en_az_b1_' },
            'Pre-B2': { name: 'B1+ İmmersiya Körpüsü', count: 4, range: 'Modullar PB2.1-PB2.4 (Azərbaycan dili · 8 Addım)', slug: 'en_az_pre_b2', prefix: 'en_az_pre_b2_' },
            'B2': { name: 'Upper Intermediate (Immersion)', count: 9, range: 'Modules 41-49 (Full English Immersion · 8-Step)', slug: 'en_az_b2', prefix: 'en_az_b2_' },
            'C1': { name: 'Advanced Fluency & Precision', count: 7, range: 'Modules 50-56 (Full English Immersion · 8-Step)', slug: 'en_az_c1', prefix: 'en_az_c1_' },
            'C2': { name: 'Spoken Rhetoric & Mastery', count: 5, range: 'Modules 57-61 (Full English Immersion · 8-Step)', slug: 'en_az_c2', prefix: 'en_az_c2_' }
        },
        fr: {
            'Pre-A1': { name: 'Zero-Beginner Launchpad', count: 6, range: 'Modules P1 to P6 (11-Step)', slug: 'fr_pre_a1', prefix: 'fr_pre_a1_' },
            'A1': { name: 'Core Survival Grammar', count: 12, range: 'Modules 1 to 12 (11-Step)', slug: 'fr_a1', prefix: 'fr_a1_' },
            'A2': { name: 'Past Narration & Pronouns', count: 12, range: 'Modules 13 to 24 (11-Step)', slug: 'fr_a2', prefix: 'fr_a2_' },
            'B1': { name: 'Intermediate Nuance & Subjunctive', count: 12, range: 'Modules 25 to 36 (11-Step)', slug: 'fr_b1', prefix: 'fr_b1_' },
            'B2': { name: 'Upper-Intermediate Argumentation', count: 12, range: 'Modules 37 to 48 (11-Step)', slug: 'fr_b2', prefix: 'fr_b2_' },
            'C1': { name: 'Advanced Analytical & Idiomatic', count: 12, range: 'Modules 49 to 60 (11-Step)', slug: 'fr_c1', prefix: 'fr_c1_' },
            'C2': { name: 'C2 Capstone & Rhetoric', count: 10, range: 'Modules 61 to 70 (11-Step)', slug: 'fr_c2', prefix: 'fr_c2_' }
        },
        it: {
            'Pre-A1': { name: 'Zero-Beginner Launchpad', count: 5, range: 'Modules P1 to P5', slug: 'it_pre_a1', prefix: 'it_pre_a1_' },
            'A1': { name: 'Beginner', count: 16, range: 'Modules 1 to 16', slug: 'it_a1', prefix: 'it_a1_m' },
            'A2': { name: 'Elementary', count: 13, range: 'Modules 17 to 29', slug: 'it_a2', prefix: 'it_a2_m' },
            'B1': { name: 'Intermediate', count: 11, range: 'Modules 30 to 40', slug: 'it_b1', prefix: 'it_b1_m' },
            'B2': { name: 'Upper Intermediate', count: 9, range: 'Modules 41 to 49', slug: 'it_b2', prefix: 'it_b2_m' },
            'C1': { name: 'Advanced', count: 7, range: 'Modules 50 to 56', slug: 'it_c1', prefix: 'it_c1_m' },
            'C2': { name: 'Mastery & Rhetoric', count: 5, range: 'Modules 57 to 61', slug: 'it_c2', prefix: 'it_c2_m' }
        },
        az: {
            'Pre-A1': { name: 'Zero-Beginner Launchpad', count: 5, range: 'Modules P1 to P5', slug: 'az_pre_a1', prefix: 'az_pre_a1_' },
            'A1': { name: 'Beginner', count: 16, range: 'Modules 1 to 16', slug: 'az_a1', prefix: 'az_a1_m' },
            'A2': { name: 'Elementary', count: 13, range: 'Modules 17 to 29', slug: 'az_a2', prefix: 'az_a2_m' },
            'B1': { name: 'Intermediate', count: 11, range: 'Modules 30 to 40', slug: 'az_b1', prefix: 'az_b1_m' },
            'B2': { name: 'Upper Intermediate', count: 9, range: 'Modules 41 to 49', slug: 'az_b2', prefix: 'az_b2_m' },
            'C1': { name: 'Advanced', count: 7, range: 'Modules 50 to 56', slug: 'az_c1', prefix: 'az_c1_m' },
            'C2': { name: 'Mastery & Rhetoric', count: 5, range: 'Modules 57 to 61', slug: 'az_c2', prefix: 'az_c2_m' }
        },
        es: {
            'Pre-A1': { name: 'Zero-Beginner Launchpad', count: 5, range: 'Modules P1 to P5', slug: 'es_pre_a1', prefix: 'es_pre_a1_' },
            'A1': { name: 'Beginner', count: 16, range: 'Modules 1 to 16', slug: 'es_a1', prefix: 'es_a1_m' },
            'A2': { name: 'Elementary', count: 13, range: 'Modules 17 to 29', slug: 'es_a2', prefix: 'es_a2_m' },
            'B1': { name: 'Intermediate', count: 11, range: 'Modules 30 to 40', slug: 'es_b1', prefix: 'es_b1_m' },
            'B2': { name: 'Upper Intermediate', count: 9, range: 'Modules 41 to 49', slug: 'es_b2', prefix: 'es_b2_m' },
            'C1': { name: 'Advanced', count: 7, range: 'Modules 50 to 56', slug: 'es_c1', prefix: 'es_c1_m' },
            'C2': { name: 'Mastery & Rhetoric', count: 5, range: 'Modules 57 to 61', slug: 'es_c2', prefix: 'es_c2_m' }
        },
        de: {
            'Pre-A1': { name: 'Zero-Beginner Launchpad', count: 5, range: 'Modules P1 to P5 (9-Step)', slug: 'de_pre_a1', prefix: 'de_pre_a1_' },
            'A1': { name: 'Beginner', count: 16, range: 'Modules 1 to 16 (9-Step)', slug: 'de_a1', prefix: 'de_a1_m' },
            'A2': { name: 'Elementary', count: 13, range: 'Modules 17 to 29 (9-Step)', slug: 'de_a2', prefix: 'de_a2_m' },
            'B1': { name: 'Intermediate', count: 11, range: 'Modules 30 to 40 (9-Step)', slug: 'de_b1', prefix: 'de_b1_m' },
            'B2': { name: 'Upper Intermediate', count: 9, range: 'Modules 41 to 49 (9-Step)', slug: 'de_b2', prefix: 'de_b2_m' },
            'C1': { name: 'Advanced', count: 7, range: 'Modules 50 to 56 (9-Step)', slug: 'de_c1', prefix: 'de_c1_m' },
            'C2': { name: 'Mastery & Rhetoric', count: 5, range: 'Modules 57 to 61 (9-Step)', slug: 'de_c2', prefix: 'de_c2_m' }
        },
        ja: {
            'Pre-N5': { name: 'Zero-Beginner Launchpad', count: 5, range: 'Modules P1 to P5 (10-Step)', slug: 'ja_pre_n5', prefix: 'ja_pre_n5_' },
            'N5': { name: 'Core Survival Grammar', count: 16, range: 'Modules 1 to 16 (10-Step)', slug: 'ja_n5', prefix: 'ja_n5_' },
            'N4': { name: 'Connected Speech & Modality', count: 12, range: 'Modules 17 to 28 (10-Step)', slug: 'ja_n4', prefix: 'ja_n4_' },
            'N3': { name: 'Nuanced Clauses & Evidentials', count: 12, range: 'Modules 29 to 40 (10-Step)', slug: 'ja_n3', prefix: 'ja_n3_' },
            'N2': { name: 'Upper-Intermediate Fluency', count: 12, range: 'Modules 41 to 52 (10-Step)', slug: 'ja_n2', prefix: 'ja_n2_' },
            'N1': { name: 'Mastery & Spoken Rhetoric', count: 8, range: 'Modules 53 to 60 (10-Step)', slug: 'ja_n1', prefix: 'ja_n1_' }
        },
        id: {
            'Pre-A1': { name: 'Zero-Beginner Launchpad', count: 6, range: 'Modules 1 to 6', slug: 'id_pre_a1', prefix: 'id_pre_a1_' },
            'A1': { name: 'Core Survival Grammar', count: 10, range: 'Modules 7 to 16', slug: 'id_a1', prefix: 'id_a1_m' },
            'A2': { name: 'Routines, Modals & Comparisons', count: 5, range: 'Ada, Modals & Yang Clauses', slug: 'id_a2', prefix: 'id_a2_m' },
            'B1': { name: 'Affixes, Clauses & Conditionals', count: 11, range: 'Modules 28 to 38', slug: 'id_b1', prefix: 'id_b1_m' },
            'B2': { name: 'Nominalization, Register & Idioms', count: 9, range: 'Modules 39 to 47', slug: 'id_b2', prefix: 'id_b2_m' },
            'C1': { name: 'Rhetoric, Hedging & Precision', count: 7, range: 'Modules 48 to 54', slug: 'id_c1', prefix: 'id_c1_m' },
            'C2': { name: 'Mastery & Cross-Register Fluency', count: 6, range: 'Modules 55 to 60', slug: 'id_c2', prefix: 'id_c2_m' }
        },
        ru: {
            'Pre-A1': { name: 'Cyrillic & Survival Launchpad', count: 6, range: 'Modules 1 to 6 (11-Step)', slug: 'ru_pre_a1', prefix: 'ru_pre_a1_' },
            'A1': { name: 'Core Survival Grammar', count: 10, range: 'Modules 7 to 16 (11-Step)', slug: 'ru_a1', prefix: 'ru_a1_m' },
            'A2': { name: 'Cases, Aspect & Motion', count: 8, range: 'Modules 17 to 24 (11-Step)', slug: 'ru_a2', prefix: 'ru_a2_m' },
            'B1': { name: 'Intermediate Fluency', count: 0, range: 'In Preparation', slug: 'ru_b1', prefix: 'ru_b1_m', comingSoon: true },
            'B2': { name: 'Upper Intermediate', count: 0, range: 'In Preparation', slug: 'ru_b2', prefix: 'ru_b2_m', comingSoon: true },
            'C1': { name: 'Advanced Precision', count: 0, range: 'In Preparation', slug: 'ru_c1', prefix: 'ru_c1_m', comingSoon: true },
            'C2': { name: 'Mastery & Rhetoric', count: 0, range: 'In Preparation', slug: 'ru_c2', prefix: 'ru_c2_m', comingSoon: true }
        },
        pt: {
            'Pre-A1': { name: 'Sounds & Survival Launchpad', count: 6, range: 'Modules 1 to 6 (11-Step)', slug: 'pt_pre_a1', prefix: 'pt_pre_a1_' },
            'A1': { name: 'Core Survival Grammar', count: 10, range: 'Modules 7 to 16 (11-Step)', slug: 'pt_a1', prefix: 'pt_a1_m' },
            'A2': { name: 'Past Tenses, Pronouns & Fluency', count: 8, range: 'Modules 17 to 24 (11-Step)', slug: 'pt_a2', prefix: 'pt_a2_m' },
            'B1': { name: 'Intermediate Fluency', count: 0, range: 'In Preparation', slug: 'pt_b1', prefix: 'pt_b1_m', comingSoon: true },
            'B2': { name: 'Upper Intermediate', count: 0, range: 'In Preparation', slug: 'pt_b2', prefix: 'pt_b2_m', comingSoon: true },
            'C1': { name: 'Advanced Precision', count: 0, range: 'In Preparation', slug: 'pt_c1', prefix: 'pt_c1_m', comingSoon: true },
            'C2': { name: 'Mastery & Rhetoric', count: 0, range: 'In Preparation', slug: 'pt_c2', prefix: 'pt_c2_m', comingSoon: true }
        },
        tr: {
            'Pre-A1': { name: 'Vowel Harmony & Survival Launchpad', count: 6, range: 'Modules 1 to 6 (11-Step)', slug: 'tr_pre_a1', prefix: 'tr_pre_a1_' },
            'A1': { name: 'Core Survival Grammar', count: 10, range: 'Modules 7 to 16 (11-Step)', slug: 'tr_a1', prefix: 'tr_a1_m' },
            'A2': { name: 'Tenses, Modality & Fluency', count: 8, range: 'Modules 17 to 24 (11-Step)', slug: 'tr_a2', prefix: 'tr_a2_m' },
            'B1': { name: 'Intermediate Fluency', count: 0, range: 'In Preparation', slug: 'tr_b1', prefix: 'tr_b1_m', comingSoon: true },
            'B2': { name: 'Upper Intermediate', count: 0, range: 'In Preparation', slug: 'tr_b2', prefix: 'tr_b2_m', comingSoon: true },
            'C1': { name: 'Advanced Precision', count: 0, range: 'In Preparation', slug: 'tr_c1', prefix: 'tr_c1_m', comingSoon: true },
            'C2': { name: 'Mastery & Rhetoric', count: 0, range: 'In Preparation', slug: 'tr_c2', prefix: 'tr_c2_m', comingSoon: true }
        },
        ko: {
            'Pre-TOPIK 1': { name: 'Hangul & Survival Launchpad', count: 6, range: 'Modules P1 to P6 (11-Step)', slug: 'ko_pre_topik', prefix: 'ko_pre_topik_' },
            'Level 1': { name: 'TOPIK 1 Core Survival', count: 14, range: 'Modules 1 to 14 (11-Step)', slug: 'ko_l1', prefix: 'ko_l1_' },
            'Level 2': { name: 'TOPIK 1 Connected Speech', count: 12, range: 'Modules 15 to 26 (11-Step)', slug: 'ko_l2', prefix: 'ko_l2_' },
            'Level 3': { name: 'TOPIK 2 Intermediate Fluency', count: 12, range: 'Modules 27 to 38 (11-Step)', slug: 'ko_l3', prefix: 'ko_l3_' },
            'Level 4': { name: 'TOPIK 2 Upper-Intermediate', count: 12, range: 'Modules 39 to 50 (11-Step)', slug: 'ko_l4', prefix: 'ko_l4_' },
            'Level 5': { name: 'TOPIK 2 Advanced Analytical', count: 12, range: 'Modules 51 to 62 (11-Step)', slug: 'ko_l5', prefix: 'ko_l5_' },
            'Level 6': { name: 'TOPIK 2 Capstone & Rhetoric', count: 10, range: 'Modules 63 to 72 (11-Step)', slug: 'ko_l6', prefix: 'ko_l6_' }
        }
    };

    const curriculaByLang = { en: {}, en_id: {}, en_az: {}, id: {}, ru: {}, pt: {}, tr: {}, fr: {}, it: {}, az: {}, es: {}, de: {}, ja: {}, ko: {} };
    const examsByLang = {};

    let activeGrammarLang = 'en';
    let activeHubStage = 'lang'; // 'lang' | 'level' | 'modules'
    let activeLevel = 'A1';
    let selectedL1 = localStorage.getItem(L1_KEY) || 'id';
    let activeModule = null;
    let currentStep = 1; // 1..6 (standard), 1..9 (9-step), or 1..10 (10-step)
    let maxUnlockedStep = 1;
    let lockToastTimer = null;
    let justPassedModuleId = null;
    let justPassedLevelKey = null;

    // Optional 9/10-step drill runtime state (all optional & skippable with 0 score penalty)
    let optSpotState = [];     // [{ status: 'pending'|'correct'|'revealed', input: '' }]
    let optWordState = [];     // [{ status: 'pending'|'correct'|'wrong'|'revealed', input: '' }]
    let optMcState = [];       // [{ chosen: null|'A'|'B'|'C', correct: false }]
    let optTransState = [];    // [{ status: 'pending'|'correct'|'wrong'|'revealed', input: '' }]
    let optSkipped = { 4: false, 5: false, 6: false, 7: false };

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

    // 11-Step Korean Step 10 (Real-Life Q&A Implementation) state
    let stepQaScore = null;
    let stepQaAttempts = 0;
    let stepQaSpoken = '';

    // Active Exam runtime state
    let activeExam = null;
    let examPart = 1; // 1 | 2 | 3 | 4 (result)
    let examIdx = 0;
    let examSpeed = 1.0;
    let examP1Scores = [];
    let examP2Scores = [];
    let examP2Attempts = [];
    let examP2HintUsed = [];
    let examP3Scores = [];
    let examP3Attempts = [];
    let examWeakModules = new Set();
    let examReturnStage = 'level'; // 'level' | 'modules'

    // Audio & Mic state
    let activeAudio = null;
    const preloadedBlobs = new Map();
    let mediaStream = null;
    let mediaRecorder = null;
    let audioChunks = [];
    let isRecording = false;
    let recordingContextStep = null; // 3 | 4 | 5 | 'exam1' | 'exam2' | 'exam3'

    const SVG_LOCK = '<svg class="tv-ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
    const SVG_KEY = '<svg class="tv-ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>';
    const SVG_SPEAK = '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
    const SVG_MIC = '<svg class="mic-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/></svg>';
    const SVG_CHECK = '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>';
    const SVG_STAR = '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
    const SVG_TROPHY = '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>';

    // -------------------------------------------------------------------------
    // Helpers & Persistent Progress / Exam Unlock Store
    // -------------------------------------------------------------------------
    function esc(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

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

    function getLangLevels(lang = activeGrammarLang) {
        return LANG_LEVELS[lang] || LANG_LEVELS.en;
    }

    function getLangLevelMeta(lang = activeGrammarLang) {
        return LANG_LEVEL_META[lang] || LANG_LEVEL_META.en;
    }

    function getLangName(lang = activeGrammarLang) {
        if (lang === 'en_id') return 'English (Bahasa Indonesia)';
        if (lang === 'en_az') return 'English (Azərbaycan dili)';
        if (lang === 'id') return 'Bahasa Indonesia';
        if (lang === 'ru') return 'Русский (Russian)';
        if (lang === 'pt') return 'Português';
        if (lang === 'tr') return 'Türkçe';
        if (lang === 'fr') return 'Français';
        if (lang === 'it') return 'Italiano';
        if (lang === 'az') return 'Azərbaycan dili';
        if (lang === 'es') return 'Español';
        if (lang === 'de') return 'Deutsch';
        if (lang === 'ja') return '日本語 (Japanese)';
        if (lang === 'ko') return '한국어 (Korean)';
        const obj = GRAMMAR_LANGUAGES.find(l => l.code === lang);
        return obj ? obj.name : 'English';
    }

    function getCleanTargetLanguageName(lang = activeGrammarLang) {
        if (lang === 'en' || lang === 'en_id' || lang === 'en_az') return 'English';
        return getLangName(lang);
    }

    function getSpeechLang(lang = activeGrammarLang) {
        return (!lang || lang === 'en_id' || lang === 'en_az') ? 'en' : lang;
    }

    function getInstructionLang(lang = activeGrammarLang) {
        if (lang === 'en_id') return 'id';
        if (lang === 'en_az') return (activeModule && activeModule.immersion_en) ? 'en' : 'az';
        return 'en';
    }

    function isEnglishPromptTrack(lang = activeGrammarLang) {
        return lang === 'id' || lang === 'ru' || lang === 'pt' || lang === 'tr' || lang === 'fr' || lang === 'it' || lang === 'az' || lang === 'es' || lang === 'de' || lang === 'ja' || lang === 'ko';
    }

    function isEightStepModule(mod = activeModule) {
        return Boolean(mod && mod.step_count === 8);
    }

    function isElevenStepModule(mod = activeModule) {
        return Boolean(mod && !isEightStepModule(mod) && (mod.step_count === 11 || (mod.real_life_qa && mod.real_life_qa.question)));
    }

    function isTenStepModule(mod = activeModule) {
        return Boolean(mod && !isEightStepModule(mod) && (isElevenStepModule(mod) || mod.step_count === 10 || (Array.isArray(mod.translation_challenge) && mod.translation_challenge.length > 0)));
    }

    function isNineStepModule(mod = activeModule) {
        return Boolean(mod && !isEightStepModule(mod) && (isTenStepModule(mod) || mod.step_count === 9 || (Array.isArray(mod.spot_wrong) && mod.spot_wrong.length > 0)));
    }

    function getTotalSteps(mod = activeModule) {
        if (isEightStepModule(mod)) return 8;
        if (isElevenStepModule(mod)) return 11;
        if (isTenStepModule(mod)) return 10;
        return isNineStepModule(mod) ? 9 : 6;
    }

    function getReadStepNum(mod = activeModule) {
        return isEightStepModule(mod) ? 4 : 3;
    }

    function getSpotStepNum(mod = activeModule) {
        if (isEightStepModule(mod)) return 3;
        return isNineStepModule(mod) ? 4 : null;
    }

    function getGuidedStepNum(mod = activeModule) {
        if (isEightStepModule(mod)) return 5;
        if (isTenStepModule(mod)) return 8;
        return isNineStepModule(mod) ? 7 : 4;
    }

    function getFreeStepNum(mod = activeModule) {
        if (isEightStepModule(mod)) return 6;
        if (isTenStepModule(mod)) return 9;
        return isNineStepModule(mod) ? 8 : 5;
    }

    function getQaStepNum(mod = activeModule) {
        if (isEightStepModule(mod)) return 7;
        return isElevenStepModule(mod) ? 10 : null;
    }

    function getSummaryStepNum(mod = activeModule) {
        if (isEightStepModule(mod)) return 8;
        if (isElevenStepModule(mod)) return 11;
        if (isTenStepModule(mod)) return 10;
        return isNineStepModule(mod) ? 9 : 6;
    }

    function getStepSlideId(stepNum, mod = activeModule) {
        if (isEightStepModule(mod)) {
            const map8 = {
                1: 'gmSlide1',
                2: 'gmSlide2',
                3: 'gmSlideOpt1',
                4: 'gmSlide3',
                5: 'gmSlide4',
                6: 'gmSlide5',
                7: 'gmSlideQa',
                8: 'gmSlide6',
            };
            return map8[stepNum] || 'gmSlide1';
        }
        if (isElevenStepModule(mod)) {
            const map11 = {
                1: 'gmSlide1',
                2: 'gmSlide2',
                3: 'gmSlide3',
                4: 'gmSlideOpt1',
                5: 'gmSlideOpt2',
                6: 'gmSlideOpt3',
                7: 'gmSlideOpt4',
                8: 'gmSlide4',
                9: 'gmSlide5',
                10: 'gmSlideQa',
                11: 'gmSlide6',
            };
            return map11[stepNum] || 'gmSlide1';
        }
        if (isTenStepModule(mod)) {
            const map10 = {
                1: 'gmSlide1',
                2: 'gmSlide2',
                3: 'gmSlide3',
                4: 'gmSlideOpt1',
                5: 'gmSlideOpt2',
                6: 'gmSlideOpt3',
                7: 'gmSlideOpt4',
                8: 'gmSlide4',
                9: 'gmSlide5',
                10: 'gmSlide6',
            };
            return map10[stepNum] || 'gmSlide1';
        }
        if (!isNineStepModule(mod)) {
            return `gmSlide${stepNum}`;
        }
        const map = {
            1: 'gmSlide1',
            2: 'gmSlide2',
            3: 'gmSlide3',
            4: 'gmSlideOpt1',
            5: 'gmSlideOpt2',
            6: 'gmSlideOpt3',
            7: 'gmSlide4',
            8: 'gmSlide5',
            9: 'gmSlide6',
        };
        return map[stepNum] || 'gmSlide1';
    }

    function loadProgress() {
        try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}'); } catch (e) { return {}; }
    }

    function saveModuleProgress(modId, totalScore) {
        const prog = loadProgress();
        const prev = prog[modId] || { best: 0, attempts: 0 };
        const wasCompleted = Boolean(prev.completed);
        prog[modId] = {
            best: Math.max(prev.best || 0, totalScore),
            last: totalScore,
            attempts: (prev.attempts || 0) + 1,
            completed: true,
        };
        try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(prog)); } catch (e) {}
        justPassedModuleId = modId;
        // Check if completing this module completes the entire active level
        const lvlMeta = getLangLevelMeta(activeGrammarLang)[activeLevel];
        const cur = (curriculaByLang[activeGrammarLang] || {})[activeLevel];
        const mods = (cur && cur.modules) || [];
        const totalInLvl = mods.length || (lvlMeta && lvlMeta.count) || 0;
        const doneInLvl = mods.length
            ? mods.filter(m => prog[m.id] && prog[m.id].completed).length
            : (lvlMeta ? Object.keys(prog).filter(k => k.startsWith(lvlMeta.prefix) && prog[k] && prog[k].completed).length : 0);
        if (totalInLvl > 0 && doneInLvl >= totalInLvl) {
            justPassedLevelKey = `${activeGrammarLang}:${activeLevel}`;
            if (window.TalkVanceSFX) window.TalkVanceSFX.playPathUnlock();
        } else if (window.TalkVanceSFX) {
            if (!wasCompleted) window.TalkVanceSFX.playDotUnlock();
            else window.TalkVanceSFX.playCorrect();
        }
        if (window.TalkVanceCloud) {
            try {
                window.TalkVanceCloud.recordStudyActivity(1);
                if (activeModule) {
                    window.TalkVanceCloud.setLastActivity({
                        title: `Grammar: Module ${activeModule.number || ''} (${activeModule.title || modId})`.trim(),
                        subtitle: `${getLangName()} · ${totalScore}% score`,
                        url: '/grammar',
                    });
                }
                window.TalkVanceCloud.schedulePush();
            } catch (_) {}
        }
    }

    function renderGrahamFeedbackRow(isCorrect, detailText, scoreNum) {
        if (!window.TalkVanceMascots) return '';
        const g = window.TalkVanceMascots.grahamGrammarLine(isCorrect ? 'correct' : 'wrong', scoreNum || 0, activeGrammarLang === 'en_id');
        const avatarHtml = window.TalkVanceMascots.renderAvatar('graham', { animated: true, size: 'sm' });
        const tipLine = detailText ? `<div class="gm-graham-fb-tip">${esc(detailText)}</div>` : '';
        return `
            <div class="gm-graham-fb-wrap ${isCorrect ? 'is-pass' : 'is-retry'}">
                <div class="gm-graham-fb-avatar">${avatarHtml}</div>
                <div class="gm-graham-fb-copy">
                    <div class="gm-graham-fb-quote"><strong>Graham:</strong> "${esc(g.message)}"</div>
                    ${tipLine}
                </div>
            </div>
        `;
    }

    function loadExamStore() {
        try {
            const raw = JSON.parse(localStorage.getItem(EXAMS_STORAGE_KEY) || '{}');
            return {
                unlockedLevels: raw.unlockedLevels || {},
                results: raw.results || {},
            };
        } catch (e) {
            return { unlockedLevels: {}, results: {} };
        }
    }

    function saveExamStore(store) {
        try { localStorage.setItem(EXAMS_STORAGE_KEY, JSON.stringify(store)); } catch (e) {}
    }

    function unlockLevelAndBelow(lang, targetLevel) {
        const levels = getLangLevels(lang);
        const idx = levels.indexOf(targetLevel);
        if (idx < 0) return;
        const store = loadExamStore();
        const set = new Set(store.unlockedLevels[lang] || [levels[0]]);
        for (let i = 0; i <= idx; i++) {
            set.add(levels[i]);
        }
        store.unlockedLevels[lang] = Array.from(set);
        saveExamStore(store);
    }

    function isLevelUnlocked(lang, level) {
        if (isDevUnlocked()) return true;
        const levels = getLangLevels(lang);
        const idx = levels.indexOf(level);
        if (idx <= 0) return true; // Starting stage (A1 for EN, Pre-A1 for IT) is always open
        const store = loadExamStore();
        const unlockedList = store.unlockedLevels[lang] || [];
        if (unlockedList.includes(level)) return true;

        // Also unlock if the user completed all modules of the immediately preceding level
        const prevLevel = levels[idx - 1];
        const prevMeta = getLangLevelMeta(lang)[prevLevel];
        const prog = loadProgress();
        if (prevMeta) {
            const prevDone = Object.keys(prog).filter(k => k.startsWith(prevMeta.prefix) && prog[k] && prog[k].completed).length;
            if (prevDone >= prevMeta.count) return true;
        }
        return false;
    }

    function getTtsUrl(text) {
        const lang = getSpeechLang();
        if (IS_NETLIFY) {
            return `/api/tts?text=${encodeURIComponent(text)}&lang=${encodeURIComponent(lang)}`;
        }
        return `/tts_stream?text=${encodeURIComponent(text)}&lang=${encodeURIComponent(lang)}&rate=+0%`;
    }

    function preloadAudio(text) {
        if (!text) return;
        const lang = getSpeechLang();
        if (window.TalkVanceAudio) {
            window.TalkVanceAudio.preloadText(text, lang);
            return;
        }
        if (navigator.onLine === false) return;
        const url = getTtsUrl(text);
        if (preloadedBlobs.has(url)) return;
        fetch(url).then(r => (r && r.ok ? r.blob() : null)).then(b => {
            if (b && b.size > 128) preloadedBlobs.set(url, URL.createObjectURL(b));
        }).catch(() => {});
    }

    function playGrammarAudio(text, rate = 1.0, onEnd = null) {
        if (!text) return;
        const lang = getSpeechLang();
        if (window.TalkVanceAudio) {
            window.TalkVanceAudio.playText(text, lang, rate, onEnd);
            return;
        }
        if (onEnd) onEnd();
    }

    const GRAMMAR_ROLE_NAMES = {
        subj: 'Subject', who: 'Subject', verb: 'Verb', aux: 'Auxiliary / Helper',
        obj: 'Object', adj: 'Adjective', adv: 'Adverb / Time', prep: 'Preposition / Place',
        conj: 'Connector', neg: 'Negation', q: 'Question Word', end: 'Ending / Particle',
        mod: 'Modifier', art: 'Article', pron: 'Pronoun',
    };

    function renderTokenHtml(tok, isFormula = false, idx = 0) {
        if (tok.role === 'op') {
            return `<span class="gm-op">${esc(tok.text)}</span>`;
        }
        const attachCls = (!isFormula && tok.attach) ? ' gm-attach-suffix' : '';
        const cls = isFormula ? `gm-block gm-role-${tok.role}` : `gm-word gm-role-${tok.role}${tok.highlight ? ' gm-highlight' : ''}${attachCls} tv-tap-word`;
        const badge = tok.badge ? `<sup class="gm-vbadge">${esc(tok.badge)}</sup>` : '';
        if (isFormula) {
            return `<span class="${cls}" style="--stagger-d:${(idx * 0.05).toFixed(2)}s">${esc(tok.text)}${badge}</span>`;
        }
        const lang = getSpeechLang();
        const roleName = tok.role_label || GRAMMAR_ROLE_NAMES[tok.role] || '';
        const tipTxt = roleName ? `${roleName} · Tap to hear` : 'Tap to translate & hear';
        return `<span class="${cls}" data-tv-word="${esc(tok.text)}" data-tv-lang="${esc(lang)}" data-role-tip="${esc(tipTxt)}" title="${esc(tipTxt)}">${esc(tok.text)}${badge}</span>`;
    }

    function renderFormulaRows(formulas) {
        return (formulas || []).map(f => `
            <div class="gm-formula-row">
                <span class="gm-formula-label">${esc(f.label)}</span>
                <div class="gm-formula-blocks">
                    ${(f.tokens || []).map((tok, i) => renderTokenHtml(tok, true, i)).join('')}
                </div>
            </div>
        `).join('');
    }

    function renderLegendStrip(compact = false) {
        const curMap = curriculaByLang[activeGrammarLang] || {};
        const cur = curMap[activeLevel] || Object.values(curMap)[0];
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

    async function loadLevelData(level, lang = activeGrammarLang) {
        const langMap = curriculaByLang[lang] || (curriculaByLang[lang] = {});
        if (langMap[level]) return langMap[level];
        const meta = getLangLevelMeta(lang)[level];
        if (!meta) throw new Error(`Unknown level ${level} for ${lang}`);
        const slug = meta.slug;
        const primaryUrl = IS_NETLIFY
            ? `/data/grammar_${slug}.json?v=${DATA_VER}`
            : (lang === 'en' ? `/api/grammar/${slug}` : `/api/grammar/${lang}/${slug}`);
        let res = await fetch(primaryUrl);
        if (!res.ok) {
            res = await fetch(`/data/grammar_${slug}.json?v=${DATA_VER}`);
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        langMap[level] = json;
        return json;
    }

    async function loadExamsForLang(lang = activeGrammarLang) {
        if (examsByLang[lang]) return examsByLang[lang];
        const primaryUrl = IS_NETLIFY
            ? `/data/grammar_${lang}_exams.json?v=${DATA_VER}`
            : `/api/grammar/${lang}/exams`;
        let res = await fetch(primaryUrl);
        if (!res.ok) {
            res = await fetch(`/data/grammar_${lang}_exams.json?v=${DATA_VER}`);
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        examsByLang[lang] = json;
        return json;
    }

    function getExamForFromLevel(lang, fromLevel) {
        const pack = examsByLang[lang];
        if (!pack || !Array.isArray(pack.exams)) return null;
        return pack.exams.find(e => e.from_level === fromLevel) || null;
    }

    function getExamUnlockingLevel(lang, targetLevel) {
        const pack = examsByLang[lang];
        if (!pack || !Array.isArray(pack.exams)) return null;
        return pack.exams.find(e => e.to_level === targetLevel) || null;
    }

    function updateDevUnlockButtonUI() {
        const btn = document.getElementById('gmDevUnlockBtn');
        if (!btn) return;
        const unlocked = isDevUnlocked();
        const isDev = isDevOnlyUnlocked();
        if (unlocked) {
            btn.classList.remove('hidden');
            btn.classList.add('unlocked');
            btn.innerHTML = isDev
                ? `${SVG_LOCK} <span>Lock Dev</span>`
                : `${SVG_LOCK} <span>Student Access</span>`;
            btn.title = isDev
                ? 'Developer unlock active. Click to re-lock.'
                : 'Private Student Access active. Click to lock.';
        } else {
            btn.classList.remove('unlocked');
            btn.classList.add('hidden');
            btn.innerHTML = `${SVG_KEY}`;
            btn.title = '';
        }
    }

    window.handleDevUnlockClick = function () {
        if (isDevUnlocked()) {
            try { localStorage.removeItem(DEV_UNLOCK_KEY); } catch (e) {}
            if (window.TalkVanceAccess && typeof window.TalkVanceAccess.lockStudent === 'function') {
                window.TalkVanceAccess.lockStudent();
            } else {
                try { localStorage.removeItem('talkvance_private_student'); } catch (e) {}
            }
            updateDevUnlockButtonUI();
            showGrammarLockToast('Access locked, normal level-up progression restored.');
            if (activeModule) {
                maxUnlockedStep = currentStep;
                goToGrammarStep(currentStep, false);
            } else if (activeExam) {
                renderExamStage();
            } else if (activeHubStage === 'modules') {
                selectGrammarLevel(activeLevel);
            } else if (activeHubStage === 'level') {
                renderGrammarLevelBento();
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
            showGrammarLockToast('Developer Mode Active: All levels, modules, steps & exam skips unlocked!');
            if (activeModule) {
                maxUnlockedStep = getTotalSteps(activeModule);
                goToGrammarStep(currentStep, false);
            } else if (activeExam) {
                renderExamStage();
            } else if (activeHubStage === 'modules') {
                selectGrammarLevel(activeLevel);
            } else if (activeHubStage === 'level') {
                renderGrammarLevelBento();
            }
        } else {
            if (errEl) {
                errEl.textContent = 'Incorrect code. Please try again.';
                errEl.classList.remove('hidden');
            }
        }
    };

    // -------------------------------------------------------------------------
    // Curriculum Hub: Choose Language -> Choose Level (with Skip-Ahead) -> Modules
    // -------------------------------------------------------------------------
    function setGrammarHubStage(stage) {
        activeHubStage = stage;
        const langEl = document.getElementById('gmLangStage');
        const trackEl = document.getElementById('gmEnTrackStage');
        const levelEl = document.getElementById('gmLevelStage');
        const modsEl = document.getElementById('gmModulesStage');
        if (langEl) langEl.classList.toggle('hidden', stage !== 'lang');
        if (trackEl) trackEl.classList.toggle('hidden', stage !== 'en_track');
        if (levelEl) levelEl.classList.toggle('hidden', stage !== 'level');
        if (modsEl) modsEl.classList.toggle('hidden', stage !== 'modules');
    }

    function renderEnglishTrackChoices() {
        const box = document.getElementById('gmEnTrackChoices');
        if (!box) return;
        const icons = window.TalkVanceIcons;
        const enFlag = icons ? icons.renderFlag('en', 42) : '';
        const idFlag = icons ? icons.renderFlag('id', 42) : '';
        const azFlag = icons ? icons.renderFlag('az', 42) : '';
        box.innerHTML = `
            <button type="button" class="gm-track-choice-card has-photo" onclick="selectEnglishGrammarTrack('en')">
                <div class="gm-track-photo-banner">
                    <img src="/static/images/lang_cards/en.webp?v=${DATA_VER}" alt="London" loading="eager" decoding="async">
                </div>
                <div class="gm-track-choice-body">
                    <div class="gm-track-choice-head">
                        ${enFlag}
                        <div>
                            <div class="gm-track-choice-title">Learn in English</div>
                            <span class="gm-track-choice-meta">Full English Explanations · A1 to C2</span>
                        </div>
                    </div>
                    <div class="gm-track-choice-sub">Speaking-first modules, color-coded formulas, pronunciation tips, and skip-ahead Level-Up Exams in English.</div>
                </div>
            </button>
            <button type="button" class="gm-track-choice-card has-photo" onclick="selectEnglishGrammarTrack('en_id')">
                <div class="gm-track-photo-banner">
                    <img src="/static/images/lang_cards/id.webp?v=${DATA_VER}" alt="Bali, Indonesia" loading="eager" decoding="async">
                </div>
                <div class="gm-track-choice-body">
                    <div class="gm-track-choice-head">
                        ${idFlag}
                        <div>
                            <div class="gm-track-choice-title">Belajar dalam Bahasa Indonesia</div>
                            <span class="gm-track-choice-meta">Panduan Bahasa Indonesia · A1 hingga C2</span>
                        </div>
                    </div>
                    <div class="gm-track-choice-sub">Belajar Bahasa Inggris dari nol hingga mahir dengan penjelasan Bahasa Indonesia santai, rumus warna, dan Ujian Imersi Bertahap.</div>
                </div>
            </button>
            <button type="button" class="gm-track-choice-card has-photo" onclick="selectEnglishGrammarTrack('en_az')">
                <div class="gm-track-photo-banner">
                    <img src="/static/images/lang_cards/az.webp?v=${DATA_VER}" alt="Baku, Azerbaijan" loading="eager" decoding="async">
                </div>
                <div class="gm-track-choice-body">
                    <div class="gm-track-choice-head">
                        ${azFlag}
                        <div>
                            <div class="gm-track-choice-title">Azərbaycan dilində öyrən</div>
                            <span class="gm-track-choice-meta">Azərbaycan dili izahı + B2-C2 İmmersiya · Pre-A1-dən C2-yə</span>
                        </div>
                    </div>
                    <div class="gm-track-choice-sub">İngilis dilini sıfırdan Azərbaycan dili izahı, rəngli düsturlar, danışıq metodu və Keçid İmtahanları ilə öyrənin.</div>
                </div>
            </button>
        `;
    }

    function updateEnglishTrackToggleUI() {
        const wrap = document.getElementById('gmEnTrackSwitchWrap');
        const btnEn = document.getElementById('gmTrackBtnEn');
        const btnId = document.getElementById('gmTrackBtnEnId');
        const btnAz = document.getElementById('gmTrackBtnEnAz');
        const isEnFamily = activeGrammarLang === 'en' || activeGrammarLang === 'en_id' || activeGrammarLang === 'en_az';
        if (wrap) wrap.classList.toggle('hidden', !isEnFamily);
        if (btnEn) btnEn.classList.toggle('active', activeGrammarLang === 'en');
        if (btnId) btnId.classList.toggle('active', activeGrammarLang === 'en_id');
        if (btnAz) btnAz.classList.toggle('active', activeGrammarLang === 'en_az');
    }

    window.selectEnglishGrammarTrack = async function (trackCode) {
        activeGrammarLang = (trackCode === 'en_id' || trackCode === 'en_az') ? trackCode : 'en';
        if (activeGrammarLang === 'en_id') {
            selectedL1 = 'id';
            try { localStorage.setItem(L1_KEY, 'id'); } catch (e) {}
        } else if (activeGrammarLang === 'en_az') {
            selectedL1 = 'az';
            try { localStorage.setItem(L1_KEY, 'az'); } catch (e) {}
        }
        activeLevel = getLangLevels(activeGrammarLang)[0];
        const titleEl = document.getElementById('gmLevelStageTitle');
        if (titleEl) {
            titleEl.textContent = activeGrammarLang === 'en_id'
                ? 'Pilih Level Bahasa Inggris (Panduan Bahasa Indonesia)'
                : activeGrammarLang === 'en_az'
                ? 'İngilis Dili Səviyyəsini Seçin (Azərbaycan dili)'
                : 'Choose English Level';
        }
        updateEnglishTrackToggleUI();
        setGrammarHubStage('level');
        const gHub = document.getElementById('grahamGrammarBanner');
        if (gHub && window.TalkVanceMascots) {
            const g = window.TalkVanceMascots.grahamGrammarLine('hub', 0, activeGrammarLang === 'en_id');
            gHub.innerHTML = window.TalkVanceMascots.renderCoachCard('graham', {
                variant: 'banner', size: 'md', animated: true,
                badge: g.badge, title: g.title, message: g.message, tip: g.tip,
            });
        }
        try {
            await Promise.all([loadLevelData(activeLevel, activeGrammarLang), loadExamsForLang(activeGrammarLang)]);
        } catch (e) {}
        populateL1Selectors();
        renderGrammarLevelBento();
    };

    window.switchEnglishGrammarTrack = async function (trackCode) {
        if (trackCode === activeGrammarLang) return;
        await window.selectEnglishGrammarTrack(trackCode);
    };

    function renderGrammarLangBento() {
        const container = document.getElementById('gmLangBento');
        if (!container) return;
        container.classList.remove('tv-bento-grid', 'gm-lang-bento-grid');
        container.classList.add('gm-lang-carousel-host');
        const icons = window.TalkVanceIcons;
        const cardsHtml = GRAMMAR_LANGUAGES.map(lang => {
            const flagHtml = icons ? icons.renderFlag(lang.code, 74) : '';
            const photoUrl = `${lang.img || ('/static/images/lang_cards/' + lang.code + '.webp')}?v=${DATA_VER}`;
            return `
                <button type="button" class="gm-lang-slide-card ${lang.live ? 'live' : 'coming-soon'}" data-lang="${lang.code}" onclick="if(!window.__gmCarouselDragged)selectGrammarLanguage('${lang.code}')">
                    <div class="gm-lang-photo-wrap">
                        <img src="${photoUrl}" alt="${esc(lang.name)}" class="gm-lang-photo" loading="eager" decoding="async" draggable="false">
                    </div>
                    <div class="gm-lang-flag-center">${flagHtml}</div>
                    <div class="gm-lang-card-body">
                        <strong class="gm-lang-card-name">${esc(lang.name)}</strong>
                        <span class="gm-lang-card-level">${esc(lang.meta)}</span>
                    </div>
                </button>
            `;
        }).join('');

        container.innerHTML = `
            <div class="gm-lang-carousel-shell">
                <button type="button" id="gmLangPrevBtn" class="gm-lang-nav-btn prev" aria-label="Previous languages" onclick="slideGrammarLangCarousel(-1)">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
                </button>
                <div id="gmLangTrack" class="gm-lang-carousel-track" tabindex="0" aria-label="Language courses carousel">
                    ${cardsHtml}
                </div>
                <button type="button" id="gmLangNextBtn" class="gm-lang-nav-btn next" aria-label="Next languages" onclick="slideGrammarLangCarousel(1)">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
            </div>
            <div id="gmLangDots" class="gm-lang-dots" aria-hidden="true"></div>
        `;

        const track = document.getElementById('gmLangTrack');
        if (!track) return;

        const updateCarouselUI = () => {
            const prevBtn = document.getElementById('gmLangPrevBtn');
            const nextBtn = document.getElementById('gmLangNextBtn');
            const dotsEl = document.getElementById('gmLangDots');
            const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
            if (prevBtn) prevBtn.disabled = track.scrollLeft <= 6;
            if (nextBtn) nextBtn.disabled = track.scrollLeft >= maxScroll - 6;
            if (dotsEl) {
                const firstCard = track.querySelector('.gm-lang-slide-card');
                const gap = 22;
                const step = firstCard ? (firstCard.offsetWidth + gap) : 300;
                const visible = Math.max(1, Math.round((track.clientWidth + gap) / step));
                const positions = Math.max(1, GRAMMAR_LANGUAGES.length - visible + 1);
                const activeIdx = Math.max(0, Math.min(positions - 1, Math.round(track.scrollLeft / step)));
                if (dotsEl.childElementCount !== positions) {
                    dotsEl.innerHTML = Array.from({ length: positions }, (_, i) =>
                        `<button type="button" class="gm-lang-dot${i === activeIdx ? ' active' : ''}" onclick="scrollGrammarLangTo(${i})" aria-label="Slide ${i + 1}"></button>`
                    ).join('');
                } else {
                    Array.from(dotsEl.children).forEach((d, i) => d.classList.toggle('active', i === activeIdx));
                }
            }
        };

        window.slideGrammarLangCarousel = function (dir) {
            const firstCard = track.querySelector('.gm-lang-slide-card');
            const step = firstCard ? (firstCard.offsetWidth + 22) : 320;
            track.scrollBy({ left: dir * step, behavior: 'smooth' });
        };

        window.scrollGrammarLangTo = function (idx) {
            const firstCard = track.querySelector('.gm-lang-slide-card');
            const step = firstCard ? (firstCard.offsetWidth + 22) : 320;
            track.scrollTo({ left: idx * step, behavior: 'smooth' });
        };

        let isDown = false, startX = 0, startScroll = 0;
        window.__gmCarouselDragged = false;
        track.addEventListener('pointerdown', (e) => {
            if (e.pointerType !== 'mouse') return;
            isDown = true;
            window.__gmCarouselDragged = false;
            startX = e.clientX;
            startScroll = track.scrollLeft;
            track.classList.add('is-dragging');
        });
        window.addEventListener('pointermove', (e) => {
            if (!isDown) return;
            const dx = e.clientX - startX;
            if (Math.abs(dx) > 6) window.__gmCarouselDragged = true;
            track.scrollLeft = startScroll - dx;
        });
        window.addEventListener('pointerup', () => {
            if (!isDown) return;
            isDown = false;
            track.classList.remove('is-dragging');
            setTimeout(() => { window.__gmCarouselDragged = false; }, 60);
        });
        track.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') { e.preventDefault(); window.slideGrammarLangCarousel(1); }
            if (e.key === 'ArrowLeft') { e.preventDefault(); window.slideGrammarLangCarousel(-1); }
        });
        track.addEventListener('scroll', updateCarouselUI, { passive: true });
        window.addEventListener('resize', updateCarouselUI);
        requestAnimationFrame(updateCarouselUI);
    }

    function getLevelCardPalette(lvl, idx) {
        const palettes = [
            'linear-gradient(135deg, #0ea5e9 0%, #38bdf8 100%)',
            'linear-gradient(135deg, #06b6d4 0%, #10b981 100%)',
            'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
            'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            'linear-gradient(135deg, #8b5cf6 0%, #c084fc 100%)',
            'linear-gradient(135deg, #ec4899 0%, #f97316 100%)',
            'linear-gradient(135deg, #f59e0b 0%, #eab308 100%)',
            'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)',
        ];
        return palettes[idx % palettes.length];
    }

    function renderGrammarLevelBento() {
        const container = document.getElementById('gmLevelBento');
        if (!container) return;
        container.classList.remove('tv-bento-grid');
        container.classList.add('gm-level-pathway');
        const icons = window.TalkVanceIcons;
        const prog = loadProgress();
        const examStore = loadExamStore();
        const levels = getLangLevels(activeGrammarLang);
        const metaMap = getLangLevelMeta(activeGrammarLang);
        const curMap = curriculaByLang[activeGrammarLang] || {};
        const topLvl = levels[levels.length - 1];
        const finalExam = getExamForFromLevel(activeGrammarLang, topLvl);
        const hasFinalCard = Boolean(finalExam && (finalExam.is_final || topLvl === 'C2'));
        let shouldPlayUnlockChime = false;

        const parts = [];
        levels.forEach((lvl, idx) => {
            const info = metaMap[lvl] || { name: lvl, count: 0, range: '', prefix: '' };
            const levelIcon = icons ? icons.renderLevelBadge(lvl, 52) : '';
            const bannerGrad = getLevelCardPalette(lvl, idx);

            if (info.comingSoon) {
                parts.push(`
                    <div class="gm-level-node">
                        <button type="button" class="gm-level-path-card coming-soon" onclick="handleLevelCardClick('${esc(lvl)}')">
                            <div class="gm-level-card-banner" style="background:${bannerGrad};">
                                <span class="gm-level-step-chip">Stage ${idx + 1}</span>
                                <span class="gm-soon-badge">Coming Soon</span>
                            </div>
                            <div class="gm-level-emblem-center">${levelIcon}</div>
                            <div class="gm-level-card-body">
                                <strong class="gm-level-card-name">${esc(lvl)}</strong>
                                <span class="gm-level-card-sub">${esc(info.name)}</span>
                                <span class="gm-level-card-meta">${esc(info.range)}</span>
                            </div>
                        </button>
                    </div>
                `);
                return;
            }

            const cur = curMap[lvl];
            const mods = (cur && cur.modules) || [];
            const total = mods.length || info.count;
            let doneCount = 0;
            if (mods.length) {
                doneCount = mods.filter(m => prog[m.id] && prog[m.id].completed).length;
            } else {
                doneCount = Object.keys(prog).filter(k => k.startsWith(info.prefix) && prog[k] && prog[k].completed).length;
            }
            const unlocked = isLevelUnlocked(activeGrammarLang, lvl);
            const prevLvl = idx > 0 ? levels[idx - 1] : null;
            const nextLvl = idx < levels.length - 1 ? levels[idx + 1] : null;
            const lvlExam = getExamForFromLevel(activeGrammarLang, lvl);
            const lvlExamRes = lvlExam ? examStore.results[lvlExam.id] : null;
            const c2Exam = (lvl === 'C2') ? getExamForFromLevel(activeGrammarLang, 'C2') : null;
            const c2Res = c2Exam ? examStore.results[c2Exam.id] : null;
            const pct = total > 0 ? Math.min(100, Math.round((doneCount / total) * 100)) : 0;

            const isLevelCompleted = Boolean((total > 0 && doneCount >= total) || (lvlExamRes && lvlExamRes.passed));
            const explicitlyNextOpen = Boolean(nextLvl && ((examStore.unlockedLevels[activeGrammarLang] || []).includes(nextLvl)));
            const connectorPassed = isLevelCompleted || explicitlyNextOpen;
            const justLit = justPassedLevelKey === `${activeGrammarLang}:${lvl}`;
            if (justLit) shouldPlayUnlockChime = true;

            const badgeHtml = c2Res && c2Res.distinction
                ? `<span class="gm-level-pill passed">Distinction ${c2Res.best}%</span>`
                : c2Res && c2Res.passed
                ? `<span class="gm-level-pill passed">Certified ${c2Res.best}%</span>`
                : isLevelCompleted
                ? `<span class="gm-level-pill passed">${SVG_CHECK} Passed</span>`
                : unlocked
                ? `<span class="gm-level-pill live">${doneCount} / ${total}</span>`
                : `<span class="gm-level-pill locked">${SVG_LOCK} Skip Exam</span>`;

            const metaLine = unlocked
                ? `${info.range}`
                : `Pass ${prevLvl} -> ${lvl} Exam to skip here`;

            parts.push(`
                <div class="gm-level-node">
                    <button type="button" class="gm-level-path-card ${isLevelCompleted ? 'is-passed' : (unlocked ? 'live' : 'locked-skip')}" onclick="handleLevelCardClick('${esc(lvl)}')">
                        <div class="gm-level-card-banner" style="background:${bannerGrad};">
                            <span class="gm-level-step-chip">Stage ${idx + 1}</span>
                            ${badgeHtml}
                        </div>
                        <div class="gm-level-emblem-center">${levelIcon}</div>
                        <div class="gm-level-card-body">
                            <strong class="gm-level-card-name">${esc(lvl)}</strong>
                            <span class="gm-level-card-sub">${esc(info.name)}</span>
                            <div class="gm-level-mini-bar" aria-hidden="true"><span style="width:${isLevelCompleted ? 100 : pct}%;"></span></div>
                            <span class="gm-level-card-meta">${esc(metaLine)}</span>
                        </div>
                    </button>
                </div>
            `);

            // Solid connecting line pathway between consecutive levels (and into Final Exam)
            if (idx < levels.length - 1 || hasFinalCard) {
                parts.push(`
                    <div class="gm-level-line-connector ${connectorPassed ? 'is-passed' : ''} ${justLit ? 'just-lit' : ''}" aria-hidden="true">
                        <span class="gm-line-node"></span>
                        <span class="gm-line-track"><span class="gm-line-fill"></span></span>
                        <span class="gm-line-node"></span>
                    </div>
                `);
            }
        });

        // Add Final Mastery / Capstone Exam quick card at end of level pathway
        if (hasFinalCard) {
            const res = examStore.results[finalExam.id];
            const topOpen = isLevelUnlocked(activeGrammarLang, topLvl);
            const finalPassed = Boolean(res && res.passed);
            const finalIcon = icons ? icons.renderLevelBadge('FINAL', 52) : `<span class="tv-lang-pill">${SVG_TROPHY}</span>`;
            const examCardTitle = topLvl === 'N1'
                ? 'JLPT N1 Capstone'
                : topLvl === 'Level 6'
                ? 'TOPIK 6 Capstone'
                : `${topLvl} Final Mastery`;
            parts.push(`
                <div class="gm-level-node">
                    <button type="button" class="gm-level-path-card gm-level-final-card ${finalPassed ? 'is-passed' : (topOpen ? 'live' : 'locked-skip')}" onclick="handleFinalExamCardClick()">
                        <div class="gm-level-card-banner" style="background:linear-gradient(135deg, #f59e0b 0%, #ea580c 100%);">
                            <span class="gm-level-step-chip">Capstone</span>
                            <span class="gm-level-pill ${finalPassed ? 'passed' : 'live'}">${finalPassed ? `Passed ${res.best}%` : 'Final Exam'}</span>
                        </div>
                        <div class="gm-level-emblem-center">${finalIcon}</div>
                        <div class="gm-level-card-body">
                            <strong class="gm-level-card-name">${esc(examCardTitle)}</strong>
                            <span class="gm-level-card-sub">15-Task Speaking Certification</span>
                            <span class="gm-level-card-meta">75% Pass · 90%+ Distinction</span>
                        </div>
                    </button>
                </div>
            `);
        }

        container.innerHTML = parts.join('');
        if (shouldPlayUnlockChime) {
            justPassedLevelKey = null;
            if (window.TalkVanceSFX) {
                setTimeout(() => window.TalkVanceSFX.playPathUnlock(), 140);
            }
        }
    }

    window.handleLevelCardClick = async function (lvl) {
        const metaMap = getLangLevelMeta(activeGrammarLang);
        if (metaMap[lvl] && metaMap[lvl].comingSoon) {
            showGrammarLockToast(`${getLangName()} ${lvl} modules are coming soon!`);
            return;
        }
        if (isLevelUnlocked(activeGrammarLang, lvl)) {
            selectGrammarLevel(lvl);
            return;
        }
        // Locked higher level -> offer Skip-Ahead Level-Up Exam!
        try {
            await loadExamsForLang(activeGrammarLang);
        } catch (e) {
            showGrammarLockToast('Could not load Level-Up exams. Please refresh.');
            return;
        }
        const exam = getExamUnlockingLevel(activeGrammarLang, lvl);
        if (!exam) {
            selectGrammarLevel(lvl);
            return;
        }
        const levels = getLangLevels(activeGrammarLang);
        const targetIdx = levels.indexOf(lvl);
        const skippedList = levels.slice(0, targetIdx).join(', ');
        const titleEl = document.getElementById('gmSkipGateTitle');
        const descEl = document.getElementById('gmSkipGateDesc');
        const btnEl = document.getElementById('gmSkipGateStartBtn');
        if (titleEl) titleEl.textContent = `Skip Ahead to ${lvl} (${getLangName()})`;
        if (descEl) {
            descEl.innerHTML = `Already comfortable with <strong>${esc(skippedList)}</strong>? Pass the <strong>${esc(exam.title)}</strong> (${exam.part1.length + exam.part2.length + exam.part3.length} speaking tasks, 75%+ overall) to skip ${esc(skippedList)} entirely and unlock <strong>${esc(lvl)}</strong> right away!`;
        }
        if (btnEl) {
            btnEl.textContent = `Start ${exam.from_level} -> ${exam.to_level} Exam ->`;
            btnEl.onclick = () => {
                closeSkipGateModal();
                openGrammarExam(exam.id, 'level');
            };
        }
        const modal = document.getElementById('gmSkipGateModal');
        if (modal) modal.classList.remove('hidden');
    };

    window.handleFinalExamCardClick = async function () {
        try {
            await loadExamsForLang(activeGrammarLang);
        } catch (e) {
            showGrammarLockToast('Could not load Final Mastery Exam.');
            return;
        }
        const levels = getLangLevels(activeGrammarLang);
        const topLvl = levels[levels.length - 1];
        const prevLvl = levels.length > 1 ? levels[levels.length - 2] : topLvl;
        const finalExam = getExamForFromLevel(activeGrammarLang, topLvl);
        if (!finalExam) return;
        if (!isLevelUnlocked(activeGrammarLang, topLvl)) {
            const prevExam = getExamUnlockingLevel(activeGrammarLang, topLvl);
            const titleEl = document.getElementById('gmSkipGateTitle');
            const descEl = document.getElementById('gmSkipGateDesc');
            const btnEl = document.getElementById('gmSkipGateStartBtn');
            if (titleEl) titleEl.textContent = `${topLvl} Final Mastery Exam (${getLangName()})`;
            if (descEl) {
                descEl.innerHTML = `Ready to prove ${esc(topLvl)} mastery? You can take the <strong>${esc(finalExam.title)}</strong> directly, or pass <strong>${esc(prevExam ? prevExam.title : `${prevLvl} -> ${topLvl}`)}</strong> to unlock Stage ${esc(topLvl)} lessons first.`;
            }
            if (btnEl) {
                btnEl.textContent = `Take ${topLvl} Final Mastery Exam ->`;
                btnEl.onclick = () => {
                    closeSkipGateModal();
                    openGrammarExam(finalExam.id, 'level');
                };
            }
            const modal = document.getElementById('gmSkipGateModal');
            if (modal) modal.classList.remove('hidden');
            return;
        }
        openGrammarExam(finalExam.id, 'level');
    };

    window.closeSkipGateModal = function () {
        const modal = document.getElementById('gmSkipGateModal');
        if (modal) modal.classList.add('hidden');
    };

    window.selectGrammarLanguage = async function (code) {
        const lang = GRAMMAR_LANGUAGES.find(l => l.code === code);
        if (!lang) return;
        if (!lang.live) {
            showGrammarLockToast(`${lang.name} grammar curriculum is in preparation.`);
            return;
        }
        if (code === 'en') {
            renderEnglishTrackChoices();
            setGrammarHubStage('en_track');
            return;
        }
        activeGrammarLang = code;
        activeLevel = getLangLevels(code)[0];
        const titleEl = document.getElementById('gmLevelStageTitle');
        if (titleEl) titleEl.textContent = `Choose ${getLangName(code)} Level`;
        updateEnglishTrackToggleUI();
        setGrammarHubStage('level');
        const gHub = document.getElementById('grahamGrammarBanner');
        if (gHub && window.TalkVanceMascots) {
            const g = window.TalkVanceMascots.grahamGrammarLine('hub', 0, activeGrammarLang === 'en_id');
            gHub.innerHTML = window.TalkVanceMascots.renderCoachCard('graham', {
                variant: 'banner', size: 'md', animated: true,
                badge: g.badge, title: g.title, message: g.message, tip: g.tip,
            });
        }
        if (window.TalkVanceAudio && typeof window.TalkVanceAudio.warmLanguage === 'function') {
            window.TalkVanceAudio.warmLanguage(getSpeechLang(code), { mascot: 'graham', label: getLangName(code) });
        }
        try {
            await loadExamsForLang(code);
        } catch (e) {}
        populateL1Selectors();
        renderGrammarLevelBento();
    };

    window.backToGrammarLanguages = function () {
        renderGrammarLangBento();
        setGrammarHubStage('lang');
    };

    window.backToGrammarLevels = function () {
        renderGrammarLevelBento();
        setGrammarHubStage('level');
    };

    async function initGrammarApp() {
        updateDevUnlockButtonUI();
        renderGrammarLangBento();
        setGrammarHubStage('lang');
        try {
            await Promise.all([loadLevelData('A1', 'en'), loadExamsForLang('en')]);
            populateL1Selectors();
        } catch (err) {
            console.error('Failed to preload grammar A1 curriculum:', err);
        }
    }

    function populateL1Selectors() {
        const curMap = curriculaByLang[activeGrammarLang] || {};
        const cur = curMap[activeLevel] || Object.values(curMap)[0];
        const opts = (cur && cur.l1_options) || (isEnglishPromptTrack()
            ? [{ code: 'en', label: '[EN] English Prompts' }]
            : [{ code: 'id', label: '[ID] Indonesian' }, { code: 'tr', label: '[TR] Turkish' }]);
        const effL1 = isEnglishPromptTrack() ? 'en' : selectedL1;
        const html = opts.map(o => `<option value="${o.code}" ${o.code === effL1 ? 'selected' : ''}>${esc(o.label)}</option>`).join('');
        ['hubL1Select', 'step4L1Select'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.innerHTML = html;
        });
    }

    window.changeGrammarL1 = function (code) {
        if (isEnglishPromptTrack()) return;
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

    function isModuleUnlockedInLevel(mod, idxInLevel, modsInLevel, prog) {
        if (isDevUnlocked()) return true;
        if (!isLevelUnlocked(activeGrammarLang, mod.level || activeLevel)) return false;
        // First module of ANY unlocked level is immediately open (vital when skipping ahead!)
        if (idxInLevel === 0) return true;
        const prevMod = modsInLevel[idxInLevel - 1];
        return Boolean(prevMod && prog[prevMod.id] && prog[prevMod.id].completed);
    }

    window.selectGrammarLevel = async function (level) {
        const levels = getLangLevels(activeGrammarLang);
        activeLevel = levels.includes(level) ? level : levels[0];
        setGrammarHubStage('modules');

        const grid = document.getElementById('grammarModuleGrid');
        const banner = document.getElementById('levelSummaryBanner');
        if (!grid) return;

        let cur = (curriculaByLang[activeGrammarLang] || {})[activeLevel];
        if (!cur) {
            grid.innerHTML = window.TalkVanceUI
                ? window.TalkVanceUI.skeletonCards(6)
                : `<div class="gm-empty-state">Loading ${esc(getLangName())} ${esc(activeLevel)} micro-modules...</div>`;
            try {
                cur = await loadLevelData(activeLevel, activeGrammarLang);
            } catch (e) {
                grid.innerHTML = `<div class="gm-empty-state">Could not load ${esc(activeLevel)} curriculum. Please refresh.</div>`;
                return;
            }
        }
        try { await loadExamsForLang(activeGrammarLang); } catch (e) {}
        populateL1Selectors();

        const prog = loadProgress();
        const examStore = loadExamStore();
        const mods = (cur && cur.modules) || [];
        const completedCount = mods.filter(m => prog[m.id] && prog[m.id].completed).length;
        const devOpen = isDevUnlocked();
        const levelExam = getExamForFromLevel(activeGrammarLang, activeLevel);

        if (banner) {
            const modeTag = devOpen ? 'Developer Test Mode (All Open)' : 'Sequential mastery + Level-Up Exam';
            const modPct = mods.length > 0 ? Math.min(100, Math.round((completedCount / mods.length) * 100)) : 0;
            const examBtn = levelExam
                ? `<button type="button" class="action-btn next-btn gm-stage-arrow" style="margin-left:auto;padding:7px 14px;font-size:0.84rem;" onclick="openGrammarExam('${esc(levelExam.id)}', 'modules')"><span>${levelExam.is_final ? 'Take Final Mastery Exam' : `Take ${esc(levelExam.from_level)} &rarr; ${esc(levelExam.to_level)} Exam`}</span> <span class="tv-arrow-slide" aria-hidden="true">&#8594;</span></button>`
                : '';
            banner.innerHTML = `
                <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;width:100%;">
                    <div style="flex:1;min-width:220px;">
                        <strong>${esc(cur.level_title)}</strong> <span>${completedCount} / ${mods.length} modules complete &bull; ${modeTag}</span>
                        <div class="gm-level-mini-bar" style="margin-top:6px;max-width:240px;" aria-hidden="true"><span style="width:${modPct}%;"></span></div>
                    </div>
                    ${examBtn}
                </div>
            `;
        }
        const gHubMods = document.getElementById('grahamGrammarBanner');
        if (gHubMods && window.TalkVanceMascots) {
            const g = window.TalkVanceMascots.grahamGrammarLine('hub', completedCount, activeGrammarLang === 'en_id');
            gHubMods.innerHTML = window.TalkVanceMascots.renderCoachCard('graham', {
                variant: 'banner', size: 'md', animated: true,
                badge: g.badge,
                title: `${completedCount}/${mods.length} modules complete`,
                message: completedCount > 0 ? `${completedCount}/${mods.length} modules complete - keep your speaking streak going!` : g.message,
                tip: g.tip,
            });
        }

        const icons = window.TalkVanceIcons;
        grid.classList.remove('gm-module-grid');
        grid.classList.add('gm-module-pathway');
        let shouldPlayDotChime = false;
        const modParts = [];

        mods.forEach((m, idx) => {
            const p = prog[m.id];
            const isPassed = Boolean(p && p.completed);
            const justLit = justPassedModuleId === m.id;
            if (justLit) shouldPlayDotChime = true;
            const unlocked = isModuleUnlockedInLevel(m, idx, mods, prog);
            const prevMod = idx > 0 ? mods[idx - 1] : null;
            const modIcon = icons ? icons.renderModuleBadge(m, idx, 38) : '';
            const stepCount = getTotalSteps(m);
            const badge = isPassed
                ? `<span class="gm-mod-done">${SVG_CHECK} Best ${p.best}%</span>`
                : unlocked
                ? `<span class="gm-mod-tag">${stepCount} Guided Steps</span>`
                : `<span class="gm-mod-locked-pill">${SVG_LOCK} Locked</span>`;
            modParts.push(`
                <article class="gm-mod-path-card ${isPassed ? 'is-passed' : ''} ${unlocked ? '' : 'locked'}" onclick="openGrammarModule('${esc(m.id)}', '${esc(activeLevel)}')" title="${unlocked ? esc(m.title) : `Complete Module ${prevMod ? prevMod.number : ''} first to unlock`}">
                    <div class="gm-mod-top">
                        <div class="tv-bento-lead">
                            ${modIcon}
                            <span class="gm-mod-num">${esc(m.level)} • Module ${esc(m.number)}</span>
                        </div>
                        ${badge}
                    </div>
                    <h3 class="gm-mod-title">${esc(m.title)}</h3>
                    <p class="gm-mod-desc">${esc(m.short_desc)}</p>
                    <div class="gm-mod-footer">
                        <span class="gm-mod-cta">${!unlocked ? `Complete Module ${prevMod ? prevMod.number : ''} to Unlock` : (isPassed ? 'Practice Again →' : 'Start Lesson →')}</span>
                    </div>
                </article>
            `);

            if (idx < mods.length - 1 || levelExam) {
                modParts.push(`
                    <div class="gm-mod-dot-connector ${isPassed ? 'is-passed' : ''} ${justLit ? 'just-lit' : ''}" aria-hidden="true">
                        <span class="gm-path-dot"></span>
                        <span class="gm-path-dot"></span>
                        <span class="gm-path-dot"></span>
                        <span class="gm-path-dot"></span>
                    </div>
                `);
            }
        });

        // Append Level-Up / Final Mastery Exam card at end of module dotted pathway!
        if (levelExam) {
            const exRes = examStore.results[levelExam.id];
            const exPassed = Boolean(exRes && exRes.passed);
            const totalTasks = levelExam.part1.length + levelExam.part2.length + levelExam.part3.length;
            const examIcon = icons ? icons.renderLevelBadge(levelExam.is_final ? 'FINAL' : levelExam.to_level, 38) : SVG_TROPHY;
            const statusPill = exRes && exRes.distinction
                ? `<span class="gm-mod-done">${SVG_CHECK} Distinction ${exRes.best}%</span>`
                : exPassed
                ? `<span class="gm-mod-done">${SVG_CHECK} Passed ${exRes.best}%</span>`
                : `<span class="gm-mod-tag">${totalTasks} Speaking Tasks</span>`;
            modParts.push(`
                <article class="gm-mod-path-card gm-exam-module-card ${exPassed ? 'is-passed' : ''}" onclick="openGrammarExam('${esc(levelExam.id)}', 'modules')">
                    <div class="gm-mod-top">
                        <div class="tv-bento-lead">
                            ${examIcon}
                            <span class="gm-mod-num">${levelExam.is_final ? 'FINAL CAPSTONE EXAM' : `LEVEL-UP EXAM (${esc(levelExam.from_level)} -> ${esc(levelExam.to_level)})`}</span>
                        </div>
                        ${statusPill}
                    </div>
                    <h3 class="gm-mod-title">${esc(levelExam.title)}</h3>
                    <p class="gm-mod-desc">${levelExam.is_final ? 'Certify full spoken rhetoric & mastery across all 3 weighted speaking parts (75% pass, 90%+ Distinction).' : `Prove ${esc(levelExam.from_level)} speaking mastery (75%+ weighted score) to unlock Stage ${esc(levelExam.to_level)} immediately.`}</p>
                    <div class="gm-mod-footer">
                        <span class="gm-mod-cta">${exPassed ? 'Retake Speaking Exam →' : 'Start Speaking Exam →'}</span>
                    </div>
                </article>
            `);
        }

        grid.innerHTML = modParts.join('');
        if (shouldPlayDotChime) {
            justPassedModuleId = null;
            if (window.TalkVanceSFX) {
                setTimeout(() => window.TalkVanceSFX.playDotUnlock(), 140);
            }
        }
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
        lockToastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
    }

    // -------------------------------------------------------------------------
    // Lesson Studio Open / Close & Sequential 6-Slide Navigation
    // -------------------------------------------------------------------------
    window.openGrammarModule = async function (moduleId, levelHint) {
        const lvl = levelHint || activeLevel || getLangLevels()[0];
        let cur = (curriculaByLang[activeGrammarLang] || {})[lvl];
        if (!cur) {
            try { cur = await loadLevelData(lvl, activeGrammarLang); } catch (e) { return; }
        }
        const mods = (cur && cur.modules) || [];
        const idx = mods.findIndex(m => m.id === moduleId);
        if (idx < 0) return;
        const mod = mods[idx];

        const prog = loadProgress();
        if (!isModuleUnlockedInLevel(mod, idx, mods, prog)) {
            const prevMod = mods[idx - 1];
            showGrammarLockToast(`Complete Module ${prevMod ? prevMod.number : ''} first to unlock Module ${mod.number} (${mod.title}).`);
            return;
        }

        activeLevel = mod.level || lvl;
        activeModule = mod;
        currentStep = 1;
        maxUnlockedStep = isDevUnlocked() ? getTotalSteps(mod) : 1;

        step3Index = 0;
        step3Scores = (mod.read_aloud || [null, null, null]).map(() => null);
        optSpotState = (mod.spot_wrong || []).map(() => ({ status: 'pending', input: '' }));
        optWordState = (mod.word_formation || []).map(() => ({ status: 'pending', input: '' }));
        optMcState = (mod.multiple_choice || []).map(() => ({ chosen: null, correct: false }));
        optTransState = (mod.translation_challenge || []).map(() => ({ status: 'pending', input: '' }));
        optSkipped = { 4: false, 5: false, 6: false, 7: false };

        step4Index = 0;
        step4Scores = (mod.guided_prompts || [null, null, null, null, null]).map(() => null);
        step4Attempts = step4Scores.map(() => 0);
        step4HintUsed = step4Scores.map(() => false);
        step4Spoken = [];
        step5Index = 0;
        step5Scores = [null, null, null];
        step5Attempts = [0, 0, 0];
        step5Sentences = [];
        stepQaScore = null;
        stepQaAttempts = 0;
        stepQaSpoken = '';

        renderLessonStepper(mod);
        updateStepLabelsForTrack(mod);

        document.getElementById('grammarHubView')?.classList.add('hidden');
        document.getElementById('grammarExamView')?.classList.add('hidden');
        document.getElementById('grammarLessonView')?.classList.remove('hidden');

        document.getElementById('lessonBadgeText').innerText = `${getLangName()} • ${mod.level || activeLevel} • Module ${mod.number}`;
        document.getElementById('lessonTitleText').innerText = mod.title;
        document.getElementById('lessonLegendDrawer').innerHTML = renderLegendStrip(false);
        document.getElementById('lessonLegendDrawer').classList.add('hidden');
        // Graham appears ONLY beside feedback panels during lessons (not at the top)
        const gLesson = document.getElementById('grahamLessonBanner');
        if (gLesson) {
            gLesson.innerHTML = '';
            gLesson.classList.add('hidden');
        }
        if (window.TalkVanceCloud) {
            try {
                window.TalkVanceCloud.setLastActivity({
                    title: `Grammar Module ${mod.number}: ${mod.title}`,
                    subtitle: `${getLangName()} · ${mod.level || activeLevel}`,
                    url: '/grammar',
                });
            } catch (_) {}
        }

        const natLbl = document.getElementById('s2NaturalLabel');
        if (natLbl) natLbl.textContent = `Natural ${getCleanTargetLanguageName()}`;
        const l1PickerWrap = document.getElementById('step4L1Select')?.closest('.gm-l1-picker');
        if (l1PickerWrap) l1PickerWrap.classList.toggle('hidden', isEnglishPromptTrack());

        populateSlide1();
        populateSlide2();
        goToGrammarStep(1, true);

        if (mod.read_aloud && mod.read_aloud[0]) {
            preloadAudio(mod.read_aloud[0].text);
        }
    };

    window.exitGrammarLesson = function () {
        stopRecordingIfActive();
        if (window.TalkVanceAudio) window.TalkVanceAudio.stopAll();
        activeModule = null;
        document.getElementById('grammarLessonView')?.classList.add('hidden');
        document.getElementById('grammarHubView')?.classList.remove('hidden');
        selectGrammarLevel(activeLevel);
    };

    window.toggleLessonLegend = function () {
        const d = document.getElementById('lessonLegendDrawer');
        if (d) d.classList.toggle('hidden');
    };

    function renderLessonStepper(mod) {
        const stepper = document.getElementById('gmLessonStepper');
        if (!stepper) return;
        const eight = isEightStepModule(mod);
        const eleven = isElevenStepModule(mod);
        const ten = isTenStepModule(mod);
        const nine = isNineStepModule(mod);
        const isAzGuide = activeGrammarLang === 'en_az' && !(mod && mod.immersion_en);
        stepper.classList.toggle('gm-stepper-11', eleven);
        stepper.classList.toggle('gm-stepper-10', !eleven && ten);
        stepper.classList.toggle('gm-stepper-9', !ten && (nine || eight));
        const items = eight
            ? [
                { step: 1, label: isAzGuide ? 'Qayda' : 'Rule', unlock: false, opt: false },
                { step: 2, label: isAzGuide ? 'Nümunələr' : 'Examples', unlock: true, opt: false },
                { step: 3, label: isAzGuide ? 'Tələni Tap' : 'Spot Trap', unlock: true, opt: true },
                { step: 4, label: isAzGuide ? 'Dinlə-Oxu' : 'Read Mic', unlock: true, opt: false },
                { step: 5, label: isAzGuide ? '5 İpucu' : '5 Prompts', unlock: false, opt: false },
                { step: 6, label: isAzGuide ? '3 Sərbəst' : '3 Free', unlock: false, opt: false },
                { step: 7, label: isAzGuide ? 'Sual-Cavab' : 'Q&A', unlock: false, opt: false },
                { step: 8, label: isAzGuide ? 'Nəticə' : 'Summary', unlock: false, opt: false },
            ]
            : eleven
            ? [
                { step: 1, label: 'Rule', unlock: false, opt: false },
                { step: 2, label: 'Examples', unlock: true, opt: false },
                { step: 3, label: 'Read Mic', unlock: true, opt: false },
                { step: 4, label: 'Spot Wrong', unlock: false, opt: true },
                { step: 5, label: 'Word Form', unlock: false, opt: true },
                { step: 6, label: 'Quiz', unlock: false, opt: true },
                { step: 7, label: 'Translate', unlock: false, opt: true },
                { step: 8, label: '5 Prompts', unlock: false, opt: false },
                { step: 9, label: '3 Free', unlock: false, opt: false },
                { step: 10, label: 'Q&A', unlock: false, opt: false },
                { step: 11, label: 'Summary', unlock: false, opt: false },
            ]
            : ten
            ? [
                { step: 1, label: 'Rule', unlock: false, opt: false },
                { step: 2, label: 'Examples', unlock: true, opt: false },
                { step: 3, label: 'Read Mic', unlock: true, opt: false },
                { step: 4, label: 'Spot Wrong', unlock: false, opt: true },
                { step: 5, label: 'Word Form', unlock: false, opt: true },
                { step: 6, label: 'Quiz', unlock: false, opt: true },
                { step: 7, label: 'Translate', unlock: false, opt: true },
                { step: 8, label: '5 Prompts', unlock: false, opt: false },
                { step: 9, label: '3 Free', unlock: false, opt: false },
                { step: 10, label: 'Summary', unlock: false, opt: false },
            ]
            : nine
            ? [
                { step: 1, label: 'Rule', unlock: false, opt: false },
                { step: 2, label: 'Examples', unlock: true, opt: false },
                { step: 3, label: 'Read Mic', unlock: true, opt: false },
                { step: 4, label: 'Spot Wrong', unlock: false, opt: true },
                { step: 5, label: 'Word Form', unlock: false, opt: true },
                { step: 6, label: 'Quiz', unlock: false, opt: true },
                { step: 7, label: '5 Prompts', unlock: false, opt: false },
                { step: 8, label: '3 Free', unlock: false, opt: false },
                { step: 9, label: 'Summary', unlock: false, opt: false },
            ]
            : [
                { step: 1, label: 'Rule', unlock: false, opt: false },
                { step: 2, label: 'Examples', unlock: true, opt: false },
                { step: 3, label: 'Read Mic', unlock: true, opt: false },
                { step: 4, label: '5 Prompts', unlock: false, opt: false },
                { step: 5, label: '3 Free', unlock: false, opt: false },
                { step: 6, label: 'Summary', unlock: false, opt: false },
            ];
        stepper.innerHTML = items.map(it => `
            <button type="button" class="gm-stepper-item ${it.opt ? 'gm-stepper-opt' : ''}" data-step="${it.step}" onclick="goToGrammarStep(${it.step}${it.unlock ? ', true' : ''})">
                <span class="gm-stepper-num">${it.step}</span>
                <span>${esc(it.label)}${it.opt ? ' <em class="gm-opt-mini">Opt</em>' : ''}</span>
            </button>
        `).join('');
    }

    function updateStepLabelsForTrack(mod) {
        const total = getTotalSteps(mod);
        const eight = isEightStepModule(mod);
        const eleven = isElevenStepModule(mod);
        const ten = isTenStepModule(mod);
        const nine = isNineStepModule(mod);
        const readStep = getReadStepNum(mod);
        const guided = getGuidedStepNum(mod);
        const free = getFreeStepNum(mod);
        const qa = getQaStepNum(mod);
        const sum = getSummaryStepNum(mod);
        const setTxt = (id, txt) => { const el = document.getElementById(id); if (el) el.innerText = txt; };
        setTxt('s1StepPill', `Step 1 of ${total} • Teaching Card`);
        setTxt('s2StepPill', `Step 2 of ${total} • Visual Examples`);
        const s2Next = document.getElementById('s2NextBtn');
        if (s2Next) {
            s2Next.innerText = eight ? 'Next: Spot the Trap (Step 3) →' : 'Next: Listen & Read Mic →';
        }
        setTxt('s3StepPill', `Step ${readStep} of ${total} • Listen-Then-Read Mic`);
        const s3Back = document.getElementById('s3BackBtn');
        if (s3Back) {
            s3Back.innerText = eight ? '← Back to Spot Trap' : '← Back to Examples';
            s3Back.onclick = () => goToGrammarStep(eight ? 3 : 2, true);
        }
        const spotCount = (mod && Array.isArray(mod.spot_wrong) && mod.spot_wrong.length) || 5;
        setTxt('opt1StepPill', eight ? `Step 3 of ${total} • Spot the Trap (${spotCount} Questions)` : `Step 4 of ${total} • Spot the Wrong (${spotCount} Questions)`);
        const opt1Skip = document.getElementById('opt1SkipBtn');
        const opt1SkipAll = document.getElementById('opt1SkipAllBtn');
        const opt1Back = document.getElementById('opt1BackBtn');
        const opt1Next = document.getElementById('opt1NextBtn');
        if (opt1Skip) {
            opt1Skip.innerText = eight ? 'Skip Step 3 → Read Mic' : 'Skip Step 4 →';
            opt1Skip.onclick = () => skipOptionalDrillStep(eight ? 3 : 4);
        }
        if (opt1SkipAll) {
            opt1SkipAll.classList.toggle('hidden', eight);
            opt1SkipAll.innerText = `Skip All Drills → Step ${guided} Speaking`;
        }
        if (opt1Back) {
            opt1Back.innerText = eight ? '← Back to Examples' : '← Back to Read Mic';
            opt1Back.onclick = () => goToGrammarStep(eight ? 2 : 3, true);
        }
        if (opt1Next) {
            opt1Next.innerText = eight ? 'Next: Listen & Read Mic (Step 4) →' : 'Next: Word Formation (Step 5) →';
            opt1Next.onclick = () => goToGrammarStep(eight ? 4 : 5, true);
        }
        setTxt('opt2StepPill', `Step 5 of ${total} • Word Formation (5 Questions)`);
        setTxt('opt3StepPill', `Step 6 of ${total} • Multiple Choice (5 Questions)`);
        setTxt('opt4StepPill', `Step 7 of ${total} • Translation Challenge (3 Sentences)`);
        setTxt('opt2SkipAllBtn', `Skip to Step ${guided} Speaking →`);
        setTxt('opt3SkipBtn', ten ? 'Skip Step 6 → Step 7 Translation' : `Skip Step 6 → Step ${guided} Speaking`);
        setTxt('opt3NextBtn', ten ? 'Next: Translation Challenge (Step 7) →' : `Next: Guided Speaking (Step ${guided}) →`);
        const skipAll3 = document.getElementById('opt3SkipAllBtn');
        if (skipAll3) {
            skipAll3.classList.toggle('hidden', !ten);
            skipAll3.innerText = `Skip to Step ${guided} Speaking →`;
        }
        setTxt('s4StepPill', `Step ${guided} of ${total} • Guided Sentence Formation`);
        setTxt('s5StepPill', `Step ${free} of ${total} • Free Production Challenge`);
        if (qa) {
            setTxt('sQaStepPill', `Step ${qa} of ${total} • Answer 1 Question (Real-Life)`);
        }
        setTxt('s6StepPill', `Step ${sum} of ${total} • Lesson Complete`);
        setTxt('s4BackBtn', eight ? '← Back to Read Mic (Step 4)' : (ten ? '← Back to Translation (Step 7)' : (nine ? '← Back to Quiz (Step 6)' : '← Back to Read Mic')));
        setTxt('s5BackBtn', (nine || eight) ? `← Back to Guided (Step ${guided})` : '← Back to Prompts');
        setTxt('s6Wb3Label', `Step ${readStep} • Read Mic (25%)`);
        setTxt('s6Wb4Label', `Step ${guided} • 5 Prompts (45%)`);
        setTxt('s6Wb5Label', `Step ${free} • 3 Free (30%)`);
    }

    function renderLessonDevBar() {
        const bar = document.getElementById('gmLessonDevBar');
        if (!bar) return;
        if (!isDevUnlocked() || !activeModule) {
            bar.classList.add('hidden');
            bar.innerHTML = '';
            return;
        }
        const total = getTotalSteps(activeModule);
        const summaryStep = getSummaryStepNum(activeModule);
        const readStep = getReadStepNum(activeModule);
        const guidedStep = getGuidedStepNum(activeModule);
        const freeStep = getFreeStepNum(activeModule);
        const qaStep = getQaStepNum(activeModule);
        const canSkipItem = currentStep === readStep || currentStep === guidedStep || currentStep === freeStep || (qaStep && currentStep === qaStep);
        bar.classList.remove('hidden');
        bar.innerHTML = `
            <span class="tv-dev-tag">${SVG_KEY} Dev Mode</span>
            ${canSkipItem ? `<button type="button" class="tv-dev-skip-btn" onclick="devSkipGrammarItem()">Skip Current Item →</button>` : ''}
            ${currentStep < total ? `<button type="button" class="tv-dev-skip-btn" onclick="devSkipGrammarStep()">Skip to Step ${currentStep + 1} →</button>` : ''}
            ${currentStep < summaryStep ? `<button type="button" class="tv-dev-skip-btn primary" onclick="devJumpGrammarSummary()">Jump to Summary (100%) →</button>` : ''}
        `;
    }

    window.devSkipGrammarItem = function () {
        if (!isDevUnlocked() || !activeModule) return;
        const readStep = getReadStepNum(activeModule);
        const guidedStep = getGuidedStepNum(activeModule);
        const freeStep = getFreeStepNum(activeModule);
        const qaStep = getQaStepNum(activeModule);
        if (currentStep === readStep) {
            step3Scores[step3Index] = 100;
            advanceStep3();
        } else if (currentStep === guidedStep) {
            step4Scores[step4Index] = 100;
            const p = (activeModule.guided_prompts || [])[step4Index];
            if (p && p.model) step4Spoken.push(p.model);
            advanceStep4();
        } else if (currentStep === freeStep) {
            step5Scores[step5Index] = 100;
            const ref = (activeModule.reference_answers || [])[step5Index] || 'Dev sample response.';
            step5Sentences.push(ref);
            advanceStep5();
        } else if (qaStep && currentStep === qaStep) {
            stepQaScore = 100;
            stepQaSpoken = (activeModule.real_life_qa && activeModule.real_life_qa.target_answer) || 'Dev Q&A response.';
            advanceStepQa();
        }
    };

    window.devSkipGrammarStep = function () {
        if (!isDevUnlocked() || !activeModule) return;
        const total = getTotalSteps(activeModule);
        const readStep = getReadStepNum(activeModule);
        const guidedStep = getGuidedStepNum(activeModule);
        const freeStep = getFreeStepNum(activeModule);
        const qaStep = getQaStepNum(activeModule);
        if (currentStep === readStep) {
            step3Scores = step3Scores.map(v => (v === null ? 100 : v));
        } else if (currentStep === guidedStep) {
            step4Scores = step4Scores.map(v => (v === null ? 100 : v));
        } else if (currentStep === freeStep) {
            step5Scores = step5Scores.map(v => (v === null ? 100 : v));
        } else if (qaStep && currentStep === qaStep && stepQaScore === null) {
            stepQaScore = 100;
        }
        goToGrammarStep(Math.min(total, currentStep + 1), true);
    };

    window.devJumpGrammarSummary = function () {
        if (!isDevUnlocked() || !activeModule) return;
        step3Scores = step3Scores.map(v => (v === null ? 100 : v));
        step4Scores = step4Scores.map(v => (v === null ? 100 : v));
        step5Scores = step5Scores.map(v => (v === null ? 100 : v));
        if (getQaStepNum(activeModule) && stepQaScore === null) stepQaScore = 100;
        const sumStep = getSummaryStepNum(activeModule);
        maxUnlockedStep = sumStep;
        goToGrammarStep(sumStep, true);
    };

    window.goBackFromGuidedStep = function () {
        goToGrammarStep(isEightStepModule() ? 4 : (isTenStepModule() ? 7 : (isNineStepModule() ? 6 : 3)), true);
    };

    window.goBackFromFreeStep = function () {
        goToGrammarStep(getGuidedStepNum(), true);
    };

    window.skipOptionalDrillStep = function (stepNum) {
        optSkipped[stepNum] = true;
        goToGrammarStep(stepNum + 1, true);
    };

    window.skipAllOptionalDrills = function () {
        optSkipped[4] = true;
        optSkipped[5] = true;
        optSkipped[6] = true;
        optSkipped[7] = true;
        goToGrammarStep(getGuidedStepNum(activeModule), true);
    };

    window.goToGrammarStep = function (stepNum, unlockNext = false) {
        const total = getTotalSteps(activeModule);
        const readStep = getReadStepNum(activeModule);
        const spotStep = getSpotStepNum(activeModule);
        const guidedTarget = getGuidedStepNum(activeModule);
        const target = Math.max(1, Math.min(total, stepNum));
        if (isDevUnlocked()) {
            maxUnlockedStep = total;
        } else if (unlockNext && target > maxUnlockedStep) {
            maxUnlockedStep = target;
        }
        // In 8-step mode, once optional Step 3 (Spot Trap) is reached, Step 4 (Read Mic) is open immediately!
        if (isEightStepModule(activeModule) && maxUnlockedStep >= 3 && maxUnlockedStep < 4) {
            maxUnlockedStep = 4;
        }
        // In 9/10/11-step mode, once optional drills (Step 4) are unlocked, ALL optional drills AND Guided Speaking are open!
        if (isNineStepModule(activeModule) && maxUnlockedStep >= 4 && maxUnlockedStep < guidedTarget) {
            maxUnlockedStep = guidedTarget;
        }
        if (target > maxUnlockedStep) {
            showGrammarLockToast(`Complete Step ${maxUnlockedStep} first before moving to Step ${target}.`);
            return;
        }

        stopRecordingIfActive();
        currentStep = target;

        document.querySelectorAll('#grammarLessonView .gm-stepper-item').forEach(el => {
            const s = parseInt(el.dataset.step, 10);
            const isLocked = s > maxUnlockedStep;
            el.classList.toggle('active', s === currentStep);
            el.classList.toggle('done', s < maxUnlockedStep && s !== currentStep);
            el.classList.toggle('locked', isLocked);
            el.setAttribute('aria-disabled', isLocked ? 'true' : 'false');
        });

        const allSlideIds = ['gmSlide1', 'gmSlide2', 'gmSlide3', 'gmSlideOpt1', 'gmSlideOpt2', 'gmSlideOpt3', 'gmSlideOpt4', 'gmSlide4', 'gmSlide5', 'gmSlideQa', 'gmSlide6'];
        const activeSlideId = getStepSlideId(currentStep, activeModule);
        allSlideIds.forEach(sid => {
            const slide = document.getElementById(sid);
            if (slide) slide.classList.toggle('hidden', sid !== activeSlideId);
        });

        renderLessonDevBar();

        const guidedStep = getGuidedStepNum(activeModule);
        const freeStep = getFreeStepNum(activeModule);
        const qaStep = getQaStepNum(activeModule);
        const summaryStep = getSummaryStepNum(activeModule);

        if (currentStep === readStep) renderStep3Drill();
        if (spotStep && currentStep === spotStep) renderOptSpotWrong();
        if (isNineStepModule(activeModule) && currentStep === 5) renderOptWordForm();
        if (isNineStepModule(activeModule) && currentStep === 6) renderOptMultiChoice();
        if (isTenStepModule(activeModule) && currentStep === 7) renderOptTranslation();
        if (currentStep === guidedStep) renderStep4Prompt();
        if (currentStep === freeStep) renderStep5Challenge();
        if (qaStep && currentStep === qaStep) renderStepQa();
        if (currentStep === summaryStep) renderStep6Summary();

        const lessonEl = document.getElementById('grammarLessonView');
        if (lessonEl) lessonEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    // -------------------------------------------------------------------------
    // 9-Step Optional Non-Speaking Drills (Steps 4, 5, 6 - Always Skippable)
    // -------------------------------------------------------------------------
    function normalizeDrillText(s) {
        return String(s || '')
            .toLowerCase()
            .replace(/[.,!?;:"""''()[\]]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    window.speakOptFix = function (encodedText) {
        try {
            const txt = decodeURIComponent(encodedText);
            if (txt) playGrammarAudio(txt, 0.95);
        } catch (e) {}
    };

    function renderOptSpotWrong() {
        const host = document.getElementById('gmOpt1Body');
        if (!host || !activeModule) return;
        const items = activeModule.spot_wrong || [];
        host.innerHTML = items.map((q, idx) => {
            const st = optSpotState[idx] || { status: 'pending', input: '' };
            const done = st.status === 'correct' || st.status === 'revealed';
            const cleanFixForAudio = String(q.fix || '').replace(/^say\s+/i, '').replace(/\(.*?\)/g, '').trim();
            return `
                <div class="gm-opt-card ${done ? 'is-done' : ''}">
                    <div class="gm-opt-qhead">
                        <span class="gm-opt-qnum">Q${idx + 1}</span>
                        <div class="gm-opt-qtext">${esc(q.sentence)}</div>
                    </div>
                    <div class="gm-opt-input-row">
                        <input type="text" id="optSwInput_${idx}" class="gm-dev-input" value="${esc(st.input || '')}" placeholder="Type the corrected form or tap Reveal..." onkeydown="if(event.key==='Enter')checkOptSpotWrong(${idx})">
                        <button type="button" class="action-btn" onclick="checkOptSpotWrong(${idx})">Check</button>
                        <button type="button" class="action-btn" onclick="revealOptSpotWrong(${idx})">Reveal Fix</button>
                    </div>
                    ${done ? `
                        <div class="gm-opt-feedback ${st.status === 'correct' ? 'ok' : 'info'}">
                            <div><strong>Why:</strong> ${esc(q.issue)}</div>
                            <div class="gm-opt-fix-line">
                                <span><strong>Fix:</strong> ${esc(q.fix)}</span>
                                ${cleanFixForAudio ? `<button type="button" class="gm-mini-speak-btn" onclick="speakOptFix('${encodeURIComponent(cleanFixForAudio)}')">${SVG_SPEAK} Listen</button>` : ''}
                            </div>
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    window.checkOptSpotWrong = function (idx) {
        const items = (activeModule && activeModule.spot_wrong) || [];
        const q = items[idx];
        if (!q) return;
        const inp = document.getElementById(`optSwInput_${idx}`);
        const val = String((inp && inp.value) || '').trim();
        optSkipped[4] = false;
        const normVal = normalizeDrillText(val);
        const normFix = normalizeDrillText(q.fix);
        const matched = normVal.length >= 2 && (normFix.includes(normVal) || normVal.includes(normFix));
        optSpotState[idx] = { status: matched ? 'correct' : 'revealed', input: val };
        if (window.TalkVanceSFX && matched) window.TalkVanceSFX.playCorrect();
        renderOptSpotWrong();
    };

    window.revealOptSpotWrong = function (idx) {
        optSkipped[4] = false;
        const inp = document.getElementById(`optSwInput_${idx}`);
        optSpotState[idx] = { status: 'revealed', input: String((inp && inp.value) || '') };
        renderOptSpotWrong();
    };

    function renderOptWordForm() {
        const host = document.getElementById('gmOpt2Body');
        if (!host || !activeModule) return;
        const items = activeModule.word_formation || [];
        const showGermanKeys = activeGrammarLang === 'de';
        const showFrenchKeys = activeGrammarLang === 'fr';
        const extraKeys = showGermanKeys ? ['ä', 'ö', 'ü', 'ß'] : (showFrenchKeys ? ['é', 'è', 'ê', 'à', 'ç', 'ô', 'ù', 'œ'] : []);
        host.innerHTML = items.map((q, idx) => {
            const st = optWordState[idx] || { status: 'pending', input: '' };
            const cleanAnsAudio = String(q.answer || '').replace(/\(.*?\)/g, '').trim();
            return `
                <div class="gm-opt-card ${st.status === 'correct' ? 'is-done' : ''}">
                    <div class="gm-opt-qhead">
                        <span class="gm-opt-qnum">Q${idx + 1}</span>
                        <div>
                            <div class="gm-opt-qtext">${esc(q.prompt)}</div>
                            ${q.clue ? `<div class="gm-opt-clue">Clue: ${esc(q.clue)}</div>` : ''}
                        </div>
                    </div>
                    <div class="gm-opt-input-row">
                        <input type="text" id="optWfInput_${idx}" class="gm-dev-input" value="${esc(st.input || '')}" placeholder="Type target form..." onkeydown="if(event.key==='Enter')checkOptWordForm(${idx})">
                        ${extraKeys.length ? `
                            <div class="gm-char-pad" aria-label="Special characters">
                                ${extraKeys.map(ch => `<button type="button" class="gm-char-btn" onclick="insertOptChar(${idx}, '${ch}')">${ch}</button>`).join('')}
                            </div>
                        ` : ''}
                        <button type="button" class="action-btn" onclick="checkOptWordForm(${idx})">Check</button>
                        <button type="button" class="action-btn" onclick="revealOptWordForm(${idx})">Reveal</button>
                    </div>
                    ${st.status !== 'pending' ? `
                        <div class="gm-opt-feedback ${st.status === 'correct' ? 'ok' : (st.status === 'wrong' ? 'warn' : 'info')}">
                            <div class="gm-opt-fix-line">
                                <span><strong>${st.status === 'correct' ? 'Correct!' : (st.status === 'wrong' ? 'Close! Target form:' : 'Target form:')}</strong> ${esc(q.answer)}</span>
                                ${cleanAnsAudio ? `<button type="button" class="gm-mini-speak-btn" onclick="speakOptFix('${encodeURIComponent(cleanAnsAudio)}')">${SVG_SPEAK} Listen</button>` : ''}
                            </div>
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    window.insertOptChar = function (idx, ch) {
        const inp = document.getElementById(`optWfInput_${idx}`);
        if (!inp) return;
        const start = inp.selectionStart ?? inp.value.length;
        const end = inp.selectionEnd ?? inp.value.length;
        inp.value = inp.value.slice(0, start) + ch + inp.value.slice(end);
        inp.focus();
        inp.setSelectionRange(start + ch.length, start + ch.length);
    };

    window.checkOptWordForm = function (idx) {
        const items = (activeModule && activeModule.word_formation) || [];
        const q = items[idx];
        if (!q) return;
        const inp = document.getElementById(`optWfInput_${idx}`);
        const val = String((inp && inp.value) || '').trim();
        optSkipped[5] = false;
        const ansClean = String(q.answer || '').replace(/\(.*?\)/g, '').trim();
        const nv = normalizeDrillText(val);
        const na = normalizeDrillText(ansClean);
        const nfull = normalizeDrillText(q.answer);
        const matched = nv.length >= 1 && (nv === na || nv === nfull || (na.length >= 3 && na.includes(nv) && nv.length >= Math.floor(na.length * 0.75)));
        optWordState[idx] = { status: matched ? 'correct' : 'wrong', input: val };
        if (window.TalkVanceSFX) {
            if (matched) window.TalkVanceSFX.playCorrect();
            else window.TalkVanceSFX.playClose();
        }
        renderOptWordForm();
    };

    window.revealOptWordForm = function (idx) {
        optSkipped[5] = false;
        const inp = document.getElementById(`optWfInput_${idx}`);
        optWordState[idx] = { status: 'revealed', input: String((inp && inp.value) || '') };
        renderOptWordForm();
    };

    function renderOptMultiChoice() {
        const host = document.getElementById('gmOpt3Body');
        if (!host || !activeModule) return;
        const items = activeModule.multiple_choice || [];
        host.innerHTML = items.map((q, idx) => {
            const st = optMcState[idx] || { chosen: null, correct: false };
            return `
                <div class="gm-opt-card ${st.chosen ? 'is-done' : ''}">
                    <div class="gm-opt-qhead">
                        <span class="gm-opt-qnum">Q${idx + 1}</span>
                        <div class="gm-opt-qtext">${esc(q.prompt)}</div>
                    </div>
                    <div class="gm-mc-options">
                        ${(q.options || []).map(opt => {
                            let cls = '';
                            if (st.chosen) {
                                if (opt.key === q.correct_key) cls = 'is-correct';
                                else if (opt.key === st.chosen) cls = 'is-wrong';
                            }
                            return `
                                <button type="button" class="gm-mc-btn ${cls}" onclick="selectOptMc(${idx}, '${esc(opt.key)}')">
                                    <span class="gm-mc-key">${esc(opt.key)}</span>
                                    <span>${esc(opt.text)}</span>
                                </button>
                            `;
                        }).join('')}
                    </div>
                    ${st.chosen ? `
                        <div class="gm-opt-feedback ${st.correct ? 'ok' : 'warn'}">
                            <strong>${st.correct ? 'Correct!' : `Answer: ${esc(q.correct_key)}) ${esc(q.correct_text)}`}</strong>
                            ${q.reason ? ` - ${esc(q.reason)}` : ''}
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    window.selectOptMc = function (idx, key) {
        const items = (activeModule && activeModule.multiple_choice) || [];
        const q = items[idx];
        if (!q) return;
        optSkipped[6] = false;
        const ok = key === q.correct_key;
        optMcState[idx] = { chosen: key, correct: ok };
        if (window.TalkVanceSFX) {
            if (ok) window.TalkVanceSFX.playCorrect();
            else window.TalkVanceSFX.playRetry();
        }
        renderOptMultiChoice();
    };

    function renderOptTranslation() {
        const host = document.getElementById('gmOpt4Body');
        if (!host || !activeModule) return;
        const items = activeModule.translation_challenge || [];
        host.innerHTML = items.map((q, idx) => {
            const st = optTransState[idx] || { status: 'pending', input: '' };
            const cleanAudio = String(q.answer || '').replace(/\(.*?\)/g, '').trim();
            return `
                <div class="gm-opt-card ${st.status === 'correct' ? 'is-done' : ''}">
                    <div class="gm-opt-qhead">
                        <span class="gm-opt-qnum">T${idx + 1}</span>
                        <div class="gm-opt-qtext">${esc(q.prompt)}</div>
                    </div>
                    <div class="gm-opt-input-row">
                        <input type="text" id="optTrInput_${idx}" class="gm-dev-input" value="${esc(st.input || '')}" placeholder="Type Japanese (kana/kanji) or romaji..." onkeydown="if(event.key==='Enter')checkOptTranslation(${idx})">
                        <button type="button" class="action-btn" onclick="checkOptTranslation(${idx})">Check</button>
                        <button type="button" class="action-btn" onclick="revealOptTranslation(${idx})">Reveal</button>
                    </div>
                    ${st.status !== 'pending' ? `
                        <div class="gm-opt-feedback ${st.status === 'correct' ? 'ok' : (st.status === 'wrong' ? 'warn' : 'info')}">
                            <div class="gm-opt-fix-line">
                                <div>
                                    <strong>${st.status === 'correct' ? 'Correct!' : (st.status === 'wrong' ? 'Close! Model Japanese:' : 'Model Japanese:')}</strong> ${esc(q.answer)}
                                    ${q.romaji ? `<div class="gm-trans-romaji">${esc(q.romaji)}</div>` : ''}
                                </div>
                                ${cleanAudio ? `<button type="button" class="gm-mini-speak-btn" onclick="speakOptFix('${encodeURIComponent(cleanAudio)}')">${SVG_SPEAK} Listen</button>` : ''}
                            </div>
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    window.checkOptTranslation = function (idx) {
        const items = (activeModule && activeModule.translation_challenge) || [];
        const q = items[idx];
        if (!q) return;
        const inp = document.getElementById(`optTrInput_${idx}`);
        const val = String((inp && inp.value) || '').trim();
        optSkipped[7] = false;
        const stripJa = s => String(s || '').toLowerCase().replace(/[。、？！.,!?;:'"()\s-]/g, '');
        const nv = stripJa(val);
        const na = stripJa(q.answer);
        const nr = stripJa(q.romaji);
        const matched = nv.length >= 2 && (
            nv === na || (nr && nv === nr) ||
            (na.length >= 4 && na.includes(nv) && nv.length >= Math.floor(na.length * 0.65)) ||
            (nr.length >= 4 && nr.includes(nv) && nv.length >= Math.floor(nr.length * 0.65))
        );
        optTransState[idx] = { status: matched ? 'correct' : 'wrong', input: val };
        if (window.TalkVanceSFX) {
            if (matched) window.TalkVanceSFX.playCorrect();
            else window.TalkVanceSFX.playClose();
        }
        renderOptTranslation();
    };

    window.revealOptTranslation = function (idx) {
        optSkipped[7] = false;
        const inp = document.getElementById(`optTrInput_${idx}`);
        optTransState[idx] = { status: 'revealed', input: String((inp && inp.value) || '') };
        renderOptTranslation();
    };

    function populateSlide1() {
        const mod = activeModule;
        document.getElementById('s1WhatItIs').innerText = mod.what_it_is;
        document.getElementById('s1Formulas').innerHTML = renderFormulaRows(mod.formulas);
        document.getElementById('s1Legend').innerHTML = renderLegendStrip(true);
        document.getElementById('s1WatchOut').innerText = mod.watch_out;
    }

    function populateSlide2() {
        const mod = activeModule;
        const cueEl = document.getElementById('s2VisualCue');
        if (cueEl && mod.visual_cue) {
            cueEl.innerHTML = `
                <div class="gm-cue-title">${SVG_STAR} ${esc(mod.visual_cue.title)}</div>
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
                    <button type="button" class="gm-mini-speak-btn" id="gmExSpeakBtn_${idx}" onclick="speakGrammarExample(${idx}, this)" title="Listen to example">
                        ${SVG_SPEAK} Listen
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

    window.speakGrammarExample = function (idx, btnEl) {
        if (!activeModule || !activeModule.examples[idx]) return;
        const btn = btnEl || document.getElementById(`gmExSpeakBtn_${idx}`);
        if (btn) {
            btn.classList.add('is-audio-playing');
            btn.innerHTML = '<span class="tv-eq-bars" aria-hidden="true"><span></span><span></span><span></span><span></span></span> Playing';
        }
        playGrammarAudio(activeModule.examples[idx].text, 1.0, () => {
            if (btn) {
                btn.classList.remove('is-audio-playing');
                btn.innerHTML = `${SVG_SPEAK} Listen`;
            }
        });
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
        const s3TargetEl = document.getElementById('s3TargetText');
        if (s3TargetEl) {
            s3TargetEl.innerHTML = window.TalkVanceWordTap
                ? window.TalkVanceWordTap.renderHtml(item.text, getSpeechLang())
                : esc(item.text);
        }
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
            : isEightStepModule(mod)
            ? 'Next: Guided Formation (Step 5) →'
            : (isNineStepModule(mod) ? 'Next: Spot the Wrong (Step 4 · Optional) →' : 'Next: Guided Formation (Step 4) →');

        document.getElementById('s3MicStatus').innerText = 'Step 1: Listen first, then tap the mic and read aloud';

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
            goToGrammarStep(isEightStepModule(activeModule) ? 5 : 4, true);
        }
    };

    // -------------------------------------------------------------------------
    // Slide 4: Guided Sentence Formation (45% Weight)
    // -------------------------------------------------------------------------
    function renderStep4Prompt() {
        const mod = activeModule;
        const prompts = mod.guided_prompts || [];
        const item = prompts[step4Index];
        if (!item) return;

        document.getElementById('s4Counter').innerText = `Prompt ${step4Index + 1} of ${prompts.length}`;
        document.getElementById('s4FormulaRef').innerHTML = renderFormulaRows(mod.formulas);

        const trans = isEnglishPromptTrack()
            ? ''
            : ((item.translations && item.translations[selectedL1]) || (item.translations && item.translations.id) || '');
        document.getElementById('s4PromptWord').innerText = item.word;
        document.getElementById('s4PromptTrans').innerText = (trans && trans !== item.word) ? `(${trans})` : '';

        const attempts = step4Attempts[step4Index] || 0;
        const passed = step4Scores[step4Index] !== null;

        const hintBox = document.getElementById('s4HintBox');
        if (step4HintUsed[step4Index] || attempts >= 1) {
            document.getElementById('s4HintText').innerText = item.hint;
            hintBox.classList.remove('hidden');
        } else {
            hintBox.classList.add('hidden');
        }

        const safetyBox = document.getElementById('s4SafetyNetBox');
        if (!passed && attempts >= 3) {
            document.getElementById('s4ModelAnswerText').innerText = item.model;
            safetyBox.classList.remove('hidden');
            preloadAudio(item.model);
        } else {
            safetyBox.classList.add('hidden');
        }

        const fb = document.getElementById('s4FeedbackBox');
        if (!passed && attempts === 0) fb.classList.add('hidden');

        const nextBtn = document.getElementById('s4NextBtn');
        nextBtn.disabled = !passed;
        nextBtn.innerText = step4Index < prompts.length - 1
            ? `Next Prompt (${step4Index + 2}/${prompts.length}) →`
            : `Next: Free Speaking Challenge (Step ${getFreeStepNum(mod)}) →`;

        document.getElementById('s4MicStatus').innerText = passed
            ? 'Prompt passed! Tap Next or retry for an even higher score.'
            : `Speak a complete ${getCleanTargetLanguageName()} sentence for "${item.word}"`;
    }

    window.playStep4Model = function () {
        if (!activeModule) return;
        const item = activeModule.guided_prompts[step4Index];
        if (item) playGrammarAudio(item.model, 0.95);
    };

    window.useStep4SafetyNet = function () {
        if (!activeModule) return;
        step4Scores[step4Index] = 45;
        advanceStep4();
    };

    window.advanceStep4 = function () {
        if (!activeModule) return;
        if (step4Index < activeModule.guided_prompts.length - 1) {
            step4Index++;
            renderStep4Prompt();
        } else {
            goToGrammarStep(getFreeStepNum(activeModule), true);
        }
    };

    // -------------------------------------------------------------------------
    // Slide 5: Free Production Challenge (30% Weight)
    // -------------------------------------------------------------------------
    function renderStep5Challenge() {
        const mod = activeModule;
        document.getElementById('s5Counter').innerText = `Original Sentence ${step5Index + 1} of 3`;
        document.getElementById('s5RuleReminder').innerText = mod.rule_reminder || mod.watch_out || mod.what_it_is || '';
        document.getElementById('s5AppPrompt').innerText = mod.free_prompt;

        const completedEl = document.getElementById('s5CompletedList');
        if (step5Sentences.length > 0) {
            completedEl.classList.remove('hidden');
            completedEl.innerHTML = step5Sentences.map((s, idx) => `
                <div class="gm-done-sent-row">
                    <span class="gm-done-check">${SVG_CHECK} #${idx + 1}</span>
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
        const qaNum = getQaStepNum(mod);
        nextBtn.innerText = step5Index < 2
            ? `Next Original Sentence (${step5Index + 2}/3) →`
            : qaNum
            ? `Next: Real-Life Q&A (Step ${qaNum}) →`
            : `Finish & See Weighted Score (Step ${getSummaryStepNum(mod)}) →`;

        document.getElementById('s5MicStatus').innerText = passed
            ? 'Great original sentence! Tap Next to continue.'
            : `No hints, invent your own ${getCleanTargetLanguageName()} sentence and speak into the mic!`;
    }

    window.useStep5SafetySkip = function () {
        step5Scores[step5Index] = 45;
        advanceStep5();
    };

    window.advanceStep5 = function () {
        if (step5Index < 2) {
            step5Index++;
            renderStep5Challenge();
        } else if (getQaStepNum(activeModule)) {
            goToGrammarStep(getQaStepNum(activeModule), true);
        } else {
            goToGrammarStep(getSummaryStepNum(activeModule), true);
        }
    };

    // -------------------------------------------------------------------------
    // Slide QA (Step 10 in 11-Step Korean Track): Real-Life Q&A Implementation
    // -------------------------------------------------------------------------
    function renderStepQa() {
        const mod = activeModule;
        const qa = (mod && mod.real_life_qa) || { question: '', question_en: '', target_answer: '' };
        const qEl = document.getElementById('sQaQuestionText');
        const qEnEl = document.getElementById('sQaQuestionEn');
        if (qEl) {
            qEl.innerHTML = window.TalkVanceWordTap
                ? window.TalkVanceWordTap.renderHtml(qa.question, getSpeechLang())
                : esc(qa.question);
        }
        if (qEnEl) qEnEl.innerText = qa.question_en || '';
        if (qa.question) preloadAudio(qa.question);

        const passed = stepQaScore !== null;
        const safetyBox = document.getElementById('sQaSafetyNetBox');
        if (safetyBox) {
            if (!passed && stepQaAttempts >= 2) {
                const targetEl = document.getElementById('sQaTargetAnswerText');
                if (targetEl) targetEl.innerText = qa.target_answer || '';
                safetyBox.classList.remove('hidden');
                if (qa.target_answer) preloadAudio(qa.target_answer.split('(')[0].trim());
            } else {
                safetyBox.classList.add('hidden');
            }
        }

        const fb = document.getElementById('sQaFeedbackBox');
        if (fb && !passed && stepQaAttempts === 0) fb.classList.add('hidden');

        const inp = document.getElementById('sQaTypeInput');
        if (inp && !passed && stepQaAttempts === 0) inp.value = '';

        const nextBtn = document.getElementById('sQaNextBtn');
        if (nextBtn) {
            nextBtn.disabled = !passed;
            nextBtn.innerText = `Finish & See Weighted Score (Step ${getSummaryStepNum(mod)}) →`;
        }

        const statusEl = document.getElementById('sqaMicStatus');
        if (statusEl) {
            statusEl.innerText = passed
                ? 'Real-life Q&A completed! Tap Next to see your full lesson summary.'
                : `Listen to the ${getLangName()} question, then tap the mic (or type) to reply naturally!`;
        }
    }

    window.playQaQuestionAudio = function () {
        const qa = activeModule && activeModule.real_life_qa;
        if (qa && qa.question) playGrammarAudio(qa.question, 0.95);
    };

    window.playQaTargetAudio = function () {
        const qa = activeModule && activeModule.real_life_qa;
        if (qa && qa.target_answer) {
            const cleanTarget = qa.target_answer.split('(')[0].trim();
            playGrammarAudio(cleanTarget || qa.target_answer, 0.95);
        }
    };

    window.goBackFromQaStep = function () {
        goToGrammarStep(getFreeStepNum(activeModule), true);
    };

    window.useStepQaSafetyNet = function () {
        stepQaScore = 60;
        advanceStepQa();
    };

    window.advanceStepQa = function () {
        goToGrammarStep(getSummaryStepNum(activeModule), true);
    };

    window.submitTypedQaAnswer = async function () {
        const inp = document.getElementById('sQaTypeInput');
        const txt = String((inp && inp.value) || '').trim();
        if (!txt) return;
        await gradeStepQaTranscript(txt, {});
    };

    async function handleStepQaResult(blob) {
        const statusEl = document.getElementById('sqaMicStatus');
        if (statusEl) statusEl.innerText = 'Transcribing your real-life reply...';
        const asr = await transcribeBlob(blob, true);
        const transcript = String(asr.text || '').trim();
        await gradeStepQaTranscript(transcript, asr);
    }

    async function gradeStepQaTranscript(transcript, asrMeta = {}) {
        const mod = activeModule;
        const qa = (mod && mod.real_life_qa) || {};
        const statusEl = document.getElementById('sqaMicStatus');
        const fb = document.getElementById('sQaFeedbackBox');
        if (statusEl) statusEl.innerText = 'Checking your real-life spoken answer...';

        const res = await fetch('/api/grade-grammar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                mode: 'check',
                step: 10,
                language: getSpeechLang(),
                instruction_language: getInstructionLang(),
                language_name: getLangName(),
                detected_language: asrMeta.detected_language || '',
                level: mod.level || activeLevel,
                module_id: mod.id,
                module_title: mod.title,
                must_check: mod.grading.must_check,
                ignore_rules: mod.grading.ignore_rules,
                free_prompt: `Answer this real-life question: ${qa.question} (${qa.question_en || ''})`,
                model_answer: qa.target_answer || '',
                transcript,
            }),
        });
        const grade = await res.json();
        const dualBar = renderGrammarDualBar(transcript, asrMeta);
        const proposedBox = renderGrammarProposedBox(grade, transcript);

        fb.classList.remove('hidden', 'gm-fb-pass', 'gm-fb-retry');
        if (grade.passed) {
            if (window.TalkVanceSFX) window.TalkVanceSFX.playCorrect();
            const sc = Math.max(70, Math.min(100, grade.score || 90));
            stepQaScore = sc;
            stepQaSpoken = transcript;
            fb.classList.add('gm-fb-pass');
            fb.innerHTML = `
                ${renderGrahamFeedbackRow(true, grade.fix || grade.praise || '', sc)}
                <div class="gm-fb-head">
                    <strong>${SVG_STAR} ${esc(grade.praise || 'Clicked just like a puzzle!')}</strong>
                    <span class="gm-fb-score">${sc}%</span>
                </div>
                <div class="gm-heard-line">Your answer: <em>"${esc(transcript)}"</em></div>
                ${dualBar}
                ${qa.target_answer ? `<div class="gm-fb-tip">Target Verbal A: <strong>${esc(qa.target_answer)}</strong></div>` : ''}
                ${proposedBox}
                ${renderGrammarColorBoxes(grade, transcript)}
            `;
            const nextBtn = document.getElementById('sQaNextBtn');
            if (nextBtn) nextBtn.disabled = false;
            if (statusEl) statusEl.innerText = 'Real-life Q&A passed! Tap Next to see your weighted summary.';
        } else {
            if (window.TalkVanceSFX) {
                if ((grade.score || 0) >= 50) window.TalkVanceSFX.playClose();
                else window.TalkVanceSFX.playRetry();
            }
            stepQaAttempts += 1;
            renderStepQa();
            fb.classList.remove('hidden', 'gm-fb-pass');
            fb.classList.add('gm-fb-retry');
            fb.innerHTML = `
                ${renderGrahamFeedbackRow(false, grade.fix || 'Listen to the question again and answer using this module pattern.', grade.score || 0)}
                <div class="gm-fb-head">
                    <strong>${esc(grade.praise || 'We can work on that!')}</strong>
                    <span class="gm-fb-attempt">Try #${stepQaAttempts}</span>
                </div>
                <div class="gm-heard-line">Your answer: <em>"${esc(transcript || '(no clear speech)')}"</em></div>
                ${dualBar}
                ${proposedBox}
                ${renderGrammarColorBoxes(grade, transcript)}
            `;
        }
    }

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

        const optRow = document.getElementById('s6OptSummaryRow');
        if (optRow) {
            if (isEightStepModule(mod)) {
                const swDone = optSpotState.filter(x => x.status !== 'pending').length;
                optRow.classList.remove('hidden');
                optRow.innerHTML = `
                    <span class="gm-opt-sum-lbl">Spot the Trap &amp; Applied Q&amp;A:</span>
                    <span class="gm-opt-sum-chip">Spot Trap: ${swDone ? `${swDone}/${optSpotState.length} checked` : 'Skipped'}</span>
                    <span class="gm-opt-sum-chip">Step 7 Real-Life Q&amp;A: ${stepQaScore !== null ? `${stepQaScore}%` : 'Completed'}</span>
                `;
            } else if (isNineStepModule(mod)) {
                const swDone = optSpotState.filter(x => x.status !== 'pending').length;
                const wfDone = optWordState.filter(x => x.status !== 'pending').length;
                const mcDone = optMcState.filter(x => x.chosen !== null).length;
                const mcOk = optMcState.filter(x => x.correct).length;
                const trDone = optTransState.filter(x => x.status !== 'pending').length;
                const trChip = isTenStepModule(mod)
                    ? `<span class="gm-opt-sum-chip">Translation: ${trDone ? `${trDone}/${optTransState.length} checked` : 'Skipped'}</span>`
                    : '';
                const qaChip = isElevenStepModule(mod)
                    ? `<span class="gm-opt-sum-chip">Step 10 Real-Life Q&amp;A: ${stepQaScore !== null ? `${stepQaScore}%` : 'Completed'}</span>`
                    : '';
                optRow.classList.remove('hidden');
                optRow.innerHTML = `
                    <span class="gm-opt-sum-lbl">Optional Drills &amp; Applied Q&amp;A:</span>
                    <span class="gm-opt-sum-chip">Spot Wrong: ${swDone ? `${swDone}/${optSpotState.length} checked` : 'Skipped'}</span>
                    <span class="gm-opt-sum-chip">Word Form: ${wfDone ? `${wfDone}/${optWordState.length} checked` : 'Skipped'}</span>
                    <span class="gm-opt-sum-chip">Quiz: ${mcDone ? `${mcOk}/${optMcState.length} correct` : 'Skipped'}</span>
                    ${trChip}
                    ${qaChip}
                `;
            } else {
                optRow.classList.add('hidden');
                optRow.innerHTML = '';
            }
        }

        const headlineEl = document.getElementById('s6ScoreHeadline');
        if (total >= 85) headlineEl.innerText = 'Outstanding! You can speak this rule naturally.';
        else if (total >= 65) headlineEl.innerText = 'Solid progress! You are building real speaking fluency.';
        else headlineEl.innerText = 'Good foundation! Review the formula and retry for an even higher score.';

        const strEl = document.getElementById('s6StrengthText');
        const tipEl = document.getElementById('s6QuickTipText');
        strEl.innerText = mod.grading.sample_strength;
        tipEl.innerText = mod.grading.sample_tip;

        // Wire Next Module button OR Level-Up Exam button if this was the last module of the level!
        const cur = (curriculaByLang[activeGrammarLang] || {})[activeLevel];
        const mods = (cur && cur.modules) || [];
        const curIdx = mods.findIndex(m => m.id === mod.id);
        const nextMod = curIdx >= 0 && curIdx + 1 < mods.length ? mods[curIdx + 1] : null;
        const levelExam = getExamForFromLevel(activeGrammarLang, activeLevel);
        const nextModBtn = document.getElementById('s6NextModuleBtn');
        if (nextMod) {
            nextModBtn.classList.remove('hidden');
            nextModBtn.innerText = `Next: ${nextMod.level} Module ${nextMod.number} →`;
            nextModBtn.onclick = () => openGrammarModule(nextMod.id, nextMod.level);
        } else if (levelExam) {
            nextModBtn.classList.remove('hidden');
            nextModBtn.innerText = levelExam.is_final
                ? `Take ${levelExam.from_level} Final Mastery Exam →`
                : `Take ${levelExam.from_level} -> ${levelExam.to_level} Level-Up Exam →`;
            nextModBtn.onclick = () => openGrammarExam(levelExam.id, 'modules');
        } else {
            nextModBtn.classList.add('hidden');
        }

        if (navigator.onLine !== false) {
            try {
                const res = await fetch('/api/grade-grammar', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        mode: 'summary',
                        language: getSpeechLang(),
                        instruction_language: getInstructionLang(),
                        language_name: getLangName(),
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
        if (activeModule) openGrammarModule(activeModule.id, activeLevel);
    };

    // -------------------------------------------------------------------------
    // LEVEL-UP & FINAL MASTERY SPEAKING EXAM STUDIO (3 Weighted Parts)
    // -------------------------------------------------------------------------
    window.openGrammarExam = async function (examId, returnStage = 'level') {
        try {
            await loadExamsForLang(activeGrammarLang);
        } catch (e) {
            showGrammarLockToast('Could not load exam data.');
            return;
        }
        const pack = examsByLang[activeGrammarLang];
        const ex = pack && (pack.exams || []).find(item => item.id === examId);
        if (!ex) return;

        stopRecordingIfActive();
        if (window.TalkVanceAudio) window.TalkVanceAudio.stopAll();

        activeModule = null;
        activeExam = ex;
        examReturnStage = returnStage;
        examPart = 1;
        examIdx = 0;
        examSpeed = 1.0;
        examP1Scores = ex.part1.map(() => null);
        examP2Scores = ex.part2.map(() => null);
        examP2Attempts = ex.part2.map(() => 0);
        examP2HintUsed = ex.part2.map(() => false);
        examP3Scores = ex.part3.map(() => null);
        examP3Attempts = ex.part3.map(() => 0);
        examWeakModules = new Set();

        document.getElementById('grammarHubView')?.classList.add('hidden');
        document.getElementById('grammarLessonView')?.classList.add('hidden');
        document.getElementById('grammarExamView')?.classList.remove('hidden');

        document.getElementById('examBadgeText').innerText = `${getLangName()} • ${ex.modules_label} • Pass ${ex.pass_threshold}%`;
        document.getElementById('examTitleText').innerText = ex.title;

        renderExamStage();
        document.getElementById('grammarExamView')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    window.exitGrammarExam = function () {
        stopRecordingIfActive();
        if (window.TalkVanceAudio) window.TalkVanceAudio.stopAll();
        activeExam = null;
        document.getElementById('grammarExamView')?.classList.add('hidden');
        document.getElementById('grammarHubView')?.classList.remove('hidden');
        if (examReturnStage === 'modules' && isLevelUnlocked(activeGrammarLang, activeLevel)) {
            selectGrammarLevel(activeLevel);
        } else {
            renderGrammarLevelBento();
            setGrammarHubStage('level');
        }
    };

    function updateExamStepperUI() {
        document.querySelectorAll('#grammarExamView .gm-stepper-item').forEach(el => {
            const p = parseInt(el.dataset.epart, 10);
            el.classList.toggle('active', p === examPart);
            el.classList.toggle('done', p < examPart);
            el.classList.toggle('locked', p > examPart);
        });
        if (!activeExam) return;
        const total = activeExam.part1.length + activeExam.part2.length + activeExam.part3.length;
        let currentNum = 1;
        if (examPart === 1) currentNum = examIdx + 1;
        else if (examPart === 2) currentNum = activeExam.part1.length + examIdx + 1;
        else if (examPart === 3) currentNum = activeExam.part1.length + activeExam.part2.length + examIdx + 1;
        else currentNum = total;
        const ctr = document.getElementById('examOverallCounter');
        if (ctr) ctr.innerText = examPart === 4 ? 'Exam Complete' : `Task ${currentNum} of ${total}`;
    }

    function renderExamStage() {
        const body = document.getElementById('examStageBody');
        if (!body || !activeExam) return;
        updateExamStepperUI();
        const grahamExamHtml = (window.TalkVanceMascots && examPart <= 3)
            ? (() => {
                const g = window.TalkVanceMascots.grahamGrammarLine('exam', 0, activeGrammarLang === 'en_id');
                return window.TalkVanceMascots.renderCoachCard('graham', {
                    variant: 'compact', size: 'sm', animated: true,
                    badge: g.badge, title: g.title, message: g.message, tip: g.tip,
                });
            })()
            : '';

        const devExamBarHtml = (isDevUnlocked() && examPart <= 3)
            ? `
                <div class="tv-dev-skip-bar">
                    <span class="tv-dev-tag">${SVG_KEY} Dev Mode Exam Skip</span>
                    <button type="button" class="tv-dev-skip-btn" onclick="devSkipExamTask()">Skip Task →</button>
                    <button type="button" class="tv-dev-skip-btn" onclick="devJumpExamPart(1)">Part 1</button>
                    <button type="button" class="tv-dev-skip-btn" onclick="devJumpExamPart(2)">Part 2</button>
                    <button type="button" class="tv-dev-skip-btn" onclick="devJumpExamPart(3)">Part 3</button>
                    <button type="button" class="tv-dev-skip-btn primary" onclick="devFinishExamPass()">Finish -> Results (Pass)</button>
                </div>
            `
            : '';

        if (examPart === 1) {
            const item = activeExam.part1[examIdx];
            const scoreVal = examP1Scores[examIdx];
            preloadAudio(item.text);
            if (activeExam.part1[examIdx + 1]) preloadAudio(activeExam.part1[examIdx + 1].text);
            body.innerHTML = `
                ${devExamBarHtml}
                ${grahamExamHtml}
                <div class="gm-slide-header">
                    <span class="gm-step-pill">Part 1 of 3 • Listen-Then-Read (${examIdx + 1}/${activeExam.part1.length})</span>
                    <span class="gm-weight-pill">25% of Exam</span>
                </div>
                <div class="gm-practice-stage">
                    <div class="gm-sub-counter">${esc(item.id)} &bull; Checking ${esc(item.modules)}</div>
                    <h3 class="gm-target-read">${window.TalkVanceWordTap ? window.TalkVanceWordTap.renderHtml(item.text, getSpeechLang()) : esc(item.text)}</h3>
                    <div class="gm-focus-pill">${esc(item.tip)}</div>
                    <div class="gm-listen-row">
                        <button type="button" id="exListenBtn" class="action-btn" onclick="playExamModelAudio()">${SVG_SPEAK} Listen First</button>
                        <div class="ref-speed-group">
                            <button type="button" class="ref-speed-btn ${examSpeed === 0.75 ? 'active' : ''}" onclick="setExamSpeed(0.75)">0.75x</button>
                            <button type="button" class="ref-speed-btn ${examSpeed === 1.0 ? 'active' : ''}" onclick="setExamSpeed(1)">1x</button>
                        </div>
                    </div>
                    <div class="gm-mic-area">
                        <button type="button" id="sexam1MicBtn" class="mic-main-btn" onclick="toggleGrammarMic('exam1')" title="Tap to Read Aloud">${SVG_MIC}</button>
                        <div id="sexam1MicStatus" class="record-status-label">Listen once, then tap the mic and read clearly</div>
                    </div>
                    <div id="examFeedbackBox" class="gm-feedback-box hidden"></div>
                </div>
                <div class="gm-slide-footer">
                    <button type="button" class="action-btn" onclick="exitGrammarExam()">Exit Exam</button>
                    <button type="button" id="examNextBtn" class="action-btn next-btn" onclick="advanceExamTask()" ${scoreVal === null ? 'disabled' : ''}>
                        ${examIdx < activeExam.part1.length - 1 ? `Next Read-Aloud (${examIdx + 2}/${activeExam.part1.length}) →` : 'Continue to Part 2: Guided Prompts →'}
                    </button>
                </div>
            `;
        } else if (examPart === 2) {
            const item = activeExam.part2[examIdx];
            const passed = examP2Scores[examIdx] !== null;
            const attempts = examP2Attempts[examIdx] || 0;
            const hintShown = examP2HintUsed[examIdx] || attempts >= 1;
            const safetyShown = !passed && attempts >= 3;
            const trans = isEnglishPromptTrack()
                ? ''
                : ((item.translations && item.translations[selectedL1]) || '');
            if (safetyShown) preloadAudio(item.model);

            body.innerHTML = `
                ${devExamBarHtml}
                <div class="gm-slide-header">
                    <span class="gm-step-pill">Part 2 of 3 • Guided Sentence Formation (${examIdx + 1}/${activeExam.part2.length})</span>
                    <span class="gm-weight-pill">45% of Exam</span>
                </div>
                <div class="gm-practice-stage">
                    <div class="gm-sub-counter">${esc(item.id)} &bull; Checking ${esc(item.modules)}</div>
                    <div class="gm-prompt-hero">
                        <span class="gm-prompt-caption">Speak one complete ${esc(getLangName())} sentence for:</span>
                        <div class="gm-prompt-word-line">
                            <span class="gm-prompt-word">${esc(item.word)}</span>
                            ${trans && trans !== item.word ? `<span class="gm-prompt-trans">(${esc(trans)})</span>` : ''}
                        </div>
                    </div>
                    ${hintShown ? `<div class="gm-hint-box"><strong>Optional Hint (-5% light deduction):</strong> ${esc(item.hint)}</div>` : `<div style="text-align:center;"><button type="button" class="action-btn" style="font-size:0.82rem;padding:6px 12px;" onclick="revealExamHint()">Need a Hint? (-5%)</button></div>`}
                    ${safetyShown ? `
                        <div class="gm-safetynet-box">
                            <span class="gm-box-label">Attempt #3 Safety Net • Model Answer</span>
                            <div class="gm-safetynet-model">${esc(item.model)}</div>
                            <div class="gm-safetynet-actions">
                                <button type="button" class="action-btn" onclick="playExamGuidedModel()">${SVG_SPEAK} Hear Model</button>
                                <button type="button" class="action-btn next-btn" onclick="useExamSafetyNet()">See Model &amp; Continue →</button>
                            </div>
                        </div>
                    ` : ''}
                    <div class="gm-mic-area">
                        <button type="button" id="sexam2MicBtn" class="mic-main-btn" onclick="toggleGrammarMic('exam2')" title="Tap to Speak Answer">${SVG_MIC}</button>
                        <div id="sexam2MicStatus" class="record-status-label">${passed ? 'Passed! Tap Next to continue.' : `Speak your ${getLangName()} sentence into the mic`}</div>
                    </div>
                    <div class="gm-exam-type-row">
                        <input type="text" id="examTypeInput" class="gm-dev-input" placeholder="Or type your ${esc(getLangName())} answer here..." onkeydown="if(event.key==='Enter')submitTypedExamAnswer(2)">
                        <button type="button" class="action-btn" onclick="submitTypedExamAnswer(2)">Check Typed</button>
                    </div>
                    <div id="examFeedbackBox" class="gm-feedback-box hidden"></div>
                </div>
                <div class="gm-slide-footer">
                    <button type="button" class="action-btn" onclick="exitGrammarExam()">Exit Exam</button>
                    <button type="button" id="examNextBtn" class="action-btn next-btn" onclick="advanceExamTask()" ${!passed ? 'disabled' : ''}>
                        ${examIdx < activeExam.part2.length - 1 ? `Next Prompt (${examIdx + 2}/${activeExam.part2.length}) →` : 'Continue to Part 3: Free Production →'}
                    </button>
                </div>
            `;
        } else if (examPart === 3) {
            const item = activeExam.part3[examIdx];
            const passed = examP3Scores[examIdx] !== null;
            const attempts = examP3Attempts[examIdx] || 0;
            body.innerHTML = `
                ${devExamBarHtml}
                <div class="gm-slide-header">
                    <span class="gm-step-pill">Part 3 of 3 • Free Speaking Challenge (${examIdx + 1}/${activeExam.part3.length})</span>
                    <span class="gm-weight-pill">30% of Exam</span>
                </div>
                <div class="gm-practice-stage">
                    <div class="gm-sub-counter">${esc(item.id)} &bull; ${esc(item.title)}</div>
                    <div class="gm-card-box" style="margin:0;width:100%;">
                        <span class="gm-box-label">Unprompted Speaking Task (No Formulas)</span>
                        <p class="gm-rule-text" style="margin:6px 0 0;">${esc(item.prompt)}</p>
                    </div>
                    <div class="gm-mic-area">
                        <button type="button" id="sexam3MicBtn" class="mic-main-btn" onclick="toggleGrammarMic('exam3')" title="Tap to Speak Response">${SVG_MIC}</button>
                        <div id="sexam3MicStatus" class="record-status-label">${passed ? 'Task completed! Tap Next to continue.' : `Speak your complete ${getLangName()} response aloud`}</div>
                    </div>
                    <div class="gm-exam-type-row">
                        <input type="text" id="examTypeInput" class="gm-dev-input" placeholder="Or type your ${esc(getLangName())} response here..." onkeydown="if(event.key==='Enter')submitTypedExamAnswer(3)">
                        <button type="button" class="action-btn" onclick="submitTypedExamAnswer(3)">Check Typed</button>
                    </div>
                    ${!passed && attempts >= 2 ? `<div style="text-align:center;"><button type="button" class="action-btn" onclick="useExamSafetyNet()">See Reference &amp; Continue →</button></div>` : ''}
                    <div id="examFeedbackBox" class="gm-feedback-box hidden"></div>
                </div>
                <div class="gm-slide-footer">
                    <button type="button" class="action-btn" onclick="exitGrammarExam()">Exit Exam</button>
                    <button type="button" id="examNextBtn" class="action-btn next-btn" onclick="advanceExamTask()" ${!passed ? 'disabled' : ''}>
                        ${examIdx < activeExam.part3.length - 1 ? `Next Free Task (${examIdx + 2}/${activeExam.part3.length}) →` : 'Finish Exam & See Verdict →'}
                    </button>
                </div>
            `;
        } else {
            renderExamResultScreen(body);
        }
    }

    function renderExamResultScreen(body) {
        const ex = activeExam;
        const avg = (arr) => {
            const vals = arr.map(v => (typeof v === 'number' ? v : 0));
            return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
        };
        const p1 = avg(examP1Scores);
        const p2 = avg(examP2Scores);
        const p3 = avg(examP3Scores);
        const overall = Math.round(p1 * 0.25 + p2 * 0.45 + p3 * 0.30);
        const partMin = ex.part_min || 60;
        const passed = overall >= (ex.pass_threshold || 75) && p1 >= partMin && p2 >= partMin && p3 >= partMin;
        const distinction = Boolean(ex.is_final && passed && overall >= (ex.distinction_threshold || 90));

        // Save result & unlock target level (plus all lower levels automatically!)
        const store = loadExamStore();
        const prev = store.results[ex.id] || { best: 0, attempts: 0, passed: false, distinction: false };
        store.results[ex.id] = {
            best: Math.max(prev.best || 0, overall),
            last: overall,
            part1: p1,
            part2: p2,
            part3: p3,
            passed: prev.passed || passed,
            distinction: prev.distinction || distinction,
            attempts: (prev.attempts || 0) + 1,
        };
        saveExamStore(store);

        if (passed) {
            justPassedLevelKey = `${activeGrammarLang}:${ex.from_level || activeLevel}`;
            if (window.TalkVanceSFX) window.TalkVanceSFX.playPathUnlock();
            if (ex.is_final) {
                unlockLevelAndBelow(activeGrammarLang, ex.from_level || 'C2');
            } else if (ex.to_level) {
                unlockLevelAndBelow(activeGrammarLang, ex.to_level);
            }
        } else {
            if (window.TalkVanceSFX) window.TalkVanceSFX.playClose();
        }

        const capLvl = ex.from_level || 'C2';
        const headline = distinction
            ? `${capLvl} ${getLangName()} Mastery with Distinction! Full Curriculum Certified!`
            : passed && ex.is_final
            ? `${capLvl} ${getLangName()} Certified! Outstanding Spoken Command!`
            : passed
            ? `${ex.from_level} Mastered! Stage ${ex.to_level} Unlocked!`
            : `Keep Building! You Need ${ex.pass_threshold}% Overall (Min ${partMin}% Per Part)`;

        const subMsg = passed && !ex.is_final
            ? `All stages up to ${ex.to_level} are now unlocked. Jump straight into ${ex.to_level} micro-modules whenever you're ready!`
            : passed && ex.is_final
            ? `You passed all 3 weighted rhetoric parts across the entire ${getLangName()} speaking-first curriculum.`
            : (examWeakModules.size > 0
                ? `Focus your quick review on: ${Array.from(examWeakModules).join(', ')} before retaking the exam.`
                : `Review any lower-scoring part below and retake the exam anytime.`);

        const actionBtn = passed && !ex.is_final
            ? `<button type="button" class="action-btn next-btn" onclick="jumpToUnlockedLevel('${esc(ex.to_level)}')">Start ${esc(ex.to_level)} Modules →</button>`
            : `<button type="button" class="action-btn next-btn" onclick="openGrammarExam('${esc(ex.id)}', '${esc(examReturnStage)}')">Retake Exam →</button>`;

        body.innerHTML = `
            <div class="gm-slide-header">
                <span class="gm-step-pill">${ex.is_final ? 'Capstone Certification Result' : 'Level-Up Assessment Verdict'}</span>
                <span class="gm-weight-pill">${passed ? 'PASSED' : 'RETRY'}</span>
            </div>
            <div class="gm-score-hero">
                <div class="gm-score-ring"><span>${overall}%</span></div>
                <div class="gm-score-meta">
                    <h3>${esc(headline)}</h3>
                    <p>${esc(subMsg)}</p>
                </div>
            </div>
            <div class="gm-breakdown-grid">
                <div class="gm-bd-card">
                    <span class="gm-bd-label">Part 1: Listen &amp; Read (25%)</span>
                    <div class="gm-bd-val">${p1}%</div>
                    <div class="gm-bd-bar"><div style="width:${p1}%;"></div></div>
                </div>
                <div class="gm-bd-card">
                    <span class="gm-bd-label">Part 2: Guided Formation (45%)</span>
                    <div class="gm-bd-val">${p2}%</div>
                    <div class="gm-bd-bar"><div style="width:${p2}%;"></div></div>
                </div>
                <div class="gm-bd-card">
                    <span class="gm-bd-label">Part 3: Free Production (30%)</span>
                    <div class="gm-bd-val">${p3}%</div>
                    <div class="gm-bd-bar"><div style="width:${p3}%;"></div></div>
                </div>
            </div>
            <div class="gm-slide-footer">
                <button type="button" class="action-btn" onclick="exitGrammarExam()">← Back to Levels</button>
                ${actionBtn}
            </div>
        `;
    }

    window.jumpToUnlockedLevel = function (lvl) {
        activeExam = null;
        document.getElementById('grammarExamView')?.classList.add('hidden');
        document.getElementById('grammarHubView')?.classList.remove('hidden');
        const metaMap = getLangLevelMeta(activeGrammarLang);
        if (metaMap[lvl] && metaMap[lvl].comingSoon) {
            renderGrammarLevelBento();
            setGrammarHubStage('level');
            showGrammarLockToast(`Great job! ${getLangName()} ${lvl} modules are coming soon!`);
            return;
        }
        selectGrammarLevel(lvl);
    };

    window.setExamSpeed = function (spd) {
        examSpeed = parseFloat(spd) || 1.0;
        renderExamStage();
    };

    window.playExamModelAudio = function () {
        if (!activeExam || examPart !== 1) return;
        const item = activeExam.part1[examIdx];
        if (item) playGrammarAudio(item.text, examSpeed);
    };

    window.playExamGuidedModel = function () {
        if (!activeExam || examPart !== 2) return;
        const item = activeExam.part2[examIdx];
        if (item) playGrammarAudio(item.model, 0.95);
    };

    window.revealExamHint = function () {
        if (!activeExam || examPart !== 2) return;
        examP2HintUsed[examIdx] = true;
        renderExamStage();
    };

    window.useExamSafetyNet = function () {
        if (!activeExam) return;
        if (examPart === 2) {
            examP2Scores[examIdx] = 45;
            if (activeExam.part2[examIdx].modules) examWeakModules.add(activeExam.part2[examIdx].modules);
        } else if (examPart === 3) {
            examP3Scores[examIdx] = 45;
        }
        advanceExamTask();
    };

    window.advanceExamTask = function () {
        if (!activeExam) return;
        stopRecordingIfActive();
        if (examPart === 1) {
            if (examIdx < activeExam.part1.length - 1) examIdx++;
            else { examPart = 2; examIdx = 0; }
        } else if (examPart === 2) {
            if (examIdx < activeExam.part2.length - 1) examIdx++;
            else { examPart = 3; examIdx = 0; }
        } else if (examPart === 3) {
            if (examIdx < activeExam.part3.length - 1) examIdx++;
            else { examPart = 4; examIdx = 0; }
        }
        renderExamStage();
    };

    window.devSkipExamTask = function () {
        if (!isDevUnlocked() || !activeExam) return;
        if (examPart === 1) examP1Scores[examIdx] = 95;
        else if (examPart === 2) examP2Scores[examIdx] = 95;
        else if (examPart === 3) examP3Scores[examIdx] = 95;
        window.advanceExamTask();
    };

    window.devJumpExamPart = function (partNum) {
        if (!isDevUnlocked() || !activeExam) return;
        stopRecordingIfActive();
        examPart = Math.max(1, Math.min(4, partNum));
        examIdx = 0;
        renderExamStage();
    };

    window.devFinishExamPass = function () {
        if (!isDevUnlocked() || !activeExam) return;
        stopRecordingIfActive();
        examP1Scores = examP1Scores.map(v => (v === null ? 92 : v));
        examP2Scores = examP2Scores.map(v => (v === null ? 92 : v));
        examP3Scores = examP3Scores.map(v => (v === null ? 92 : v));
        examPart = 4;
        examIdx = 0;
        renderExamStage();
    };

    window.submitTypedExamAnswer = async function (partNum) {
        const inp = document.getElementById('examTypeInput');
        const txt = String((inp && inp.value) || '').trim();
        if (!txt) return;
        if (partNum === 2) await gradeExamPart2Transcript(txt);
        else if (partNum === 3) await gradeExamPart3Transcript(txt);
    };

    // -------------------------------------------------------------------------
    // Shared Microphone Recording & AI Evaluation Pipeline (Lessons + Exams)
    // -------------------------------------------------------------------------
    function stopRecordingIfActive() {
        if (isRecording && mediaRecorder && mediaRecorder.state !== 'inactive') {
            isRecording = false;
            try { mediaRecorder.stop(); } catch (e) {}
        }
        ['3', '4', '5', 'exam1', 'exam2', 'exam3'].forEach(s => {
            const btn = document.getElementById(`s${s}MicBtn`);
            if (btn) btn.classList.remove('recording');
        });
    }

    window.toggleGrammarMic = async function (stepKey) {
        if (isRecording) {
            stopRecordingIfActive();
            const st = document.getElementById(`s${stepKey}MicStatus`);
            if (st) st.innerText = 'Listening complete, analyzing your speech...';
            return;
        }

        recordingContextStep = stepKey;
        const btn = document.getElementById(`s${stepKey}MicBtn`);
        const statusEl = document.getElementById(`s${stepKey}MicStatus`);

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
                processGrammarRecording(stepKey, blob);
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

    async function transcribeBlob(blob, fastMode = false) {
        const lang = getSpeechLang();
        const nativeLang = (window.TalkVanceDualTrans && window.TalkVanceDualTrans.getNativeLang()) || 'en';
        let data;
        if (IS_NETLIFY) {
            data = await window.TalkVanceEngine.transcribeAudio(blob, lang, fastMode ? 'fast' : 'words', {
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
                    language: lang,
                    native_lang: nativeLang,
                    dual_detect: true,
                }),
            });
            data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Local transcription failed');
        }
        const text = String(data?.text || '').trim();
        const detectedLang = String(data?.detected_language || lang).toLowerCase().trim();
        let englishTrans = String(data?.english_translation || '').trim();
        if (text && !englishTrans && detectedLang !== 'en' && window.TalkVanceDualTrans) {
            englishTrans = await window.TalkVanceDualTrans.fetchEnglish(text, detectedLang);
        }
        return {
            ...data,
            text,
            detected_language: detectedLang,
            english_translation: englishTrans,
        };
    }

    function renderGrammarDualBar(transcript, asrMeta) {
        if (!transcript || !window.TalkVanceDualTrans) return '';
        const spLang = getSpeechLang();
        return window.TalkVanceDualTrans.renderHtml({
            text: transcript,
            targetLang: spLang,
            detectedLang: (asrMeta && asrMeta.detected_language) || spLang,
            englishTranslation: (asrMeta && asrMeta.english_translation) || '',
        });
    }

    function renderGrammarColorBoxes(grade, transcript) {
        if (!window.TalkVanceFeedbackBoxes || !grade) return '';
        const offTopic = !grade.passed && ((grade.score || 0) <= 35 || /off-topic|wrong language/i.test(grade.praise || ''));
        const fbBoxes = grade.feedback_boxes || {
            relevancy: {
                status: offTopic ? 'off_topic' : (grade.passed ? 'good' : 'partial'),
                text: grade.praise || (grade.passed ? 'Relevant and matches the target language prompt.' : 'Double-check that your answer addresses the prompt in the target language.'),
            },
            grammar: {
                text: grade.fix || grade.proposed_explanation || (grade.passed ? 'Clean grammar and accurate sentence structure.' : 'Check word order and verb agreement.'),
            },
            pronunciation: {
                text: transcript ? 'Keep steady phrasing and stress key content words cleanly.' : 'No speech detected. Speak clearly near your microphone.',
            },
            suggestion: {
                text: grade.corrected_sentence || grade.proposed_fix || '',
                is_improved_answer: !offTopic,
            },
        };
        return window.TalkVanceFeedbackBoxes.render(fbBoxes, {
            section: 'grammar',
            lang: getSpeechLang(),
        });
    }

    function renderGrammarProposedBox(grade, transcript) {
        const pf = String((grade && (grade.proposed_fix || grade.corrected_sentence)) || '').trim();
        const pe = String((grade && (grade.proposed_explanation || grade.fix)) || '').trim();
        if (!pf || pf.toLowerCase() === String(transcript || '').trim().toLowerCase()) return '';
        const pfEsc = JSON.stringify(pf).replace(/"/g, '&quot;');
        return `
            <div class="tv-proposed-card" style="margin-top:10px;">
                <div class="tv-proposed-head">
                    <span class="tv-proposed-badge">Proposed Fix</span>
                    <button type="button" class="gm-mini-speak-btn" onclick="playGrammarAudio(${pfEsc}, 0.95)">Listen</button>
                </div>
                <div class="tv-proposed-text">&ldquo;${esc(pf)}&rdquo;</div>
                ${pe ? `<div class="tv-proposed-exp"><strong>Explanation:</strong> ${esc(pe)}</div>` : ''}
            </div>
        `;
    }

    async function evaluateReadAloudBlob(targetText, blob) {
        const lang = getSpeechLang();
        if (IS_NETLIFY) {
            const asr = await window.TalkVanceEngine.transcribeAudio(blob, lang, 'words');
            return await window.TalkVanceEngine.evaluatePronunciation(targetText, asr, lang);
        }
        const b64 = await blobToBase64(blob);
        const res = await fetch('/GetAccuracyFromRecordedAudio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: targetText, base64Audio: b64, language: lang }),
        });
        return await res.json();
    }

    async function processGrammarRecording(stepKey, blob) {
        const statusEl = document.getElementById(`s${stepKey}MicStatus`);
        if (blob.size < 200) {
            if (statusEl) statusEl.innerText = 'Recording too short, tap the mic and speak clearly.';
            return;
        }
        try {
            if (stepKey === 3) await handleStep3Result(blob);
            else if (stepKey === 4) await handleStep4Result(blob);
            else if (stepKey === 5) await handleStep5Result(blob);
            else if (stepKey === 'qa') await handleStepQaResult(blob);
            else if (stepKey === 'exam1') await handleExamPart1Blob(blob);
            else if (stepKey === 'exam2') {
                const asr = await transcribeBlob(blob, true);
                await gradeExamPart2Transcript(String(asr.text || '').trim(), asr);
            } else if (stepKey === 'exam3') {
                const asr = await transcribeBlob(blob, true);
                await gradeExamPart3Transcript(String(asr.text || '').trim(), asr);
            }
        } catch (err) {
            console.error(`Step ${stepKey} error:`, err);
            if (statusEl) statusEl.innerText = err.message || 'Could not evaluate audio. Please try speaking again.';
        }
    }

    async function handleExamPart1Blob(blob) {
        const item = activeExam.part1[examIdx];
        const statusEl = document.getElementById('sexam1MicStatus');
        const fb = document.getElementById('examFeedbackBox');
        const evalData = await evaluateReadAloudBlob(item.text, blob);
        const acc = Math.max(0, Math.min(100, parseInt(evalData.pronunciation_accuracy, 10) || 0));
        if (window.TalkVanceSFX) window.TalkVanceSFX.playByScore(acc);
        const heard = (evalData.real_transcript || '').trim();
        const words = item.text.split(/\s+/);
        const cats = (evalData.pair_accuracy_category || '').split(/\s+/);
        const highlighted = words.map((w, i) => {
            const c = parseInt(cats[i], 10) || 0;
            const cls = c === 0 ? 'gm-pron-good' : c === 1 ? 'gm-pron-ok' : 'gm-pron-bad';
            return `<span class="${cls}">${esc(w)}</span>`;
        }).join(' ');

        const prevBest = examP1Scores[examIdx];
        examP1Scores[examIdx] = prevBest === null ? acc : Math.max(prevBest, acc);
        if (acc < 70 && item.modules) examWeakModules.add(item.modules);

        fb.classList.remove('hidden', 'gm-fb-pass', 'gm-fb-retry');
        fb.classList.add(acc >= 70 ? 'gm-fb-pass' : 'gm-fb-retry');
        fb.innerHTML = `
            <div class="gm-fb-head">
                <strong>${acc >= 80 ? 'Clear delivery!' : acc >= 60 ? 'Good attempt!' : 'Try once more for higher clarity!'}</strong>
                <span class="gm-fb-score">${acc}%</span>
            </div>
            <div class="gm-pron-words">${highlighted}</div>
            <div class="gm-heard-line">I heard: <em>"${esc(heard || '(unclear audio)')}"</em></div>
        `;
        const nextBtn = document.getElementById('examNextBtn');
        if (nextBtn) nextBtn.disabled = false;
        if (statusEl) statusEl.innerText = 'Recorded! Tap Next or retry to improve your score.';
    }

    async function gradeExamPart2Transcript(transcript, asrMeta = {}) {
        const item = activeExam.part2[examIdx];
        const statusEl = document.getElementById('sexam2MicStatus');
        const fb = document.getElementById('examFeedbackBox');
        if (statusEl) statusEl.innerText = 'Grading your response with AI coach...';

        const res = await fetch('/api/grade-grammar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                mode: 'check',
                step: 4,
                language: getSpeechLang(),
                instruction_language: getInstructionLang(),
                language_name: getLangName(),
                detected_language: asrMeta.detected_language || '',
                level: activeExam.from_level,
                module_id: activeExam.id,
                module_title: activeExam.title,
                must_check: activeExam.grading.must_check,
                ignore_rules: activeExam.grading.ignore_rules,
                prompt_word: item.word,
                model_answer: item.model,
                transcript,
            }),
        });
        const grade = await res.json();
        const dualBar = renderGrammarDualBar(transcript, asrMeta);

        fb.classList.remove('hidden', 'gm-fb-pass', 'gm-fb-retry');
        if (grade.passed) {
            if (window.TalkVanceSFX) window.TalkVanceSFX.playCorrect();
            const penalty = examP2HintUsed[examIdx] ? 5 : 0;
            const sc = Math.max(60, Math.min(100, (grade.score || 90) - penalty));
            examP2Scores[examIdx] = examP2Scores[examIdx] === null ? sc : Math.max(examP2Scores[examIdx], sc);
            fb.classList.add('gm-fb-pass');
            fb.innerHTML = `
                <div class="gm-fb-head">
                    <strong>${SVG_CHECK} ${esc(grade.praise || 'Accurate!')}</strong>
                    <span class="gm-fb-score">${sc}%</span>
                </div>
                <div class="gm-heard-line">Your response: <em>"${esc(transcript)}"</em></div>
                ${dualBar}
                ${grade.corrected_sentence && grade.corrected_sentence.toLowerCase() !== transcript.toLowerCase()
                    ? `<div class="gm-fb-tip">Natural version: <strong>${esc(grade.corrected_sentence)}</strong></div>`
                    : ''}
            `;
            const nextBtn = document.getElementById('examNextBtn');
            if (nextBtn) nextBtn.disabled = false;
            if (statusEl) statusEl.innerText = 'Passed! Tap Next to continue.';
        } else {
            if (window.TalkVanceSFX) {
                if ((grade.score || 0) >= 50) window.TalkVanceSFX.playClose();
                else window.TalkVanceSFX.playRetry();
            }
            examP2Attempts[examIdx] = (examP2Attempts[examIdx] || 0) + 1;
            if (examP2Attempts[examIdx] >= 1) examP2HintUsed[examIdx] = true;
            if (item.modules) examWeakModules.add(item.modules);
            renderExamStage();
            const fb2 = document.getElementById('examFeedbackBox');
            if (fb2) {
                fb2.classList.remove('hidden', 'gm-fb-pass');
                fb2.classList.add('gm-fb-retry');
                fb2.innerHTML = `
                    <div class="gm-fb-head">
                        <strong>${esc(grade.praise || 'Almost there!')}</strong>
                        <span class="gm-fb-attempt">Try #${examP2Attempts[examIdx]}</span>
                    </div>
                    <div class="gm-heard-line">Your response: <em>"${esc(transcript || '(no clear speech)')}"</em></div>
                    ${dualBar}
                    <div class="gm-fb-tip">${esc(grade.fix || 'Check the unlocked hint above and try again!')}</div>
                `;
            }
        }
    }

    async function gradeExamPart3Transcript(transcript, asrMeta = {}) {
        const item = activeExam.part3[examIdx];
        const statusEl = document.getElementById('sexam3MicStatus');
        const fb = document.getElementById('examFeedbackBox');
        if (statusEl) statusEl.innerText = 'Evaluating your free speaking response...';

        const res = await fetch('/api/grade-grammar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                mode: 'check',
                step: 5,
                language: getSpeechLang(),
                instruction_language: getInstructionLang(),
                language_name: getLangName(),
                detected_language: asrMeta.detected_language || '',
                level: activeExam.from_level,
                module_id: activeExam.id,
                module_title: `${activeExam.title} - ${item.title}`,
                must_check: activeExam.grading.must_check,
                ignore_rules: activeExam.grading.ignore_rules,
                free_prompt: item.prompt,
                model_answer: item.reference,
                transcript,
            }),
        });
        const grade = await res.json();
        const dualBar = renderGrammarDualBar(transcript, asrMeta);

        fb.classList.remove('hidden', 'gm-fb-pass', 'gm-fb-retry');
        if (grade.passed) {
            if (window.TalkVanceSFX) window.TalkVanceSFX.playCorrect();
            const sc = Math.max(68, Math.min(100, grade.score || 88));
            examP3Scores[examIdx] = sc;
            fb.classList.add('gm-fb-pass');
            fb.innerHTML = `
                <div class="gm-fb-head">
                    <strong>${SVG_STAR} ${esc(grade.praise || 'Strong free response!')}</strong>
                    <span class="gm-fb-score">${sc}%</span>
                </div>
                <div class="gm-heard-line">Your response: <em>"${esc(transcript)}"</em></div>
                ${dualBar}
                ${item.reference ? `<div class="gm-fb-tip">Reference example: <strong>${esc(item.reference)}</strong></div>` : ''}
            `;
            const nextBtn = document.getElementById('examNextBtn');
            if (nextBtn) nextBtn.disabled = false;
            if (statusEl) statusEl.innerText = 'Task passed! Tap Next to continue.';
        } else {
            if (window.TalkVanceSFX) {
                if ((grade.score || 0) >= 50) window.TalkVanceSFX.playClose();
                else window.TalkVanceSFX.playRetry();
            }
            examP3Attempts[examIdx] = (examP3Attempts[examIdx] || 0) + 1;
            renderExamStage();
            const fb2 = document.getElementById('examFeedbackBox');
            if (fb2) {
                fb2.classList.remove('hidden', 'gm-fb-pass');
                fb2.classList.add('gm-fb-retry');
                fb2.innerHTML = `
                    <div class="gm-fb-head">
                        <strong>${esc(grade.praise || 'Good attempt, expand slightly!')}</strong>
                        <span class="gm-fb-attempt">Try #${examP3Attempts[examIdx]}</span>
                    </div>
                    <div class="gm-heard-line">Your response: <em>"${esc(transcript || '(no clear speech)')}"</em></div>
                    ${dualBar}
                    <div class="gm-fb-tip">${esc(grade.fix || 'Make sure your response covers all parts of the task prompt.')}</div>
                `;
            }
        }
    }

    async function handleStep3Result(blob) {
        const item = activeModule.read_aloud[step3Index];
        const statusEl = document.getElementById('s3MicStatus');
        const fb = document.getElementById('s3FeedbackBox');

        const evalData = await evaluateReadAloudBlob(item.text, blob);
        const acc = Math.max(0, Math.min(100, parseInt(evalData.pronunciation_accuracy, 10) || 0));
        if (window.TalkVanceSFX) window.TalkVanceSFX.playByScore(acc);
        const heard = (evalData.real_transcript || '').trim();
        const spLang = getSpeechLang();
        let enTrans = '';
        if (heard && spLang !== 'en' && window.TalkVanceDualTrans) {
            enTrans = await window.TalkVanceDualTrans.fetchEnglish(heard, spLang);
        }
        const dualBar = renderGrammarDualBar(heard, {
            detected_language: spLang,
            english_translation: enTrans,
        });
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

        const step3Pass = acc >= 70;
        fb.classList.remove('hidden', 'gm-fb-pass', 'gm-fb-retry');
        fb.classList.add(step3Pass ? 'gm-fb-pass' : 'gm-fb-retry');
        fb.innerHTML = `
            ${renderGrahamFeedbackRow(step3Pass, tip, acc)}
            <div class="gm-fb-head">
                <strong>${step3Pass ? 'Clicked just like a puzzle!' : 'We can work on that!'}</strong>
                <span class="gm-fb-score">${acc}%</span>
            </div>
            <div class="gm-pron-words">${highlighted}</div>
            <div class="gm-heard-line">I heard: <em>"${esc(heard || '(unclear audio)')}"</em></div>
            ${dualBar}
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
        const asr = await transcribeBlob(blob, true);
        const transcript = String(asr.text || '').trim();
        const dualBar = renderGrammarDualBar(transcript, asr);

        const res = await fetch('/api/grade-grammar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                mode: 'check',
                step: 4,
                language: getSpeechLang(),
                instruction_language: getInstructionLang(),
                language_name: getLangName(),
                detected_language: asr.detected_language || '',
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
            if (window.TalkVanceSFX) window.TalkVanceSFX.playCorrect();
            const penalty = step4HintUsed[step4Index] ? 5 : 0;
            const finalPromptScore = Math.max(60, Math.min(100, (grade.score || 92) - penalty));
            step4Scores[step4Index] = step4Scores[step4Index] === null
                ? finalPromptScore
                : Math.max(step4Scores[step4Index], finalPromptScore);
            if (transcript) step4Spoken.push(transcript);

            fb.classList.add('gm-fb-pass');
            fb.innerHTML = `
                ${renderGrahamFeedbackRow(true, grade.fix || '', finalPromptScore)}
                <div class="gm-fb-head">
                    <strong>${SVG_CHECK} ${esc(grade.praise || 'Clicked just like a puzzle!')}</strong>
                    <span class="gm-fb-score">${finalPromptScore}%</span>
                </div>
                <div class="gm-heard-line">I heard: <em>"${esc(transcript)}"</em></div>
                ${dualBar}
                ${renderGrammarProposedBox(grade, transcript)}
                ${renderGrammarColorBoxes(grade, transcript)}
            `;
            document.getElementById('s4NextBtn').disabled = false;
            document.getElementById('s4SafetyNetBox').classList.add('hidden');
            if (statusEl) statusEl.innerText = 'Passed! Tap Next Prompt to continue.';
        } else {
            if (window.TalkVanceSFX) {
                if ((grade.score || 0) >= 50) window.TalkVanceSFX.playClose();
                else window.TalkVanceSFX.playRetry();
            }
            step4Attempts[step4Index] = (step4Attempts[step4Index] || 0) + 1;
            if (step4Attempts[step4Index] >= 1) step4HintUsed[step4Index] = true;

            fb.classList.add('gm-fb-retry');
            fb.innerHTML = `
                ${renderGrahamFeedbackRow(false, grade.fix || 'Check the formula bar above and try again!', grade.score || 0)}
                <div class="gm-fb-head">
                    <strong>${esc(grade.praise || 'We can work on that!')}</strong>
                    <span class="gm-fb-attempt">Try #${step4Attempts[step4Index]}</span>
                </div>
                <div class="gm-heard-line">I heard: <em>"${esc(transcript || '(no clear speech)')}"</em></div>
                ${dualBar}
                ${renderGrammarColorBoxes(grade, transcript)}
            `;
            renderStep4Prompt();
        }
    }

    async function handleStep5Result(blob) {
        const mod = activeModule;
        const statusEl = document.getElementById('s5MicStatus');
        const fb = document.getElementById('s5FeedbackBox');

        if (statusEl) statusEl.innerText = 'Evaluating your original sentence...';
        const asr = await transcribeBlob(blob, true);
        const transcript = String(asr.text || '').trim();
        const dualBar = renderGrammarDualBar(transcript, asr);

        const norm = transcript.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').trim();
        const isDuplicate = step5Sentences.some(s => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').trim() === norm);
        if (norm && isDuplicate) {
            step5Attempts[step5Index] = (step5Attempts[step5Index] || 0) + 1;
            fb.classList.remove('hidden', 'gm-fb-pass');
            fb.classList.add('gm-fb-retry');
            fb.innerHTML = `
                <div class="gm-fb-head"><strong>Try a new idea!</strong></div>
                <div class="gm-heard-line">I heard: <em>"${esc(transcript)}"</em></div>
                ${dualBar}
                <div class="gm-fb-tip">You already used that sentence, invent a brand-new original one!</div>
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
                language: getSpeechLang(),
                instruction_language: getInstructionLang(),
                language_name: getLangName(),
                detected_language: asr.detected_language || '',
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
            if (window.TalkVanceSFX) window.TalkVanceSFX.playCorrect();
            const sc = Math.max(70, Math.min(100, grade.score || 92));
            step5Scores[step5Index] = sc;
            step5Sentences[step5Index] = transcript;

            fb.classList.add('gm-fb-pass');
            fb.innerHTML = `
                ${renderGrahamFeedbackRow(true, grade.fix || '', sc)}
                <div class="gm-fb-head">
                    <strong>${SVG_STAR} ${esc(grade.praise || 'Clicked just like a puzzle!')}</strong>
                    <span class="gm-fb-score">${sc}%</span>
                </div>
                <div class="gm-heard-line">I heard: <em>"${esc(transcript)}"</em></div>
                ${dualBar}
                ${renderGrammarProposedBox(grade, transcript)}
                ${renderGrammarColorBoxes(grade, transcript)}
            `;
            renderStep5Challenge();
        } else {
            if (window.TalkVanceSFX) {
                if ((grade.score || 0) >= 50) window.TalkVanceSFX.playClose();
                else window.TalkVanceSFX.playRetry();
            }
            step5Attempts[step5Index] = (step5Attempts[step5Index] || 0) + 1;
            fb.classList.add('gm-fb-retry');
            fb.innerHTML = `
                ${renderGrahamFeedbackRow(false, grade.fix || 'Double-check the rule reminder above and try again!', grade.score || 0)}
                <div class="gm-fb-head">
                    <strong>${esc(grade.praise || 'We can work on that!')}</strong>
                    <span class="gm-fb-attempt">Try #${step5Attempts[step5Index]}</span>
                </div>
                <div class="gm-heard-line">I heard: <em>"${esc(transcript || '(no clear speech)')}"</em></div>
                ${dualBar}
                ${renderGrammarColorBoxes(grade, transcript)}
            `;
            renderStep5Challenge();
        }
    }

    window.addEventListener('talkvance:access-changed', function (ev) {
        try {
            updateDevUnlockButtonUI();
            const unlocked = isDevUnlocked();
            if (activeModule) {
                maxUnlockedStep = unlocked ? getTotalSteps(activeModule) : currentStep;
                goToGrammarStep(currentStep, false);
            } else if (activeExam) {
                renderExamStage();
            } else if (activeHubStage === 'modules') {
                selectGrammarLevel(activeLevel);
            } else if (activeHubStage === 'level') {
                renderGrammarLevelBento();
            }
            if (ev && ev.detail && ev.detail.unlocked && ev.detail.student) {
                showGrammarLockToast(`Welcome ${ev.detail.student}! All lessons & levels unlocked.`);
            }
        } catch (_) {}
    });

    window.addEventListener('talkvance:cloud-synced', function () {
        try {
            if (activeHubStage === 'level') renderGrammarLevelBento();
            else if (activeHubStage === 'modules') renderModuleGrid();
        } catch (_) {}
    });

    document.addEventListener('DOMContentLoaded', initGrammarApp);
})();
