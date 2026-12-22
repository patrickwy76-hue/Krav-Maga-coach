/* ====================================================
   IKMF P2 COACH – GUIDED P2 MOCK EXAM SIMULATOR
   Solo vs. Partner Mode · Voice-Called · End-of-Exam Scorecard
==================================================== */

let examMode = 'partner'; // 'solo' | 'partner'
let examItems = [];       // [{ id, code, name_de, name_en, blockLabel, durationSecs, desc, cue, isFitness }]
let examCurrentIdx = 0;
let examIsRunning = false;
let examIsPaused = false;
let examInterval = null;
let examItemEndTs = null;
let examItemRemainingSecs = 0;
let examLastProcessedSec = null;
let examStartTimeMs = null;
let examRatings = {};     // { [techId]: 0 | 1 | 2 }
let examMuted = false;

function selectMockExamMode(mode) {
    examMode = mode === 'solo' ? 'solo' : 'partner';
    const soloBtn = document.getElementById('btn-exam-mode-solo');
    const partnerBtn = document.getElementById('btn-exam-mode-partner');

    const activeCls = 'p-4 rounded-xl border-2 border-amber-500 bg-amber-500/10 text-left space-y-1 transition-all';
    const idleCls = 'p-4 rounded-xl border border-slate-700 bg-tactical-950 hover:border-slate-500 text-left space-y-1 transition-all';

    if (soloBtn) soloBtn.className = examMode === 'solo' ? activeCls : idleCls;
    if (partnerBtn) partnerBtn.className = examMode === 'partner' ? activeCls : idleCls;
    updateMockExamPreview();
}

function updateMockExamPreview() {
    const lengthVal = document.getElementById('exam-length-setting')?.value || 'compact';
    const secPerTech = parseInt(document.getElementById('exam-seconds-setting')?.value, 10) || 45;
    const count = lengthVal === 'full' ? 20 : 12;
    const totalMins = Math.max(5, Math.round(((count * secPerTech) + 120) / 60));

    const previewEl = document.getElementById('exam-preview-summary');
    if (previewEl) {
        const modeDesc = examMode === 'solo'
            ? 'Solo-Prüfung (Schatten, Kicks, Abwehr-Drills, Fallschule & Solo-Fitness)'
            : 'Vollständige Partner-Prüfung (P1/P2 inkl. Würgen, Headlocks, Messer, Boden & Fitness)';
        previewEl.textContent = `${modeDesc} · ${count} Techniken + Abschluss-Fitness · ca. ${totalMins} Min`;
    }
    renderLastExamBanner();
}

function renderLastExamBanner() {
    const banner = document.getElementById('exam-last-result-card');
    if (!banner) return;
    const last = appState && appState.lastExamResult;
    if (!last || !last.date) {
        banner.classList.add('hidden');
        return;
    }
    banner.classList.remove('hidden');
    const modeLabel = last.mode === 'solo' ? 'Solo-Prüfung' : 'Partner-Prüfung';
    document.getElementById('exam-last-result-meta').textContent =
        `${last.date} · ${modeLabel} · ${last.scorePercent}% Prüfungssicherheit (${last.masteredCount} sicher, ${last.practiceCount} üben, ${last.gapCount} Lücke)`;
}

