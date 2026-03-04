import type { AutomatableParam } from '../types';
import type { GrooveTemplate } from '../types';
import type { EffectsManager, TrackEffectState } from '../audio/effects';

export interface SoundPreset {
  id: string;
  name: string;
  emoji: string;
  description: string;
  params: Partial<Record<AutomatableParam, number>>;
  groove?: GrooveTemplate;
}

export const SOUND_PRESETS: SoundPreset[] = [
  {
    id: 'clean',
    name: 'Clean',
    emoji: '\u2728',
    description: 'Pure, unprocessed tone',
    params: { reverbWet: 0.15, delayWet: 0, distortion: 0, filterCutoff: 20000, chorusWet: 0.1 },
  },
  {
    id: 'spacey',
    name: 'Spacey',
    emoji: '\u{1F30C}',
    description: 'Wide reverberant atmosphere',
    params: { reverbWet: 0.7, delayWet: 0.35, chorusWet: 0.3, filterCutoff: 12000 },
  },
  {
    id: 'lofi',
    name: 'Lo-Fi',
    emoji: '\u{1F4FC}',
    description: 'Warm, muffled character',
    params: { filterCutoff: 3000, reverbWet: 0.3, chorusWet: 0.2, distortion: 0.05 },
    groove: 'drag',
  },
  {
    id: 'punchy',
    name: 'Punchy',
    emoji: '\u{1F4A5}',
    description: 'Tight, present, in-your-face',
    params: { filterCutoff: 18000, reverbWet: 0.1, distortion: 0.15 },
    groove: 'push',
  },
  {
    id: 'ethereal',
    name: 'Ethereal',
    emoji: '\u{1F4AB}',
    description: 'Dreamy, floating in space',
    params: { reverbWet: 0.8, delayWet: 0.4, chorusWet: 0.4, filterCutoff: 8000 },
  },
  {
    id: 'gritty',
    name: 'Gritty',
    emoji: '\u{1F525}',
    description: 'Overdriven, raw edge',
    params: { distortion: 0.4, filterCutoff: 6000, reverbWet: 0.15 },
    groove: 'funk',
  },
  {
    id: 'warm',
    name: 'Warm',
    emoji: '\u2600\uFE0F',
    description: 'Soft, rounded tone',
    params: { filterCutoff: 5000, reverbWet: 0.35, chorusWet: 0.15 },
  },
  {
    id: 'bright',
    name: 'Bright',
    emoji: '\u{1F31F}',
    description: 'Crisp, airy, sparkling',
    params: { filterCutoff: 20000, reverbWet: 0.2, chorusWet: 0.2 },
  },
  {
    id: 'distant',
    name: 'Distant',
    emoji: '\u{1F301}',
    description: 'Far away, atmospheric',
    params: { reverbWet: 0.85, filterCutoff: 4000, delayWet: 0.2, volume: 0.6 },
  },
  {
    id: 'raw',
    name: 'Raw',
    emoji: '\u26A1',
    description: 'Dry, no effects',
    params: { reverbWet: 0, delayWet: 0, filterCutoff: 20000, distortion: 0, chorusWet: 0 },
  },
];

/**
 * Apply a sound preset to a track, skipping parameters for effects not in the chain.
 * Returns the list of parameters that were actually applied.
 */
export function applySoundPreset(
  effects: EffectsManager,
  trackId: string,
  preset: SoundPreset,
): AutomatableParam[] {
  const state = effects.getTrackEffectState(trackId);
  if (!state) return [];

  const applied: AutomatableParam[] = [];

  for (const [param, value] of Object.entries(preset.params) as [AutomatableParam, number][]) {
    // Skip params for effects not present in the chain
    if (param === 'reverbWet' && state.reverbWet === null) continue;
    if (param === 'delayWet' && state.delayWet === null) continue;
    if (param === 'delayFeedback' && state.delayFeedback === null) continue;
    if (param === 'distortion' && state.distortion === null) continue;
    if (param === 'chorusWet' && state.chorusWet === null) continue;

    effects.setTrackParam(trackId, param, value);
    applied.push(param);
  }

  return applied;
}
