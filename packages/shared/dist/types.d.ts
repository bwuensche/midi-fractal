export interface Note {
    pitch: number;
    startBeat: number;
    duration: number;
    velocity: number;
    trackId: string;
    articulation?: Articulation;
}
export type Articulation = 'normal' | 'staccato' | 'legato' | 'accent' | 'tenuto' | 'ghost';
export type GrooveTemplate = 'straight' | 'jazz-swing' | 'funk' | 'rubato' | 'push' | 'drag';
export interface TrackExpression {
    grooveTemplate: GrooveTemplate;
    phraseShaping: boolean;
    dynamicSynthesis: boolean;
}
export type InstrumentType = 'piano' | 'strings' | 'bass' | 'synth' | 'drums' | 'organ' | 'bells' | 'pluck' | 'pad' | 'lead' | 'brass' | 'woodwind' | 'marimba' | 'harp' | 'guitar' | 'sitar' | 'kalimba' | 'cello' | 'flute' | 'choir' | 'subbass' | 'wobble';
export interface Track {
    id: string;
    name: string;
    instrument: InstrumentType;
    notes: Note[];
    muted: boolean;
    volume: number;
    expression?: TrackExpression;
    sidechainSource?: string;
}
export interface KeySignature {
    root: string;
    mode: 'major' | 'minor';
}
export interface TimeSignature {
    numerator: number;
    denominator: number;
}
export interface CompositionMetadata {
    title: string;
    tempo: number;
    key: KeySignature;
    timeSignature: TimeSignature;
}
export interface HistoryEntry {
    timestamp: number;
    action: string;
    details: string;
}
export interface AgentAvatar {
    trackId: string;
    svgContent: string;
    position: {
        x: number;
        y: number;
    };
    scale: number;
    hueShift: number;
    animation: 'breathe' | 'orbit' | 'float' | 'spin' | 'pulse' | 'ripple' | 'none';
}
export interface FractalInfluence {
    trackId: string;
    juliaCOffset: [number, number];
    colorShiftOffset: number;
    zoomFactor: number;
    intensity: number;
}
export interface AgentVisuals {
    avatars: AgentAvatar[];
    fractalInfluences: FractalInfluence[];
}
export type VisualizationType = 'julia' | 'mandelbrot' | 'domain-warp' | 'voronoi' | 'flow-field' | 'kaleidoscope' | 'reaction-diffusion' | 'constellation' | 'eq-landscape';
export type SectionType = 'intro' | 'verse' | 'chorus' | 'bridge' | 'outro' | 'drop' | 'breakdown' | 'buildup' | 'solo';
export type VisualTransitionType = 'crossfade' | 'hard-cut' | 'zoom-punch' | 'pull-back' | 'flash-white' | 'flash-black' | 'bloom-burst' | 'ripple';
export interface Section {
    id: string;
    name: string;
    type: SectionType;
    startBeat: number;
    endBeat: number;
    energyLevel: number;
    visualMode?: VisualizationType;
    visualTheme?: string;
    transitionIn?: VisualTransitionType;
}
export type AutomatableParam = 'volume' | 'pan' | 'filterCutoff' | 'filterResonance' | 'reverbWet' | 'delayWet' | 'delayFeedback' | 'distortion' | 'chorusWet' | 'tempo';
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
export type EmotionalIntent = 'yearning' | 'triumphant' | 'melancholy' | 'playful' | 'mysterious' | 'resolving' | 'building' | 'serene' | 'urgent' | 'contemplative';
export interface PhraseSpec {
    id: string;
    startBeat: number;
    endBeat: number;
    intent: EmotionalIntent;
    tensionArc: [number, number];
    targetResolution?: number;
    breathAfter?: number;
}
export interface HarmonicEvent {
    chord: ChordSpec | RomanNumeral;
    startBeat: number;
    duration: number;
}
export interface Motif {
    id: string;
    name: string;
    intervals: number[];
    rhythm: number[];
    character: string;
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
    energy: number;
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
export interface CameraKeyframe {
    beat: number;
    center: [number, number];
    zoom: number;
    curve: InterpolationMode;
}
export interface CameraAudioModulation {
    bassSway: number;
    centroidDrift: number;
    beatPulseZoom: number;
}
export interface CameraPath {
    id: string;
    keyframes: CameraKeyframe[];
    loopMode?: 'none' | 'loop' | 'pingpong';
    audioModulation?: CameraAudioModulation;
}
export type CameraPathStyle = 'deep-dive' | 'panoramic' | 'orbit' | 'zoom-breathe' | 'static';
export type BlendMode = 'additive' | 'multiply' | 'screen' | 'overlay' | 'soft-light';
export interface LayerConfig {
    mode: VisualizationType;
    opacity: number;
    blendMode: BlendMode;
    cameraPath?: CameraPath;
}
export interface LayerSetup {
    layers: [LayerConfig, LayerConfig];
    transitionBeats?: number;
}
export type MelodyContour = 'arch' | 'ascending' | 'descending' | 'wave' | 'plateau' | 'valley' | 'random';
export type RhythmDensity = 'sparse' | 'moderate' | 'dense' | 'very-dense';
export interface MelodyOptions {
    contour: MelodyContour;
    startBeat: number;
    beats: number;
    rhythmDensity?: RhythmDensity;
    octave?: number;
    scaleMode?: string;
    phraseLength?: number;
    restProbability?: number;
}
export interface GeneratedNote {
    pitch: number;
    startBeat: number;
    duration: number;
    velocity: number;
    articulation?: Articulation;
}
export type BassStyle = 'walking' | 'root-fifth' | 'arpeggio' | 'pedal' | 'octave';
export interface BassLineOptions {
    style: BassStyle;
    startBeat: number;
    beats: number;
    octave?: number;
}
export type CountermelodyTechnique = 'contrary-motion' | 'oblique' | 'rhythmic-complement' | 'imitation';
export interface CountermelodyOptions {
    technique: CountermelodyTechnique;
    sourceTrackId: string;
    startBeat: number;
    beats: number;
    interval?: number;
    octave?: number;
}
export type DrumGenre = 'rock' | 'jazz' | 'funk' | 'latin' | 'electronic' | 'hip-hop' | 'reggae' | 'bossa-nova' | 'halftime';
export interface DrumPatternOptions {
    genre: DrumGenre;
    startBeat: number;
    beats: number;
    energy?: number;
    swing?: number;
    fillFrequency?: number;
}
export interface GrooveOptions {
    swing: number;
    syncopation?: number;
}
export type FillType = 'crash' | 'snare-roll' | 'tom-cascade' | 'buildup' | 'breakdown';
export interface FillOptions {
    type: FillType;
    startBeat: number;
    beats: number;
    intensity?: number;
}
export type VoicingType = 'close' | 'open' | 'drop-2' | 'drop-3' | 'spread' | 'shell';
export interface VoicingOptions {
    voicingType: VoicingType;
    chord: ChordSpec | RomanNumeral;
    octave?: number;
    previousPitches?: number[];
}
export type CadenceType = 'authentic' | 'plagal' | 'deceptive' | 'half';
export interface HarmonyAnalysisResult {
    detectedChords: {
        beat: number;
        chord: string;
        quality: string;
    }[];
    cadences: {
        type: CadenceType;
        beat: number;
    }[];
    tensionCurve: {
        beat: number;
        tension: number;
    }[];
}
export interface ArrangementSuggestion {
    instruments: InstrumentType[];
    sections: {
        type: SectionType;
        startBeat: number;
        endBeat: number;
        energy: number;
    }[];
    tempo: number;
    key: KeySignature;
    theme: string;
    visualizationMode: VisualizationType;
    description: string;
}
export type TextureType = 'pad-sustain' | 'drone' | 'shimmer' | 'evolving-chord' | 'granular';
export interface TextureOptions {
    type: TextureType;
    startBeat: number;
    beats: number;
    octave?: number;
    density?: number;
}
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
    sections?: Section[];
    blueprint?: CompositionBlueprint;
    cameraPath?: CameraPath;
    layerSetup?: LayerSetup;
    provenance?: CompositionProvenance;
}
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
export type WSMessage = StateUpdateMessage | PlaybackCommandMessage | BeatPositionMessage | CompositionListMessage | AgentVisualsUpdateMessage | ThemeUpdateMessage | VisualizationModeMessage | BlueprintUpdateMessage | CameraPathUpdateMessage | LayerSetupUpdateMessage | TransitionTriggerMessage;
export type ChordQuality = 'major' | 'minor' | 'diminished' | 'augmented' | 'major7' | 'minor7' | 'dominant7' | 'sus2' | 'sus4';
export interface ChordSpec {
    root: string;
    quality: ChordQuality;
}
export type RomanNumeral = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'VII' | 'i' | 'ii' | 'iii' | 'iv' | 'v' | 'vi' | 'vii';
export interface ChordProgressionEntry {
    chord: ChordSpec | RomanNumeral;
    startBeat: number;
    duration: number;
    velocity?: number;
    octave?: number;
}
export interface SavedCompositionInfo {
    name: string;
    title: string;
    tempo: number;
    key: KeySignature;
    trackCount: number;
}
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
export type ClientMessage = SaveCompositionCommand | LoadCompositionCommand | DeleteCompositionCommand | ListCompositionsCommand | MuteTrackCommand | SetTrackVolumeCommand | CreateTrackCommand | DeleteTrackCommand | RenameTrackCommand | ChangeInstrumentCommand | SetTempoCommand | SetKeyCommand | SetTimeSignatureCommand | ClearTrackCommand | AddNotesCommand | DeleteNotesCommand | AddSectionCommand | RemoveSectionCommand | NewCompositionCommand | SetTitleCommand | SetThemeCommand | SetVisualizationModeCommand;
export interface CompositionListMessage {
    type: 'composition_list';
    compositions: SavedCompositionInfo[];
}
//# sourceMappingURL=types.d.ts.map