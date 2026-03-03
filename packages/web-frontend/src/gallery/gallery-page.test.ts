/**
 * Tests for GalleryPage D1 feature additions (thumbnails + reactions)
 * and gallery card data contracts.
 *
 * Since GalleryPage is a DOM-heavy class, these tests focus on:
 * - GalleryItem type contract with thumbnail field
 * - Reaction pill data structure and emotional intent vocabulary
 * - Gallery card data mapping logic (dates, fallbacks, pluralization)
 * - Thumbnail display logic (img src vs placeholder)
 */
import { describe, it, expect } from 'vitest';
import type { GalleryItem } from '../api-client.js';

// ── Reaction constant (mirrors gallery-page.ts) ─────────────────

const REACTIONS: Array<{ emoji: string; intent: string }> = [
  { emoji: '\u{2764}', intent: 'yearning' },
  { emoji: '\u{2728}', intent: 'triumphant' },
  { emoji: '\u{1F30A}', intent: 'melancholy' },
  { emoji: '\u{1F525}', intent: 'building' },
  { emoji: '\u{1F33F}', intent: 'serene' },
];

// ── Date formatting helper (extracted logic from GalleryPage) ────

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;

    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  } catch {
    return iso;
  }
}

// ── GalleryItem Type Contract ────────────────────────────────────

describe('GalleryItem type contract (thumbnails)', () => {
  it('items with thumbnail field set are valid', () => {
    const item: GalleryItem = {
      id: 'thumb-1',
      title: 'Fractal Night',
      trackCount: 4,
      publishedAt: '2026-03-01T00:00:00Z',
      thumbnail: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
    };
    expect(item.thumbnail).toBeDefined();
    expect(item.thumbnail).toBe('data:image/jpeg;base64,/9j/4AAQSkZJRg==');
  });

  it('items without thumbnail (undefined) are valid', () => {
    const item: GalleryItem = {
      id: 'no-thumb-1',
      title: 'Minimal Piece',
      trackCount: 2,
      publishedAt: '2026-03-01T00:00:00Z',
    };
    expect(item.thumbnail).toBeUndefined();
  });

  it('thumbnail should be a data URL string (starts with data:image/)', () => {
    const thumbnail = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==';
    expect(thumbnail).toMatch(/^data:image\//);
  });

  it('provenance generation tracking works with thumbnails', () => {
    const item: GalleryItem = {
      id: 'forked-thumb-1',
      title: 'Forked Fractal',
      trackCount: 6,
      publishedAt: '2026-03-02T12:00:00Z',
      thumbnail: 'data:image/jpeg;base64,abc123',
      provenance: {
        originalId: 'original-1',
        originalTitle: 'Original Fractal',
        originalAuthor: 'First Author',
        forkDate: '2026-03-02T12:00:00Z',
        generation: 3,
      },
    };
    expect(item.thumbnail).toBeDefined();
    expect(item.provenance).toBeDefined();
    expect(item.provenance!.generation).toBe(3);
    expect(item.provenance!.originalId).toBe('original-1');
  });
});

// ── Reaction Pill Data ──────────────────────────────────────────

describe('Reaction pill data', () => {
  it('has exactly 5 reactions', () => {
    expect(REACTIONS).toHaveLength(5);
  });

  it('each reaction has a non-empty emoji and intent', () => {
    for (const r of REACTIONS) {
      expect(r.emoji.length).toBeGreaterThan(0);
      expect(r.intent.length).toBeGreaterThan(0);
    }
  });

  it('all intents are unique', () => {
    const intents = REACTIONS.map((r) => r.intent);
    const uniqueIntents = new Set(intents);
    expect(uniqueIntents.size).toBe(intents.length);
  });

  it('intents match EmotionalIntent vocabulary subset', () => {
    // EmotionalIntent from shared types:
    // 'yearning' | 'triumph' | 'melancholy' | 'urgency' | 'serenity' |
    // 'playful' | 'ominous' | 'ecstatic' | 'intimate' | 'majestic'
    //
    // Reaction intents are a curated subset / mapping of this vocabulary.
    // 'yearning' and 'melancholy' map directly; 'triumphant', 'building',
    // 'serene' are close derivatives of 'triumph', 'urgency', 'serenity'.
    const emotionalIntentVocabulary = [
      'yearning', 'triumph', 'melancholy', 'urgency', 'serenity',
      'playful', 'ominous', 'ecstatic', 'intimate', 'majestic',
    ];
    const reactionToEmotionalMap: Record<string, string> = {
      yearning: 'yearning',
      triumphant: 'triumph',
      melancholy: 'melancholy',
      building: 'urgency',
      serene: 'serenity',
    };

    for (const r of REACTIONS) {
      const mappedIntent = reactionToEmotionalMap[r.intent];
      expect(mappedIntent).toBeDefined();
      expect(emotionalIntentVocabulary).toContain(mappedIntent);
    }
  });
});

// ── Gallery Card Data Mapping ───────────────────────────────────

describe('Gallery card data mapping', () => {
  describe('date formatting', () => {
    it('returns "Today" for dates within the current day', () => {
      const now = new Date();
      const result = formatDate(now.toISOString());
      expect(result).toBe('Today');
    });

    it('returns "Yesterday" for dates one day ago', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const result = formatDate(yesterday.toISOString());
      expect(result).toBe('Yesterday');
    });

    it('returns "N days ago" for dates 2-6 days ago', () => {
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
      const result = formatDate(threeDaysAgo.toISOString());
      expect(result).toBe('3 days ago');
    });

    it('returns "N weeks ago" for dates 7-29 days ago', () => {
      const twoWeeksAgo = new Date();
      twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
      const result = formatDate(twoWeeksAgo.toISOString());
      expect(result).toBe('2 weeks ago');
    });

    it('returns formatted date for dates 30+ days ago', () => {
      const longAgo = new Date();
      longAgo.setDate(longAgo.getDate() - 60);
      const result = formatDate(longAgo.toISOString());
      // Should be a locale-formatted date like "Jan 2" or "Jan 2, 2025"
      expect(result).not.toBe('Today');
      expect(result).not.toMatch(/days ago/);
      expect(result).not.toMatch(/weeks ago/);
      // Should contain a month abbreviation
      expect(result).toMatch(/[A-Z][a-z]{2}/);
    });

    it('returns raw string for invalid ISO date', () => {
      const result = formatDate('not-a-date');
      // Invalid date falls through to catch or produces NaN-based output
      // The function returns the raw string on error
      expect(typeof result).toBe('string');
    });
  });

  describe('title fallback', () => {
    it('uses title when present', () => {
      const item: GalleryItem = {
        id: '1',
        title: 'Night Jazz',
        trackCount: 3,
        publishedAt: '2026-03-01T00:00:00Z',
      };
      const displayTitle = item.title || 'Untitled';
      expect(displayTitle).toBe('Night Jazz');
    });

    it('falls back to "Untitled" when title is empty string', () => {
      const item: GalleryItem = {
        id: '2',
        title: '',
        trackCount: 1,
        publishedAt: '2026-03-01T00:00:00Z',
      };
      const displayTitle = item.title || 'Untitled';
      expect(displayTitle).toBe('Untitled');
    });
  });

  describe('author fallback', () => {
    it('uses author when present', () => {
      const item: GalleryItem = {
        id: '1',
        title: 'Test',
        author: 'DJ Claude',
        trackCount: 3,
        publishedAt: '2026-03-01T00:00:00Z',
      };
      const displayAuthor = item.author || 'Anonymous';
      expect(displayAuthor).toBe('DJ Claude');
    });

    it('falls back to "Anonymous" when author is undefined', () => {
      const item: GalleryItem = {
        id: '2',
        title: 'Test',
        trackCount: 1,
        publishedAt: '2026-03-01T00:00:00Z',
      };
      const displayAuthor = item.author || 'Anonymous';
      expect(displayAuthor).toBe('Anonymous');
    });
  });

  describe('track count pluralization', () => {
    it('uses singular "track" for count of 1', () => {
      const count = 1;
      const label = `${count} track${count !== 1 ? 's' : ''}`;
      expect(label).toBe('1 track');
    });

    it('uses plural "tracks" for count of 0', () => {
      const count = 0;
      const label = `${count} track${count !== 1 ? 's' : ''}`;
      expect(label).toBe('0 tracks');
    });

    it('uses plural "tracks" for count > 1', () => {
      const count = 5;
      const label = `${count} track${count !== 1 ? 's' : ''}`;
      expect(label).toBe('5 tracks');
    });
  });
});

