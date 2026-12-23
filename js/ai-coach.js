/* ====================================================
   IKMF P1–P5 TECHNIK-APP – OPTIONAL GEMINI KI-COACH
   Privacy-First: API Key stays ONLY in browser localStorage.
   Helps explain P1–P5 techniques & biomechanics on demand.
==================================================== */

const GEMINI_KEY_STORAGE = 'ikmf_p2_gemini_api_key';
const GEMINI_MODEL_STORAGE = 'ikmf_p2_gemini_model';
const DEFAULT_GEMINI_MODEL = 'gemini-3.6-flash';

let activeAiTechId = null;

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
            : 'Offline-Modus (kein Key gesetzt – lokale Schritt-Erklärungen aktiv).';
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

function openAiCoachForTechnique(techId) {
    const tech = appState.techniques.find(t => t.id === techId);
    if (!tech) return;
    activeAiTechId = techId;

    document.getElementById('ai-coach-title').textContent = `Erklärung & Coach: ${tech.name_de}`;
    document.getElementById('ai-coach-subtitle').textContent = `${tech.code ? tech.code + ' · ' : ''}${tech.name_en}`;

    const quickBtns = document.getElementById('ai-coach-quick-prompts');
    if (quickBtns) {
        quickBtns.innerHTML = `
            <button type="button" onclick="submitAiCoachQuestion('Erkläre mir diese Technik Schritt für Schritt in einfacher Sprache.')" class="px-2.5 py-1 rounded-lg bg-tactical-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-200">Schritt für Schritt</button>
            <button type="button" onclick="submitAiCoachQuestion('Was sind die 3 häufigsten Fehler bei dieser Technik und wie vermeide ich sie?')" class="px-2.5 py-1 rounded-lg bg-tactical-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-200">Häufige Fehler</button>
            <button type="button" onclick="submitAiCoachQuestion('Wie kann ich diese Technik zuhause oder mit Partner gezielt üben?')" class="px-2.5 py-1 rounded-lg bg-tactical-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-200">Übungstipps</button>
        `;
    }

    const steps = getVisualStepsForTechnique(tech);
    document.getElementById('ai-coach-output').innerHTML = `
        <div class="space-y-3 text-xs">
            <div class="bg-tactical-900 border border-slate-800 rounded-xl p-3 space-y-1.5">
                <span class="text-[10px] font-bold uppercase text-amber-400">Kompakt-Ablauf (Offline-Lernhilfe):</span>
                ${steps.map(s => `<p class="text-slate-300"><strong class="text-slate-100">${escapeHtml(s.phase)}:</strong> ${escapeHtml(s.text)}</p>`).join('')}
            </div>
            ${!getGeminiApiKey() ? `
                <div class="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 flex items-center justify-between gap-2">
                    <span class="text-amber-300">Für individuelle KI-Erklärungen kannst du optional deinen Gemini API-Key lokal im Browser hinterlegen.</span>
                    <button type="button" onclick="closeAiCoachModal(); openAiSettingsModal();" class="px-2.5 py-1.5 rounded-lg bg-amber-500 text-tactical-950 font-bold shrink-0">Key setzen</button>
                </div>
            ` : '<p class="text-slate-400">Wähle oben einen Schnell-Prompt oder stelle unten deine eigene Frage.</p>'}
        </div>
    `;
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

    const outEl = document.getElementById('ai-coach-output');
    if (outEl) {
        outEl.innerHTML = `
            <div class="flex items-center gap-2 text-xs text-amber-400 py-6 justify-center">
                <span class="w-3 h-3 rounded-full bg-amber-400 animate-ping"></span>
                <span>Coach erstellt Erklärung...</span>
            </div>
        `;
    }

    const tech = appState.techniques.find(t => t.id === activeAiTechId);
    const systemInstruction = [
        'Du bist ein präziser Krav-Maga-Coach für die IKMF-Stufen P1 bis P5.',
        'Antworte immer auf Deutsch, klar strukturiert, knapp und praxisnah (Stichpunkte, saubere Biomechanik, konkrete Hinweise).',
        'Bei Waffen- und Partnertechniken weise kurz auf Trainingswaffen und Instructor-Korrektur hin.'
    ].join(' ');

    const contextBlock = tech
        ? `Stufe: ${tech.level}\nCode: ${tech.code || '-'}\nTechnik (DE): ${tech.name_de}\nOffizieller Lehrplan (EN): ${tech.name_en}\nKurzbeschreibung: ${tech.desc}\nPersönliche Notizen: ${tech.notes || 'Keine'}\n\nFrage: ${question}`
        : question;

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
                    <p class="text-slate-400">Prüfe deine Internetverbindung, deinen API-Key oder das ausgewählte Modell.</p>
                </div>
            `;
        }
    }
}
