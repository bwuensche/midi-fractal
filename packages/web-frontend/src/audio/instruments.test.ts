/**
 * Tests for the instrument system:
 * - INSTRUMENT_FACTORIES completeness (all 38 types covered)
 * - ALL_INSTRUMENT_TYPES consistency
 * - Type guard correctness (isDrumKit, isPluckSynth, isMonoSynth)
 * - createInstrument / createInstruments factory functions
 * - No unsafe casts (verified via source analysis)
 * - Instrument type union correctness
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import type { InstrumentType } from '../types.js';

// ── Constants ────────────────────────────────────────────────

/** The canonical list of all 38 instrument types (from types.ts) */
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

/** Instruments that use MonoSynth (not PolySynth) */
const MONO_SYNTH_INSTRUMENTS: InstrumentType[] = ['bass', 'lead', 'cello', 'subbass', 'wobble', 'noise', 'rain', 'wind', 'ocean'];

/** Instruments that use PluckSynth */
const PLUCK_SYNTH_INSTRUMENTS: InstrumentType[] = ['pluck', 'harp', 'guitar', 'harpsichord'];

/** The single DrumKit instrument */
const DRUM_KIT_INSTRUMENTS: InstrumentType[] = ['drums'];

/** Instruments that use PolySynth */
const POLY_SYNTH_INSTRUMENTS: InstrumentType[] = ALL_INSTRUMENTS.filter(
  t => !MONO_SYNTH_INSTRUMENTS.includes(t)
    && !PLUCK_SYNTH_INSTRUMENTS.includes(t)
    && !DRUM_KIT_INSTRUMENTS.includes(t)
);

// ── Source file for structural analysis ──────────────────────

const instrumentsSource = readFileSync(
  resolve(__dirname, 'instruments.ts'), 'utf-8'
);

// ── InstrumentType Completeness ─────────────────────────────

describe('InstrumentType completeness', () => {
  it('has exactly 38 instrument types', () => {
    expect(ALL_INSTRUMENTS.length).toBe(38);
  });

  it('all instrument types are unique', () => {
    expect(new Set(ALL_INSTRUMENTS).size).toBe(38);
  });

  it('MonoSynth + PluckSynth + DrumKit + PolySynth = all instruments', () => {
    const combined = [
      ...MONO_SYNTH_INSTRUMENTS,
      ...PLUCK_SYNTH_INSTRUMENTS,
      ...DRUM_KIT_INSTRUMENTS,
      ...POLY_SYNTH_INSTRUMENTS,
    ].sort();
    expect(combined).toEqual([...ALL_INSTRUMENTS].sort());
  });

  it('has 9 MonoSynth instruments', () => {
    expect(MONO_SYNTH_INSTRUMENTS.length).toBe(9);
  });

  it('has 4 PluckSynth instruments', () => {
    expect(PLUCK_SYNTH_INSTRUMENTS.length).toBe(4);
  });

  it('has 1 DrumKit instrument', () => {
    expect(DRUM_KIT_INSTRUMENTS.length).toBe(1);
  });

  it('has 24 PolySynth instruments', () => {
    expect(POLY_SYNTH_INSTRUMENTS.length).toBe(24);
  });
});

// ── INSTRUMENT_FACTORIES structure ──────────────────────────

describe('INSTRUMENT_FACTORIES structure (source analysis)', () => {
  it('defines a factory for every instrument type', () => {
    for (const type of ALL_INSTRUMENTS) {
      // Each type should appear as a key in the INSTRUMENT_FACTORIES record
      const pattern = new RegExp(`^\\s*${type}:\\s*\\(\\)\\s*=>`, 'm');
      expect(instrumentsSource).toMatch(pattern);
    }
  });

  it('does not contain extra factory keys beyond the 38 types', () => {
    // Extract all keys from the INSTRUMENT_FACTORIES record
    const factoryKeys: string[] = [];
    const regex = /^\s*(\w+):\s*\(\)\s*=>/gm;
    let match;
    while ((match = regex.exec(instrumentsSource)) !== null) {
      factoryKeys.push(match[1]);
    }
    // Should match exactly the 38 instrument types
    expect(factoryKeys.sort()).toEqual([...ALL_INSTRUMENTS].sort());
  });

  it('contains no "as unknown as Instrument" casts', () => {
    expect(instrumentsSource).not.toContain('as unknown as Instrument');
  });

  it('exports ALL_INSTRUMENT_TYPES derived from factory keys', () => {
    expect(instrumentsSource).toContain('export const ALL_INSTRUMENT_TYPES');
  });
});

// ── Instrument type union ───────────────────────────────────

