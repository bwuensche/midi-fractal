import type { Composition, Note } from '../types';

export class SanskritLayer {
  private elements: HTMLElement[] = [];
  private composition: Composition | null = null;
  private currentBeat = 0;
  private globalIntensity = 0;
  private omIntensity = 0;
  private brahmasmiGlow = 0;

  constructor() {
    const overlay = document.getElementById('sanskrit-overlay');
    if (overlay) {
      this.elements = Array.from(overlay.querySelectorAll('.sanskrit-text'));
    }
  }

  updateComposition(composition: Composition) {
    this.composition = composition;
  }

  updateBeat(beat: number) {
    this.currentBeat = beat;
  }

  tick(colorShift: number) {
    if (!this.composition || this.elements.length === 0) return;

    const tracks = this.composition.tracks;
    const beat = this.currentBeat;
    const timeSignature = this.composition.metadata.timeSignature.numerator;

    // Calculate per-track activity
    let totalVelocity = 0;
    let activeTrackCount = 0;
    let nonMutedTrackCount = 0;
    let allNonMutedActive = true;

    for (const track of tracks) {
      if (track.muted) continue;
      nonMutedTrackCount++;

      const activeNotes = track.notes.filter(
        (n: Note) => beat >= n.startBeat && beat < n.startBeat + n.duration
      );

      if (activeNotes.length > 0) {
        activeTrackCount++;
        const avgVel = activeNotes.reduce((sum, n) => sum + n.velocity, 0) / activeNotes.length;
        totalVelocity += avgVel;
      } else {
        allNonMutedActive = false;
      }
    }

    const avgVelocity = activeTrackCount > 0 ? totalVelocity / activeTrackCount : 0;
    const targetGlobalIntensity = activeTrackCount > 0 ? avgVelocity / 127 : 0;

    // Lerp 8% per frame
    this.globalIntensity += (targetGlobalIntensity - this.globalIntensity) * 0.08;

    // OM (element 0): brightness scales with average velocity
    const targetOmIntensity = avgVelocity / 127;
    this.omIntensity += (targetOmIntensity - this.omIntensity) * 0.08;

    const omEl = this.elements[0];
    if (omEl) {
      const omBrightness = 0.15 + this.omIntensity * 0.85; // 0.15 base -> up to 1.0
      // Scale pulse on strong beats (beat 1 and 3 in 4/4)
      const beatInMeasure = beat % timeSignature;
      const isStrongBeat = beatInMeasure < 0.2 || (timeSignature >= 4 && Math.abs(beatInMeasure - 2) < 0.2);
      const scalePulse = isStrongBeat && this.omIntensity > 0.1 ? 1.05 : 1.0;
      omEl.style.filter = `brightness(${omBrightness.toFixed(2)})`;
      omEl.style.setProperty('--beat-scale', String(scalePulse));
      // Apply color-shifted text shadow
      this.applyColorShadow(omEl, colorShift, this.omIntensity * 0.8);
    }

    // Aham Brahmasmi (element 4): golden glow when all non-muted tracks are simultaneously active
    const targetBrahmasmiGlow = (nonMutedTrackCount > 1 && allNonMutedActive) ? 1.0 : 0;
    this.brahmasmiGlow += (targetBrahmasmiGlow - this.brahmasmiGlow) * 0.08;

    const brahmasmiEl = this.elements[4];
    if (brahmasmiEl) {
      const glowStrength = this.brahmasmiGlow;
      if (glowStrength > 0.05) {
        const goldGlow = `0 0 30px rgba(255, 215, 0, ${(glowStrength * 0.6).toFixed(2)}), 0 0 60px rgba(255, 215, 0, ${(glowStrength * 0.3).toFixed(2)})`;
        brahmasmiEl.style.textShadow = goldGlow;
      }
      this.applyColorShadow(brahmasmiEl, colorShift, glowStrength * 0.5);
    }

    // All other elements (1-6): brightness modulated by global intensity
    for (let i = 1; i < this.elements.length; i++) {
      if (i === 4) continue; // Brahmasmi handled separately above (only the golden glow part)
      const el = this.elements[i];
      if (!el) continue;
      const brightness = 0.6 + this.globalIntensity * 0.4;
      el.style.filter = `brightness(${brightness.toFixed(2)})`;
      this.applyColorShadow(el, colorShift, this.globalIntensity * 0.3);
    }
  }

  private applyColorShadow(el: HTMLElement, colorShift: number, intensity: number) {
    if (intensity < 0.01) return;
    const hue = ((colorShift * 360) % 360 + 360) % 360;
    const baseGold = `rgba(196, 164, 65, 0.7)`;
    const shiftedColor = `hsla(${hue.toFixed(0)}, 70%, 55%, ${(intensity * 0.5).toFixed(2)})`;
    el.style.textShadow = `0 0 20px ${shiftedColor}, 0 0 50px ${baseGold}, 0 0 80px rgba(65, 105, 225, ${(intensity * 0.25).toFixed(2)})`;
  }
}
