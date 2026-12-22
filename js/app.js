/* ====================================================
   IKMF P2 COACH – APPLICATION CORE
   Dashboard, Barometer, Spontan-Trainer, Planner, Timer,
   Catalog (+ Visual Step Guides & Video Studio), Stress-Drill, Sync
==================================================== */

// Global State Object
let appState = {
    startDate: formatLocalDate(new Date()),
    examDate: getFutureDateMonths(6),
    techniques: JSON.parse(JSON.stringify(DEFAULT_TECHNIQUES)),
    schedule: JSON.parse(JSON.stringify(DEFAULT_SCHEDULE)),
    checklist: JSON.parse(JSON.stringify(DEFAULT_CHECKLIST)),
    completedLogsCount: 0,
    workoutLogs: [],
    lastExamResult: null,
    activeTab: 'dashboard'
};

// Aktueller 15-Minuten Spontan-Plan (5 Runden à 3 Min)
let spontanPlan = [];

// Timer State Variables
let timerInterval = null;
let timerEndTimestamp = null;
let lastProcessedSecond = null;
let timerRoundSeconds = 180;
let timerTimeLeft = 1800;
let timerTotalTime = 1800;
let timerIsRunning = false;
let timerMuted = false;
let currentTimerPreset = 'technik';

// Drill State Variables
let drillIntervalTimeout = null;
let drillSpeakTimeout = null;
let drillIsRunning = false;
let drillMuted = false;
let drillCallCount = 0;
let lastDrillAttackName = '';

// WakeLock Reference
let wakeLockSentinel = null;
let wakeLockManualActive = false;

// Debounce Handles & Visual Step Toggle State
let catalogSearchDebounce = null;
const noteSaveTimers = {};
const expandedStepGuides = new Set();

/* ----------------------------------------------------
   1. HELPER UTILITIES
---------------------------------------------------- */
function formatLocalDate(date) {
    const d = date instanceof Date ? date : new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function parseLocalDate(ymd) {
    if (typeof ymd !== 'string') return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd.trim());
    if (!match) return null;
    const y = Number(match[1]);
    const m = Number(match[2]) - 1;
    const d = Number(match[3]);
    const date = new Date(y, m, d);
    if (date.getFullYear() !== y || date.getMonth() !== m || date.getDate() !== d) return null;
    return date;
}

