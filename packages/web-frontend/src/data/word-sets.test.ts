/**
 * Tests for Word Sets data integrity and getWordsForGenre() function.
 *
 * Validates that genre word sets have sufficient variety, non-empty strings,
 * and that the genre lookup function handles known and unknown genres correctly.
 */
import { describe, it, expect } from 'vitest';
import { GENRE_WORD_SETS, getWordsForGenre } from './word-sets.js';

const KNOWN_GENRES = ['ambient', 'jazz', 'electronic', 'classical', 'hip-hop', 'rock', 'world'];

// ── Collection-Level Integrity ───────────────────────────────────

describe('GENRE_WORD_SETS collection', () => {
  it('has entries for all known genres', () => {
    for (const genre of KNOWN_GENRES) {
      expect(GENRE_WORD_SETS).toHaveProperty(genre);
    }
  });

  it('has a default fallback word set', () => {
    expect(GENRE_WORD_SETS).toHaveProperty('default');
  });

  it('has at least 7 genre entries plus default', () => {
    expect(Object.keys(GENRE_WORD_SETS).length).toBeGreaterThanOrEqual(8);
  });
});

// ── Per-Genre Word Set Integrity ─────────────────────────────────

describe.each([...KNOWN_GENRES, 'default'])('Genre "%s" word set', (genre: string) => {
  const words = GENRE_WORD_SETS[genre];

  it('has at least 10 words', () => {
    expect(words.length).toBeGreaterThanOrEqual(10);
  });

  it('all words are non-empty strings', () => {
    for (const word of words) {
      expect(typeof word).toBe('string');
      expect(word.length).toBeGreaterThan(0);
    }
  });

  it('has no duplicate words', () => {
    expect(new Set(words).size).toBe(words.length);
  });

  it('all words are lowercase', () => {
    for (const word of words) {
      expect(word).toBe(word.toLowerCase());
    }
  });
});

// ── getWordsForGenre() Function ──────────────────────────────────

describe('getWordsForGenre()', () => {
  it('returns an array for known genres', () => {
    for (const genre of KNOWN_GENRES) {
      const result = getWordsForGenre(genre);
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    }
  });

  it('returns ambient words for "ambient"', () => {
    expect(getWordsForGenre('ambient')).toBe(GENRE_WORD_SETS.ambient);
  });

  it('returns jazz words for "jazz"', () => {
    expect(getWordsForGenre('jazz')).toBe(GENRE_WORD_SETS.jazz);
  });

  it('returns electronic words for "electronic"', () => {
    expect(getWordsForGenre('electronic')).toBe(GENRE_WORD_SETS.electronic);
  });

  it('returns default words for unknown genre', () => {
    expect(getWordsForGenre('polka')).toBe(GENRE_WORD_SETS.default);
  });

  it('returns default words for empty string', () => {
    expect(getWordsForGenre('')).toBe(GENRE_WORD_SETS.default);
  });

  it('is case-insensitive', () => {
    expect(getWordsForGenre('JAZZ')).toBe(GENRE_WORD_SETS.jazz);
    expect(getWordsForGenre('Ambient')).toBe(GENRE_WORD_SETS.ambient);
    expect(getWordsForGenre('ELECTRONIC')).toBe(GENRE_WORD_SETS.electronic);
  });

  it('matches partial genre strings containing a known genre', () => {
    expect(getWordsForGenre('dark ambient')).toBe(GENRE_WORD_SETS.ambient);
    expect(getWordsForGenre('smooth jazz')).toBe(GENRE_WORD_SETS.jazz);
    expect(getWordsForGenre('classic rock')).toBe(GENRE_WORD_SETS.rock);
  });

  it('returns default for completely unrelated genre', () => {
    expect(getWordsForGenre('xyzzy')).toBe(GENRE_WORD_SETS.default);
  });

  it('returns an array with at least 10 words for any input', () => {
    expect(getWordsForGenre('anything').length).toBeGreaterThanOrEqual(10);
    expect(getWordsForGenre('jazz').length).toBeGreaterThanOrEqual(10);
  });
});
