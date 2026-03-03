// ── Core Music Types ────────────────────────────────────────

export interface Note {
  pitch: number;       // MIDI pitch 0-127
  startBeat: number;   // Beat position (1-based)
  duration: number;    // Duration in beats
  velocity: number;    // 0-127
  trackId: string;
  articulation?: Articulation;
}

export type Articulation = 'normal' | 'staccato' | 'legato' | 'accent' | 'tenuto' | 'ghost';

export type GrooveTemplate = 'straight' | 'jazz-swing' | 'funk' | 'rubato' | 'push' | 'drag';

export interface TrackExpression {
  grooveTemplate: GrooveTemplate;
  phraseShaping: boolean;      // auto-detect phrases and shape dynamics
  dynamicSynthesis: boolean;   // velocity controls synth params per-note
}

export type InstrumentType =
  | 'piano' | 'strings' | 'bass' | 'synth' | 'drums'
  | 'organ' | 'bells' | 'pluck' | 'pad' | 'lead'
  | 'brass' | 'woodwind' | 'marimba' | 'harp'
  | 'guitar' | 'sitar' | 'kalimba'
  | 'cello' | 'flute' | 'choir' | 'subbass' | 'wobble'
  | 'timpani' | 'tabla' | 'vibraphone' | 'clavinet'
  | 'harpsichord' | 'steelpan' | 'noise' | 'accordion'
  | 'glockenspiel' | 'rain' | 'wind' | 'ocean'
  | 'musicbox' | 'rhodes' | 'supersaw' | 'didgeridoo';

export interface Track {
  id: string;
  name: string;
  instrument: InstrumentType;
  notes: Note[];
  muted: boolean;
  volume: number;      // 0.0 - 1.0
  expression?: TrackExpression;
  sidechainSource?: string;  // trackId of sidechain source (drums duck this track)
}

export interface KeySignature {
  root: string;        // e.g. "C", "F#", "Bb"
  mode: 'major' | 'minor';
}

export interface TimeSignature {
  numerator: number;   // beats per measure
  denominator: number; // beat unit (4 = quarter, 8 = eighth)
}

export interface CompositionMetadata {
  title: string;
  tempo: number;       // BPM (20-300)
  key: KeySignature;
  timeSignature: TimeSignature;
}

export interface HistoryEntry {
  timestamp: number;
  action: string;
  details: string;
}

// ── Agent Visual Types ──────────────────────────────────────

export interface AgentAvatar {
  trackId: string;
  svgContent: string;         // Raw SVG markup (max ~10KB)
  position: { x: number; y: number };  // Normalized 0-1
  scale: number;              // 0.1 - 3.0
  hueShift: number;           // 0-360
  animation: 'breathe' | 'orbit' | 'float' | 'spin' | 'pulse' | 'ripple' | 'none';
}

export interface FractalInfluence {
  trackId: string;
  juliaCOffset: [number, number];  // Added to Julia C when playing
  colorShiftOffset: number;
  zoomFactor: number;              // 0.8-1.2 multiplier
  intensity: number;               // 0-1
}

export interface AgentVisuals {
  avatars: AgentAvatar[];
  fractalInfluences: FractalInfluence[];
}

// ── Visualization Types ─────────────────────────────────────

export type VisualizationType =
  | 'julia' | 'mandelbrot'
  | 'domain-warp' | 'voronoi' | 'flow-field'
  | 'kaleidoscope' | 'reaction-diffusion'
  | 'constellation' | 'eq-landscape';

// ── Song Section Types ──────────────────────────────────────

export type SectionType =
  | 'intro' | 'verse' | 'chorus' | 'bridge'
  | 'outro' | 'drop' | 'breakdown' | 'buildup' | 'solo';

// ── Visual Transition Types ──────────────────────────────────
export type VisualTransitionType =
  | 'crossfade' | 'hard-cut' | 'zoom-punch' | 'pull-back'
  | 'flash-white' | 'flash-black' | 'bloom-burst' | 'ripple';

export interface Section {
  id: string;
  name: string;
  type: SectionType;
  startBeat: number;       // 1-based
  endBeat: number;         // exclusive
  energyLevel: number;     // 0.0-1.0
  visualMode?: VisualizationType;
  visualTheme?: string;
  transitionIn?: VisualTransitionType;  // Visual transition when entering this section
}

// ── Automation Types ──────────────────────────────────────

export type AutomatableParam =
  | 'volume' | 'pan' | 'filterCutoff' | 'filterResonance'
  | 'reverbWet' | 'delayWet' | 'delayFeedback' | 'distortion'
  | 'chorusWet' | 'tempo';

export type InterpolationMode = 'linear' | 'exponential' | 'step' | 'smooth';

export interface AutomationPoint {
  beat: number;
  value: number;
  curve: InterpolationMode;
}

