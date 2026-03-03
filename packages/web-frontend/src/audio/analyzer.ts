import * as Tone from 'tone';

export interface AudioAnalysis {
  // ── Existing fields (kept for backwards compat) ──
  bass: number;        // 20-250Hz energy, normalized 0-1
  mid: number;         // 250-2kHz energy, normalized 0-1
  high: number;        // 2k-20kHz energy, normalized 0-1
  rms: number;         // Overall loudness 0-1
  peak: number;        // Peak amplitude 0-1
  isBeat: boolean;     // Beat detected this frame
  beatStrength: number; // 0-1 beat intensity
  spectralCentroid: number; // Normalized 0-1 (low=dark, high=bright)

  // ── New fields ──
  bands: number[];     // 8 bark-scale perceptual bands, each 0-1
  bandOnsets: boolean[]; // Per-band onset detection (8 booleans)
  spectralFlatness: number; // 0-1: 0=tonal (pitched), 1=noisy (drums/noise)
  spectralRolloff: number;  // 0-1: frequency below which 85% of energy lies
  spectralFlux: number;     // 0-1: rate of spectral change
}

// 8 bark-scale perceptual frequency bands (Hz ranges)
const BARK_BANDS: [number, number][] = [
  [0, 100],       // Band 0: sub-bass
  [100, 200],     // Band 1: bass
  [200, 400],     // Band 2: low-mid
  [400, 800],     // Band 3: mid
  [800, 1600],    // Band 4: upper-mid
  [1600, 3200],   // Band 5: presence
  [3200, 6400],   // Band 6: brilliance
  [6400, 20000],  // Band 7: air
];

const FFT_SIZE = 1024;
// Tone.FFT(N).getValue() returns N bins (not N/2). Size all buffers accordingly.
const SPECTRUM_BINS = FFT_SIZE;
const NUM_BANDS = 8;
const FLUX_HISTORY_LEN = 30;
const BAND_FLUX_HISTORY_LEN = 15;
const BAND_SCALING = [6, 5, 4, 3.5, 3, 4, 5, 6] as const; // empirical per-band scaling

export class AudioAnalyzer {
  private fft: Tone.FFT;
  private waveform: Tone.Waveform;
  private prevSpectrum: Float32Array;

  // ── Pre-allocated reusable buffers (avoids per-frame GC pressure) ──
  private linearPower = new Float32Array(SPECTRUM_BINS);
  private bandsBuffer = new Float32Array(NUM_BANDS);
  private bandOnsetsBuffer: boolean[] = new Array(NUM_BANDS).fill(false);

  // ── Flux circular buffers (eliminates O(n) Array.shift()) ──
  private fluxRing = new Float32Array(FLUX_HISTORY_LEN);
  private fluxHead = 0;
  private fluxCount = 0;
  private fluxThreshold = 0;

  // Per-band onset detection state
  private prevBandEnergy = new Float32Array(NUM_BANDS);
  private bandFluxRing = new Float32Array(NUM_BANDS * BAND_FLUX_HISTORY_LEN);
  private bandFluxHead = new Uint8Array(NUM_BANDS);
  private bandFluxCount = new Uint8Array(NUM_BANDS);

  // Smoothed RMS with fast attack / slow release
  private smoothedRms = 0;

  // ── Constants computed once (not every frame) ──
  private readonly binHz: number;
  private readonly binToBand: Int8Array; // maps FFT bin index → band index (-1 = no band)

  // ── Reusable result object (callers must not store references across frames) ──
  private result: AudioAnalysis = {
    bass: 0, mid: 0, high: 0, rms: 0, peak: 0,
    isBeat: false, beatStrength: 0, spectralCentroid: 0,
    bands: new Array(NUM_BANDS).fill(0),
    bandOnsets: new Array(NUM_BANDS).fill(false),
    spectralFlatness: 0, spectralRolloff: 0, spectralFlux: 0,
  };

  constructor() {
    this.fft = new Tone.FFT(FFT_SIZE);
    this.waveform = new Tone.Waveform(256);
    Tone.getDestination().connect(this.fft);
    Tone.getDestination().connect(this.waveform);
    this.prevSpectrum = new Float32Array(SPECTRUM_BINS);

    // Compute constants once
    const sampleRate = Tone.getContext().sampleRate;
    // Tone.FFT(N) uses internal fftSize = N*2, so each bin = sampleRate / (N*2)
    this.binHz = sampleRate / (FFT_SIZE * 2);

    // Build bin → band lookup table (single O(N) pass replaces O(8×N) nested loop)
    this.binToBand = new Int8Array(SPECTRUM_BINS);
    for (let i = 0; i < SPECTRUM_BINS; i++) {
      const freq = i * this.binHz;
      let band = -1;
      for (let b = 0; b < NUM_BANDS; b++) {
        if (freq >= BARK_BANDS[b][0] && freq < BARK_BANDS[b][1]) {
          band = b;
          break;
        }
      }
      this.binToBand[i] = band;
    }
  }