describe('Instrument type union (source analysis)', () => {
  it('includes Tone.PolySynth in the union', () => {
    expect(instrumentsSource).toMatch(/export type Instrument\s*=.*Tone\.PolySynth/);
  });

  it('includes DrumKit in the union', () => {
    expect(instrumentsSource).toMatch(/export type Instrument\s*=.*DrumKit/);
  });

  it('includes Tone.PluckSynth in the union', () => {
    expect(instrumentsSource).toMatch(/export type Instrument\s*=.*Tone\.PluckSynth/);
  });

  it('includes Tone.MonoSynth in the union', () => {
    expect(instrumentsSource).toMatch(/export type Instrument\s*=.*Tone\.MonoSynth/);
  });

  it('includes Tone.Sampler in the union', () => {
    expect(instrumentsSource).toMatch(/export type Instrument\s*=.*Tone\.Sampler/);
  });
});

// ── Type guard exports ──────────────────────────────────────

describe('Type guard functions (source analysis)', () => {
  it('exports isDrumKit guard', () => {
    expect(instrumentsSource).toContain('export function isDrumKit');
  });

  it('exports isPluckSynth guard', () => {
    expect(instrumentsSource).toContain('export function isPluckSynth');
  });

  it('isDrumKit checks for noise, membrane, and metal properties', () => {
    // Verify the duck-typing check — find the function body after export function isDrumKit
    const guardSection = instrumentsSource.match(/export function isDrumKit[\s\S]*?\n\}/)?.[0] ?? '';
    expect(guardSection).toContain("'noise'");
    expect(guardSection).toContain("'membrane'");
    expect(guardSection).toContain("'metal'");
  });

  it('isPluckSynth uses instanceof Tone.PluckSynth', () => {
    const guardSection = instrumentsSource.match(/isPluckSynth[^}]+}/s)?.[0] ?? '';
    expect(guardSection).toContain('instanceof Tone.PluckSynth');
  });

  it('exports isSampler guard', () => {
    expect(instrumentsSource).toContain('export function isSampler');
  });

  it('isSampler uses instanceof Tone.Sampler', () => {
    const guardSection = instrumentsSource.match(/isSampler[^}]+}/s)?.[0] ?? '';
    expect(guardSection).toContain('instanceof Tone.Sampler');
  });
});

// ── Factory function structure ──────────────────────────────

describe('createInstrument function (source analysis)', () => {
  it('exports createInstrument', () => {
    expect(instrumentsSource).toContain('export function createInstrument');
  });

  it('exports createInstruments', () => {
    expect(instrumentsSource).toContain('export function createInstruments');
  });

  it('createInstrument falls back to piano for unknown types', () => {
    expect(instrumentsSource).toContain('falling back to piano');
    expect(instrumentsSource).toContain('INSTRUMENT_FACTORIES.piano()');
  });

  it('createInstrument integrates SampleManager for sampled instruments', () => {
    expect(instrumentsSource).toContain('SampleManager.instance');
    expect(instrumentsSource).toContain('manager.isLoaded(type)');
    expect(instrumentsSource).toContain('manager.createFreshSampler(type)');
  });

  it('createInstrument triggers background loading for sample-defined instruments', () => {
    expect(instrumentsSource).toContain('manager.loadInBackground(type)');
    expect(instrumentsSource).toContain('manager.hasSampleDefinition(type)');
  });

  it('createInstruments delegates to createInstrument', () => {
    // Verify deduplication: createInstruments should call createInstrument
    const createInstrumentsBody = instrumentsSource.match(
      /export function createInstruments[\s\S]*?^}/m
    )?.[0] ?? '';
    expect(createInstrumentsBody).toContain('createInstrument(type)');
  });
});

// ── MonoSynth instruments use correct constructor ───────────

describe('MonoSynth instrument configs (source analysis)', () => {
  it.each(MONO_SYNTH_INSTRUMENTS)('%s factory creates a MonoSynth', (type) => {
    // Find the factory for this type and verify it uses MonoSynth
    // Use \\b word boundary to prevent 'wind' matching 'woodwind'
    const factoryRegex = new RegExp(
      `\\b${type}:\\s*\\(\\)[\\s\\S]*?(?=\\n\\s*\\/\\/|\\n\\s*\\w+:\\s*\\(\\)\\s*=>|\\n};)`,
      'm'
    );
    const factoryBody = instrumentsSource.match(factoryRegex)?.[0] ?? '';
    expect(factoryBody).toContain('Tone.MonoSynth');
  });
});

// ── PluckSynth instruments use correct constructor ──────────

describe('PluckSynth instrument configs (source analysis)', () => {
  it.each(PLUCK_SYNTH_INSTRUMENTS)('%s factory creates a PluckSynth', (type) => {
    const factoryRegex = new RegExp(
      `\\b${type}:\\s*\\(\\)[\\s\\S]*?(?=\\n\\s*\\/\\/|\\n\\s*\\w+:\\s*\\(\\)\\s*=>|\\n};)`,
      'm'
    );
    const factoryBody = instrumentsSource.match(factoryRegex)?.[0] ?? '';
    expect(factoryBody).toContain('Tone.PluckSynth');
  });
});

// ── DrumKit uses correct constructor ────────────────────────

