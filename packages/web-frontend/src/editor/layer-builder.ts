import {
  generateDrumPattern, generateBassLine, generateMelody, generateTexture,
  resolveRomanNumeral, getChordPitches, resolveChord,
} from '@midi-fractal/shared';
import type {
  KeySignature, HarmonicEvent, InstrumentType, MelodyContour, RhythmDensity,
  BassStyle, DrumGenre, TextureType,
} from '@midi-fractal/shared';
import type { ClientMessage, Composition } from '../types';

type TrackRole = 'melody' | 'beat' | 'fill';

interface RoleConfig {
  label: string;
  description: string;
  icon: string;
  defaultInstrument: InstrumentType;
  instruments: InstrumentType[];
}

const ROLES: Record<TrackRole, RoleConfig> = {
  melody: {
    label: 'Carry the Melody',
    description: 'Lead voice that sings the main tune',
    icon: '\u266B', // musical note
    defaultInstrument: 'piano',
    instruments: ['piano', 'synth', 'lead', 'bells', 'pluck', 'flute', 'guitar', 'sitar', 'kalimba', 'harp', 'marimba'],
  },
  beat: {
    label: 'Lay Down the Beat',
    description: 'Rhythmic foundation that drives the groove',
    icon: '\u2661', // drum/heart
    defaultInstrument: 'drums',
    instruments: ['drums', 'bass', 'subbass'],
  },
  fill: {
    label: 'Fill the Space',
    description: 'Pads, textures, and atmosphere',
    icon: '\u2601', // cloud
    defaultInstrument: 'pad',
    instruments: ['pad', 'strings', 'organ', 'choir', 'cello', 'brass', 'woodwind'],
  },
};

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

export type LayerBuilderResult = {
  name: string;
  instrument: InstrumentType;
  notes: { pitch: number; startBeat: number; duration: number; velocity: number }[];
} | null;

/**
 * Guided Layer Builder (C1)
 * Shows a modal with role cards when creating a new track.
 * Generates notes automatically before opening the piano roll.
 */
export class LayerBuilder {
  private overlay: HTMLElement;
  private send: (msg: ClientMessage) => boolean;
  private composition: Composition | null = null;

  private selectedRole: TrackRole = 'melody';
  private density = 0.5; // 0-1 sparse to dense

  private roleBtns: HTMLButtonElement[] = [];
  private instSelect!: HTMLSelectElement;
  private densitySlider!: HTMLInputElement;
  private densityLabel!: HTMLElement;

  private resolvePromise: ((result: LayerBuilderResult) => void) | null = null;