  /**
   * Perform FFT + waveform analysis and return audio feature data.
   *
   * IMPORTANT: The returned object is REUSED across calls to avoid GC pressure.
   * The `bands` and `bandOnsets` arrays within it are freshly written each call,
   * but callers must NOT store references to the returned object or its arrays
   * across frames. If you need to persist a snapshot, clone it:
   *   const snapshot = { ...analyzer.analyze(), bands: [...result.bands] };
   */
  analyze(): AudioAnalysis {
    const spectrum = this.fft.getValue() as Float32Array;
    const waveformData = this.waveform.getValue() as Float32Array;
    const binHz = this.binHz;
    const linearPower = this.linearPower;

    // Convert entire spectrum to linear power (reuse pre-allocated buffer)
    for (let i = 0; i < spectrum.length; i++) {
      const linear = Math.pow(10, spectrum[i] / 20);
      linearPower[i] = linear * linear;
    }

    // ── Original 3-band energy (unchanged logic for backwards compat) ──
    let bassEnergy = 0;
    let midEnergy = 0;
    let highEnergy = 0;
    let totalEnergy = 0;
    let weightedFreqSum = 0;

    for (let i = 0; i < spectrum.length; i++) {
      const freq = i * binHz;
      const power = linearPower[i];

      if (freq < 250) {
        bassEnergy += power;
      } else if (freq < 2000) {
        midEnergy += power;
      } else {
        highEnergy += power;
      }

      totalEnergy += power;
      weightedFreqSum += freq * power;
    }

    // Normalize band energies (empirical scaling for 0-1 range)
    const bass = Math.min(1, Math.sqrt(Math.max(0, bassEnergy)) * 4);
    const mid = Math.min(1, Math.sqrt(Math.max(0, midEnergy)) * 3);
    const high = Math.min(1, Math.sqrt(Math.max(0, highEnergy)) * 5);

    // ── 8 bark-scale perceptual bands (single O(512) pass via precomputed LUT) ──
    const bands = this.bandsBuffer;
    bands.fill(0);

    for (let i = 0; i < spectrum.length; i++) {
      const band = this.binToBand[i];
      if (band >= 0) {
        bands[band] += linearPower[i];
      }
    }

    for (let b = 0; b < NUM_BANDS; b++) {
      bands[b] = Math.min(1, Math.sqrt(Math.max(0, bands[b])) * BAND_SCALING[b]);
    }

    // ── Per-band onset detection ──
    const bandOnsets = this.bandOnsetsBuffer;
    for (let b = 0; b < NUM_BANDS; b++) {
      // Compute per-band flux (only positive differences = onsets)
      const bandFlux = Math.max(0, bands[b] - this.prevBandEnergy[b]);

      // Write to circular buffer
      const ringOffset = b * BAND_FLUX_HISTORY_LEN;
      this.bandFluxRing[ringOffset + this.bandFluxHead[b]] = bandFlux;
      this.bandFluxHead[b] = (this.bandFluxHead[b] + 1) % BAND_FLUX_HISTORY_LEN;
      if (this.bandFluxCount[b] < BAND_FLUX_HISTORY_LEN) this.bandFluxCount[b]++;

      // Per-band adaptive threshold (sum over circular buffer)
      let bandFluxSum = 0;
      const count = this.bandFluxCount[b];
      for (let j = 0; j < count; j++) {
        bandFluxSum += this.bandFluxRing[ringOffset + j];
      }
      const avgBandFlux = count > 0 ? bandFluxSum / count : 0;
      const bandThreshold = avgBandFlux * 1.5 + 0.02;

      bandOnsets[b] = bandFlux > bandThreshold;

      this.prevBandEnergy[b] = bands[b];
    }

    // ── RMS from waveform with fast attack / slow release ──
    let sumSquares = 0;
    let peakVal = 0;
    for (let i = 0; i < waveformData.length; i++) {
      const v = waveformData[i];
      sumSquares += v * v;
      peakVal = Math.max(peakVal, Math.abs(v));
    }
    const rawRms = Math.min(1, Math.sqrt(sumSquares / waveformData.length) * 3);
    const peak = Math.min(1, peakVal);

    // Fast attack / slow release envelope
    if (rawRms > this.smoothedRms) {
      // Attack: ~5ms at 60fps
      this.smoothedRms = this.smoothedRms + (rawRms - this.smoothedRms) * 0.5;
    } else {
      // Release: ~300ms at 60fps
      this.smoothedRms = this.smoothedRms + (rawRms - this.smoothedRms) * 0.02;
    }
    const rms = this.smoothedRms;

    // ── Spectral centroid (normalized to 0-1 where 0=low, 1=high) ──
    const centroidHz = totalEnergy > 0.0001 ? weightedFreqSum / totalEnergy : 0;
    const spectralCentroid = Math.min(1, Math.max(0, (centroidHz - 100) / 8000));

    // ── Spectral flatness ──
    // Geometric mean / arithmetic mean of the power spectrum
    // Use log domain to avoid underflow: exp(mean(log(x))) / mean(x)
    let logSum = 0;
    let linSum = 0;
    let validBins = 0;
    for (let i = 0; i < spectrum.length; i++) {
      // Use linear power, clamped to avoid log(0)
      const p = Math.max(linearPower[i], 1e-12);
      logSum += Math.log(p);
      linSum += p;
      validBins++;
    }
    let spectralFlatness = 0;
    if (validBins > 0 && linSum > 1e-12) {
      const geometricMean = Math.exp(logSum / validBins);
      const arithmeticMean = linSum / validBins;
      // Guard against near-zero arithmetic mean producing Infinity
      spectralFlatness = arithmeticMean > 1e-9
        ? Math.min(1, geometricMean / arithmeticMean)
        : 0;
    }

    // ── Spectral rolloff ──
    // Find frequency bin where cumulative energy reaches 85% of total
    let cumulativeEnergy = 0;
    const rolloffTarget = totalEnergy * 0.85;
    let rolloffBin = spectrum.length - 1;
    for (let i = 0; i < spectrum.length; i++) {
      cumulativeEnergy += linearPower[i];
      if (cumulativeEnergy >= rolloffTarget) {
        rolloffBin = i;
        break;
      }
    }
    // Normalize to 0-1 relative to Nyquist (half of spectrum bins)
    const spectralRolloff = spectrum.length > 1
      ? Math.min(1, rolloffBin / (spectrum.length - 1))
      : 0;

    // ── Beat detection via spectral flux ──
    let flux = 0;
    for (let i = 0; i < spectrum.length; i++) {
      const diff = spectrum[i] - this.prevSpectrum[i];
      if (diff > 0) flux += diff; // Only positive flux (onset)
    }
    this.prevSpectrum.set(spectrum);

    // Adaptive threshold for beat detection (circular buffer)
    this.fluxRing[this.fluxHead] = flux;
    this.fluxHead = (this.fluxHead + 1) % FLUX_HISTORY_LEN;
    if (this.fluxCount < FLUX_HISTORY_LEN) this.fluxCount++;

    let fluxSum = 0;
    for (let i = 0; i < this.fluxCount; i++) {
      fluxSum += this.fluxRing[i];
    }
    const avgFlux = this.fluxCount > 0 ? fluxSum / this.fluxCount : 0;
    this.fluxThreshold = avgFlux * 1.5 + 10;

    const isBeat = flux > this.fluxThreshold && flux > 20;
    const beatStrength = isBeat ? Math.min(1, (flux - this.fluxThreshold) / (this.fluxThreshold + 1)) : 0;

    // ── Spectral flux (normalized 0-1) ──
    // Reuse the total positive flux computed above
    const maxExpectedFlux = 500; // empirical upper bound for normalization
    const spectralFlux = Math.min(1, flux / maxExpectedFlux);

    // ── Update reusable result object ──
    const r = this.result;
    r.bass = bass;
    r.mid = mid;
    r.high = high;
    r.rms = rms;
    r.peak = peak;
    r.isBeat = isBeat;
    r.beatStrength = beatStrength;
    r.spectralCentroid = spectralCentroid;
    // Copy band values to result arrays (must copy since bandsBuffer is reused)
    for (let i = 0; i < NUM_BANDS; i++) {
      r.bands[i] = bands[i];
      r.bandOnsets[i] = bandOnsets[i];
    }
    r.spectralFlatness = spectralFlatness;
    r.spectralRolloff = spectralRolloff;
    r.spectralFlux = spectralFlux;

    return r;
  }

  dispose(): void {
    try {
      Tone.getDestination().disconnect(this.fft);
      Tone.getDestination().disconnect(this.waveform);
    } catch {
      // Already disconnected
    }
    this.fft.dispose();
    this.waveform.dispose();
  }
}