export interface AutomationLane {
  id: string;
  trackId: string;
  param: AutomatableParam;
  points: AutomationPoint[];
}

// ── Phrase & Emotional Intent Types ─────────────────────

export type EmotionalIntent =
  | 'yearning' | 'triumphant' | 'melancholy' | 'playful'
  | 'mysterious' | 'resolving' | 'building' | 'serene'
  | 'urgent' | 'contemplative';

export interface PhraseSpec {
  id: string;
  startBeat: number;
  endBeat: number;
  intent: EmotionalIntent;
  tensionArc: [number, number]; // [startTension, endTension] each 0-1
  targetResolution?: number;     // MIDI pitch for resolution target
  breathAfter?: number;         // beats of rest after phrase
}

// ── Blueprint Types ──────────────────────────────────────

export interface HarmonicEvent {
  chord: ChordSpec | RomanNumeral;
  startBeat: number;
  duration: number;
}

export interface Motif {
  id: string;
  name: string;
  intervals: number[];     // relative semitone intervals from root, e.g. [0, 2, 4, 7, 4, 2]
  rhythm: number[];        // durations in beats, e.g. [0.5, 0.5, 0.25, 0.75, 0.5, 0.5]
  character: string;       // "main-theme" | "counter-melody" | "riff" | "hook" | "fill"
}

export type MotifVariation = 'exact' | 'augmented' | 'diminished' | 'retrograde' | 'inverted';

export interface ArrangementDirective {
  startBeat: number;
  endBeat: number;
  instruments: InstrumentType[];
  density: 'sparse' | 'moderate' | 'dense' | 'tutti';
  dynamic: 'pp' | 'p' | 'mp' | 'mf' | 'f' | 'ff';
}

export interface EnergyPoint {
  beat: number;
  energy: number;          // 0.0 - 1.0
  curve: InterpolationMode;
}

export interface VisualDirective {
  startBeat: number;
  endBeat: number;
  mode?: VisualizationType;
  theme?: string;
}

export interface CompositionBlueprint {
  id: string;
  description: string;
  genre: string;
  mood: string;
  harmonicRhythm: HarmonicEvent[];
  energyCurve: EnergyPoint[];
  motifs: Motif[];
  arrangement: ArrangementDirective[];
  visualNarrative: VisualDirective[];
  phrases?: PhraseSpec[];
}

// ── Camera Journey Types ──────────────────────────────────

export interface CameraKeyframe {
  beat: number;
  center: [number, number];
  zoom: number;
  curve: InterpolationMode;
}

export interface CameraAudioModulation {
  bassSway: number;       // 0-1, how much bass causes lateral sway
  centroidDrift: number;  // 0-1, spectral centroid perpendicular drift
  beatPulseZoom: number;  // 0-1, zoom pulse on detected beats
}

export interface CameraPath {
  id: string;
  keyframes: CameraKeyframe[];
  loopMode?: 'none' | 'loop' | 'pingpong';
  audioModulation?: CameraAudioModulation;
}

export type CameraPathStyle = 'deep-dive' | 'panoramic' | 'orbit' | 'zoom-breathe' | 'static';

// ── Multi-Layer Compositing Types ─────────────────────────

export type BlendMode = 'additive' | 'multiply' | 'screen' | 'overlay' | 'soft-light';

export interface LayerConfig {
  mode: VisualizationType;
  opacity: number;        // 0-1
  blendMode: BlendMode;
  cameraPath?: CameraPath;
}

export interface LayerSetup {
  layers: [LayerConfig, LayerConfig]; // exactly 2 layers
  transitionBeats?: number;           // beats for crossfade transitions
}

// ── Melodic Generation Types ──────────────────────────────

export type MelodyContour = 'arch' | 'ascending' | 'descending' | 'wave' | 'plateau' | 'valley' | 'random';
export type RhythmDensity = 'sparse' | 'moderate' | 'dense' | 'very-dense';

export interface MelodyOptions {
  contour: MelodyContour;
  startBeat: number;
  beats: number;
  rhythmDensity?: RhythmDensity;
  octave?: number;
  scaleMode?: string;
  phraseLength?: number;   // beats per phrase (default 4)
  restProbability?: number; // 0-1, chance of rest instead of note
}

export interface GeneratedNote {
  pitch: number;
  startBeat: number;
  duration: number;
  velocity: number;
  articulation?: Articulation;
}

// ── Bass Line Types ───────────────────────────────────────

export type BassStyle = 'walking' | 'root-fifth' | 'arpeggio' | 'pedal' | 'octave';

export interface BassLineOptions {
  style: BassStyle;
  startBeat: number;
  beats: number;
  octave?: number;
}

// ── Countermelody Types ───────────────────────────────────

export type CountermelodyTechnique = 'contrary-motion' | 'oblique' | 'rhythmic-complement' | 'imitation';

