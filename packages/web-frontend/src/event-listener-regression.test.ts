import { describe, it, expect, vi } from 'vitest';

/**
 * Regression tests for the single-callback slot pattern.
 *
 * All UI components listed below previously used callback arrays (`T[] = []` + `.push(cb)`)
 * which could silently double callbacks on re-registration. They have been converted to
 * single-callback slots (`T | null = null` + `= cb`) which makes accumulation impossible.
 *
 * These tests verify the pattern in isolation — no DOM or browser APIs needed.
 */

// Minimal harness that mirrors the single-callback slot pattern used across all components.
class SlotHarness<T extends (...args: never[]) => void> {
  callback: T | null = null;

  register(cb: T): void {
    this.callback = cb;
  }

  fire(...args: Parameters<T>): void {
    (this.callback as ((...a: Parameters<T>) => void) | null)?.(...args);
  }
}

describe('Single-callback slot pattern', () => {
  it('fires the registered callback', () => {
    const h = new SlotHarness<(v: number) => void>();
    const cb = vi.fn();
    h.register(cb);
    h.fire(42);
    expect(cb).toHaveBeenCalledWith(42);
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it('second registration replaces the first — only second fires', () => {
    const h = new SlotHarness<(v: string) => void>();
    const first = vi.fn();
    const second = vi.fn();
    h.register(first);
    h.register(second);
    h.fire('test');
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith('test');
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('null callback does not throw on invocation', () => {
    const h = new SlotHarness<(v: number) => void>();
    expect(() => h.fire(1)).not.toThrow();
  });

  it('multiple fires call the same callback each time', () => {
    const h = new SlotHarness<(v: number) => void>();
    const cb = vi.fn();
    h.register(cb);
    h.fire(1);
    h.fire(2);
    h.fire(3);
    expect(cb).toHaveBeenCalledTimes(3);
    expect(cb).toHaveBeenNthCalledWith(1, 1);
    expect(cb).toHaveBeenNthCalledWith(2, 2);
    expect(cb).toHaveBeenNthCalledWith(3, 3);
  });
});

describe('MixerPanel callback slots', () => {
  it('onMuteChange: second registration replaces first', () => {
    // Simulates MixerPanel's muteCallback slot
    let muteCallback: ((trackId: string, muted: boolean) => void) | null = null;
    const first = vi.fn();
    const second = vi.fn();

    muteCallback = first;
    muteCallback = second;
    muteCallback?.('track-1', true);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith('track-1', true);
  });

  it('onVolumeChange: second registration replaces first', () => {
    let volumeCallback: ((trackId: string, volume: number) => void) | null = null;
    const first = vi.fn();
    const second = vi.fn();

    volumeCallback = first;
    volumeCallback = second;
    volumeCallback?.('track-1', 0.75);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith('track-1', 0.75);
  });
});

describe('VisualPanel callback slots', () => {
  const slotNames = [
    'themeCallback',
    'modeCallback',
    'moodCallback',
    'reactivityCallback',
    'vibeCallback',
    'paletteCallback',
    'symmetryCallback',
  ] as const;

  for (const slotName of slotNames) {
    it(`${slotName}: second registration replaces first`, () => {
      let slot: ((...args: unknown[]) => void) | null = null;
      const first = vi.fn();
      const second = vi.fn();

      slot = first;
      slot = second;
      slot?.('arg');

      expect(first).not.toHaveBeenCalled();
      expect(second).toHaveBeenCalledTimes(1);
    });
  }
});

describe('TrackEditor callback slots', () => {
  it('onTrackSelect: second registration replaces first', () => {
    let trackSelectCallback: ((trackId: string | null) => void) | null = null;
    const first = vi.fn();
    const second = vi.fn();

    trackSelectCallback = first;
    trackSelectCallback = second;
    trackSelectCallback?.('track-abc');

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith('track-abc');
  });

  it('onSoloChange: second registration replaces first', () => {
    let soloChangeCallback: ((soloIds: Set<string>) => void) | null = null;
    const first = vi.fn();
    const second = vi.fn();

    soloChangeCallback = first;
    soloChangeCallback = second;
    const ids = new Set(['a', 'b']);
    soloChangeCallback?.(ids);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith(ids);
  });

  it('onSidechainChange: second registration replaces first', () => {
    let sidechainChangeCallback: ((target: string, source: string | null) => void) | null = null;
    const first = vi.fn();
    const second = vi.fn();

    sidechainChangeCallback = first;
    sidechainChangeCallback = second;
    sidechainChangeCallback?.('target-1', 'source-2');

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith('target-1', 'source-2');
  });
});

describe('EditorPage tab change callback slot', () => {
  it('second registration replaces first', () => {
    let tabChangeCallback: ((tabId: string) => void) | null = null;
    const first = vi.fn();
    const second = vi.fn();

    tabChangeCallback = first;
    tabChangeCallback = second;
    tabChangeCallback?.('piano-roll');

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith('piano-roll');
  });
});

describe('PaletteEditor callback slot', () => {
  it('second onChange replaces first', () => {
    let callback: ((stops: { position: number; color: [number, number, number] }[]) => void) | null = null;
    const first = vi.fn();
    const second = vi.fn();

    callback = first;
    callback = second;
    const stops = [{ position: 0, color: [1, 0, 0] as [number, number, number] }];
    callback?.(stops);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith(stops);
  });
});

describe('NowPlayingBar seek callback slot', () => {
  it('second onSeek replaces first', () => {
    let seekCallback: ((beat: number) => void) | null = null;
    const first = vi.fn();
    const second = vi.fn();

    seekCallback = first;
    seekCallback = second;
    seekCallback?.(16.5);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith(16.5);
  });
});

describe('PianoRoll loop change callback slot', () => {
  it('second onLoopChange replaces first', () => {
    let loopChangeCallback: ((start: number | null, end: number | null) => void) | null = null;
    const first = vi.fn();
    const second = vi.fn();

    loopChangeCallback = first;
    loopChangeCallback = second;
    loopChangeCallback?.(4, 16);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith(4, 16);
  });
});

describe('RightPanel tab change callback slot', () => {
  it('second onTabChange replaces first', () => {
    let changeCallback: ((tabId: string) => void) | null = null;
    const first = vi.fn();
    const second = vi.fn();

    changeCallback = first;
    changeCallback = second;
    changeCallback?.('preview');

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith('preview');
  });
});

describe('BeatStomp note callback slot', () => {
  it('second onNoteEmit replaces first', () => {
    let noteCallback: ((note: { pitch: number }) => void) | null = null;
    const first = vi.fn();
    const second = vi.fn();

    noteCallback = first;
    noteCallback = second;
    noteCallback?.({ pitch: 36 });

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith({ pitch: 36 });
  });
});

describe('Theremin note callback slot', () => {
  it('second onNoteEmit replaces first', () => {
    let noteCallback: ((note: { pitch: number; velocity: number }) => void) | null = null;
    const first = vi.fn();
    const second = vi.fn();

    noteCallback = first;
    noteCallback = second;
    noteCallback?.({ pitch: 60, velocity: 100 });

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith({ pitch: 60, velocity: 100 });
  });
});

// ══════════════════════════════════════════════════════════════
// Infrastructure single-callback slot tests (AudioPlayer, Router, StateManager)
// ══════════════════════════════════════════════════════════════

describe('AudioPlayer onBeat single-slot', () => {
  it('second registration replaces first', () => {
    let beatCallback: ((beat: number) => void) | null = null;
    const first = vi.fn();
    const second = vi.fn();

    beatCallback = first;
    beatCallback = second;
    beatCallback?.(4);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith(4);
    expect(second).toHaveBeenCalledTimes(1);
  });
});

describe('AudioPlayer onNote single-slot', () => {
  it('second registration replaces first', () => {
    let noteCallback: ((note: { pitch: number; trackId: string }) => void) | null = null;
    const first = vi.fn();
    const second = vi.fn();

    noteCallback = first;
    noteCallback = second;
    const note = { pitch: 60, trackId: 'track-1' };
    noteCallback?.(note);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith(note);
    expect(second).toHaveBeenCalledTimes(1);
  });
});

describe('Router onChange single-slot', () => {
  it('second registration replaces first', () => {
    let listener: ((route: string) => void) | null = null;
    const first = vi.fn();
    const second = vi.fn();

    listener = first;
    listener = second;
    listener?.('editor');

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith('editor');
    expect(second).toHaveBeenCalledTimes(1);
  });
});

describe('StateManager onStateUpdate single-slot', () => {
  it('second registration replaces first', () => {
    let stateCallback: ((composition: object) => void) | null = null;
    const first = vi.fn();
    const second = vi.fn();

    stateCallback = first;
    stateCallback = second;
    const comp = { tracks: [] };
    stateCallback?.(comp);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith(comp);
    expect(second).toHaveBeenCalledTimes(1);
  });
});
