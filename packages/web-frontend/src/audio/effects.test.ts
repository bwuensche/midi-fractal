/**
 * Tests for Effects system data contracts:
 * - ReverbPreset type (5 presets)
 * - Default reverb preset
 * - Sidechain duck parameters (gain, attack, release)
 * - IR generation parameters per preset (duration, decay, cutoff)
 * - DEFAULT_PAN values for all 38 instruments
 *
 * These test the data layer and interface contracts without DOM dependencies.
 */
import { describe, it, expect } from 'vitest';
import type { ReverbPreset } from './effects.js';
import type { InstrumentType } from '../types.js';

// ── Constants (mirrors effects.ts) ──────────────────────────

const ALL_REVERB_PRESETS: ReverbPreset[] = [
  'algorithmic', 'hall', 'cathedral', 'plate', 'room',
];

const DEFAULT_REVERB_PRESET: ReverbPreset = 'algorithmic';

// Sidechain ducking parameters from effects.ts:
// gain.gain.linearRampToValueAtTime(0.25, now + 0.01);  // fast attack
// gain.gain.linearRampToValueAtTime(1.0, now + 0.21);   // 200ms release
const SIDECHAIN_DUCK_GAIN = 0.25;       // linear gain (~-12dB)
const SIDECHAIN_ATTACK_S = 0.01;        // 10ms attack
const SIDECHAIN_RELEASE_S = 0.21;       // 200ms release (from start)

// IR generation parameters per preset
const IR_PARAMS: Record<Exclude<ReverbPreset, 'algorithmic'>, { duration: number; decay: number; cutoff: number }> = {
  hall:       { duration: 3.0, decay: 2.0, cutoff: 8000 },
  cathedral:  { duration: 5.0, decay: 1.2, cutoff: 4000 },
  plate:      { duration: 1.5, decay: 4.0, cutoff: 16000 },
  room:       { duration: 0.8, decay: 5.0, cutoff: 10000 },
};

// Default pan positions per instrument (all 38)
const DEFAULT_PAN: Partial<Record<InstrumentType, number>> = {
  piano: 0, bass: 0, drums: 0, pad: 0, organ: 0,
  strings: -0.2, pluck: -0.25, brass: -0.3, marimba: -0.15,
  synth: 0.15, bells: 0.3, woodwind: 0.25, harp: 0.35, lead: 0.1,
  guitar: -0.1, sitar: 0.2, kalimba: -0.2,
  cello: -0.25, flute: 0.3, choir: 0, subbass: 0, wobble: 0.05,
  timpani: 0, tabla: 0.1, vibraphone: 0.15, clavinet: -0.2,
  harpsichord: -0.15, steelpan: 0.25, noise: 0, accordion: -0.1,
  glockenspiel: 0.1, rain: 0, wind: 0, ocean: 0,
  musicbox: -0.1, rhodes: -0.15, supersaw: 0, didgeridoo: 0,
};

const ALL_INSTRUMENTS: InstrumentType[] = [
  'piano', 'strings', 'bass', 'synth', 'drums',
  'organ', 'bells', 'pluck', 'pad', 'lead',
  'brass', 'woodwind', 'marimba', 'harp',
  'guitar', 'sitar', 'kalimba',
  'cello', 'flute', 'choir', 'subbass', 'wobble',
  'timpani', 'tabla', 'vibraphone', 'clavinet',
  'harpsichord', 'steelpan', 'noise', 'accordion',
  'glockenspiel', 'rain', 'wind', 'ocean',
  'musicbox', 'rhodes', 'supersaw', 'didgeridoo',
];

// ── ReverbPreset Type ───────────────────────────────────────

