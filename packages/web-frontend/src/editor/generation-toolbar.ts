import {
  generateDrumPattern, generateBassLine, generateMelody, generateTexture,
  resolveRomanNumeral, getChordPitches,
} from '@midi-fractal/shared';
import type {
  KeySignature, HarmonicEvent, MelodyContour, RhythmDensity,
  BassStyle, DrumGenre, TextureType, InstrumentType,
} from '@midi-fractal/shared';
import type { ClientMessage, Composition, Track } from '../types';
import { attachRipple } from '../ui/ripple';

type InstrumentCategory = 'drums' | 'bass' | 'melodic' | 'texture';

const DRUM_GENRES: DrumGenre[] = ['rock', 'jazz', 'funk', 'latin', 'electronic', 'hip-hop', 'reggae', 'bossa-nova', 'halftime'];
const BASS_STYLES: BassStyle[] = ['walking', 'root-fifth', 'arpeggio', 'pedal', 'octave'];
const MELODY_CONTOURS: MelodyContour[] = ['arch', 'ascending', 'descending', 'wave', 'plateau', 'valley', 'random'];
const RHYTHM_DENSITIES: RhythmDensity[] = ['sparse', 'moderate', 'dense', 'very-dense'];
const TEXTURE_TYPES: TextureType[] = ['pad-sustain', 'drone', 'shimmer', 'evolving-chord', 'granular'];

const BASS_INSTRUMENTS: InstrumentType[] = ['bass', 'subbass'];
const TEXTURE_INSTRUMENTS: InstrumentType[] = ['pad', 'strings', 'organ', 'choir'];

function categorize(instrument: InstrumentType): InstrumentCategory {
  if (instrument === 'drums') return 'drums';
  if (BASS_INSTRUMENTS.includes(instrument)) return 'bass';
  if (TEXTURE_INSTRUMENTS.includes(instrument)) return 'texture';
  return 'melodic';
}

function buildDefaultHarmonicRhythm(key: KeySignature, startBeat: number, beats: number): HarmonicEvent[] {
  const numerals = key.mode === 'major'
    ? ['I', 'IV', 'V', 'I'] as const
    : ['i', 'iv', 'v', 'i'] as const;
  const chordDuration = Math.max(1, Math.floor(beats / 4));
  const events: HarmonicEvent[] = [];
  for (let i = 0; i < 4; i++) {
    const sb = startBeat + i * chordDuration;
    if (sb >= startBeat + beats) break;
    const resolved = resolveRomanNumeral(numerals[i], key);
    events.push({
      chord: { root: resolved.root, quality: resolved.quality },
      startBeat: sb,
      duration: chordDuration,
    });
  }
  return events;
}

export class GenerationToolbar {
  private el: HTMLElement;
  private controlsEl: HTMLElement;
  private send: (msg: ClientMessage) => boolean;

  private track: Track | null = null;
  private composition: Composition | null = null;
  private category: InstrumentCategory = 'melodic';

  // Shared controls
  private startBeatInput!: HTMLInputElement;
  private endBeatInput!: HTMLInputElement;

  // Drum controls
  private drumGenreSelect!: HTMLSelectElement;
  private drumEnergyInput!: HTMLInputElement;
  private drumSwingInput!: HTMLInputElement;

  // Bass controls
  private bassStyleBtns: HTMLButtonElement[] = [];
  private selectedBassStyle: BassStyle = 'root-fifth';

  // Melody controls
  private contourBtns: HTMLButtonElement[] = [];
  private selectedContour: MelodyContour = 'arch';
  private densityBtns: HTMLButtonElement[] = [];
  private selectedDensity: RhythmDensity = 'moderate';

  // Texture controls
  private textureBtns: HTMLButtonElement[] = [];
  private selectedTexture: TextureType = 'pad-sustain';

  constructor(send: (msg: ClientMessage) => boolean) {
    this.send = send;

    this.el = document.createElement('div');
    this.el.className = 'gen-toolbar';
    this.el.style.display = 'none';

    this.controlsEl = document.createElement('div');
    this.controlsEl.className = 'gen-toolbar-controls';
    this.el.appendChild(this.controlsEl);
  }

  getElement(): HTMLElement {
    return this.el;
  }

  setTrack(track: Track | null): void {
    this.track = track;
    if (!track) {
      this.el.style.display = 'none';
      return;
    }
    this.category = categorize(track.instrument);
    this.el.style.display = 'flex';
    this.buildControls();
  }

  setComposition(comp: Composition | null): void {
    this.composition = comp;
    this.updateBeatRange();
  }

  private updateBeatRange(): void {
    if (!this.composition || !this.startBeatInput) return;
    const totalBeats = this.getTotalBeats();
    this.endBeatInput.value = String(totalBeats);
    this.endBeatInput.max = String(totalBeats + 64);
  }

