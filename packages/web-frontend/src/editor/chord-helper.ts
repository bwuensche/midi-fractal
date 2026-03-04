import { resolveRomanNumeral, generateVoicing, getChordPitches } from '@midi-fractal/shared';
import type { KeySignature, RomanNumeral } from '@midi-fractal/shared';
import type { ClientMessage } from '../types';
import { createHelpIcon } from './editor-styles';
import * as Tone from 'tone';

const ROMAN_NUMERALS_MAJOR: RomanNumeral[] = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii'];
const ROMAN_NUMERALS_MINOR: RomanNumeral[] = ['i', 'ii', 'III', 'iv', 'v', 'VI', 'VII'];
const DISPLAY_LABELS_MAJOR = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
const DISPLAY_LABELS_MINOR = ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'];
const DURATIONS = [1, 2, 4];
const OCTAVES = [3, 4, 5];

export class ChordHelper {
  private panelEl: HTMLElement;
  private gridEl: HTMLElement;
  private beatInput: HTMLInputElement;
  private durationSelect: HTMLSelectElement;
  private octaveSelect: HTMLSelectElement;
  private disabledOverlay: HTMLElement;

  private key: KeySignature = { root: 'C', mode: 'major' };
  private selectedTrackId: string | null = null;
  private playheadBeat = 1;
  private send: (msg: ClientMessage) => boolean;
  private previewSynth: Tone.PolySynth | null = null;

  constructor(container: HTMLElement, send: (msg: ClientMessage) => boolean) {
    this.send = send;

    this.panelEl = document.createElement('div');
    this.panelEl.className = 'editor-panel';

    // Header
    const header = document.createElement('div');
    header.className = 'editor-panel-header';
    const title = document.createElement('div');
    title.className = 'editor-panel-title';
    title.innerHTML = '<span class="editor-panel-chevron">\u25BC</span> Chord Palette';
    title.appendChild(createHelpIcon('Explore chords in your key. Click to hear, double-click to add.'));
    header.addEventListener('click', () => this.panelEl.classList.toggle('collapsed'));
    header.appendChild(title);
    this.panelEl.appendChild(header);

    // Body
    const body = document.createElement('div');
    body.className = 'editor-panel-body';
    body.style.position = 'relative';

    // Chord grid
    this.gridEl = document.createElement('div');
    this.gridEl.className = 'chord-grid';
    body.appendChild(this.gridEl);

    // Controls row
    const controls = document.createElement('div');
    controls.className = 'chord-controls';

    // Beat input
    const beatGroup = document.createElement('div');
    beatGroup.className = 'chord-control-group';
    const beatLabel = document.createElement('label');
    beatLabel.className = 'metadata-label';
    beatLabel.textContent = 'At Beat';
    this.beatInput = document.createElement('input');
    this.beatInput.type = 'number';
    this.beatInput.className = 'editor-input';
    this.beatInput.style.width = '60px';
    this.beatInput.min = '1';
    this.beatInput.step = '1';
    this.beatInput.value = '1';
    beatGroup.appendChild(beatLabel);
    beatGroup.appendChild(this.beatInput);
    controls.appendChild(beatGroup);

    // Duration select
    const durGroup = document.createElement('div');
    durGroup.className = 'chord-control-group';
    const durLabel = document.createElement('label');
    durLabel.className = 'metadata-label';
    durLabel.textContent = 'Duration';
    this.durationSelect = document.createElement('select');
    this.durationSelect.className = 'editor-select';
    for (const d of DURATIONS) {
      const opt = document.createElement('option');
      opt.value = String(d);
      opt.textContent = `${d} beat${d > 1 ? 's' : ''}`;
      this.durationSelect.appendChild(opt);
    }
    this.durationSelect.value = '4';
    durGroup.appendChild(durLabel);
    durGroup.appendChild(this.durationSelect);
    controls.appendChild(durGroup);

    // Octave select
    const octGroup = document.createElement('div');
    octGroup.className = 'chord-control-group';
    const octLabel = document.createElement('label');
    octLabel.className = 'metadata-label';
    octLabel.textContent = 'Octave';
    this.octaveSelect = document.createElement('select');
    this.octaveSelect.className = 'editor-select';
    for (const o of OCTAVES) {
      const opt = document.createElement('option');
      opt.value = String(o);
      opt.textContent = String(o);
      this.octaveSelect.appendChild(opt);
    }
    this.octaveSelect.value = '4';
    octGroup.appendChild(octLabel);
    octGroup.appendChild(this.octaveSelect);
    controls.appendChild(octGroup);

    body.appendChild(controls);

    // Disabled overlay (shown when no track selected)
    this.disabledOverlay = document.createElement('div');
    this.disabledOverlay.className = 'chord-disabled-overlay';
    this.disabledOverlay.textContent = 'Select a track to insert chords';
    body.appendChild(this.disabledOverlay);

    this.panelEl.appendChild(body);
    container.appendChild(this.panelEl);

    this.renderGrid();
    this.updateDisabledState();
  }

