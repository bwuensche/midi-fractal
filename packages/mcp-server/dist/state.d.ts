import { EventEmitter } from 'events';
import type { Composition, Track, Note, InstrumentType, HistoryEntry, SavedCompositionInfo, AgentAvatar, FractalInfluence, AgentVisuals, AutomationLane, AutomationPoint, AutomatableParam } from '@midi-fractal/shared';
export declare class CompositionState extends EventEmitter {
    private composition;
    private currentTheme;
    constructor();
    private loadFromDisk;
    private saveToDisk;
    private logAction;
    private emitChange;
    private emitVisualsChange;
    getComposition(): Composition;
    getHistory(): HistoryEntry[];
    createTrack(name: string, instrument: InstrumentType): Track;
    deleteTrack(trackId: string): void;
    clearTrack(trackId: string): void;
    addNotes(trackId: string, notes: Omit<Note, 'trackId'>[]): Note[];
    setTempo(bpm: number): void;
    setKey(root: string, mode: 'major' | 'minor'): void;
    setTimeSignature(numerator: number, denominator: number): void;
    saveComposition(name: string): void;
    loadComposition(name: string): void;
    deleteComposition(name: string): void;
    listCompositions(): SavedCompositionInfo[];
    muteTrack(trackId: string, muted: boolean): void;
    setTrackVolume(trackId: string, volume: number): void;
    getAgentVisuals(): AgentVisuals;
    setTrackAvatar(trackId: string, avatar: Omit<AgentAvatar, 'trackId'>): void;
    setFractalInfluence(trackId: string, influence: Omit<FractalInfluence, 'trackId'>): void;
    removeTrackAvatar(trackId: string): void;
    private autoPosition;
    private instrumentHue;
    getTheme(): string;
    setTheme(themeId: string): void;
    addAutomation(trackId: string, param: AutomatableParam, points: AutomationPoint[]): AutomationLane;
    clearAutomation(trackId: string, param: AutomatableParam): void;
    getAutomation(trackId?: string): AutomationLane[];
}
//# sourceMappingURL=state.d.ts.map