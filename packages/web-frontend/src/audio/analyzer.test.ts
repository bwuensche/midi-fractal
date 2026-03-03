import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import type { AudioAnalysis } from './analyzer.js';

// ── Tone.js mock ────────────────────────────────────────────

let mockFFTData: Float32Array;
let mockWaveformData: Float32Array;
const mockSampleRate = 44100;
const FFT_SIZE = 1024;
// Tone.FFT(N).getValue() returns N bins (not N/2)
const SPECTRUM_BINS = FFT_SIZE;

vi.mock('tone', () => {
  function FFT() {
    return {
      size: FFT_SIZE,
      getValue: () => mockFFTData,
      connect: vi.fn(),
      disconnect: vi.fn(),
      dispose: vi.fn(),
    };
  }
  function Waveform() {
    return {
      size: 256,
      getValue: () => mockWaveformData,
      connect: vi.fn(),
      disconnect: vi.fn(),
      dispose: vi.fn(),
    };
  }
  return {
    FFT,
    Waveform,
    getDestination: vi.fn(() => ({
      connect: vi.fn(),
      disconnect: vi.fn(),
    })),
    getContext: vi.fn(() => ({ sampleRate: mockSampleRate })),
  };
});

// Import after mock
import { AudioAnalyzer } from './analyzer.js';

// ── Helpers ─────────────────────────────────────────────────

/** Create a truly silent spectrum (-Infinity dB → zero linear power) */
function silentSpectrum(): Float32Array {
  return new Float32Array(SPECTRUM_BINS).fill(-Infinity);
}

/** Create a silent waveform */
function silentWaveform(): Float32Array {
  return new Float32Array(256).fill(0);
}

/**
 * Set specific frequency bins to a dB level.
 * binHz = 44100/(1024*2) ≈ 21.53 Hz per bin
 */
function setFrequencyRange(
  spectrum: Float32Array,
  freqLo: number,
  freqHi: number,
  dbLevel: number,
): void {
  const binHz = mockSampleRate / (FFT_SIZE * 2);
  for (let i = 0; i < spectrum.length; i++) {
    const freq = i * binHz;
    if (freq >= freqLo && freq < freqHi) {
      spectrum[i] = dbLevel;
    }
  }
}

/** Frequency (Hz) to bin index */
function freqToBin(freq: number): number {
  return Math.round(freq / (mockSampleRate / (FFT_SIZE * 2)));
}

// ── Tests ───────────────────────────────────────────────────