describe('DrumKit instrument config (source analysis)', () => {
  it('drums factory creates NoiseSynth + MembraneSynth + MetalSynth', () => {
    const factoryRegex = /drums:\s*\(\)[\s\S]*?(?=\n\s*\/\/|\n\s*\w+:\s*\(\)\s*=>|\n};)/m;
    const factoryBody = instrumentsSource.match(factoryRegex)?.[0] ?? '';
    expect(factoryBody).toContain('Tone.NoiseSynth');
    expect(factoryBody).toContain('Tone.MembraneSynth');
    expect(factoryBody).toContain('Tone.MetalSynth');
  });
});

// ── PolySynth instruments use correct constructors ──────────

describe('PolySynth instrument configs (source analysis)', () => {
  it.each(POLY_SYNTH_INSTRUMENTS)('%s factory creates a PolySynth', (type) => {
    const factoryRegex = new RegExp(
      `\\b${type}:\\s*\\(\\)[\\s\\S]*?(?=\\n\\s*\\/\\/|\\n\\s*\\w+:\\s*\\(\\)\\s*=>|\\n};)`,
      'm'
    );
    const factoryBody = instrumentsSource.match(factoryRegex)?.[0] ?? '';
    expect(factoryBody).toContain('Tone.PolySynth');
  });
});

// ── Lead instrument special behavior ────────────────────────

describe('Lead instrument portamento (source analysis)', () => {
  it('sets portamento on the lead MonoSynth', () => {
    const leadFactory = instrumentsSource.match(
      /lead:\s*\(\)\s*=>\s*\{[\s\S]*?\n\s*\},/m
    )?.[0] ?? '';
    expect(leadFactory).toContain('portamento');
    expect(leadFactory).toContain('0.05');
  });
});

// ── No deduplication (createInstruments reuses createInstrument) ──

describe('Deduplication verification', () => {
  it('INSTRUMENT_FACTORIES is the single source of instrument configs', () => {
    // Count occurrences of "new Tone.MonoSynth" — should only appear in factories
    const monoSynthCount = (instrumentsSource.match(/new Tone\.MonoSynth/g) || []).length;
    // 6 MonoSynth instruments = 6 occurrences (one per factory)
    expect(monoSynthCount).toBe(MONO_SYNTH_INSTRUMENTS.length);
  });

  it('has no duplicate switch/case blocks', () => {
    // The old code had two switch statements; verify there are none
    const switchCount = (instrumentsSource.match(/switch\s*\(/g) || []).length;
    expect(switchCount).toBe(0);
  });

  it('createInstruments does not duplicate factory logic', () => {
    // createInstruments function body should NOT contain "new Tone."
    const fnBody = instrumentsSource.match(
      /export function createInstruments[\s\S]*?^}/m
    )?.[0] ?? '';
    expect(fnBody).not.toContain('new Tone.');
  });
});

// ── Cross-reference with types.ts ───────────────────────────

describe('Cross-reference with types.ts', () => {
  const typesSource = readFileSync(
    resolve(__dirname, '../types.ts'), 'utf-8'
  );

  it('types.ts defines InstrumentType with all 38 instruments', () => {
    for (const type of ALL_INSTRUMENTS) {
      expect(typesSource).toContain(`'${type}'`);
    }
  });

  it('InstrumentType union in types.ts matches instrument factories', () => {
    // Extract instrument names from the InstrumentType union
    const unionMatch = typesSource.match(
      /export type InstrumentType\s*=[\s\S]*?;/
    )?.[0] ?? '';
    for (const type of ALL_INSTRUMENTS) {
      expect(unionMatch).toContain(`'${type}'`);
    }
  });
});

// ── Control wiring event listener cleanup (regression) ──────

describe('Control wiring cleanup (source analysis)', () => {
  const wiringSource = readFileSync(
    resolve(__dirname, '../wiring/control-wiring.ts'), 'utf-8'
  );

  it('stores canvas pointer listeners as named references', () => {
    expect(wiringSource).toContain('const onPointerDown');
    expect(wiringSource).toContain('const onPointerMove');
    expect(wiringSource).toContain('const onPointerUp');
    expect(wiringSource).toContain('const onPointerLeave');
  });

  it('cleanup function removes canvas pointer listeners', () => {
    const cleanupBody = wiringSource.match(/return \(\) => \{[\s\S]*?\};/)?.[0] ?? '';
    expect(cleanupBody).toContain("removeEventListener('pointerdown'");
    expect(cleanupBody).toContain("removeEventListener('pointermove'");
    expect(cleanupBody).toContain("removeEventListener('pointerup'");
    expect(cleanupBody).toContain("removeEventListener('pointerleave'");
  });

  it('share modal close button uses { once: true }', () => {
    // closeBtn.addEventListener('click', () => overlay.remove(), { once: true })
    expect(wiringSource).toMatch(/closeBtn\.addEventListener\('click',.*\{.*once:\s*true.*\}/);
  });

  it('share modal overlay click uses { once: true }', () => {
    expect(wiringSource).toMatch(/overlay\.addEventListener\('click',.*\{.*once:\s*true.*\}/);
  });
});
