import * as Tone from 'tone';

export interface AudioAnalysis {
  bass: number;        // 20-250Hz energy, normalized 0-1
  mid: number;         // 250-2kHz energy, normalized 0-1
  high: number;        // 2k-20kHz energy, normalized 0-1
  rms: number;         // Overall loudness 0-1
  peak: number;        // Peak amplitude 0-1
  isBeat: boolean;     // Beat detected this frame
  beatStrength: number; // 0-1 beat intensity
  spectralCentroid: number; // Normalized 0-1 (low=dark, high=bright)
}

export class AudioAnalyzer {
  private fft: Tone.FFT;
  private waveform: Tone.Waveform;
  private prevSpectrum: Float32Array;
  private fluxHistory: number[] = [];
  private fluxThreshold = 0;

  constructor() {
    this.fft = new Tone.FFT(256);
    this.waveform = new Tone.Waveform(256);
    Tone.getDestination().connect(this.fft);
    Tone.getDestination().connect(this.waveform);
    this.prevSpectrum = new Float32Array(256);
  }

  analyze(): AudioAnalysis {
    const spectrum = this.fft.getValue() as Float32Array;
    const waveformData = this.waveform.getValue() as Float32Array;

    // Frequency bin resolution: sampleRate / fftSize
    // At 44100Hz with 256 bins -> ~172Hz per bin
    const sampleRate = Tone.getContext().sampleRate;
    const binHz = sampleRate / 256;

    // Band energy extraction (dB values from FFT, convert to linear)
    let bassEnergy = 0;
    let midEnergy = 0;
    let highEnergy = 0;
    let totalEnergy = 0;
    let weightedFreqSum = 0;

    for (let i = 0; i < spectrum.length; i++) {
      const freq = i * binHz;
      // Convert dB to linear amplitude (FFT returns dB)
      const linear = Math.pow(10, spectrum[i] / 20);
      const power = linear * linear;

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
    const bass = Math.min(1, Math.sqrt(bassEnergy) * 4);
    const mid = Math.min(1, Math.sqrt(midEnergy) * 3);
    const high = Math.min(1, Math.sqrt(highEnergy) * 5);

    // RMS from waveform
    let sumSquares = 0;
    let peakVal = 0;
    for (let i = 0; i < waveformData.length; i++) {
      const v = waveformData[i];
      sumSquares += v * v;
      peakVal = Math.max(peakVal, Math.abs(v));
    }
    const rms = Math.min(1, Math.sqrt(sumSquares / waveformData.length) * 3);
    const peak = Math.min(1, peakVal);

    // Spectral centroid (normalized to 0-1 where 0=low, 1=high)
    const centroidHz = totalEnergy > 0.0001 ? weightedFreqSum / totalEnergy : 1000;
    const spectralCentroid = Math.min(1, Math.max(0, (centroidHz - 100) / 8000));

    // Beat detection via spectral flux
    let flux = 0;
    for (let i = 0; i < spectrum.length; i++) {
      const diff = spectrum[i] - this.prevSpectrum[i];
      if (diff > 0) flux += diff; // Only positive flux (onset)
    }
    this.prevSpectrum.set(spectrum);

    // Adaptive threshold for beat detection
    this.fluxHistory.push(flux);
    if (this.fluxHistory.length > 30) this.fluxHistory.shift();

    const avgFlux = this.fluxHistory.reduce((a, b) => a + b, 0) / this.fluxHistory.length;
    this.fluxThreshold = avgFlux * 1.5 + 10;

    const isBeat = flux > this.fluxThreshold && flux > 20;
    const beatStrength = isBeat ? Math.min(1, (flux - this.fluxThreshold) / (this.fluxThreshold + 1)) : 0;

    return { bass, mid, high, rms, peak, isBeat, beatStrength, spectralCentroid };
  }

  dispose(): void {
    this.fft.dispose();
    this.waveform.dispose();
  }
}
