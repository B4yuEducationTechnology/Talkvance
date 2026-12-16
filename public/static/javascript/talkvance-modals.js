/**
 * TalkVance Shared Modals: "Real Conversations" (Talk with others! TalkTastic & Episoden)
 * and "Support us!" (Secure SociaBuzz support page at https://sociabuzz.com/talkvance).
 * Auto-injects cleanly across every TalkVance page (Netlify & Local Flask).
 */
(function (global) {
    'use strict';

    const SVG_USERS = '<svg class="tv-ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
    const SVG_HEART = '<svg class="tv-ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>';
    const SVG_WHATSAPP = '<svg class="tv-ico" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/></svg>';
    const SVG_GLOBE = '<svg class="tv-ico" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';
    const SVG_YOUTUBE = '<svg class="tv-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></svg>';
    const SVG_COPY = '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>';
    const SVG_CALENDAR = '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>';
    const SVG_MAIL = '<svg class="tv-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>';
    const SVG_INFO = '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';
    const SCHEDULE_URL = 'https://sites.google.com/view/talkvance-management-versiona/full-page-embed';
    const SOCIABUZZ_URL = 'https://sociabuzz.com/talkvance';
    const SVG_SHIELD = '<svg class="tv-ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>';
    const SVG_EXT = '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>';
    const SVG_KEY = '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>';
    const SVG_LOCK = '<svg class="tv-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';

    const PRIVATE_STUDENT_STORAGE_KEY = 'talkvance_private_student';
    // SHA-256 hashes of lowercased approved student access codes -> Student Display Name
    const PRIVATE_STUDENT_HASHES = {
        'f35ea6528abdfc72ef54cbfe754346b4fd33bc11766793cc4eca6456adc869ae': 'Rahma',
        'fa4c16b5fb949845cf3ed5d05011994ba18ac0a83d8558e7fac2b8711557466c': 'Dhoni',
        'e990dc9584f38c3ca4045800023160b021cecbc5c5493ceef311f13029e2f39c': 'Kayru',
        '29d43de9c2b4941a9c0d397c79a5c961d6ecfc70b711fb4a0fd36633b68fa138': 'Aqil',
        '6b4017e4378e7a6005db2d744810c6b5f6be27372a1c447808a465c8868a6efa': 'Keyla',
        'e6a7549c6991059f99670d098311dd4d0cb8924a90b75738caed878f03be6111': 'Patricia',
        'e776877f98891b576b9fbe87aad5bded140b9f49446feacab39982dd7fdd06cf': 'Riki',
        '94c269521d105695ad95d8482c43e103349d7e5f7ad7c6e17ec246433e699d0d': 'Bayu',
        'cfffa2e7b886bc03409ed8fa7e6cfb69d6b7caa2bd0f036a4f0f5bc5b8a50d8d': 'Alifia',
        '835176773d8bc1751753f79a57cc7075779b5396b34159dfa6ddde9cebd14423': 'Alfiani',
        '658bb25977ada0891ca4118a78de98a85aabd3a88bbfc9d233ca28a35c90d300': 'Ariana',
        'b0c4eb7e26d25490b0dab42db7d0a63527b7b12fb72f21fbce6d0c9140a18ed5': 'Lia',
        '6575e4fb3b23d431cb8168bb445082b41b220fbc2b4d10ffc3fbeba24af4686d': 'Lutfia',
    };

    // Compact synchronous UTF-8 SHA-256 so verification works identically on HTTP localhost & HTTPS
    function sha256Hex(str) {
        const bytes = new TextEncoder().encode(String(str || ''));
        const K = [
            0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
            0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
            0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
            0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
            0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
            0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
            0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
            0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
        ];
        const H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
        const bitLen = bytes.length * 8;
        const padLen = ((bytes.length + 9 + 63) >> 6) << 6;
        const padded = new Uint8Array(padLen);
        padded.set(bytes);
        padded[bytes.length] = 0x80;
        const view = new DataView(padded.buffer);
        view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
        view.setUint32(padLen - 4, bitLen >>> 0, false);
        const w = new Uint32Array(64);
        const rotr = (n, x) => (x >>> n) | (x << (32 - n));
        for (let i = 0; i < padLen; i += 64) {
            for (let t = 0; t < 16; t++) w[t] = view.getUint32(i + t * 4, false);
            for (let t = 16; t < 64; t++) {
                const s0 = rotr(7, w[t - 15]) ^ rotr(18, w[t - 15]) ^ (w[t - 15] >>> 3);
                const s1 = rotr(17, w[t - 2]) ^ rotr(19, w[t - 2]) ^ (w[t - 2] >>> 10);
                w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
            }
            let [a, b, c, d, e, f, g, h] = H;
            for (let t = 0; t < 64; t++) {
                const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
                const ch = (e & f) ^ (~e & g);
                const temp1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
                const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
                const maj = (a & b) ^ (a & c) ^ (b & c);
                const temp2 = (S0 + maj) >>> 0;
                h = g; g = f; f = e; e = (d + temp1) >>> 0;
                d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
            }
            H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
            H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
        }
        return Array.from(H, (x) => x.toString(16).padStart(8, '0')).join('');
    }

    const TEACHER_MOBILE_HASH = '85ceca27777fe10ca56e7e6dd2f1e80ad63b5109135b92d92eefd0499471b9a4';

    function verifyStudentHash(raw) {
        const clean = String(raw || '').trim();
        if (!clean) return null;
        if (PRIVATE_STUDENT_HASHES[clean]) return clean;
        const digest = sha256Hex(clean.toLowerCase());
        return PRIVATE_STUDENT_HASHES[digest] ? digest : null;
    }

    function getActiveStudentHash() {
        try {
            const stored = localStorage.getItem(PRIVATE_STUDENT_STORAGE_KEY);
            return verifyStudentHash(stored) || '';
        } catch (e) {
            return '';
        }
    }

    function getActiveStudentName() {
        const hash = getActiveStudentHash();
        if (!hash) return '';
        const val = PRIVATE_STUDENT_HASHES[hash];
        return typeof val === 'string' && val ? val : 'Private Student';
    }

    function getActiveStudentCode() {
        return getActiveStudentName();
    }

    function isDevOnlyUnlocked() {
        try { return localStorage.getItem('talkvance_dev_unlock') === '3333'; } catch (e) { return false; }
    }

    const TalkVanceAccess = {
        HASH_COUNT: Object.keys(PRIVATE_STUDENT_HASHES).length,
        getStudentCode: getActiveStudentCode,
        getStudentName: getActiveStudentName,
        getStudentHash: getActiveStudentHash,
        isPrivateStudent: function () { return Boolean(getActiveStudentHash()); },
        isDevOnly: isDevOnlyUnlocked,
        isUnlocked: function () { return isDevOnlyUnlocked() || Boolean(getActiveStudentHash()); },
        unlockStudent: function (rawCode) {
            const clean = String(rawCode || '').trim();
            if (clean && sha256Hex(clean.toLowerCase()) === TEACHER_MOBILE_HASH) {
                try { localStorage.setItem('talkvance_dev_unlock', '3333'); } catch (e) {}
                refreshPrivateStudentUI();
                try {
                    global.dispatchEvent(new CustomEvent('talkvance:access-changed', {
                        detail: { unlocked: true, dev: true, teacher: true }
                    }));
                } catch (e) {}
                return { ok: true, teacher: true, dev: true, code: 'Teacher', name: 'Teacher', hash: '' };
            }
            const hash = verifyStudentHash(clean);
            if (!hash) return { ok: false, code: '', name: '', hash: '' };
            const studentName = typeof PRIVATE_STUDENT_HASHES[hash] === 'string' ? PRIVATE_STUDENT_HASHES[hash] : 'Private Student';
            try { localStorage.setItem(PRIVATE_STUDENT_STORAGE_KEY, hash); } catch (e) {}
            refreshPrivateStudentUI();
            try {
                global.dispatchEvent(new CustomEvent('talkvance:access-changed', {
                    detail: { unlocked: true, student: studentName, name: studentName, hash: hash }
                }));
            } catch (e) {}
            return { ok: true, code: studentName, name: studentName, hash: hash };
        },
        lockStudent: function () {
            const hadStudent = Boolean(getActiveStudentHash());
            try { localStorage.removeItem(PRIVATE_STUDENT_STORAGE_KEY); } catch (e) {}
            if (!hadStudent && isDevOnlyUnlocked()) {
                try { localStorage.removeItem('talkvance_dev_unlock'); } catch (e) {}
            }
            refreshPrivateStudentUI();
            try {
                global.dispatchEvent(new CustomEvent('talkvance:access-changed', {
                    detail: { unlocked: false, dev: false, student: '', name: '', hash: '' }
                }));
            } catch (e) {}
        }
    };
    global.TalkVanceAccess = TalkVanceAccess;

    function refreshPrivateStudentUI() {
        const modal = document.getElementById('privateCourseModal');
        if (!modal) return;
        const keyBtn = document.getElementById('tvPrivateStudentKeyBtn');
        const panel = document.getElementById('tvPrivateStudentPanel');
        const activeCode = getActiveStudentCode();
        const teacherActive = !activeCode && isDevOnlyUnlocked();
        if (keyBtn) {
            keyBtn.classList.toggle('unlocked', Boolean(activeCode || teacherActive));
            if (activeCode) {
                keyBtn.innerHTML = `${SVG_LOCK} <span>Student Access (${_escHtml(activeCode)})</span>`;
            } else if (teacherActive) {
                keyBtn.innerHTML = `${SVG_LOCK} <span>Teacher Mode</span>`;
            } else {
                keyBtn.innerHTML = `${SVG_KEY} <span>Private Student Access</span>`;
            }
        }
        if (panel) {
            if (activeCode) {
                panel.innerHTML = `
                    <div class="tv-student-active-bar">
                        <div class="tv-student-active-info">
                            <span class="tv-student-active-badge">${SVG_KEY} Private Student Access Active (${_escHtml(activeCode)})</span>
                            <span class="tv-student-active-sub">All lessons, levels, Roleplay, and IELTS steps are unlocked.</span>
                        </div>
                        <button type="button" class="action-btn tv-student-lock-btn" onclick="lockPrivateStudentAccess()">${SVG_LOCK} Lock Access</button>
                    </div>
                `;
            } else if (teacherActive) {
                panel.innerHTML = `
                    <div class="tv-student-active-bar">
                        <div class="tv-student-active-info">
                            <span class="tv-student-active-badge">${SVG_KEY} Teacher Mode Active</span>
                            <span class="tv-student-active-sub">Schedule editor and lesson controls are unlocked.</span>
                        </div>
                        <button type="button" class="action-btn tv-student-lock-btn" onclick="lockPrivateStudentAccess()">${SVG_LOCK} Exit Teacher Mode</button>
                    </div>
                `;
            } else {
                panel.innerHTML = `
                    <div class="tv-student-panel-head">
                        <span class="tv-student-panel-title">${SVG_KEY} Private Student Access</span>
                        <span class="tv-student-panel-hint">Enter your personal student code to unlock all lessons and levels.</span>
                    </div>
                    <form id="tvPrivateStudentForm" class="tv-student-access-row" onsubmit="return submitPrivateStudentCode(event)">
                        <input type="text" id="tvPrivateStudentInput" class="tv-student-access-input" placeholder="Enter student code..." autocomplete="off">
                        <button type="submit" class="action-btn next-btn">Unlock</button>
                    </form>
                    <div id="tvPrivateStudentMsg" class="tv-student-access-msg hidden"></div>
                `;
            }
        }
    }

    function wirePrivateStudentControls(modal) {
        if (!modal) return;
        const body = modal.querySelector('.modal-body');
        if (body && !document.getElementById('tvPrivateStudentPanel')) {
            const panel = document.createElement('div');
            panel.id = 'tvPrivateStudentPanel';
            panel.className = 'tv-student-access-panel hidden';
            body.appendChild(panel);
        }
        const footer = modal.querySelector('.modal-footer');
        if (footer) {
            footer.classList.add('tv-private-modal-footer');
            if (!document.getElementById('tvPrivateStudentKeyBtn')) {
                const keyBtn = document.createElement('button');
                keyBtn.type = 'button';
                keyBtn.id = 'tvPrivateStudentKeyBtn';
                keyBtn.className = 'action-btn tv-student-key-btn';
                keyBtn.setAttribute('onclick', 'togglePrivateStudentPanel()');
                footer.insertBefore(keyBtn, footer.firstChild);
            }
        }
        refreshPrivateStudentUI();
    }

    function togglePrivateStudentPanel(forceOpen) {
        ensurePrivateCourseModal();
        const panel = document.getElementById('tvPrivateStudentPanel');
        if (!panel) return;
        const willOpen = typeof forceOpen === 'boolean' ? forceOpen : panel.classList.contains('hidden');
        panel.classList.toggle('hidden', !willOpen);
        if (willOpen) {
            refreshPrivateStudentUI();
            const inp = document.getElementById('tvPrivateStudentInput');
            if (inp) setTimeout(() => inp.focus(), 40);
        }
    }

    function submitPrivateStudentCode(ev) {
        if (ev) ev.preventDefault();
        const inp = document.getElementById('tvPrivateStudentInput');
        const msgEl = document.getElementById('tvPrivateStudentMsg');
        const raw = String((inp && inp.value) || '').trim();
        const res = TalkVanceAccess.unlockStudent(raw);
        if (res.ok) {
            const panel = document.getElementById('tvPrivateStudentPanel');
            if (panel) panel.classList.remove('hidden');
        } else if (msgEl) {
            msgEl.textContent = 'Invalid student code. Please check your spelling and try again.';
            msgEl.className = 'tv-student-access-msg err';
        }
        return false;
    }

    function lockPrivateStudentAccess() {
        TalkVanceAccess.lockStudent();
        const panel = document.getElementById('tvPrivateStudentPanel');
        if (panel) panel.classList.remove('hidden');
    }

    function ensurePrivateCourseModal() {
        let existing = document.getElementById('privateCourseModal');
        if (existing) {
            const actions = existing.querySelector('.private-modal-actions');
            if (actions) {
                const schedLink = actions.querySelector('a[href*="talkvance-management-versiona"]');
                if (schedLink) {
                    schedLink.classList.add('schedule-cta');
                    schedLink.innerHTML = `<span>${SVG_CALENDAR} My schedule</span>`;
                } else {
                    const a = document.createElement('a');
                    a.href = SCHEDULE_URL;
                    a.target = '_blank';
                    a.rel = 'noopener noreferrer';
                    a.className = 'private-action-link schedule-cta';
                    a.innerHTML = `<span>${SVG_CALENDAR} My schedule</span>`;
                    const links = actions.querySelectorAll('a');
                    if (links.length >= 2) actions.insertBefore(a, links[2]);
                    else actions.appendChild(a);
                }
            }
            wirePrivateStudentControls(existing);
            return;
        }
        const wrap = document.createElement('div');
        wrap.innerHTML = `
            <div id="privateCourseModal" class="modal-backdrop hidden" onclick="if(event.target.id==='privateCourseModal')closePrivateCourseModal()">
                <div class="modal-dialog compact-modal" onclick="event.stopPropagation()">
                    <div class="modal-header">
                        <div class="modal-title-group">
                            <span class="modal-icon-badge">${SVG_MAIL}</span>
                            <div>
                                <h3 class="modal-title">Private 1-on-1 Coaching</h3>
                                <span class="modal-subheading">Personalized Training by Bayuaji A.I</span>
                            </div>
                        </div>
                        <button type="button" class="modal-close-btn" onclick="closePrivateCourseModal()" aria-label="Close modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <p class="modest-desc">
                            Upgrade your spoken English for general English, public speaking, IELTS, executive presentations, overseas interviews, or native-level conversations with customized 1-on-1 coaching from me! I'm always open to any enquiries.
                        </p>
                        <div class="private-topics-strip" aria-label="Private Class Focus Areas">
                            <span class="private-topic-obround">IELTS</span>
                            <span class="private-topic-obround">Public Speaking</span>
                            <span class="private-topic-obround">General English</span>
                            <span class="private-topic-obround">Interview Preparation</span>
                            <span class="private-topic-obround">Business English</span>
                        </div>
                        <div class="contact-card">
                            <div class="contact-label">Official Inquiries:</div>
                            <div class="contact-email-row">
                                <code id="privateEmailText" class="contact-email-val">talkvance@gmail.com</code>
                                <button type="button" class="action-btn copy-email-btn" onclick="copyPrivateEmail()" title="Copy email address">
                                    <span id="copyEmailBtnText">${SVG_COPY} Copy</span>
                                </button>
                            </div>
                        </div>
                        <div class="private-modal-actions">
                            <a href="https://wa.me/6287776943109" target="_blank" rel="noopener noreferrer" class="private-action-link wa-cta">
                                <img src="/static/images/whatsapp_circle.png" alt="WhatsApp" class="wa-btn-icon">
                                <span>Message me!</span>
                            </a>
                            <a href="mailto:talkvance@gmail.com?subject=TalkVance%20Private%20Course%20Inquiry" class="private-action-link primary-cta">
                                <span>${SVG_MAIL} Send Email</span>
                            </a>
                            <a href="${SCHEDULE_URL}" target="_blank" rel="noopener noreferrer" class="private-action-link schedule-cta">
                                <span>${SVG_CALENDAR} My schedule</span>
                            </a>
                            <a href="https://linktr.ee/talkvance" target="_blank" rel="noopener noreferrer" class="private-action-link">
                                <span>${SVG_INFO} More about TalkVance!</span>
                            </a>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="control-btn" onclick="closePrivateCourseModal()">Close</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(wrap.firstElementChild);
        wirePrivateStudentControls(document.getElementById('privateCourseModal'));
    }

    function openPrivateCourseModal() {
        ensurePrivateCourseModal();
        refreshPrivateStudentUI();
        const m = document.getElementById('privateCourseModal');
        if (m) m.classList.remove('hidden');
    }

    function closePrivateCourseModal() {
        const m = document.getElementById('privateCourseModal');
        if (m) m.classList.add('hidden');
    }

    function copyPrivateEmail() {
        const email = 'talkvance@gmail.com';
        const showDone = () => {
            const btnText = document.getElementById('copyEmailBtnText');
            if (btnText) {
                const btn = btnText.closest('button');
                const prevHtml = btnText.innerHTML;
                btnText.textContent = 'Copied \u2713';
                if (btn) btn.classList.add('is-copied');
                setTimeout(() => {
                    btnText.innerHTML = prevHtml.includes('svg') ? `${SVG_COPY} Copy` : 'Copy';
                    if (btn) btn.classList.remove('is-copied');
                }, 2400);
            }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(email).then(showDone).catch(() => prompt('Contact email:', email));
        } else {
            prompt('Contact email:', email);
        }
    }

    function ensureSharedModals() {
        if (!document.getElementById('realConvModal')) {
            const rc = document.createElement('div');
            rc.id = 'realConvModal';
            rc.className = 'modal-backdrop hidden';
            rc.onclick = function (e) {
                if (e.target.id === 'realConvModal') closeRealConvModal();
            };
            rc.innerHTML = `
                <div class="modal-dialog tv-community-dialog" onclick="event.stopPropagation()">
                    <div class="modal-header">
                        <div class="modal-title-group">
                            <span class="modal-icon-badge">${SVG_USERS}</span>
                            <div>
                                <h3 class="modal-title">Real Conversations</h3>
                                <span class="modal-subheading">Talk with others! Practice live with real speakers</span>
                            </div>
                        </div>
                        <button type="button" class="modal-close-btn" onclick="closeRealConvModal()" aria-label="Close modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="tv-rc-grid">
                            <article class="tv-rc-card">
                                <div class="tv-rc-logo-tile">
                                    <img src="/static/images/talktastic_logo.png?v=1" alt="TalkTastic Logo" class="tv-rc-logo-img tv-rc-logo-square">
                                </div>
                                <h4 class="tv-rc-title">TalkTastic</h4>
                                <p class="tv-rc-desc">Free weekly online discussions with an active community of passionate online learners on different topics at 20:15 GMT+7 (West Indonesia Time) organised by Speaking English Community</p>
                                <div class="tv-rc-actions">
                                    <a href="https://chat.whatsapp.com/BQUOhPG9AlLLbLFy621sri" target="_blank" rel="noopener noreferrer" class="tv-rc-btn tv-rc-btn-wa">
                                        ${SVG_WHATSAPP}
                                        <span>Join TalkTastic</span>
                                    </a>
                                    <a href="https://www.youtube.com/playlist?list=PLjbaRD0N3eB2ut_zp4RLpiQkdc9M9qqW4" target="_blank" rel="noopener noreferrer" class="tv-rc-btn tv-rc-btn-yt">
                                        ${SVG_YOUTUBE}
                                        <span>Watch recording!</span>
                                    </a>
                                </div>
                            </article>

                            <article class="tv-rc-card">
                                <div class="tv-rc-logo-tile">
                                    <img src="/static/images/episoden_logo.png?v=1" alt="Episoden Logo" class="tv-rc-logo-img tv-rc-logo-wide">
                                </div>
                                <h4 class="tv-rc-title">Episoden</h4>
                                <p class="tv-rc-desc">Free website to speak with other people across the world!</p>
                                <div class="tv-rc-actions">
                                    <a href="https://www.episoden.com/" target="_blank" rel="noopener noreferrer" class="tv-rc-btn tv-rc-btn-web">
                                        ${SVG_GLOBE}
                                        <span>Visit Episoden</span>
                                    </a>
                                    <a href="https://www.youtube.com/@episoden" target="_blank" rel="noopener noreferrer" class="tv-rc-btn tv-rc-btn-yt">
                                        ${SVG_YOUTUBE}
                                        <span>Watch recording!</span>
                                    </a>
                                </div>
                            </article>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="control-btn" onclick="closeRealConvModal()">Close</button>
                    </div>
                </div>
            `;
            document.body.appendChild(rc);
        }

        if (!document.getElementById('supportUsModal')) {
            const su = document.createElement('div');
            su.id = 'supportUsModal';
            su.className = 'modal-backdrop hidden';
            su.onclick = function (e) {
                if (e.target.id === 'supportUsModal') closeSupportUsModal();
            };
            su.innerHTML = `
                <div class="modal-dialog compact-modal" onclick="event.stopPropagation()">
                    <div class="modal-header">
                        <div class="modal-title-group">
                            <span class="modal-icon-badge tv-support-ico">${SVG_HEART}</span>
                            <div>
                                <h3 class="modal-title">Support us!</h3>
                                <span class="modal-subheading">Keep TalkVance free &amp; growing for every learner</span>
                            </div>
                        </div>
                        <button type="button" class="modal-close-btn" onclick="closeSupportUsModal()" aria-label="Close modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <p class="modest-desc">
                            Support TalkVance securely via SociaBuzz to help maintain our servers and keep building new languages and features!
                        </p>
                        <div class="tv-donate-card tv-sociabuzz-card">
                            <div class="tv-donate-top">
                                <span class="tv-sociabuzz-badge" aria-hidden="true">${SVG_SHIELD}</span>
                                <div class="tv-donate-meta">
                                    <span class="tv-donate-label">SociaBuzz &middot; TalkVance</span>
                                    <span class="tv-donate-sub">Secure checkout (Cards, QRIS, E-Wallets &amp; Bank)</span>
                                </div>
                            </div>
                            <a href="${SOCIABUZZ_URL}" target="_blank" rel="noopener noreferrer" class="tv-sociabuzz-cta">
                                <span>${SVG_HEART} Support on SociaBuzz</span>
                                ${SVG_EXT}
                            </a>
                            <div class="tv-donate-acct-row tv-donate-pill-single">
                                <code id="supportSociaBuzzUrl" class="tv-donate-acct-val">${SOCIABUZZ_URL}</code>
                                <button type="button" class="action-btn copy-email-btn" onclick="copySupportLink()" title="Copy SociaBuzz link">
                                    <span id="copySupportLinkText">${SVG_COPY} Copy</span>
                                </button>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="action-btn next-btn" onclick="closeSupportUsModal()">Thank You</button>
                    </div>
                </div>
            `;
            document.body.appendChild(su);
        }
    }

    function openRealConvModal() {
        ensureSharedModals();
        const m = document.getElementById('realConvModal');
        if (m) m.classList.remove('hidden');
    }

    function closeRealConvModal() {
        const m = document.getElementById('realConvModal');
        if (m) m.classList.add('hidden');
    }

    function openSupportUsModal() {
        ensureSharedModals();
        const m = document.getElementById('supportUsModal');
        if (m) m.classList.remove('hidden');
    }

    function closeSupportUsModal() {
        const m = document.getElementById('supportUsModal');
        if (m) m.classList.add('hidden');
    }

    function ensurePrivacyModal() {
        if (document.getElementById('privacyLegalModal')) return;
        const wrap = document.createElement('div');
        wrap.innerHTML = `
            <div id="privacyLegalModal" class="modal-backdrop hidden" onclick="if(event.target.id==='privacyLegalModal') closePrivacyModal();">
                <div class="modal-dialog compact-modal" onclick="event.stopPropagation()">
                    <div class="modal-header">
                        <div class="modal-title-group">
                            <span class="modal-icon-badge"><svg class="tv-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></span>
                            <div>
                                <h3 class="modal-title">Privacy Policy &amp; Trademarks</h3>
                                <span class="modal-subheading">Lightweight Transparency Notice &bull; TalkVance</span>
                            </div>
                        </div>
                        <button class="modal-close-btn" onclick="closePrivacyModal()" aria-label="Close modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="legal-modal-block">
                            <h4>Audio &amp; Text Privacy</h4>
                            <p>Microphone access starts only when you press Record. In the <strong>Local Offline</strong> edition, speech recognition and scoring run on your own device. On the <strong>Public Web</strong> edition, audio or transcripts are sent securely over HTTPS to TalkVance's serverless API (or your browser's Web Speech API) only to return instant feedback and are <strong>not</strong> permanently stored, sold, or used to build voice profiles. Progress and theme settings stay in your browser's <code>localStorage</code> with no accounts or ads.</p>
                        </div>
                        <div class="legal-modal-block">
                            <h4>Trademarks &amp; Third-Party References</h4>
                            <p><strong>IELTS&trade;</strong> is a registered trademark of the British Council, IDP: IELTS Australia, and Cambridge University Press &amp; Assessment. TalkVance is an independent, free open-source educational tool (<a href="/license" target="_blank" rel="noopener noreferrer">TalkVance Proprietary</a>) and is not affiliated with or endorsed by IELTS, JLPT, CEFR, or Anki. TalkVance does not issue official exam scores.</p>
                        </div>
                    </div>
                    <div class="modal-footer" style="display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap;">
                        <a href="/privacy" class="action-btn">Read Full Policy &rarr;</a>
                        <button class="action-btn next-btn" onclick="closePrivacyModal()">Close</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(wrap.firstElementChild);
    }

    function openPrivacyModal() {
        ensurePrivacyModal();
        const m = document.getElementById('privacyLegalModal');
        if (m) m.classList.remove('hidden');
    }

    function closePrivacyModal() {
        const m = document.getElementById('privacyLegalModal');
        if (m) m.classList.add('hidden');
    }

    function copySupportLink() {
        const btnText = document.getElementById('copySupportLinkText');
        const showDone = () => {
            if (!btnText) return;
            const btn = btnText.closest('button');
            btnText.textContent = 'Copied \u2713';
            if (btn) btn.classList.add('is-copied');
            setTimeout(() => {
                btnText.innerHTML = `${SVG_COPY} Copy`;
                if (btn) btn.classList.remove('is-copied');
            }, 2400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(SOCIABUZZ_URL).then(showDone).catch(() => {
                prompt('SociaBuzz Support Link:', SOCIABUZZ_URL);
            });
        } else {
            prompt('SociaBuzz Support Link:', SOCIABUZZ_URL);
        }
    }

    function closeNavMoreMenus() {
        document.querySelectorAll('.nav-more-menu').forEach(m => m.classList.add('hidden'));
        document.querySelectorAll('.nav-more-btn').forEach(b => b.setAttribute('aria-expanded', 'false'));
    }

    function toggleNavMoreMenu(btn) {
        if (!btn) return;
        const wrap = btn.closest('.nav-more-wrap');
        const menu = wrap ? wrap.querySelector('.nav-more-menu') : null;
        if (!menu) return;
        const willOpen = menu.classList.contains('hidden');
        closeNavMoreMenus();
        const langMenu = document.getElementById('tvSiteLangMenu');
        if (langMenu) langMenu.classList.add('hidden');
        if (willOpen) {
            menu.classList.remove('hidden');
            btn.setAttribute('aria-expanded', 'true');
        }
    }

    // -------------------------------------------------------------------------
    // Shared Dual-Language Transcript + English Meaning + Google Translate Bar
    // -------------------------------------------------------------------------
    const TRANS_LANG_OPTIONS = [
        { code: 'id', name: 'Indonesian' },
        { code: 'az', name: 'Azerbaijani' },
        { code: 'es', name: 'Spanish' },
        { code: 'it', name: 'Italian' },
        { code: 'fr', name: 'French' },
        { code: 'de', name: 'German' },
        { code: 'ja', name: 'Japanese' },
        { code: 'ko', name: 'Korean' },
        { code: 'tr', name: 'Turkish' },
        { code: 'ar', name: 'Arabic' },
        { code: 'en', name: 'English' },
    ];
    const LANG_LABELS = {
        en: 'English', id: 'Indonesian', az: 'Azerbaijani', es: 'Spanish',
        it: 'Italian', fr: 'French', de: 'German', ja: 'Japanese',
        ko: 'Korean', tr: 'Turkish', ar: 'Arabic', zh: 'Chinese',
    };
    const _transCache = {};
    let _dualUidSeq = 1;

    function _escHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function getPreferredNativeLang() {
        try {
            const saved = localStorage.getItem('tv_trans_target');
            if (saved) return saved;
            const site = localStorage.getItem('talkvance_site_lang');
            if (site && site !== 'en') return site;
        } catch (e) {}
        return 'id';
    }

    async function translateViaServer(text, sourceLang, targetLang) {
        const clean = String(text || '').trim();
        if (!clean) return '';
        const src = (sourceLang || 'auto').toLowerCase();
        const tgt = (targetLang || 'en').toLowerCase();
        if (src !== 'auto' && src === tgt) return clean;
        const key = `${src}|${tgt}|${clean}`;
        if (_transCache[key]) return _transCache[key];
        try {
            const res = await fetch('/translate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: clean, source_lang: src, target_lang: tgt }),
            });
            const data = await res.json();
            const out = String(data.translated_text || '').trim();
            if (out) _transCache[key] = out;
            return out;
        } catch (e) {
            return '';
        }
    }

    async function runDualTranslate(uid) {
        const box = document.getElementById(`tvDualBox_${uid}`);
        if (!box) return;
        const text = box.getAttribute('data-text') || '';
        const src = box.getAttribute('data-src') || 'auto';
        const sel = document.getElementById(`tvDualSel_${uid}`);
        const outEl = document.getElementById(`tvDualOut_${uid}`);
        const target = sel ? sel.value : getPreferredNativeLang();
        try { localStorage.setItem('tv_trans_target', target); } catch (e) {}
        if (!outEl || !text) return;
        outEl.classList.remove('hidden');
        outEl.innerHTML = '<span class="tv-dual-loading">Translating via Google Translate...</span>';
        const translated = await translateViaServer(text, src, target);
        if (translated) {
            const lbl = LANG_LABELS[target] || target.toUpperCase();
            outEl.innerHTML = `<span class="tv-dual-tag">${_escHtml(lbl)}</span> <span class="tv-dual-val">&ldquo;${_escHtml(translated)}&rdquo;</span>`;
        } else {
            const gUrl = `https://translate.google.com/?sl=${encodeURIComponent(src)}&tl=${encodeURIComponent(target)}&text=${encodeURIComponent(text)}&op=translate`;
            outEl.innerHTML = `<a href="${gUrl}" target="_blank" rel="noopener noreferrer" class="tv-dual-link">Open in Google Translate &rarr;</a>`;
        }
    }

    function renderDualTranscriptHtml(opts) {
        const text = String((opts && opts.text) || '').trim();
        if (!text) return '';
        const targetLang = String((opts && opts.targetLang) || 'en').toLowerCase();
        const detectedLang = String((opts && opts.detectedLang) || targetLang).toLowerCase();
        const englishTranslation = String((opts && opts.englishTranslation) || '').trim();
        const uid = (opts && opts.uid) || (`d${_dualUidSeq++}`);
        const prefLang = getPreferredNativeLang();
        const isMismatch = Boolean(detectedLang && targetLang && detectedLang !== targetLang);
        const detLabel = LANG_LABELS[detectedLang] || detectedLang.toUpperCase();
        const tgtLabel = LANG_LABELS[targetLang] || targetLang.toUpperCase();
        const showEnglish = Boolean(englishTranslation && englishTranslation.toLowerCase() !== text.toLowerCase());
        const optionsHtml = TRANS_LANG_OPTIONS.map(o =>
            `<option value="${o.code}" ${o.code === prefLang ? 'selected' : ''}>${_escHtml(o.name)}</option>`
        ).join('');
        const gUrl = `https://translate.google.com/?sl=${encodeURIComponent(detectedLang || 'auto')}&tl=${encodeURIComponent(prefLang)}&text=${encodeURIComponent(text)}&op=translate`;

        return `
            <div class="tv-dual-trans-box" id="tvDualBox_${uid}" data-text="${_escHtml(text)}" data-src="${_escHtml(detectedLang || 'auto')}">
                <div class="tv-dual-meta-row">
                    <span class="tv-dual-lang-pill ${isMismatch ? 'mismatch' : ''}">
                        ${isMismatch
                            ? `Detected: ${_escHtml(detLabel)} (Expected: ${_escHtml(tgtLabel)})`
                            : `Detected: ${_escHtml(detLabel)}`}
                    </span>
                </div>
                ${showEnglish ? `
                    <div class="tv-dual-en-row">
                        <span class="tv-dual-tag">English</span>
                        <span class="tv-dual-val">&ldquo;${_escHtml(englishTranslation)}&rdquo;</span>
                    </div>
                ` : ''}
                <div class="tv-dual-ctrl-row">
                    <span class="tv-dual-ctrl-label">Translate to:</span>
                    <select id="tvDualSel_${uid}" class="tv-dual-select" aria-label="Choose translation language">${optionsHtml}</select>
                    <button type="button" class="tv-dual-btn" onclick="TalkVanceDualTrans.translate('${uid}')">Google Translate</button>
                    <a href="${gUrl}" target="_blank" rel="noopener noreferrer" class="tv-dual-ext-link" title="Open in Google Translate">Open &nearr;</a>
                </div>
                <div id="tvDualOut_${uid}" class="tv-dual-out-row hidden"></div>
            </div>
        `;
    }

    global.TalkVanceDualTrans = {
        getNativeLang: getPreferredNativeLang,
        fetchEnglish: async function (text, detectedLang) {
            const det = String(detectedLang || '').toLowerCase();
            if (!text || det === 'en') return '';
            return await translateViaServer(text, det || 'auto', 'en');
        },
        translate: runDualTranslate,
        renderHtml: renderDualTranscriptHtml,
    };

    global.openRealConvModal = openRealConvModal;
    global.closeRealConvModal = closeRealConvModal;
    global.openSupportUsModal = openSupportUsModal;
    global.closeSupportUsModal = closeSupportUsModal;
    global.openPrivacyModal = openPrivacyModal;
    global.closePrivacyModal = closePrivacyModal;
    global.openPrivateCourseModal = openPrivateCourseModal;
    global.closePrivateCourseModal = closePrivateCourseModal;
    global.togglePrivateStudentPanel = togglePrivateStudentPanel;
    global.submitPrivateStudentCode = submitPrivateStudentCode;
    global.lockPrivateStudentAccess = lockPrivateStudentAccess;
    global.copyPrivateEmail = copyPrivateEmail;
    global.copySupportLink = copySupportLink;
    global.toggleNavMoreMenu = toggleNavMoreMenu;
    global.closeNavMoreMenus = closeNavMoreMenus;

    // Silent Developer / Teacher Mode triggers (zero visible debug UI for normal visitors):
    // 1. URL: ?dev=3333 (unlock) or ?dev=0 (re-lock) - auto-cleaned from URL bar
    // 2. Keyboard: Ctrl + Shift + D (or Alt + Shift + D) in capture phase
    // 3. Mobile/Touch: tap the footer credit block 5 times within 2.5 seconds
    (function initSilentDevTriggers() {
        const DEV_KEY = 'talkvance_dev_unlock';
        const DEV_CODE = '3333';
        try {
            const params = new URLSearchParams(window.location.search);
            const dv = params.get('dev');
            if (dv === DEV_CODE || dv === '0' || dv === 'off') {
                if (dv === DEV_CODE) localStorage.setItem(DEV_KEY, DEV_CODE);
                else localStorage.removeItem(DEV_KEY);
                params.delete('dev');
                const cleanUrl = window.location.pathname + (params.toString() ? '?' + params.toString() : '') + window.location.hash;
                window.history.replaceState({}, '', cleanUrl);
            }
        } catch (e) {}

        function openSilentDevModal() {
            let m = document.getElementById('tvSilentDevModal');
            if (!m && document.body) {
                const wrap = document.createElement('div');
                wrap.innerHTML = `
                    <div id="tvSilentDevModal" class="modal-backdrop hidden" onclick="if(event.target.id==='tvSilentDevModal')document.getElementById('tvSilentDevModal').classList.add('hidden')">
                        <div class="modal-dialog compact-modal" style="max-width:380px;" onclick="event.stopPropagation()">
                            <div class="modal-header">
                                <div class="modal-title-group">
                                    <span class="modal-icon-badge">${SVG_KEY}</span>
                                    <div>
                                        <h3 class="modal-title">Teacher &amp; Developer Access</h3>
                                        <span class="modal-subheading">Enter access code 3333 to toggle Teacher Mode</span>
                                    </div>
                                </div>
                                <button type="button" class="modal-close-btn" onclick="document.getElementById('tvSilentDevModal').classList.add('hidden')" aria-label="Close modal">&times;</button>
                            </div>
                            <form id="tvSilentDevForm">
                                <div class="modal-body" style="padding:18px 22px;">
                                    <input type="password" id="tvSilentDevInput" class="gm-dev-input" placeholder="Enter access code..." autocomplete="off">
                                    <div id="tvSilentDevErr" class="gm-dev-err hidden" style="margin-top:8px;"></div>
                                </div>
                                <div class="modal-footer">
                                    <button type="button" class="control-btn" onclick="document.getElementById('tvSilentDevModal').classList.add('hidden')">Cancel</button>
                                    <button type="submit" class="action-btn next-btn">Unlock</button>
                                </div>
                            </form>
                        </div>
                    </div>
                `;
                if (wrap.firstElementChild) {
                    document.body.appendChild(wrap.firstElementChild);
                    m = document.getElementById('tvSilentDevModal');
                    const form = document.getElementById('tvSilentDevForm');
                    if (form) {
                        form.addEventListener('submit', function (ev) {
                            ev.preventDefault();
                            const inp = document.getElementById('tvSilentDevInput');
                            const err = document.getElementById('tvSilentDevErr');
                            const val = String((inp && inp.value) || '').trim();
                            if (val === DEV_CODE) {
                                try { localStorage.setItem(DEV_KEY, DEV_CODE); } catch (e) {}
                                if (m) m.classList.add('hidden');
                                try {
                                    global.dispatchEvent(new CustomEvent('talkvance:access-changed', {
                                        detail: { unlocked: true, dev: true }
                                    }));
                                } catch (e) {}
                                if (typeof global.handlePrivateTeacherUnlock !== 'function') {
                                    window.location.reload();
                                }
                            } else if (err) {
                                err.textContent = 'Invalid access code.';
                                err.classList.remove('hidden');
                            }
                        });
                    }
                }
            }
            if (!m) {
                const entered = window.prompt('Teacher / Developer access code:');
                if (entered && entered.trim() === DEV_CODE) {
                    try { localStorage.setItem(DEV_KEY, DEV_CODE); } catch (e) {}
                    try { global.dispatchEvent(new CustomEvent('talkvance:access-changed', { detail: { unlocked: true, dev: true } })); } catch (e) {}
                }
                return;
            }
            const inp = document.getElementById('tvSilentDevInput');
            const err = document.getElementById('tvSilentDevErr');
            if (inp) inp.value = '';
            if (err) { err.textContent = ''; err.classList.add('hidden'); }
            m.classList.remove('hidden');
            if (inp) setTimeout(() => inp.focus(), 40);
        }

        function triggerPageDevToggle() {
            if (typeof global.handlePrivateTeacherUnlock === 'function') { global.handlePrivateTeacherUnlock(); return; }
            if (typeof global.handleDevUnlockClick === 'function') { global.handleDevUnlockClick(); return; }
            if (typeof global.handleConvDevUnlockClick === 'function') { global.handleConvDevUnlockClick(); return; }
            if (typeof global.handleIeltsDevUnlockClick === 'function') { global.handleIeltsDevUnlockClick(); return; }
            try {
                if (localStorage.getItem(DEV_KEY) === DEV_CODE) {
                    localStorage.removeItem(DEV_KEY);
                    window.location.reload();
                } else {
                    openSilentDevModal();
                }
            } catch (e) {}
        }

        document.addEventListener('keydown', function (e) {
            const key = String(e.key || '').toLowerCase();
            if (e.shiftKey && key === 'd' && (e.ctrlKey || e.metaKey || e.altKey)) {
                e.preventDefault();
                e.stopPropagation();
                triggerPageDevToggle();
            }
        }, { capture: true });

        let footerTapCount = 0;
        let footerTapTimer = null;
        document.addEventListener('click', function (e) {
            if (!e.target || !e.target.closest) return;
            if (e.target.closest('.tv-home-wave-center') && !e.target.closest('a')) {
                footerTapCount += 1;
                clearTimeout(footerTapTimer);
                if (footerTapCount >= 5) {
                    footerTapCount = 0;
                    triggerPageDevToggle();
                } else {
                    footerTapTimer = setTimeout(() => { footerTapCount = 0; }, 2500);
                }
            }
        });
    })();

    // Unified 6-color structured AI feedback renderer (Grammar, Roleplay, IELTS, Frameworks)
    (function initFeedbackBoxesRenderer() {
        function escHtml(str) {
            return String(str == null ? '' : str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }

        function speakText(text, lang) {
            const clean = String(text || '').trim();
            if (!clean) return;
            if (typeof global.speakUniversalAudio === 'function') {
                global.speakUniversalAudio(clean, lang || 'en');
            } else if (typeof global.playCloudAudio === 'function') {
                global.playCloudAudio(clean, lang || 'en', null);
            } else if (global.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined') {
                try {
                    global.speechSynthesis.cancel();
                    const u = new SpeechSynthesisUtterance(clean);
                    u.lang = lang || 'en';
                    global.speechSynthesis.speak(u);
                } catch (_) {}
            }
        }

        function buildBoxesList(boxes, section, opts) {
            const b = (boxes && typeof boxes === 'object') ? boxes : {};
            const rel = (b.relevancy && typeof b.relevancy === 'object') ? b.relevancy : { text: b.relevancy || '' };
            const gram = (b.grammar && typeof b.grammar === 'object') ? b.grammar : { text: b.grammar || '' };
            const pron = (b.pronunciation && typeof b.pronunciation === 'object') ? b.pronunciation : { text: b.pronunciation || '' };
            const sugg = (b.suggestion && typeof b.suggestion === 'object') ? b.suggestion : { text: b.suggestion || '', is_improved_answer: true };
            const lex = (b.lexical && typeof b.lexical === 'object') ? b.lexical : { text: b.lexical || '' };
            const fw = (b.framework_fluency && typeof b.framework_fluency === 'object') ? b.framework_fluency : { text: b.framework_fluency || '' };

            const relStatus = String(rel.status || '').toLowerCase();
            const relBadge = relStatus === 'off_topic' ? 'Off-Topic / Missing' : (relStatus === 'partial' ? 'Needs More Focus' : 'Relevant & On-Task');
            const out = [
                {
                    key: 'relevancy',
                    cls: 'tv-fb-yellow',
                    icon: '🎯',
                    title: 'Relevancy & Task Achievement',
                    badge: relBadge,
                    text: String(rel.text || opts.fallbackRel || 'Direct response checked against the prompt requirements.').trim(),
                },
                {
                    key: 'grammar',
                    cls: 'tv-fb-purple',
                    icon: '🛠️',
                    title: 'Grammar',
                    badge: '',
                    text: String(gram.text || opts.fallbackGrammar || 'Clean grammar and sentence structure.').trim(),
                },
                {
                    key: 'pronunciation',
                    cls: 'tv-fb-blue',
                    icon: '🎙️',
                    title: 'Pronunciation & Fluency',
                    badge: '',
                    text: String(pron.text || opts.fallbackPron || 'Speak clearly at a steady pace and emphasize key content words.').trim(),
                },
            ];

            if (section === 'ielts') {
                out.push({
                    key: 'lexical',
                    cls: 'tv-fb-red',
                    icon: '📚',
                    title: 'Lexical Resource (IELTS)',
                    badge: '',
                    text: String(lex.text || opts.fallbackLex || 'Upgrade everyday phrasing with precise topic collocations, idioms, and natural cohesive linkers.').trim(),
                });
            }

            if (section === 'frameworks') {
                out.push({
                    key: 'framework_fluency',
                    cls: 'tv-fb-orange',
                    icon: '🧭',
                    title: 'Framework & Fluency',
                    badge: '',
                    text: String(fw.text || opts.fallbackFw || 'Check pauses, filler words, speaking pace, and transition signals across your framework stages.').trim(),
                });
            }

            const suggText = String(sugg.text || opts.fallbackSuggestion || '').trim();
            if (suggText) {
                const improvedFlag = sugg.is_improved_answer !== false;
                out.push({
                    key: 'suggestion',
                    cls: 'tv-fb-green',
                    icon: '✨',
                    title: improvedFlag ? 'Suggestion (Upgraded Version of Your Answer)' : 'Suggestion (On-Topic Model Answer)',
                    badge: improvedFlag ? 'Your Answer Polished' : 'Model Answer',
                    text: suggText,
                    hearText: suggText,
                });
            }
            return out;
        }

        function render(boxes, options) {
            const opts = options || {};
            const section = String(opts.section || '').toLowerCase();
            const lang = String(opts.lang || 'en').trim();
            const items = buildBoxesList(boxes, section, opts);
            const html = items.map(item => {
                const badgeHtml = item.badge ? `<span class="tv-fb-badge">${escHtml(item.badge)}</span>` : '';
                const hearBtn = item.hearText
                    ? `<button type="button" class="tv-fb-hear-btn" data-tv-fb-hear="${escHtml(item.hearText)}" data-tv-fb-lang="${escHtml(lang)}">🔊 Hear</button>`
                    : '';
                return `<div class="tv-fb-box ${item.cls}">`
                    + `<div class="tv-fb-head"><span class="tv-fb-title">${item.icon} ${escHtml(item.title)}</span>${badgeHtml}${hearBtn}</div>`
                    + `<div class="tv-fb-body">${escHtml(item.text)}</div>`
                    + `</div>`;
            }).join('');
            return `<div class="tv-fb-grid" data-tv-fb-section="${escHtml(section)}">${html}</div>`;
        }

        document.addEventListener('click', function (e) {
            const btn = e.target && e.target.closest ? e.target.closest('.tv-fb-hear-btn') : null;
            if (!btn) return;
            speakText(btn.getAttribute('data-tv-fb-hear') || '', btn.getAttribute('data-tv-fb-lang') || 'en');
        });

        global.TalkVanceFeedbackBoxes = { render: render };
    })();

    // V58 Commercial UI Loaders (Spinners & Shimmer Skeletons) + Universal Modal Scroll-Lock
    (function initCommercialUIHelpers() {
        function escHtml(str) {
            return String(str == null ? '' : str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');
        }

        function spinner(text, size) {
            const cls = size === 'lg' ? 'tv-spinner tv-spinner-lg' : 'tv-spinner';
            return `<div class="tv-loading-inline" role="status" aria-live="polite"><span class="${cls}" aria-hidden="true"></span><span>${escHtml(text || 'Loading...')}</span></div>`;
        }

        function skeletonCards(count) {
            const n = Math.max(1, Math.min(12, parseInt(count, 10) || 6));
            let cards = '';
            for (let i = 0; i < n; i++) {
                cards += `
                    <div class="tv-skeleton-card">
                        <div class="tv-skeleton tv-skel-badge"></div>
                        <div class="tv-skeleton tv-skel-title"></div>
                        <div class="tv-skeleton tv-skel-line"></div>
                        <div class="tv-skeleton tv-skel-line short"></div>
                    </div>
                `;
            }
            return `<div class="tv-skeleton-grid" aria-busy="true" aria-label="Loading">${cards}</div>`;
        }

        function skeletonBlock(label) {
            return `
                <div class="tv-skeleton-block" role="status" aria-live="polite" aria-busy="true">
                    <div class="tv-loading-inline compact"><span class="tv-spinner" aria-hidden="true"></span><span>${escHtml(label || 'Loading...')}</span></div>
                    <div class="tv-skeleton tv-skel-line"></div>
                    <div class="tv-skeleton tv-skel-line short"></div>
                </div>
            `;
        }

        global.TalkVanceUI = {
            spinner: spinner,
            skeletonCards: skeletonCards,
            skeletonBlock: skeletonBlock,
        };

        const MODAL_SELECTOR = '.modal-backdrop:not(.hidden), .tv-acct-modal-backdrop:not(.hidden), .tv-capacity-backdrop:not(.hidden), .mobile-nav-drawer.open, #countdownOverlay:not(.hidden)';
        let rafPending = false;
        let savedPadRight = '';

        function isAnyModalOpen() {
            const nodes = document.querySelectorAll(MODAL_SELECTOR);
            for (let i = 0; i < nodes.length; i++) {
                const el = nodes[i];
                try {
                    const cs = window.getComputedStyle(el);
                    if (cs && cs.display !== 'none' && cs.visibility !== 'hidden') return true;
                } catch (_) {
                    return true;
                }
            }
            return false;
        }

        function syncScrollLock() {
            rafPending = false;
            const open = isAnyModalOpen();
            const docEl = document.documentElement;
            const body = document.body;
            if (!docEl || !body) return;
            if (open) {
                if (!body.classList.contains('tv-modal-open')) {
                    const sbw = Math.max(0, window.innerWidth - docEl.clientWidth);
                    savedPadRight = body.style.paddingRight || '';
                    if (sbw > 0) body.style.paddingRight = sbw + 'px';
                    docEl.classList.add('tv-modal-open');
                    body.classList.add('tv-modal-open');
                }
            } else if (body.classList.contains('tv-modal-open')) {
                docEl.classList.remove('tv-modal-open');
                body.classList.remove('tv-modal-open');
                body.style.paddingRight = savedPadRight;
            }
        }

        function scheduleSync() {
            if (rafPending) return;
            rafPending = true;
            if (typeof requestAnimationFrame === 'function') requestAnimationFrame(syncScrollLock);
            else setTimeout(syncScrollLock, 16);
        }

        function attachScrollObserver() {
            if (!document.body || typeof MutationObserver === 'undefined') return;
            const obs = new MutationObserver(scheduleSync);
            obs.observe(document.body, {
                attributes: true,
                attributeFilter: ['class', 'style'],
                childList: true,
                subtree: true,
            });
            syncScrollLock();
        }

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', attachScrollObserver);
        } else {
            attachScrollObserver();
        }

        global.TalkVanceScrollLock = {
            sync: syncScrollLock,
            isOpen: isAnyModalOpen,
        };
    })();

    document.addEventListener('DOMContentLoaded', ensurePrivateCourseModal);

    // Subtle glass header condense on scroll (passive, zero layout thrash)
    (function initHeaderScrollCondense() {
        let ticking = false;
        function syncScrollClass() {
            ticking = false;
            const hdr = document.querySelector('header.app-header');
            if (hdr) hdr.classList.toggle('is-scrolled', (window.scrollY || window.pageYOffset || 0) > 20);
        }
        window.addEventListener('scroll', () => {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(syncScrollClass);
            }
        }, { passive: true });
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', syncScrollClass);
        } else {
            syncScrollClass();
        }
    })();

    document.addEventListener('click', function (e) {
        if (!e.target || !e.target.closest || !e.target.closest('.nav-more-wrap')) {
            closeNavMoreMenus();
        }
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            closeRealConvModal();
            closeSupportUsModal();
            closePrivacyModal();
            closePrivateCourseModal();
            closeNavMoreMenus();
        }
    });

    // Shared instant-loading YouTube Facade Card helper (avoids black-box eager iframes)
    global.tvMountYtFacade = function (btn) {
        if (!btn) return;
        const wrap = btn.parentElement;
        const embedUrl = btn.getAttribute('data-embed');
        if (!wrap || !embedUrl) return;
        const iframe = document.createElement('iframe');
        iframe.src = embedUrl;
        iframe.title = btn.getAttribute('aria-label') || 'TalkVance Video';
        iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
        iframe.setAttribute('allowfullscreen', '');
        wrap.innerHTML = '';
        wrap.appendChild(iframe);
    };
})(window);