function buildMockExamSequence() {
    const lengthVal = document.getElementById('exam-length-setting')?.value || 'compact';
    const secPerTech = parseInt(document.getElementById('exam-seconds-setting')?.value, 10) || 45;
    const isFull = lengthVal === 'full';
    const curriculum = appState.techniques.filter(t => t.level !== 'Extra');

    const filterByMode = (list) => examMode === 'solo'
        ? list.filter(t => SOLO_TECHNIQUE_IDS.has(t.id))
        : list;

    const used = new Set();
    const pickMany = (pool, count, blockLabel) => {
        // Bevorzuge Techniken mit Status < 2 (Schwachstellen), mische aber zufällig
        const candidates = filterByMode(pool).filter(t => !used.has(t.id) && t.id !== 'p1_fitness' && t.id !== 'p2_fitness');
        const weak = candidates.filter(t => t.status < 2).sort(() => Math.random() - 0.5);
        const strong = candidates.filter(t => t.status === 2).sort(() => Math.random() - 0.5);
        const ordered = [...weak, ...strong];
        const chosen = ordered.slice(0, count);
        chosen.forEach(t => used.add(t.id));
        return chosen.map(t => ({
            id: t.id,
            code: t.code || t.level,
            name_de: t.name_de,
            name_en: t.name_en,
            blockLabel: blockLabel,
            durationSecs: secPerTech,
            desc: t.desc,
            cue: (t.notes && t.notes.trim()) || (t.cues && t.cues.length ? t.cues.join(' · ') : t.desc),
            isFitness: false
        }));
    };

    const sequence = [];
    if (examMode === 'solo') {
        sequence.push(...pickMany(curriculum.filter(t => t.level === 'P1'), isFull ? 4 : 2, 'Block 1 · P1 Grundlagen'));
        sequence.push(...pickMany(curriculum.filter(t => t.category === 'striking'), isFull ? 6 : 4, 'Block 2 · P2 Schläge & Tritte'));
        sequence.push(...pickMany(curriculum.filter(t => t.category === 'defense'), isFull ? 6 : 4, 'Block 3 · P2 Abwehr-Drills'));
        sequence.push(...pickMany(curriculum.filter(t => t.category === 'tactics'), isFull ? 4 : 2, 'Block 4 · Fallen, Rollen & Taktik'));
        sequence.push({
            id: 'p1_fitness',
            code: 'Fitness',
            name_de: 'Abschluss-Fitness (Solo): Burpees, Liegestütze & Kniebeugen',
            name_en: 'Final Fitness Test (Solo)',
            blockLabel: 'Block 5 · Abschluss-Fitness',
            durationSecs: 120,
            desc: '2 Minuten Maximalleistung: Burpees, Hand-Release Push-ups, Squats (>90°) & Sit-ups im Wechsel.',
            cue: 'Fighting Spirit zeigen – sauber weiteratmen bis zum Schlussgong!',
            isFitness: true
        });
    } else {
        sequence.push(...pickMany(curriculum.filter(t => t.level === 'P1'), isFull ? 3 : 2, 'Block 1 · P1 Stichprobe'));
        sequence.push(...pickMany(curriculum.filter(t => t.category === 'striking'), isFull ? 4 : 2, 'Block 2 · P2 Schläge & Tritte'));
        sequence.push(...pickMany(curriculum.filter(t => t.category === 'defense'), isFull ? 4 : 2, 'Block 3 · P2 Abwehr'));
        sequence.push(...pickMany(curriculum.filter(t => t.category === 'knife'), isFull ? 3 : 2, 'Block 4 · P2 Messer-Bedrohung'));
        sequence.push(...pickMany(curriculum.filter(t => t.category === 'release'), isFull ? 3 : 2, 'Block 5 · P2 Befreiungen & Boden'));
        sequence.push(...pickMany(curriculum.filter(t => t.category === 'tactics'), isFull ? 3 : 2, 'Block 6 · Fallen, Stock & Taktik'));
        sequence.push({
            id: 'p2_fitness',
            code: 'P2 Fitness',
            name_de: 'Abschluss-Fitness: Burpees über Partner in Planke',
            name_en: 'Fitness: burpees over partner in plank',
            blockLabel: 'Finale · P2 Fitness-Test',
            durationSecs: 120,
            desc: '2 Minuten unter Ermüdung: Burpees über den Partner in der Planke (danach Seitenwechsel).',
            cue: 'Explosiv, sicher springen, niemals aufgeben!',
            isFitness: true
        });
    }
    return sequence;
}

function speakExamPrompt(text) {
    if (examMuted || !('speechSynthesis' in window)) return;
    try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'de-DE';
        utter.rate = 1.05;
        utter.pitch = 1.0;
        const voices = window.speechSynthesis.getVoices();
        const deVoice = voices.find(v => /^de(-|_|$)/i.test(v.lang));
        if (deVoice) utter.voice = deVoice;
        window.speechSynthesis.speak(utter);
    } catch (e) {}
}