export interface CountermelodyOptions {
  technique: CountermelodyTechnique;
  sourceTrackId: string;
  startBeat: number;
  beats: number;
  interval?: number;  // semitones offset (default varies by technique)
  octave?: number;
}

// ── Drum Pattern Types ────────────────────────────────────

export type DrumGenre = 'rock' | 'jazz' | 'funk' | 'latin' | 'electronic' | 'hip-hop' | 'reggae' | 'bossa-nova' | 'halftime';

export interface DrumPatternOptions {
  genre: DrumGenre;
  startBeat: number;
  beats: number;
  energy?: number;        // 0-1, drives complexity + ghost notes
  swing?: number;         // 0-100, shuffle amount
  fillFrequency?: number; // 0-1, probability of fills at phrase boundaries
}

// ── Groove Types ──────────────────────────────────────────

export interface GrooveOptions {
  swing: number;           // 0-100 (0=straight, 50=light, 100=full triplet)
  syncopation?: number;    // 0-1, amount of timing randomization
}

// ── Fill Types ────────────────────────────────────────────

export type FillType = 'crash' | 'snare-roll' | 'tom-cascade' | 'buildup' | 'breakdown';

export interface FillOptions {
  type: FillType;
  startBeat: number;
  beats: number;
  intensity?: number;  // 0-1
}

// ── Voicing Types ─────────────────────────────────────────

export type VoicingType = 'close' | 'open' | 'drop-2' | 'drop-3' | 'spread' | 'shell';

export interface VoicingOptions {
  voicingType: VoicingType;
  chord: ChordSpec | RomanNumeral;
  octave?: number;
  previousPitches?: number[];  // for voice leading
}

// ── Harmony Analysis Types ────────────────────────────────

export type CadenceType = 'authentic' | 'plagal' | 'deceptive' | 'half';

export interface HarmonyAnalysisResult {
  detectedChords: { beat: number; chord: string; quality: string }[];
  cadences: { type: CadenceType; beat: number }[];
  tensionCurve: { beat: number; tension: number }[];
}

// ── Arrangement Suggestion Types ──────────────────────────

export interface ArrangementSuggestion {
  instruments: InstrumentType[];
  sections: { type: SectionType; startBeat: number; endBeat: number; energy: number }[];
  tempo: number;
  key: KeySignature;
  theme: string;
  visualizationMode: VisualizationType;
  description: string;
}

// ── Texture Types ─────────────────────────────────────────

export type TextureType = 'pad-sustain' | 'drone' | 'shimmer' | 'evolving-chord' | 'granular';

export interface TextureOptions {
  type: TextureType;
  startBeat: number;
  beats: number;
  octave?: number;
  density?: number;  // 0-1, note density within texture
}

// ── Composition ──────────────────────────────────────────

export interface CompositionProvenance {
  originalId: string;
  originalTitle: string;
  originalAuthor?: string;
  forkDate: string;
  generation: number;
}

export interface Composition {
  metadata: CompositionMetadata;
  tracks: Track[];
  history: HistoryEntry[];
  visuals?: AgentVisuals;
  automation?: AutomationLane[];
  visualizationMode?: VisualizationType;
  theme?: string;
  sections?: Section[];
  blueprint?: CompositionBlueprint;
  cameraPath?: CameraPath;
  layerSetup?: LayerSetup;
  provenance?: CompositionProvenance;
}

// ── WebSocket Message Types ─────────────────────────────────

export interface StateUpdateMessage {
  type: 'state_update';
  composition: Composition;
}

export interface PlaybackCommandMessage {
  type: 'playback_command';
  command: 'play' | 'stop' | 'pause';
}

export interface BeatPositionMessage {
  type: 'beat_position';
  beat: number;
}

export interface AgentVisualsUpdateMessage {
  type: 'agent_visuals_update';
  visuals: AgentVisuals;
}

export interface ThemeUpdateMessage {
  type: 'theme_update';
  themeId: string;
}

export interface VisualizationModeMessage {
  type: 'visualization_mode';
  mode: VisualizationType;
}

export interface BlueprintUpdateMessage {
  type: 'blueprint_update';
  blueprint: CompositionBlueprint;
}

export interface CameraPathUpdateMessage {
  type: 'camera_path_update';
  cameraPath: CameraPath | null;
}

export interface LayerSetupUpdateMessage {
  type: 'layer_setup_update';
  layerSetup: LayerSetup | null;
}

export interface TransitionTriggerMessage {
  type: 'transition_trigger';
  transitionType: VisualTransitionType;
  duration?: number;
}

export type WSMessage =
  | StateUpdateMessage
  | PlaybackCommandMessage
  | BeatPositionMessage
  | CompositionListMessage
  | AgentVisualsUpdateMessage
  | ThemeUpdateMessage
  | VisualizationModeMessage
  | BlueprintUpdateMessage
  | CameraPathUpdateMessage
  | LayerSetupUpdateMessage
  | TransitionTriggerMessage;

