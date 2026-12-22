/* ====================================================
   IKMF P2 COACH – OPTIONAL GEMINI AI COACH
   Privacy-First: API Key stays ONLY in browser localStorage.
   Works 100% offline with local debrief fallback without a key.
==================================================== */

const GEMINI_KEY_STORAGE = 'ikmf_p2_gemini_api_key';
const GEMINI_MODEL_STORAGE = 'ikmf_p2_gemini_model';
const DEFAULT_GEMINI_MODEL = 'gemini-3.6-flash';

let activeAiContext = { type: 'debrief', techId: null };

function getGeminiApiKey() {
    try {
        return (localStorage.getItem(GEMINI_KEY_STORAGE) || '').trim();
    } catch (e) {
        return '';
    }
}

function getGeminiModel() {
    try {
        return (localStorage.getItem(GEMINI_MODEL_STORAGE) || DEFAULT_GEMINI_MODEL).trim();
    } catch (e) {
        return DEFAULT_GEMINI_MODEL;
    }
}

function updateAiStatusIndicator() {
    const hasKey = Boolean(getGeminiApiKey());
    const dot = document.getElementById('ai-header-dot');
    const txt = document.getElementById('ai-header-text');
    const settingsStatus = document.getElementById('ai-settings-status');

    if (dot) {
        dot.className = hasKey
            ? 'w-2 h-2 rounded-full bg-emerald-400 inline-block'
            : 'w-2 h-2 rounded-full bg-slate-500 inline-block';
    }
    if (txt) {
        txt.textContent = hasKey ? 'KI-Coach' : 'KI (Aus)';
    }
    if (settingsStatus) {
        settingsStatus.textContent = hasKey
            ? `Aktiv (${getGeminiModel()}) – Key lokal im Browser gespeichert.`
            : 'Offline-Modus (kein Key gesetzt – lokale Coaching-Auswertung aktiv).';
    }
}

function openAiSettingsModal() {
    const keyInput = document.getElementById('ai-api-key-input');
    const modelSel = document.getElementById('ai-model-select');
    if (keyInput) keyInput.value = getGeminiApiKey();
    if (modelSel) modelSel.value = getGeminiModel();
    updateAiStatusIndicator();
    document.getElementById('ai-settings-modal').classList.remove('hidden');
}

function closeAiSettingsModal() {
    document.getElementById('ai-settings-modal').classList.add('hidden');
}

function saveAiSettings(e) {
    if (e) e.preventDefault();
    const key = (document.getElementById('ai-api-key-input')?.value || '').trim();
    const model = document.getElementById('ai-model-select')?.value || DEFAULT_GEMINI_MODEL;
    try {
        if (key) localStorage.setItem(GEMINI_KEY_STORAGE, key);
        else localStorage.removeItem(GEMINI_KEY_STORAGE);
        localStorage.setItem(GEMINI_MODEL_STORAGE, model);
    } catch (err) {}
    updateAiStatusIndicator();
    closeAiSettingsModal();
    showToast(key ? `Gemini Coach aktiviert (${model}).` : 'Gemini API-Key entfernt (Offline-Modus aktiv).', key ? 'success' : 'info');
}

function clearGeminiApiKey() {
    try { localStorage.removeItem(GEMINI_KEY_STORAGE); } catch (e) {}
    const keyInput = document.getElementById('ai-api-key-input');
    if (keyInput) keyInput.value = '';
    updateAiStatusIndicator();
    showToast('API-Key gelöscht.', 'info');
}

function closeAiCoachModal() {
    document.getElementById('ai-coach-modal').classList.add('hidden');
}

// Formatiert einfachen Markdown-Text sicher (erst escapeHtml, dann leichte Formatierung)
function renderSafeCoachMarkdown(text) {
    const escaped = escapeHtml(text || '');
    const lines = escaped.split(/\r?\n/);
    let html = '';
    let inList = false;

    lines.forEach(line => {
        const trimmed = line.trim();
        if (!trimmed) {
            if (inList) { html += '</ul>'; inList = false; }
            return;
        }
        const bolded = trimmed.replace(/\*\*(.+?)\*\*/g, '<strong class="text-white">$1</strong>');
        if (/^###\s+/.test(bolded)) {
            if (inList) { html += '</ul>'; inList = false; }
            html += `<h4 class="text-sm font-bold text-amber-400 pt-2">${bolded.replace(/^###\s+/, '')}</h4>`;
        } else if (/^##\s+/.test(bolded)) {
            if (inList) { html += '</ul>'; inList = false; }
            html += `<h3 class="text-base font-bold text-amber-400 pt-2">${bolded.replace(/^##\s+/, '')}</h3>`;
        } else if (/^[-*•]\s+/.test(bolded)) {
            if (!inList) { html += '<ul class="list-disc list-inside space-y-1 text-slate-300">'; inList = true; }
            html += `<li>${bolded.replace(/^[-*•]\s+/, '')}</li>`;
        } else if (/^\d+\.\s+/.test(bolded)) {
            if (!inList) { html += '<ul class="list-decimal list-inside space-y-1 text-slate-300">'; inList = true; }
            html += `<li>${bolded.replace(/^\d+\.\s+/, '')}</li>`;
        } else {
            if (inList) { html += '</ul>'; inList = false; }
            html += `<p class="text-slate-300 leading-relaxed">${bolded}</p>`;
        }
    });
    if (inList) html += '</ul>';
    return html;
}

