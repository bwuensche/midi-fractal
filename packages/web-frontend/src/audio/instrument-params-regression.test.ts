/**
 * Regression tests for instrument parameter constraints.
 *
 * These tests verify that synthesizer parameters stay within musically
 * reasonable ranges. They exist because past bugs produced unintended
 * sounds (laser zaps instead of tabla, harsh noise instead of glockenspiel).
 *
 * Source analysis approach: reads instruments.ts and extracts parameter
 * values via regex to avoid requiring Tone.js/AudioContext in tests.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import type { InstrumentType } from '../types.js';

const instrumentsSource = readFileSync(
  resolve(__dirname, 'instruments.ts'), 'utf-8'
);

/** Extract the factory body for a given instrument type */
function getFactoryBody(type: string): string {
  // Use word boundary to prevent 'wind' matching 'woodwind'
  const regex = new RegExp(
    `\\b${type}:\\s*\\(\\)[\\s\\S]*?(?=\\n\\s*\\/\\/|\\n\\s*\\w+:\\s*\\(\\)\\s*=>|\\n};)`,
    'm'
  );
  return instrumentsSource.match(regex)?.[0] ?? '';
}

/** Extract a numeric parameter value from a factory body */
function extractParam(body: string, param: string): number | null {
  const regex = new RegExp(`${param}:\\s*([\\d.]+)`);
  const match = body.match(regex);
  return match ? parseFloat(match[1]) : null;
}

// ── MembraneSynth parameter constraints ─────────────────────

describe('MembraneSynth parameter constraints', () => {
  const membraneSynthInstruments: InstrumentType[] = ['timpani', 'tabla'];

  it.each(membraneSynthInstruments)('%s uses MembraneSynth', (type) => {
    const body = getFactoryBody(type);
    expect(body).toContain('MembraneSynth');
  });

  it.each(membraneSynthInstruments)(
    '%s octaves is between 1 and 6 (reasonable pitch sweep)',
    (type) => {
      const body = getFactoryBody(type);
      const octaves = extractParam(body, 'octaves');
      expect(octaves).not.toBeNull();
      // Octaves > 6 creates an extreme pitch sweep that sounds like a laser
      // zap rather than a tuned percussion instrument.
      // Bug: tabla previously had octaves=8, producing unrealistic pitch sweeps.
      expect(octaves!).toBeGreaterThanOrEqual(1);
      expect(octaves!).toBeLessThanOrEqual(6);
    }
  );

  it.each(membraneSynthInstruments)(
    '%s pitchDecay is positive and <= 1s',
    (type) => {
      const body = getFactoryBody(type);
      const pitchDecay = extractParam(body, 'pitchDecay');
      expect(pitchDecay).not.toBeNull();
      expect(pitchDecay!).toBeGreaterThan(0);
      expect(pitchDecay!).toBeLessThanOrEqual(1);
    }
  );

  it('tabla has tighter pitch decay than timpani', () => {
    const tablaBody = getFactoryBody('tabla');
    const timpaniBody = getFactoryBody('timpani');
    const tablaPD = extractParam(tablaBody, 'pitchDecay')!;
    const timpaniPD = extractParam(timpaniBody, 'pitchDecay')!;
    expect(tablaPD).toBeLessThan(timpaniPD);
  });
});

// ── FMSynth parameter constraints ───────────────────────────

describe('FMSynth parameter constraints', () => {
  const fmInstruments: InstrumentType[] = [
    'piano', 'synth', 'bells', 'brass', 'woodwind',
    'marimba', 'sitar', 'kalimba', 'flute',
    'vibraphone', 'clavinet', 'steelpan',
    'glockenspiel', 'musicbox', 'rhodes',
  ];

  it.each(fmInstruments)('%s uses FMSynth', (type) => {
    const body = getFactoryBody(type);
    expect(body).toContain('FMSynth');
  });

  it.each(fmInstruments)(
    '%s harmonicity is between 0.5 and 12',
    (type) => {
      const body = getFactoryBody(type);
      const harmonicity = extractParam(body, 'harmonicity');
      expect(harmonicity).not.toBeNull();
      // Harmonicity > 12 produces very harsh, noise-like inharmonic spectra
      // that lose any sense of pitch.
      // Bug: glockenspiel previously had harmonicity=14, sounding metallic noise.
      expect(harmonicity!).toBeGreaterThanOrEqual(0.5);
      expect(harmonicity!).toBeLessThanOrEqual(12);
    }
  );

  it.each(fmInstruments)(
    '%s modulationIndex is between 0 and 15',
    (type) => {
      const body = getFactoryBody(type);
      const modIndex = extractParam(body, 'modulationIndex');
      expect(modIndex).not.toBeNull();
      // modulationIndex > 15 creates excessive sidebands that produce
      // noise-like timbres rather than pitched tones.
      // Bug: glockenspiel previously had modulationIndex=18.
      expect(modIndex!).toBeGreaterThanOrEqual(0);
      expect(modIndex!).toBeLessThanOrEqual(15);
    }
  );

  it('glockenspiel is brighter than vibraphone', () => {
    const glockBody = getFactoryBody('glockenspiel');
    const vibBody = getFactoryBody('vibraphone');
    const glockHarm = extractParam(glockBody, 'harmonicity')!;
    const vibHarm = extractParam(vibBody, 'harmonicity')!;
    // Glockenspiel should be at least as bright as vibraphone
    expect(glockHarm).toBeGreaterThanOrEqual(vibHarm);
  });

  it('rhodes has harmonicity=1 for classic electric piano 1:1 ratio', () => {
    const body = getFactoryBody('rhodes');
    const harmonicity = extractParam(body, 'harmonicity');
    expect(harmonicity).toBe(1);
  });
});

