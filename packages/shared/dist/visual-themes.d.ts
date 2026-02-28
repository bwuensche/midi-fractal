import type { InstrumentType } from './types.js';
export interface PaletteStop {
    position: number;
    color: [number, number, number];
}
export interface VisualTheme {
    id: string;
    name: string;
    description: string;
    palette: PaletteStop[];
    interiorColor: [number, number, number];
    glowColor: [number, number, number];
    suggestedGenres: string[];
    suggestedInstruments: InstrumentType[];
    suggestedModes: ('major' | 'minor')[];
    tempoRange: [number, number];
}
export declare const VISUAL_THEMES: Map<string, VisualTheme>;
export declare function getThemeForComposition(instruments: InstrumentType[], mode: 'major' | 'minor', tempo: number): VisualTheme;
//# sourceMappingURL=visual-themes.d.ts.map