async function callGeminiInteractionsApi(systemInstruction, userPrompt) {
    const apiKey = getGeminiApiKey();
    if (!apiKey) throw new Error('NO_API_KEY');

    const model = getGeminiModel();
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
            model: model,
            system_instruction: systemInstruction,
            input: userPrompt
        })
    });

    if (!response.ok) {
        let detail = `HTTP ${response.status}`;
        try {
            const errJson = await response.json();
            if (errJson && errJson.error && errJson.error.message) detail = errJson.error.message;
        } catch (e) {}
        throw new Error(detail);
    }

    const data = await response.json();
    if (typeof data.output_text === 'string' && data.output_text.trim()) {
        return data.output_text.trim();
    }
    if (Array.isArray(data.outputs)) {
        const texts = data.outputs
            .filter(o => o && typeof o.text === 'string')
            .map(o => o.text.trim())
            .filter(Boolean);
        if (texts.length) return texts.join('\n\n');
    }
    throw new Error('Keine Textantwort von Gemini erhalten.');
}

function buildOfflineDebriefHtml() {
    const last = appState.lastExamResult;
    const examTechs = appState.techniques.filter(t => t.level !== 'Extra');
    const gaps = last && Array.isArray(last.items)
        ? last.items.filter(i => i.status === 0)
        : examTechs.filter(t => t.status === 0).slice(0, 5);
    const practice = last && Array.isArray(last.items)
        ? last.items.filter(i => i.status === 1)
        : examTechs.filter(t => t.status === 1).slice(0, 5);

    const priorityList = [...gaps, ...practice].slice(0, 5);
    const listHtml = priorityList.length
        ? priorityList.map(i => `<li><strong class="text-amber-400">${escapeHtml(i.code || '')}</strong> ${escapeHtml(i.name_de)} <span class="text-slate-500">(${i.status === 0 ? 'Lücke' : 'In Arbeit'})</span></li>`).join('')
        : '<li>Alle geprüften Techniken sind auf „Prüfungssicher“ – fokus auf Stress-Drills & Tempo!</li>';

    return `
        <div class="space-y-3 text-xs">
            <div class="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 text-amber-300">
                <strong>Offline-Coach Auswertung</strong> (kein Gemini API-Key aktiv – du kannst jederzeit optional deinen eigenen Key unter <em>KI-Einstellungen</em> hinterlegen).
            </div>
            <div>
                <h4 class="text-sm font-bold text-white mb-1.5">Top-Prioritäten für dein nächstes Training</h4>
                <ul class="list-disc list-inside space-y-1 text-slate-300">${listHtml}</ul>
            </div>
            <div>
                <h4 class="text-sm font-bold text-white mb-1.5">Empfohlener Ablauf</h4>
                <ul class="list-disc list-inside space-y-1 text-slate-300">
                    <li>Starte den <strong>15-Minuten Spontan-Trainer</strong> im Modus <em>„Fokus: Schwachstellen“</em>.</li>
                    <li>Nimm deine 1–2 unsichersten Techniken kurz im <strong>Video-Studio</strong> auf und prüfe sie in <strong>0.5× Zeitlupe</strong> auf Deckung & Hüftrotation.</li>
                    <li>Beende die nächste Einheit mit 5 Minuten <strong>Augen-Zu Stress-Drill</strong> (3–7 Sek. Intervall).</li>
                </ul>
            </div>
            <div class="flex flex-wrap gap-2 pt-2">
                <button type="button" onclick="closeAiCoachModal(); switchTab('dashboard'); document.getElementById('spontan-mode-filter').value='weak'; generateSpontanPlan(false); startSpontanPlanInTimer();" class="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-tactical-950 font-bold">
                    15-Min Schwachstellen-Drill starten
                </button>
                <button type="button" onclick="closeAiCoachModal(); openAiSettingsModal();" class="px-3 py-2 rounded-xl bg-tactical-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold">
                    Gemini API-Key einrichten
                </button>
            </div>
        </div>
    `;
}

