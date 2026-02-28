import { EventEmitter } from 'events';
import { readFileSync, writeFileSync, mkdirSync, unlinkSync, readdirSync } from 'fs';
import { join } from 'path';
const STATE_FILE = join(process.cwd(), '.midi-fractal-state.json');
const COMPOSITIONS_DIR = join(process.cwd(), 'compositions');
function defaultComposition() {
    return {
        metadata: {
            title: 'Untitled',
            tempo: 120,
            key: { root: 'C', mode: 'major' },
            timeSignature: { numerator: 4, denominator: 4 },
        },
        tracks: [],
        history: [],
        visuals: { avatars: [], fractalInfluences: [] },
    };
}
export class CompositionState extends EventEmitter {
    composition;
    currentTheme = 'auto';
    visualizationMode = 'julia';
    constructor() {
        super();
        mkdirSync(COMPOSITIONS_DIR, { recursive: true });
        this.composition = this.loadFromDisk() ?? defaultComposition();
        this.composition.visuals ??= { avatars: [], fractalInfluences: [] };
        this.visualizationMode = this.composition.visualizationMode ?? 'julia';
    }
    loadFromDisk() {
        try {
            const data = readFileSync(STATE_FILE, 'utf-8');
            return JSON.parse(data);
        }
        catch {
            return null;
        }
    }
    saveToDisk() {
        try {
            writeFileSync(STATE_FILE, JSON.stringify(this.composition, null, 2));
        }
        catch {
            // Silently ignore write errors
        }
    }
    logAction(action, details) {
        this.composition.history.push({
            timestamp: Date.now(),
            action,
            details,
        });
    }
    emitChange() {
        this.saveToDisk();
        this.emit('change', this.composition);
    }
    emitVisualsChange() {
        this.saveToDisk();
        this.emit('visuals_change', this.composition.visuals);
    }
    getComposition() {
        return this.composition;
    }
    getHistory() {
        return this.composition.history;
    }
    createTrack(name, instrument) {
        const track = {
            id: crypto.randomUUID(),
            name,
            instrument,
            notes: [],
            muted: false,
            volume: 0.8,
        };
        this.composition.tracks.push(track);
        this.logAction('create_track', `Created track "${name}" (${instrument})`);
        this.emitChange();
        return track;
    }
    deleteTrack(trackId) {
        const idx = this.composition.tracks.findIndex(t => t.id === trackId);
        if (idx === -1)
            throw new Error(`Track not found: ${trackId}`);
        const name = this.composition.tracks[idx].name;
        if (this.composition.visuals) {
            this.composition.visuals.avatars = this.composition.visuals.avatars.filter(a => a.trackId !== trackId);
            this.composition.visuals.fractalInfluences = this.composition.visuals.fractalInfluences.filter(f => f.trackId !== trackId);
        }
        this.composition.tracks.splice(idx, 1);
        this.logAction('delete_track', `Deleted track "${name}"`);
        this.emitChange();
    }
    clearTrack(trackId) {
        const track = this.composition.tracks.find(t => t.id === trackId);
        if (!track)
            throw new Error(`Track not found: ${trackId}`);
        track.notes = [];
        this.logAction('clear_track', `Cleared all notes from track "${track.name}"`);
        this.emitChange();
    }
    addNotes(trackId, notes) {
        const track = this.composition.tracks.find(t => t.id === trackId);
        if (!track)
            throw new Error(`Track not found: ${trackId}`);
        const fullNotes = notes.map(n => ({
            ...n,
            trackId,
        }));
        track.notes.push(...fullNotes);
        this.logAction('add_notes', `Added ${fullNotes.length} notes to track "${track.name}"`);
        this.emitChange();
        return fullNotes;
    }
    setTempo(bpm) {
        this.composition.metadata.tempo = bpm;
        this.logAction('set_tempo', `Set tempo to ${bpm} BPM`);
        this.emitChange();
    }
    setKey(root, mode) {
        this.composition.metadata.key = { root, mode };
        this.logAction('set_key', `Set key to ${root} ${mode}`);
        this.emitChange();
    }
    setTimeSignature(numerator, denominator) {
        this.composition.metadata.timeSignature = { numerator, denominator };
        this.logAction('set_time_signature', `Set time signature to ${numerator}/${denominator}`);
        this.emitChange();
    }
    saveComposition(name) {
        this.composition.metadata.title = name;
        const filePath = join(COMPOSITIONS_DIR, name + '.json');
        writeFileSync(filePath, JSON.stringify(this.composition, null, 2));
        this.logAction('save_composition', `Saved composition as "${name}"`);
        this.emitChange();
    }
    loadComposition(name) {
        const filePath = join(COMPOSITIONS_DIR, name + '.json');
        const data = readFileSync(filePath, 'utf-8');
        this.composition = JSON.parse(data);
        this.logAction('load_composition', `Loaded composition "${name}"`);
        this.emitChange();
    }
    deleteComposition(name) {
        const filePath = join(COMPOSITIONS_DIR, name + '.json');
        unlinkSync(filePath);
    }
    listCompositions() {
        try {
            const files = readdirSync(COMPOSITIONS_DIR);
            return files
                .filter(f => f.endsWith('.json'))
                .map(f => {
                const data = readFileSync(join(COMPOSITIONS_DIR, f), 'utf-8');
                const comp = JSON.parse(data);
                return {
                    name: f.replace(/\.json$/, ''),
                    title: comp.metadata.title,
                    tempo: comp.metadata.tempo,
                    key: comp.metadata.key,
                    trackCount: comp.tracks.length,
                };
            });
        }
        catch {
            return [];
        }
    }
    // ── Track Controls ───────────────────────────────────────
    muteTrack(trackId, muted) {
        const track = this.composition.tracks.find(t => t.id === trackId);
        if (!track)
            throw new Error(`Track not found: ${trackId}`);
        track.muted = muted;
        this.logAction('mute_track', `${muted ? 'Muted' : 'Unmuted'} track "${track.name}"`);
        this.emitChange();
    }
    setTrackVolume(trackId, volume) {
        const track = this.composition.tracks.find(t => t.id === trackId);
        if (!track)
            throw new Error(`Track not found: ${trackId}`);
        track.volume = Math.max(0, Math.min(1, volume));
        this.logAction('set_track_volume', `Set volume of track "${track.name}" to ${track.volume}`);
        this.emitChange();
    }
    // ── Agent Visuals ──────────────────────────────────────────
    getAgentVisuals() {
        return this.composition.visuals;
    }
    setTrackAvatar(trackId, avatar) {
        const track = this.composition.tracks.find(t => t.id === trackId);
        if (!track)
            throw new Error(`Track not found: ${trackId}`);
        const position = avatar.position ?? this.autoPosition(trackId);
        const hueShift = avatar.hueShift ?? this.instrumentHue(trackId);
        const full = {
            trackId,
            svgContent: avatar.svgContent,
            position,
            scale: avatar.scale,
            hueShift,
            animation: avatar.animation,
        };
        const visuals = this.composition.visuals;
        const idx = visuals.avatars.findIndex(a => a.trackId === trackId);
        if (idx >= 0) {
            visuals.avatars[idx] = full;
        }
        else {
            visuals.avatars.push(full);
        }
        this.logAction('set_track_avatar', `Set avatar for track "${track.name}"`);
        this.emitVisualsChange();
    }
    setFractalInfluence(trackId, influence) {
        const track = this.composition.tracks.find(t => t.id === trackId);
        if (!track)
            throw new Error(`Track not found: ${trackId}`);
        const full = {
            trackId,
            juliaCOffset: influence.juliaCOffset,
            colorShiftOffset: influence.colorShiftOffset,
            zoomFactor: influence.zoomFactor,
            intensity: influence.intensity,
        };
        const visuals = this.composition.visuals;
        const idx = visuals.fractalInfluences.findIndex(f => f.trackId === trackId);
        if (idx >= 0) {
            visuals.fractalInfluences[idx] = full;
        }
        else {
            visuals.fractalInfluences.push(full);
        }
        this.logAction('set_fractal_influence', `Set fractal influence for track "${track.name}"`);
        this.emitVisualsChange();
    }
    removeTrackAvatar(trackId) {
        const track = this.composition.tracks.find(t => t.id === trackId);
        if (!track)
            throw new Error(`Track not found: ${trackId}`);
        const visuals = this.composition.visuals;
        visuals.avatars = visuals.avatars.filter(a => a.trackId !== trackId);
        visuals.fractalInfluences = visuals.fractalInfluences.filter(f => f.trackId !== trackId);
        this.logAction('remove_track_avatar', `Removed avatar for track "${track.name}"`);
        this.emitVisualsChange();
    }
    autoPosition(trackId) {
        const idx = this.composition.tracks.findIndex(t => t.id === trackId);
        const total = this.composition.tracks.length;
        const angle = (idx / total) * 2 * Math.PI;
        return {
            x: 0.5 + 0.3 * Math.cos(angle),
            y: 0.5 + 0.3 * Math.sin(angle),
        };
    }
    instrumentHue(trackId) {
        const track = this.composition.tracks.find(t => t.id === trackId);
        if (!track)
            return 0;
        const hueMap = {
            piano: 45,
            strings: 270,
            bass: 200,
            synth: 160,
            drums: 20,
            organ: 30,
            bells: 180,
            pluck: 90,
            pad: 240,
            lead: 320,
            brass: 50,
            woodwind: 120,
            marimba: 60,
            harp: 300,
            guitar: 75,
            sitar: 35,
            kalimba: 150,
        };
        return hueMap[track.instrument];
    }
    // ── Theme Management ──────────────────────────────────────
    getTheme() {
        return this.currentTheme;
    }
    setTheme(themeId) {
        this.currentTheme = themeId;
        this.logAction('set_theme', `Set visual theme to "${themeId}"`);
        this.emit('theme_change', themeId);
    }
    // ── Visualization Mode ─────────────────────────────────────
    getVisualizationMode() {
        return this.visualizationMode;
    }
    setVisualizationMode(mode) {
        this.visualizationMode = mode;
        this.composition.visualizationMode = mode;
        this.logAction('set_visualization_mode', `Set visualization mode to "${mode}"`);
        this.emit('visualization_mode_change', mode);
        this.saveToDisk();
    }
    // ── Automation ───────────────────────────────────────────
    addAutomation(trackId, param, points) {
        // Tempo automation doesn't require a track
        if (param !== 'tempo') {
            const track = this.composition.tracks.find(t => t.id === trackId);
            if (!track)
                throw new Error(`Track not found: ${trackId}`);
        }
        if (!this.composition.automation) {
            this.composition.automation = [];
        }
        // Find existing lane or create new one
        let lane = this.composition.automation.find(l => l.trackId === trackId && l.param === param);
        if (!lane) {
            lane = {
                id: crypto.randomUUID(),
                trackId,
                param,
                points: [],
            };
            this.composition.automation.push(lane);
        }
        // Merge new points, replacing any at the same beat
        for (const newPoint of points) {
            const existingIdx = lane.points.findIndex(p => p.beat === newPoint.beat);
            if (existingIdx >= 0) {
                lane.points[existingIdx] = newPoint;
            }
            else {
                lane.points.push(newPoint);
            }
        }
        // Sort by beat
        lane.points.sort((a, b) => a.beat - b.beat);
        this.logAction('add_automation', `Added ${points.length} automation points for ${param} on track ${trackId}`);
        this.emitChange();
        return lane;
    }
    clearAutomation(trackId, param) {
        if (!this.composition.automation)
            return;
        this.composition.automation = this.composition.automation.filter(l => !(l.trackId === trackId && l.param === param));
        this.logAction('clear_automation', `Cleared automation for ${param} on track ${trackId}`);
        this.emitChange();
    }
    getAutomation(trackId) {
        if (!this.composition.automation)
            return [];
        if (!trackId)
            return this.composition.automation;
        return this.composition.automation.filter(l => l.trackId === trackId);
    }
    // ── Sections ─────────────────────────────────────────────
    addSection(section) {
        if (!this.composition.sections) {
            this.composition.sections = [];
        }
        const full = {
            id: crypto.randomUUID(),
            ...section,
        };
        this.composition.sections.push(full);
        this.composition.sections.sort((a, b) => a.startBeat - b.startBeat);
        this.logAction('add_section', `Added section "${full.name}" (${full.type}) at beats ${full.startBeat}-${full.endBeat}`);
        this.emitChange();
        return full;
    }
    removeSection(sectionId) {
        if (!this.composition.sections)
            return;
        const idx = this.composition.sections.findIndex(s => s.id === sectionId);
        if (idx === -1)
            throw new Error(`Section not found: ${sectionId}`);
        const name = this.composition.sections[idx].name;
        this.composition.sections.splice(idx, 1);
        this.logAction('remove_section', `Removed section "${name}"`);
        this.emitChange();
    }
    getSections() {
        return this.composition.sections ?? [];
    }
    getSectionAtBeat(beat) {
        if (!this.composition.sections)
            return null;
        return this.composition.sections.find(s => beat >= s.startBeat && beat < s.endBeat) ?? null;
    }
}
//# sourceMappingURL=state.js.map