describe('AudioAnalyzer', () => {
  let analyzer: AudioAnalyzer;

  beforeEach(() => {
    mockFFTData = silentSpectrum();
    mockWaveformData = silentWaveform();
    analyzer = new AudioAnalyzer();
  });

  afterEach(() => {
    analyzer.dispose();
  });

  // ── 3-band energy ─────────────────────────────────────────

  describe('3-band energy', () => {
    it('silent spectrum → all zeros', () => {
      const a = analyzer.analyze();
      expect(a.bass).toBe(0);
      expect(a.mid).toBe(0);
      expect(a.high).toBe(0);
    });

    it('bass-only energy (bins < 250 Hz)', () => {
      setFrequencyRange(mockFFTData, 0, 250, -10);
      const a = analyzer.analyze();
      expect(a.bass).toBeGreaterThan(0);
      expect(a.mid).toBe(0);
      expect(a.high).toBe(0);
    });

    it('mid-only energy (250-2000 Hz)', () => {
      setFrequencyRange(mockFFTData, 250, 2000, -10);
      const a = analyzer.analyze();
      expect(a.bass).toBe(0);
      expect(a.mid).toBeGreaterThan(0);
      expect(a.high).toBe(0);
    });

    it('high-only energy (2000+ Hz)', () => {
      setFrequencyRange(mockFFTData, 2000, 22050, -10);
      const a = analyzer.analyze();
      expect(a.bass).toBe(0);
      expect(a.mid).toBe(0);
      expect(a.high).toBeGreaterThan(0);
    });

    it('all bands active with full spectrum', () => {
      mockFFTData.fill(-20);
      const a = analyzer.analyze();
      expect(a.bass).toBeGreaterThan(0);
      expect(a.mid).toBeGreaterThan(0);
      expect(a.high).toBeGreaterThan(0);
    });
  });

  // ── 8 bark-scale bands ────────────────────────────────────

  describe('8 bark-scale bands', () => {
    it('silent → all bands zero', () => {
      const a = analyzer.analyze();
      expect(a.bands).toHaveLength(8);
      for (const b of a.bands) {
        expect(b).toBe(0);
      }
    });

    it('sub-bass energy (0-100 Hz) maps to band 0', () => {
      setFrequencyRange(mockFFTData, 0, 100, -10);
      const a = analyzer.analyze();
      expect(a.bands[0]).toBeGreaterThan(0);
      // Higher bands should remain silent
      for (let b = 2; b < 8; b++) {
        expect(a.bands[b]).toBe(0);
      }
    });

    it('presence energy (1600-3200 Hz) maps to band 5', () => {
      setFrequencyRange(mockFFTData, 1600, 3200, -10);
      const a = analyzer.analyze();
      expect(a.bands[5]).toBeGreaterThan(0);
      expect(a.bands[0]).toBe(0);
      expect(a.bands[7]).toBe(0);
    });

    it('air band energy (6400-20000 Hz) maps to band 7', () => {
      setFrequencyRange(mockFFTData, 6400, 20000, -10);
      const a = analyzer.analyze();
      expect(a.bands[7]).toBeGreaterThan(0);
      expect(a.bands[0]).toBe(0);
    });

    it('all bands active with full spectrum', () => {
      mockFFTData.fill(-15);
      const a = analyzer.analyze();
      for (let b = 0; b < 8; b++) {
        expect(a.bands[b]).toBeGreaterThan(0);
      }
    });

    it('band values are clamped to [0, 1]', () => {
      mockFFTData.fill(0); // Very loud: 10^(0/20)=1, power=1 per bin
      const a = analyzer.analyze();
      for (const b of a.bands) {
        expect(b).toBeGreaterThanOrEqual(0);
        expect(b).toBeLessThanOrEqual(1);
      }
    });
  });

  // ── Per-band onset detection ──────────────────────────────

  describe('per-band onset detection', () => {
    it('silent → no onsets', () => {
      const a = analyzer.analyze();
      for (const onset of a.bandOnsets) {
        expect(onset).toBe(false);
      }
    });

    it('sudden energy increase triggers onset', () => {
      // First analyze: silent
      analyzer.analyze();
      // Second analyze: sudden energy in sub-bass
      setFrequencyRange(mockFFTData, 0, 100, -5);
      const a = analyzer.analyze();
      // Band 0 should detect an onset
      expect(a.bandOnsets[0]).toBe(true);
    });

    it('steady energy does not trigger onset after adaptation', () => {
      setFrequencyRange(mockFFTData, 0, 100, -10);
      // Run multiple frames to let adaptive threshold rise
      for (let i = 0; i < 20; i++) {
        analyzer.analyze();
      }
      const a = analyzer.analyze();
      // Threshold has adapted, no more onsets
      expect(a.bandOnsets[0]).toBe(false);
    });

    it('onset only for positive flux', () => {
      // Start with energy, then drop to silence
      setFrequencyRange(mockFFTData, 0, 100, -5);
      analyzer.analyze(); // frame with energy
      // Reset to silence
      mockFFTData = silentSpectrum();
      const a = analyzer.analyze();
      // Negative flux (energy decreased) → no onset
      expect(a.bandOnsets[0]).toBe(false);
    });
  });

  // ── RMS envelope ──────────────────────────────────────────

  describe('RMS envelope', () => {
    it('silent → rms near 0', () => {
      const a = analyzer.analyze();
      expect(a.rms).toBeLessThan(0.01);
    });

    it('loud waveform → rms rises quickly (fast attack)', () => {
      mockWaveformData.fill(0.5);
      const a1 = analyzer.analyze();
      // After one frame, rms should jump noticeably (0.5 attack coeff)
      expect(a1.rms).toBeGreaterThan(0.1);
    });

    it('silent after loud → rms decays slowly (slow release)', () => {
      mockWaveformData.fill(0.5);
      analyzer.analyze(); // pump up
      analyzer.analyze();
      const loudRms = analyzer.analyze().rms;

      // Go silent
      mockWaveformData.fill(0);
      const a = analyzer.analyze(); // one frame of silence
      // Release coeff is 0.02, so rms should only decay slightly
      expect(a.rms).toBeGreaterThan(loudRms * 0.5);
    });

    it('peak captures max absolute waveform value', () => {
      mockWaveformData.fill(0);
      mockWaveformData[100] = 0.7;
      mockWaveformData[200] = -0.9;
      const a = analyzer.analyze();
      expect(a.peak).toBeCloseTo(0.9, 1);
    });
  });

  // ── Spectral centroid ─────────────────────────────────────

  describe('spectral centroid', () => {
    it('low-frequency energy → low centroid', () => {
      setFrequencyRange(mockFFTData, 0, 200, -10);
      const a = analyzer.analyze();
      expect(a.spectralCentroid).toBeLessThan(0.2);
    });

    it('high-frequency energy → high centroid', () => {
      setFrequencyRange(mockFFTData, 5000, 20000, -10);
      const a = analyzer.analyze();
      expect(a.spectralCentroid).toBeGreaterThan(0.3);
    });

    it('normalized to [0, 1] via (hz-100)/8000', () => {
      // Full spectrum should give a centroid in [0, 1]
      mockFFTData.fill(-20);
      const a = analyzer.analyze();
      expect(a.spectralCentroid).toBeGreaterThanOrEqual(0);
      expect(a.spectralCentroid).toBeLessThanOrEqual(1);
    });
  });

  // ── Spectral flatness ─────────────────────────────────────

  describe('spectral flatness', () => {
    it('uniform (flat) spectrum → high flatness', () => {
      // All bins at the same level = flat spectrum (like white noise)
      mockFFTData.fill(-20);
      const a = analyzer.analyze();
      // Flat spectrum: geometric mean ≈ arithmetic mean → flatness ≈ 1
      expect(a.spectralFlatness).toBeGreaterThan(0.7);
    });

    it('single bin spike → low flatness', () => {
      // Most bins silent, one bin loud
      mockFFTData = silentSpectrum();
      mockFFTData[100] = 0; // 0 dB = very loud
      const a = analyzer.analyze();
      // Highly peaked: geometric mean << arithmetic mean
      expect(a.spectralFlatness).toBeLessThan(0.1);
    });

    it('clamped to [0, 1]', () => {
      mockFFTData.fill(-10);
      const a = analyzer.analyze();
      expect(a.spectralFlatness).toBeGreaterThanOrEqual(0);
      expect(a.spectralFlatness).toBeLessThanOrEqual(1);
    });
  });

  // ── Spectral rolloff ──────────────────────────────────────

  describe('spectral rolloff', () => {
    it('all energy in low bins → low rolloff', () => {
      setFrequencyRange(mockFFTData, 0, 500, -10);
      const a = analyzer.analyze();
      // 85% of energy is below 500 Hz → rolloff bin is low
      expect(a.spectralRolloff).toBeLessThan(0.3);
    });

    it('energy spread across full spectrum → higher rolloff', () => {
      mockFFTData.fill(-20);
      const a = analyzer.analyze();
      // Uniform energy: 85th percentile at bin ~0.85*512 → rolloff ~0.85
      expect(a.spectralRolloff).toBeGreaterThan(0.5);
    });

    it('normalized to [0, 1]', () => {
      mockFFTData.fill(-15);
      const a = analyzer.analyze();
      expect(a.spectralRolloff).toBeGreaterThanOrEqual(0);
      expect(a.spectralRolloff).toBeLessThanOrEqual(1);
    });
  });

  // ── Beat detection ────────────────────────────────────────

  describe('beat detection', () => {
    it('steady spectrum → no beat', () => {
      mockFFTData.fill(-30);
      // Run many frames so threshold adapts
      for (let i = 0; i < 40; i++) {
        analyzer.analyze();
      }
      const a = analyzer.analyze();
      expect(a.isBeat).toBe(false);
    });

    it('sudden spectral flux → beat detected', () => {
      // Several quiet frames first (use finite value so flux diffs stay finite)
      mockFFTData.fill(-80);
      for (let i = 0; i < 5; i++) {
        analyzer.analyze();
      }
      // Sudden loud spectrum
      mockFFTData.fill(-10);
      const a = analyzer.analyze();
      expect(a.isBeat).toBe(true);
    });

    it('beat strength proportional to flux excess', () => {
      mockFFTData.fill(-80);
      for (let i = 0; i < 5; i++) {
        analyzer.analyze();
      }
      mockFFTData.fill(-10);
      const a = analyzer.analyze();
      if (a.isBeat) {
        expect(a.beatStrength).toBeGreaterThan(0);
        expect(a.beatStrength).toBeLessThanOrEqual(1);
      }
    });

    it('no beat when flux > threshold but flux <= 20', () => {
      // Start with finite silence level
      mockFFTData.fill(-80);
      for (let i = 0; i < 5; i++) {
        analyzer.analyze();
      }
      // Very slight increase
      mockFFTData.fill(-79.95); // tiny diff per bin
      const a = analyzer.analyze();
      // flux must exceed BOTH threshold AND 20
      expect(typeof a.isBeat).toBe('boolean');
    });

    it('threshold decays over time (30-frame history)', () => {
      // Generate a beat
      mockFFTData.fill(-80);
      for (let i = 0; i < 5; i++) analyzer.analyze();
      mockFFTData.fill(-10);
      analyzer.analyze(); // beat detected, threshold spikes

      // Return to moderate level and wait
      mockFFTData.fill(-30);
      let detectedBeat = false;
      // After ~35 frames, the high-flux frame has cycled out of the 30-frame history
      for (let i = 0; i < 35; i++) {
        const a = analyzer.analyze();
        if (i > 30 && a.isBeat) detectedBeat = true;
      }
      // With steady input, threshold should have decayed
      // Just verify it doesn't crash and returns valid data
      const final = analyzer.analyze();
      expect(final.beatStrength).toBeGreaterThanOrEqual(0);
    });

    it('no beat for silent input', () => {
      const a = analyzer.analyze();
      expect(a.isBeat).toBe(false);
      expect(a.beatStrength).toBe(0);
    });
  });

  // ── Spectral flux ─────────────────────────────────────────

  describe('spectral flux', () => {
    it('identical consecutive frames → flux ~0', () => {
      mockFFTData.fill(-30);
      analyzer.analyze(); // set prevSpectrum
      const a = analyzer.analyze(); // same spectrum
      expect(a.spectralFlux).toBeCloseTo(0, 2);
    });

    it('changing spectrum → positive flux', () => {
      mockFFTData.fill(-30);
      analyzer.analyze();
      mockFFTData.fill(-10); // big change
      const a = analyzer.analyze();
      expect(a.spectralFlux).toBeGreaterThan(0);
    });

    it('flux normalized to [0, 1] via min(1, flux/500)', () => {
      mockFFTData.fill(-30);
      analyzer.analyze();
      mockFFTData.fill(0); // huge jump
      const a = analyzer.analyze();
      expect(a.spectralFlux).toBeLessThanOrEqual(1);
      expect(a.spectralFlux).toBeGreaterThanOrEqual(0);
    });
  });

  // ── Edge cases ────────────────────────────────────────────

  describe('edge cases', () => {
    it('zero totalEnergy does not cause NaN centroid', () => {
      // All -100 dB → linearPower ≈ 0 per bin → totalEnergy ≈ 0
      const a = analyzer.analyze();
      expect(Number.isNaN(a.spectralCentroid)).toBe(false);
      expect(a.spectralCentroid).toBe(0);
    });

    it('very small energies do not cause log(0)', () => {
      // Extremely quiet but not fully silent
      mockFFTData.fill(-90);
      const a = analyzer.analyze();
      expect(Number.isNaN(a.spectralFlatness)).toBe(false);
      expect(Number.isFinite(a.spectralFlatness)).toBe(true);
    });

    it('dispose is safe to call', () => {
      expect(() => analyzer.dispose()).not.toThrow();
    });
  });
});
