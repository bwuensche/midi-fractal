/**
 * Tests for Sound Sticker Library data integrity and helper functions.
 *
 * Validates sticker structure, note constraints, category filtering,
 * and specific sticker content expectations.
 */
import { describe, it, expect } from 'vitest';
import {
  STICKER_LIBRARY,
  getStickersByCategory,
  getStickerCategories,
  type SoundSticker,
} from './sticker-library.js';

const VALID_CATEGORIES: SoundSticker['category'][] = [
  'melody',
  'rhythm',
  'bass',
  'texture',
  'fill',
];

// ── STICKER_LIBRARY ──────────────────────────────────────────────

describe('STICKER_LIBRARY', () => {
  it('has at least 20 stickers', () => {
    expect(STICKER_LIBRARY.length).toBeGreaterThanOrEqual(20);
  });

  it('every sticker has a unique id', () => {
    const ids = STICKER_LIBRARY.map(s => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every sticker has non-empty name, icon, color, instrument', () => {
    for (const sticker of STICKER_LIBRARY) {
      expect(sticker.name.length).toBeGreaterThan(0);
      expect(sticker.icon.length).toBeGreaterThan(0);
      expect(sticker.color.length).toBeGreaterThan(0);
      expect(sticker.instrument.length).toBeGreaterThan(0);
    }
  });

  it('every sticker has at least 1 note', () => {
    for (const sticker of STICKER_LIBRARY) {
      expect(sticker.notes.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('every sticker category is one of the 5 valid categories', () => {
    for (const sticker of STICKER_LIBRARY) {
      expect(VALID_CATEGORIES).toContain(sticker.category);
    }
  });

  it('all note fields are valid: velocity 0-127, duration > 0, beatOffset >= 0', () => {
    for (const sticker of STICKER_LIBRARY) {
      for (const note of sticker.notes) {
        expect(note.velocity).toBeGreaterThanOrEqual(0);
        expect(note.velocity).toBeLessThanOrEqual(127);
        expect(note.duration).toBeGreaterThan(0);
        expect(note.beatOffset).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

// ── getStickerCategories ─────────────────────────────────────────

describe('getStickerCategories()', () => {
  it('returns exactly the 5 valid categories in order', () => {
    expect(getStickerCategories()).toEqual([
      'melody',
      'rhythm',
      'bass',
      'texture',
      'fill',
    ]);
  });

  it('every category in the library is covered by getStickerCategories', () => {
    const categories = getStickerCategories();
    const libraryCategories = new Set(STICKER_LIBRARY.map(s => s.category));
    for (const cat of libraryCategories) {
      expect(categories).toContain(cat);
    }
  });
});

// ── getStickersByCategory ────────────────────────────────────────

describe('getStickersByCategory()', () => {
  it('returns only stickers matching the requested category', () => {
    for (const category of VALID_CATEGORIES) {
      const result = getStickersByCategory(category);
      for (const sticker of result) {
        expect(sticker.category).toBe(category);
      }
    }
  });

  it('returns empty array for unknown category', () => {
    const result = getStickersByCategory('nonexistent' as SoundSticker['category']);
    expect(result).toEqual([]);
  });

  it('every library sticker is returned by exactly one category call', () => {
    const allReturned: SoundSticker[] = [];
    for (const category of VALID_CATEGORIES) {
      allReturned.push(...getStickersByCategory(category));
    }
    expect(allReturned.length).toBe(STICKER_LIBRARY.length);
    const returnedIds = allReturned.map(s => s.id).sort();
    const libraryIds = STICKER_LIBRARY.map(s => s.id).sort();
    expect(returnedIds).toEqual(libraryIds);
  });

  it('melody has at least 4 stickers', () => {
    expect(getStickersByCategory('melody').length).toBeGreaterThanOrEqual(4);
  });

  it('rhythm has at least 3 stickers', () => {
    expect(getStickersByCategory('rhythm').length).toBeGreaterThanOrEqual(3);
  });

  it('bass has at least 3 stickers', () => {
    expect(getStickersByCategory('bass').length).toBeGreaterThanOrEqual(3);
  });
});

// ── StickerNote structure ────────────────────────────────────────

describe('StickerNote structure', () => {
  it('all note pitchOffsets are integers', () => {
    for (const sticker of STICKER_LIBRARY) {
      for (const note of sticker.notes) {
        expect(Number.isInteger(note.pitchOffset)).toBe(true);
      }
    }
  });

  it('all note velocities are integers', () => {
    for (const sticker of STICKER_LIBRARY) {
      for (const note of sticker.notes) {
        expect(Number.isInteger(note.velocity)).toBe(true);
      }
    }
  });

  it('sticker notes are sorted by beatOffset ascending for non-drum stickers', () => {
    for (const sticker of STICKER_LIBRARY) {
      // Drum stickers group notes by component (kick, hi-hat, snare)
      // rather than strictly by beat, so skip them for sort checks
      if (sticker.instrument === 'drums') continue;
      for (let i = 1; i < sticker.notes.length; i++) {
        expect(
          sticker.notes[i].beatOffset,
          `${sticker.id} note ${i} beatOffset should be >= note ${i - 1}`,
        ).toBeGreaterThanOrEqual(sticker.notes[i - 1].beatOffset);
      }
    }
  });
});

// ── Specific sticker content ─────────────────────────────────────

describe('Specific sticker content', () => {
  it("'jazz-lick' exists with 7 notes", () => {
    const jazzLick = STICKER_LIBRARY.find(s => s.id === 'jazz-lick');
    expect(jazzLick).toBeDefined();
    expect(jazzLick!.notes.length).toBe(7);
  });

  it("'four-on-floor' has notes with pitchOffset -24 (kick), 12 (hi-hat), and 0 (snare)", () => {
    const fourOnFloor = STICKER_LIBRARY.find(s => s.id === 'four-on-floor');
    expect(fourOnFloor).toBeDefined();
    const pitchOffsets = new Set(fourOnFloor!.notes.map(n => n.pitchOffset));
    expect(pitchOffsets.has(-24)).toBe(true);
    expect(pitchOffsets.has(12)).toBe(true);
    expect(pitchOffsets.has(0)).toBe(true);
  });

  it("'pad-swell' has 4 simultaneous notes (all beatOffset 0, duration 4)", () => {
    const padSwell = STICKER_LIBRARY.find(s => s.id === 'pad-swell');
    expect(padSwell).toBeDefined();
    expect(padSwell!.notes.length).toBe(4);
    for (const note of padSwell!.notes) {
      expect(note.beatOffset).toBe(0);
      expect(note.duration).toBe(4);
    }
  });
});
