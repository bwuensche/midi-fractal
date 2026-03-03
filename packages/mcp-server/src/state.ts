import { EventEmitter } from 'events';
import { readFileSync, writeFileSync, mkdirSync, unlinkSync, readdirSync, renameSync, existsSync } from 'fs';
import { join, dirname, basename } from 'path';
import { fileURLToPath } from 'url';
import type {
  Composition,
  CompositionMetadata,
  Track,
  Note,
  InstrumentType,
  KeySignature,
  TimeSignature,
  HistoryEntry,
  SavedCompositionInfo,
  AgentAvatar,
  FractalInfluence,
  AgentVisuals,
  AutomationLane,
  AutomationPoint,
  AutomatableParam,
  VisualizationType,
  Section,
  SectionType,
  CompositionBlueprint,
  HarmonicEvent,
  ArrangementDirective,
  EnergyPoint,
  VisualDirective,
  Motif,
  CameraPath,
  LayerSetup,
  TrackExpression,
  PhraseSpec,
  VisualTransitionType,
} from '@midi-fractal/shared';
import { getEnergyAtBeat, getScalePitches, pitchClass, calculateTension } from '@midi-fractal/shared';

// Resolve paths relative to project root (3 levels up from dist/src/state.js)
const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = join(__dirname, '..', '..', '..');
const STATE_FILE = join(PROJECT_ROOT, '.midi-fractal-state.json');
const COMPOSITIONS_DIR = join(PROJECT_ROOT, 'compositions');

