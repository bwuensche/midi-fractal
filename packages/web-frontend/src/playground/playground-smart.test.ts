/**
 * Tests for Smart Playground 2.0:
 * - GenrePicker (genre tiles, instrument color dots, blank canvas, callbacks)
 * - StarterPatterns (genre→tracks+notes generation, 2-bar loops, instrument routing)
 * - PlaygroundPage enhancements (genre picker integration, vibe selector, state flow)
 * - StepSequencer enhancements (onEmptyState callback, instrument change, add instrument)
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { generateStarterPatterns } from './starter-patterns';

const SRC = resolve(__dirname);

function read(filename: string): string {
  return readFileSync(resolve(SRC, filename), 'utf-8');
}

// ── GenrePicker ───────────────────────────────────────────────

describe('GenrePicker (genre-picker.ts)', () => {
  const src = read('genre-picker.ts');

  it('exports GenrePicker class', () => {
    expect(src).toContain('export class GenrePicker');
  });

  it('exports GenreSelectCallback type', () => {
    expect(src).toContain('export type GenreSelectCallback');
  });

  it('defines all 7 genres', () => {
    const genres = ['jazz', 'electronic', 'ambient', 'rock', 'classical', 'hip-hop', 'world'];
    for (const genre of genres) {
      expect(src).toContain(`id: '${genre}'`);
    }
  });

  it('each genre has an emoji', () => {
    // Genres have emoji fields
    expect(src).toContain('emoji:');
    const emojiMatches = src.match(/emoji:\s*'/g);
    expect(emojiMatches!.length).toBeGreaterThanOrEqual(7);
  });

  it('each genre has instruments array', () => {
    const matches = src.match(/instruments:\s*\[/g);
    expect(matches!.length).toBeGreaterThanOrEqual(7);
  });

  it('includes instrument color dots', () => {
    expect(src).toContain('genre-tile-dot');
    expect(src).toContain('genre-tile-dots');
  });

  it('has a render method returning HTMLElement', () => {
    expect(src).toContain('render(): HTMLElement');
  });

  it('includes blank canvas option', () => {
    expect(src).toContain('Blank Canvas');
    expect(src).toContain("'blank'");
  });

  it('fires onSelect callback when genre tile is clicked', () => {
    expect(src).toContain('this.onSelect(genre.id)');
  });

  it('fires onSelect with blank for blank canvas tile', () => {
    expect(src).toContain("this.onSelect('blank')");
  });

  it('maps instrument colors from INSTRUMENT_COLORS', () => {
    expect(src).toContain('INSTRUMENT_COLORS');
    expect(src).toContain("piano: '#c4a441'");
  });
});

// ── StarterPatterns ───────────────────────────────────────────

describe('StarterPatterns (starter-patterns.ts)', () => {
  const src = read('starter-patterns.ts');

  it('exports generateStarterPatterns function', () => {
    expect(src).toContain('export function generateStarterPatterns');
  });

  it('imports generation functions from @midi-fractal/shared', () => {
    expect(src).toContain('suggestArrangement');
    expect(src).toContain('generateDrumPattern');
    expect(src).toContain('generateBassLine');
    expect(src).toContain('generateMelody');
    expect(src).toContain('generateTexture');
  });

  it('defines playground instrument lists for all 7 genres', () => {
    // Keys in object literal — some may be unquoted
    const genres = ['jazz', 'electronic', 'ambient', 'rock', 'classical', 'hip-hop', 'world'];
    for (const genre of genres) {
      // Check for either quoted or unquoted key
      const found = src.includes(`'${genre}'`) || src.includes(`${genre}:`);
      expect(found).toBe(true);
    }
  });

  it('defines drum genre mapping', () => {
    expect(src).toContain('DRUM_GENRE_MAP');
    expect(src).toContain("jazz: 'jazz'");
    expect(src).toContain("electronic: 'electronic'");
  });

  it('categorizes instruments by role', () => {
    expect(src).toContain('BASS_INSTRUMENTS');
    expect(src).toContain('TEXTURE_INSTRUMENTS');
    expect(src).toContain('DRUM_INSTRUMENTS');
  });

  it('generates 2-bar loops (8 beats)', () => {
    expect(src).toContain('beats = 8');
  });

  it('returns StarterResult with tracks, tempo, key, theme, mode', () => {
    expect(src).toContain('export interface StarterResult');
    expect(src).toContain('tracks: StarterTrack[]');
    expect(src).toContain('tempo: number');
    expect(src).toContain('key: KeySignature');
    expect(src).toContain('theme: string');
    expect(src).toContain('mode: string');
  });
});

// ── StarterPatterns: Functional Tests ─────────────────────────

describe('generateStarterPatterns', () => {
  const allGenres = ['jazz', 'electronic', 'ambient', 'rock', 'classical', 'hip-hop', 'world'];

  for (const genre of allGenres) {
    describe(`genre: ${genre}`, () => {
      const result = generateStarterPatterns(genre);

      it('returns 3-4 tracks', () => {
        expect(result.tracks.length).toBeGreaterThanOrEqual(3);
        expect(result.tracks.length).toBeLessThanOrEqual(4);
      });

      it('each track has name, instrument, and notes', () => {
        for (const track of result.tracks) {
          expect(track.name).toBeTruthy();
          expect(track.instrument).toBeTruthy();
          expect(Array.isArray(track.notes)).toBe(true);
        }
      });

      it('generates non-empty notes for each track', () => {
        for (const track of result.tracks) {
          expect(track.notes.length).toBeGreaterThan(0);
        }
      });

      it('all notes are within 2-bar range (beats 1-9)', () => {
        for (const track of result.tracks) {
          for (const note of track.notes) {
            expect(note.startBeat).toBeGreaterThanOrEqual(1);
            expect(note.startBeat).toBeLessThan(9);
            expect(note.duration).toBeGreaterThan(0);
          }
        }
      });

      it('all notes have valid MIDI pitch (0-127)', () => {
        for (const track of result.tracks) {
          for (const note of track.notes) {
            expect(note.pitch).toBeGreaterThanOrEqual(0);
            expect(note.pitch).toBeLessThanOrEqual(127);
          }
        }
      });

      it('all notes have valid velocity (1-127)', () => {
        for (const track of result.tracks) {
          for (const note of track.notes) {
            expect(note.velocity).toBeGreaterThanOrEqual(1);
            expect(note.velocity).toBeLessThanOrEqual(127);
          }
        }
      });

      it('returns valid tempo (> 0)', () => {
        expect(result.tempo).toBeGreaterThan(0);
        expect(result.tempo).toBeLessThanOrEqual(300);
      });

      it('returns valid key signature', () => {
        expect(result.key).toBeDefined();
        expect(result.key.root).toBeTruthy();
        expect(['major', 'minor']).toContain(result.key.mode);
      });

      it('returns theme and mode strings', () => {
        expect(typeof result.theme).toBe('string');
        expect(result.theme.length).toBeGreaterThan(0);
        expect(typeof result.mode).toBe('string');
        expect(result.mode.length).toBeGreaterThan(0);
      });

      it('track names are capitalized instrument names', () => {
        for (const track of result.tracks) {
          expect(track.name[0]).toBe(track.name[0].toUpperCase());
        }
      });
    });
  }

  it('handles unknown genre gracefully with fallback instruments', () => {
    const result = generateStarterPatterns('unknown-genre');
    expect(result.tracks.length).toBeGreaterThanOrEqual(3);
    for (const track of result.tracks) {
      expect(track.notes.length).toBeGreaterThan(0);
    }
  });

  it('different genres produce different instrument sets', () => {
    const jazzInsts = generateStarterPatterns('jazz').tracks.map(t => t.instrument).sort();
    const rockInsts = generateStarterPatterns('rock').tracks.map(t => t.instrument).sort();
    expect(jazzInsts).not.toEqual(rockInsts);
  });

  it('jazz includes drums with swing-appropriate patterns', () => {
    const result = generateStarterPatterns('jazz');
    const drumTrack = result.tracks.find(t => t.instrument === 'drums');
    expect(drumTrack).toBeDefined();
  });
});

// ── PlaygroundPage Enhancements ───────────────────────────────

describe('PlaygroundPage (playground-page.ts)', () => {
  const src = read('playground-page.ts');

  it('imports GenrePicker', () => {
    expect(src).toContain('GenrePicker');
  });

  it('imports generateStarterPatterns', () => {
    expect(src).toContain('generateStarterPatterns');
  });

  it('renders genre picker when no tracks', () => {
    // Should show genre picker instead of the old "No tracks yet" message
    expect(src).toContain('GenrePicker');
    expect(src).not.toContain('No tracks yet');
  });

  it('has genre selection handler', () => {
    expect(src).toContain('handleGenreSelect');
  });

  it('sends new_composition to clear state before creating', () => {
    expect(src).toContain('new_composition');
  });

  it('sends create_track messages', () => {
    expect(src).toContain('create_track');
  });

  it('sends add_notes messages', () => {
    expect(src).toContain('add_notes');
  });

  it('has change genre button', () => {
    expect(src).toContain('Change Genre');
  });

  it('has vibe selector using VIBE_PRESETS', () => {
    expect(src).toContain('VIBE_PRESETS');
  });

  it('sends set_theme when vibe is selected', () => {
    expect(src).toContain('set_theme');
  });

  it('sends set_visualization_mode when vibe is selected', () => {
    expect(src).toContain('set_visualization_mode');
  });
});

// ── PlaygroundPage Phase A: Keyboard Shortcuts ──────────────

describe('PlaygroundPage keyboard shortcuts', () => {
  const src = read('playground-page.ts');

  it('has boundKeyDown handler property', () => {
    expect(src).toContain('boundKeyDown');
  });

  it('listens for Space key to play/pause', () => {
    expect(src).toContain("e.code === 'Space'");
  });

  it('listens for Escape key to stop', () => {
    expect(src).toContain("e.code === 'Escape'");
  });

  it('adds keydown listener to document', () => {
    expect(src).toContain("document.addEventListener('keydown', this.boundKeyDown)");
  });

  it('removes keydown listener on destroy', () => {
    expect(src).toContain("document.removeEventListener('keydown', this.boundKeyDown)");
  });
});

// ── PlaygroundPage Phase A: BPM/Key Display ─────────────────

describe('PlaygroundPage BPM/key display', () => {
  const src = read('playground-page.ts');

  it('has bpmKeyLabel element', () => {
    expect(src).toContain('bpmKeyLabel');
    expect(src).toContain('playground-bpm-key');
  });

  it('displays tempo and key after genre selection', () => {
    expect(src).toContain('result.tempo');
    expect(src).toContain('result.key.root');
  });
});

// ── PlaygroundPage Phase A: Loading State ───────────────────

describe('PlaygroundPage loading state', () => {
  const src = read('playground-page.ts');

  it('has showLoading method', () => {
    expect(src).toContain('showLoading()');
  });

  it('has hideLoading method', () => {
    expect(src).toContain('hideLoading()');
  });

  it('has loadingOverlay property', () => {
    expect(src).toContain('loadingOverlay');
    expect(src).toContain('playground-loading');
  });

  it('shows loading during genre selection', () => {
    // showLoading called inside handleGenreSelect
    expect(src).toContain('this.showLoading()');
  });
});

// ── PlaygroundPage Phase A: Clear Confirmation ──────────────

describe('PlaygroundPage clear confirmation', () => {
  const src = read('playground-page.ts');

  it('has clearConfirming state', () => {
    expect(src).toContain('clearConfirming');
  });

  it('has clearConfirmTimeout for 2-second revert', () => {
    expect(src).toContain('clearConfirmTimeout');
  });

  it('shows Sure? text on first click', () => {
    expect(src).toContain('Sure?');
  });

  it('reverts confirmation state after timeout', () => {
    expect(src).toContain('this.clearConfirming = false');
  });

  it('clears timeout on destroy', () => {
    expect(src).toContain('if (this.clearConfirmTimeout) clearTimeout(this.clearConfirmTimeout)');
  });
});

// ── PlaygroundPage Phase A: Vibe Tooltips ───────────────────

describe('PlaygroundPage vibe tooltips', () => {
  const src = read('playground-page.ts');

  it('sets title attribute on vibe tiles', () => {
    expect(src).toContain('tile.title');
  });

  it('includes mood in tooltip', () => {
    expect(src).toContain('vibe.mood');
  });

  it('includes theme in tooltip', () => {
    expect(src).toContain('vibe.theme');
  });
});

// ── PlaygroundPage Phase C: Shuffle/Randomize ───────────────

describe('PlaygroundPage shuffle button', () => {
  const src = read('playground-page.ts');

  it('has randomBtn element', () => {
    expect(src).toContain('randomBtn');
  });

  it('button says Shuffle', () => {
    expect(src).toContain("'Shuffle'");
  });

  it('has tooltip explaining function', () => {
    expect(src).toContain('Randomly mutate the pattern');
  });

  it('cleans up event listener on destroy', () => {
    expect(src).toContain('this.randomBtn');
    expect(src).toContain('boundRandomClick');
  });
});

// ── PlaygroundPage Phase D: Time Signature Fix ──────────────

describe('PlaygroundPage time signature support (4.2)', () => {
  const src = read('playground-page.ts');

  it('has beatsPerBar property', () => {
    expect(src).toContain('beatsPerBar: number');
  });

  it('derives beatsPerBar from composition metadata', () => {
    expect(src).toContain('ts ? ts.numerator : 4');
  });

  it('uses beatsPerBar for step calculations', () => {
    expect(src).toContain('this.stepsPerBar / this.beatsPerBar');
  });

  it('uses beatsPerBar for end beat calculation', () => {
    expect(src).toContain('this.currentBars * this.beatsPerBar');
  });
});

// ── PlaygroundPage Phase B: Larger Play Button ──────────────

describe('PlaygroundPage larger play button', () => {
  const src = read('playground-page.ts');

  it('adds playground-play-btn class to play button', () => {
    expect(src).toContain('playground-play-btn');
  });
});

// ── StepSequencer Enhancements ────────────────────────────────

describe('StepSequencer enhancements (step-sequencer.ts)', () => {
  const src = read('step-sequencer.ts');

  it('has onEmptyState callback property', () => {
    expect(src).toContain('onEmptyState');
  });

  it('fires onEmptyState callback instead of showing static message', () => {
    expect(src).toContain('this.onEmptyState');
  });

  it('onEmptyState replaces the old dead-end message', () => {
    // The old "No tracks yet. Add tracks in the Editor" message should be gone
    expect(src).not.toContain('No tracks yet');
  });

  it('respects max 8 tracks limit', () => {
    expect(src).toContain('MAX_ROWS');
  });

  it('defines INSTRUMENT_COLORS for all instruments', () => {
    expect(src).toContain('INSTRUMENT_COLORS');
    expect(src).toContain("piano: '#c4a441'");
    expect(src).toContain("drums: '#ef4444'");
  });
});

// ── StepSequencer Phase A: Drag-to-Paint ────────────────────

describe('StepSequencer drag-to-paint (1.4)', () => {
  const src = read('step-sequencer.ts');

  it('has isPainting state', () => {
    expect(src).toContain('isPainting');
  });

  it('has paintMode state for on/off toggle direction', () => {
    expect(src).toContain('paintMode');
  });

  it('sets paint mode on mousedown', () => {
    expect(src).toContain('this.isPainting = true');
    expect(src).toContain('this.paintMode = !this.grid[trackIdx][stepIdx]');
  });

  it('paints on mouseenter while dragging', () => {
    expect(src).toContain('if (this.isPainting)');
  });

  it('stops painting on mouseup via document listener', () => {
    expect(src).toContain('boundDocMouseUp');
  });

  it('supports touch drag via touchstart', () => {
    expect(src).toContain('touchstart');
  });

  it('supports touch drag via touchmove with elementFromPoint', () => {
    expect(src).toContain('touchmove');
    expect(src).toContain('elementFromPoint');
  });

  it('stops touch painting on touchend', () => {
    expect(src).toContain('touchend');
    expect(src).toContain('this.isPainting = false');
  });
});

// ── StepSequencer Phase A: Missing Instrument Colors ────────

describe('StepSequencer missing instrument colors (1.7)', () => {
  const src = read('step-sequencer.ts');

  const missingInstruments = [
    'timpani', 'tabla', 'vibraphone', 'clavinet', 'harpsichord',
    'steelpan', 'noise', 'accordion', 'glockenspiel', 'rain',
    'wind', 'ocean', 'musicbox', 'rhodes', 'supersaw', 'didgeridoo',
  ];

  for (const inst of missingInstruments) {
    it(`has color for ${inst}`, () => {
      expect(src).toContain(`${inst}:`);
    });
  }
});

// ── StepSequencer Phase B: Bar/Beat Labels ──────────────────

describe('StepSequencer bar/beat labels (2.5)', () => {
  const src = read('step-sequencer.ts');

  it('shows bar labels with B prefix', () => {
    expect(src).toContain('`B${barNumber}`');
  });

  it('has bar-label CSS class for styling', () => {
    expect(src).toContain('seq-bar-label');
  });

  it('shows beat number within bar at beat boundaries', () => {
    expect(src).toContain('beatInBar');
  });

  it('leaves sub-beat steps blank', () => {
    // Sub-beat steps get empty string
    expect(src).toContain("numEl.textContent = ''");
  });
});

// ── StepSequencer Phase C: Mute/Solo ────────────────────────

describe('StepSequencer mute/solo buttons (3.2)', () => {
  const src = read('step-sequencer.ts');

  it('has muteState array', () => {
    expect(src).toContain('muteState');
  });

  it('has soloState array', () => {
    expect(src).toContain('soloState');
  });

  it('has onMute callback method', () => {
    expect(src).toContain('onMute(cb:');
  });

  it('has onSolo callback method', () => {
    expect(src).toContain('onSolo(cb:');
  });

  it('renders M button per track', () => {
    expect(src).toContain("'M'");
  });

  it('renders S button per track', () => {
    expect(src).toContain("'S'");
  });

  it('toggles mute state on click', () => {
    expect(src).toContain('this.muteState[trackIdx] = !this.muteState[trackIdx]');
  });

  it('toggles solo state on click', () => {
    expect(src).toContain('this.soloState[trackIdx] = !this.soloState[trackIdx]');
  });
});

// ── StepSequencer Phase D: Loop Wrap Flash ──────────────────

describe('StepSequencer loop wrap flash (2.3)', () => {
  const src = read('step-sequencer.ts');

  it('adds seq-loop-wrap class on loop boundary', () => {
    expect(src).toContain('seq-loop-wrap');
  });

  it('removes seq-loop-wrap class after 300ms', () => {
    expect(src).toContain("setTimeout(() => this.gridContainer.classList.remove('seq-loop-wrap'), 300)");
  });
});

// ── StepSequencer Cleanup ───────────────────────────────────

describe('StepSequencer destroy method', () => {
  const src = read('step-sequencer.ts');

  it('has destroy method for cleanup', () => {
    expect(src).toContain('destroy()');
  });

  it('removes document mouseup listener', () => {
    expect(src).toContain('document.removeEventListener');
    expect(src).toContain('boundDocMouseUp');
  });
});

// ── GenrePicker Phase B: Instrument Names ───────────────────

describe('GenrePicker instrument names (2.8)', () => {
  const src = read('genre-picker.ts');

  it('adds genre-tile-instruments text below dots', () => {
    expect(src).toContain('genre-tile-instruments');
  });
});

// ── Playground Styles ─────────────────────────────────────────

describe('Playground styles (playground-styles.ts)', () => {
  const src = read('playground-styles.ts');

  it('includes genre picker styles', () => {
    expect(src).toContain('.genre-picker');
    expect(src).toContain('.genre-tile');
  });

  it('includes vibe selector styles', () => {
    expect(src).toContain('.playground-vibe');
  });

  it('includes genre tile dot styles for instrument preview', () => {
    expect(src).toContain('.genre-tile-dot');
  });

  it('includes responsive breakpoints', () => {
    expect(src).toContain('@media');
  });
});

// ── Playground Styles Phase A/B/C/D Additions ───────────────

describe('Playground styles new additions', () => {
  const src = read('playground-styles.ts');

  it('has BPM/key display styles (1.2)', () => {
    expect(src).toContain('.playground-bpm-key');
  });

  it('has loading overlay styles (1.3)', () => {
    expect(src).toContain('.playground-loading');
    expect(src).toContain('.playground-loading-spinner');
    expect(src).toContain('.playground-loading-text');
  });

  it('has genre picker entrance animation (2.1)', () => {
    expect(src).toContain('genrePickerEnter');
  });

  it('has staggered tile entrance animation (2.1)', () => {
    // nth-child delays for staggered tile entrance
    expect(src).toContain('nth-child');
    expect(src).toContain('animation-delay');
  });

  it('has pad glow animation on toggle (2.2)', () => {
    expect(src).toContain('padGlowOn');
  });

  it('has larger play button styles (2.4)', () => {
    expect(src).toContain('.playground-play-btn');
  });

  it('has loop wrap flash animation (2.3)', () => {
    expect(src).toContain('loopWrapFlash');
    expect(src).toContain('.seq-grid-container.seq-loop-wrap');
  });

  it('has genre tile instruments text style (2.8)', () => {
    expect(src).toContain('.genre-tile-instruments');
  });
});