  private getTotalBeats(): number {
    if (!this.composition) return 64;
    let maxBeat = 64;
    for (const t of this.composition.tracks) {
      for (const n of t.notes) {
        maxBeat = Math.max(maxBeat, n.startBeat + n.duration);
      }
    }
    if (this.composition.sections) {
      for (const s of this.composition.sections) {
        maxBeat = Math.max(maxBeat, s.endBeat);
      }
    }
    return Math.ceil(maxBeat);
  }

  private buildControls(): void {
    this.controlsEl.innerHTML = '';

    // Label
    const label = document.createElement('span');
    label.className = 'gen-toolbar-label';
    const categoryLabels: Record<InstrumentCategory, string> = {
      drums: 'Drums', bass: 'Bass', melodic: 'Melody', texture: 'Texture',
    };
    label.textContent = categoryLabels[this.category];
    this.controlsEl.appendChild(label);

    // Category-specific controls
    switch (this.category) {
      case 'drums': this.buildDrumControls(); break;
      case 'bass': this.buildBassControls(); break;
      case 'melodic': this.buildMelodyControls(); break;
      case 'texture': this.buildTextureControls(); break;
    }

    // Separator
    const sep = document.createElement('div');
    sep.className = 'gen-toolbar-sep';
    this.controlsEl.appendChild(sep);

    // Beat range
    this.startBeatInput = document.createElement('input');
    this.startBeatInput.type = 'number';
    this.startBeatInput.className = 'editor-input gen-beat-input';
    this.startBeatInput.min = '1';
    this.startBeatInput.value = '1';
    this.startBeatInput.title = 'Start beat';

    const dash = document.createElement('span');
    dash.textContent = '\u2013';
    dash.style.color = 'rgba(212,178,78,0.55)';

    this.endBeatInput = document.createElement('input');
    this.endBeatInput.type = 'number';
    this.endBeatInput.className = 'editor-input gen-beat-input';
    this.endBeatInput.min = '1';
    this.endBeatInput.value = String(this.getTotalBeats());
    this.endBeatInput.title = 'End beat';

    this.controlsEl.appendChild(this.startBeatInput);
    this.controlsEl.appendChild(dash);
    this.controlsEl.appendChild(this.endBeatInput);

    // Generate button
    const genBtn = document.createElement('button');
    genBtn.className = 'editor-btn primary gen-btn';
    genBtn.textContent = 'Generate';
    genBtn.addEventListener('click', () => {
      this.generate();
      // Brief success flash
      genBtn.style.boxShadow = '0 0 12px rgba(100, 200, 120, 0.4)';
      setTimeout(() => { genBtn.style.boxShadow = ''; }, 600);
    });
    attachRipple(genBtn);
    this.controlsEl.appendChild(genBtn);

    // Re-roll button
    const rerollBtn = document.createElement('button');
    rerollBtn.className = 'editor-btn gen-btn';
    rerollBtn.textContent = '\u{1F3B2}';
    rerollBtn.title = 'Re-roll (generate with different random seed)';
    rerollBtn.addEventListener('click', () => {
      // Shift start beat slightly to change the seed
      const cur = parseFloat(this.startBeatInput.value) || 1;
      this.startBeatInput.value = String(cur + 0.001);
      this.generate();
      this.startBeatInput.value = String(cur);
    });
    this.controlsEl.appendChild(rerollBtn);
  }

  private buildDrumControls(): void {
    this.drumGenreSelect = document.createElement('select');
    this.drumGenreSelect.className = 'editor-select';
    for (const g of DRUM_GENRES) {
      const opt = document.createElement('option');
      opt.value = g;
      opt.textContent = g.charAt(0).toUpperCase() + g.slice(1);
      this.drumGenreSelect.appendChild(opt);
    }
    this.controlsEl.appendChild(this.drumGenreSelect);

    // Energy slider
    const energyGroup = this.createSliderGroup('Energy', 0, 100, 50);
    this.drumEnergyInput = energyGroup.input;
    this.controlsEl.appendChild(energyGroup.el);

    // Swing slider
    const swingGroup = this.createSliderGroup('Swing', 0, 100, 0);
    this.drumSwingInput = swingGroup.input;
    this.controlsEl.appendChild(swingGroup.el);
  }

