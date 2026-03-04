import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { SOUND_PRESETS } from './sound-presets';

const SRC = resolve(__dirname);
function read(filename: string): string {
  return readFileSync(resolve(SRC, filename), 'utf-8');
}

describe('SOUND_PRESETS data contracts', () => {
  it('has exactly 10 presets', () => {
    expect(SOUND_PRESETS.length).toBe(10);
  });

  it('each preset has name, id, emoji, and description', () => {
    for (const preset of SOUND_PRESETS) {
      expect(typeof preset.id).toBe('string');
      expect(preset.id.length).toBeGreaterThan(0);
      expect(typeof preset.name).toBe('string');
      expect(preset.name.length).toBeGreaterThan(0);
      expect(typeof preset.emoji).toBe('string');
      expect(preset.emoji.length).toBeGreaterThan(0);
      expect(typeof preset.description).toBe('string');
      expect(preset.description.length).toBeGreaterThan(0);
    }
  });

  it('all preset IDs are unique', () => {
    const ids = SOUND_PRESETS.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('all preset names are unique', () => {
    const names = SOUND_PRESETS.map(p => p.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('each preset specifies at least one effect parameter', () => {
    for (const preset of SOUND_PRESETS) {
      const paramCount = Object.keys(preset.params).length;
      expect(paramCount).toBeGreaterThanOrEqual(1);
    }
  });

  it('reverbWet values are in range 0-1', () => {
    for (const preset of SOUND_PRESETS) {
      if (preset.params.reverbWet !== undefined) {
        expect(preset.params.reverbWet).toBeGreaterThanOrEqual(0);
        expect(preset.params.reverbWet).toBeLessThanOrEqual(1);
      }
    }
  });

  it('delayWet values are in range 0-1', () => {
    for (const preset of SOUND_PRESETS) {
      if (preset.params.delayWet !== undefined) {
        expect(preset.params.delayWet).toBeGreaterThanOrEqual(0);
        expect(preset.params.delayWet).toBeLessThanOrEqual(1);
      }
    }
  });

  it('distortion values are in range 0-1', () => {
    for (const preset of SOUND_PRESETS) {
      if (preset.params.distortion !== undefined) {
        expect(preset.params.distortion).toBeGreaterThanOrEqual(0);
        expect(preset.params.distortion).toBeLessThanOrEqual(1);
      }
    }
  });

  it('chorusWet values are in range 0-1', () => {
    for (const preset of SOUND_PRESETS) {
      if (preset.params.chorusWet !== undefined) {
        expect(preset.params.chorusWet).toBeGreaterThanOrEqual(0);
        expect(preset.params.chorusWet).toBeLessThanOrEqual(1);
      }
    }
  });

  it('filterCutoff values are in range 20-20000', () => {
    for (const preset of SOUND_PRESETS) {
      if (preset.params.filterCutoff !== undefined) {
        expect(preset.params.filterCutoff).toBeGreaterThanOrEqual(20);
        expect(preset.params.filterCutoff).toBeLessThanOrEqual(20000);
      }
    }
  });

  it('volume values are in range 0-1 when specified', () => {
    for (const preset of SOUND_PRESETS) {
      if (preset.params.volume !== undefined) {
        expect(preset.params.volume).toBeGreaterThanOrEqual(0);
        expect(preset.params.volume).toBeLessThanOrEqual(1);
      }
    }
  });

  it('groove templates are valid GrooveTemplate values', () => {
    const validGrooves = ['straight', 'jazz-swing', 'funk', 'rubato', 'push', 'drag'];
    for (const preset of SOUND_PRESETS) {
      if (preset.groove) {
        expect(validGrooves).toContain(preset.groove);
      }
    }
  });
});

describe('sound-presets.ts module structure', () => {
  const src = read('sound-presets.ts');

  it('exports SoundPreset interface', () => {
    expect(src).toContain('export interface SoundPreset');
  });

  it('exports SOUND_PRESETS array', () => {
    expect(src).toContain('export const SOUND_PRESETS');
  });

  it('exports applySoundPreset function', () => {
    expect(src).toContain('export function applySoundPreset');
  });

  it('imports EffectsManager type', () => {
    expect(src).toContain('EffectsManager');
  });

  it('imports AutomatableParam type', () => {
    expect(src).toContain('AutomatableParam');
  });

  it('checks for null effect values before applying', () => {
    expect(src).toContain('=== null) continue');
  });
});
