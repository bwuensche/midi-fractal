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
const NUM_BANDS = 8;
const BAND_FLUX_HISTORY_LEN = 15;

export class AudioAnalyzer {
  private fft: Tone.FFT;
  private waveform: Tone.Waveform;
  private prevSpectrum: Float32Array;
  private fluxHistory: number[] = [];
  private fluxThreshold = 0;

  // Per-band onset detection state
  private prevBandEnergy: number[] = new Array(NUM_BANDS).fill(0);
  private bandFluxHistory: number[][] = Array.from({ length: NUM_BANDS }, () => []);

  // Smoothed RMS with fast attack / slow release
  private smoothedRms = 0;

  constructor() {
    this.fft = new Tone.FFT(FFT_SIZE);
    this.waveform = new Tone.Waveform(256);
    Tone.getDestination().connect(this.fft);
    Tone.getDestination().connect(this.waveform);
    this.prevSpectrum = new Float32Array(FFT_SIZE / 2);
  }

  analyze(): AudioAnalysis {
    const spectrum = this.fft.getValue() as Float32Array;
    const waveformData = this.waveform.getValue() as Float32Array;

    // Frequency bin resolution: sampleRate / fftSize
    // At 44100Hz with 1024 bins -> ~43Hz per bin
    const sampleRate = Tone.getContext().sampleRate;
    const binHz = sampleRate / FFT_SIZE;

    // Convert entire spectrum to linear power for reuse
    const linearPower = new Float32Array(spectrum.length);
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

    // ── 8 bark-scale perceptual bands ──
    const bands = new Array(NUM_BANDS).fill(0);
    const bandScaling = [6, 5, 4, 3.5, 3, 4, 5, 6]; // empirical per-band scaling

    for (let b = 0; b < NUM_BANDS; b++) {
      const [lo, hi] = BARK_BANDS[b];
      let bandPower = 0;
      for (let i = 0; i < spectrum.length; i++) {
        const freq = i * binHz;
        if (freq >= lo && freq < hi) {
          bandPower += linearPower[i];
        }
      }
      bands[b] = Math.min(1, Math.sqrt(Math.max(0, bandPower)) * bandScaling[b]);
    }

    // ── Per-band onset detection ──
    const bandOnsets = new Array(NUM_BANDS).fill(false);
    for (let b = 0; b < NUM_BANDS; b++) {
      // Compute per-band flux (only positive differences = onsets)
      const bandFlux = Math.max(0, bands[b] - this.prevBandEnergy[b]);

      // Maintain per-band flux history
      this.bandFluxHistory[b].push(bandFlux);
      if (this.bandFluxHistory[b].length > BAND_FLUX_HISTORY_LEN) {
        this.bandFluxHistory[b].shift();
      }

      // Per-band adaptive threshold
      const avgBandFlux = this.bandFluxHistory[b].length > 0
        ? this.bandFluxHistory[b].reduce((a, v) => a + v, 0) / this.bandFluxHistory[b].length
        : 0;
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

    // Adaptive threshold for beat detection
    this.fluxHistory.push(flux);
    if (this.fluxHistory.length > 30) this.fluxHistory.shift();

    const avgFlux = this.fluxHistory.length > 0
      ? this.fluxHistory.reduce((a, b) => a + b, 0) / this.fluxHistory.length
      : 0;
    this.fluxThreshold = avgFlux * 1.5 + 10;

    const isBeat = flux > this.fluxThreshold && flux > 20;
    const beatStrength = isBeat ? Math.min(1, (flux - this.fluxThreshold) / (this.fluxThreshold + 1)) : 0;

    // ── Spectral flux (normalized 0-1) ──
    // Reuse the total positive flux computed above
    const maxExpectedFlux = 500; // empirical upper bound for normalization
    const spectralFlux = Math.min(1, flux / maxExpectedFlux);

    return {
      bass, mid, high, rms, peak, isBeat, beatStrength, spectralCentroid,
      bands, bandOnsets, spectralFlatness, spectralRolloff, spectralFlux,
    };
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
