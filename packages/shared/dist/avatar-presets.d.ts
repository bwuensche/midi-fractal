import type { InstrumentType } from './types.js';
export interface AvatarPreset {
    id: string;
    name: string;
    category: 'sacred-geometry' | 'nature' | 'abstract' | 'cosmic' | 'musical' | 'electronic' | 'world' | 'minimalist';
    description: string;
    svgContent: string;
    suggestedAnimation: 'breathe' | 'orbit' | 'float' | 'spin' | 'pulse' | 'ripple' | 'none';
    suggestedInstruments: InstrumentType[];
}
export declare const AVATAR_PRESETS: Map<string, AvatarPreset>;
export declare function getPresetsByCategory(category: AvatarPreset['category']): AvatarPreset[];
export declare function getPresetsForInstrument(instrument: InstrumentType): AvatarPreset[];
export declare function getDefaultPresetForInstrument(instrument: InstrumentType): AvatarPreset | undefined;
//# sourceMappingURL=avatar-presets.d.ts.map