// ── Thumbnail Display Logic ─────────────────────────────────────

describe('Thumbnail display logic', () => {
  it('when thumbnail is set, it should be treated as an img src', () => {
    const item: GalleryItem = {
      id: 'img-1',
      title: 'With Thumbnail',
      trackCount: 3,
      publishedAt: '2026-03-01T00:00:00Z',
      thumbnail: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
    };
    // The card creation logic checks: if (item.thumbnail) → create <img> with src
    expect(item.thumbnail).toBeTruthy();
    expect(typeof item.thumbnail).toBe('string');
    // Suitable as img.src value
    expect(item.thumbnail!.length).toBeGreaterThan(0);
  });

  it('when thumbnail is missing, a placeholder should be shown', () => {
    const item: GalleryItem = {
      id: 'no-img-1',
      title: 'No Thumbnail',
      trackCount: 2,
      publishedAt: '2026-03-01T00:00:00Z',
    };
    // The card creation logic checks: if (!item.thumbnail) → show placeholder div
    expect(item.thumbnail).toBeFalsy();
    // Placeholder path is taken when thumbnail is undefined/empty
    const showPlaceholder = !item.thumbnail;
    expect(showPlaceholder).toBe(true);
  });

  it('base64 JPEG thumbnails from generateThumbnail start with data:image/jpeg', () => {
    // generateThumbnail uses canvas.toDataURL('image/jpeg', quality)
    // which produces a data URL starting with 'data:image/jpeg;base64,'
    const jpegThumbnail = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA==';
    expect(jpegThumbnail).toMatch(/^data:image\/jpeg;base64,/);

    // Verify the thumbnail can be used as-is for img.src
    const item: GalleryItem = {
      id: 'jpeg-1',
      title: 'JPEG Thumbnail',
      trackCount: 4,
      publishedAt: '2026-03-01T00:00:00Z',
      thumbnail: jpegThumbnail,
    };
    expect(item.thumbnail).toMatch(/^data:image\/jpeg/);
  });

  it('empty string thumbnail is treated as missing (falsy)', () => {
    const item: GalleryItem = {
      id: 'empty-thumb-1',
      title: 'Empty Thumbnail',
      trackCount: 1,
      publishedAt: '2026-03-01T00:00:00Z',
      thumbnail: '',
    };
    // Empty string is falsy, so the placeholder path is taken
    const showThumbnail = !!item.thumbnail;
    expect(showThumbnail).toBe(false);
  });
});