  private buildBassControls(): void {
    this.bassStyleBtns = [];
    const group = document.createElement('div');
    group.className = 'gen-pill-group';
    for (const style of BASS_STYLES) {
      const btn = document.createElement('button');
      btn.className = 'gen-pill' + (style === this.selectedBassStyle ? ' active' : '');
      btn.textContent = style.replace('-', '+');
      btn.addEventListener('click', () => {
        this.selectedBassStyle = style;
        this.bassStyleBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
      this.bassStyleBtns.push(btn);
      group.appendChild(btn);
    }
    this.controlsEl.appendChild(group);
  }

  private buildMelodyControls(): void {
    // Contour pills
    this.contourBtns = [];
    const contourGroup = document.createElement('div');
    contourGroup.className = 'gen-pill-group';
    for (const c of MELODY_CONTOURS) {
      const btn = document.createElement('button');
      btn.className = 'gen-pill' + (c === this.selectedContour ? ' active' : '');
      btn.textContent = c.charAt(0).toUpperCase() + c.slice(1);
      btn.addEventListener('click', () => {
        this.selectedContour = c;
        this.contourBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
      this.contourBtns.push(btn);
      contourGroup.appendChild(btn);
    }
    this.controlsEl.appendChild(contourGroup);

    // Density pills
    this.densityBtns = [];
    const densityGroup = document.createElement('div');
    densityGroup.className = 'gen-pill-group';
    for (const d of RHYTHM_DENSITIES) {
      const btn = document.createElement('button');
      btn.className = 'gen-pill small' + (d === this.selectedDensity ? ' active' : '');
      btn.textContent = d.charAt(0).toUpperCase() + d.slice(1).replace('-', ' ');
      btn.addEventListener('click', () => {
        this.selectedDensity = d;
        this.densityBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
      this.densityBtns.push(btn);
      densityGroup.appendChild(btn);
    }
    this.controlsEl.appendChild(densityGroup);
  }

  private buildTextureControls(): void {
    this.textureBtns = [];
    const group = document.createElement('div');
    group.className = 'gen-pill-group';
    for (const t of TEXTURE_TYPES) {
      const label = t.replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase());
      const btn = document.createElement('button');
      btn.className = 'gen-pill' + (t === this.selectedTexture ? ' active' : '');
      btn.textContent = label;
      btn.addEventListener('click', () => {
        this.selectedTexture = t;
        this.textureBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
      this.textureBtns.push(btn);
      group.appendChild(btn);
    }
    this.controlsEl.appendChild(group);
  }

  private createSliderGroup(label: string, min: number, max: number, value: number) {
    const el = document.createElement('div');
    el.className = 'gen-slider-group';
    const lbl = document.createElement('span');
    lbl.className = 'gen-slider-label';
    lbl.textContent = label;
    const input = document.createElement('input');
    input.type = 'range';
    input.className = 'gen-slider';
    input.min = String(min);
    input.max = String(max);
    input.value = String(value);
    el.appendChild(lbl);
    el.appendChild(input);
    return { el, input };
  }

  private getKey(): KeySignature {
    return this.composition?.metadata?.key ?? { root: 'C', mode: 'major' };
  }

  private getHarmonicRhythm(startBeat: number, beats: number): HarmonicEvent[] {
    const bp = this.composition?.blueprint;
    if (bp?.harmonicRhythm && bp.harmonicRhythm.length > 0) {
      // Filter harmonic events that overlap our range
      const endBeat = startBeat + beats;
      return bp.harmonicRhythm.filter(
        h => h.startBeat + h.duration > startBeat && h.startBeat < endBeat
      );
    }
    return buildDefaultHarmonicRhythm(this.getKey(), startBeat, beats);
  }

  private generate(): void {
    if (!this.track) return;

    const startBeat = parseFloat(this.startBeatInput.value) || 1;
    const endBeat = parseFloat(this.endBeatInput.value) || (startBeat + 32);
    const beats = endBeat - startBeat;
    if (beats <= 0) return;

    const key = this.getKey();
    const harmonicRhythm = this.getHarmonicRhythm(startBeat, beats);
    let notes: { pitch: number; startBeat: number; duration: number; velocity: number }[];

    switch (this.category) {
      case 'drums': {
        const energy = parseInt(this.drumEnergyInput.value, 10) / 100;
        const swing = parseInt(this.drumSwingInput.value, 10);
        notes = generateDrumPattern({
          genre: this.drumGenreSelect.value as DrumGenre,
          startBeat,
          beats,
          energy,
          swing,
          fillFrequency: energy > 0.5 ? 0.5 : 0,
        });
        break;
      }
      case 'bass': {
        notes = generateBassLine(key, harmonicRhythm, {
          style: this.selectedBassStyle,
          startBeat,
          beats,
          octave: 2,
        });
        break;
      }
      case 'melodic': {
        // Build chord tones for melody emphasis
        const chordTones = harmonicRhythm.map(h => {
          const resolved = typeof h.chord === 'string'
            ? resolveRomanNumeral(h.chord, key)
            : h.chord;
          return {
            startBeat: h.startBeat,
            pitches: getChordPitches(resolved.root, resolved.quality, 4),
          };
        });
        notes = generateMelody(key, {
          contour: this.selectedContour,
          startBeat,
          beats,
          rhythmDensity: this.selectedDensity,
          octave: 4,
        }, chordTones);
        break;
      }
      case 'texture': {
        notes = generateTexture(key, harmonicRhythm, {
          type: this.selectedTexture,
          startBeat,
          beats,
          octave: 4,
          density: 0.5,
        });
        break;
      }
      default:
        return;
    }

    if (notes.length === 0) return;

    // Send in batches
    const BATCH = 200;
    for (let i = 0; i < notes.length; i += BATCH) {
      this.send({
        type: 'add_notes',
        trackId: this.track.id,
        notes: notes.slice(i, i + BATCH).map(n => ({
          pitch: n.pitch,
          startBeat: n.startBeat,
          duration: n.duration,
          velocity: n.velocity,
        })),
      });
    }
  }
}
