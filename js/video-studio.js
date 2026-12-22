/* ====================================================
   IKMF P2 COACH – LOCAL REFERENCE VIDEO STUDIO (IndexedDB)
   Private on-device video clips + Slow-Mo + A-B Loop + Step Markers
==================================================== */

const VIDEO_DB_NAME = 'ikmf_p2_video_studio_db_v1';
const VIDEO_DB_VERSION = 1;
const VIDEO_STORE_NAME = 'clips';

let videoDbPromise = null;
let localVideoIndex = {}; // { [techId]: [{ id, techId, title, size, createdAt, markers }] }
let pendingLocalVideoTechId = null;

// Active Studio Player State
let activeStudioClip = null;
let activeStudioObjectUrl = null;
let studioLoopA = null;
let studioLoopB = null;
let studioLoopEnabled = false;

function openVideoStudioDb() {
    if (!('indexedDB' in window)) {
        return Promise.reject(new Error('IndexedDB wird von diesem Browser nicht unterstützt.'));
    }
    if (videoDbPromise) return videoDbPromise;

    videoDbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open(VIDEO_DB_NAME, VIDEO_DB_VERSION);
        req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(VIDEO_STORE_NAME)) {
                const store = db.createObjectStore(VIDEO_STORE_NAME, { keyPath: 'id' });
                store.createIndex('by_tech', 'techId', { unique: false });
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('IndexedDB konnte nicht geöffnet werden.'));
    });
    return videoDbPromise;
}

async function refreshLocalVideoIndex() {
    try {
        const db = await openVideoStudioDb();
        const clips = await new Promise((resolve, reject) => {
            const tx = db.transaction(VIDEO_STORE_NAME, 'readonly');
            const store = tx.objectStore(VIDEO_STORE_NAME);
            const req = store.getAll();
            req.onsuccess = () => resolve(req.result || []);
            req.onerror = () => reject(req.error);
        });

        const nextIndex = {};
        clips.forEach(c => {
            if (!c || !c.techId) return;
            if (!nextIndex[c.techId]) nextIndex[c.techId] = [];
            nextIndex[c.techId].push({
                id: c.id,
                techId: c.techId,
                title: c.title || 'Eigener Clip',
                size: c.size || (c.blob ? c.blob.size : 0),
                createdAt: c.createdAt || '',
                markers: Array.isArray(c.markers) ? c.markers : []
            });
        });
        Object.values(nextIndex).forEach(arr => {
            arr.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
        });
        localVideoIndex = nextIndex;
        return localVideoIndex;
    } catch (err) {
        console.warn('Video Studio Index unavailable:', err);
        localVideoIndex = {};
        return localVideoIndex;
    }
}

async function initVideoStudioStore() {
    await refreshLocalVideoIndex();
    if (typeof renderTechniqueCatalog === 'function' && appState && appState.activeTab === 'catalog') {
        renderTechniqueCatalog();
    }
}

function getLocalClipsForTech(techId) {
    return localVideoIndex[techId] || [];
}

function formatFileSizeMB(bytes) {
    const num = Number(bytes) || 0;
    if (num < 1024 * 1024) return `${Math.max(1, Math.round(num / 1024))} KB`;
    return `${(num / (1024 * 1024)).toFixed(1)} MB`;
}

function formatClipTime(secs) {
    const s = Math.max(0, Number(secs) || 0);
    const m = Math.floor(s / 60);
    const rem = Math.floor(s % 60);
    const tenths = Math.floor((s % 1) * 10);
    return `${m}:${String(rem).padStart(2, '0')}.${tenths}`;
}

function triggerLocalVideoUpload(techId) {
    if (!('indexedDB' in window)) {
        showToast('Lokaler Videospeicher wird von diesem Browser nicht unterstützt.', 'error');
        return;
    }
    pendingLocalVideoTechId = techId;
    const input = document.getElementById('local-video-file-input');
    if (input) {
        input.value = '';
        input.click();
    }
}

