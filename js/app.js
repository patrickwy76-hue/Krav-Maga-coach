/* ====================================================
   IKMF KRAV MAGA P1–P5 – SIMPLIFIED CORE APP
   Fokus: Techniken P1–P5 wählen, Erklärungen, Schritt-Guides,
   Offline Video-Studio (IndexedDB) & YouTube Fokus-Player.
==================================================== */

let appState = {
    techniques: JSON.parse(JSON.stringify(DEFAULT_TECHNIQUES)),
    selectedLevel: 'P1'
};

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

function formatShortDateDE(date) {
    const d = date instanceof Date ? date : new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    return `${day}.${month}.`;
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
    }, 3200);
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

/* ----------------------------------------------------
   2. STATE SYNC & BACKWARD COMPATIBILITY
---------------------------------------------------- */
function mapLegacyCategory(cat) {
    const valid = new Set(['striking', 'defense', 'release', 'weapon', 'falls', 'tactics', 'extra']);
    if (valid.has(cat)) return cat;
    if (cat === 'knife') return 'weapon';
    if (cat === 'grappling') return 'release';
    if (cat === 'p1') return 'striking';
    return 'tactics';
}

function syncDefaultTechniques() {
    if (!Array.isArray(appState.techniques)) {
        appState.techniques = JSON.parse(JSON.stringify(DEFAULT_TECHNIQUES));
        return;
    }

    DEFAULT_TECHNIQUES.forEach(def => {
        const saved = appState.techniques.find(t => t.id === def.id);
        if (saved) {
            ['code', 'level', 'category', 'name_de', 'name_en', 'desc'].forEach(key => {
                saved[key] = def[key];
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
        } else {
            t.category = mapLegacyCategory(t.category);
        }
        if (typeof t.notes !== 'string') t.notes = '';
        if (!Array.isArray(t.videos)) t.videos = [];
        const isOwn = !DEFAULT_TECHNIQUE_IDS.includes(t.id) && !OBSOLETE_DEFAULT_IDS.includes(t.id);
        if (isOwn && safeUrl(t.youtube)) {
            t.videos.push({ url: safeUrl(t.youtube), label: '', start: 0 });
        }
        t.youtube = '';
    });
}

function normalizeAppState(raw) {
    const validLevels = ['all', 'P1', 'P2', 'P3', 'P4', 'P5', 'Extra'];
    const merged = Object.assign({
        techniques: JSON.parse(JSON.stringify(DEFAULT_TECHNIQUES)),
        selectedLevel: 'P1'
    }, raw && typeof raw === 'object' ? raw : {});

    merged.selectedLevel = validLevels.includes(merged.selectedLevel) ? merged.selectedLevel : 'P1';
    appState = merged;
    syncDefaultTechniques();
}

function loadAppState() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) normalizeAppState(JSON.parse(stored));
        else normalizeAppState(appState);
    } catch (e) {
        console.warn('Fallback to default state:', e);
        normalizeAppState(null);
    }
}