function defaultComposition(): Composition {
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
  private composition: Composition;
  private currentTheme: string = 'auto';
  private visualizationMode: VisualizationType = 'julia';
  private compositionListCache: SavedCompositionInfo[] | null = null;

  constructor() {
    super();
    mkdirSync(COMPOSITIONS_DIR, { recursive: true });
    this.composition = this.loadFromDisk() ?? defaultComposition();
    this.composition.visuals ??= { avatars: [], fractalInfluences: [] };
    this.visualizationMode = this.composition.visualizationMode ?? 'julia';

    // Flush pending saves on process exit (register once per instance)
    const flushOnExit = () => {
      if (this.savePending || this.saveTimer) {
        this.saveToDiskNow();
      }
    };
    process.once('exit', flushOnExit);
    process.once('SIGTERM', () => { flushOnExit(); process.exit(0); });
    process.once('SIGINT', () => { flushOnExit(); process.exit(0); });
  }

  private loadFromDisk(): Composition | null {
    // Try main file first
    const mainResult = this.tryLoadFile(STATE_FILE);
    if (mainResult) return mainResult;

    // If main file is missing or corrupt, try recovering from .tmp
    const tmpFile = STATE_FILE + '.tmp';
    if (existsSync(tmpFile)) {
      console.warn('[CompositionState] Main state file missing/corrupt, recovering from .tmp');
      const tmpResult = this.tryLoadFile(tmpFile);
      if (tmpResult) {
        // Promote tmp to main file
        try { renameSync(tmpFile, STATE_FILE); } catch { /* best effort */ }
        return tmpResult;
      }
    }

    return null;
  }

  private tryLoadFile(filePath: string): Composition | null {
    try {
      const data = readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(data);
      // Structural validation: must have metadata and tracks array
      if (!parsed || typeof parsed !== 'object' || !parsed.metadata || !Array.isArray(parsed.tracks)) {
        console.warn(`[CompositionState] File ${filePath} has invalid structure (missing metadata or tracks)`);
        return null;
      }
      return parsed as Composition;
    } catch {
      return null;
    }
  }

  private saveTimer: ReturnType<typeof setTimeout> | null = null;
  private savePending = false;
  private saveInProgress = false;
  private saveQueued = false;

  private saveToDisk(): void {
    this.savePending = true;
    if (this.saveTimer) return; // debounce already scheduled
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      this.savePending = false;
      this.saveToDiskNow();
    }, 200);
  }

  /** Immediate atomic write — use for explicit saves and process exit. */
  saveToDiskNow(): void {
    this.savePending = false;
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    // Write lock: if a save is already in progress, queue another
    if (this.saveInProgress) {
      this.saveQueued = true;
      return;
    }
    this.saveInProgress = true;
    try {
      this._writeToDisk();
    } finally {
      this.saveInProgress = false;
      // If another save was requested while we were writing, run it now
      if (this.saveQueued) {
        this.saveQueued = false;
        this.saveToDiskNow();
      }
    }
  }

  private _writeToDisk(): void {
    const maxRetries = 3;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const data = JSON.stringify(this.composition, null, 2);
        const tmpFile = STATE_FILE + '.tmp';
        writeFileSync(tmpFile, data);
        renameSync(tmpFile, STATE_FILE);
        return; // success
      } catch (err) {
        console.error(`State save attempt ${attempt}/${maxRetries} failed:`, err);
        if (attempt === maxRetries) {
          console.error('Failed to save state after all retries');
        }
      }
    }
  }

  private logAction(action: string, details: string): void {
    this.composition.history.push({
      timestamp: Date.now(),
      action,
      details,
    });
    if (this.composition.history.length > 100) {
      this.composition.history = this.composition.history.slice(-100);
    }
  }

  private emitChange(): void {
    this.saveToDisk();
    this.emit('change', this.composition);
  }

  private emitVisualsChange(): void {
    this.saveToDisk();
    this.emit('visuals_change', this.composition.visuals);
  }

  getComposition(): Composition {
    return this.composition;
  }

  resetComposition(): void {
    this.composition = defaultComposition();
    this.visualizationMode = 'julia';
    this.currentTheme = 'auto';
    this.logAction('new_composition', 'Created new empty composition');
    this.emitChange();
    this.emit('blueprint_change', null);
    this.emit('camera_path_change', null);
    this.emit('layer_setup_change', null);
  }

  setTitle(title: string): void {
    this.composition.metadata.title = title;
    this.logAction('set_title', `Set title to "${title}"`);
    this.emitChange();
  }

  renameTrack(trackId: string, name: string): void {
    const track = this.composition.tracks.find(t => t.id === trackId);
    if (!track) throw new Error(`Track not found: ${trackId}`);
    const oldName = track.name;
    track.name = name;
    this.logAction('rename_track', `Renamed track "${oldName}" to "${name}"`);
    this.emitChange();
  }

  changeInstrument(trackId: string, instrument: InstrumentType): void {
    const track = this.composition.tracks.find(t => t.id === trackId);
    if (!track) throw new Error(`Track not found: ${trackId}`);
    track.instrument = instrument;
    this.logAction('change_instrument', `Changed instrument for track "${track.name}" to ${instrument}`);
    this.emitChange();
  }

  deleteNotesInRange(trackId: string, startBeat: number, endBeat: number): void {
    const track = this.composition.tracks.find(t => t.id === trackId);
    if (!track) throw new Error(`Track not found: ${trackId}`);
    const beforeCount = track.notes.length;
    track.notes = track.notes.filter(
      n => (n.startBeat + n.duration) <= startBeat || n.startBeat >= endBeat
    );
    const removed = beforeCount - track.notes.length;
    this.logAction('delete_notes', `Deleted ${removed} notes from track "${track.name}" in beats ${startBeat}-${endBeat}`);
    this.emitChange();
  }

  getHistory(): HistoryEntry[] {
    return this.composition.history;
  }

  createTrack(name: string, instrument: InstrumentType): Track {
    const track: Track = {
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

  deleteTrack(trackId: string): void {
    const idx = this.composition.tracks.findIndex(t => t.id === trackId);
    if (idx === -1) throw new Error(`Track not found: ${trackId}`);
    const name = this.composition.tracks[idx].name;
    if (this.composition.visuals) {
      this.composition.visuals.avatars = this.composition.visuals.avatars.filter(a => a.trackId !== trackId);
      this.composition.visuals.fractalInfluences = this.composition.visuals.fractalInfluences.filter(f => f.trackId !== trackId);
    }
    this.composition.tracks.splice(idx, 1);
    this.logAction('delete_track', `Deleted track "${name}"`);
    this.emitChange();
  }

  clearTrack(trackId: string): void {
    const track = this.composition.tracks.find(t => t.id === trackId);
    if (!track) throw new Error(`Track not found: ${trackId}`);
    track.notes = [];
    this.logAction('clear_track', `Cleared all notes from track "${track.name}"`);
    this.emitChange();
  }

  addNotes(trackId: string, notes: Omit<Note, 'trackId'>[]): Note[] {
    const track = this.composition.tracks.find(t => t.id === trackId);
    if (!track) throw new Error(`Track not found: ${trackId}`);

    const fullNotes: Note[] = notes.map(n => ({
      ...n,
      trackId,
    }));

    track.notes.push(...fullNotes);
    this.logAction('add_notes', `Added ${fullNotes.length} notes to track "${track.name}"`);
    this.emitChange();
    return fullNotes;
  }

  setTempo(bpm: number): void {
    this.composition.metadata.tempo = bpm;
    this.logAction('set_tempo', `Set tempo to ${bpm} BPM`);
    this.emitChange();
  }

  setKey(root: string, mode: 'major' | 'minor'): void {
    this.composition.metadata.key = { root, mode };
    this.logAction('set_key', `Set key to ${root} ${mode}`);
    this.emitChange();
  }

  setTimeSignature(numerator: number, denominator: number): void {
    this.composition.metadata.timeSignature = { numerator, denominator };
    this.logAction('set_time_signature', `Set time signature to ${numerator}/${denominator}`);
    this.emitChange();
  }

  saveComposition(name: string): void {
    const safeName = basename(name).replace(/\.\./g, '').replace(/[^a-zA-Z0-9_-]/g, '_');
    if (!safeName) throw new Error('Invalid composition name');
    this.composition.metadata.title = name;
    const filePath = join(COMPOSITIONS_DIR, safeName + '.json');
    const tmpPath = filePath + '.tmp';
    writeFileSync(tmpPath, JSON.stringify(this.composition, null, 2));
    renameSync(tmpPath, filePath);
    this.invalidateCompositionListCache();
    this.logAction('save_composition', `Saved composition as "${name}"`);
    this.emitChange();
  }

  loadComposition(name: string): void {
    const safeName = basename(name).replace(/\.\./g, '');
    if (!safeName) throw new Error('Invalid composition name');
    const filePath = join(COMPOSITIONS_DIR, safeName + '.json');
    const data = readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(data);
    if (!parsed || typeof parsed !== 'object' || !parsed.metadata || !Array.isArray(parsed.tracks) || typeof parsed.metadata.tempo !== 'number') {
      console.warn(`[state] Invalid composition file: ${filePath}`);
      throw new Error(`Invalid composition file "${name}": missing required fields (metadata, tracks, tempo)`);
    }
    this.composition = parsed as Composition;
    this.composition.visuals ??= { avatars: [], fractalInfluences: [] };
    this.visualizationMode = this.composition.visualizationMode ?? 'julia';
    this.currentTheme = this.composition.theme ?? 'auto';
    this.invalidateCompositionListCache();
    if (this.composition.blueprint) this.emit('blueprint_change', this.composition.blueprint);
    if (this.composition.cameraPath) this.emit('camera_path_change', this.composition.cameraPath);
    if (this.composition.layerSetup) this.emit('layer_setup_change', this.composition.layerSetup);
    this.logAction('load_composition', `Loaded composition "${name}"`);
    this.emitChange();
  }

  deleteComposition(name: string): void {
    const safeName = basename(name).replace(/\.\./g, '');
    if (!safeName) throw new Error('Invalid composition name');
    const filePath = join(COMPOSITIONS_DIR, safeName + '.json');
    try {
      unlinkSync(filePath);
      this.invalidateCompositionListCache();
    } catch (err) {
      throw new Error(`Failed to delete composition "${name}": ${(err as Error).message}`);
    }
  }

  private invalidateCompositionListCache(): void {
    this.compositionListCache = null;
  }

  listCompositions(): SavedCompositionInfo[] {
    if (this.compositionListCache) return this.compositionListCache;
    try {
      const files = readdirSync(COMPOSITIONS_DIR);
      this.compositionListCache = files
        .filter(f => f.endsWith('.json'))
        .map(f => {
          const data = readFileSync(join(COMPOSITIONS_DIR, f), 'utf-8');
          const comp = JSON.parse(data) as Composition;
          return {
            name: f.replace(/\.json$/, ''),
            title: comp.metadata.title,
            tempo: comp.metadata.tempo,
            key: comp.metadata.key,
            trackCount: comp.tracks.length,
          };
        });
      return this.compositionListCache;
    } catch (err) {
      console.error('Failed to list compositions:', err);
      return [];
    }
  }

  // ── Track Controls ───────────────────────────────────────

  muteTrack(trackId: string, muted: boolean): void {
    const track = this.composition.tracks.find(t => t.id === trackId);
    if (!track) throw new Error(`Track not found: ${trackId}`);
    track.muted = muted;
    this.logAction('mute_track', `${muted ? 'Muted' : 'Unmuted'} track "${track.name}"`);
    this.emitChange();
  }

  setTrackVolume(trackId: string, volume: number): void {
    const track = this.composition.tracks.find(t => t.id === trackId);
    if (!track) throw new Error(`Track not found: ${trackId}`);
    track.volume = Math.max(0, Math.min(1, volume));
    this.logAction('set_track_volume', `Set volume of track "${track.name}" to ${track.volume}`);
    this.emitChange();
  }

  setTrackExpression(trackId: string, expression: Partial<TrackExpression>): TrackExpression {
    const track = this.composition.tracks.find(t => t.id === trackId);
    if (!track) throw new Error(`Track not found: ${trackId}`);

    // Merge with existing expression or set defaults
    const current: TrackExpression = track.expression ?? {
      grooveTemplate: 'straight',
      phraseShaping: true,
      dynamicSynthesis: true,
    };

    const updated: TrackExpression = {
      grooveTemplate: expression.grooveTemplate ?? current.grooveTemplate,
      phraseShaping: expression.phraseShaping ?? current.phraseShaping,
      dynamicSynthesis: expression.dynamicSynthesis ?? current.dynamicSynthesis,
    };

    track.expression = updated;
    this.logAction('set_track_expression', `Set expression for track "${track.name}": groove=${updated.grooveTemplate}, phraseShaping=${updated.phraseShaping}, dynamicSynthesis=${updated.dynamicSynthesis}`);
    this.emitChange();
    return updated;
  }

  // ── Agent Visuals ──────────────────────────────────────────

  getAgentVisuals(): AgentVisuals {
    this.composition.visuals ??= { avatars: [], fractalInfluences: [] };
    return this.composition.visuals;
  }

  setTrackAvatar(trackId: string, avatar: Omit<AgentAvatar, 'trackId'>): void {
    const track = this.composition.tracks.find(t => t.id === trackId);
    if (!track) throw new Error(`Track not found: ${trackId}`);

    const position = avatar.position ?? this.autoPosition(trackId);
    const hueShift = avatar.hueShift ?? this.instrumentHue(trackId);

    const full: AgentAvatar = {
      trackId,
      svgContent: avatar.svgContent,
      position,
      scale: avatar.scale,
      hueShift,
      animation: avatar.animation,
    };

    this.composition.visuals ??= { avatars: [], fractalInfluences: [] };
    const visuals = this.composition.visuals;
    const idx = visuals.avatars.findIndex(a => a.trackId === trackId);
    if (idx >= 0) {
      visuals.avatars[idx] = full;
    } else {
      visuals.avatars.push(full);
    }

    this.logAction('set_track_avatar', `Set avatar for track "${track.name}"`);
    this.emitVisualsChange();
  }

  setFractalInfluence(trackId: string, influence: Omit<FractalInfluence, 'trackId'>): void {
    const track = this.composition.tracks.find(t => t.id === trackId);
    if (!track) throw new Error(`Track not found: ${trackId}`);

    const full: FractalInfluence = {
      trackId,
      juliaCOffset: influence.juliaCOffset,
      colorShiftOffset: influence.colorShiftOffset,
      zoomFactor: influence.zoomFactor,
      intensity: influence.intensity,
    };

    this.composition.visuals ??= { avatars: [], fractalInfluences: [] };
    const visuals = this.composition.visuals;
    const idx = visuals.fractalInfluences.findIndex(f => f.trackId === trackId);
    if (idx >= 0) {
      visuals.fractalInfluences[idx] = full;
    } else {
      visuals.fractalInfluences.push(full);
    }

    this.logAction('set_fractal_influence', `Set fractal influence for track "${track.name}"`);
    this.emitVisualsChange();
  }

  removeTrackAvatar(trackId: string): void {
    const track = this.composition.tracks.find(t => t.id === trackId);
    if (!track) throw new Error(`Track not found: ${trackId}`);

    this.composition.visuals ??= { avatars: [], fractalInfluences: [] };
    const visuals = this.composition.visuals;
    visuals.avatars = visuals.avatars.filter(a => a.trackId !== trackId);
    visuals.fractalInfluences = visuals.fractalInfluences.filter(f => f.trackId !== trackId);

    this.logAction('remove_track_avatar', `Removed avatar for track "${track.name}"`);
    this.emitVisualsChange();
  }

  private autoPosition(trackId: string): { x: number; y: number } {
    const idx = this.composition.tracks.findIndex(t => t.id === trackId);
    const total = this.composition.tracks.length;
    const angle = (idx / total) * 2 * Math.PI;
    return {
      x: 0.5 + 0.3 * Math.cos(angle),
      y: 0.5 + 0.3 * Math.sin(angle),
    };
  }

  private instrumentHue(trackId: string): number {
    const track = this.composition.tracks.find(t => t.id === trackId);
    if (!track) return 0;
    const hueMap: Record<InstrumentType, number> = {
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
      cello: 280,
      flute: 175,
      choir: 330,
      subbass: 230,
      wobble: 140,
      timpani: 40,
      tabla: 15,
      vibraphone: 195,
      clavinet: 25,
      harpsichord: 55,
      steelpan: 65,
      noise: 210,
      accordion: 10,
      glockenspiel: 185,
      rain: 215,
      wind: 200,
      ocean: 220,
      musicbox: 42,
      rhodes: 38,
      supersaw: 310,
      didgeridoo: 30,
    };
    return hueMap[track.instrument];
  }

  // ── Theme Management ──────────────────────────────────────

  getTheme(): string {
    return this.currentTheme;
  }

  setTheme(themeId: string): void {
    this.currentTheme = themeId;
    this.composition.theme = themeId;
    this.logAction('set_theme', `Set visual theme to "${themeId}"`);
    this.saveToDisk();
    this.emit('theme_change', themeId);
  }

  // ── Visualization Mode ─────────────────────────────────────

  getVisualizationMode(): VisualizationType {
    return this.visualizationMode;
  }

  setVisualizationMode(mode: VisualizationType): void {
    this.visualizationMode = mode;
    this.composition.visualizationMode = mode;
    this.logAction('set_visualization_mode', `Set visualization mode to "${mode}"`);
    this.emit('visualization_mode_change', mode);
    this.saveToDisk();
  }

  // ── Automation ───────────────────────────────────────────

  addAutomation(trackId: string, param: AutomatableParam, points: AutomationPoint[]): AutomationLane {
    // Tempo automation doesn't require a track
    if (param !== 'tempo') {
      const track = this.composition.tracks.find(t => t.id === trackId);
      if (!track) throw new Error(`Track not found: ${trackId}`);
    }

    if (!this.composition.automation) {
      this.composition.automation = [];
    }

    // Find existing lane or create new one
    let lane = this.composition.automation.find(
      l => l.trackId === trackId && l.param === param
    );

    if (!lane) {
      lane = {
        id: crypto.randomUUID(),
        trackId,
        param,
        points: [],
      };
      this.composition.automation.push(lane);
    }

    // Range limits per parameter type
    const paramRanges: Record<string, [number, number]> = {
      volume: [0, 1],
      pan: [-1, 1],
      filterCutoff: [20, 20000],
      filterResonance: [0, 20],
      reverbWet: [0, 1],
      delayWet: [0, 1],
      delayFeedback: [0, 0.95],
      distortion: [0, 1],
      chorusWet: [0, 1],
      tempo: [20, 300],
    };
    const range = paramRanges[param];

    // Filter out invalid points and clamp values to valid ranges
    const validPoints = points.filter(p =>
      typeof p.beat === 'number' && !isNaN(p.beat) && p.beat >= 1 &&
      typeof p.value === 'number' && !isNaN(p.value)
    ).map(p => {
      if (range) {
        return { ...p, value: Math.max(range[0], Math.min(range[1], p.value)) };
      }
      return p;
    });

    // Merge new points, replacing any at the same beat
    for (const newPoint of validPoints) {
      const existingIdx = lane.points.findIndex(p => p.beat === newPoint.beat);
      if (existingIdx >= 0) {
        lane.points[existingIdx] = newPoint;
      } else {
        lane.points.push(newPoint);
      }
    }

    // Sort by beat
    lane.points.sort((a, b) => a.beat - b.beat);

    this.logAction('add_automation', `Added ${points.length} automation points for ${param} on track ${trackId}`);
    this.emitChange();
    return lane;
  }

  clearAutomation(trackId: string, param: AutomatableParam): void {
    if (!this.composition.automation) return;

    this.composition.automation = this.composition.automation.filter(
      l => !(l.trackId === trackId && l.param === param)
    );

    this.logAction('clear_automation', `Cleared automation for ${param} on track ${trackId}`);
    this.emitChange();
  }

  getAutomation(trackId?: string): AutomationLane[] {
    if (!this.composition.automation) return [];
    if (!trackId) return this.composition.automation;
    return this.composition.automation.filter(l => l.trackId === trackId);
  }

  // ── Sections ─────────────────────────────────────────────

  addSection(section: Omit<Section, 'id'>): Section {
    if (!this.composition.sections) {
      this.composition.sections = [];
    }

    const full: Section = {
      id: crypto.randomUUID(),
      ...section,
    };

    this.composition.sections.push(full);
    this.composition.sections.sort((a, b) => a.startBeat - b.startBeat);
    this.logAction('add_section', `Added section "${full.name}" (${full.type}) at beats ${full.startBeat}-${full.endBeat}`);
    this.emitChange();
    return full;
  }

  removeSection(sectionId: string): void {
    if (!this.composition.sections) return;
    const idx = this.composition.sections.findIndex(s => s.id === sectionId);
    if (idx === -1) throw new Error(`Section not found: ${sectionId}`);
    const name = this.composition.sections[idx].name;
    this.composition.sections.splice(idx, 1);
    this.logAction('remove_section', `Removed section "${name}"`);
    this.emitChange();
  }

  getSections(): Section[] {
    return this.composition.sections ?? [];
  }

  getSectionAtBeat(beat: number): Section | null {
    if (!this.composition.sections) return null;
    return this.composition.sections.find(s => beat >= s.startBeat && beat < s.endBeat) ?? null;
  }

  // ── Blueprint ─────────────────────────────────────────────

  setBlueprint(blueprint: CompositionBlueprint): void {
    this.composition.blueprint = blueprint;
    this.generateSectionsFromBlueprint(blueprint);
    this.logAction('set_blueprint', `Set blueprint: "${blueprint.description}" (${blueprint.genre}, ${blueprint.mood})`);
    this.emit('blueprint_change', blueprint);
    this.emitChange();
  }

  getBlueprint(): CompositionBlueprint | undefined {
    return this.composition.blueprint;
  }

  getHarmonicContext(startBeat: number, endBeat: number): {
    chords: HarmonicEvent[];
    key: KeySignature;
    scalePitches: number[];
    motifs: Motif[];
    density: string;
    dynamic: string;
    energy: number;
    tension: number;
    activePhrases: PhraseSpec[];
  } {
    const blueprint = this.composition.blueprint;
    const key = this.composition.metadata.key;
    const scaleMode = key.mode === 'major' ? 'major' : 'minor';
    const scalePitches = getScalePitches(key.root, scaleMode, 4);

    if (!blueprint) {
      return {
        chords: [],
        key,
        scalePitches,
        motifs: [],
        density: 'moderate',
        dynamic: 'mf',
        energy: 0.5,
        tension: 0.0,
        activePhrases: [],
      };
    }

    // Find chords that overlap the beat range
    const chords = (blueprint.harmonicRhythm ?? []).filter(
      h => h.startBeat < endBeat && (h.startBeat + h.duration) > startBeat
    );

    // Find the arrangement directive covering the midpoint
    const midBeat = (startBeat + endBeat) / 2;
    const directive = blueprint.arrangement.find(
      a => midBeat >= a.startBeat && midBeat < a.endBeat
    );

    // Sample energy at the midpoint
    const energy = getEnergyAtBeat(blueprint.energyCurve, midBeat);

    // Compute average tension for overlapping chords
    let tension = 0.0;
    if (chords.length > 0) {
      const tensionSum = chords.reduce((sum, h) => sum + calculateTension(h.chord, key), 0);
      tension = tensionSum / chords.length;
    }

    // Find phrases that overlap the queried beat range
    const activePhrases = (blueprint.phrases ?? []).filter(
      p => p.startBeat < endBeat && p.endBeat > startBeat
    );

    return {
      chords,
      key,
      scalePitches,
      motifs: blueprint.motifs,
      density: directive?.density ?? 'moderate',
      dynamic: directive?.dynamic ?? 'mf',
      energy,
      tension,
      activePhrases,
    };
  }

  // ── Phrases ─────────────────────────────────────────────

  addPhrase(phrase: Omit<PhraseSpec, 'id'>): PhraseSpec {
    if (!this.composition.blueprint) {
      throw new Error('No blueprint set. Call set_blueprint first.');
    }
    if (!this.composition.blueprint.phrases) {
      this.composition.blueprint.phrases = [];
    }

    const full: PhraseSpec = {
      id: crypto.randomUUID(),
      ...phrase,
    };

    this.composition.blueprint.phrases.push(full);
    this.composition.blueprint.phrases.sort((a, b) => a.startBeat - b.startBeat);
    this.logAction('add_phrase', `Added phrase with intent "${full.intent}" at beats ${full.startBeat}-${full.endBeat}`);
    this.emit('blueprint_change', this.composition.blueprint);
    this.emitChange();
    return full;
  }

  getPhrases(): PhraseSpec[] {
    return this.composition.blueprint?.phrases ?? [];
  }

  // ── Note Replacement ─────────────────────────────────────

  replaceNotesInRange(trackId: string, startBeat: number, endBeat: number, newNotes: Omit<Note, 'trackId'>[]): Note[] {
    const track = this.composition.tracks.find(t => t.id === trackId);
    if (!track) throw new Error(`Track not found: ${trackId}`);

    // Remove existing notes that overlap the range
    track.notes = track.notes.filter(
      n => (n.startBeat + n.duration) <= startBeat || n.startBeat >= endBeat
    );

    // Add new notes
    const fullNotes: Note[] = newNotes.map(n => ({ ...n, trackId }));
    track.notes.push(...fullNotes);
    track.notes.sort((a, b) => a.startBeat - b.startBeat);

    this.logAction('replace_notes', `Replaced notes in beats ${startBeat}-${endBeat} on track "${track.name}" (${fullNotes.length} new notes)`);
    this.emitChange();
    return fullNotes;
  }

  // ── Camera Path ─────────────────────────────────────────

  getCameraPath(): CameraPath | undefined {
    return this.composition.cameraPath;
  }

  setCameraPath(path: CameraPath): void {
    this.composition.cameraPath = path;
    this.logAction('set_camera_path', `Set camera path with ${path.keyframes.length} keyframes`);
    this.emit('camera_path_change', path);
    this.emitChange();
  }

  clearCameraPath(): void {
    this.composition.cameraPath = undefined;
    this.logAction('clear_camera_path', 'Cleared camera path');
    this.emit('camera_path_change', null);
    this.emitChange();
  }

  // ── Layer Setup ─────────────────────────────────────────

  getLayerSetup(): LayerSetup | undefined {
    return this.composition.layerSetup;
  }

  setLayerSetup(setup: LayerSetup): void {
    this.composition.layerSetup = setup;
    this.logAction('set_layer_setup', `Set dual-layer compositing: ${setup.layers[0].mode} + ${setup.layers[1].mode}`);
    this.emit('layer_setup_change', setup);
    this.emitChange();
  }

  clearLayerSetup(): void {
    this.composition.layerSetup = undefined;
    this.logAction('clear_layer_setup', 'Cleared layer setup (single layer mode)');
    this.emit('layer_setup_change', null);
    this.emitChange();
  }

  private generateSectionsFromBlueprint(blueprint: CompositionBlueprint): void {
    // Clear existing sections
    this.composition.sections = [];

    for (const directive of blueprint.arrangement) {
      const midBeat = (directive.startBeat + directive.endBeat) / 2;
      const energy = getEnergyAtBeat(blueprint.energyCurve, midBeat);

      // Sample energy at start and end to determine gradient
      const startEnergy = getEnergyAtBeat(blueprint.energyCurve, directive.startBeat);
      const endEnergy = getEnergyAtBeat(blueprint.energyCurve, directive.endBeat - 1);
      const gradient = endEnergy - startEnergy;

      // Infer section type from energy level and gradient
      let sectionType: SectionType;
      if (gradient > 0.15) {
        sectionType = 'buildup';
      } else if (gradient < -0.15) {
        sectionType = 'breakdown';
      } else if (energy >= 0.75) {
        sectionType = directive.density === 'tutti' ? 'drop' : 'chorus';
      } else if (energy <= 0.2) {
        // Check position: early = intro, late = outro
        const isLate = directive.endBeat > (blueprint.arrangement[blueprint.arrangement.length - 1].endBeat - 32);
        sectionType = isLate ? 'outro' : 'intro';
      } else if (energy <= 0.45) {
        sectionType = 'verse';
      } else {
        sectionType = 'bridge';
      }

      // Find matching visual directive
      const visualDirective = blueprint.visualNarrative.find(
        v => v.startBeat <= midBeat && v.endBeat > midBeat
      );

      // Generate a readable name
      const typeCounts = this.composition.sections!.filter(s => s.type === sectionType).length;
      const name = typeCounts > 0
        ? `${sectionType.charAt(0).toUpperCase() + sectionType.slice(1)} ${typeCounts + 1}`
        : sectionType.charAt(0).toUpperCase() + sectionType.slice(1);

      const section: Section = {
        id: crypto.randomUUID(),
        name,
        type: sectionType,
        startBeat: directive.startBeat,
        endBeat: directive.endBeat,
        energyLevel: energy,
        visualMode: visualDirective?.mode,
        visualTheme: visualDirective?.theme,
      };

      this.composition.sections!.push(section);
    }

    // Sort by startBeat
    this.composition.sections!.sort((a, b) => a.startBeat - b.startBeat);

    // Auto-generate transitions based on section type sequences
    this.autoAssignTransitions();
  }

  private autoAssignTransitions(): void {
    const sections = this.composition.sections;
    if (!sections || sections.length === 0) return;

    for (let i = 0; i < sections.length; i++) {
      const section = sections[i];
      const prevSection = i > 0 ? sections[i - 1] : null;
      const prevType = prevSection?.type;

      // Determine transition based on previous -> current section type patterns
      let transition: VisualTransitionType = 'crossfade'; // default

      if (!prevType) {
        // First section: no transition needed (or subtle crossfade)
        transition = 'crossfade';
      } else if (
        (prevType === 'buildup' && (section.type === 'drop' || section.type === 'chorus'))
      ) {
        // buildup -> drop/chorus: dramatic flash + zoom punch
        transition = 'flash-white';
      } else if (section.type === 'breakdown') {
        // any -> breakdown: hard cut
        transition = 'hard-cut';
      } else if (section.type === 'outro') {
        // any -> outro: pull back
        transition = 'pull-back';
      } else if (prevType === 'verse' && section.type === 'chorus') {
        // verse -> chorus: bloom burst
        transition = 'bloom-burst';
      } else if (section.type === 'drop') {
        // any -> drop: zoom punch
        transition = 'zoom-punch';
      } else if (section.type === 'solo') {
        // any -> solo: ripple
        transition = 'ripple';
      } else if (section.type === 'bridge') {
        // any -> bridge: crossfade (smooth)
        transition = 'crossfade';
      }

      section.transitionIn = transition;
    }
  }
}