// ── PluckSynth parameter constraints ────────────────────────

describe('PluckSynth parameter constraints', () => {
  const pluckInstruments: InstrumentType[] = ['pluck', 'harp', 'guitar', 'harpsichord'];

  it.each(pluckInstruments)('%s uses PluckSynth', (type) => {
    const body = getFactoryBody(type);
    expect(body).toContain('PluckSynth');
  });

  it.each(pluckInstruments)(
    '%s attackNoise is between 0 and 4',
    (type) => {
      const body = getFactoryBody(type);
      const attackNoise = extractParam(body, 'attackNoise');
      expect(attackNoise).not.toBeNull();
      expect(attackNoise!).toBeGreaterThanOrEqual(0);
      expect(attackNoise!).toBeLessThanOrEqual(4);
    }
  );

  it.each(pluckInstruments)(
    '%s dampening is in audible range (100-20000 Hz)',
    (type) => {
      const body = getFactoryBody(type);
      const dampening = extractParam(body, 'dampening');
      expect(dampening).not.toBeNull();
      expect(dampening!).toBeGreaterThanOrEqual(100);
      expect(dampening!).toBeLessThanOrEqual(20000);
    }
  );

  it.each(pluckInstruments)(
    '%s resonance is between 0 and 1',
    (type) => {
      const body = getFactoryBody(type);
      const resonance = extractParam(body, 'resonance');
      expect(resonance).not.toBeNull();
      expect(resonance!).toBeGreaterThanOrEqual(0);
      expect(resonance!).toBeLessThanOrEqual(1);
    }
  );

  it('harpsichord has more attack noise than harp', () => {
    const harpsiBody = getFactoryBody('harpsichord');
    const harpBody = getFactoryBody('harp');
    const harpsiNoise = extractParam(harpsiBody, 'attackNoise')!;
    const harpNoise = extractParam(harpBody, 'attackNoise')!;
    expect(harpsiNoise).toBeGreaterThan(harpNoise);
  });
});

// ── MonoSynth parameter constraints ─────────────────────────

describe('MonoSynth parameter constraints', () => {
  const monoInstruments: InstrumentType[] = [
    'bass', 'lead', 'cello', 'subbass', 'wobble',
    'noise', 'rain', 'wind', 'ocean',
  ];

  it.each(monoInstruments)('%s uses MonoSynth', (type) => {
    const body = getFactoryBody(type);
    expect(body).toContain('MonoSynth');
  });

  it.each(monoInstruments)(
    '%s has valid envelope (attack >= 0, sustain in [0,1])',
    (type) => {
      const body = getFactoryBody(type);
      const attack = extractParam(body, 'attack');
      const sustain = extractParam(body, 'sustain');
      expect(attack).not.toBeNull();
      expect(attack!).toBeGreaterThanOrEqual(0);
      expect(sustain).not.toBeNull();
      expect(sustain!).toBeGreaterThanOrEqual(0);
      expect(sustain!).toBeLessThanOrEqual(1);
    }
  );

  it('nature instruments (rain, wind, ocean) have slow attacks for ambient feel', () => {
    for (const type of ['rain', 'wind', 'ocean'] as InstrumentType[]) {
      const body = getFactoryBody(type);
      const attack = extractParam(body, 'attack');
      expect(attack).not.toBeNull();
      expect(attack!).toBeGreaterThanOrEqual(0.5);
    }
  });
});

// ── AMSynth parameter constraints ───────────────────────────

describe('AMSynth parameter constraints', () => {
  const amInstruments: InstrumentType[] = ['organ', 'accordion', 'didgeridoo'];

  it.each(amInstruments)('%s uses AMSynth', (type) => {
    const body = getFactoryBody(type);
    expect(body).toContain('AMSynth');
  });

  it.each(amInstruments)(
    '%s harmonicity is between 0.5 and 10',
    (type) => {
      const body = getFactoryBody(type);
      const harmonicity = extractParam(body, 'harmonicity');
      expect(harmonicity).not.toBeNull();
      expect(harmonicity!).toBeGreaterThanOrEqual(0.5);
      expect(harmonicity!).toBeLessThanOrEqual(10);
    }
  );
});

// ── Effect chain completeness (source analysis) ─────────────

describe('Effect chain completeness', () => {
  const effectsSource = readFileSync(
    resolve(__dirname, 'effects.ts'), 'utf-8'
  );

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

  it('DEFAULT_PAN covers all 38 instruments', () => {
    for (const type of ALL_INSTRUMENTS) {
      // Each instrument should appear as a key in DEFAULT_PAN
      expect(effectsSource).toContain(`${type}:`);
    }
  });

  it('every instrument case connects to automationFilter', () => {
    // Extract all case blocks from the switch statement
    for (const type of ALL_INSTRUMENTS) {
      // The 'default' case handles any instrument without a specific case
      // So we just need to verify automationFilter appears in every specific case
      const caseRegex = new RegExp(
        `case '${type}':[\\s\\S]*?(?=case '|default:|$)`,
      );
      const caseBody = effectsSource.match(caseRegex)?.[0];
      if (caseBody) {
        expect(caseBody).toContain('automationFilter');
      }
    }
  });

  it('default case connects to automationFilter', () => {
    const defaultCase = effectsSource.match(/default:\s*\{[\s\S]*?\}/)?.[0] ?? '';
    expect(defaultCase).toContain('automationFilter');
  });
});