/* ----------------------------------------------------
   3. LEVEL TABS & TECHNIQUE CATALOG RENDERING
---------------------------------------------------- */
const LEVEL_STYLES = {
    P1: { badge: 'bg-slate-700 text-slate-100', activePill: 'bg-slate-200 text-slate-950 border-slate-200' },
    P2: { badge: 'bg-amber-500 text-tactical-950', activePill: 'bg-amber-500 text-tactical-950 border-amber-500' },
    P3: { badge: 'bg-sky-500 text-slate-950', activePill: 'bg-sky-500 text-slate-950 border-sky-500' },
    P4: { badge: 'bg-violet-500 text-white', activePill: 'bg-violet-500 text-white border-violet-500' },
    P5: { badge: 'bg-emerald-500 text-slate-950', activePill: 'bg-emerald-500 text-slate-950 border-emerald-500' },
    Extra: { badge: 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/40', activePill: 'bg-fuchsia-500 text-white border-fuchsia-500' }
};

function selectLevel(level) {
    appState.selectedLevel = level;
    saveAppState();
    renderLevelPills();
    renderTechniqueCatalog();
}

function renderLevelPills() {
    const container = document.getElementById('level-pills-bar');
    if (!container) return;

    const counts = { all: 0, P1: 0, P2: 0, P3: 0, P4: 0, P5: 0, Extra: 0 };
    appState.techniques.forEach(t => {
        if (t.level !== 'Extra') counts.all++;
        if (counts[t.level] !== undefined) counts[t.level]++;
    });

    const levels = ['P1', 'P2', 'P3', 'P4', 'P5', 'all'];
    if (counts.Extra > 0) levels.push('Extra');

    container.innerHTML = levels.map(lvl => {
        const isActive = appState.selectedLevel === lvl;
        const label = lvl === 'all' ? 'Alle P1–P5' : lvl === 'Extra' ? 'Extras' : lvl;
        const count = counts[lvl] || 0;
        const activeCls = lvl === 'all'
            ? 'bg-amber-500 text-tactical-950 border-amber-500'
            : (LEVEL_STYLES[lvl]?.activePill || 'bg-amber-500 text-tactical-950 border-amber-500');
        const cls = isActive
            ? `${activeCls} font-black shadow-md`
            : 'bg-tactical-900 text-slate-300 border-slate-700 hover:border-slate-500 font-semibold';
        return `
            <button type="button" onclick="selectLevel('${lvl}')" class="px-3.5 py-2 rounded-xl border text-xs sm:text-sm transition-all flex items-center gap-1.5 whitespace-nowrap ${cls}">
                <span>${label}</span>
                <span class="text-[11px] opacity-75">(${count})</span>
            </button>
        `;
    }).join('');
}

function debouncedRenderCatalog() {
    if (catalogSearchDebounce) clearTimeout(catalogSearchDebounce);
    catalogSearchDebounce = setTimeout(() => renderTechniqueCatalog(), 120);
}

function resetCatalogFilters() {
    const searchEl = document.getElementById('catalog-search');
    const catEl = document.getElementById('catalog-category-filter');
    const videoOnlyEl = document.getElementById('catalog-video-only');
    if (searchEl) searchEl.value = '';
    if (catEl) catEl.value = 'all';
    if (videoOnlyEl) videoOnlyEl.checked = false;
    renderTechniqueCatalog();
}

function toggleVisualStepGuide(techId) {
    if (expandedStepGuides.has(techId)) expandedStepGuides.delete(techId);
    else expandedStepGuides.add(techId);
    renderTechniqueCatalog();
}

function buildYouTubeSearchUrl(tech) {
    const q = `IKMF Krav Maga ${tech.level} ${tech.name_en || tech.name_de}`.slice(0, 110);
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
}

function renderTechniqueCatalog() {
    const container = document.getElementById('catalog-cards-container');
    if (!container) return;
    container.innerHTML = '';

    const activeLevel = appState.selectedLevel || 'P1';
    const searchTerm = (document.getElementById('catalog-search')?.value || '').trim().toLowerCase();
    const catFilter = document.getElementById('catalog-category-filter')?.value || 'all';
    const videoOnly = Boolean(document.getElementById('catalog-video-only')?.checked);

    const filtered = appState.techniques.filter(t => {
        const matchesLevel = activeLevel === 'all'
            ? t.level !== 'Extra'
            : t.level === activeLevel;
        if (!matchesLevel) return false;

        const matchesCat = catFilter === 'all' || t.category === catFilter;
        if (!matchesCat) return false;

        if (videoOnly) {
            const hasLocal = typeof getLocalClipsForTech === 'function' && getLocalClipsForTech(t.id).length > 0;
            const hasOwnLinks = Array.isArray(t.videos) && t.videos.length > 0;
            const hasRef = Array.isArray(REFERENCE_VIDEOS[t.id]) && REFERENCE_VIDEOS[t.id].length > 0;
            if (!hasLocal && !hasOwnLinks && !hasRef) return false;
        }

        if (!searchTerm) return true;
        const haystack = [t.level, t.code, t.name_de, t.name_en, t.desc, t.notes].map(v => String(v || '').toLowerCase());
        return haystack.some(v => v.includes(searchTerm));
    });

    const sortRank = t => {
        const idx = DEFAULT_TECHNIQUE_IDS.indexOf(t.id);
        if (idx >= 0) return idx;
        return t.level === 'Extra' ? 2000 : 1000;
    };
    filtered.sort((a, b) => sortRank(a) - sortRank(b));

    const summaryEl = document.getElementById('catalog-summary');
    if (summaryEl) {
        const totalInLevel = appState.techniques.filter(t => activeLevel === 'all' ? t.level !== 'Extra' : t.level === activeLevel).length;
        const hasFilters = Boolean(searchTerm) || catFilter !== 'all' || videoOnly;
        const levelLabel = activeLevel === 'all' ? 'P1–P5' : activeLevel;
        summaryEl.innerHTML = `
            <span>
                <strong class="text-slate-100">${filtered.length}</strong> von ${totalInLevel} Techniken (${escapeHtml(levelLabel)})
            </span>
            ${hasFilters ? '<button type="button" onclick="resetCatalogFilters()" class="text-amber-400 hover:text-amber-300 underline font-semibold">Filter zurücksetzen</button>' : ''}
        `;
    }

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="col-span-1 md:col-span-2 bg-tactical-900 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
                <p class="text-sm font-semibold text-slate-300">Keine Techniken für diese Auswahl gefunden.</p>
                <button type="button" onclick="resetCatalogFilters()" class="px-3.5 py-2 rounded-xl bg-tactical-800 hover:bg-slate-700 border border-slate-700 text-amber-400 text-xs font-bold transition-colors">
                    Filter zurücksetzen
                </button>
            </div>
        `;
        return;
    }

    const catLabelMap = {};
    TECHNIQUE_CATEGORIES.forEach(c => { catLabelMap[c.id] = c.label; });

    const frag = document.createDocumentFragment();
    filtered.forEach(tech => {
        const card = document.createElement('article');
        card.className = 'bg-tactical-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 sm:p-5 space-y-3.5 flex flex-col justify-between transition-colors shadow-sm';

        const lvlStyle = LEVEL_STYLES[tech.level]?.badge || 'bg-slate-700 text-slate-100';
        const localClips = typeof getLocalClipsForTech === 'function' ? getLocalClipsForTech(tech.id) : [];
        const ownVideos = Array.isArray(tech.videos) ? tech.videos : [];
        const refVideos = REFERENCE_VIDEOS[tech.id] || [];
        const steps = getVisualStepsForTechnique(tech);
        const isStepsOpen = expandedStepGuides.has(tech.id);

        const localClipRows = localClips.map(c => {
            const markerBadge = c.markers && c.markers.length ? ` · ${c.markers.length} Marker` : '';
            return `
                <div class="flex items-center justify-between gap-2 bg-tactical-950 border border-emerald-500/30 rounded-lg px-2.5 py-1.5">
                    <button type="button" onclick="openLocalVideoStudio('${escapeHtml(c.id)}')" class="text-emerald-300 hover:text-emerald-200 flex items-center gap-1.5 font-semibold min-w-0 text-left">
                        <i data-lucide="film" class="w-4 h-4 text-emerald-400 shrink-0"></i>
                        <span class="truncate">${escapeHtml(c.title)} <span class="text-slate-500 font-normal">(${formatFileSizeMB(c.size)}${markerBadge})</span></span>
                    </button>
                    <button type="button" aria-label="Lokalen Clip löschen" onclick="deleteLocalVideoClip('${escapeHtml(c.id)}')" title="Lokalen Clip löschen" class="text-slate-500 hover:text-red-400 px-1">✕</button>
                </div>`;
        }).join('');

        const ownVideoRows = ownVideos.map((v, idx) => {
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
                <div class="flex items-center justify-between gap-2 bg-tactical-950 border border-slate-800 rounded-lg px-2.5 py-1.5">
                    ${triggerHtml}
                    <button type="button" aria-label="Video-Link entfernen" data-id="${escapeHtml(tech.id)}" data-idx="${idx}" onclick="removeTechniqueVideo(this.dataset.id, Number(this.dataset.idx))" title="Video-Link entfernen" class="text-slate-500 hover:text-red-400 px-1">✕</button>
                </div>`;
        }).join('');

        const refVideoRows = refVideos.map(v => {
            const href = safeUrl(v.url);
            if (!href) return '';
            const ytId = extractYouTubeId(href);
            if (ytId) {
                return `
                    <button type="button" data-ytid="${escapeHtml(ytId)}" data-start="0" data-title="${escapeHtml(v.title)}" data-sub="${escapeHtml((tech.code ? tech.code + ' – ' : '') + tech.name_de)}" data-url="${escapeHtml(href)}" onclick="openVideoPlayerModal(this.dataset.ytid, Number(this.dataset.start), this.dataset.title, this.dataset.sub, this.dataset.url)" class="text-sky-300 hover:text-sky-200 flex items-center gap-1.5 min-w-0 text-left w-full py-0.5">
                        <i data-lucide="play-circle" class="w-4 h-4 text-sky-400 shrink-0"></i>
                        <span class="truncate">${escapeHtml(v.title)}${v.channel ? ` <span class="text-slate-500">· ${escapeHtml(v.channel)}</span>` : ''}</span>
                    </button>`;
            }
            return `
                <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="text-sky-300 hover:text-sky-200 flex items-center gap-1.5 min-w-0 py-0.5">
                    <i data-lucide="play-circle" class="w-4 h-4 text-sky-400 shrink-0"></i>
                    <span class="truncate">${escapeHtml(v.title)}${v.channel ? ` <span class="text-slate-500">· ${escapeHtml(v.channel)}</span>` : ''}</span>
                </a>`;
        }).join('');

        const totalVideos = localClips.length + ownVideos.length + refVideos.length;

        card.innerHTML = `
            <div class="space-y-3">
                <!-- Header: Level, Code, Category & Video Count -->
                <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                        <div class="flex flex-wrap items-center gap-1.5">
                            <span class="text-[10px] font-black px-2 py-0.5 rounded ${lvlStyle}">${escapeHtml(tech.code || tech.level)}</span>
                            <span class="text-[10px] px-2 py-0.5 rounded bg-tactical-950 text-slate-400 border border-slate-800">${escapeHtml(catLabelMap[tech.category] || tech.category)}</span>
                        </div>
                        <h2 class="font-bold text-slate-100 text-sm sm:text-base mt-1.5 leading-snug">${escapeHtml(tech.name_de)}</h2>
                        <p class="text-[11px] text-slate-500 italic font-mono mt-0.5 leading-snug">${escapeHtml(tech.name_en)}</p>
                    </div>
                    ${totalVideos > 0 ? `<span class="text-[10px] font-bold px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shrink-0">${totalVideos} Video${totalVideos === 1 ? '' : 's'}</span>` : ''}
                </div>

                <!-- Erklärung -->
                <p class="text-xs sm:text-[13px] text-slate-300 leading-relaxed">${escapeHtml(tech.desc)}</p>

                <!-- 4-Schritt-Lernkarte (aufklappbar) -->
                <div class="bg-tactical-950 border border-slate-800 rounded-xl p-2.5 space-y-2">
                    <button type="button" onclick="toggleVisualStepGuide('${escapeHtml(tech.id)}')" class="w-full flex items-center justify-between text-[11px] font-bold text-amber-400 hover:text-amber-300 transition-colors">
                        <span class="flex items-center gap-1.5"><i data-lucide="list-ordered" class="w-3.5 h-3.5"></i> Schritt-für-Schritt Erklärung (4 Phasen)</span>
                        <span class="text-slate-400">${isStepsOpen ? 'Einklappen ▴' : 'Anzeigen ▾'}</span>
                    </button>
                    ${isStepsOpen ? `
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                            ${steps.map(s => `
                                <div class="bg-tactical-900 border border-slate-800 rounded-lg p-2 space-y-0.5">
                                    <span class="text-[10px] font-bold text-amber-400 block">${escapeHtml(s.phase)}</span>
                                    <p class="text-[11px] text-slate-300 leading-snug">${escapeHtml(s.text)}</p>
                                </div>
                            `).join('')}
                        </div>
                    ` : ''}
                </div>

                <!-- Videos Section -->
                <div class="space-y-2 text-xs">
                    ${localClipRows ? `
                        <div class="space-y-1.5">
                            <span class="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">Eigene Offline-Clips (Zeitlupe, A–B Loop & Marker)</span>
                            ${localClipRows}
                        </div>` : ''}
                    ${ownVideoRows ? `
                        <div class="space-y-1.5">
                            <span class="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">Meine Video-Links</span>
                            ${ownVideoRows}
                        </div>` : ''}
                    ${refVideoRows ? `
                        <div class="space-y-1">
                            <span class="text-[10px] font-bold text-sky-400 uppercase tracking-wider block">Referenzvideos (Fremdvideos – kann abweichen)</span>
                            ${refVideoRows}
                        </div>` : ''}
                </div>

                <!-- Persönliche Notizen -->
                <div>
                    <textarea data-id="${escapeHtml(tech.id)}" oninput="scheduleTechniqueNoteSave(this.dataset.id, this.value)" onchange="updateTechniqueNote(this.dataset.id, this.value)" rows="2" placeholder="Eigene Notizen / Trainer-Hinweise..." class="w-full bg-tactical-950 text-xs text-slate-300 border border-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-amber-500">${escapeHtml(tech.notes)}</textarea>
                </div>
            </div>

            <!-- Action Footer -->
            <div class="pt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 text-xs">
                <div class="flex flex-wrap items-center gap-3">
                    <button type="button" data-id="${escapeHtml(tech.id)}" onclick="triggerLocalVideoUpload(this.dataset.id)" class="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1" title="Eigenes Video mit Handy aufnehmen oder aus Galerie laden">
                        <i data-lucide="video" class="w-3.5 h-3.5"></i> Clip aufnehmen / laden
                    </button>
                    <button type="button" data-id="${escapeHtml(tech.id)}" onclick="openVideoModal(this.dataset.id)" class="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1">
                        <i data-lucide="link" class="w-3.5 h-3.5"></i> Video-Link
                    </button>
                    <a href="${escapeHtml(buildYouTubeSearchUrl(tech))}" target="_blank" rel="noopener noreferrer" class="text-slate-400 hover:text-sky-300 font-medium flex items-center gap-1" title="Auf YouTube nach Videos zu dieser Technik suchen">
                        <i data-lucide="search" class="w-3.5 h-3.5"></i> YouTube
                    </a>
                    <button type="button" data-id="${escapeHtml(tech.id)}" onclick="openAiCoachForTechnique(this.dataset.id)" class="text-slate-300 hover:text-amber-300 font-semibold flex items-center gap-1">
                        <i data-lucide="sparkles" class="w-3.5 h-3.5 text-amber-400"></i> Coach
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

/* ----------------------------------------------------
   4. VIDEO LINKS & YOUTUBE FOKUS-PLAYER
---------------------------------------------------- */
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

function buildVideoLink(video) {
    const url = safeUrl(video && video.url);
    if (!url) return '';
    if (!video.start || !isYouTubeUrl(url)) return url;
    const u = new URL(url);
    u.searchParams.set('t', `${video.start}s`);
    return u.toString();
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

/* ----------------------------------------------------
   5. NOTES & CUSTOM TECHNIQUES
---------------------------------------------------- */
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
    const lvlSel = document.getElementById('custom-tech-level');
    if (lvlSel && ['P1', 'P2', 'P3', 'P4', 'P5'].includes(appState.selectedLevel)) {
        lvlSel.value = appState.selectedLevel;
    }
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
        desc: desc || 'Eigene Technik aus dem Training.',
        youtube: '',
        videos: ytSafe ? [{ url: ytSafe, label: '', start: 0 }] : [],
        notes: ''
    };

    appState.techniques.push(newTech);
    saveAppState();
    closeAddTechniqueModal();
    renderLevelPills();
    renderTechniqueCatalog();
    showToast(`"${name}" zu ${level} hinzugefügt.`, 'success');
}

function deleteTechnique(techId) {
    if (DEFAULT_TECHNIQUE_IDS.includes(techId)) return;
    const tech = appState.techniques.find(t => t.id === techId);
    if (!tech) return;
    if (!confirm(`"${tech.name_de}" wirklich löschen? Notizen und Video-Links gehen verloren.`)) return;
    appState.techniques = appState.techniques.filter(t => t.id !== techId);
    saveAppState();
    renderLevelPills();
    renderTechniqueCatalog();
    showToast('Technik gelöscht.', 'info');
}

/* ----------------------------------------------------
   6. BACKUP & SYNC (JSON EXPORT / IMPORT)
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
    downloadAnchor.setAttribute("download", `ikmf-p1-p5-backup-${todayStr}.json`);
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
        showToast(ok ? 'Backup in die Zwischenablage kopiert!' : 'Kopieren fehlgeschlagen.', ok ? 'success' : 'error');
    } catch (err) {
        showToast('Kopieren fehlgeschlagen.', 'error');
    }
    document.body.removeChild(tempTextArea);
}

function applyImportedBackup(parsed) {
    if (!parsed || !Array.isArray(parsed.techniques)) {
        showToast('Ungültiges Backup-Format.', 'error');
        return false;
    }
    normalizeAppState(parsed);
    saveAppState();
    closeBackupModal();
    renderLevelPills();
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
            applyImportedBackup(JSON.parse(e.target.result));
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
        if (applyImportedBackup(JSON.parse(text)) && area) area.value = '';
    } catch (e) {
        showToast('Syntax-Fehler im JSON-Code.', 'error');
    }
}

function resetAllAppData() {
    if (confirm('Möchtest du wirklich alle Notizen, eigenen Techniken und Video-Links zurücksetzen? (Lokale Offline-Clips bleiben erhalten.)')) {
        localStorage.removeItem(STORAGE_KEY);
        location.reload();
    }
}

/* ----------------------------------------------------
   7. INIT & KEYBOARD SHORTCUTS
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
    renderLevelPills();
    renderTechniqueCatalog();
    if (typeof updateAiStatusIndicator === 'function') updateAiStatusIndicator();
    if (typeof initVideoStudioStore === 'function') initVideoStudioStore();
    refreshIcons();
};