// ── Chord Types ─────────────────────────────────────────────

export type ChordQuality =
  | 'major' | 'minor' | 'diminished' | 'augmented'
  | 'major7' | 'minor7' | 'dominant7'
  | 'sus2' | 'sus4';

export interface ChordSpec {
  root: string;
  quality: ChordQuality;
}

export type RomanNumeral = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'VII'
  | 'i' | 'ii' | 'iii' | 'iv' | 'v' | 'vi' | 'vii';

export interface ChordProgressionEntry {
  chord: ChordSpec | RomanNumeral;
  startBeat: number;
  duration: number;     // in beats
  velocity?: number;    // 0-127, default 80
  octave?: number;      // default 4
}

// ── Saved Composition Types ────────────────────────────────

export interface SavedCompositionInfo {
  name: string;
  title: string;
  tempo: number;
  key: KeySignature;
  trackCount: number;
}

// ── Client → Server Command Messages ───────────────────────

export interface SaveCompositionCommand {
  type: 'save_composition';
  name: string;
}

export interface LoadCompositionCommand {
  type: 'load_composition';
  name: string;
}

export interface DeleteCompositionCommand {
  type: 'delete_composition';
  name: string;
}

export interface ListCompositionsCommand {
  type: 'list_compositions';
}

export interface MuteTrackCommand {
  type: 'mute_track';
  trackId: string;
  muted: boolean;
}

export interface SetTrackVolumeCommand {
  type: 'set_track_volume';
  trackId: string;
  volume: number;
}

// ── Editor Command Messages (Client → Server) ──────────────

export interface CreateTrackCommand {
  type: 'create_track';
  name: string;
  instrument: InstrumentType;
}

export interface DeleteTrackCommand {
  type: 'delete_track';
  trackId: string;
}

export interface RenameTrackCommand {
  type: 'rename_track';
  trackId: string;
  name: string;
}

export interface ChangeInstrumentCommand {
  type: 'change_instrument';
  trackId: string;
  instrument: InstrumentType;
}

export interface SetTempoCommand {
  type: 'set_tempo';
  bpm: number;
}

export interface SetKeyCommand {
  type: 'set_key';
  root: string;
  mode: 'major' | 'minor';
}

export interface SetTimeSignatureCommand {
  type: 'set_time_signature';
  numerator: number;
  denominator: number;
}

export interface ClearTrackCommand {
  type: 'clear_track';
  trackId: string;
}

export interface AddNotesCommand {
  type: 'add_notes';
  trackId: string;
  notes: Omit<Note, 'trackId'>[];
}

export interface DeleteNotesCommand {
  type: 'delete_notes';
  trackId: string;
  startBeat: number;
  endBeat: number;
}

export interface AddSectionCommand {
  type: 'add_section';
  section: Omit<Section, 'id'>;
}

export interface RemoveSectionCommand {
  type: 'remove_section';
  sectionId: string;
}

export interface NewCompositionCommand {
  type: 'new_composition';
}

export interface SetTitleCommand {
  type: 'set_title';
  title: string;
}

export interface SetThemeCommand {
  type: 'set_theme';
  themeId: string;
}

export interface SetVisualizationModeCommand {
  type: 'set_visualization_mode';
  mode: VisualizationType;
}

export interface SetAutomationCommand {
  type: 'set_automation';
  trackId: string;
  param: AutomatableParam;
  points: AutomationPoint[];
}

export interface ClearAutomationCommand {
  type: 'clear_automation';
  trackId: string;
  param: AutomatableParam;
}

export interface SetTrackExpressionCommand {
  type: 'set_track_expression';
  trackId: string;
  expression: Partial<TrackExpression>;
}

export type ClientMessage =
  | SaveCompositionCommand
  | LoadCompositionCommand
  | DeleteCompositionCommand
  | ListCompositionsCommand
  | MuteTrackCommand
  | SetTrackVolumeCommand
  | CreateTrackCommand
  | DeleteTrackCommand
  | RenameTrackCommand
  | ChangeInstrumentCommand
  | SetTempoCommand
  | SetKeyCommand
  | SetTimeSignatureCommand
  | ClearTrackCommand
  | AddNotesCommand
  | DeleteNotesCommand
  | AddSectionCommand
  | RemoveSectionCommand
  | NewCompositionCommand
  | SetTitleCommand
  | SetThemeCommand
  | SetVisualizationModeCommand
  | SetAutomationCommand
  | ClearAutomationCommand
  | SetTrackExpressionCommand;

// ── Composition List Message (Server → Client) ─────────────

export interface CompositionListMessage {
  type: 'composition_list';
  compositions: SavedCompositionInfo[];
}
