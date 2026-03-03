import {
  suggestArrangement, generateDrumPattern, generateBassLine,
  generateMelody, generateTexture, resolveRomanNumeral, getChordPitches,
} from '@midi-fractal/shared';
import type {
  InstrumentType, KeySignature, HarmonicEvent, VisualizationType, DrumGenre,
} from '@midi-fractal/shared';
import type { ClientMessage, Composition } from '../types';
import type { StateManager } from '../state';
import { attachRipple } from '../ui/ripple';

const GENRES = ['Jazz', 'Electronic', 'Ambient', 'Rock', 'Classical', 'Hip-Hop', 'World'];
const MOODS = ['Calm', 'Neutral', 'Energetic'];
const DURATION_OPTIONS = [
  { label: 'Short', beats: 32 },
  { label: 'Medium', beats: 64 },
  { label: 'Long', beats: 128 },
  { label: 'Epic', beats: 192 },
];

const TEXTURE_INSTRUMENTS: InstrumentType[] = ['pad', 'strings', 'organ', 'choir'];
const BASS_INSTRUMENTS: InstrumentType[] = ['bass', 'subbass'];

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

export class QuickStart {
  private overlay: HTMLElement;
  private send: (msg: ClientMessage) => boolean;
  private state: StateManager;
  private onComplete: () => void;

  private selectedGenre = 'Jazz';
  private selectedMood = 'Neutral';
  private selectedDuration = 64;

  private genreBtns: HTMLButtonElement[] = [];
  private moodBtns: HTMLButtonElement[] = [];
  private durationBtns: HTMLButtonElement[] = [];
  private createBtn!: HTMLButtonElement;
  private statusEl!: HTMLElement;