async function handleLocalVideoFileSelected(event) {
    const file = event.target.files && event.target.files[0];
    const techId = pendingLocalVideoTechId;
    event.target.value = '';
    if (!file || !techId) return;

    if (!file.type.startsWith('video/')) {
        showToast('Bitte eine gültige Videodatei auswählen oder aufnehmen.', 'error');
        return;
    }

    const cleanName = (file.name || '')
        .replace(/\.[^.]+$/, '')
        .replace(/[_-]+/g, ' ')
        .trim();
    const todayShort = typeof formatShortDateDE === 'function' ? formatShortDateDE(new Date()) : '';
    const title = cleanName && cleanName.length <= 48 ? cleanName : `Clip ${todayShort}`;

    const clipRecord = {
        id: `clip_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        techId: techId,
        title: title,
        mimeType: file.type || 'video/mp4',
        size: file.size || 0,
        createdAt: new Date().toISOString(),
        blob: file,
        markers: []
    };

    try {
        const db = await openVideoStudioDb();
        await new Promise((resolve, reject) => {
            const tx = db.transaction(VIDEO_STORE_NAME, 'readwrite');
            tx.objectStore(VIDEO_STORE_NAME).put(clipRecord);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });

        await refreshLocalVideoIndex();
        if (typeof renderTechniqueCatalog === 'function') renderTechniqueCatalog();
        showToast(`Clip lokal gespeichert (${formatFileSizeMB(file.size)}) – 100 % offline verfügbar.`, 'success');
        openLocalVideoStudio(clipRecord.id);
    } catch (err) {
        console.error('Failed saving clip:', err);
        showToast('Video konnte nicht lokal gespeichert werden (evtl. Gerätespeicher voll).', 'error');
    }
}

async function loadClipById(clipId) {
    const db = await openVideoStudioDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(VIDEO_STORE_NAME, 'readonly');
        const req = tx.objectStore(VIDEO_STORE_NAME).get(clipId);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
    });
}

async function saveClipRecord(clip) {
    const db = await openVideoStudioDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(VIDEO_STORE_NAME, 'readwrite');
        tx.objectStore(VIDEO_STORE_NAME).put(clip);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

async function openLocalVideoStudio(clipId) {
    try {
        const clip = await loadClipById(clipId);
        if (!clip || !clip.blob) {
            showToast('Lokaler Clip nicht gefunden.', 'error');
            return;
        }

        if (activeStudioObjectUrl) {
            URL.revokeObjectURL(activeStudioObjectUrl);
            activeStudioObjectUrl = null;
        }

        activeStudioClip = clip;
        if (!Array.isArray(activeStudioClip.markers)) activeStudioClip.markers = [];
        studioLoopA = null;
        studioLoopB = null;
        studioLoopEnabled = false;

        const tech = appState.techniques.find(t => t.id === clip.techId);
        document.getElementById('studio-modal-title').textContent = clip.title || 'Lokaler Referenz-Clip';
        document.getElementById('studio-modal-subtitle').textContent = tech
            ? `${tech.code ? tech.code + ' – ' : ''}${tech.name_de} · ${formatFileSizeMB(clip.size)}`
            : formatFileSizeMB(clip.size);

        const videoEl = document.getElementById('studio-video-el');
        activeStudioObjectUrl = URL.createObjectURL(clip.blob);
        videoEl.src = activeStudioObjectUrl;
        videoEl.playbackRate = 1;
        videoEl.load();

        setStudioPlaybackRate(1);
        updateStudioLoopUI();
        renderStudioMarkers();

        const markerInput = document.getElementById('studio-marker-label');
        if (markerInput) markerInput.value = '';

        document.getElementById('local-video-studio-modal').classList.remove('hidden');
        refreshIcons();
    } catch (err) {
        console.error('Error opening local video studio:', err);
        showToast('Fehler beim Laden des lokalen Videos.', 'error');
    }
}

function closeLocalVideoStudio() {
    const modal = document.getElementById('local-video-studio-modal');
    if (modal) modal.classList.add('hidden');

    const videoEl = document.getElementById('studio-video-el');
    if (videoEl) {
        videoEl.pause();
        videoEl.removeAttribute('src');
        videoEl.load();
    }
    if (activeStudioObjectUrl) {
        URL.revokeObjectURL(activeStudioObjectUrl);
        activeStudioObjectUrl = null;
    }
    activeStudioClip = null;
    studioLoopEnabled = false;
}

function setStudioPlaybackRate(rate) {
    const videoEl = document.getElementById('studio-video-el');
    const numericRate = Number(rate) || 1;
    if (videoEl) videoEl.playbackRate = numericRate;

    document.querySelectorAll('.studio-speed-btn').forEach(btn => {
        const isSelected = Number(btn.dataset.speed) === numericRate;
        btn.className = isSelected
            ? 'studio-speed-btn px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-tactical-950 transition-colors'
            : 'studio-speed-btn px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-tactical-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-colors';
    });
}

function studioStepTime(deltaSeconds) {
    const videoEl = document.getElementById('studio-video-el');
    if (!videoEl || !Number.isFinite(videoEl.duration)) return;
    const next = Math.min(videoEl.duration, Math.max(0, videoEl.currentTime + deltaSeconds));
    videoEl.currentTime = next;
}

function setStudioLoopPoint(which) {
    const videoEl = document.getElementById('studio-video-el');
    if (!videoEl) return;
    const now = Number(videoEl.currentTime.toFixed(2));
    if (which === 'A') {
        studioLoopA = now;
        if (studioLoopB !== null && studioLoopB <= studioLoopA) studioLoopB = null;
    } else {
        studioLoopB = now;
        if (studioLoopA === null) studioLoopA = 0;
        if (studioLoopB < studioLoopA) {
            const tmp = studioLoopA;
            studioLoopA = studioLoopB;
            studioLoopB = tmp;
        }
        if (studioLoopB - studioLoopA >= 0.3) {
            studioLoopEnabled = true;
            videoEl.currentTime = studioLoopA;
            videoEl.play().catch(() => {});
        }
    }
    updateStudioLoopUI();
}

function toggleStudioLoop() {
    if (studioLoopA === null || studioLoopB === null || studioLoopB - studioLoopA < 0.3) {
        showToast('Setze zuerst Startpunkt A und Endpunkt B für den Loop.', 'warning');
        return;
    }
    studioLoopEnabled = !studioLoopEnabled;
    if (studioLoopEnabled) {
        const videoEl = document.getElementById('studio-video-el');
        if (videoEl) {
            videoEl.currentTime = studioLoopA;
            videoEl.play().catch(() => {});
        }
    }
    updateStudioLoopUI();
}

function clearStudioLoop() {
    studioLoopA = null;
    studioLoopB = null;
    studioLoopEnabled = false;
    updateStudioLoopUI();
}

function updateStudioLoopUI() {
    const statusEl = document.getElementById('studio-loop-status');
    const toggleBtn = document.getElementById('btn-studio-loop-toggle');
    if (statusEl) {
        if (studioLoopA !== null && studioLoopB !== null) {
            statusEl.textContent = `A–B: ${formatClipTime(studioLoopA)} → ${formatClipTime(studioLoopB)}${studioLoopEnabled ? ' (AKTIV)' : ''}`;
        } else if (studioLoopA !== null) {
            statusEl.textContent = `Start A: ${formatClipTime(studioLoopA)} · wähle Ende B`;
        } else {
            statusEl.textContent = 'Kein A–B Loop gesetzt';
        }
    }
    if (toggleBtn) {
        toggleBtn.className = studioLoopEnabled
            ? 'px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 transition-colors'
            : 'px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-tactical-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-colors';
        toggleBtn.textContent = studioLoopEnabled ? 'Loop: AN' : 'Loop: AUS';
    }
}

function onStudioVideoTimeUpdate() {
    const videoEl = document.getElementById('studio-video-el');
    if (!videoEl) return;
    if (studioLoopEnabled && studioLoopA !== null && studioLoopB !== null && videoEl.currentTime >= studioLoopB) {
        videoEl.currentTime = studioLoopA;
        if (videoEl.paused) videoEl.play().catch(() => {});
    }
}

function renderStudioMarkers() {
    const listEl = document.getElementById('studio-markers-list');
    if (!listEl) return;
    const markers = (activeStudioClip && Array.isArray(activeStudioClip.markers)) ? activeStudioClip.markers : [];
    if (!markers.length) {
        listEl.innerHTML = '<p class="text-[11px] text-slate-500 italic">Noch keine Schritt-Marker. Pausiere an einer Schlüsselstelle (z. B. Pluck, Konter, Scan) und füge einen Marker hinzu.</p>';
        return;
    }

    listEl.innerHTML = markers.map(m => `
        <div class="inline-flex items-center gap-1.5 bg-tactical-950 border border-slate-700 hover:border-amber-500/50 rounded-lg px-2.5 py-1 text-xs transition-colors">
            <button type="button" onclick="jumpToStudioMarker(${Number(m.time)})" class="flex items-center gap-1.5 text-left">
                <span class="font-mono font-bold text-amber-400">${formatClipTime(m.time)}</span>
                <span class="text-slate-200 font-medium">${escapeHtml(m.label)}</span>
            </button>
            <button type="button" aria-label="Marker löschen" onclick="deleteStudioMarker('${escapeHtml(m.id)}')" class="text-slate-500 hover:text-red-400 pl-1">✕</button>
        </div>
    `).join('');
}

async function addStudioStepMarker(e) {
    if (e) e.preventDefault();
    if (!activeStudioClip) return;
    const videoEl = document.getElementById('studio-video-el');
    const labelInput = document.getElementById('studio-marker-label');
    if (!videoEl || !labelInput) return;

    const label = labelInput.value.trim() || `Schritt ${(activeStudioClip.markers?.length || 0) + 1}`;
    const time = Number((videoEl.currentTime || 0).toFixed(1));
    if (!Array.isArray(activeStudioClip.markers)) activeStudioClip.markers = [];

    activeStudioClip.markers.push({
        id: `mk_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        time: time,
        label: label
    });
    activeStudioClip.markers.sort((a, b) => a.time - b.time);

    try {
        await saveClipRecord(activeStudioClip);
        await refreshLocalVideoIndex();
        labelInput.value = '';
        renderStudioMarkers();
        if (typeof renderTechniqueCatalog === 'function') renderTechniqueCatalog();
        showToast(`Marker "${label}" bei ${formatClipTime(time)} gespeichert.`, 'success');
    } catch (err) {
        showToast('Marker konnte nicht gespeichert werden.', 'error');
    }
}

