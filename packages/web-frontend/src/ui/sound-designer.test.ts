/**
 * Tests for the Sound Designer:
 * - SoundDesigner component structure and API
 * - Preset integration with sound-presets.ts
 * - Macro slider controls for effects
 * - Groove template selector
 * - Advanced controls section
 * - Event dispatch for help system integration
 * - Accessibility attributes
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { SOUND_PRESETS } from './sound-presets';

const SRC = resolve(__dirname);
function read(filename: string): string {
  return readFileSync(resolve(SRC, filename), 'utf-8');
}

// ── SoundDesigner Component Structure ────────────────────────

describe('SoundDesigner (sound-designer.ts)', () => {
  const src = read('sound-designer.ts');

  it('exports SoundDesigner class', () => {
    expect(src).toContain('export class SoundDesigner');
  });

  it('has show() method', () => {
    expect(src).toContain('show(');
  });

  it('has close() method', () => {
    expect(src).toContain('close()');
  });

  it('has updateTrack() method', () => {
    expect(src).toContain('updateTrack(');
  });

  it('has isOpen() method', () => {
    expect(src).toContain('isOpen()');
  });

  it('has getTrackId() method', () => {
    expect(src).toContain('getTrackId()');
  });

  it('has onGrooveChange() callback method', () => {
    expect(src).toContain('onGrooveChange(');
  });

  it('imports EffectsManager', () => {
    expect(src).toContain('EffectsManager');
  });

  it('imports SOUND_PRESETS and applySoundPreset', () => {
    expect(src).toContain('SOUND_PRESETS');
    expect(src).toContain('applySoundPreset');
  });

  it('imports attachSliderFill', () => {
    expect(src).toContain('attachSliderFill');
  });
});

// ── Effect Controls ──────────────────────────────────────────

describe('SoundDesigner effect controls', () => {
  const src = read('sound-designer.ts');

  it('has reverbWet (Space) slider', () => {
    expect(src).toContain("param: 'reverbWet'");
    expect(src).toContain("label: 'Space'");
  });

  it('has delayWet (Echo) slider', () => {
    expect(src).toContain("param: 'delayWet'");
    expect(src).toContain("label: 'Echo'");
  });

  it('has distortion (Grit) slider', () => {
    expect(src).toContain("param: 'distortion'");
    expect(src).toContain("label: 'Grit'");
  });

  it('has chorusWet (Width) slider', () => {
    expect(src).toContain("param: 'chorusWet'");
    expect(src).toContain("label: 'Width'");
  });

  it('has filterCutoff (Tone) slider', () => {
    expect(src).toContain("param: 'filterCutoff'");
    expect(src).toContain("label: 'Tone'");
  });

  it('has filterResonance (Resonance) advanced slider', () => {
    expect(src).toContain("param: 'filterResonance'");
    expect(src).toContain("label: 'Resonance'");
  });

  it('has delayFeedback (Delay FB) advanced slider', () => {
    expect(src).toContain("param: 'delayFeedback'");
    expect(src).toContain("label: 'Delay FB'");
  });

  it('has pan advanced slider', () => {
    expect(src).toContain("param: 'pan'");
    expect(src).toContain("label: 'Pan'");
  });
});

// ── Groove Template Selector ─────────────────────────────────

describe('SoundDesigner groove selector', () => {
  const src = read('sound-designer.ts');

  it('has all 6 groove template options', () => {
    expect(src).toContain("id: 'straight'");
    expect(src).toContain("id: 'jazz-swing'");
    expect(src).toContain("id: 'funk'");
    expect(src).toContain("id: 'rubato'");
    expect(src).toContain("id: 'push'");
    expect(src).toContain("id: 'drag'");
  });

  it('creates a select element', () => {
    expect(src).toContain("createElement('select')");
  });

  it('calls grooveCallback on change', () => {
    expect(src).toContain('grooveCallback');
    expect(src).toContain("'change'");
  });
});

// ── Accessibility ────────────────────────────────────────────

describe('SoundDesigner accessibility', () => {
  const src = read('sound-designer.ts');

  it('has data-tour attribute for tour targeting', () => {
    expect(src).toContain("'data-tour', 'sound-designer'");
  });

  it('has aria-label on the container', () => {
    expect(src).toContain("'aria-label'");
  });

  it('has aria-label on preset buttons', () => {
    expect(src).toContain("'aria-label', `Apply ");
  });

  it('has aria-label on sliders', () => {
    expect(src).toContain("'aria-label', `${macro.label} control`");
  });

  it('has aria-label on groove select', () => {
    expect(src).toContain("'aria-label', 'Groove template'");
  });

  it('has aria-label on advanced toggle', () => {
    expect(src).toContain("'aria-label', 'Toggle advanced controls'");
  });

  it('uses attachSliderFill for consistent slider styling', () => {
    expect(src).toContain('attachSliderFill(slider)');
  });
});

// ── Event Dispatch (Help System Integration) ─────────────────

describe('SoundDesigner events', () => {
  const src = read('sound-designer.ts');

  it('dispatches sound-designer-opened event', () => {
    expect(src).toContain("new CustomEvent('sound-designer-opened')");
  });

  it('dispatches sound-preset-applied event', () => {
    expect(src).toContain("new CustomEvent('sound-preset-applied')");
  });
});

// ── Preset Application ──────────────────────────────────────

describe('SoundDesigner preset functionality', () => {
  const src = read('sound-designer.ts');

  it('renders all SOUND_PRESETS as pill buttons', () => {
    expect(src).toContain('SOUND_PRESETS');
    expect(src).toContain('sd-preset-pill');
  });

  it('highlights active preset', () => {
    expect(src).toContain('sd-preset-pill--active');
  });

  it('clears active preset when slider is moved', () => {
    expect(src).toContain('clearActivePreset()');
  });

  it('updates slider values when preset is applied', () => {
    expect(src).toContain('getTrackEffectState');
  });

  it('updates groove selector when preset suggests one', () => {
    expect(src).toContain('preset.groove');
    expect(src).toContain('grooveSelect');
  });
});

// ── Advanced Section ─────────────────────────────────────────

describe('SoundDesigner advanced controls', () => {
  const src = read('sound-designer.ts');

  it('has a More toggle button', () => {
    expect(src).toContain('sd-more-toggle');
    expect(src).toContain('More');
  });

  it('advanced section is hidden by default', () => {
    expect(src).toContain("className = 'sd-advanced'");
  });

  it('toggles open class on advanced section', () => {
    expect(src).toContain("classList.toggle('open'");
  });
});

// ── CSS Styles ───────────────────────────────────────────────

describe('SoundDesigner styles', () => {
  const src = read('sound-designer.ts');

  it('uses Cormorant Garamond font family', () => {
    expect(src).toContain('Cormorant Garamond');
  });

  it('uses gold accent colors', () => {
    expect(src).toContain('rgba(196, 164, 65,');
  });

  it('has slide-in animation', () => {
    expect(src).toContain('sd-slide-in');
  });

  it('injects styles idempotently', () => {
    expect(src).toContain('sound-designer-styles');
    expect(src).toContain('stylesInjected');
  });
});

// ── Integration: effects.ts ──────────────────────────────────

describe('effects.ts integration', () => {
  const effectsSrc = readFileSync(resolve(SRC, '../audio/effects.ts'), 'utf-8');

  it('exports TrackEffectState interface', () => {
    expect(effectsSrc).toContain('export interface TrackEffectState');
  });

  it('exports TrackEffectNodes interface', () => {
    expect(effectsSrc).toContain('export interface TrackEffectNodes');
  });

  it('has getTrackEffectState method', () => {
    expect(effectsSrc).toContain('getTrackEffectState(');
  });

  it('has getTrackEffectNodes method', () => {
    expect(effectsSrc).toContain('getTrackEffectNodes(');
  });

  it('TrackEffectState has all params used by Sound Designer', () => {
    expect(effectsSrc).toContain('volume: number');
    expect(effectsSrc).toContain('pan: number');
    expect(effectsSrc).toContain('filterCutoff: number');
    expect(effectsSrc).toContain('filterResonance: number');
    expect(effectsSrc).toContain('reverbWet: number | null');
    expect(effectsSrc).toContain('delayWet: number | null');
    expect(effectsSrc).toContain('delayFeedback: number | null');
    expect(effectsSrc).toContain('distortion: number | null');
    expect(effectsSrc).toContain('chorusWet: number | null');
  });

  it('setTrackParam handles all AutomatableParam values', () => {
    expect(effectsSrc).toContain("case 'volume':");
    expect(effectsSrc).toContain("case 'pan':");
    expect(effectsSrc).toContain("case 'filterCutoff':");
    expect(effectsSrc).toContain("case 'filterResonance':");
    expect(effectsSrc).toContain("case 'reverbWet':");
    expect(effectsSrc).toContain("case 'delayWet':");
    expect(effectsSrc).toContain("case 'delayFeedback':");
    expect(effectsSrc).toContain("case 'distortion':");
    expect(effectsSrc).toContain("case 'chorusWet':");
  });
});

// ── Integration: mixer-panel.ts ──────────────────────────────

describe('mixer-panel.ts integration', () => {
  const mixerSrc = readFileSync(resolve(SRC, 'mixer-panel.ts'), 'utf-8');

  it('imports SoundDesigner', () => {
    expect(mixerSrc).toContain('SoundDesigner');
  });

  it('imports EffectsManager', () => {
    expect(mixerSrc).toContain('EffectsManager');
  });

  it('has setEffectsManager method', () => {
    expect(mixerSrc).toContain('setEffectsManager(');
  });

  it('creates sound toggle button with data-tour attribute', () => {
    expect(mixerSrc).toContain("'data-tour', 'sound-designer'");
  });

  it('has accordion behavior (only one expanded)', () => {
    expect(mixerSrc).toContain('expandedTrackId');
  });

  it('widens panel when sound designer opens', () => {
    expect(mixerSrc).toContain("'340px'");
  });

  it('has onGrooveChange callback', () => {
    expect(mixerSrc).toContain('onGrooveChange(');
  });

  it('has toggleSoundDesigner method', () => {
    expect(mixerSrc).toContain('toggleSoundDesigner(');
  });

  it('uses waveform SVG icon for sound toggle', () => {
    expect(mixerSrc).toContain('sd-sound-toggle');
    expect(mixerSrc).toContain('<svg');
  });
});

// ── Integration: player.ts ───────────────────────────────────

describe('player.ts integration', () => {
  const playerSrc = readFileSync(resolve(SRC, '../audio/player.ts'), 'utf-8');

  it('exposes getEffectsManager method', () => {
    expect(playerSrc).toContain('getEffectsManager()');
  });
});

// ── Integration: visual-wiring.ts ────────────────────────────

describe('visual-wiring.ts integration', () => {
  const wiringSrc = readFileSync(resolve(SRC, '../wiring/visual-wiring.ts'), 'utf-8');

  it('calls setEffectsManager on mixer panel', () => {
    expect(wiringSrc).toContain('setEffectsManager');
  });

  it('calls getEffectsManager on player', () => {
    expect(wiringSrc).toContain('getEffectsManager()');
  });

  it('wires groove change to WebSocket', () => {
    expect(wiringSrc).toContain('onGrooveChange');
    expect(wiringSrc).toContain('set_track_expression');
  });
});

// ── Integration: types.ts ────────────────────────────────────

describe('types.ts integration', () => {
  const typesSrc = readFileSync(resolve(SRC, '../types.ts'), 'utf-8');

  it('has AutomatableParam type covering all designer params', () => {
    expect(typesSrc).toContain("'volume'");
    expect(typesSrc).toContain("'pan'");
    expect(typesSrc).toContain("'filterCutoff'");
    expect(typesSrc).toContain("'filterResonance'");
    expect(typesSrc).toContain("'reverbWet'");
    expect(typesSrc).toContain("'delayWet'");
    expect(typesSrc).toContain("'distortion'");
    expect(typesSrc).toContain("'chorusWet'");
  });

  it('has GrooveTemplate type', () => {
    expect(typesSrc).toContain('GrooveTemplate');
  });

  it('has SetTrackExpressionCommand', () => {
    expect(typesSrc).toContain('SetTrackExpressionCommand');
  });
});