  constructor(
    send: (msg: ClientMessage) => boolean,
    state: StateManager,
    onComplete: () => void,
  ) {
    this.send = send;
    this.state = state;
    this.onComplete = onComplete;

    // Modal overlay
    this.overlay = document.createElement('div');
    this.overlay.className = 'qs-overlay';
    this.overlay.style.display = 'none';
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });

    const modal = document.createElement('div');
    modal.className = 'qs-modal';

    // Title
    const title = document.createElement('div');
    title.className = 'qs-title';
    title.textContent = 'Quick Start';
    modal.appendChild(title);

    const subtitle = document.createElement('div');
    subtitle.className = 'qs-subtitle';
    subtitle.textContent = 'Generate a full composition with one click';
    modal.appendChild(subtitle);

    // Genre section
    modal.appendChild(this.buildSection('Genre', GENRES, 'genre'));

    // Mood section
    modal.appendChild(this.buildSection('Mood', MOODS, 'mood'));

    // Duration section
    modal.appendChild(this.buildSection(
      'Duration',
      DURATION_OPTIONS.map(d => `${d.label} (${d.beats})`),
      'duration',
    ));

    // Status
    this.statusEl = document.createElement('div');
    this.statusEl.className = 'qs-status';
    modal.appendChild(this.statusEl);

    // Create button
    this.createBtn = document.createElement('button');
    this.createBtn.className = 'editor-btn primary qs-create-btn';
    this.createBtn.textContent = 'Create';
    this.createBtn.addEventListener('click', () => this.create());
    attachRipple(this.createBtn);
    modal.appendChild(this.createBtn);

    // Close button
    const closeBtn = document.createElement('button');
    closeBtn.className = 'qs-close';
    closeBtn.textContent = '\u00D7';
    closeBtn.addEventListener('click', () => this.close());
    modal.appendChild(closeBtn);

    this.overlay.appendChild(modal);
  }

  getElement(): HTMLElement {
    return this.overlay;
  }

  open(): void {
    this.overlay.style.display = 'flex';
    this.statusEl.textContent = '';
    this.createBtn.disabled = false;
    this.createBtn.textContent = 'Create';
  }

  close(): void {
    this.overlay.style.display = 'none';
  }

  private buildSection(label: string, options: string[], group: string): HTMLElement {
    const section = document.createElement('div');
    section.className = 'qs-section';

    const lbl = document.createElement('div');
    lbl.className = 'qs-label';
    lbl.textContent = label;
    section.appendChild(lbl);

    const row = document.createElement('div');
    row.className = 'qs-pill-row';

    const btns: HTMLButtonElement[] = [];
    for (let i = 0; i < options.length; i++) {
      const btn = document.createElement('button');
      btn.className = 'gen-pill large';
      btn.textContent = options[i];
      const isDefault =
        (group === 'genre' && options[i] === this.selectedGenre) ||
        (group === 'mood' && options[i] === this.selectedMood) ||
        (group === 'duration' && i === 1);
      if (isDefault) btn.classList.add('active');

      btn.addEventListener('click', () => {
        btns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (group === 'genre') this.selectedGenre = options[i];
        else if (group === 'mood') this.selectedMood = options[i];
        else if (group === 'duration') this.selectedDuration = DURATION_OPTIONS[i].beats;
      });
      btns.push(btn);
      row.appendChild(btn);
    }

    if (group === 'genre') this.genreBtns = btns;
    else if (group === 'mood') this.moodBtns = btns;
    else if (group === 'duration') this.durationBtns = btns;

    section.appendChild(row);
    return section;
  }

  private async create(): Promise<void> {
    this.createBtn.disabled = true;
    this.createBtn.textContent = 'Creating...';
    this.statusEl.textContent = 'Generating arrangement...';

    try {
      const genre = this.selectedGenre.toLowerCase();
      const arrangement = suggestArrangement(genre, this.selectedDuration, this.selectedMood.toLowerCase());

      // Step 1: New composition + metadata
      this.send({ type: 'new_composition' });
      await this.waitForState();

      this.send({ type: 'set_title', title: `${this.selectedGenre} ${this.selectedMood}` });
      this.send({ type: 'set_tempo', bpm: arrangement.tempo });
      this.send({ type: 'set_key', root: arrangement.key.root, mode: arrangement.key.mode });
      this.send({
        type: 'set_theme',
        themeId: arrangement.theme,
      });
      this.send({
        type: 'set_visualization_mode',
        mode: arrangement.visualizationMode as VisualizationType,
      });

      // Step 2: Add sections
      this.statusEl.textContent = 'Adding sections...';
      for (let i = 0; i < arrangement.sections.length; i++) {
        const s = arrangement.sections[i];
        this.send({
          type: 'add_section',
          section: {
            name: `${s.type.charAt(0).toUpperCase() + s.type.slice(1)} ${i + 1}`,
            type: s.type,
            startBeat: s.startBeat,
            endBeat: s.endBeat,
            energyLevel: s.energy,
          },
        });
      }

      // Step 3: Create tracks and generate notes
      const harmonicRhythm = buildDefaultHarmonicRhythm(arrangement.key, 1, this.selectedDuration);

      for (let i = 0; i < arrangement.instruments.length; i++) {
        const instrument = arrangement.instruments[i];
        this.statusEl.textContent = `Creating ${instrument} track (${i + 1}/${arrangement.instruments.length})...`;

        const trackName = instrument.charAt(0).toUpperCase() + instrument.slice(1);
        this.send({ type: 'create_track', name: trackName, instrument });

        const trackId = await this.waitForTrack(trackName);
        if (!trackId) continue;

        this.statusEl.textContent = `Generating ${instrument} notes...`;
        const notes = this.generateNotesForInstrument(
          instrument, arrangement.key, harmonicRhythm, 1, this.selectedDuration
        );

        // Send notes in batches
        const BATCH = 200;
        for (let j = 0; j < notes.length; j += BATCH) {
          this.send({
            type: 'add_notes',
            trackId,
            notes: notes.slice(j, j + BATCH).map(n => ({
              pitch: n.pitch,
              startBeat: n.startBeat,
              duration: n.duration,
              velocity: n.velocity,
            })),
          });
        }
      }

      this.statusEl.textContent = 'Done!';
      setTimeout(() => {
        this.close();
        this.onComplete();
      }, 500);

    } catch (err) {
      this.statusEl.textContent = `Error: ${err instanceof Error ? err.message : String(err)}`;
      this.createBtn.disabled = false;
      this.createBtn.textContent = 'Retry';
    }
  }

  private generateNotesForInstrument(
    instrument: InstrumentType,
    key: KeySignature,
    harmonicRhythm: HarmonicEvent[],
    startBeat: number,
    beats: number,
  ): { pitch: number; startBeat: number; duration: number; velocity: number }[] {

    if (instrument === 'drums') {
      const genreMap: Record<string, string> = {
        jazz: 'jazz', electronic: 'electronic', ambient: 'bossa-nova',
        rock: 'rock', classical: 'bossa-nova', 'hip-hop': 'hip-hop', world: 'latin',
      };
      return generateDrumPattern({
        genre: (genreMap[this.selectedGenre.toLowerCase()] ?? 'rock') as DrumGenre,
        startBeat,
        beats,
        energy: this.selectedMood === 'Energetic' ? 0.8 : this.selectedMood === 'Calm' ? 0.3 : 0.5,
        swing: this.selectedGenre.toLowerCase() === 'jazz' ? 40 : 0,
        fillFrequency: 0.3,
      });
    }

    if (BASS_INSTRUMENTS.includes(instrument)) {
      return generateBassLine(key, harmonicRhythm, {
        style: 'root-fifth',
        startBeat,
        beats,
        octave: 2,
      });
    }

    if (TEXTURE_INSTRUMENTS.includes(instrument)) {
      return generateTexture(key, harmonicRhythm, {
        type: 'pad-sustain',
        startBeat,
        beats,
        octave: 4,
        density: 0.5,
      });
    }

    // Melodic instruments
    const chordTones = harmonicRhythm.map(h => {
      const resolved = typeof h.chord === 'string'
        ? resolveRomanNumeral(h.chord, key)
        : h.chord;
      return {
        startBeat: h.startBeat,
        pitches: getChordPitches(resolved.root, resolved.quality, 4),
      };
    });

    return generateMelody(key, {
      contour: 'arch',
      startBeat,
      beats,
      rhythmDensity: 'moderate',
      octave: 4,
    }, chordTones);
  }

  private waitForState(): Promise<void> {
    return new Promise(resolve => {
      const listener = () => {
        this.state.removeStateListener(listener);
        resolve();
      };
      this.state.onStateUpdate(listener);
      setTimeout(() => {
        this.state.removeStateListener(listener);
        resolve();
      }, 2000);
    });
  }

  private waitForTrack(name: string): Promise<string> {
    return new Promise(resolve => {
      const listener = (comp: Composition) => {
        const newTrack = comp.tracks.find(t => t.name === name && t.notes.length === 0);
        if (newTrack) {
          this.state.removeStateListener(listener);
          resolve(newTrack.id);
        }
      };
      this.state.onStateUpdate(listener);
      setTimeout(() => {
        this.state.removeStateListener(listener);
        const comp = this.state.getComposition();
        const fallback = comp?.tracks.find(t => t.name === name);
        resolve(fallback?.id || '');
      }, 3000);
    });
  }
}