function quickFillStudioMarker(text) {
    const input = document.getElementById('studio-marker-label');
    if (input) {
        input.value = text;
        addStudioStepMarker();
    }
}

function jumpToStudioMarker(seconds) {
    const videoEl = document.getElementById('studio-video-el');
    if (!videoEl) return;
    videoEl.currentTime = Math.max(0, Number(seconds) || 0);
    videoEl.play().catch(() => {});
}

async function deleteStudioMarker(markerId) {
    if (!activeStudioClip || !Array.isArray(activeStudioClip.markers)) return;
    activeStudioClip.markers = activeStudioClip.markers.filter(m => m.id !== markerId);
    try {
        await saveClipRecord(activeStudioClip);
        await refreshLocalVideoIndex();
        renderStudioMarkers();
        if (typeof renderTechniqueCatalog === 'function') renderTechniqueCatalog();
    } catch (err) {
        showToast('Marker konnte nicht gelöscht werden.', 'error');
    }
}

async function renameActiveStudioClip() {
    if (!activeStudioClip) return;
    const nextTitle = prompt('Neuer Titel für diesen Referenz-Clip:', activeStudioClip.title || '');
    if (nextTitle === null) return;
    const trimmed = nextTitle.trim();
    if (!trimmed) return;
    activeStudioClip.title = trimmed;
    try {
        await saveClipRecord(activeStudioClip);
        await refreshLocalVideoIndex();
        document.getElementById('studio-modal-title').textContent = trimmed;
        if (typeof renderTechniqueCatalog === 'function') renderTechniqueCatalog();
        showToast('Clip umbenannt.', 'success');
    } catch (err) {
        showToast('Umbenennen fehlgeschlagen.', 'error');
    }
}

async function deleteLocalVideoClip(clipId) {
    if (!confirm('Diesen lokalen Referenz-Clip dauerhaft vom Gerät löschen?')) return;
    try {
        const db = await openVideoStudioDb();
        await new Promise((resolve, reject) => {
            const tx = db.transaction(VIDEO_STORE_NAME, 'readwrite');
            tx.objectStore(VIDEO_STORE_NAME).delete(clipId);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
        if (activeStudioClip && activeStudioClip.id === clipId) {
            closeLocalVideoStudio();
        }
        await refreshLocalVideoIndex();
        if (typeof renderTechniqueCatalog === 'function') renderTechniqueCatalog();
        showToast('Lokaler Clip gelöscht.', 'info');
    } catch (err) {
        showToast('Clip konnte nicht gelöscht werden.', 'error');
    }
}