function formatShortDateDE(date) {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${day}.${month}.`;
}

function addMonthsSafe(dateStr, months) {
    const base = parseLocalDate(dateStr) || parseLocalDate(formatLocalDate(new Date()));
    const targetMonthIndex = base.getMonth() + months;
    const targetYear = base.getFullYear() + Math.floor(targetMonthIndex / 12);
    const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
    const lastDayOfMonth = new Date(targetYear, normalizedMonth + 1, 0).getDate();
    const safeDay = Math.min(base.getDate(), lastDayOfMonth);
    return formatLocalDate(new Date(targetYear, normalizedMonth, safeDay));
}

function getFutureDateMonths(months) {
    return addMonthsSafe(formatLocalDate(new Date()), months);
}

function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
    }
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const styles = {
        success: 'bg-tactical-900 border-emerald-500/60 text-emerald-300',
        error: 'bg-tactical-900 border-red-500/60 text-red-300',
        warning: 'bg-tactical-900 border-amber-500/60 text-amber-300',
        info: 'bg-tactical-900 border-slate-600 text-slate-200'
    };

    const toast = document.createElement('div');
    toast.className = `pointer-events-auto border rounded-xl px-4 py-3 text-xs font-semibold shadow-2xl transition-all duration-300 opacity-0 translate-y-2 ${styles[type] || styles.info}`;
    toast.textContent = message;
    container.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.remove('opacity-0', 'translate-y-2');
    });

    setTimeout(() => {
        toast.classList.add('opacity-0', '-translate-y-2');
        setTimeout(() => toast.remove(), 300);
    }, 3400);
}

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function safeUrl(url) {
    return /^https?:\/\//i.test(String(url || '').trim()) ? String(url).trim() : '';
}

function saveAppState() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (e) {
        console.error('Storage save error:', e);
    }
}

function syncDefaultTechniques() {
    if (!Array.isArray(appState.techniques)) {
        appState.techniques = JSON.parse(JSON.stringify(DEFAULT_TECHNIQUES));
        return;
    }
    DEFAULT_TECHNIQUES.forEach(def => {
        const saved = appState.techniques.find(t => t.id === def.id);
        if (saved) {
            ['code', 'level', 'category', 'name_de', 'name_en', 'desc', 'cues', 'youtube'].forEach(key => {
                saved[key] = JSON.parse(JSON.stringify(def[key]));
            });
        } else {
            appState.techniques.push(JSON.parse(JSON.stringify(def)));
        }
    });
    appState.techniques.forEach(t => {
        if (OBSOLETE_DEFAULT_IDS.includes(t.id)) {
            t.level = 'Extra';
            t.category = 'extra';
            t.code = '';
        }
        if (t.category === 'grappling') t.category = 'release';
        if (t.category === 'weapon') t.category = 'tactics';
        if (![0, 1, 2].includes(t.status)) t.status = 0;
        if (typeof t.notes !== 'string') t.notes = '';
        if (!Array.isArray(t.videos)) t.videos = [];
        const isOwn = !DEFAULT_TECHNIQUE_IDS.includes(t.id) && !OBSOLETE_DEFAULT_IDS.includes(t.id);
        if (isOwn && safeUrl(t.youtube)) t.videos.push({ url: safeUrl(t.youtube), label: '', start: 0 });
        t.youtube = '';
    });
}

function normalizeAppState(raw) {
    const validTabs = ['dashboard', 'planner', 'timer', 'exam', 'catalog', 'drill'];
    const validTypes = ['ikmf', 'technik', 'kombis', 'stress', 'express', 'spontan', 'rest'];

    const merged = Object.assign({
        startDate: formatLocalDate(new Date()),
        examDate: getFutureDateMonths(6),
        techniques: JSON.parse(JSON.stringify(DEFAULT_TECHNIQUES)),
        schedule: JSON.parse(JSON.stringify(DEFAULT_SCHEDULE)),
        checklist: JSON.parse(JSON.stringify(DEFAULT_CHECKLIST)),
        completedLogsCount: 0,
        workoutLogs: [],
        lastExamResult: null,
        activeTab: 'dashboard'
    }, raw && typeof raw === 'object' ? raw : {});

    if (!parseLocalDate(merged.startDate)) merged.startDate = formatLocalDate(new Date());
    if (!parseLocalDate(merged.examDate)) merged.examDate = getFutureDateMonths(6);

    const normalizedSchedule = {};
    [0, 1, 2, 3, 4, 5, 6].forEach(dayKey => {
        const fallback = DEFAULT_SCHEDULE[dayKey];
        const savedDay = (merged.schedule && merged.schedule[dayKey]) || {};
        const parsedDuration = parseInt(savedDay.duration, 10);
        normalizedSchedule[dayKey] = {
            active: typeof savedDay.active === 'boolean' ? savedDay.active : fallback.active,
            title: typeof savedDay.title === 'string' && savedDay.title.trim() ? savedDay.title : fallback.title,
            time: typeof savedDay.time === 'string' && /^\d{2}:\d{2}$/.test(savedDay.time) ? savedDay.time : fallback.time,
            duration: Number.isFinite(parsedDuration) ? Math.min(180, Math.max(5, parsedDuration)) : fallback.duration,
            type: validTypes.includes(savedDay.type) ? savedDay.type : fallback.type,
            note: typeof savedDay.note === 'string' ? savedDay.note : fallback.note
        };
    });
    merged.schedule = normalizedSchedule;

    if (!Array.isArray(merged.checklist) || !merged.checklist.length) {
        merged.checklist = JSON.parse(JSON.stringify(DEFAULT_CHECKLIST));
    } else {
        merged.checklist = merged.checklist.map((item, idx) => ({
            id: String(item?.id || `c${idx + 1}`),
            label: String(item?.label || DEFAULT_CHECKLIST[idx]?.label || 'Checkpunkt'),
            done: Boolean(item?.done)
        }));
    }

    const logs = parseInt(merged.completedLogsCount, 10);
    merged.completedLogsCount = Number.isFinite(logs) && logs >= 0 ? logs : 0;
    merged.workoutLogs = Array.isArray(merged.workoutLogs)
        ? merged.workoutLogs
            .filter(entry => entry && parseLocalDate(entry.date))
            .map(entry => ({
                id: String(entry.id || `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`),
                date: entry.date,
                title: String(entry.title || 'Trainingseinheit'),
                duration: Number.isFinite(parseInt(entry.duration, 10)) ? parseInt(entry.duration, 10) : 30,
                preset: String(entry.preset || 'technik')
            }))
        : [];
    if (merged.workoutLogs.length > merged.completedLogsCount) {
        merged.completedLogsCount = merged.workoutLogs.length;
    }

    if (merged.lastExamResult && typeof merged.lastExamResult !== 'object') {
        merged.lastExamResult = null;
    }
    merged.activeTab = validTabs.includes(merged.activeTab) ? merged.activeTab : 'dashboard';

    appState = merged;
    syncDefaultTechniques();
}

function loadAppState() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            normalizeAppState(JSON.parse(stored));
        } else {
            normalizeAppState(appState);
        }
    } catch (e) {
        console.warn('Fallback to default state:', e);
        normalizeAppState(null);
    }
}

/* ----------------------------------------------------
   2. SCREEN WAKE LOCK API MANAGER
---------------------------------------------------- */
function shouldKeepWakeLock() {
    return timerIsRunning || drillIsRunning || (typeof examIsRunning !== 'undefined' && examIsRunning) || wakeLockManualActive;
}

async function requestWakeLock() {
    if (!('wakeLock' in navigator)) {
        updateWakeLockUI(false, 'Nicht unterstützt');
        return;
    }
    if (wakeLockSentinel !== null) {
        updateWakeLockUI(true, 'Bildschirm aktiv');
        return;
    }

    try {
        const sentinel = await navigator.wakeLock.request('screen');
        wakeLockSentinel = sentinel;
        updateWakeLockUI(true, 'Bildschirm aktiv');

        sentinel.addEventListener('release', () => {
            if (wakeLockSentinel === sentinel) wakeLockSentinel = null;
            if (!shouldKeepWakeLock()) {
                updateWakeLockUI(false, 'Standby erlaubt');
            } else if (document.visibilityState === 'visible') {
                updateWakeLockUI(false, 'Unterbrochen');
            }
        });
    } catch (err) {
        console.warn(`Wake Lock Request failed: ${err.name}, ${err.message}`);
        updateWakeLockUI(false, 'Deaktiviert');
    }
}

async function releaseWakeLock(force = false) {
    if (!force && shouldKeepWakeLock()) return;
    if (wakeLockSentinel !== null) {
        const current = wakeLockSentinel;
        wakeLockSentinel = null;
        try { await current.release(); } catch (e) {}
    }
    updateWakeLockUI(false, 'Standby erlaubt');
}

function toggleWakeLockManual() {
    if (!('wakeLock' in navigator)) {
        showToast('Wake-Lock wird von diesem Browser nicht unterstützt.', 'warning');
        return;
    }
    wakeLockManualActive = !wakeLockManualActive;
    if (wakeLockManualActive) {
        requestWakeLock();
        showToast('Bildschirm bleibt aktiv (Wake-Lock an).', 'success');
    } else {
        releaseWakeLock();
        if (timerIsRunning || drillIsRunning || (typeof examIsRunning !== 'undefined' && examIsRunning)) {
            showToast('Manueller Wake-Lock aus (bleibt während Training aktiv).', 'info');
        } else {
            showToast('Bildschirm-Standby wieder erlaubt.', 'info');
        }
    }
}

function updateWakeLockUI(active, text) {
    const iconWrap = document.getElementById('wakelock-icon-wrap');
    const txt = document.getElementById('wakelock-text');
    const btn = document.getElementById('wakelock-btn');
    const timerStatus = document.getElementById('timer-wakelock-status');

    if (active) {
        if (iconWrap) iconWrap.className = 'inline-flex text-emerald-400';
        if (txt) txt.textContent = text;
        if (btn) btn.className = 'px-2.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center space-x-1.5 text-xs transition-colors';
        if (timerStatus) timerStatus.textContent = 'Wake-Lock aktiv';
    } else {
        if (iconWrap) iconWrap.className = 'inline-flex text-slate-400';
        if (txt) txt.textContent = text;
        if (btn) btn.className = 'px-2.5 py-1.5 rounded-lg bg-tactical-800 border border-slate-700 text-slate-400 flex items-center space-x-1.5 text-xs transition-colors';
        if (timerStatus) timerStatus.textContent = 'Wake-Lock aus';
    }
}

document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'visible' && shouldKeepWakeLock() && wakeLockSentinel === null) {
        await requestWakeLock();
    }
});

/* ----------------------------------------------------
   3. AUDIO SIGNAL SYNTHESIZER (WEB AUDIO API)
---------------------------------------------------- */
let audioCtx = null;
function getAudioContext() {
    if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) audioCtx = new AudioContext();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
    }
    return audioCtx;
}

function playBeep(freq = 440, duration = 0.15, type = 'sine', ignoreTimerMute = false) {
    if (!ignoreTimerMute && timerMuted) return;
    try {
        const ctx = getAudioContext();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
    } catch (e) {}
}

function playGongSound() {
    if (timerMuted) return;
    try {
        const ctx = getAudioContext();
        if (!ctx) return;
        playBeep(587.33, 0.4, 'triangle');
        setTimeout(() => playBeep(880, 0.8, 'sine'), 150);
    } catch (e) {}
}

/* ----------------------------------------------------
   4. NAVIGATION & TABS
---------------------------------------------------- */
function switchTab(tabId) {
    appState.activeTab = tabId;
    saveAppState();

    document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
    const target = document.getElementById(`tab-${tabId}`);
    if (target) target.classList.remove('hidden');

    document.querySelectorAll('.tab-desk-btn').forEach(btn => {
        btn.className = 'tab-desk-btn px-3.5 py-2 border-b-2 border-transparent hover:text-slate-200 flex items-center gap-2 text-slate-400 whitespace-nowrap';
    });
    const activeDeskNav = document.getElementById(`nav-desk-${tabId}`);
    if (activeDeskNav) {
        activeDeskNav.className = 'tab-desk-btn px-3.5 py-2 border-b-2 border-amber-500 text-amber-400 flex items-center gap-2 font-bold whitespace-nowrap';
    }

    document.querySelectorAll('.tab-mob-btn').forEach(btn => {
        btn.className = 'tab-mob-btn flex flex-col items-center py-1 text-slate-400 hover:text-slate-200';
    });
    const activeMobNav = document.getElementById(`nav-mob-${tabId}`);
    if (activeMobNav) {
        activeMobNav.className = 'tab-mob-btn flex flex-col items-center py-1 text-amber-400 font-bold';
    }

    if (tabId === 'dashboard') renderDashboard();
    if (tabId === 'planner') renderWeeklyPlanner();
    if (tabId === 'catalog') renderTechniqueCatalog();
    if (tabId === 'exam' && typeof updateMockExamPreview === 'function') updateMockExamPreview();
}

/* ----------------------------------------------------
   5. DASHBOARD, ROADMAP, BAROMETER & SPONTAN-TRAINER
---------------------------------------------------- */
function countScheduledSessionsUntil(examDateStr, schedule) {
    const today = parseLocalDate(formatLocalDate(new Date()));
    const exam = parseLocalDate(examDateStr);
    if (!today || !exam || exam <= today) return 0;

    const msPerDay = 1000 * 60 * 60 * 24;
    const totalDays = Math.round((exam - today) / msPerDay);
    let activeDaysCountPerWeek = 0;
    Object.values(schedule || {}).forEach(day => {
        if (day && day.active) activeDaysCountPerWeek++;
    });
    if (activeDaysCountPerWeek === 0) return 0;
    if (totalDays > 3650) return Math.round((totalDays / 7) * activeDaysCountPerWeek);

    let count = 0;
    const cursor = new Date(today.getTime());
    for (let i = 0; i < totalDays; i++) {
        const dayIdx = cursor.getDay();
        if (schedule[dayIdx] && schedule[dayIdx].active) count++;
        cursor.setDate(cursor.getDate() + 1);
    }
    return count;
}

function renderDashboard() {
    const today = parseLocalDate(formatLocalDate(new Date()));
    const exam = parseLocalDate(appState.examDate) || today;
    const start = parseLocalDate(appState.startDate) || today;

    const picker = document.getElementById('exam-date-picker');
    if (picker) picker.value = appState.examDate;

    const msPerDay = 1000 * 60 * 60 * 24;
    const daysLeft = Math.max(0, Math.round((exam - today) / msPerDay));
    const weeksLeft = daysLeft > 0 ? Math.ceil(daysLeft / 7) : 0;
    const sessionsLeft = countScheduledSessionsUntil(appState.examDate, appState.schedule);

    const examTechs = appState.techniques.filter(t => t.level !== 'Extra');
    const totalTechs = examTechs.length;
    const masteredTechs = examTechs.filter(t => t.status === 2).length;
    const techPercent = totalTechs > 0 ? Math.round((masteredTechs / totalTechs) * 100) : 0;

    const logScore = Math.min(100, Math.round((appState.completedLogsCount / 30) * 100));
    const totalReadiness = Math.round((techPercent * 0.6) + (logScore * 0.4));

    let rankTitle = 'P1 Basis';
    if (totalReadiness >= 40) rankTitle = 'P2 Striker';
    if (totalReadiness >= 70) rankTitle = 'Tactical Fighter';
    if (totalReadiness >= 90) rankTitle = 'Prüfungsbereit';

    document.getElementById('header-days-count').textContent = daysLeft === 1 ? '1 Tag' : `${daysLeft} Tage`;
    document.getElementById('dash-days-left').textContent = daysLeft;
    document.getElementById('dash-weeks-left').textContent = weeksLeft === 1 ? '1 Woche' : `${weeksLeft} Wochen`;
    document.getElementById('dash-sessions-left').textContent = sessionsLeft;
    document.getElementById('dash-technique-percent').textContent = `${techPercent}%`;
    document.getElementById('dash-technique-count').textContent = `${masteredTechs} von ${totalTechs} sicher`;
    document.getElementById('dash-readiness-score').textContent = `${totalReadiness}%`;
    document.getElementById('dash-readiness-rank').textContent = rankTitle;
    const logsEl = document.getElementById('dash-logs-count');
    if (logsEl) logsEl.textContent = `${appState.completedLogsCount} / 30 Einheiten geloggt`;

    renderRoadmapPhases(start, exam, today);
    renderWeeklyBarometer();
    renderNextWorkoutCard();
    renderExaminerChecklist();

    if (!spontanPlan.length) {
        generateSpontanPlan(false);
    } else {
        renderSpontanPlan();
    }
}

function updateExamDate(newDateStr) {
    if (!newDateStr || !parseLocalDate(newDateStr)) return;
    appState.examDate = newDateStr;
    saveAppState();
    renderDashboard();
    showToast('Prüfungsdatum aktualisiert.', 'success');
}

function addMonthsToExam(months) {
    const base = parseLocalDate(appState.examDate) ? appState.examDate : formatLocalDate(new Date());
    appState.examDate = addMonthsSafe(base, months);
    saveAppState();
    renderDashboard();
    showToast(`Prüfungsdatum um +${months} Mon. verschoben.`, 'info');
}

function renderRoadmapPhases(startDate, examDate, todayDate) {
    const effectiveStart = startDate > examDate ? todayDate : startDate;
    const totalDuration = examDate - effectiveStart;
    const elapsed = todayDate - effectiveStart;
    const examReached = todayDate >= examDate;
    const progressRatio = examReached ? 1 : (totalDuration > 0 ? Math.min(1, Math.max(0, elapsed / totalDuration)) : 0);

    const phases = [
        { id: 1, title: 'Phase 1: Grundlagen & P2-Aufbau', share: 0.35, desc: 'Technik-Repertoire erlernen & Biomechanik festigen' },
        { id: 2, title: 'Phase 2: Kombis & Nahkampf/Boden', share: 0.35, desc: 'Flüssige Übergänge, Hebel & Befreiungen' },
        { id: 3, title: 'Phase 3: Stress-Integration', share: 0.20, desc: 'Reaktion unter Erschöpfung & Dunkelheit/Augen-Zu' },
        { id: 4, title: 'Phase 4: Feinschliff & Tapering', share: 0.10, desc: 'Prüfungssimulation, Mentale Härte & Erholung' }
    ];

    let cumulative = 0;
    let currentPhaseId = examReached ? 4 : 1;
    const container = document.getElementById('roadmap-phases-container');
    container.innerHTML = '';

    phases.forEach((phase, index) => {
        const phaseStart = cumulative;
        const phaseEnd = index === phases.length - 1 ? 1 : Number((cumulative + phase.share).toFixed(4));
        cumulative = phaseEnd;

        const isPassed = examReached || progressRatio >= phaseEnd;
        const isActive = !examReached && progressRatio >= phaseStart && progressRatio < phaseEnd;
        if (isActive) currentPhaseId = phase.id;

        let dateRangeHtml = '';
        if (totalDuration > 0) {
            const pStartDate = new Date(effectiveStart.getTime() + totalDuration * phaseStart);
            const pEndDate = new Date(effectiveStart.getTime() + totalDuration * phaseEnd);
            dateRangeHtml = `<span class="text-[10px] text-slate-500 font-mono">${formatShortDateDE(pStartDate)} – ${formatShortDateDE(pEndDate)}</span>`;
        }

        const card = document.createElement('div');
        card.className = `p-3.5 rounded-xl border text-xs flex flex-col justify-between space-y-2 transition-all ${
            isActive ? 'bg-amber-500/10 border-amber-500 text-amber-400 font-semibold shadow-md' :
            isPassed ? 'bg-tactical-950 border-emerald-500/40 text-emerald-400/90 opacity-85' :
            'bg-tactical-950 border-slate-800 text-slate-400'
        }`;

        card.innerHTML = `
            <div class="flex items-start justify-between gap-2">
                <span class="font-bold text-slate-200">${phase.title}</span>
                ${isActive ? '<span class="text-[10px] bg-amber-500 text-tactical-950 px-1.5 py-0.5 rounded font-black shrink-0">AKTIV</span>' : ''}
                ${isPassed ? '<i data-lucide="check-circle" class="w-4 h-4 text-emerald-400 shrink-0"></i>' : ''}
            </div>
            <p class="text-[11px] text-slate-400 leading-relaxed">${phase.desc}</p>
            ${dateRangeHtml}
        `;
        container.appendChild(card);
    });

    const phaseBadge = document.getElementById('dash-current-phase-badge');
    if (phaseBadge) {
        phaseBadge.textContent = examReached ? 'Prüfungstag erreicht' : `Phase ${currentPhaseId} Aktiv`;
    }
    refreshIcons();
}

function getISOWeekNumber(date) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const dayNum = d.getDay() || 7;
    d.setDate(d.getDate() + 4 - dayNum);
    const yearStart = new Date(d.getFullYear(), 0, 1);
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

function getCurrentWeekDates() {
    const today = parseLocalDate(formatLocalDate(new Date()));
    const dayOfWeek = today.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + mondayOffset);
    const days = [];
    const shortNames = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
    const scheduleKeys = [1, 2, 3, 4, 5, 6, 0];
    for (let i = 0; i < 7; i++) {
        const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
        days.push({
            label: shortNames[i],
            scheduleKey: scheduleKeys[i],
            dateStr: formatLocalDate(d),
            shortDate: formatShortDateDE(d),
            isToday: d.getTime() === today.getTime(),
            isPast: d.getTime() < today.getTime()
        });
    }
    return days;
}

function renderWeeklyBarometer() {
    const strip = document.getElementById('barometer-days-strip');
    if (!strip) return;

    const today = parseLocalDate(formatLocalDate(new Date()));
    const weekDays = getCurrentWeekDates();
    const weekDateSet = new Set(weekDays.map(d => d.dateStr));
    const logsByDate = {};
    (appState.workoutLogs || []).forEach(log => {
        if (weekDateSet.has(log.date)) {
            logsByDate[log.date] = (logsByDate[log.date] || 0) + 1;
        }
    });

    const plannedCount = weekDays.filter(d => appState.schedule[d.scheduleKey]?.active).length;
    const doneCount = weekDays.reduce((sum, d) => sum + (logsByDate[d.dateStr] || 0), 0);
    const ratio = plannedCount > 0 ? Math.min(100, Math.round((doneCount / plannedCount) * 100)) : (doneCount > 0 ? 100 : 0);

    const weekLabel = document.getElementById('barometer-week-label');
    if (weekLabel) weekLabel.textContent = `(KW ${getISOWeekNumber(today)})`;

    const countBadge = document.getElementById('barometer-count-badge');
    if (countBadge) {
        countBadge.textContent = plannedCount > 0 ? `${doneCount} / ${plannedCount} Einheiten (${ratio}%)` : `${doneCount} Einheiten`;
        countBadge.className = ratio >= 100 && doneCount > 0
            ? 'text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/40'
            : 'text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30';
    }

    const statusText = document.getElementById('barometer-status-text');
    if (statusText) {
        if (plannedCount === 0) {
            statusText.textContent = 'Aktiviere Trainingstage im Wochenplan, um ein Wochenziel zu setzen.';
        } else if (doneCount >= plannedCount) {
            statusText.textContent = 'Wochenziel erreicht! Starke Disziplin – bleib dran.';
        } else if (doneCount > 0) {
            const remaining = plannedCount - doneCount;
            statusText.textContent = `Auf Kurs – noch ${remaining === 1 ? '1 Einheit' : `${remaining} Einheiten`} bis zum Wochenziel.`;
        } else {
            statusText.textContent = 'Starte deine Woche: Absolviere deine erste geplante Einheit.';
        }
    }

    const bar = document.getElementById('barometer-progress-bar');
    if (bar) bar.style.width = `${ratio}%`;

    strip.innerHTML = weekDays.map(day => {
        const isPlanned = Boolean(appState.schedule[day.scheduleKey]?.active);
        const logsToday = logsByDate[day.dateStr] || 0;

        let cardCls = 'bg-tactical-950 border-slate-800/80 text-slate-500';
        let iconHtml = '<span class="text-[10px] text-slate-600">–</span>';
        if (logsToday > 0) {
            cardCls = 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300';
            iconHtml = logsToday > 1
                ? `<span class="text-[11px] font-black text-emerald-400">${logsToday}×</span>`
                : '<i data-lucide="check" class="w-3.5 h-3.5 text-emerald-400"></i>';
        } else if (isPlanned && day.isToday) {
            cardCls = 'bg-amber-500/15 border-amber-500 text-amber-300 shadow-sm';
            iconHtml = '<span class="w-2 h-2 rounded-full bg-amber-400 animate-pulse inline-block"></span>';
        } else if (isPlanned && day.isPast) {
            cardCls = 'bg-red-500/5 border-red-500/30 text-slate-400';
            iconHtml = '<span class="text-[10px] text-red-400/80 font-bold">offen</span>';
        } else if (isPlanned) {
            cardCls = 'bg-tactical-950 border-amber-500/30 text-slate-300';
            iconHtml = '<span class="w-2 h-2 rounded-full bg-amber-500/70 inline-block"></span>';
        }

        const todayRing = day.isToday ? 'ring-1 ring-amber-400/60' : '';
        return `
            <div class="rounded-xl border p-2 flex flex-col items-center justify-between gap-1 text-center ${cardCls} ${todayRing}" title="${day.label} ${day.shortDate}">
                <span class="text-[11px] font-bold">${day.label}</span>
                <div class="h-4 flex items-center justify-center">${iconHtml}</div>
                <span class="text-[9px] font-mono opacity-70 hidden sm:block">${day.shortDate}</span>
            </div>
        `;
    }).join('');

    const undoBtn = document.getElementById('btn-undo-log');
    if (undoBtn) {
        undoBtn.classList.toggle('hidden', !appState.workoutLogs || appState.workoutLogs.length === 0);
    }
    refreshIcons();
}

function quickLogTodayWorkout() {
    const todayKey = new Date().getDay();
    const planned = appState.schedule[todayKey];
    const title = planned && planned.active ? planned.title : 'Freies Training';
    const duration = planned && planned.active ? planned.duration : 30;
    const preset = planned && planned.active ? (SCHEDULE_TYPE_TO_PRESET[planned.type] || 'technik') : 'technik';
    logCompletedWorkout('', { title, duration, preset });
}

function undoLastWorkoutLog() {
    if (!Array.isArray(appState.workoutLogs) || appState.workoutLogs.length === 0) return;
    const removed = appState.workoutLogs.pop();
    if (appState.completedLogsCount > 0) appState.completedLogsCount--;
    saveAppState();
    renderDashboard();
    showToast(`Log vom ${removed.date} rückgängig gemacht.`, 'info');
}

function pickRandomUnique(pool, usedIds) {
    const available = pool.filter(t => !usedIds.has(t.id));
    if (!available.length) return null;
    const picked = available[Math.floor(Math.random() * available.length)];
    usedIds.add(picked.id);
    return picked;
}

function generateSpontanPlan(showFeedback = true) {
    const mode = document.getElementById('spontan-mode-filter')?.value || 'weak';
    const curriculum = appState.techniques.filter(t => t.level !== 'Extra');

    let basePool = curriculum;
    if (mode === 'p2') {
        basePool = curriculum.filter(t => t.level === 'P2');
    } else if (mode === 'solo') {
        basePool = curriculum.filter(t => SOLO_TECHNIQUE_IDS.has(t.id));
    } else if (mode === 'weak') {
        const weak = curriculum.filter(t => t.status < 2);
        basePool = weak.length >= 5 ? weak : curriculum;
    }
    if (!basePool.length) basePool = curriculum;

    const usedIds = new Set();
    const slots = [
        { slotLabel: 'Runde 1 · Warm-up & Basis', filter: t => t.level === 'P1' || t.category === 'striking' },
        { slotLabel: 'Runde 2 · Schläge & Kicks', filter: t => t.category === 'striking' || t.level === 'P1' },
        { slotLabel: 'Runde 3 · Abwehr (Stand)', filter: t => t.category === 'defense' },
        { slotLabel: 'Runde 4 · Messer / Befreiung', filter: t => t.category === 'knife' || t.category === 'release' },
        { slotLabel: 'Runde 5 · Taktik & Finisher', filter: t => t.category === 'tactics' || t.status < 2 }
    ];

    spontanPlan = slots.map((slot, idx) => {
        const picked =
            pickRandomUnique(basePool.filter(slot.filter), usedIds) ||
            pickRandomUnique(basePool, usedIds) ||
            pickRandomUnique(curriculum, usedIds);
        if (!picked) {
            return { round: idx + 1, slotLabel: slot.slotLabel, code: 'P2', name_de: 'Freier Schattenkampf', cue: 'Technisch sauber in Bewegung bleiben.', status: 1 };
        }
        const cue = (picked.notes && picked.notes.trim())
            || (picked.cues && picked.cues.length ? picked.cues.join(' · ') : picked.desc);
        return {
            round: idx + 1,
            id: picked.id,
            slotLabel: slot.slotLabel,
            code: picked.code || picked.level,
            name_de: picked.name_de,
            cue: cue,
            status: picked.status
        };
    });

    renderSpontanPlan();
    if (showFeedback) showToast('Neuer 15-Minuten Spontan-Plan gewürfelt!', 'info');
}

function renderSpontanPlan() {
    const container = document.getElementById('spontan-plan-list');
    if (!container) return;

    const statusDot = ['bg-slate-500', 'bg-amber-400', 'bg-emerald-400'];
    container.innerHTML = spontanPlan.map(item => `
        <div class="bg-tactical-950 border border-slate-800 rounded-xl p-3 flex flex-col justify-between space-y-2">
            <div class="space-y-1">
                <div class="flex items-center justify-between gap-1">
                    <span class="text-[10px] font-bold text-amber-400 uppercase">${escapeHtml(item.slotLabel)}</span>
                    <span class="w-2 h-2 rounded-full ${statusDot[item.status] || statusDot[0]} shrink-0"></span>
                </div>
                <div class="flex items-center gap-1.5">
                    <span class="text-[10px] font-black px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">${escapeHtml(item.code)}</span>
                </div>
                <p class="text-xs font-bold text-slate-100 leading-snug">${escapeHtml(item.name_de)}</p>
            </div>
            <p class="text-[11px] text-slate-400 leading-snug line-clamp-2">${escapeHtml(item.cue)}</p>
        </div>
    `).join('');
}

function startSpontanPlanInTimer() {
    if (!spontanPlan.length) generateSpontanPlan(false);
    if (timerIsRunning) pauseTimer();
    switchTab('timer');
    const roundSel = document.getElementById('timer-round-secs');
    if (roundSel) {
        roundSel.value = '180';
        timerRoundSeconds = 180;
    }
    selectTimerPreset('spontan', false);
    setTimerDurationMinutes(15);
    startTimer();
}

function getNextWorkoutDayIdx() {
    const todayDayIdx = new Date().getDay();
    for (let i = 0; i < 7; i++) {
        const checkIdx = (todayDayIdx + i) % 7;
        if (appState.schedule[checkIdx] && appState.schedule[checkIdx].active) return checkIdx;
    }
    return null;
}

function renderNextWorkoutCard() {
    const todayDayIdx = new Date().getDay();
    const nextIdx = getNextWorkoutDayIdx();
    const found = nextIdx !== null;
    const targetDayIdx = found ? nextIdx : todayDayIdx;

    const dayNames = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
    const workout = found ? appState.schedule[targetDayIdx] : { title: 'Freies Training', duration: 30, time: '18:00', note: 'Allgemeiner P2 Technik-Drill' };

    document.getElementById('next-workout-day-badge').textContent = targetDayIdx === todayDayIdx ? 'Heute' : dayNames[targetDayIdx];
    document.getElementById('next-workout-title').textContent = workout.title;
    document.getElementById('next-workout-desc').textContent = workout.note || 'Regelmässige P2 Wiederholung.';
    document.getElementById('next-workout-time').textContent = `${workout.time} Uhr`;
    document.getElementById('next-workout-duration').textContent = `${workout.duration} Min`;
}

function startWorkoutFromDashboard() {
    const nextIdx = getNextWorkoutDayIdx();
    if (nextIdx !== null) {
        startSpecificWorkout(nextIdx);
        return;
    }
    if (timerIsRunning) pauseTimer();
    switchTab('timer');
    selectTimerPreset('technik');
    setTimerDurationMinutes(30);
    startTimer();
}

function renderExaminerChecklist() {
    const container = document.getElementById('examiner-checklist');
    container.innerHTML = '';

    const doneCount = appState.checklist.filter(item => item.done).length;
    const badge = document.getElementById('checklist-progress-badge');
    if (badge) {
        badge.textContent = `${doneCount} / ${appState.checklist.length}`;
        badge.className = doneCount === appState.checklist.length && appState.checklist.length > 0
            ? 'text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0'
            : 'text-xs font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 shrink-0';
    }

    appState.checklist.forEach((item, idx) => {
        const row = document.createElement('label');
        row.className = `flex items-start space-x-3 p-2.5 rounded-xl border cursor-pointer transition-colors ${
            item.done ? 'bg-emerald-500/10 border-emerald-500/30 text-slate-200' : 'bg-tactical-950 border-slate-800 text-slate-400'
        }`;
        row.innerHTML = `
            <input type="checkbox" ${item.done ? 'checked' : ''} onchange="toggleChecklistItem(${idx})" class="mt-0.5 rounded border-slate-700 text-emerald-500 focus:ring-emerald-500 bg-tactical-800">
            <span class="leading-snug">${escapeHtml(item.label)}</span>
        `;
        container.appendChild(row);
    });
}

function toggleChecklistItem(index) {
    appState.checklist[index].done = !appState.checklist[index].done;
    saveAppState();
    renderExaminerChecklist();
}

/* ----------------------------------------------------
   6. FLEXIBLE WEEKLY PLANNER
---------------------------------------------------- */
function renderWeeklyPlanner() {
    const container = document.getElementById('planner-days-container');
    container.innerHTML = '';

    const dayOrder = [1, 2, 3, 4, 5, 6, 0];
    const dayLabels = { 1: 'Montag', 2: 'Dienstag', 3: 'Mittwoch', 4: 'Donnerstag', 5: 'Freitag', 6: 'Samstag', 0: 'Sonntag' };
    const presetOptions = [
        { value: 'technik', label: 'Technik & Biomechanik' },
        { value: 'kombis', label: 'Kombis & Flow' },
        { value: 'stress', label: 'Stress & Kondition' },
        { value: 'express', label: '10-Min Express' },
        { value: 'spontan', label: '15-Min Spontan-Trainer' },
        { value: 'ikmf', label: 'IKMF Klasse (Technik-Timer)' }
    ];

    dayOrder.forEach(dayKey => {
        const data = appState.schedule[dayKey] || { active: false, title: 'Ruhetag', time: '18:00', duration: 30, type: 'technik', note: '' };
        const currentType = presetOptions.some(o => o.value === data.type) ? data.type : 'technik';

        const card = document.createElement('div');
        card.className = `bg-tactical-950 border rounded-xl p-4 space-y-3 transition-all ${
            data.active ? 'border-amber-500/40 shadow-md' : 'border-slate-800 opacity-75'
        }`;

        card.innerHTML = `
            <div class="flex items-center justify-between">
                <span class="font-bold text-slate-200 text-sm">${dayLabels[dayKey]}</span>
                <label class="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" ${data.active ? 'checked' : ''} onchange="updatePlannerDay(${dayKey}, 'active', this.checked)" class="sr-only peer">
                    <div class="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
                </label>
            </div>

            ${data.active ? `
                <div class="space-y-2.5 text-xs">
                    <div>
                        <label class="text-slate-400 block mb-0.5">Fokus / Einheit Name:</label>
                        <input type="text" value="${escapeHtml(data.title)}" onchange="updatePlannerDay(${dayKey}, 'title', this.value)" class="w-full bg-tactical-900 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500">
                    </div>

                    <div>
                        <label class="text-slate-400 block mb-0.5">Timer-Vorlage:</label>
                        <select onchange="updatePlannerDay(${dayKey}, 'type', this.value)" class="w-full bg-tactical-900 border border-slate-700 rounded-lg p-1.5 text-slate-200 focus:outline-none focus:border-amber-500">
                            ${presetOptions.map(o => `<option value="${o.value}" ${currentType === o.value ? 'selected' : ''}>${o.label}</option>`).join('')}
                        </select>
                    </div>

                    <div class="grid grid-cols-2 gap-2">
                        <div>
                            <label class="text-slate-400 block mb-0.5">Uhrzeit:</label>
                            <input type="time" value="${escapeHtml(data.time)}" onchange="updatePlannerDay(${dayKey}, 'time', this.value)" class="w-full bg-tactical-900 border border-slate-700 rounded-lg p-1.5 text-amber-400 font-bold focus:outline-none">
                        </div>
                        <div>
                            <label class="text-slate-400 block mb-0.5">Dauer (Min):</label>
                            <input type="number" min="5" max="180" step="5" value="${escapeHtml(data.duration)}" onchange="updatePlannerDay(${dayKey}, 'duration', this.value, this)" class="w-full bg-tactical-900 border border-slate-700 rounded-lg p-1.5 text-slate-200 focus:outline-none">
                        </div>
                    </div>

                    <div>
                        <label class="text-slate-400 block mb-0.5">Notiz / IKMF Ziel:</label>
                        <input type="text" value="${escapeHtml(data.note)}" onchange="updatePlannerDay(${dayKey}, 'note', this.value)" placeholder="z.B. Schulter-Rotation beachten..." class="w-full bg-tactical-900 border border-slate-700 rounded-lg p-2 text-slate-400 focus:outline-none focus:border-amber-500">
                    </div>

                    <button type="button" onclick="startSpecificWorkout(${dayKey})" class="w-full mt-1 bg-tactical-800 hover:bg-amber-500 hover:text-tactical-950 border border-amber-500/30 text-amber-400 font-bold py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5">
                        <i data-lucide="play" class="w-3.5 h-3.5"></i> Im Timer starten
                    </button>
                </div>
            ` : `
                <p class="text-xs text-slate-500 italic">Ruhetag / Regeneration eingeplant.</p>
            `}
        `;

        container.appendChild(card);
    });
    refreshIcons();
}

function updatePlannerDay(dayKey, field, value, inputEl) {
    if (!appState.schedule[dayKey]) {
        appState.schedule[dayKey] = JSON.parse(JSON.stringify(DEFAULT_SCHEDULE[dayKey]));
    }
    if (field === 'duration') {
        const parsed = parseInt(value, 10);
        const clamped = Number.isFinite(parsed) ? Math.min(180, Math.max(5, parsed)) : 30;
        appState.schedule[dayKey][field] = clamped;
        if (inputEl) inputEl.value = clamped;
    } else if (field === 'active') {
        appState.schedule[dayKey][field] = Boolean(value);
        if (value && appState.schedule[dayKey].type === 'rest') {
            appState.schedule[dayKey].type = 'technik';
        }
    } else {
        appState.schedule[dayKey][field] = value;
    }

    saveAppState();
    if (field === 'active') renderWeeklyPlanner();
    renderDashboard();
}

function resetWeeklyPlanner() {
    appState.schedule = JSON.parse(JSON.stringify(DEFAULT_SCHEDULE));
    saveAppState();
    renderWeeklyPlanner();
    renderDashboard();
    showToast('Wochenplan auf Standard zurückgesetzt.', 'info');
}

function setTimerDurationMinutes(mins) {
    const minsSel = document.getElementById('timer-total-mins');
    if (!minsSel) return;
    const value = String(Math.min(180, Math.max(5, parseInt(mins, 10) || 30)));
    if (![...minsSel.options].some(o => o.value === value)) {
        const opt = document.createElement('option');
        opt.value = value;
        opt.textContent = `${value} Minuten`;
        minsSel.appendChild(opt);
        [...minsSel.options]
            .sort((a, b) => Number(a.value) - Number(b.value))
            .forEach(o => minsSel.appendChild(o));
    }
    minsSel.value = value;
    onTimerDurationChange();
}

const SCHEDULE_TYPE_TO_PRESET = { technik: 'technik', kombis: 'kombis', stress: 'stress', express: 'express', spontan: 'spontan', ikmf: 'technik', rest: 'technik' };

function startSpecificWorkout(dayKey) {
    const workout = appState.schedule[dayKey];
    if (timerIsRunning) pauseTimer();
    switchTab('timer');
    if (workout) {
        selectTimerPreset(SCHEDULE_TYPE_TO_PRESET[workout.type] || 'technik', false);
        setTimerDurationMinutes(workout.duration || 30);
    }
    startTimer();
}

/* ----------------------------------------------------
   7. INTERACTIVE WALL-CLOCK INTERVAL TIMER
---------------------------------------------------- */
function updateTimerPhaseBadge(state) {
    const badge = document.getElementById('timer-phase-badge');
    if (!badge) return;
    const styles = {
        ready: { text: 'Bereit', cls: 'px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold uppercase' },
        running: { text: 'Läuft', cls: 'px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold uppercase animate-pulse' },
        paused: { text: 'Pausiert', cls: 'px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/40 font-bold uppercase' },
        done: { text: 'Beendet', cls: 'px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold uppercase' }
    };
    const cfg = styles[state] || styles.ready;
    badge.textContent = cfg.text;
    badge.className = cfg.cls;
}

function selectTimerPreset(presetKey, autoAdjustDuration = true) {
    currentTimerPreset = presetKey;
    document.querySelectorAll('.timer-preset-btn').forEach(btn => {
        btn.className = 'timer-preset-btn p-3 rounded-xl border border-slate-700 bg-tactical-800 text-slate-300 text-left text-xs font-bold hover:border-slate-500 transition-all';
    });
    const activeBtn = document.getElementById(`preset-${presetKey}`);
    if (activeBtn) {
        activeBtn.className = 'timer-preset-btn p-3 rounded-xl border border-amber-500 bg-amber-500/10 text-amber-400 text-left text-xs font-bold transition-all';
    }

    if (autoAdjustDuration && presetKey === 'express' && !timerIsRunning) {
        const roundSel = document.getElementById('timer-round-secs');
        if (roundSel) { roundSel.value = '120'; timerRoundSeconds = 120; }
        setTimerDurationMinutes(10);
        return;
    }

    if (autoAdjustDuration && presetKey === 'spontan' && !timerIsRunning) {
        if (!spontanPlan.length) generateSpontanPlan(false);
        const roundSel = document.getElementById('timer-round-secs');
        if (roundSel) { roundSel.value = '180'; timerRoundSeconds = 180; }
        setTimerDurationMinutes(15);
        return;
    }

    const elapsed = Math.max(0, timerTotalTime - timerTimeLeft);
    const currentRoundIdx = Math.floor(elapsed / timerRoundSeconds);
    updateTimerCueDisplay(currentRoundIdx);
}

function onTimerDurationChange() {
    if (timerIsRunning) pauseTimer();
    const mins = parseInt(document.getElementById('timer-total-mins').value, 10) || 30;
    timerTotalTime = mins * 60;
    timerTimeLeft = timerTotalTime;
    timerEndTimestamp = null;
    lastProcessedSecond = null;
    updateTimerPhaseBadge('ready');
    updateTimerDisplayUI();
}

function onTimerRoundLengthChange() {
    const secs = parseInt(document.getElementById('timer-round-secs')?.value, 10);
    timerRoundSeconds = Number.isFinite(secs) && secs >= 30 ? secs : 180;
    updateTimerDisplayUI();
}

function startTimer() {
    if (timerIsRunning) return;
    getAudioContext();
    if (timerTimeLeft <= 0) onTimerDurationChange();

    timerIsRunning = true;
    timerEndTimestamp = Date.now() + (timerTimeLeft * 1000);
    lastProcessedSecond = timerTimeLeft;

    requestWakeLock();
    updateTimerPhaseBadge('running');

    document.getElementById('btn-timer-start').disabled = true;
    document.getElementById('btn-timer-start').classList.add('opacity-50');
    document.getElementById('btn-timer-pause').disabled = false;
    document.getElementById('btn-timer-pause').classList.remove('opacity-50');

    playGongSound();

    timerInterval = setInterval(() => {
        if (!timerIsRunning || timerEndTimestamp === null) return;
        const remaining = Math.max(0, Math.ceil((timerEndTimestamp - Date.now()) / 1000));
        if (remaining === lastProcessedSecond) return;

        const prevElapsed = Math.max(0, timerTotalTime - lastProcessedSecond);
        lastProcessedSecond = remaining;
        timerTimeLeft = remaining;
        updateTimerDisplayUI();

        if (remaining > 0) {
            const elapsed = timerTotalTime - remaining;
            const crossedRound = Math.floor(elapsed / timerRoundSeconds) > Math.floor(prevElapsed / timerRoundSeconds);
            const secsToRoundEnd = timerRoundSeconds - (elapsed % timerRoundSeconds);
            if (crossedRound) {
                playGongSound();
            } else if ((secsToRoundEnd <= 3 && remaining > 3) || remaining <= 3) {
                playBeep(440, 0.1);
            }
        } else {
            finishTimerSession();
        }
    }, 250);
}

function finishTimerSession() {
    timerIsRunning = false;
    timerEndTimestamp = null;
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = null;
    releaseWakeLock();

    document.getElementById('btn-timer-start').disabled = false;
    document.getElementById('btn-timer-start').classList.remove('opacity-50');
    document.getElementById('btn-timer-pause').disabled = true;
    document.getElementById('btn-timer-pause').classList.add('opacity-50');

    updateTimerPhaseBadge('done');
    playGongSound();
    logCompletedWorkout('Trainingseinheit beendet! Starke Leistung.');
}

function pauseTimer() {
    const wasRunning = timerIsRunning;
    if (timerIsRunning && timerEndTimestamp !== null) {
        timerTimeLeft = Math.max(0, Math.ceil((timerEndTimestamp - Date.now()) / 1000));
    }
    timerIsRunning = false;
    timerEndTimestamp = null;
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = null;
    releaseWakeLock();

    document.getElementById('btn-timer-start').disabled = false;
    document.getElementById('btn-timer-start').classList.remove('opacity-50');
    document.getElementById('btn-timer-pause').disabled = true;
    document.getElementById('btn-timer-pause').classList.add('opacity-50');

    if (wasRunning && timerTimeLeft > 0) updateTimerPhaseBadge('paused');
}

function resetTimer() {
    pauseTimer();
    onTimerDurationChange();
}

function toggleTimerMute() {
    timerMuted = !timerMuted;
    const iconWrap = document.getElementById('icon-timer-mute-wrap');
    const text = document.getElementById('text-timer-mute');

    if (iconWrap) {
        iconWrap.className = timerMuted ? 'inline-flex text-slate-500' : 'inline-flex text-emerald-400';
        iconWrap.innerHTML = `<i data-lucide="${timerMuted ? 'volume-x' : 'volume-2'}" class="w-4 h-4"></i>`;
        refreshIcons();
    }
    if (text) text.textContent = timerMuted ? 'Stumm' : 'Ton an';
}

function updateTimerDisplayUI() {
    const mins = Math.floor(timerTimeLeft / 60);
    const secs = timerTimeLeft % 60;
    document.getElementById('timer-display').textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const percent = timerTotalTime > 0 ? ((timerTotalTime - timerTimeLeft) / timerTotalTime) * 100 : 0;
    document.getElementById('timer-progress-bar').style.width = `${Math.min(100, Math.max(0, percent))}%`;

    const totalRounds = Math.max(1, Math.ceil(timerTotalTime / timerRoundSeconds));
    const currentRound = Math.min(totalRounds, Math.floor(Math.max(0, timerTotalTime - timerTimeLeft) / timerRoundSeconds) + 1);
    document.getElementById('timer-round-info').textContent = `Runde ${currentRound} / ${totalRounds}`;

    updateTimerCueDisplay(currentRound - 1);
}

function updateTimerCueDisplay(roundIdx) {
    let cues;
    if (currentTimerPreset === 'spontan') {
        if (!spontanPlan.length) generateSpontanPlan(false);
        cues = spontanPlan.map(item => ({
            title: `${item.code ? item.code + ' – ' : ''}${item.name_de}`,
            cue: item.cue
        }));
    } else {
        cues = TIMER_CUES[currentTimerPreset] || TIMER_CUES['technik'];
    }
    const item = cues[roundIdx % cues.length];

    document.getElementById('timer-exercise-title').textContent = item.title;
    document.getElementById('timer-exercise-cue').textContent = `Tipp: ${item.cue}`;
}

function logCompletedWorkout(prefix, meta = {}) {
    const durationMins = Number.isFinite(parseInt(meta.duration, 10))
        ? parseInt(meta.duration, 10)
        : Math.max(1, Math.round(timerTotalTime / 60));
    const presetNames = {
        technik: 'Technik & Biomechanik',
        kombis: 'Kombis & Flow',
        stress: 'Stress & Kondition',
        express: '10-Min Express',
        spontan: '15-Min Spontan-Trainer'
    };
    const presetKey = meta.preset || currentTimerPreset || 'technik';
    const title = meta.title || presetNames[presetKey] || 'Trainingseinheit';

    if (!Array.isArray(appState.workoutLogs)) appState.workoutLogs = [];
    appState.workoutLogs.push({
        id: 'log_' + Date.now(),
        date: formatLocalDate(new Date()),
        title: title,
        duration: durationMins,
        preset: presetKey
    });
    appState.completedLogsCount++;
    saveAppState();
    renderDashboard();
    const intro = (typeof prefix === 'string' && prefix) ? `${prefix} ` : '';
    showToast(`${intro}Einheit geloggt! Gesamt: ${appState.completedLogsCount}`, 'success');
}

/* ----------------------------------------------------
   8. IKMF TECHNIK-KATALOG, STEP GUIDES & VIDEOS
---------------------------------------------------- */
function debouncedRenderCatalog() {
    if (catalogSearchDebounce) clearTimeout(catalogSearchDebounce);
    catalogSearchDebounce = setTimeout(() => renderTechniqueCatalog(), 120);
}

function resetCatalogFilters() {
    const searchEl = document.getElementById('catalog-search');
    const catEl = document.getElementById('catalog-category-filter');
    const statusEl = document.getElementById('catalog-status-filter');
    if (searchEl) searchEl.value = '';
    if (catEl) catEl.value = 'all';
    if (statusEl) statusEl.value = 'all';
    renderTechniqueCatalog();
}

function toggleVisualStepGuide(techId) {
    if (expandedStepGuides.has(techId)) expandedStepGuides.delete(techId);
    else expandedStepGuides.add(techId);
    renderTechniqueCatalog();
}

function renderTechniqueCatalog() {
    const container = document.getElementById('catalog-cards-container');
    container.innerHTML = '';

    const searchTerm = (document.getElementById('catalog-search')?.value || '').trim().toLowerCase();
    const catFilter = document.getElementById('catalog-category-filter')?.value || 'all';
    const statusFilter = document.getElementById('catalog-status-filter')?.value || 'all';

    const filtered = appState.techniques.filter(t => {
        const haystack = [t.code, t.name_de, t.name_en, t.desc, t.notes].map(v => String(v || '').toLowerCase());
        const matchesSearch = !searchTerm || haystack.some(v => v.includes(searchTerm));
        let matchesCat;
        if (catFilter === 'all') matchesCat = true;
        else if (catFilter === 'p1') matchesCat = t.level === 'P1';
        else if (catFilter === 'extra') matchesCat = t.level === 'Extra';
        else matchesCat = t.level === 'P2' && t.category === catFilter;
        const matchesStatus = statusFilter === 'all' || String(t.status) === statusFilter;
        return matchesSearch && matchesCat && matchesStatus;
    });

    const sortRank = t => {
        const idx = DEFAULT_TECHNIQUE_IDS.indexOf(t.id);
        if (idx >= 0) return idx;
        return t.level === 'Extra' ? 2000 : 1000;
    };
    filtered.sort((a, b) => sortRank(a) - sortRank(b));

    const summaryEl = document.getElementById('catalog-summary');
    if (summaryEl) {
        const masteredInView = filtered.filter(t => t.status === 2).length;
        const inWorkInView = filtered.filter(t => t.status === 1).length;
        const hasActiveFilters = Boolean(searchTerm) || catFilter !== 'all' || statusFilter !== 'all';
        summaryEl.innerHTML = `
            <span>
                <strong class="text-slate-200">${filtered.length}</strong> von ${appState.techniques.length} Techniken
                · <span class="text-emerald-400">${masteredInView} sicher</span>
                · <span class="text-amber-400">${inWorkInView} in Arbeit</span>
            </span>
            ${hasActiveFilters ? '<button type="button" onclick="resetCatalogFilters()" class="text-amber-400 hover:text-amber-300 underline font-semibold">Filter zurücksetzen</button>' : ''}
        `;
    }

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="col-span-1 md:col-span-2 bg-tactical-950 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
                <p class="text-sm font-semibold text-slate-300">Keine Techniken für diese Filter gefunden.</p>
                <button type="button" onclick="resetCatalogFilters()" class="px-3.5 py-2 rounded-xl bg-tactical-800 hover:bg-slate-700 border border-slate-700 text-amber-400 text-xs font-bold transition-colors">
                    Filter zurücksetzen
                </button>
            </div>
        `;
        return;
    }

    const statusBadges = [
        { label: 'Nicht geübt', class: 'bg-slate-800 text-slate-400 border-slate-700' },
        { label: 'In Arbeit', class: 'bg-amber-500/10 text-amber-400 border-amber-500/30' },
        { label: 'Prüfungssicher', class: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' }
    ];

    const frag = document.createDocumentFragment();
    filtered.forEach(tech => {
        const card = document.createElement('div');
        card.className = `bg-tactical-950 border rounded-2xl p-4 sm:p-5 space-y-3 flex flex-col justify-between transition-all ${
            tech.status === 2 ? 'border-emerald-500/40 shadow-sm' :
            tech.status === 1 ? 'border-amber-500/40' :
            'border-slate-800'
        }`;

        const badge = statusBadges[tech.status] || statusBadges[0];
        const localClips = typeof getLocalClipsForTech === 'function' ? getLocalClipsForTech(tech.id) : [];
        const videos = Array.isArray(tech.videos) ? tech.videos : [];
        const hasOwnFootage = localClips.length > 0 || videos.length > 0;
        const showStepsOpen = expandedStepGuides.has(tech.id) || !hasOwnFootage;
        const steps = getVisualStepsForTechnique(tech);

        const localClipRows = localClips.map(c => {
            const markerBadge = c.markers && c.markers.length ? ` · ${c.markers.length} Marker` : '';
            return `
                <div class="flex items-center justify-between gap-2 bg-tactical-900/90 border border-emerald-500/25 rounded-lg px-2.5 py-1.5">
                    <button type="button" onclick="openLocalVideoStudio('${escapeHtml(c.id)}')" class="text-emerald-300 hover:text-emerald-200 flex items-center gap-1.5 font-semibold min-w-0 text-left">
                        <i data-lucide="film" class="w-4 h-4 text-emerald-400 shrink-0"></i>
                        <span class="truncate">${escapeHtml(c.title)} <span class="text-slate-500 font-normal">(${formatFileSizeMB(c.size)}${markerBadge})</span></span>
                    </button>
                    <button type="button" aria-label="Lokalen Clip löschen" onclick="deleteLocalVideoClip('${escapeHtml(c.id)}')" title="Lokalen Clip löschen" class="text-slate-500 hover:text-red-400 px-1">✕</button>
                </div>`;
        }).join('');

        const refRows = (REFERENCE_VIDEOS[tech.id] || []).map(v => {
            const href = safeUrl(v.url);
            if (!href) return '';
            const ytId = extractYouTubeId(href);
            if (ytId) {
                return `
                    <button type="button" data-ytid="${escapeHtml(ytId)}" data-start="0" data-title="${escapeHtml(v.title)}" data-sub="${escapeHtml((tech.code ? tech.code + ' – ' : '') + tech.name_de)}" data-url="${escapeHtml(href)}" onclick="openVideoPlayerModal(this.dataset.ytid, Number(this.dataset.start), this.dataset.title, this.dataset.sub, this.dataset.url)" class="text-sky-300 hover:text-sky-200 flex items-center gap-1.5 min-w-0 text-left w-full">
                        <i data-lucide="play-circle" class="w-4 h-4 text-sky-400 shrink-0"></i>
                        <span class="truncate">${escapeHtml(v.title)}${v.channel ? ` <span class="text-slate-500">· ${escapeHtml(v.channel)}</span>` : ''}</span>
                    </button>`;
            }
            return `
                <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="text-sky-300 hover:text-sky-200 flex items-center gap-1.5 min-w-0">
                    <i data-lucide="play-circle" class="w-4 h-4 text-sky-400 shrink-0"></i>
                    <span class="truncate">${escapeHtml(v.title)}${v.channel ? ` <span class="text-slate-500">· ${escapeHtml(v.channel)}</span>` : ''}</span>
                </a>`;
        }).join('');

        const videoRows = videos.map((v, idx) => {
            const href = buildVideoLink(v);
            if (!href) return '';
            const label = v.label || (isYouTubeUrl(v.url) ? 'YouTube-Video' : 'Video');
            const startText = v.start ? ` · ab ${formatStartTime(v.start)}` : '';
            const ytId = extractYouTubeId(v.url);
            const triggerHtml = ytId
                ? `<button type="button" data-ytid="${escapeHtml(ytId)}" data-start="${Number(v.start) || 0}" data-title="${escapeHtml(label)}" data-sub="${escapeHtml((tech.code ? tech.code + ' – ' : '') + tech.name_de)}" data-url="${escapeHtml(href)}" onclick="openVideoPlayerModal(this.dataset.ytid, Number(this.dataset.start), this.dataset.title, this.dataset.sub, this.dataset.url)" class="text-amber-400 hover:text-amber-300 flex items-center gap-1.5 font-semibold min-w-0 text-left">
                        <i data-lucide="play-circle" class="w-4 h-4 text-red-500 shrink-0"></i>
                        <span class="truncate">${escapeHtml(label)}${startText}</span>
                    </button>`
                : `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="text-amber-400 hover:text-amber-300 flex items-center gap-1.5 font-semibold min-w-0">
                        <i data-lucide="play-circle" class="w-4 h-4 text-red-500 shrink-0"></i>
                        <span class="truncate">${escapeHtml(label)}${startText}</span>
                    </a>`;
            return `
                <div class="flex items-center justify-between gap-2">
                    ${triggerHtml}
                    <button type="button" aria-label="Video entfernen" data-id="${escapeHtml(tech.id)}" data-idx="${idx}" onclick="removeTechniqueVideo(this.dataset.id, Number(this.dataset.idx))" title="Video entfernen" class="text-slate-500 hover:text-red-400 px-1">✕</button>
                </div>`;
        }).join('');

        const stepsHtml = steps.length ? `
            <div class="bg-tactical-900/90 border border-slate-800 rounded-xl p-2.5 space-y-2">
                <button type="button" onclick="toggleVisualStepGuide('${escapeHtml(tech.id)}')" class="w-full flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-amber-400">
                    <span class="flex items-center gap-1.5"><i data-lucide="layers" class="w-3.5 h-3.5"></i> Schritt-für-Schritt Guide (${steps.length} Phasen · Lernhilfe)</span>
                    <span class="text-slate-400">${showStepsOpen ? '▾' : '▸'}</span>
                </button>
                ${showStepsOpen ? `
                    <div class="grid grid-cols-2 gap-1.5 pt-1">
                        ${steps.map(s => `
                            <div class="bg-tactical-950 border border-slate-800/90 rounded-lg p-2 space-y-0.5">
                                <span class="text-[10px] font-bold text-amber-400 block">${escapeHtml(s.phase)}</span>
                                <p class="text-[11px] text-slate-300 leading-snug">${escapeHtml(s.text)}</p>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        ` : '';

        card.innerHTML = `
            <div class="space-y-2.5">
                <div class="flex items-start justify-between gap-2">
                    <div>
                        <div class="flex flex-wrap items-center gap-1.5">
                            <span class="text-[10px] font-black px-2 py-0.5 rounded ${tech.level === 'P2' ? 'bg-amber-500 text-tactical-950' : tech.level === 'Extra' ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40' : 'bg-slate-700 text-slate-200'}">
                                ${escapeHtml(tech.code || tech.level)}
                            </span>
                            ${SOLO_TECHNIQUE_IDS.has(tech.id) ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">Solo übbar</span>' : ''}
                            ${tech.level === 'Extra' ? '<span class="text-[10px] text-violet-300/80">nicht im P1/P2-Lehrplan</span>' : ''}
                        </div>
                        <h3 class="font-bold text-slate-100 text-sm sm:text-base mt-1.5 leading-snug">${escapeHtml(tech.name_de)}</h3>
                        <p class="text-[11px] text-slate-500 italic font-mono">${escapeHtml(tech.name_en)}</p>
                    </div>
                    <button type="button" data-id="${escapeHtml(tech.id)}" onclick="cycleTechniqueStatus(this.dataset.id)" class="text-xs px-2.5 py-1 rounded-lg border font-semibold transition-colors shrink-0 ${badge.class}">
                        ${badge.label}
                    </button>
                </div>

                <p class="text-xs text-slate-300 leading-relaxed">${escapeHtml(tech.desc)}</p>

                ${stepsHtml}

                <div>
                    <textarea data-id="${escapeHtml(tech.id)}" oninput="scheduleTechniqueNoteSave(this.dataset.id, this.value)" onchange="updateTechniqueNote(this.dataset.id, this.value)" rows="2" placeholder="Persönliche Notizen (z.B. Trainer Feedback)..." class="w-full bg-tactical-900 text-xs text-slate-300 border border-slate-800 rounded-lg p-2 focus:outline-none focus:border-amber-500">${escapeHtml(tech.notes)}</textarea>
                </div>
            </div>

            ${localClipRows ? `
                <div class="pt-2 border-t border-slate-900 text-xs space-y-1.5">
                    <span class="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">Eigene Offline-Clips (Video-Studio · Zeitlupe & Marker)</span>
                    ${localClipRows}
                </div>` : ''}
            ${videoRows ? `
                <div class="pt-2 border-t border-slate-900 text-xs space-y-1.5">
                    <span class="text-[10px] font-bold text-amber-500 uppercase tracking-wider block">Meine Video-Links</span>
                    ${videoRows}
                </div>` : ''}
            ${refRows ? `
                <div class="pt-2 border-t border-slate-900 text-xs space-y-1.5">
                    <span class="text-[10px] font-bold text-sky-400 uppercase tracking-wider block">Fremdvideos (nicht offiziell IKMF – kann abweichen)</span>
                    ${refRows}
                </div>` : ''}

            <div class="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-900 text-xs">
                <div class="flex flex-wrap items-center gap-3">
                    <button type="button" data-id="${escapeHtml(tech.id)}" onclick="triggerLocalVideoUpload(this.dataset.id)" class="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1" title="Mit Handy aufnehmen oder aus Galerie lokal speichern">
                        <i data-lucide="video" class="w-3.5 h-3.5"></i> Clip aufnehmen / laden
                    </button>
                    <button type="button" data-id="${escapeHtml(tech.id)}" onclick="openVideoModal(this.dataset.id)" class="text-slate-400 hover:text-amber-400 font-semibold flex items-center gap-1">
                        <i data-lucide="link" class="w-3.5 h-3.5"></i> Link
                    </button>
                    <button type="button" data-id="${escapeHtml(tech.id)}" onclick="openAiCoachForTechnique(this.dataset.id)" class="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1">
                        <i data-lucide="sparkles" class="w-3.5 h-3.5"></i> Coach
                    </button>
                </div>
                ${DEFAULT_TECHNIQUE_IDS.includes(tech.id) ? '' : `
                    <button type="button" data-id="${escapeHtml(tech.id)}" onclick="deleteTechnique(this.dataset.id)" class="text-slate-500 hover:text-red-400 font-semibold">Löschen</button>
                `}
            </div>
        `;

        frag.appendChild(card);
    });

    container.appendChild(frag);
    refreshIcons();
}

function cycleTechniqueStatus(techId) {
    const tech = appState.techniques.find(t => t.id === techId);
    if (tech) {
        tech.status = (tech.status + 1) % 3;
        saveAppState();
        renderTechniqueCatalog();
        renderDashboard();
    }
}

/* ---------- Video Links & YouTube Embed Modal ---------- */
function parseStartTime(text) {
    const s = String(text || '').trim();
    if (!s) return 0;
    const parts = s.split(':').map(p => parseInt(p, 10));
    if (parts.some(p => isNaN(p) || p < 0)) return 0;
    return parts.reduce((total, p) => total * 60 + p, 0);
}

function formatStartTime(secs) {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    const mmss = `${m}:${String(s).padStart(2, '0')}`;
    return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : mmss;
}

function isYouTubeUrl(url) {
    try {
        const host = new URL(url).hostname.replace(/^www\.|^m\./, '');
        return host === 'youtube.com' || host === 'youtu.be';
    } catch (e) { return false; }
}

function extractYouTubeId(url) {
    try {
        const u = new URL(safeUrl(url));
        const host = u.hostname.replace(/^www\.|^m\./, '');
        if (host === 'youtu.be') {
            const id = u.pathname.replace(/^\//, '').split('/')[0];
            return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : '';
        }
        if (host === 'youtube.com') {
            const v = u.searchParams.get('v');
            if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
            const match = /\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})/.exec(u.pathname);
            if (match) return match[1];
        }
    } catch (e) {}
    return '';
}

function openVideoPlayerModal(ytId, startSecs, title, subtitle, externalUrl) {
    if (!ytId) return;
    const start = Number.isFinite(Number(startSecs)) && Number(startSecs) > 0 ? Math.floor(Number(startSecs)) : 0;
    const embedUrl = `https://www.youtube.com/embed/${encodeURIComponent(ytId)}?rel=0&autoplay=1${start ? `&start=${start}` : ''}`;
    const fallbackUrl = safeUrl(externalUrl) || `https://www.youtube.com/watch?v=${encodeURIComponent(ytId)}${start ? `&t=${start}s` : ''}`;

    document.getElementById('video-player-title').textContent = title || 'Fokus-Video';
    document.getElementById('video-player-subtitle').textContent = subtitle || '';
    document.getElementById('video-player-time-info').textContent = start ? `Startet direkt bei ${formatStartTime(start)}` : 'Direktwiedergabe im Fokus-Player';
    document.getElementById('video-player-external').href = fallbackUrl;
    document.getElementById('video-player-iframe').src = embedUrl;
    document.getElementById('video-player-modal').classList.remove('hidden');
    refreshIcons();
}

function closeVideoPlayerModal() {
    const iframe = document.getElementById('video-player-iframe');
    if (iframe) iframe.src = '';
    const modal = document.getElementById('video-player-modal');
    if (modal) modal.classList.add('hidden');
}

function buildVideoLink(video) {
    const url = safeUrl(video && video.url);
    if (!url) return '';
    if (!video.start || !isYouTubeUrl(url)) return url;
    const u = new URL(url);
    u.searchParams.set('t', `${video.start}s`);
    return u.toString();
}

function openVideoModal(techId) {
    const tech = appState.techniques.find(t => t.id === techId);
    if (!tech) return;
    document.getElementById('video-tech-id').value = techId;
    document.getElementById('video-modal-tech').textContent = `${tech.code ? tech.code + ' – ' : ''}${tech.name_de}`;
    document.getElementById('video-url').value = '';
    document.getElementById('video-start').value = '';
    document.getElementById('video-label').value = '';
    document.getElementById('video-modal').classList.remove('hidden');
}

function closeVideoModal() {
    document.getElementById('video-modal').classList.add('hidden');
}

function handleSaveTechniqueVideo(e) {
    e.preventDefault();
    const tech = appState.techniques.find(t => t.id === document.getElementById('video-tech-id').value);
    const url = safeUrl(document.getElementById('video-url').value);
    if (!tech) return;
    if (!url) {
        showToast('Bitte einen Link angeben, der mit http:// oder https:// beginnt.', 'error');
        return;
    }
    if (!Array.isArray(tech.videos)) tech.videos = [];
    tech.videos.push({
        url: url,
        label: document.getElementById('video-label').value.trim(),
        start: parseStartTime(document.getElementById('video-start').value)
    });
    saveAppState();
    closeVideoModal();
    renderTechniqueCatalog();
    showToast('Video-Link gespeichert.', 'success');
}

function removeTechniqueVideo(techId, idx) {
    const tech = appState.techniques.find(t => t.id === techId);
    if (!tech || !Array.isArray(tech.videos) || !tech.videos[idx]) return;
    if (!confirm('Diesen Video-Link aus der Technik entfernen?')) return;
    tech.videos.splice(idx, 1);
    saveAppState();
    renderTechniqueCatalog();
    showToast('Video-Link entfernt.', 'info');
}

function deleteTechnique(techId) {
    if (DEFAULT_TECHNIQUE_IDS.includes(techId)) return;
    const tech = appState.techniques.find(t => t.id === techId);
    if (!tech) return;
    if (!confirm(`"${tech.name_de}" wirklich löschen? Status und Notizen gehen verloren.`)) return;
    appState.techniques = appState.techniques.filter(t => t.id !== techId);
    saveAppState();
    renderTechniqueCatalog();
    renderDashboard();
    showToast('Technik gelöscht.', 'info');
}

function scheduleTechniqueNoteSave(techId, text) {
    if (noteSaveTimers[techId]) clearTimeout(noteSaveTimers[techId]);
    noteSaveTimers[techId] = setTimeout(() => {
        updateTechniqueNote(techId, text);
        delete noteSaveTimers[techId];
    }, 300);
}

function updateTechniqueNote(techId, text) {
    if (noteSaveTimers[techId]) {
        clearTimeout(noteSaveTimers[techId]);
        delete noteSaveTimers[techId];
    }
    const tech = appState.techniques.find(t => t.id === techId);
    if (tech && tech.notes !== text) {
        tech.notes = text;
        saveAppState();
    }
}

function openAddTechniqueModal() {
    const form = document.getElementById('custom-tech-form');
    if (form) form.reset();
    document.getElementById('tech-modal').classList.remove('hidden');
    setTimeout(() => document.getElementById('custom-tech-name')?.focus(), 50);
}

function closeAddTechniqueModal() {
    document.getElementById('tech-modal').classList.add('hidden');
}

function handleSaveCustomTechnique(e) {
    e.preventDefault();
    const name = document.getElementById('custom-tech-name').value.trim();
    if (!name) {
        showToast('Bitte einen Technik-Namen eingeben.', 'error');
        return;
    }
    const level = document.getElementById('custom-tech-level').value;
    const category = document.getElementById('custom-tech-category').value;
    const desc = document.getElementById('custom-tech-desc').value.trim();
    const ytRaw = document.getElementById('custom-tech-yt').value.trim();
    const ytSafe = safeUrl(ytRaw);
    if (ytRaw && !ytSafe) {
        showToast('Video-Link muss mit http:// oder https:// beginnen.', 'error');
        return;
    }

    const newTech = {
        id: 'custom_' + Date.now(),
        code: '',
        level: level,
        category: category,
        name_de: name,
        name_en: name,
        desc: desc || 'Eigene Übung aus dem Training.',
        cues: ['Saubere Ausführung beachten'],
        youtube: '',
        videos: ytSafe ? [{ url: ytSafe, label: '', start: 0 }] : [],
        status: 1,
        notes: ''
    };

    appState.techniques.push(newTech);
    saveAppState();
    closeAddTechniqueModal();
    renderTechniqueCatalog();
    renderDashboard();
    showToast(`"${name}" zum Katalog hinzugefügt.`, 'success');
}

/* ----------------------------------------------------
   9. AUGEN-ZU STRESS-DRILL GENERATOR
---------------------------------------------------- */
function getDrillAttackPool() {
    const cat = document.getElementById('drill-category-setting')?.value || 'all';
    if (cat === 'all') return DRILL_ATTACKS;
    const pool = DRILL_ATTACKS.filter(a => a.cats.includes(cat));
    return pool.length ? pool : DRILL_ATTACKS;
}

function toggleDrillMute() {
    drillMuted = !drillMuted;
    const iconWrap = document.getElementById('icon-drill-mute-wrap');
    const text = document.getElementById('text-drill-mute');

    if (drillMuted && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    if (iconWrap) {
        iconWrap.className = drillMuted ? 'inline-flex text-slate-500' : 'inline-flex text-emerald-400';
        iconWrap.innerHTML = `<i data-lucide="${drillMuted ? 'volume-x' : 'volume-2'}" class="w-3.5 h-3.5"></i>`;
        refreshIcons();
    }
    if (text) text.textContent = drillMuted ? 'Stumm' : 'Audio an';
}

function speakText(text) {
    if (drillMuted || !('speechSynthesis' in window)) return;
    try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'de-DE';
        utter.rate = 1.1;
        utter.pitch = 1.0;
        const voices = window.speechSynthesis.getVoices();
        const deVoice = voices.find(v => /^de(-|_|$)/i.test(v.lang));
        if (deVoice) utter.voice = deVoice;
        window.speechSynthesis.speak(utter);
    } catch (e) {}
}

function startStressDrill() {
    if (drillIsRunning) return;
    getAudioContext();
    drillIsRunning = true;
    drillCallCount = 0;
    lastDrillAttackName = '';
    const counterEl = document.getElementById('drill-call-counter');
    if (counterEl) counterEl.textContent = 'Aufrufe: 0';

    requestWakeLock();

    document.getElementById('btn-drill-start').disabled = true;
    document.getElementById('btn-drill-start').classList.add('opacity-50');
    document.getElementById('btn-drill-stop').disabled = false;
    document.getElementById('btn-drill-stop').classList.remove('opacity-50');

    document.getElementById('drill-status-text').textContent = 'DRILL LÄUFT - AUGEN SCHLIESSEN!';
    document.getElementById('drill-status-text').className = 'text-xs font-bold tracking-widest text-emerald-400 uppercase animate-pulse pt-4';

    speakText('Stress Drill gestartet. Augen schliessen!');
    scheduleNextDrillAttack();
}

function scheduleNextDrillAttack() {
    if (!drillIsRunning) return;

    const intervalRange = document.getElementById('drill-interval-setting').value || '3-7';
    const [minSec, maxSec] = intervalRange.split('-').map(Number);
    const delayMs = (Math.floor(Math.random() * (maxSec - minSec + 1)) + minSec) * 1000;

    drillIntervalTimeout = setTimeout(() => {
        if (!drillIsRunning) return;

        const pool = getDrillAttackPool();
        const candidates = pool.length > 1 ? pool.filter(a => a.name !== lastDrillAttackName) : pool;
        const attack = candidates[Math.floor(Math.random() * candidates.length)];
        lastDrillAttackName = attack.name;
        drillCallCount++;

        document.getElementById('drill-attack-display').textContent = attack.name;
        document.getElementById('drill-cue-display').textContent = attack.cue;
        const counterEl = document.getElementById('drill-call-counter');
        if (counterEl) counterEl.textContent = `Aufrufe: ${drillCallCount}`;

        if (!drillMuted) {
            playBeep(880, 0.16, 'triangle', true);
            drillSpeakTimeout = setTimeout(() => {
                if (drillIsRunning) speakText(attack.name);
            }, 220);
        }

        scheduleNextDrillAttack();
    }, delayMs);
}

function triggerSingleStressAttack() {
    getAudioContext();
    const pool = getDrillAttackPool();
    const candidates = pool.length > 1 ? pool.filter(a => a.name !== lastDrillAttackName) : pool;
    const attack = candidates[Math.floor(Math.random() * candidates.length)];
    lastDrillAttackName = attack.name;
    drillCallCount++;

    document.getElementById('drill-attack-display').textContent = attack.name;
    document.getElementById('drill-cue-display').textContent = attack.cue;
    const counterEl = document.getElementById('drill-call-counter');
    if (counterEl) counterEl.textContent = `Aufrufe: ${drillCallCount}`;

    if (!drillMuted) {
        playBeep(880, 0.16, 'triangle', true);
        setTimeout(() => speakText(attack.name), 220);
    }
}

function stopStressDrill() {
    drillIsRunning = false;
    if (drillIntervalTimeout) clearTimeout(drillIntervalTimeout);
    if (drillSpeakTimeout) clearTimeout(drillSpeakTimeout);
    drillIntervalTimeout = null;
    drillSpeakTimeout = null;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    releaseWakeLock();

    document.getElementById('btn-drill-start').disabled = false;
    document.getElementById('btn-drill-start').classList.remove('opacity-50');
    document.getElementById('btn-drill-stop').disabled = true;
    document.getElementById('btn-drill-stop').classList.add('opacity-50');

    document.getElementById('drill-status-text').textContent = 'DRILL GESTOPPT';
    document.getElementById('drill-status-text').className = 'text-xs font-bold tracking-widest text-slate-500 uppercase pt-4';
}

/* ----------------------------------------------------
   10. BACKUP & SYNC SYSTEM (JSON EXPORT/IMPORT/COPY)
---------------------------------------------------- */
function openBackupModal() {
    document.getElementById('backup-modal').classList.remove('hidden');
}

function closeBackupModal() {
    document.getElementById('backup-modal').classList.add('hidden');
}

function exportDataAsJSON() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(appState, null, 2));
    const downloadAnchor = document.createElement('a');
    const todayStr = formatLocalDate(new Date());
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `ikmf-p2-coach-backup-${todayStr}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('JSON-Backup heruntergeladen.', 'success');
}

async function copyDataToClipboard() {
    const jsonText = JSON.stringify(appState, null, 2);
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
            await navigator.clipboard.writeText(jsonText);
            showToast('Backup in die Zwischenablage kopiert!', 'success');
            return;
        } catch (err) {}
    }

    const tempTextArea = document.createElement('textarea');
    tempTextArea.value = jsonText;
    tempTextArea.style.position = 'fixed';
    tempTextArea.style.opacity = '0';
    document.body.appendChild(tempTextArea);
    tempTextArea.select();
    try {
        const ok = document.execCommand('copy');
        showToast(ok ? 'Backup in die Zwischenablage kopiert!' : 'Kopieren fehlgeschlagen. Bitte JSON-Datei exportieren.', ok ? 'success' : 'error');
    } catch (err) {
        showToast('Kopieren fehlgeschlagen. Bitte JSON-Datei exportieren.', 'error');
    }
    document.body.removeChild(tempTextArea);
}

function applyImportedBackup(parsed) {
    if (!parsed || !Array.isArray(parsed.techniques) || !parsed.schedule || typeof parsed.schedule !== 'object') {
        showToast('Ungültiges Backup-Format.', 'error');
        return false;
    }
    normalizeAppState(parsed);
    saveAppState();
    closeBackupModal();
    switchTab(appState.activeTab || 'dashboard');
    renderDashboard();
    renderWeeklyPlanner();
    renderTechniqueCatalog();
    showToast('Backup erfolgreich importiert!', 'success');
    return true;
}

function importDataFromFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const parsed = JSON.parse(e.target.result);
            applyImportedBackup(parsed);
        } catch (err) {
            showToast('Fehler beim Lesen der JSON-Datei.', 'error');
        } finally {
            event.target.value = '';
        }
    };
    reader.readAsText(file);
}

function importDataFromText() {
    const area = document.getElementById('import-text-area');
    const text = area ? area.value : '';
    if (!text.trim()) {
        showToast('Bitte zuerst einen JSON-Backup-Code einfügen.', 'warning');
        return;
    }

    try {
        const parsed = JSON.parse(text);
        if (applyImportedBackup(parsed) && area) area.value = '';
    } catch (e) {
        showToast('Syntax-Fehler im JSON-Code.', 'error');
    }
}

function resetAllAppData() {
    if (confirm('Möchtest du wirklich alle Daten zurücksetzen? Dein Fortschritt geht verloren (lokale Video-Clips bleiben erhalten).')) {
        localStorage.removeItem(STORAGE_KEY);
        location.reload();
    }
}

/* ----------------------------------------------------
   11. INITIALIZATION & KEYBOARD SHORTCUTS
---------------------------------------------------- */
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeBackupModal();
        closeAddTechniqueModal();
        closeVideoModal();
        closeVideoPlayerModal();
        if (typeof closeLocalVideoStudio === 'function') closeLocalVideoStudio();
        if (typeof closeAiCoachModal === 'function') closeAiCoachModal();
        if (typeof closeAiSettingsModal === 'function') closeAiSettingsModal();
    }
});

window.onload = function() {
    loadAppState();
    switchTab(appState.activeTab || 'dashboard');
    onTimerDurationChange();
    if (typeof selectMockExamMode === 'function') selectMockExamMode('partner');
    if (typeof updateAiStatusIndicator === 'function') updateAiStatusIndicator();
    if (typeof initVideoStudioStore === 'function') initVideoStudioStore();
    refreshIcons();

    if ('wakeLock' in navigator) {
        updateWakeLockUI(false, 'Bereit');
    } else {
        updateWakeLockUI(false, 'Nicht unterstützt');
    }
};
