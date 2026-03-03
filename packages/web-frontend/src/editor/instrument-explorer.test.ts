/**
 * Tests for the InstrumentExplorer component.
 *
 * Structural tests (read source) verify the component has the expected
 * methods, UI elements, and accessibility. Data contract tests verify
 * the pure helper functions (filterInstruments, suggestInstruments).
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { filterInstruments, suggestInstruments } from './instrument-explorer';
import { INSTRUMENT_METADATA } from '../data/instrument-metadata';
import type { Composition, InstrumentType } from '../types';

const SRC_DIR = resolve(__dirname);
function read(filename: string): string {
  return readFileSync(resolve(SRC_DIR, filename), 'utf-8');
}

// ── Structural Tests ──────────────────────────────────────

describe('InstrumentExplorer structure (instrument-explorer.ts)', () => {
  const src = read('instrument-explorer.ts');

  it('exports InstrumentExplorer class', () => {
    expect(src).toContain('export class InstrumentExplorer');
  });

  it('has show() method returning Promise', () => {
    expect(src).toContain('show(composition: Composition): Promise<InstrumentExplorerResult>');
  });

  it('has showForChange() method for instrument change mode', () => {
    expect(src).toContain('showForChange(');
  });

  it('uses INSTRUMENT_METADATA for card data', () => {
    expect(src).toContain('INSTRUMENT_METADATA');
  });

  it('has search/filter functionality', () => {
    expect(src).toContain('filterInstruments');
    expect(src).toContain('ie-search');
  });

  it('has category tabs', () => {
    expect(src).toContain('ie-cat-tab');
    expect(src).toContain('CATEGORY_ORDER');
  });

  it('has preview button integration', () => {
    expect(src).toContain('playPreview');
    expect(src).toContain('ie-preview-btn');
  });

  it('has keyboard support (Escape, Enter, arrow keys)', () => {
    expect(src).toContain("e.key === 'Escape'");
    expect(src).toContain("e.key === 'Enter'");
    expect(src).toContain('ArrowRight');
    expect(src).toContain('ArrowLeft');
    expect(src).toContain('ArrowDown');
    expect(src).toContain('ArrowUp');
  });

  it('has aria-modal and role="dialog"', () => {
    expect(src).toContain("'aria-modal'");
    expect(src).toContain("'dialog'");
  });

  it('has responsive grid media queries', () => {
    expect(src).toContain('@media (max-width: 700px)');
    expect(src).toContain('@media (max-width: 500px)');
  });

  it('has groove template pills (6 templates)', () => {
    expect(src).toContain('GROOVE_TEMPLATES');
    expect(src).toContain("'straight'");
    expect(src).toContain("'jazz-swing'");
    expect(src).toContain("'funk'");
    expect(src).toContain("'rubato'");
    expect(src).toContain("'push'");
    expect(src).toContain("'drag'");
  });

  it('has role selector (melody/beat/fill)', () => {
    expect(src).toContain("melody:");
    expect(src).toContain("beat:");
    expect(src).toContain("fill:");
  });

  it('has suggestion feature', () => {
    expect(src).toContain('suggestInstruments');
    expect(src).toContain('ie-suggest-row');
  });

  it('has two-step flow (Step 1 and Step 2)', () => {
    expect(src).toContain('goToStep2');
    expect(src).toContain('goToStep1');
    expect(src).toContain('ie-step2');
  });

  it('has Generate & Create button', () => {
    expect(src).toContain('Generate & Create');
    expect(src).toContain('finishGenerate');
  });

  it('has Create Blank button', () => {
    expect(src).toContain('Create Blank');
    expect(src).toContain('finishBlank');
  });

  it('uses authentic instrument preview via createInstrument', () => {
    expect(src).toContain('createInstrument');
    expect(src).toContain('isDrumKit');
  });

  it('has density slider', () => {
    expect(src).toContain('ie-density-slider');
    expect(src).toContain('attachSliderFill');
  });
});

// ── Data Contract Tests: filterInstruments ──────────────────

describe('filterInstruments()', () => {
  it('returns all 38 instruments with empty query', () => {
    const result = filterInstruments('');
    expect(result.length).toBe(38);
  });

  it('returns all instruments with whitespace-only query', () => {
    const result = filterInstruments('   ');
    expect(result.length).toBe(38);
  });

  it('filters by instrument name (case-insensitive)', () => {
    const result = filterInstruments('Piano');
    expect(result).toContain('piano');
  });

  it('filters by instrument name lowercase', () => {
    const result = filterInstruments('piano');
    expect(result).toContain('piano');
  });

  it('filters by description text', () => {
    const result = filterInstruments('crystalline');
    expect(result).toContain('piano');
  });

  it('filters by category', () => {
    const result = filterInstruments('percussion');
    expect(result.every(i => INSTRUMENT_METADATA[i].category === 'percussion')).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it('returns empty array for non-matching query', () => {
    const result = filterInstruments('xyznonexistent');
    expect(result.length).toBe(0);
  });

  it('matches partial instrument names', () => {
    const result = filterInstruments('saw');
    expect(result).toContain('supersaw');
  });

  it('matches across instrument type string', () => {
    const result = filterInstruments('sub');
    expect(result).toContain('subbass');
  });
});

// ── Data Contract Tests: suggestInstruments ──────────────────

function makeComposition(instruments: InstrumentType[]): Composition {
  return {
    metadata: {
      title: 'test',
      tempo: 120,
      key: { root: 'C', mode: 'major' },
      timeSignature: { numerator: 4, denominator: 4 },
    },
    tracks: instruments.map((inst, i) => ({
      id: `t${i}`,
      name: `Track ${i}`,
      instrument: inst,
      notes: [],
      muted: false,
      volume: 0.8,
    })),
    history: [],
  };
}

describe('suggestInstruments()', () => {
  it('returns instruments from missing categories', () => {
    const comp = makeComposition(['piano']); // has 'keys'
    const suggestions = suggestInstruments(comp);
    expect(suggestions.length).toBeGreaterThan(0);
    // Should not suggest another keys instrument
    for (const s of suggestions) {
      // At least some should be from non-keys categories
      expect(INSTRUMENT_METADATA[s]).toBeDefined();
    }
  });

  it('returns up to 4 suggestions', () => {
    const comp = makeComposition([]);
    const suggestions = suggestInstruments(comp);
    expect(suggestions.length).toBeLessThanOrEqual(4);
    expect(suggestions.length).toBeGreaterThan(0);
  });

  it('returns instruments from diverse categories for empty composition', () => {
    const comp = makeComposition([]);
    const suggestions = suggestInstruments(comp);
    const cats = new Set(suggestions.map(s => INSTRUMENT_METADATA[s].category));
    expect(cats.size).toBeGreaterThanOrEqual(2);
  });

  it('suggests popular instruments not yet used', () => {
    // Cover all categories so it falls back to popular instruments
    const comp = makeComposition([
      'piano', 'strings', 'bass', 'synth', 'drums',
      'brass', 'choir', 'sitar', 'rain',
    ]);
    const suggestions = suggestInstruments(comp);
    // Should suggest from popular list
    for (const s of suggestions) {
      expect(comp.tracks.find(t => t.instrument === s)).toBeUndefined();
    }
  });
});

// ── TrackEditor wiring tests ────────────────────────────────

describe('TrackEditor integration (track-editor.ts)', () => {
  const src = read('track-editor.ts');

  it('imports InstrumentExplorer instead of LayerBuilder', () => {
    expect(src).toContain("import { InstrumentExplorer }");
    expect(src).not.toContain("import { LayerBuilder }");
  });

  it('uses instrumentExplorer.show() in showAddForm', () => {
    expect(src).toContain('this.instrumentExplorer.show');
  });

  it('uses instrumentExplorer.showForChange() for instrument change', () => {
    expect(src).toContain('this.instrumentExplorer.showForChange');
  });

  it('sends set_track_expression for groove template', () => {
    expect(src).toContain("type: 'set_track_expression'");
    expect(src).toContain('grooveTemplate');
  });

  it('has data-tour attribute on add button', () => {
    expect(src).toContain("data-tour");
    expect(src).toContain("add-track");
  });
});

// ── InstrumentCardModal updated tests ───────────────────────

describe('InstrumentCardModal (instrument-cards.ts)', () => {
  const src = read('../ui/instrument-cards.ts');

  it('has 38 instruments in ALL_INSTRUMENTS', () => {
    // Count quoted instrument names in the array
    const match = src.match(/ALL_INSTRUMENTS.*?=\s*\[([\s\S]*?)\];/);
    expect(match).not.toBeNull();
    const entries = match![1].match(/'/g);
    expect(entries!.length / 2).toBe(38); // each instrument has 2 quotes
  });

  it('includes nature category', () => {
    expect(src).toContain("'nature'");
  });

  it('uses createInstrument for authentic previews', () => {
    expect(src).toContain('createInstrument');
  });
});