async function openAiExamDebrief() {
    activeAiContext = { type: 'debrief', techId: null };
    document.getElementById('ai-coach-title').textContent = 'P2 Prüfungs-Debrief & Trainingsplan';
    document.getElementById('ai-coach-subtitle').textContent = appState.lastExamResult
        ? `Letzte Simulation (${appState.lastExamResult.date}) · ${appState.lastExamResult.scorePercent}%`
        : 'Analyse deines aktuellen Katalog-Fortschritts';

    const quickBtns = document.getElementById('ai-coach-quick-prompts');
    if (quickBtns) {
        quickBtns.innerHTML = `
            <button type="button" onclick="submitAiCoachQuestion('Erstelle mir eine 30-Minuten Solo-Einheit für meine größten Schwachstellen.')" class="px-2.5 py-1 rounded-lg bg-tactical-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-200">30-Min Solo-Einheit</button>
            <button type="button" onclick="submitAiCoachQuestion('Worauf achten IKMF-Prüfer bei meinen schwächsten Techniken besonders?')" class="px-2.5 py-1 rounded-lg bg-tactical-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-200">Prüfer-Fokus</button>
            <button type="button" onclick="submitAiCoachQuestion('Wie teile ich die verbleibenden Tage bis zur P2-Prüfung optimal ein?')" class="px-2.5 py-1 rounded-lg bg-tactical-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-200">Restzeit-Plan</button>
        `;
    }

    document.getElementById('ai-coach-modal').classList.remove('hidden');

    if (!getGeminiApiKey()) {
        document.getElementById('ai-coach-output').innerHTML = buildOfflineDebriefHtml();
        return;
    }

    await runAiCoachRequest('Analysiere mein letztes Prüfungsergebnis und meinen aktuellen P2-Status. Nenne mir die Top-3 Schwachstellen, konkrete Drills für die nächsten 2 Einheiten (Solo & Partner getrennt) und 1 klaren Prüfungs-Tipp.');
}

function openAiCoachForTechnique(techId) {
    const tech = appState.techniques.find(t => t.id === techId);
    if (!tech) return;
    activeAiContext = { type: 'technique', techId: techId };

    document.getElementById('ai-coach-title').textContent = `Coach fragen: ${tech.name_de}`;
    document.getElementById('ai-coach-subtitle').textContent = `${tech.code ? tech.code + ' · ' : ''}${tech.name_en}`;

    const quickBtns = document.getElementById('ai-coach-quick-prompts');
    if (quickBtns) {
        quickBtns.innerHTML = `
            <button type="button" onclick="submitAiCoachQuestion('Was sind die 3 häufigsten Fehler bei dieser Technik und wie korrigiere ich sie?')" class="px-2.5 py-1 rounded-lg bg-tactical-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-200">Häufige Fehler</button>
            <button type="button" onclick="submitAiCoachQuestion('Gib mir einen konkreten 5-Minuten Solo-Drill für zuhause für diese Technik.')" class="px-2.5 py-1 rounded-lg bg-tactical-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-200">5-Min Solo-Drill</button>
            <button type="button" onclick="submitAiCoachQuestion('Wie verbinde ich diese Technik sauber mit Konter und 360-Scan?')" class="px-2.5 py-1 rounded-lg bg-tactical-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-200">Konter & Übergang</button>
        `;
    }

    const steps = getVisualStepsForTechnique(tech);
    const offlinePreview = `
        <div class="space-y-3 text-xs">
            <p class="text-slate-300">Stelle eine Frage zu <strong class="text-white">${escapeHtml(tech.name_de)}</strong> oder wähle einen Schnell-Prompt oben.</p>
            <div class="bg-tactical-950 border border-slate-800 rounded-xl p-3 space-y-1.5">
                <span class="text-[10px] font-bold uppercase text-amber-400">Kompakt-Ablauf (Offline-Lernhilfe):</span>
                ${steps.map(s => `<p class="text-slate-300"><strong class="text-slate-100">${escapeHtml(s.phase)}:</strong> ${escapeHtml(s.text)}</p>`).join('')}
            </div>
            ${!getGeminiApiKey() ? `
                <div class="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 flex items-center justify-between gap-2">
                    <span class="text-amber-300">Für individuelle KI-Antworten hinterlege deinen Gemini API-Key lokal im Browser.</span>
                    <button type="button" onclick="closeAiCoachModal(); openAiSettingsModal();" class="px-2.5 py-1.5 rounded-lg bg-amber-500 text-tactical-950 font-bold shrink-0">Key setzen</button>
                </div>
            ` : ''}
        </div>
    `;
    document.getElementById('ai-coach-output').innerHTML = offlinePreview;
    document.getElementById('ai-coach-question-input').value = '';
    document.getElementById('ai-coach-modal').classList.remove('hidden');
}

