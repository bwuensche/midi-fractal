/**
 * Tests for Story Templates data integrity.
 *
 * Validates that all templates have correct structure, valid references to
 * section types / visualization modes / transition types, and sensible ranges.
 */
import { describe, it, expect } from 'vitest';
import { STORY_TEMPLATES } from './story-templates.js';
import type { StoryTemplate, StoryCard } from './story-templates.js';

const VALID_SECTION_TYPES = new Set([
  'intro', 'verse', 'chorus', 'bridge',
  'outro', 'drop', 'breakdown', 'buildup', 'solo',
]);

const VALID_VISUALIZATION_MODES = new Set([
  'julia', 'mandelbrot', 'domain-warp', 'voronoi',
  'flow-field', 'kaleidoscope', 'reaction-diffusion',
]);

const VALID_TRANSITION_TYPES = new Set([
  'crossfade', 'hard-cut', 'zoom-punch', 'pull-back',
  'flash-white', 'flash-black', 'bloom-burst', 'ripple',
]);

// ── Collection-Level Integrity ───────────────────────────────────

describe('Story Templates collection', () => {
  it('has at least 5 templates', () => {
    expect(STORY_TEMPLATES.length).toBeGreaterThanOrEqual(5);
  });

  it('has unique template IDs', () => {
    const ids = STORY_TEMPLATES.map(t => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has unique template names', () => {
    const names = STORY_TEMPLATES.map(t => t.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('covers intro section type across templates', () => {
    const allTypes = STORY_TEMPLATES.flatMap(t => t.cards.map(c => c.sectionType));
    expect(allTypes).toContain('intro');
  });

  it('covers chorus section type across templates', () => {
    const allTypes = STORY_TEMPLATES.flatMap(t => t.cards.map(c => c.sectionType));
    expect(allTypes).toContain('chorus');
  });

  it('covers verse section type across templates', () => {
    const allTypes = STORY_TEMPLATES.flatMap(t => t.cards.map(c => c.sectionType));
    expect(allTypes).toContain('verse');
  });

  it('covers outro section type across templates', () => {
    const allTypes = STORY_TEMPLATES.flatMap(t => t.cards.map(c => c.sectionType));
    expect(allTypes).toContain('outro');
  });

  it('covers drop section type across templates', () => {
    const allTypes = STORY_TEMPLATES.flatMap(t => t.cards.map(c => c.sectionType));
    expect(allTypes).toContain('drop');
  });

  it('uses a variety of visualization modes across all templates', () => {
    const modes = new Set(
      STORY_TEMPLATES.flatMap(t => t.cards.map(c => c.visualMode).filter(Boolean))
    );
    expect(modes.size).toBeGreaterThanOrEqual(3);
  });

  it('uses a variety of transition types across all templates', () => {
    const transitions = new Set(
      STORY_TEMPLATES.flatMap(t => t.cards.map(c => c.transitionIn).filter(Boolean))
    );
    expect(transitions.size).toBeGreaterThanOrEqual(4);
  });
});

// ── Per-Template Integrity ───────────────────────────────────────

describe.each(STORY_TEMPLATES)('Template "$name" ($id)', (template: StoryTemplate) => {
  it('has a non-empty id', () => {
    expect(template.id.length).toBeGreaterThan(0);
  });

  it('has a kebab-case id', () => {
    expect(template.id).toMatch(/^[a-z][a-z0-9-]*$/);
  });

  it('has a non-empty name', () => {
    expect(template.name.length).toBeGreaterThan(0);
  });

  it('has a non-empty description', () => {
    expect(template.description.length).toBeGreaterThan(0);
  });

  it('has at least 4 cards', () => {
    expect(template.cards.length).toBeGreaterThanOrEqual(4);
  });

  it('every card has a valid sectionType', () => {
    for (const card of template.cards) {
      expect(VALID_SECTION_TYPES.has(card.sectionType)).toBe(true);
    }
  });

  it('every card has energy level between 0 and 1', () => {
    for (const card of template.cards) {
      expect(card.energyLevel).toBeGreaterThanOrEqual(0);
      expect(card.energyLevel).toBeLessThanOrEqual(1);
    }
  });

  it('every card has defaultBeats >= 4', () => {
    for (const card of template.cards) {
      expect(card.defaultBeats).toBeGreaterThanOrEqual(4);
    }
  });

  it('every card has defaultBeats divisible by 4', () => {
    for (const card of template.cards) {
      expect(card.defaultBeats % 4).toBe(0);
    }
  });

  it('every card with visualMode references a valid mode', () => {
    for (const card of template.cards) {
      if (card.visualMode !== undefined) {
        expect(VALID_VISUALIZATION_MODES.has(card.visualMode)).toBe(true);
      }
    }
  });

  it('every card with transitionIn references a valid transition type', () => {
    for (const card of template.cards) {
      if (card.transitionIn !== undefined) {
        expect(VALID_TRANSITION_TYPES.has(card.transitionIn)).toBe(true);
      }
    }
  });

  it('every card has a non-empty narrativeName', () => {
    for (const card of template.cards) {
      expect(card.narrativeName.length).toBeGreaterThan(0);
    }
  });
});

// ── Card-Level Field Contracts ───────────────────────────────────

describe('StoryCard field contracts', () => {
  const allCards: StoryCard[] = STORY_TEMPLATES.flatMap(t => t.cards);

  it('all cards have numeric energyLevel', () => {
    for (const card of allCards) {
      expect(typeof card.energyLevel).toBe('number');
    }
  });

  it('all cards have numeric defaultBeats', () => {
    for (const card of allCards) {
      expect(typeof card.defaultBeats).toBe('number');
    }
  });

  it('all cards have string sectionType', () => {
    for (const card of allCards) {
      expect(typeof card.sectionType).toBe('string');
    }
  });

  it('visualTheme values are non-empty strings when present', () => {
    for (const card of allCards) {
      if (card.visualTheme !== undefined) {
        expect(typeof card.visualTheme).toBe('string');
        expect(card.visualTheme.length).toBeGreaterThan(0);
      }
    }
  });
});