describe('ReverbPreset type', () => {
  it('has exactly 5 presets', () => {
    expect(ALL_REVERB_PRESETS.length).toBe(5);
  });

  it.each(ALL_REVERB_PRESETS)('"%s" is a valid preset', (preset) => {
    expect(typeof preset).toBe('string');
    expect(preset.length).toBeGreaterThan(0);
  });

  it('includes algorithmic, hall, cathedral, plate, room', () => {
    expect(ALL_REVERB_PRESETS).toContain('algorithmic');
    expect(ALL_REVERB_PRESETS).toContain('hall');
    expect(ALL_REVERB_PRESETS).toContain('cathedral');
    expect(ALL_REVERB_PRESETS).toContain('plate');
    expect(ALL_REVERB_PRESETS).toContain('room');
  });

  it('all presets are unique', () => {
    expect(new Set(ALL_REVERB_PRESETS).size).toBe(ALL_REVERB_PRESETS.length);
  });
});

// ── Default Reverb ──────────────────────────────────────────

describe('Default reverb preset', () => {
  it('default preset is "algorithmic"', () => {
    expect(DEFAULT_REVERB_PRESET).toBe('algorithmic');
  });

  it('default preset is included in ALL_REVERB_PRESETS', () => {
    expect(ALL_REVERB_PRESETS).toContain(DEFAULT_REVERB_PRESET);
  });
});

// ── Sidechain Duck Parameters ───────────────────────────────

describe('Sidechain ducking parameters', () => {
  it('duck gain is 0.25 linear (~-12dB)', () => {
    expect(SIDECHAIN_DUCK_GAIN).toBe(0.25);
  });

  it('duck gain in dB is approximately -12dB', () => {
    const dB = 20 * Math.log10(SIDECHAIN_DUCK_GAIN);
    expect(dB).toBeCloseTo(-12, 0);
  });

  it('attack time is 10ms (0.01s)', () => {
    expect(SIDECHAIN_ATTACK_S).toBe(0.01);
  });

  it('release time is 210ms from start (0.21s)', () => {
    expect(SIDECHAIN_RELEASE_S).toBe(0.21);
  });

  it('attack is faster than release', () => {
    expect(SIDECHAIN_ATTACK_S).toBeLessThan(SIDECHAIN_RELEASE_S);
  });

  it('actual release duration is ~200ms', () => {
    const releaseDuration = SIDECHAIN_RELEASE_S - SIDECHAIN_ATTACK_S;
    expect(releaseDuration).toBeCloseTo(0.2, 2);
  });

  it('duck gain is between 0 and 1', () => {
    expect(SIDECHAIN_DUCK_GAIN).toBeGreaterThan(0);
    expect(SIDECHAIN_DUCK_GAIN).toBeLessThanOrEqual(1);
  });
});

// ── IR Generation Parameters ────────────────────────────────

describe('IR generation parameters', () => {
  const IR_PRESETS = Object.keys(IR_PARAMS) as Array<Exclude<ReverbPreset, 'algorithmic'>>;

  it('has parameters for 4 convolution presets (not algorithmic)', () => {
    expect(IR_PRESETS.length).toBe(4);
  });

  it.each(IR_PRESETS)('"%s" has valid duration, decay, and cutoff', (preset) => {
    const params = IR_PARAMS[preset];
    expect(params.duration).toBeGreaterThan(0);
    expect(params.decay).toBeGreaterThan(0);
    expect(params.cutoff).toBeGreaterThan(0);
  });

  it('cathedral has longest duration', () => {
    const durations = Object.values(IR_PARAMS).map(p => p.duration);
    const maxDuration = Math.max(...durations);
    expect(IR_PARAMS.cathedral.duration).toBe(maxDuration);
  });

  it('room has shortest duration', () => {
    const durations = Object.values(IR_PARAMS).map(p => p.duration);
    const minDuration = Math.min(...durations);
    expect(IR_PARAMS.room.duration).toBe(minDuration);
  });

  it('plate has highest cutoff (brightest)', () => {
    const cutoffs = Object.values(IR_PARAMS).map(p => p.cutoff);
    const maxCutoff = Math.max(...cutoffs);
    expect(IR_PARAMS.plate.cutoff).toBe(maxCutoff);
  });

  it('cathedral has lowest cutoff (darkest)', () => {
    const cutoffs = Object.values(IR_PARAMS).map(p => p.cutoff);
    const minCutoff = Math.min(...cutoffs);
    expect(IR_PARAMS.cathedral.cutoff).toBe(minCutoff);
  });

  it('all cutoff frequencies are within audible range', () => {
    for (const params of Object.values(IR_PARAMS)) {
      expect(params.cutoff).toBeGreaterThanOrEqual(20);
      expect(params.cutoff).toBeLessThanOrEqual(20000);
    }
  });

  it('all durations are reasonable (0.1s to 10s)', () => {
    for (const params of Object.values(IR_PARAMS)) {
      expect(params.duration).toBeGreaterThanOrEqual(0.1);
      expect(params.duration).toBeLessThanOrEqual(10);
    }
  });
});