function toggleExamMute() {
    examMuted = !examMuted;
    if (examMuted && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    const wrap = document.getElementById('icon-exam-mute-wrap');
    const txt = document.getElementById('text-exam-mute');
    if (wrap) {
        wrap.className = examMuted ? 'inline-flex text-slate-500' : 'inline-flex text-emerald-400';
        wrap.innerHTML = `<i data-lucide="${examMuted ? 'volume-x' : 'volume-2'}" class="w-4 h-4"></i>`;
        refreshIcons();
    }
    if (txt) txt.textContent = examMuted ? 'Stumm' : 'Ansage an';
}

function startMockExam() {
    if (typeof timerIsRunning !== 'undefined' && timerIsRunning) pauseTimer();
    if (typeof drillIsRunning !== 'undefined' && drillIsRunning) stopStressDrill();

    getAudioContext();
    examItems = buildMockExamSequence();
    if (!examItems.length) {
        showToast('Keine Techniken für die Prüfungssimulation gefunden.', 'error');
        return;
    }

    examCurrentIdx = 0;
    examIsRunning = true;
    examIsPaused = false;
    examStartTimeMs = Date.now();
    examRatings = {};
    examItems.forEach(item => {
        const savedTech = appState.techniques.find(t => t.id === item.id);
        examRatings[item.id] = savedTech ? savedTech.status : 1;
    });

    document.getElementById('exam-setup-view').classList.add('hidden');
    document.getElementById('exam-scorecard-view').classList.add('hidden');
    document.getElementById('exam-live-view').classList.remove('hidden');

    requestWakeLock();
    loadExamItem(0);
}

function loadExamItem(idx) {
    if (examInterval) clearInterval(examInterval);
    examInterval = null;

    if (idx >= examItems.length) {
        finishMockExam();
        return;
    }

    examCurrentIdx = idx;
    const item = examItems[idx];
    const nextItem = examItems[idx + 1] || null;
    examItemRemainingSecs = item.durationSecs;
    examItemEndTs = Date.now() + (examItemRemainingSecs * 1000);
    examLastProcessedSec = examItemRemainingSecs;
    examIsPaused = false;

    const pauseBtn = document.getElementById('btn-exam-pause');
    if (pauseBtn) pauseBtn.innerHTML = '<i data-lucide="pause" class="w-4 h-4"></i><span>Pause</span>';

    document.getElementById('exam-live-block').textContent = item.blockLabel;
    document.getElementById('exam-live-step-counter').textContent = `Aufgabe ${idx + 1} / ${examItems.length}`;
    document.getElementById('exam-live-code').textContent = item.code;
    document.getElementById('exam-live-title').textContent = item.name_de;
    document.getElementById('exam-live-en').textContent = item.name_en || '';
    document.getElementById('exam-live-cue').textContent = item.cue;
    document.getElementById('exam-live-next').textContent = nextItem
        ? `Danach: ${nextItem.code} – ${nextItem.name_de}`
        : 'Danach: Prüfungsende & Auswertung';

    updateExamClockUI();
    refreshIcons();

    if (!examMuted) {
        playBeep(660, 0.2, 'triangle', true);
        setTimeout(() => {
            if (examIsRunning && !examIsPaused && examCurrentIdx === idx) {
                const spoken = item.isFitness
                    ? `Finale! ${item.name_de}. Los!`
                    : `${item.name_de}!`;
                speakExamPrompt(spoken);
            }
        }, 220);
    }

    examInterval = setInterval(() => {
        if (!examIsRunning || examIsPaused || examItemEndTs === null) return;
        const remaining = Math.max(0, Math.ceil((examItemEndTs - Date.now()) / 1000));
        if (remaining === examLastProcessedSec) return;

        examLastProcessedSec = remaining;
        examItemRemainingSecs = remaining;
        updateExamClockUI();

        if (remaining > 0 && remaining <= 3 && !examMuted) {
            playBeep(440, 0.1, 'sine', true);
        } else if (remaining === 0) {
            if (!examMuted) playBeep(880, 0.35, 'triangle', true);
            loadExamItem(examCurrentIdx + 1);
        }
    }, 250);
}

function updateExamClockUI() {
    const item = examItems[examCurrentIdx];
    const mins = Math.floor(examItemRemainingSecs / 60);
    const secs = examItemRemainingSecs % 60;
    document.getElementById('exam-live-clock').textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const totalPct = examItems.length > 0
        ? (((examCurrentIdx + ((item.durationSecs - examItemRemainingSecs) / Math.max(1, item.durationSecs))) / examItems.length) * 100)
        : 0;
    document.getElementById('exam-live-progress').style.width = `${Math.min(100, Math.max(0, totalPct))}%`;
}

function togglePauseMockExam() {
    if (!examIsRunning) return;
    const pauseBtn = document.getElementById('btn-exam-pause');
    if (!examIsPaused) {
        examIsPaused = true;
        if (examItemEndTs !== null) {
            examItemRemainingSecs = Math.max(0, Math.ceil((examItemEndTs - Date.now()) / 1000));
        }
        examItemEndTs = null;
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        if (pauseBtn) pauseBtn.innerHTML = '<i data-lucide="play" class="w-4 h-4"></i><span>Weiter</span>';
    } else {
        examIsPaused = false;
        examItemEndTs = Date.now() + (examItemRemainingSecs * 1000);
        examLastProcessedSec = examItemRemainingSecs;
        if (pauseBtn) pauseBtn.innerHTML = '<i data-lucide="pause" class="w-4 h-4"></i><span>Pause</span>';
    }
    refreshIcons();
}

function nextMockExamItem() {
    if (!examIsRunning) return;
    loadExamItem(examCurrentIdx + 1);
}

function abortMockExamToScorecard() {
    if (!examIsRunning) return;
    if (examCurrentIdx === 0 && !confirm('Prüfung abbrechen und zurück zur Übersicht?')) return;
    if (examCurrentIdx === 0) {
        cancelMockExam();
        return;
    }
    // Nur bis zur aktuellen Aufgabe bewerten
    examItems = examItems.slice(0, examCurrentIdx + 1);
    finishMockExam();
}

function cancelMockExam() {
    examIsRunning = false;
    examIsPaused = false;
    if (examInterval) clearInterval(examInterval);
    examInterval = null;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    releaseWakeLock();

    document.getElementById('exam-live-view').classList.add('hidden');
    document.getElementById('exam-scorecard-view').classList.add('hidden');
    document.getElementById('exam-setup-view').classList.remove('hidden');
    updateMockExamPreview();
}

function finishMockExam() {
    examIsRunning = false;
    examIsPaused = false;
    if (examInterval) clearInterval(examInterval);
    examInterval = null;
    releaseWakeLock();

    if (!examMuted) {
        playBeep(587.33, 0.35, 'triangle', true);
        setTimeout(() => playBeep(880, 0.7, 'sine', true), 160);
        setTimeout(() => speakExamPrompt('Prüfungssimulation beendet! Bewerte jetzt deine Techniken auf der Scorecard.'), 500);
    }

    document.getElementById('exam-live-view').classList.add('hidden');
    document.getElementById('exam-scorecard-view').classList.remove('hidden');
    renderExamScorecard();
}

function setExamItemRating(techId, statusVal) {
    examRatings[techId] = statusVal;
    renderExamScorecard();
}

function renderExamScorecard() {
    const listEl = document.getElementById('exam-scorecard-list');
    if (!listEl) return;

    const uniqueItems = [];
    const seen = new Set();
    examItems.forEach(item => {
        if (!seen.has(item.id)) {
            seen.add(item.id);
            uniqueItems.push(item);
        }
    });

    let mastered = 0;
    let practice = 0;
    let gaps = 0;
    uniqueItems.forEach(item => {
        const r = examRatings[item.id] ?? 1;
        if (r === 2) mastered++;
        else if (r === 1) practice++;
        else gaps++;
    });

    const total = uniqueItems.length || 1;
    const scorePct = Math.round(((mastered + practice * 0.5) / total) * 100);
    const summaryEl = document.getElementById('exam-scorecard-summary');
    if (summaryEl) {
        summaryEl.innerHTML = `
            <span class="font-bold text-white">${scorePct}% Prüfungs-Score</span>
            · <span class="text-emerald-400 font-semibold">${mastered} sicher</span>
            · <span class="text-amber-400 font-semibold">${practice} üben</span>
            · <span class="text-red-400 font-semibold">${gaps} Lücke</span>
        `;
    }

    listEl.innerHTML = uniqueItems.map(item => {
        const r = examRatings[item.id] ?? 1;
        const btnCls = (val, activeStyle) => r === val
            ? `px-2.5 py-1 rounded-lg text-[11px] font-bold border ${activeStyle}`
            : 'px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-slate-700 bg-tactical-900 text-slate-400 hover:text-slate-200';
        return `
            <div class="bg-tactical-950 border border-slate-800 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div class="min-w-0">
                    <div class="flex items-center gap-2">
                        <span class="text-[10px] font-black px-1.5 py-0.5 rounded bg-slate-800 text-amber-400 border border-slate-700">${escapeHtml(item.code)}</span>
                        <span class="text-[10px] text-slate-500">${escapeHtml(item.blockLabel)}</span>
                    </div>
                    <p class="text-xs sm:text-sm font-bold text-slate-100 mt-1">${escapeHtml(item.name_de)}</p>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" onclick="setExamItemRating('${escapeHtml(item.id)}', 2)" class="${btnCls(2, 'bg-emerald-500/20 border-emerald-500 text-emerald-300')}">Sicher</button>
                    <button type="button" onclick="setExamItemRating('${escapeHtml(item.id)}', 1)" class="${btnCls(1, 'bg-amber-500/20 border-amber-500 text-amber-300')}">Üben</button>
                    <button type="button" onclick="setExamItemRating('${escapeHtml(item.id)}', 0)" class="${btnCls(0, 'bg-red-500/20 border-red-500 text-red-300')}">Lücke</button>
                </div>
            </div>
        `;
    }).join('');
}

function applyExamScorecardResults() {
    const ratedItems = [];
    const seen = new Set();
    let mastered = 0;
    let practice = 0;
    let gaps = 0;

    examItems.forEach(item => {
        if (seen.has(item.id)) return;
        seen.add(item.id);
        const status = examRatings[item.id] ?? 1;
        if (status === 2) mastered++;
        else if (status === 1) practice++;
        else gaps++;

        const tech = appState.techniques.find(t => t.id === item.id);
        if (tech) tech.status = status;

        ratedItems.push({
            id: item.id,
            code: item.code,
            name_de: item.name_de,
            status: status
        });
    });

    const elapsedMins = examStartTimeMs
        ? Math.max(5, Math.round((Date.now() - examStartTimeMs) / 60000))
        : 15;
    const total = ratedItems.length || 1;
    const scorePercent = Math.round(((mastered + practice * 0.5) / total) * 100);

    appState.lastExamResult = {
        date: formatLocalDate(new Date()),
        mode: examMode,
        durationMins: elapsedMins,
        scorePercent: scorePercent,
        masteredCount: mastered,
        practiceCount: practice,
        gapCount: gaps,
        items: ratedItems
    };

    logCompletedWorkout('Prüfungssimulation gespeichert!', {
        title: examMode === 'solo' ? 'P2 Solo-Prüfungssimulation' : 'P2 Partner-Prüfungssimulation',
        duration: elapsedMins,
        preset: 'stress'
    });

    renderTechniqueCatalog();
    renderLastExamBanner();
    showToast(`Scorecard übernommen (${scorePercent}%) – Katalog & Barometer aktualisiert.`, 'success');
}