  constructor(send: (msg: ClientMessage) => boolean) {
    this.send = send;
    this.injectStyles();

    this.overlay = document.createElement('div');
    this.overlay.className = 'lb-overlay';
    this.overlay.style.display = 'none';
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close(null);
    });

    const modal = document.createElement('div');
    modal.className = 'lb-modal';

    // Title
    const title = document.createElement('div');
    title.className = 'lb-title';
    title.textContent = 'What role should this track play?';
    modal.appendChild(title);

    // Role cards
    const cardsRow = document.createElement('div');
    cardsRow.className = 'lb-cards';
    for (const [key, config] of Object.entries(ROLES) as [TrackRole, RoleConfig][]) {
      const card = document.createElement('button');
      card.className = 'lb-card';
      if (key === this.selectedRole) card.classList.add('lb-card-selected');
      card.innerHTML = `
        <span class="lb-card-icon">${config.icon}</span>
        <span class="lb-card-label">${config.label}</span>
        <span class="lb-card-desc">${config.description}</span>
      `;
      card.addEventListener('click', () => this.selectRole(key));
      cardsRow.appendChild(card);
      this.roleBtns.push(card);
    }
    modal.appendChild(cardsRow);

    // Instrument selector
    const instRow = document.createElement('div');
    instRow.className = 'lb-row';
    const instLabel = document.createElement('label');
    instLabel.className = 'lb-label';
    instLabel.textContent = 'Instrument';
    this.instSelect = document.createElement('select');
    this.instSelect.className = 'lb-select';
    this.populateInstruments();
    instRow.appendChild(instLabel);
    instRow.appendChild(this.instSelect);
    modal.appendChild(instRow);

    // Density slider
    const densityRow = document.createElement('div');
    densityRow.className = 'lb-row';
    this.densityLabel = document.createElement('label');
    this.densityLabel.className = 'lb-label';
    this.densityLabel.textContent = 'Density: Moderate';
    this.densitySlider = document.createElement('input');
    this.densitySlider.type = 'range';
    this.densitySlider.min = '0';
    this.densitySlider.max = '100';
    this.densitySlider.value = '50';
    this.densitySlider.className = 'lb-slider';
    this.densitySlider.addEventListener('input', () => {
      this.density = parseInt(this.densitySlider.value) / 100;
      const labels = ['Very Sparse', 'Sparse', 'Moderate', 'Dense', 'Very Dense'];
      const idx = Math.min(4, Math.floor(this.density * 5));
      this.densityLabel.textContent = `Density: ${labels[idx]}`;
    });
    densityRow.appendChild(this.densityLabel);
    densityRow.appendChild(this.densitySlider);
    modal.appendChild(densityRow);

    // Buttons
    const btnRow = document.createElement('div');
    btnRow.className = 'lb-buttons';
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'lb-btn';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', () => this.close(null));
    const blankBtn = document.createElement('button');
    blankBtn.className = 'lb-btn';
    blankBtn.textContent = 'Blank Track';
    blankBtn.addEventListener('click', () => this.createBlank());
    const createBtn = document.createElement('button');
    createBtn.className = 'lb-btn lb-btn-primary';
    createBtn.textContent = 'Generate & Create';
    createBtn.addEventListener('click', () => this.generate());
    btnRow.appendChild(cancelBtn);
    btnRow.appendChild(blankBtn);
    btnRow.appendChild(createBtn);
    modal.appendChild(btnRow);

    this.overlay.appendChild(modal);
    document.body.appendChild(this.overlay);
  }

  setComposition(comp: Composition): void {
    this.composition = comp;
  }

  show(): Promise<LayerBuilderResult> {
    this.overlay.style.display = 'flex';
    return new Promise((resolve) => {
      this.resolvePromise = resolve;
    });
  }

  private close(result: LayerBuilderResult): void {
    this.overlay.style.display = 'none';
    this.resolvePromise?.(result);
    this.resolvePromise = null;
  }

  private selectRole(role: TrackRole): void {
    this.selectedRole = role;
    const keys = Object.keys(ROLES) as TrackRole[];
    this.roleBtns.forEach((btn, i) => {
      btn.classList.toggle('lb-card-selected', keys[i] === role);
    });
    this.populateInstruments();
  }

  private populateInstruments(): void {
    const config = ROLES[this.selectedRole];
    this.instSelect.innerHTML = '';
    for (const inst of config.instruments) {
      const opt = document.createElement('option');
      opt.value = inst;
      opt.textContent = inst;
      if (inst === config.defaultInstrument) opt.selected = true;
      this.instSelect.appendChild(opt);
    }
  }

  private createBlank(): void {
    const instrument = this.instSelect.value as InstrumentType;
    this.close({
      name: `${instrument.charAt(0).toUpperCase() + instrument.slice(1)} Track`,
      instrument,
      notes: [],
    });
  }

  private generate(): void {
    const comp = this.composition;
    if (!comp) { this.createBlank(); return; }

    const instrument = this.instSelect.value as InstrumentType;
    const key = comp.metadata.key;
    const startBeat = 1;
    const totalBeats = this.getTotalBeats(comp);
    const harmonicRhythm = this.getHarmonicRhythm(comp, startBeat, totalBeats);

    let notes: { pitch: number; startBeat: number; duration: number; velocity: number }[] = [];

    const densityLevel = this.density;

    switch (this.selectedRole) {
      case 'melody': {
        const contours: MelodyContour[] = ['arch', 'ascending', 'wave', 'plateau', 'descending', 'valley', 'random'];
        const contour = contours[Math.floor(Math.random() * contours.length)];
        const densities: RhythmDensity[] = ['sparse', 'moderate', 'dense', 'very-dense'];
        const densityIdx = Math.min(3, Math.floor(densityLevel * 4));
        const chordTones = harmonicRhythm.map(h => {
          const resolved = resolveChord(h.chord, key);
          const pitches = getChordPitches(resolved.root, resolved.quality, 4);
          return { startBeat: h.startBeat, pitches };
        });
        notes = generateMelody(key, {
          contour,
          startBeat,
          beats: totalBeats,
          rhythmDensity: densities[densityIdx],
          phraseLength: 4,
          octave: 4,
        }, chordTones);
        break;
      }
      case 'beat': {
        if (instrument === 'drums') {
          const genres: DrumGenre[] = ['rock', 'jazz', 'funk', 'electronic', 'hip-hop', 'latin'];
          const genre = genres[Math.floor(Math.random() * genres.length)];
          const energy = 0.3 + densityLevel * 0.6;
          notes = generateDrumPattern({ genre, startBeat, beats: totalBeats, energy, swing: 0 });
        } else {
          // Bass line
          const styles: BassStyle[] = ['root-fifth', 'walking', 'arpeggio', 'pedal', 'octave'];
          const styleIdx = Math.min(4, Math.floor(densityLevel * 5));
          notes = generateBassLine(key, harmonicRhythm, {
            style: styles[styleIdx],
            startBeat,
            beats: totalBeats,
            octave: 2,
          });
        }
        break;
      }
      case 'fill': {
        const types: TextureType[] = ['pad-sustain', 'drone', 'shimmer', 'evolving-chord', 'granular'];
        const typeIdx = Math.min(4, Math.floor(densityLevel * 5));
        notes = generateTexture(key, harmonicRhythm, {
          type: types[typeIdx],
          startBeat,
          beats: totalBeats,
          octave: 3,
        });
        break;
      }
    }

    this.close({
      name: `${ROLES[this.selectedRole].label.split(' ').pop()} — ${instrument}`,
      instrument,
      notes,
    });
  }

  private getTotalBeats(comp: Composition): number {
    let max = 32;
    for (const track of comp.tracks) {
      for (const note of track.notes) {
        max = Math.max(max, note.startBeat + note.duration);
      }
    }
    // Round up to nearest 8
    return Math.ceil(max / 8) * 8;
  }

  private getHarmonicRhythm(comp: Composition, startBeat: number, beats: number): HarmonicEvent[] {
    if (comp.blueprint?.harmonicRhythm?.length) {
      return comp.blueprint.harmonicRhythm;
    }
    return buildDefaultHarmonicRhythm(comp.metadata.key, startBeat, beats);
  }

  private injectStyles(): void {
    if (document.getElementById('layer-builder-styles')) return;
    const style = document.createElement('style');
    style.id = 'layer-builder-styles';
    style.textContent = `
      .lb-overlay {
        position: fixed; inset: 0; z-index: 300;
        background: rgba(0,0,0,0.7);
        backdrop-filter: blur(8px);
        display: flex; align-items: center; justify-content: center;
      }
      .lb-modal {
        background: rgba(5,8,16,0.95);
        border: 1px solid rgba(212,178,78,0.25);
        border-radius: 16px;
        padding: 28px;
        max-width: 540px; width: 92%;
        box-shadow: 0 0 60px rgba(26,58,138,0.2);
      }
      .lb-title {
        font-family: 'Cinzel Decorative', serif;
        font-size: 16px; font-weight: 400;
        letter-spacing: 0.1em;
        color: rgba(212,178,78,0.95);
        text-align: center;
        margin-bottom: 20px;
      }
      .lb-cards {
        display: flex; gap: 12px; margin-bottom: 20px;
      }
      .lb-card {
        flex: 1;
        background: rgba(10,14,31,0.6);
        border: 1px solid rgba(212,178,78,0.15);
        border-radius: 12px;
        padding: 16px 12px;
        cursor: pointer;
        display: flex; flex-direction: column; align-items: center; gap: 8px;
        transition: all 0.3s;
        color: rgba(212,178,78,0.75);
        font-family: 'Cormorant Garamond', serif;
      }
      .lb-card:hover {
        border-color: rgba(212,178,78,0.5);
        background: rgba(212,178,78,0.04);
        color: rgba(212,178,78,0.95);
      }
      .lb-card-selected {
        border-color: rgba(212,178,78,0.65) !important;
        background: rgba(212,178,78,0.1) !important;
        color: rgba(212,178,78,1) !important;
        box-shadow: 0 0 12px rgba(212,178,78,0.15);
      }
      .lb-card-icon { font-size: 28px; line-height: 1; }
      .lb-card-label {
        font-size: 13px; font-weight: 600;
        letter-spacing: 0.05em;
        text-align: center;
      }
      .lb-card-desc {
        font-size: 11px; opacity: 0.6;
        text-align: center; line-height: 1.4;
      }
      .lb-row {
        display: flex; align-items: center; gap: 12px;
        margin-bottom: 14px;
      }
      .lb-label {
        font-family: 'Cormorant Garamond', serif;
        font-size: 13px; color: rgba(212,178,78,0.8);
        min-width: 110px;
      }
      .lb-select {
        flex: 1;
        background: rgba(10,14,31,0.6);
        border: 1px solid rgba(212,178,78,0.18);
        border-radius: 6px;
        padding: 6px 8px;
        color: rgba(212,178,78,0.95);
        font-family: 'Cormorant Garamond', serif;
        font-size: 13px;
      }
      .lb-slider {
        flex: 1;
        accent-color: rgba(212,178,78,0.8);
      }
      .lb-buttons {
        display: flex; gap: 8px; justify-content: flex-end;
        margin-top: 20px;
      }
      .lb-btn {
        background: rgba(10,14,31,0.6);
        border: 1px solid rgba(212,178,78,0.18);
        border-radius: 8px;
        padding: 8px 18px;
        color: rgba(212,178,78,0.8);
        font-family: 'Cormorant Garamond', serif;
        font-size: 12px; letter-spacing: 0.08em;
        cursor: pointer;
        transition: all 0.3s;
      }
      .lb-btn:hover {
        border-color: rgba(212,178,78,0.5);
        color: rgba(212,178,78,1);
      }
      .lb-btn-primary {
        background: rgba(212,178,78,0.12);
        border-color: rgba(212,178,78,0.5);
        color: rgba(212,178,78,1);
      }
      .lb-btn-primary:hover {
        background: rgba(212,178,78,0.18);
        box-shadow: 0 0 12px rgba(212,178,78,0.2);
      }
      @media (max-width: 500px) {
        .lb-cards { flex-direction: column; }
      }
    `;
    document.head.appendChild(style);
  }
}
