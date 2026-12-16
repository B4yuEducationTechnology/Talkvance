/**
 * TalkVance Private Classes & Calendar-Connected Teaching Schedule (WIB / UTC+7)
 * - Public & student schedule view with automatic Monday rollover (Next Week -> This Week)
 * - Private Student Access unlock + 1-tap Class Request submission
 * - Hidden Teacher Mode (Ctrl+Shift+D -> 3333, zero visible toggle) to edit hourly slots
 *   and Accept / Decline student class requests
 */
(function (global) {
    'use strict';

    const SCHEDULE_STORAGE_KEY = 'tv_private_schedule_v1';
    const REQUESTS_STORAGE_KEY = 'tv_private_requests_v1';
    const DEV_UNLOCK_KEY = 'talkvance_dev_unlock';
    const DEV_CODE = '3333';
    const WIB_OFFSET_MS = 7 * 3600 * 1000;

    // Exact day/hour schedule grid (Indonesia Time, WIB / UTC+7) matching teacher availability
    const DAYS_TEMPLATE = [
        { key: 'mon', name: 'Monday',    offset: 0, hours: [16, 17, 18, 19, 20, 21, 22] },
        { key: 'tue', name: 'Tuesday',   offset: 1, hours: [16, 17, 18, 19, 20, 21, 22] },
        { key: 'wed', name: 'Wednesday', offset: 2, hours: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22] },
        { key: 'thu', name: 'Thursday',  offset: 3, hours: [16, 17, 18, 19, 20, 21, 22] },
        { key: 'fri', name: 'Friday',    offset: 4, hours: [19, 20, 21, 22] },
        { key: 'sat', name: 'Saturday',  offset: 5, hours: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22] },
        { key: 'sun', name: 'Sunday',    offset: 6, hours: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22] },
    ];

    const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    let scheduleData = { weeks: {}, updatedAt: 0 };
    let requestsList = [];
    let cloudMode = 'local'; // 'cloud' | 'local'
    let clockInterval = null;
    let editingSlot = null;     // { weekId, dayKey, hour, weekTitle, dayLabel, dateLabel }
    let requestingSlot = null;  // { weekId, dayKey, hour, weekTitle, dayLabel, dateLabel }
    let showHandledRequests = false;
    let useLocalTz = false;
    let activeWeekTab = 'this'; // 'this' | 'next'
    let showAvailableOnly = false;
    let activeMobileDay = { this: '', next: '' };
    let refreshingSpin = false;

    const LOCAL_TZ_NAME = (() => {
        try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local'; } catch (_) { return 'Local'; }
    })();

    const LOCAL_TZ_SHORT = (() => {
        try {
            const parts = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' }).formatToParts(new Date());
            const tzPart = parts.find((p) => p.type === 'timeZoneName');
            return tzPart ? tzPart.value : 'Local';
        } catch (_) {
            return 'Local';
        }
    })();

    function esc(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function safeJson(raw, fallback) {
        try { return raw ? JSON.parse(raw) : fallback; } catch (_) { return fallback; }
    }

    // -------------------------------------------------------------------------
    // Calendar Utilities (WIB / UTC+7) & Automatic Monday Rollover
    // -------------------------------------------------------------------------
    function getWibNow() {
        return new Date(Date.now() + WIB_OFFSET_MS);
    }

    function formatYmdUtc(d) {
        const y = d.getUTCFullYear();
        const m = String(d.getUTCMonth() + 1).padStart(2, '0');
        const day = String(d.getUTCDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    function parseYmdUtc(ymd) {
        const parts = String(ymd || '').split('-');
        if (parts.length !== 3) return getWibNow();
        return new Date(Date.UTC(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10)));
    }

    function addDaysYmd(ymd, delta) {
        const d = parseYmdUtc(ymd);
        d.setUTCDate(d.getUTCDate() + delta);
        return formatYmdUtc(d);
    }

    function formatShortDate(ymd) {
        const d = parseYmdUtc(ymd);
        return `${MONTH_SHORT[d.getUTCMonth()]} ${d.getUTCDate()}`;
    }

    function formatWeekRange(mondayYmd) {
        const sundayYmd = addDaysYmd(mondayYmd, 6);
        return `${formatShortDate(mondayYmd)} to ${formatShortDate(sundayYmd)}`;
    }

    function getCurrentAndNextWeeks() {
        const now = getWibNow();
        const todayYmd = formatYmdUtc(now);
        const dow = now.getUTCDay(); // 0=Sun, 1=Mon, ...
        const daysSinceMonday = (dow + 6) % 7;
        const thisMonday = addDaysYmd(todayYmd, -daysSinceMonday);
        const nextMonday = addDaysYmd(thisMonday, 7);
        return { todayYmd, thisMonday, nextMonday };
    }

    function formatHourRange(h) {
        const fmt = (hr) => {
            const period = hr >= 12 ? 'PM' : 'AM';
            const h12 = hr % 12 === 0 ? 12 : hr % 12;
            return `${h12}:00 ${period}`;
        };
        return `${fmt(h)} - ${fmt(h + 1)}`;
    }

    function formatSlotDisplayTime(weekId, dayOffset, h, asLocal) {
        if (!asLocal) return formatHourRange(h);
        try {
            const dayYmd = addDaysYmd(weekId, dayOffset);
            const parts = dayYmd.split('-').map((n) => parseInt(n, 10));
            const startDate = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], h - 7, 0));
            const endDate = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], h - 6, 0));
            const tf = new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit', hour12: true });
            return `${tf.format(startDate)} - ${tf.format(endDate)}`;
        } catch (_) {
            return formatHourRange(h);
        }
    }

    function isSlotInPast(weekId, dayOffset, hr) {
        const now = getWibNow();
        const todayYmd = formatYmdUtc(now);
        const dayDate = addDaysYmd(weekId, dayOffset);
        if (dayDate < todayYmd) return true;
        if (dayDate > todayYmd) return false;
        return hr <= now.getUTCHours();
    }

    function formatWibClock() {
        if (useLocalTz) {
            try {
                const nowLocal = new Date();
                const dowNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                const tStr = new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit', hour12: true }).format(nowLocal);
                return `${dowNames[nowLocal.getDay()]}, ${MONTH_SHORT[nowLocal.getMonth()]} ${nowLocal.getDate()} · ${tStr} ${LOCAL_TZ_SHORT}`;
            } catch (_) {}
        }
        const now = getWibNow();
        const h24 = now.getUTCHours();
        const min = String(now.getUTCMinutes()).padStart(2, '0');
        const period = h24 >= 12 ? 'PM' : 'AM';
        const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
        const dowNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        return `${dowNames[now.getUTCDay()]}, ${MONTH_SHORT[now.getUTCMonth()]} ${now.getUTCDate()} · ${h12}:${min} ${period} WIB`;
    }

    // Remove expired past weeks while keeping current week & future weeks intact
    // When Monday arrives in WIB, the stored old nextMonday automatically IS thisMonday,
    // and the brand-new nextMonday starts fresh (all slots empty / Available)!
    function pruneExpiredWeeks(data, thisMonday) {
        const outWeeks = {};
        const src = (data && data.weeks && typeof data.weeks === 'object') ? data.weeks : {};
        Object.keys(src).forEach((wk) => {
            if (/^\d{4}-\d{2}-\d{2}$/.test(wk) && wk >= thisMonday && src[wk] && typeof src[wk] === 'object') {
                outWeeks[wk] = src[wk];
            }
        });
        return { weeks: outWeeks, updatedAt: Number((data && data.updatedAt) || Date.now()) };
    }

    // -------------------------------------------------------------------------
    // Identity Helpers (Private Student & Hidden Teacher Mode)
    // -------------------------------------------------------------------------
    function isTeacherUnlocked() {
        try { return localStorage.getItem(DEV_UNLOCK_KEY) === DEV_CODE; } catch (_) { return false; }
    }

    function getStudentInfo() {
        const acc = global.TalkVanceAccess;
        if (!acc || !acc.isPrivateStudent || !acc.isPrivateStudent()) {
            return { unlocked: false, name: '', hash: '' };
        }
        return {
            unlocked: true,
            name: (acc.getStudentName && acc.getStudentName()) || 'Private Student',
            hash: (acc.getStudentHash && acc.getStudentHash()) || '',
        };
    }

    // -------------------------------------------------------------------------
    // Persistence: LocalStorage Mirror + Live Firestore Sync
    // -------------------------------------------------------------------------
    function loadLocalState() {
        const { thisMonday } = getCurrentAndNextWeeks();
        const rawSched = safeJson(localStorage.getItem(SCHEDULE_STORAGE_KEY), { weeks: {}, updatedAt: 0 });
        scheduleData = pruneExpiredWeeks(rawSched, thisMonday);
        const rawReqs = safeJson(localStorage.getItem(REQUESTS_STORAGE_KEY), []);
        requestsList = Array.isArray(rawReqs) ? rawReqs.filter((r) => r && typeof r === 'object' && (!r.weekId || r.weekId >= thisMonday)) : [];
    }

    function saveLocalState() {
        try { localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(scheduleData)); } catch (_) {}
        try { localStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(requestsList)); } catch (_) {}
    }

    function getCloudFs() {
        if (!global.TalkVanceCloud || typeof global.TalkVanceCloud.getFirestore !== 'function') return null;
        return global.TalkVanceCloud.getFirestore();
    }

    async function syncFromCloud() {
        const fs = getCloudFs();
        const { thisMonday } = getCurrentAndNextWeeks();
        if (!fs) {
            cloudMode = 'local';
            renderAll();
            return;
        }
        try {
            const { doc, getDoc, collection, getDocs } = fs.mod;
            const schedSnap = await getDoc(doc(fs.db, 'privateSchedule', 'main'));
            if (schedSnap && schedSnap.exists()) {
                const cloudSched = schedSnap.data() || {};
                const cleanCloud = pruneExpiredWeeks(cloudSched, thisMonday);
                if (cleanCloud.updatedAt >= (scheduleData.updatedAt || 0) || Object.keys(scheduleData.weeks || {}).length === 0) {
                    scheduleData = cleanCloud;
                }
            }
            const reqSnap = await getDocs(collection(fs.db, 'privateRequests'));
            const loadedReqs = [];
            reqSnap.forEach((d) => {
                const v = d.data() || {};
                if (!v.weekId || v.weekId >= thisMonday) {
                    loadedReqs.push({ id: d.id, ...v });
                }
            });
            loadedReqs.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
            requestsList = loadedReqs;
            cloudMode = 'cloud';
            saveLocalState();
        } catch (err) {
            console.warn('TalkVance Private Schedule cloud read skipped:', err && err.message ? err.message : err);
        }
        renderAll();
    }

    async function saveScheduleToCloud() {
        const { thisMonday } = getCurrentAndNextWeeks();
        scheduleData = pruneExpiredWeeks(scheduleData, thisMonday);
        scheduleData.updatedAt = Date.now();
        saveLocalState();
        const fs = getCloudFs();
        if (!fs) return;
        try {
            const { doc, setDoc } = fs.mod;
            await setDoc(doc(fs.db, 'privateSchedule', 'main'), {
                weeks: scheduleData.weeks || {},
                updatedAt: scheduleData.updatedAt,
            });
            cloudMode = 'cloud';
        } catch (err) {
            console.warn('TalkVance Private Schedule cloud write failed:', err && err.message ? err.message : err);
        }
    }

    async function upsertRequestToCloud(reqObj) {
        saveLocalState();
        const fs = getCloudFs();
        if (!fs) return;
        try {
            const { doc, setDoc } = fs.mod;
            const payload = {
                weekId: String(reqObj.weekId || ''),
                dayKey: String(reqObj.dayKey || ''),
                dayLabel: String(reqObj.dayLabel || ''),
                dateLabel: String(reqObj.dateLabel || ''),
                hour: Number(reqObj.hour || 0),
                studentName: String(reqObj.studentName || '').slice(0, 60),
                studentHash: String(reqObj.studentHash || '').slice(0, 80),
                topic: String(reqObj.topic || '').slice(0, 140),
                status: String(reqObj.status || 'pending'),
                createdAt: Number(reqObj.createdAt || Date.now()),
                updatedAt: Number(reqObj.updatedAt || Date.now()),
            };
            await setDoc(doc(fs.db, 'privateRequests', reqObj.id), payload);
            cloudMode = 'cloud';
        } catch (err) {
            console.warn('TalkVance Private Request cloud write failed:', err && err.message ? err.message : err);
        }
    }

    // -------------------------------------------------------------------------
    // Slot Lookup & State Logic
    // -------------------------------------------------------------------------
    function slotKey(dayKey, hour) {
        return `${dayKey}_${hour}`;
    }

    function getRawSlot(weekId, dayKey, hour) {
        const wk = (scheduleData.weeks && scheduleData.weeks[weekId]) || {};
        const item = wk[slotKey(dayKey, hour)];
        if (!item || typeof item !== 'object') {
            return { status: 'available', label: '', studentHash: '' };
        }
        return {
            status: item.status === 'taken' || item.status === 'unavailable' ? item.status : 'available',
            label: String(item.label || ''),
            studentHash: String(item.studentHash || ''),
        };
    }

    function setRawSlot(weekId, dayKey, hour, nextSlot) {
        if (!scheduleData.weeks) scheduleData.weeks = {};
        if (!scheduleData.weeks[weekId]) scheduleData.weeks[weekId] = {};
        const k = slotKey(dayKey, hour);
        if (!nextSlot || nextSlot.status === 'available') {
            delete scheduleData.weeks[weekId][k];
        } else {
            scheduleData.weeks[weekId][k] = {
                status: nextSlot.status,
                label: String(nextSlot.label || '').slice(0, 60),
                studentHash: String(nextSlot.studentHash || '').slice(0, 80),
            };
        }
    }

    function getPendingRequestForSlot(weekId, dayKey, hour) {
        return requestsList.find(
            (r) => r && r.status === 'pending' && r.weekId === weekId && r.dayKey === dayKey && Number(r.hour) === Number(hour)
        ) || null;
    }

    // -------------------------------------------------------------------------
    // Rendering
    // -------------------------------------------------------------------------
    function renderAll() {
        const mount = document.getElementById('tvPrivateApp');
        if (!mount) return;

        const { todayYmd, thisMonday, nextMonday } = getCurrentAndNextWeeks();
        const teacherMode = isTeacherUnlocked();
        const student = getStudentInfo();

        const pendingReqs = requestsList.filter((r) => r && r.status === 'pending');
        const handledReqs = requestsList.filter((r) => r && (r.status === 'accepted' || r.status === 'declined')).slice(0, 12);

        const syncLabel = cloudMode === 'cloud' ? 'Live Cloud Synced' : 'Saved on This Device';

        // 1. Top Toolbar: Clock + WIB/Local Toggle + Sync Status + Refresh
        const topToolbarHtml = `
            <div class="pv-toolbar">
                <div class="pv-toolbar-left">
                    <span class="pv-wib-badge" id="tvPrivateClockBadge">${esc(formatWibClock())}</span>
                    <div class="pv-tz-toggle" role="group" aria-label="Timezone display">
                        <button type="button" class="pv-tz-btn ${!useLocalTz ? 'is-active' : ''}" onclick="tvPrivateSetTz(false)">WIB</button>
                        <button type="button" class="pv-tz-btn ${useLocalTz ? 'is-active' : ''}" onclick="tvPrivateSetTz(true)" title="${esc(LOCAL_TZ_NAME)}">My Local Time (${esc(LOCAL_TZ_SHORT)})</button>
                    </div>
                    <span class="pv-sync-badge ${cloudMode === 'cloud' ? 'is-cloud' : ''}">
                        <span class="tv-live-dot lvl-green" aria-hidden="true"></span>
                        <span>${esc(syncLabel)}</span>
                    </span>
                </div>
                <div class="pv-toolbar-right">
                    <button type="button" class="pv-refresh-btn ${refreshingSpin ? 'is-spinning' : ''}" onclick="tvPrivateRefresh()">
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
                        <span>Refresh</span>
                    </button>
                </div>
            </div>
        `;

        // 2. Hidden Teacher Control Center (Only visible when unlocked via Ctrl+Shift+D -> 3333)
        let teacherPanelHtml = '';
        if (teacherMode) {
            const pendingRows = pendingReqs.length
                ? pendingReqs.map((r) => `
                    <div class="pv-req-row is-pending">
                        <div class="pv-req-main">
                            <div class="pv-req-top">
                                <strong class="pv-req-name">${esc(r.studentName || 'Private Student')}</strong>
                                <span class="pv-req-pill pending">Needs Reply</span>
                            </div>
                            <div class="pv-req-when">${esc(r.dayLabel)} (${esc(r.dateLabel)}) &bull; ${esc(formatHourRange(r.hour))} WIB</div>
                            ${r.topic ? `<div class="pv-req-topic">Topic: ${esc(r.topic)}</div>` : ''}
                        </div>
                        <div class="pv-req-actions">
                            <button type="button" class="pv-btn-accept" onclick="tvTeacherRespondRequest('${esc(r.id)}', 'accepted')">Accept</button>
                            <button type="button" class="pv-btn-decline" onclick="tvTeacherRespondRequest('${esc(r.id)}', 'declined')">Decline</button>
                        </div>
                    </div>
                `).join('')
                : '<p class="pv-empty-note">No waiting student requests right now.</p>';

            const handledHtml = showHandledRequests && handledReqs.length
                ? `<div class="pv-handled-list">${handledReqs.map((r) => `
                    <div class="pv-req-row is-handled">
                        <div class="pv-req-main">
                            <div class="pv-req-top">
                                <strong>${esc(r.studentName || 'Student')}</strong>
                                <span class="pv-req-pill ${r.status === 'accepted' ? 'accepted' : 'declined'}">${r.status === 'accepted' ? 'Accepted' : 'Declined'}</span>
                            </div>
                            <div class="pv-req-when">${esc(r.dayLabel)} (${esc(r.dateLabel)}) &bull; ${esc(formatHourRange(r.hour))} WIB</div>
                        </div>
                    </div>
                `).join('')}</div>`
                : '';

            teacherPanelHtml = `
                <section class="pv-teacher-panel" aria-label="Teacher Controls">
                    <div class="pv-teacher-head">
                        <div>
                            <span class="pv-teacher-badge">Teacher Mode Active</span>
                            <h2>Manage Requests &amp; Weekly Hours</h2>
                            <p>Tap any hour card below to mark it Available, Busy/Taken, or Unavailable, and write a student/class note.</p>
                        </div>
                        <button type="button" class="pv-lock-teacher-btn" onclick="tvTeacherExitMode()">Exit Teacher Mode</button>
                    </div>
                    <div class="pv-inbox-box">
                        <div class="pv-inbox-head">
                            <h3>Student Class Requests (${pendingReqs.length})</h3>
                            ${handledReqs.length ? `<button type="button" class="pv-text-btn" onclick="tvTeacherToggleHandled()">${showHandledRequests ? 'Hide past replies' : `Show past replies (${handledReqs.length})`}</button>` : ''}
                        </div>
                        <div class="pv-req-list">${pendingRows}</div>
                        ${handledHtml}
                    </div>
                </section>
            `;
        }

        // 3. Private Student Access Panel (Simple 1-step Code Box + Student Requests Tracker)
        let studentBoxHtml = '';
        if (student.unlocked) {
            const myReqs = requestsList.filter((r) => r && r.studentHash === student.hash);
            const myReqsHtml = myReqs.length
                ? `
                    <div class="pv-my-reqs">
                        <div class="pv-my-reqs-title">Your Sent Class Requests</div>
                        <div class="pv-my-reqs-grid">
                            ${myReqs.slice(0, 6).map((r) => {
                                const stText = r.status === 'accepted' ? 'Accepted' : r.status === 'declined' ? 'Declined' : 'Waiting for Teacher';
                                const stCls = r.status === 'accepted' ? 'accepted' : r.status === 'declined' ? 'declined' : 'pending';
                                return `
                                    <div class="pv-my-req-chip">
                                        <div>
                                            <strong>${esc(r.dayLabel)} (${esc(r.dateLabel)})</strong>
                                            <span>${esc(formatHourRange(r.hour))} WIB</span>
                                        </div>
                                        <span class="pv-req-pill ${stCls}">${stText}</span>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                `
                : '';

            studentBoxHtml = `
                <section class="pv-student-card is-unlocked">
                    <div class="pv-student-top">
                        <div>
                            <span class="pv-student-pill">Verified Student</span>
                            <h2>Welcome back, ${esc(student.name)}!</h2>
                            <p>Step 1: Look at This Week or Next Week below. Step 2: Tap any blue <strong>Available</strong> hour to request a class.</p>
                        </div>
                        <button type="button" class="pv-secondary-btn" onclick="tvPrivateLockStudent()">Sign Out Code</button>
                    </div>
                    ${myReqsHtml}
                </section>
            `;
        } else {
            studentBoxHtml = `
                <section class="pv-student-card" id="tvPrivateStudentBox">
                    <div class="pv-student-top">
                        <div>
                            <span class="pv-student-pill is-guest">Private Student Code</span>
                            <h2>Have a Student Code?</h2>
                            <p>Enter your personal student code (for example: STUDENT-2026) to request an open hour and unlock every lesson on TalkVance.</p>
                        </div>
                        <form class="pv-code-form" onsubmit="return tvPrivateSubmitCode(event)">
                            <input type="text" id="tvPrivateCodeInput" class="pv-code-input" placeholder="Enter student code..." autocomplete="off">
                            <button type="submit" class="pv-primary-btn">Unlock</button>
                        </form>
                    </div>
                    <div id="tvPrivateCodeErr" class="pv-code-err hidden"></div>
                </section>
            `;
        }

        // 4. Segmented Week Switcher + Responsive Day Grid + Past-Slot Lock
        const targetWeekId = activeWeekTab === 'next' ? nextMonday : thisMonday;
        const targetWeekTitle = activeWeekTab === 'next' ? 'Next Week' : 'This Week';
        const targetWeekBadge = activeWeekTab === 'next' ? 'UPCOMING' : 'THIS WEEK';
        const targetWeekSub = activeWeekTab === 'next'
            ? 'Plan ahead for next week! These hours automatically move into Current Week every Monday morning (WIB).'
            : 'Every blue Available hour is open for booking. When Monday arrives, Next Week automatically rolls into This Week.';

        if (!activeMobileDay[activeWeekTab]) {
            const todayMatch = DAYS_TEMPLATE.find((d) => addDaysYmd(targetWeekId, d.offset) === todayYmd);
            activeMobileDay[activeWeekTab] = todayMatch ? todayMatch.key : DAYS_TEMPLATE[0].key;
        }
        const selectedMobileKey = activeMobileDay[activeWeekTab];

        function renderWeek(weekId, badgeText, titleText, subText) {
            const mobileDayTabsHtml = `
                <div class="pv-mobile-day-strip" role="tablist" aria-label="Select day">
                    ${DAYS_TEMPLATE.map((d) => {
                        const dDate = addDaysYmd(weekId, d.offset);
                        const isTod = dDate === todayYmd;
                        const isPastDay = !teacherMode && dDate < todayYmd;
                        const isSel = d.key === selectedMobileKey;
                        const shortNum = dDate.slice(-2).replace(/^0/, '');
                        return `
                            <button type="button" role="tab" aria-selected="${isSel ? 'true' : 'false'}"
                                class="pv-mob-day-pill ${isSel ? 'is-active' : ''} ${isTod ? 'is-today' : ''} ${isPastDay ? 'is-past' : ''}"
                                onclick="tvPrivateSelectMobileDay('${d.key}')">
                                <span class="pv-mob-dow">${d.name.slice(0, 3)}</span>
                                <span class="pv-mob-num">${shortNum}</span>
                            </button>
                        `;
                    }).join('')}
                </div>
            `;

            function renderDayCard(day) {
                const dayDate = addDaysYmd(weekId, day.offset);
                const isToday = dayDate === todayYmd;
                const isPastDay = !teacherMode && dayDate < todayYmd;
                const isMobActive = day.key === selectedMobileKey;
                const quickControls = teacherMode
                    ? `<div class="pv-day-teacher-actions">
                            <button type="button" onclick="tvTeacherSetDay('${esc(weekId)}','${day.key}','available')">All Open</button>
                            <button type="button" onclick="tvTeacherSetDay('${esc(weekId)}','${day.key}','unavailable')">All Off</button>
                       </div>`
                    : '';

                const slotItems = day.hours.map((hr) => {
                    const slot = getRawSlot(weekId, day.key, hr);
                    const pendingReq = getPendingRequestForSlot(weekId, day.key, hr);
                    const isPast = isSlotInPast(weekId, day.offset, hr);
                    const isMinePending = pendingReq && student.unlocked && pendingReq.studentHash === student.hash;
                    const isMineTaken = slot.status === 'taken' && student.unlocked && slot.studentHash === student.hash;

                    let visualClass = 'is-available';
                    let pillText = 'Available';
                    let extraTag = '';

                    if (isPast && !teacherMode) {
                        visualClass = 'is-past';
                        pillText = 'Passed';
                    } else if (slot.status === 'unavailable') {
                        visualClass = 'is-unavailable';
                        pillText = 'Unavailable';
                    } else if (slot.status === 'taken') {
                        visualClass = 'is-taken';
                        pillText = 'Taken';
                        if (teacherMode && slot.label) {
                            extraTag = `<span class="pv-slot-note">${esc(slot.label)}</span>`;
                        } else if (isMineTaken) {
                            extraTag = '<span class="pv-slot-note mine">Booked (You)</span>';
                        }
                    } else if (pendingReq) {
                        visualClass = 'is-requested';
                        pillText = 'Requested';
                        if (teacherMode) {
                            extraTag = `<span class="pv-slot-note req">${esc(pendingReq.studentName)}</span>`;
                        } else if (isMinePending) {
                            extraTag = '<span class="pv-slot-note mine">Requested by You</span>';
                        }
                    }

                    if (showAvailableOnly && !teacherMode && visualClass !== 'is-available') {
                        return '';
                    }

                    const clickable = teacherMode || (!isPast && slot.status === 'available' && !pendingReq);
                    const hintTitle = isPast && !teacherMode
                        ? 'This hour has already passed'
                        : teacherMode
                        ? 'Tap to change this hour'
                        : slot.status === 'available' && !pendingReq
                        ? (student.unlocked ? 'Tap to request this hour' : 'Enter student code above to request')
                        : pillText;

                    const displayTime = formatSlotDisplayTime(weekId, day.offset, hr, useLocalTz);

                    return `
                        <button type="button"
                            class="pv-slot-row ${visualClass} ${clickable ? 'is-clickable' : ''}"
                            title="${esc(hintTitle)}"
                            ${clickable ? `onclick="tvPrivateSlotClick('${esc(weekId)}','${day.key}',${hr})"` : 'disabled'}>
                            <span class="pv-slot-time tv-ipa-mono">${esc(displayTime)}</span>
                            <span class="pv-slot-right">
                                ${extraTag}
                                <span class="pv-slot-badge ${visualClass}">
                                    <span class="pv-badge-idle">${esc(pillText)}</span>
                                    ${clickable && !teacherMode ? '<span class="pv-badge-hover" aria-hidden="true">Request &rarr;</span>' : ''}
                                </span>
                            </span>
                        </button>
                    `;
                }).filter(Boolean);

                const slotsHtml = slotItems.length
                    ? slotItems.join('')
                    : '<div class="pv-empty-slots-note">No open hours remaining.</div>';

                return `
                    <div class="pv-day-card ${isToday ? 'is-today' : ''} ${isPastDay ? 'is-past-day' : ''} ${isMobActive ? 'is-mob-active' : ''}">
                        <div class="pv-day-head">
                            <div>
                                <div class="pv-day-title-line">
                                    <h4>${day.name}</h4>
                                    ${isToday ? '<span class="pv-today-pill">TODAY</span>' : ''}
                                </div>
                                <span class="pv-day-date">${esc(formatShortDate(dayDate))}${isPastDay ? ' &bull; Passed' : ''}</span>
                            </div>
                            ${quickControls}
                        </div>
                        <div class="pv-slots-list">${slotsHtml}</div>
                    </div>
                `;
            }

            return `
                <section class="pv-week-section is-week-enter" aria-label="${esc(titleText)}">
                    <div class="pv-week-head">
                        <div class="pv-week-title-row">
                            <h2>${esc(titleText)}</h2>
                            <span class="pv-week-badge ${badgeText === 'THIS WEEK' ? 'is-now' : ''}">${esc(badgeText)}</span>
                            <span class="pv-week-range">${esc(formatWeekRange(weekId))}</span>
                        </div>
                        <p class="pv-week-sub">${esc(subText)}</p>
                    </div>
                    ${mobileDayTabsHtml}
                    <div class="pv-days-grid pv-balanced-grid">
                        ${DAYS_TEMPLATE.map(renderDayCard).join('')}
                    </div>
                </section>
            `;
        }

        const weekSwitcherHtml = `
            <div class="pv-controls-bar">
                <div class="pv-week-switcher" role="tablist" aria-label="Schedule week">
                    <button type="button" role="tab" aria-selected="${activeWeekTab === 'this' ? 'true' : 'false'}"
                        class="pv-week-tab ${activeWeekTab === 'this' ? 'is-active' : ''}" onclick="tvPrivateSwitchWeek('this')">
                        <span>This Week</span>
                        <small>${esc(formatWeekRange(thisMonday))}</small>
                    </button>
                    <button type="button" role="tab" aria-selected="${activeWeekTab === 'next' ? 'true' : 'false'}"
                        class="pv-week-tab ${activeWeekTab === 'next' ? 'is-active' : ''}" onclick="tvPrivateSwitchWeek('next')">
                        <span>Next Week</span>
                        <small>${esc(formatWeekRange(nextMonday))}</small>
                    </button>
                </div>
                <button type="button" class="pv-avail-filter-btn ${showAvailableOnly ? 'is-active' : ''}"
                    onclick="tvPrivateToggleAvailFilter()" aria-pressed="${showAvailableOnly ? 'true' : 'false'}">
                    <span class="pv-dot is-available"></span>
                    <span>Show Available Only</span>
                </button>
            </div>
        `;

        const legendHtml = `
            <div class="pv-legend">
                <span class="pv-legend-item"><i class="pv-dot is-available"></i> Available (Open to request)</span>
                <span class="pv-legend-item"><i class="pv-dot is-requested"></i> Requested (Waiting teacher reply)</span>
                <span class="pv-legend-item"><i class="pv-dot is-taken"></i> Taken (Class booked)</span>
                <span class="pv-legend-item"><i class="pv-dot is-unavailable"></i> Unavailable (Off)</span>
                <span class="pv-legend-item"><i class="pv-dot is-past"></i> Passed</span>
            </div>
        `;

        mount.innerHTML = topToolbarHtml
            + teacherPanelHtml
            + studentBoxHtml
            + weekSwitcherHtml
            + legendHtml
            + renderWeek(targetWeekId, targetWeekBadge, targetWeekTitle, targetWeekSub);
    }

    // -------------------------------------------------------------------------
    // Interactive Handlers (Student Request & Teacher Slot Editor)
    // -------------------------------------------------------------------------
    function getSlotMeta(weekId, dayKey, hour) {
        const day = DAYS_TEMPLATE.find((d) => d.key === dayKey) || DAYS_TEMPLATE[0];
        const { thisMonday } = getCurrentAndNextWeeks();
        const dateYmd = addDaysYmd(weekId, day.offset);
        return {
            weekId,
            dayKey,
            dayOffset: day.offset,
            hour: Number(hour),
            weekTitle: weekId === thisMonday ? 'This Week' : 'Next Week',
            dayLabel: day.name,
            dateLabel: formatShortDate(dateYmd),
        };
    }

    function showPrivateToast(msg) {
        let el = document.getElementById('tvPrivateToast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'tvPrivateToast';
            el.className = 'pv-toast';
            document.body.appendChild(el);
        }
        el.textContent = msg;
        el.classList.add('is-show');
        clearTimeout(el._timer);
        el._timer = setTimeout(() => el.classList.remove('is-show'), 3200);
    }

    global.tvPrivateSetTz = function (toLocal) {
        useLocalTz = !!toLocal;
        renderAll();
    };

    global.tvPrivateSwitchWeek = function (tab) {
        activeWeekTab = tab === 'next' ? 'next' : 'this';
        renderAll();
    };

    global.tvPrivateToggleAvailFilter = function () {
        showAvailableOnly = !showAvailableOnly;
        renderAll();
    };

    global.tvPrivateSelectMobileDay = function (key) {
        activeMobileDay[activeWeekTab] = key;
        renderAll();
    };

    global.tvPrivateAddTopic = function (topicLabel) {
        const inp = document.getElementById('tvReqTopicInput');
        if (!inp) return;
        const cur = String(inp.value || '').trim();
        if (!cur) {
            inp.value = topicLabel;
        } else if (!cur.toLowerCase().includes(topicLabel.toLowerCase())) {
            inp.value = `${cur}, ${topicLabel}`.slice(0, 140);
        }
        inp.focus();
    };

    global.tvPrivateSlotClick = function (weekId, dayKey, hour) {
        const meta = getSlotMeta(weekId, dayKey, hour);
        if (isTeacherUnlocked()) {
            openTeacherSlotModal(meta);
            return;
        }
        if (isSlotInPast(weekId, meta.dayOffset, meta.hour)) {
            showPrivateToast('This time slot has already passed.');
            return;
        }
        const student = getStudentInfo();
        if (!student.unlocked) {
            const inp = document.getElementById('tvPrivateCodeInput');
            const err = document.getElementById('tvPrivateCodeErr');
            if (err) {
                err.textContent = 'Enter your student code first so Bayuaji knows who is requesting this time.';
                err.className = 'pv-code-err info';
            }
            if (inp) {
                inp.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(() => inp.focus(), 250);
            }
            return;
        }
        openStudentRequestModal(meta, student);
    };

    function openStudentRequestModal(meta, student) {
        if (isSlotInPast(meta.weekId, meta.dayOffset, meta.hour)) return;
        requestingSlot = meta;
        const m = document.getElementById('tvStudentReqModal');
        const whenEl = document.getElementById('tvReqWhenText');
        const nameEl = document.getElementById('tvReqStudentName');
        const topicEl = document.getElementById('tvReqTopicInput');
        const wibStr = `${formatHourRange(meta.hour)} WIB`;
        const localStr = useLocalTz
            ? `${formatSlotDisplayTime(meta.weekId, meta.dayOffset, meta.hour, true)} ${LOCAL_TZ_SHORT} (${wibStr})`
            : wibStr;
        if (whenEl) whenEl.textContent = `${meta.weekTitle} · ${meta.dayLabel}, ${meta.dateLabel} · ${localStr}`;
        if (nameEl) nameEl.textContent = student.name;
        if (topicEl) topicEl.value = '';
        if (m) m.classList.remove('hidden');
        if (topicEl) setTimeout(() => topicEl.focus(), 50);
    }

    global.closeStudentReqModal = function () {
        requestingSlot = null;
        document.getElementById('tvStudentReqModal')?.classList.add('hidden');
    };

    global.submitStudentReqForm = async function (ev) {
        if (ev) ev.preventDefault();
        if (!requestingSlot) return false;
        const student = getStudentInfo();
        if (!student.unlocked) return false;
        if (isSlotInPast(requestingSlot.weekId, requestingSlot.dayOffset, requestingSlot.hour)) {
            global.closeStudentReqModal();
            showPrivateToast('This slot has already passed.');
            return false;
        }
        const topicEl = document.getElementById('tvReqTopicInput');
        const topic = String((topicEl && topicEl.value) || '').trim().slice(0, 140);
        const slot = requestingSlot;
        const reqId = `req_${slot.weekId}_${slot.dayKey}_${slot.hour}_${Date.now()}`;
        const newReq = {
            id: reqId,
            weekId: slot.weekId,
            dayKey: slot.dayKey,
            dayLabel: slot.dayLabel,
            dateLabel: slot.dateLabel,
            hour: slot.hour,
            studentName: student.name,
            studentHash: student.hash,
            topic: topic,
            status: 'pending',
            createdAt: Date.now(),
            updatedAt: Date.now(),
        };
        requestsList.unshift(newReq);
        global.closeStudentReqModal();
        renderAll();
        showPrivateToast('Class request sent to Bayuaji \u2713');
        await upsertRequestToCloud(newReq);
        return false;
    };

    function openTeacherSlotModal(meta) {
        editingSlot = meta;
        const cur = getRawSlot(meta.weekId, meta.dayKey, meta.hour);
        const m = document.getElementById('tvTeacherSlotModal');
        const whenEl = document.getElementById('tvTeacherSlotWhen');
        const lblInp = document.getElementById('tvTeacherSlotLabel');
        if (whenEl) whenEl.textContent = `${meta.weekTitle} · ${meta.dayLabel}, ${meta.dateLabel} · ${formatHourRange(meta.hour)} WIB`;
        if (lblInp) lblInp.value = cur.label || '';
        document.querySelectorAll('input[name="tvTeacherSlotStatus"]').forEach((r) => {
            r.checked = r.value === cur.status;
        });
        if (m) m.classList.remove('hidden');
    }

    global.closeTeacherSlotModal = function () {
        editingSlot = null;
        document.getElementById('tvTeacherSlotModal')?.classList.add('hidden');
    };

    global.submitTeacherSlotForm = async function (ev) {
        if (ev) ev.preventDefault();
        if (!isTeacherUnlocked() || !editingSlot) return false;
        const chosen = document.querySelector('input[name="tvTeacherSlotStatus"]:checked');
        const status = chosen ? chosen.value : 'available';
        const lblInp = document.getElementById('tvTeacherSlotLabel');
        const label = status === 'taken' ? String((lblInp && lblInp.value) || '').trim() : '';
        const old = getRawSlot(editingSlot.weekId, editingSlot.dayKey, editingSlot.hour);
        setRawSlot(editingSlot.weekId, editingSlot.dayKey, editingSlot.hour, {
            status,
            label,
            studentHash: status === 'taken' ? old.studentHash : '',
        });
        global.closeTeacherSlotModal();
        renderAll();
        await saveScheduleToCloud();
        return false;
    };

    global.tvTeacherSetDay = async function (weekId, dayKey, targetStatus) {
        if (!isTeacherUnlocked()) return;
        const day = DAYS_TEMPLATE.find((d) => d.key === dayKey);
        if (!day) return;
        day.hours.forEach((hr) => {
            setRawSlot(weekId, dayKey, hr, { status: targetStatus, label: '', studentHash: '' });
        });
        renderAll();
        await saveScheduleToCloud();
    };

    global.tvTeacherRespondRequest = async function (reqId, decision) {
        if (!isTeacherUnlocked()) return;
        const reqObj = requestsList.find((r) => r && r.id === reqId);
        if (!reqObj) return;
        reqObj.status = decision === 'accepted' ? 'accepted' : 'declined';
        reqObj.updatedAt = Date.now();
        if (reqObj.status === 'accepted') {
            const label = reqObj.topic ? `${reqObj.studentName} - ${reqObj.topic}` : reqObj.studentName;
            setRawSlot(reqObj.weekId, reqObj.dayKey, Number(reqObj.hour), {
                status: 'taken',
                label: label.slice(0, 60),
                studentHash: reqObj.studentHash || '',
            });
            await saveScheduleToCloud();
        }
        renderAll();
        await upsertRequestToCloud(reqObj);
    };

    global.tvTeacherToggleHandled = function () {
        showHandledRequests = !showHandledRequests;
        renderAll();
    };

    global.tvTeacherExitMode = function () {
        try { localStorage.removeItem(DEV_UNLOCK_KEY); } catch (_) {}
        try {
            global.dispatchEvent(new CustomEvent('talkvance:access-changed', { detail: { unlocked: false, dev: false } }));
        } catch (_) {}
        renderAll();
    };

    global.tvPrivateSubmitCode = function (ev) {
        if (ev) ev.preventDefault();
        const inp = document.getElementById('tvPrivateCodeInput');
        const err = document.getElementById('tvPrivateCodeErr');
        const raw = String((inp && inp.value) || '').trim();
        if (raw.toLowerCase() === ('teacher' + DEV_CODE)) {
            try { localStorage.setItem(DEV_UNLOCK_KEY, DEV_CODE); } catch (_) {}
            if (inp) inp.value = '';
            if (err) {
                err.textContent = '';
                err.className = 'pv-code-err hidden';
            }
            try {
                global.dispatchEvent(new CustomEvent('talkvance:access-changed', {
                    detail: { unlocked: true, dev: true, teacher: true }
                }));
            } catch (_) {}
            renderAll();
            return false;
        }
        if (!global.TalkVanceAccess || typeof global.TalkVanceAccess.unlockStudent !== 'function') return false;
        const res = global.TalkVanceAccess.unlockStudent(raw);
        if (res.ok) {
            if (inp) inp.value = '';
        } else if (err) {
            err.textContent = 'Invalid student code. Please check your spelling and try again.';
            err.className = 'pv-code-err err';
        }
        renderAll();
        return false;
    };

    global.tvPrivateLockStudent = function () {
        if (global.TalkVanceAccess && typeof global.TalkVanceAccess.lockStudent === 'function') {
            global.TalkVanceAccess.lockStudent();
        }
        renderAll();
    };

    global.tvPrivateRefresh = function () {
        refreshingSpin = true;
        renderAll();
        setTimeout(() => { refreshingSpin = false; }, 560);
        syncFromCloud();
    };

    // Hooked by silent Ctrl+Shift+D trigger in talkvance-modals.js (zero visible Teacher button!)
    global.handlePrivateTeacherUnlock = function () {
        if (isTeacherUnlocked()) {
            global.tvTeacherExitMode();
            return;
        }
        const m = document.getElementById('tvTeacherCodeModal');
        const inp = document.getElementById('tvTeacherCodeInput');
        const err = document.getElementById('tvTeacherCodeErr');
        if (inp) inp.value = '';
        if (err) { err.textContent = ''; err.classList.add('hidden'); }
        if (m) m.classList.remove('hidden');
        if (inp) setTimeout(() => inp.focus(), 40);
    };

    global.closeTeacherCodeModal = function () {
        document.getElementById('tvTeacherCodeModal')?.classList.add('hidden');
    };

    global.submitTeacherCodeForm = function (ev) {
        if (ev) ev.preventDefault();
        const inp = document.getElementById('tvTeacherCodeInput');
        const err = document.getElementById('tvTeacherCodeErr');
        const val = String((inp && inp.value) || '').trim();
        if (val === DEV_CODE) {
            try { localStorage.setItem(DEV_UNLOCK_KEY, DEV_CODE); } catch (_) {}
            global.closeTeacherCodeModal();
            try {
                global.dispatchEvent(new CustomEvent('talkvance:access-changed', { detail: { unlocked: true, dev: true } }));
            } catch (_) {}
            renderAll();
        } else if (err) {
            err.textContent = 'Invalid access code.';
            err.classList.remove('hidden');
        }
        return false;
    };

    // -------------------------------------------------------------------------
    // Boot & Live Listeners
    // -------------------------------------------------------------------------
    function bootPrivatePage() {
        loadLocalState();
        renderAll();
        syncFromCloud();

        if (!clockInterval) {
            clockInterval = setInterval(() => {
                const el = document.getElementById('tvPrivateClockBadge');
                if (el) el.textContent = formatWibClock();
            }, 30000);
        }
    }

    global.addEventListener('talkvance:firebase-ready', syncFromCloud);
    global.addEventListener('talkvance:access-changed', renderAll);

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootPrivatePage);
    } else {
        bootPrivatePage();
    }
})(window);
