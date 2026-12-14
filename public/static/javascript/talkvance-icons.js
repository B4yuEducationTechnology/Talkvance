/**
 * TalkVolve Visual Icon & Country Flag Library (Zero Emojis, Crisp Inline SVGs)
 * Provides Roleplay-style circular colored icon badges and circular country flags
 * for Grammar (Languages, Pre-A1..C2 Level Progression, Modules) & Stories (Countries + 34 Stories).
 */
(function (global) {
    'use strict';

    // -------------------------------------------------------------------------
    // 1. Crisp Circular Country Flag SVGs (Zero Emojis, Cross-Platform Crisp)
    // -------------------------------------------------------------------------
    const FLAG_SVGS = {
        en: (sz) => `<svg viewBox="0 0 36 36" width="${sz}" height="${sz}" aria-hidden="true">
            <rect width="36" height="36" fill="#012169"/>
            <path d="M0 0 L36 36 M36 0 L0 36" stroke="#FFFFFF" stroke-width="6.5"/>
            <path d="M0 0 L36 36 M36 0 L0 36" stroke="#C8102E" stroke-width="3.2"/>
            <path d="M18 0 V36 M0 18 H36" stroke="#FFFFFF" stroke-width="9"/>
            <path d="M18 0 V36 M0 18 H36" stroke="#C8102E" stroke-width="5.2"/>
        </svg>`,
        it: (sz) => `<svg viewBox="0 0 36 36" width="${sz}" height="${sz}" aria-hidden="true">
            <rect x="0" y="0" width="12" height="36" fill="#009246"/>
            <rect x="12" y="0" width="12" height="36" fill="#FFFFFF"/>
            <rect x="24" y="0" width="12" height="36" fill="#CE2B37"/>
        </svg>`,
        az: (sz) => `<svg viewBox="0 0 36 36" width="${sz}" height="${sz}" aria-hidden="true">
            <rect x="0" y="0" width="36" height="12" fill="#00B5E2"/>
            <rect x="0" y="12" width="36" height="12" fill="#EF3340"/>
            <rect x="0" y="24" width="36" height="12" fill="#509E2F"/>
            <circle cx="16.5" cy="18" r="4.1" fill="#FFFFFF"/>
            <circle cx="18.1" cy="18" r="3.3" fill="#EF3340"/>
            <polygon points="21.6,15.3 22.3,17.2 24.3,17.3 22.7,18.5 23.2,20.4 21.6,19.3 20.0,20.4 20.5,18.5 18.9,17.3 20.9,17.2" fill="#FFFFFF"/>
        </svg>`,
        es: (sz) => `<svg viewBox="0 0 36 36" width="${sz}" height="${sz}" aria-hidden="true">
            <rect x="0" y="0" width="36" height="9" fill="#AA151B"/>
            <rect x="0" y="9" width="36" height="18" fill="#F1BF00"/>
            <rect x="0" y="27" width="36" height="9" fill="#AA151B"/>
            <rect x="9.5" y="14" width="5" height="8" rx="1.6" fill="#AA151B"/>
            <rect x="11" y="15.5" width="2" height="5" fill="#F1BF00"/>
        </svg>`,
        de: (sz) => `<svg viewBox="0 0 36 36" width="${sz}" height="${sz}" aria-hidden="true">
            <rect x="0" y="0" width="36" height="12" fill="#18181B"/>
            <rect x="0" y="12" width="36" height="12" fill="#DD0000"/>
            <rect x="0" y="24" width="36" height="12" fill="#FFCE00"/>
        </svg>`,
        fr: (sz) => `<svg viewBox="0 0 36 36" width="${sz}" height="${sz}" aria-hidden="true">
            <rect x="0" y="0" width="12" height="36" fill="#002395"/>
            <rect x="12" y="0" width="12" height="36" fill="#FFFFFF"/>
            <rect x="24" y="0" width="12" height="36" fill="#ED2939"/>
        </svg>`,
        id: (sz) => `<svg viewBox="0 0 36 36" width="${sz}" height="${sz}" aria-hidden="true">
            <rect x="0" y="0" width="36" height="18" fill="#CE1126"/>
            <rect x="0" y="18" width="36" height="18" fill="#FFFFFF"/>
        </svg>`,
        ja: (sz) => `<svg viewBox="0 0 36 36" width="${sz}" height="${sz}" aria-hidden="true">
            <rect width="36" height="36" fill="#FFFFFF"/>
            <circle cx="18" cy="18" r="8.2" fill="#BC002D"/>
        </svg>`,
        ko: (sz) => `<svg viewBox="0 0 36 36" width="${sz}" height="${sz}" aria-hidden="true">
            <rect width="36" height="36" fill="#FFFFFF"/>
            <path d="M11 18 A7 7 0 0 1 25 18 A3.5 3.5 0 0 1 18 18 A3.5 3.5 0 0 0 11 18 Z" fill="#CD2E3A"/>
            <path d="M25 18 A7 7 0 0 1 11 18 A3.5 3.5 0 0 1 18 18 A3.5 3.5 0 0 0 25 18 Z" fill="#0047A0"/>
            <g stroke="#111827" stroke-width="1.6" stroke-linecap="round">
                <line x1="6.5" y1="10.5" x2="10.5" y2="6.5"/>
                <line x1="8.3" y1="12.3" x2="12.3" y2="8.3"/>
                <line x1="25.5" y1="6.5" x2="29.5" y2="10.5"/>
                <line x1="23.7" y1="8.3" x2="27.7" y2="12.3"/>
                <line x1="6.5" y1="25.5" x2="10.5" y2="29.5"/>
                <line x1="8.3" y1="23.7" x2="12.3" y2="27.7"/>
                <line x1="25.5" y1="29.5" x2="29.5" y2="25.5"/>
                <line x1="23.7" y1="27.7" x2="27.7" y2="23.7"/>
            </g>
        </svg>`,
        zh: (sz) => `<svg viewBox="0 0 36 36" width="${sz}" height="${sz}" aria-hidden="true">
            <rect width="36" height="36" fill="#DE2910"/>
            <polygon points="10.5,6.5 11.9,10.7 16.3,10.7 12.7,13.2 14.1,17.4 10.5,14.9 6.9,17.4 8.3,13.2 4.7,10.7 9.1,10.7" fill="#FFDE00"/>
            <circle cx="19.5" cy="7.5" r="1.4" fill="#FFDE00"/>
            <circle cx="22.2" cy="10.8" r="1.4" fill="#FFDE00"/>
            <circle cx="22.0" cy="15.0" r="1.4" fill="#FFDE00"/>
            <circle cx="19.2" cy="18.2" r="1.4" fill="#FFDE00"/>
        </svg>`,
        tr: (sz) => `<svg viewBox="0 0 36 36" width="${sz}" height="${sz}" aria-hidden="true">
            <rect width="36" height="36" fill="#E30A17"/>
            <circle cx="15.2" cy="18" r="7.5" fill="#FFFFFF"/>
            <circle cx="17.2" cy="18" r="6.0" fill="#E30A17"/>
            <polygon points="24.2,14.5 25.1,17.0 27.8,17.0 25.6,18.6 26.4,21.2 24.2,19.6 22.0,21.2 22.8,18.6 20.6,17.0 23.3,17.0" fill="#FFFFFF"/>
        </svg>`,
        ru: (sz) => `<svg viewBox="0 0 36 36" width="${sz}" height="${sz}" aria-hidden="true">
            <rect x="0" y="0" width="36" height="12" fill="#FFFFFF"/>
            <rect x="0" y="12" width="36" height="12" fill="#0039A6"/>
            <rect x="0" y="24" width="36" height="12" fill="#D52B1E"/>
        </svg>`,
        hi: (sz) => `<svg viewBox="0 0 36 36" width="${sz}" height="${sz}" aria-hidden="true">
            <rect x="0" y="0" width="36" height="12" fill="#FF9933"/>
            <rect x="0" y="12" width="36" height="12" fill="#FFFFFF"/>
            <rect x="0" y="24" width="36" height="12" fill="#138808"/>
            <circle cx="18" cy="18" r="4.2" fill="none" stroke="#000080" stroke-width="1.3"/>
            <circle cx="18" cy="18" r="1.1" fill="#000080"/>
        </svg>`,
        ur: (sz) => `<svg viewBox="0 0 36 36" width="${sz}" height="${sz}" aria-hidden="true">
            <rect x="0" y="0" width="10" height="36" fill="#FFFFFF"/>
            <rect x="10" y="0" width="26" height="36" fill="#01411C"/>
            <circle cx="22.5" cy="18" r="6.8" fill="#FFFFFF"/>
            <circle cx="24.6" cy="16.4" r="5.6" fill="#01411C"/>
            <polygon points="26.0,12.2 26.7,14.1 28.7,14.1 27.1,15.3 27.7,17.2 26.0,16.0 24.3,17.2 24.9,15.3 23.3,14.1 25.3,14.1" fill="#FFFFFF"/>
        </svg>`,
        ar: (sz) => `<svg viewBox="0 0 36 36" width="${sz}" height="${sz}" aria-hidden="true">
            <rect width="36" height="36" fill="#006C35"/>
            <path d="M9 15.5 C12 13.5 16 14 19 15.5 C22 17 25 14.5 27 15.5" stroke="#FFFFFF" stroke-width="2.1" fill="none" stroke-linecap="round"/>
            <line x1="10" y1="22.5" x2="26" y2="22.5" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round"/>
            <line x1="23" y1="20.5" x2="23" y2="24.5" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
        </svg>`,
        pt: (sz) => `<svg viewBox="0 0 36 36" width="${sz}" height="${sz}" aria-hidden="true">
            <rect x="0" y="0" width="14.5" height="36" fill="#006600"/>
            <rect x="14.5" y="0" width="21.5" height="36" fill="#FF0000"/>
            <circle cx="14.5" cy="18" r="5.6" fill="#FFCC00"/>
            <rect x="12.2" y="15.2" width="4.6" height="5.6" rx="1.6" fill="#FFFFFF" stroke="#C8102E" stroke-width="1.2"/>
            <circle cx="14.5" cy="18" r="0.9" fill="#003399"/>
        </svg>`,
    };

    function renderFlag(code, size) {
        const sz = size || 38;
        const key = String(code || 'en').toLowerCase().trim();
        const builder = FLAG_SVGS[key];
        if (!builder) {
            return `<span class="tv-icon-circle" style="width:${sz}px;height:${sz}px;background:#0284C7;" aria-hidden="true">${key.toUpperCase()}</span>`;
        }
        return `<span class="tv-flag-circle" style="width:${sz}px;height:${sz}px;" aria-hidden="true">${builder(sz)}</span>`;
    }

    // -------------------------------------------------------------------------
    // 2. Shared Lucide-Style Minimalist Vector Icon Paths (24x24)
    // -------------------------------------------------------------------------
    const ICONS = {
        // CEFR Progression (Pre-A1 -> C2 Crown + Final Trophy)
        sprout: '<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
        compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
        route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
        flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
        mountain: '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
        gem: '<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/>',
        crown: '<path d="m2 6 4 6 6-8 6 8 4-6-2 13H4L2 6Z"/><path d="M4 19h16"/>',
        trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',

        // Grammar Module & Story Icons
        waves: '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
        clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
        history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
        rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
        wave: '<path d="M2 12h2"/><path d="M6 8v8"/><path d="M10 5v14"/><path d="M14 9v6"/><path d="M18 7v10"/><path d="M22 12h-2"/>',
        chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8"/><path d="M8 13h5"/>',
        question: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
        users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
        blocks: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
        sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="2" y1="14" x2="6" y2="14"/><line x1="10" y1="8" x2="14" y2="8"/><line x1="18" y1="16" x2="22" y2="16"/>',
        mappin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
        key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
        branch: '<line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
        sparkle: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
        link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
        repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
        feather: '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/>',
        book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
        layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
        moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
        home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
        ship: '<path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7.76"/><path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/><path d="M12 10v4"/><path d="M12 2v3"/>',
        theater: '<path d="M2 10s3-3 3-8"/><path d="M22 10s-3-3-3-8"/><path d="M10 2c0 4.4-3.6 8-8 8"/><path d="M14 2c0 4.4 3.6 8 8 8"/><path d="M2 10s2 2 2 5"/><path d="M22 10s-2 2-2 5"/><path d="M8 15h8"/><path d="M2 22v-1a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1"/><path d="M14 22v-1a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1"/>',
        cat: '<path d="M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5Z"/><path d="M8 14v.5"/><path d="M16 14v.5"/><path d="M11.25 16.25h1.5L12 17l-.75-.75Z"/>',
        coffee: '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/>',
        music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
        box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
        rain: '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/>',
        tree: '<path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17Z"/><path d="M12 22v-3"/>',
        utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
        flower: '<circle cx="12" cy="12" r="3"/><path d="M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5"/><path d="M12 7.5V9"/><path d="M7.5 12H9"/><path d="M16.5 12H15"/><path d="M12 16.5V15"/>',
        cloudsun: '<path d="M12 2v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="M20 12h2"/><path d="m19.07 4.93-1.41 1.41"/><path d="M15.947 12.65a4 4 0 0 0-5.925-4.128"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/>',
        gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
        bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    };

    function renderCircleIcon(iconKey, bg, size) {
        const sz = size || 40;
        const inner = Math.round(sz * 0.5);
        const path = ICONS[iconKey] || ICONS.book;
        return `<span class="tv-icon-circle" style="width:${sz}px;height:${sz}px;background:${bg};" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="${inner}" height="${inner}" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>
        </span>`;
    }

    // -------------------------------------------------------------------------
    // 3. Grammar Level Progression Badges (Pre-A1 -> C2 Crown + Final Trophy)
    // -------------------------------------------------------------------------
    const LEVEL_VISUALS = {
        'Pre-A1': { icon: 'sprout', bg: '#0D9488' },
        'A1':     { icon: 'compass', bg: '#16A34A' },
        'A2':     { icon: 'route', bg: '#0284C7' },
        'B1':     { icon: 'flame', bg: '#4F46E5' },
        'B2':     { icon: 'mountain', bg: '#D97706' },
        'C1':     { icon: 'gem', bg: '#9333EA' },
        'C2':     { icon: 'crown', bg: 'linear-gradient(135deg, #F59E0B, #B45309)' },
        'FINAL':  { icon: 'trophy', bg: 'linear-gradient(135deg, #2563EB, #7C3AED)' },
    };

    function renderLevelBadge(level, size) {
        const key = String(level || 'A1').trim();
        const spec = LEVEL_VISUALS[key] || LEVEL_VISUALS[key.toUpperCase()] || LEVEL_VISUALS.A1;
        return renderCircleIcon(spec.icon, spec.bg, size || 42);
    }

    // -------------------------------------------------------------------------
    // 4. Grammar Module Topic Badges (Matched Across All EN 61 + IT 66 Modules)
    // -------------------------------------------------------------------------
    const MODULE_RULES = [
        [/sound|pronunc|alphabet|vowel|consonant|stress|intonat|rhythm|double|accent/i, 'wave', '#0284C7'],
        [/greet|politeness|survival|introduc|hello|farewell|courtesy|social/i, 'chat', '#16A34A'],
        [/pronoun|possess|reflex|subject|object|person|demonstrat|this|that/i, 'users', '#0D9488'],
        [/question|negative|wh-|do\s*\/\s*does|interrog|negat|asking/i, 'question', '#7C3AED'],
        [/past|passato|imperfetto|trapassato|remoto|used to|history|ago/i, 'history', '#6366F1'],
        [/future|futuro|will|going to|plan|predict|intent/i, 'rocket', '#2563EB'],
        [/present|presente|routine|habit|continuous|stare|gerund|progressive|be\b|essere|avere|have\b/i, 'sun', '#059669'],
        [/conditional|condizionale|if\b|\bse\b|hypothet|wish|regret/i, 'branch', '#9333EA'],
        [/subjunctive|congiuntivo|doubt|nuance|hedg|cautious|mood/i, 'sparkle', '#C026D3'],
        [/modal|can\b|could|must|should|potere|volere|dovere|obligation|permission/i, 'key', '#B45309'],
        [/preposition|place|time|direction|ci\s*(&|and|\/)\s*ne|\bci\b|\bne\b|location/i, 'mappin', '#0891B2'],
        [/compar|superlat|adject|adverb|order|degree|intensif/i, 'sliders', '#EA580C'],
        [/connect|link|clause|relative|conjunct|discourse|cohes|contrast|cause|reason/i, 'link', '#4F46E5'],
        [/passive|passivo|causative|impersonal|\bsi\b/i, 'repeat', '#DC2626'],
        [/report|rhetoric|irony|invers|cleft|emphasi|narrative|register|idiom|style|persuas|story/i, 'feather', '#BE185D'],
        [/noun|article|plural|gender|count|uncount|partitiv|determin|quantif|word class/i, 'blocks', '#D97706'],
    ];

    const MODULE_FALLBACKS = [
        ['layers', '#0284C7'],
        ['bulb', '#D97706'],
        ['book', '#4F46E5'],
        ['sparkle', '#9333EA'],
        ['compass', '#16A34A'],
        ['chat', '#0D9488'],
    ];

    function renderModuleBadge(mod, idx, size) {
        const text = `${(mod && mod.title) || ''} ${(mod && mod.short_desc) || ''}`;
        for (let i = 0; i < MODULE_RULES.length; i++) {
            const [regex, icon, bg] = MODULE_RULES[i];
            if (regex.test(text)) {
                return renderCircleIcon(icon, bg, size || 38);
            }
        }
        const fb = MODULE_FALLBACKS[(idx || 0) % MODULE_FALLBACKS.length];
        return renderCircleIcon(fb[0], fb[1], size || 38);
    }

    // -------------------------------------------------------------------------
    // 5. Story-Specific Thematic Badges (All 34 Stories Across 7 Languages)
    // -------------------------------------------------------------------------
    const STORY_VISUALS = {
        // English (6)
        r:                  { icon: 'waves',    bg: '#0284C7' }, // The River's Secret
        t:                  { icon: 'clock',    bg: '#D97706' }, // The Timekeeper's Tale
        en_th:              { icon: 'theater',  bg: '#9333EA' }, // The Thief in the Theater
        en_vw:              { icon: 'home',     bg: '#16A34A' }, // The Village by the River
        en_short_long_i:    { icon: 'ship',     bg: '#0891B2' }, // The Little Ship
        en_ae_e_uh:         { icon: 'cat',      bg: '#DC2626' }, // The Black Cat and the Red Hat

        // Italian (4)
        it_trilled_r:       { icon: 'waves',    bg: '#DC2626' }, // Il ruscello rosso
        it_gl_gn:           { icon: 'sparkle',  bg: '#4F46E5' }, // Il sogno del bagno
        it_geminates:       { icon: 'moon',     bg: '#7C3AED' }, // La nonna e la notte lunga
        it_voicing:         { icon: 'flame',    bg: '#EA580C' }, // Il drago di Barga

        // Azerbaijani (10)
        az_stops:           { icon: 'home',     bg: '#0D9488' }, // Balaca qəsəbənin böyük sirri
        az_front_vowels:    { icon: 'waves',    bg: '#0284C7' }, // Gölün sirri
        az_x_gh:            { icon: 'book',     bg: '#7C3AED' }, // Xalqın hekayəsi
        az_affricates:      { icon: 'coffee',   bg: '#D97706' }, // Çayçının cibi
        az_bura_isiqdir:    { icon: 'sun',      bg: '#F59E0B' }, // Bura İşıqdır
        az_sen_caldin:      { icon: 'music',    bg: '#EC4899' }, // Sən Çaldın
        az_esseye_inanirsan:{ icon: 'route',    bg: '#16A34A' }, // Eşşəyə İnanırsan
        az_qazan:           { icon: 'flame',    bg: '#EA580C' }, // Qazan
        az_belke_versinler: { icon: 'gift',     bg: '#2563EB' }, // Bəlkə Versinlər
        az_goye_niye:       { icon: 'mountain', bg: '#6366F1' }, // Göyə Niyə Dırmaşmısan?

        // Spanish (4)
        es_r_tap:           { icon: 'waves',    bg: '#0284C7' }, // El río de Rubén
        es_jota:            { icon: 'box',      bg: '#D97706' }, // La caja de Javier
        es_n_ll:            { icon: 'rain',     bg: '#2563EB' }, // El niño de la lluvia
        es_stops:           { icon: 'flame',    bg: '#DC2626' }, // El dragón de Burgos

        // German (2)
        de_schwarzwald:     { icon: 'tree',     bg: '#15803D' }, // Ein Morgen im Schwarzwald
        de_bremen_musik:    { icon: 'music',    bg: '#7C3AED' }, // Musik am Marktplatz von Bremen

        // Japanese (4)
        ja_tap_r:           { icon: 'tree',     bg: '#16A34A' }, // 森の旅 (Forest Journey)
        ja_long_vowels:     { icon: 'users',    bg: '#DB2777' }, // おばあさんとおばさん (Grandma & Aunt)
        ja_moraic_n:        { icon: 'sun',      bg: '#EA580C' }, // みかんと かんた (Mandarin & Kanta)
        ja_stops:           { icon: 'utensils', bg: '#B45309' }, // パン屋の バンさん (Bakery)

        // Korean (4)
        ko_three_way_stops: { icon: 'waves',    bg: '#0284C7' }, // 바다와 빵 (Sea & Bread)
        ko_batchim:         { icon: 'flower',   bg: '#EC4899' }, // 꽃과 밭 (Flowers & Field)
        ko_r_n:             { icon: 'utensils', bg: '#EA580C' }, // 라면과 나무 (Ramen & Tree)
        ko_h_aspiration:    { icon: 'cloudsun', bg: '#4F46E5' }, // 하늘과 호수 (Sky & Lake)
    };

    function renderStoryBadge(storyId, title, size) {
        const key = String(storyId || '').trim();
        let spec = STORY_VISUALS[key];
        if (!spec) {
            const t = String(title || '').toLowerCase();
            if (/river|río|ruscello|göl|sea|ocean|바다|lake/.test(t)) spec = { icon: 'waves', bg: '#0284C7' };
            else if (/time|clock|hour/.test(t)) spec = { icon: 'clock', bg: '#D97706' };
            else if (/forest|wald|tree|森/.test(t)) spec = { icon: 'tree', bg: '#16A34A' };
            else if (/music|musik|song/.test(t)) spec = { icon: 'music', bg: '#7C3AED' };
            else if (/dragon|drago|dragón|fire/.test(t)) spec = { icon: 'flame', bg: '#DC2626' };
            else if (/rain|lluvia/.test(t)) spec = { icon: 'rain', bg: '#2563EB' };
            else if (/ship|boat/.test(t)) spec = { icon: 'ship', bg: '#0891B2' };
            else if (/cat/.test(t)) spec = { icon: 'cat', bg: '#DC2626' };
            else if (/night|notte|moon/.test(t)) spec = { icon: 'moon', bg: '#4F46E5' };
            else spec = { icon: 'book', bg: '#4F46E5' };
        }
        return renderCircleIcon(spec.icon, spec.bg, size || 40);
    }

    function hydrateFlagSlots(root) {
        const scope = root || document;
        if (!scope || !scope.querySelectorAll) return;
        scope.querySelectorAll('[data-flag-code]').forEach(el => {
            const code = el.getAttribute('data-flag-code');
            const sz = parseInt(el.getAttribute('data-flag-size') || '20', 10) || 20;
            if (code) el.innerHTML = renderFlag(code, sz);
        });
    }

    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => hydrateFlagSlots());
        } else {
            hydrateFlagSlots();
        }
    }

    global.TalkVanceIcons = {
        renderFlag,
        hydrateFlagSlots,
        renderLevelBadge,
        renderModuleBadge,
        renderStoryBadge,
        renderCircleIcon,
    };
})(window);