  collapse(): void { this.panelEl.classList.add('collapsed'); }

  setKey(key: KeySignature): void {
    if (key.root === this.key.root && key.mode === this.key.mode) return;
    this.key = key;
    this.renderGrid();
  }

  setSelectedTrack(trackId: string | null): void {
    this.selectedTrackId = trackId;
    this.updateDisabledState();
  }

  setPlayheadBeat(beat: number): void {
    this.playheadBeat = beat;
    this.beatInput.value = String(Math.max(1, Math.floor(beat)));
  }

  private updateDisabledState(): void {
    const disabled = !this.selectedTrackId;
    this.disabledOverlay.style.display = disabled ? 'flex' : 'none';
    this.gridEl.style.pointerEvents = disabled ? 'none' : 'auto';
    this.gridEl.style.opacity = disabled ? '0.3' : '1';
  }

  private renderGrid(): void {
    this.gridEl.innerHTML = '';
    const numerals = this.key.mode === 'major' ? ROMAN_NUMERALS_MAJOR : ROMAN_NUMERALS_MINOR;
    const labels = this.key.mode === 'major' ? DISPLAY_LABELS_MAJOR : DISPLAY_LABELS_MINOR;

    for (let i = 0; i < 7; i++) {
      const resolved = resolveRomanNumeral(numerals[i], this.key);
      const btn = document.createElement('button');
      btn.className = 'chord-btn';
      btn.title = `${resolved.root} ${resolved.quality}`;

      const nameEl = document.createElement('div');
      nameEl.className = 'chord-btn-name';
      nameEl.textContent = resolved.root;
      if (resolved.quality === 'minor') nameEl.textContent += 'm';
      else if (resolved.quality === 'diminished') nameEl.textContent += 'dim';

      const numEl = document.createElement('div');
      numEl.className = 'chord-btn-numeral';
      numEl.textContent = labels[i];

      btn.appendChild(nameEl);
      btn.appendChild(numEl);

      btn.addEventListener('click', () => this.previewChord(numerals[i]));
      btn.addEventListener('dblclick', () => this.insertChord(numerals[i]));
      this.gridEl.appendChild(btn);
    }
  }

  private previewChord(numeral: RomanNumeral): void {
    if (!this.previewSynth) {
      this.previewSynth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.02, decay: 0.3, sustain: 0.3, release: 0.5 },
        volume: -12,
      }).toDestination();
    }

    const octave = parseInt(this.octaveSelect.value, 10);
    const pitches = generateVoicing(this.key, {
      voicingType: 'close',
      chord: numeral,
      octave,
    });

    const now = Tone.now();
    for (const pitch of pitches) {
      const freq = Tone.Frequency(pitch, 'midi').toFrequency();
      this.previewSynth.triggerAttackRelease(freq, 0.5, now, 0.6);
    }
  }

  private insertChord(numeral: RomanNumeral): void {
    if (!this.selectedTrackId) return;

    const octave = parseInt(this.octaveSelect.value, 10);
    const duration = parseInt(this.durationSelect.value, 10);
    const beat = parseFloat(this.beatInput.value) || this.playheadBeat;

    const pitches = generateVoicing(this.key, {
      voicingType: 'close',
      chord: numeral,
      octave,
    });

    const notes = pitches.map(pitch => ({
      pitch,
      startBeat: beat,
      duration,
      velocity: 80,
    }));

    this.send({
      type: 'add_notes',
      trackId: this.selectedTrackId,
      notes,
    });

    // Advance beat input for next insertion
    this.beatInput.value = String(beat + duration);
  }
}