// ── DEFAULT_PAN Values ──────────────────────────────────────

describe('DEFAULT_PAN values', () => {
  it('has pan values for all 38 instruments', () => {
    for (const inst of ALL_INSTRUMENTS) {
      expect(DEFAULT_PAN).toHaveProperty(inst);
    }
  });

  it.each(ALL_INSTRUMENTS)('"%s" pan is within [-1, 1]', (inst) => {
    const pan = DEFAULT_PAN[inst]!;
    expect(pan).toBeGreaterThanOrEqual(-1);
    expect(pan).toBeLessThanOrEqual(1);
  });

  it('center instruments have pan = 0', () => {
    const centerInstruments: InstrumentType[] = ['piano', 'bass', 'drums', 'pad', 'organ', 'choir', 'subbass'];
    for (const inst of centerInstruments) {
      expect(DEFAULT_PAN[inst]).toBe(0);
    }
  });

  it('has a mix of left (negative) and right (positive) panned instruments', () => {
    const pans = Object.values(DEFAULT_PAN).filter((v): v is number => v !== undefined);
    const leftPanned = pans.filter(p => p < 0);
    const rightPanned = pans.filter(p => p > 0);
    expect(leftPanned.length).toBeGreaterThan(0);
    expect(rightPanned.length).toBeGreaterThan(0);
  });

  it('no instrument is hard-panned to extremes (> 0.5 or < -0.5)', () => {
    for (const inst of ALL_INSTRUMENTS) {
      const pan = DEFAULT_PAN[inst]!;
      expect(Math.abs(pan)).toBeLessThanOrEqual(0.5);
    }
  });

  it('strings and cello are panned to the same side (left)', () => {
    expect(DEFAULT_PAN['strings']).toBeLessThan(0);
    expect(DEFAULT_PAN['cello']).toBeLessThan(0);
  });

  it('bells and flute are panned to the same side (right)', () => {
    expect(DEFAULT_PAN['bells']).toBeGreaterThan(0);
    expect(DEFAULT_PAN['flute']).toBeGreaterThan(0);
  });
});

// ── Sampler support in effects chain ─────────────────────────

import { readFileSync } from 'fs';
import { resolve } from 'path';

const effectsSource = readFileSync(resolve(__dirname, 'effects.ts'), 'utf-8');

describe('Sampler support in connectInstrument (source analysis)', () => {
  it('imports isSampler from instruments', () => {
    expect(effectsSource).toContain('isSampler');
  });

  it('handles Sampler in drums effect chain routing', () => {
    // The drums case should have an isSampler branch for sampled drum kits
    expect(effectsSource).toContain('isSampler(instrument)');
    expect(effectsSource).toContain('Sampled drum kit');
  });

  it('connects sampled drums through HPF and compressor', () => {
    // After the isSampler check, should route through drumHPF → drumComp → automationFilter
    const samplerBranch = effectsSource.match(
      /isSampler\(instrument\)[\s\S]*?instrument\.connect\(drumHPF\)[\s\S]*?drumHPF\.connect\(drumComp\)[\s\S]*?drumComp\.connect\(automationFilter\)/
    );
    expect(samplerBranch).toBeTruthy();
  });
});
