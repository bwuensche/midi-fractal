export interface Note {
    pitch: number;
    startBeat: number;
    duration: number;
    velocity: number;
    trackId: string;
}
export type InstrumentType = 'piano' | 'strings' | 'bass' | 'synth' | 'drums' | 'organ' | 'bells' | 'pluck' | 'pad' | 'lead' | 'brass' | 'woodwind' | 'marimba' | 'harp' | 'guitar' | 'sitar' | 'kalimba';
export interface Track {
    id: string;
    name: string;
    instrument: InstrumentType;
    notes: Note[];
    muted: boolean;
    volume: number;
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
export type VisualizationType = 'julia' | 'mandelbrot' | 'domain-warp' | 'voronoi' | 'flow-field' | 'kaleidoscope' | 'reaction-diffusion';
export type SectionType = 'intro' | 'verse' | 'chorus' | 'bridge' | 'outro' | 'drop' | 'breakdown' | 'buildup' | 'solo';
export interface Section {
    id: string;
    name: string;
    type: SectionType;
    startBeat: number;
    endBeat: number;
    energyLevel: number;
    visualMode?: VisualizationType;
    visualTheme?: string;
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
export type WSMessage = StateUpdateMessage | PlaybackCommandMessage | BeatPositionMessage | CompositionListMessage | AgentVisualsUpdateMessage | ThemeUpdateMessage | VisualizationModeMessage | BlueprintUpdateMessage;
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
export type ClientMessage = SaveCompositionCommand | LoadCompositionCommand | DeleteCompositionCommand | ListCompositionsCommand | MuteTrackCommand | SetTrackVolumeCommand;
export interface CompositionListMessage {
    type: 'composition_list';
    compositions: SavedCompositionInfo[];
}
//# sourceMappingURL=types.d.ts.map