function submitAiCoachForm(e) {
    if (e) e.preventDefault();
    const input = document.getElementById('ai-coach-question-input');
    const q = input ? input.value.trim() : '';
    if (!q) return;
    input.value = '';
    submitAiCoachQuestion(q);
}

async function submitAiCoachQuestion(question) {
    if (!getGeminiApiKey()) {
        showToast('Bitte zuerst optional einen Gemini API-Key in den KI-Einstellungen hinterlegen.', 'warning');
        openAiSettingsModal();
        return;
    }
    await runAiCoachRequest(question);
}

async function runAiCoachRequest(userQuestion) {
    const outEl = document.getElementById('ai-coach-output');
    if (outEl) {
        outEl.innerHTML = `
            <div class="flex items-center gap-2 text-xs text-amber-400 py-6 justify-center">
                <span class="w-3 h-3 rounded-full bg-amber-400 animate-ping"></span>
                <span>Virtual Coach analysiert...</span>
            </div>
        `;
    }

    const systemInstruction = [
        'Du bist ein erfahrener, präziser Krav-Maga-Trainingspartner und virtueller Coach für die Vorbereitung auf die IKMF Practitioner Level 2 (P2) Prüfung.',
        'Antworte immer auf Deutsch, strukturiert, knapp und praxisnah (Stichpunkte, klare Biomechanik, konkrete Drills).',
        'Wichtiger Sicherheitshinweis: Bei Messer-/Waffen- und Partner-Techniken erinnere kurz an Trainingswaffen und Trainer-Korrektur im Verein, da Details im IKMF-Verband vom Instructor geprüft werden.'
    ].join(' ');

    let contextBlock = '';
    if (activeAiContext.type === 'technique' && activeAiContext.techId) {
        const tech = appState.techniques.find(t => t.id === activeAiContext.techId);
        if (tech) {
            const statusText = ['Nicht geübt', 'In Arbeit', 'Prüfungssicher'][tech.status] || 'Unbekannt';
            contextBlock = `Technik: ${tech.code || tech.level} – ${tech.name_de} (${tech.name_en})\nBeschreibung: ${tech.desc}\nAktueller Status: ${statusText}\nPersönliche Trainer-Notizen: ${tech.notes || 'Keine'}\n\nFrage des Trainierenden: ${userQuestion}`;
        }
    } else {
        const examTechs = appState.techniques.filter(t => t.level !== 'Extra');
        const gaps = examTechs.filter(t => t.status === 0).map(t => `${t.code} ${t.name_de}`).slice(0, 10);
        const inWork = examTechs.filter(t => t.status === 1).map(t => `${t.code} ${t.name_de}`).slice(0, 10);
        const masteredCount = examTechs.filter(t => t.status === 2).length;
        const last = appState.lastExamResult;
        const examSummary = last
            ? `Letzte Prüfungssimulation (${last.date}, Modus: ${last.mode}, Score: ${last.scorePercent}%): ${last.masteredCount} sicher, ${last.practiceCount} üben, ${last.gapCount} Lücke. Schwache Techniken aus Simulation: ${(last.items || []).filter(i => i.status < 2).map(i => `${i.code} ${i.name_de}`).join(', ') || 'keine'}.`
            : 'Noch keine Prüfungssimulation absolviert.';

        contextBlock = `Prüfungsdatum: ${appState.examDate}\nFortschritt: ${masteredCount} von ${examTechs.length} Techniken prüfungssicher, ${appState.completedLogsCount} geloggte Einheiten.\nNicht geübt (Auszug): ${gaps.join(', ') || 'keine'}\nIn Arbeit (Auszug): ${inWork.join(', ') || 'keine'}\n${examSummary}\n\nAnfrage: ${userQuestion}`;
    }

    try {
        const answer = await callGeminiInteractionsApi(systemInstruction, contextBlock);
        if (outEl) {
            outEl.innerHTML = `<div class="space-y-2 text-xs">${renderSafeCoachMarkdown(answer)}</div>`;
        }
    } catch (err) {
        if (outEl) {
            outEl.innerHTML = `
                <div class="bg-red-500/10 border border-red-500/40 rounded-xl p-4 text-xs text-red-300 space-y-2">
                    <p class="font-bold">Gemini-Anfrage fehlgeschlagen</p>
                    <p class="font-mono text-[11px] break-all">${escapeHtml(err.message || 'Unbekannter Fehler')}</p>
                    <p class="text-slate-400">Prüfe deine Internetverbindung, deinen API-Key oder wähle ein anderes Modell in den KI-Einstellungen.</p>
                </div>
            `;
        }
    }
}
