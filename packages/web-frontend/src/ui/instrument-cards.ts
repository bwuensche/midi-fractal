import * as Tone from 'tone';
import type { InstrumentType } from '../types';
import { INSTRUMENT_METADATA } from '../data/instrument-metadata';
import type { InstrumentMeta } from '../data/instrument-metadata';
import { createInstrument, isDrumKit } from '../audio/instruments';

const ALL_INSTRUMENTS: InstrumentType[] = [
  'piano', 'strings', 'bass', 'synth', 'drums',
  'organ', 'bells', 'pluck', 'pad', 'lead',
  'brass', 'woodwind', 'marimba', 'harp',
  'guitar', 'sitar', 'kalimba',
  'cello', 'flute', 'choir', 'subbass', 'wobble',
  'timpani', 'tabla', 'vibraphone', 'clavinet',
  'harpsichord', 'steelpan', 'noise', 'accordion',
  'glockenspiel', 'rain', 'wind', 'ocean',
  'musicbox', 'rhodes', 'supersaw', 'didgeridoo',
];

const CATEGORY_ORDER: InstrumentMeta['category'][] = [
  'keys', 'strings', 'bass', 'synth', 'percussion', 'wind', 'vocal', 'world', 'nature',
];

const CATEGORY_LABELS: Record<InstrumentMeta['category'], string> = {
  keys: 'Keys',
  strings: 'Strings',
  bass: 'Bass',
  synth: 'Synth',
  percussion: 'Percussion',
  wind: 'Wind',
  vocal: 'Vocal',
  world: 'World',
  nature: 'Nature',
};

let stylesInjected = false;

function injectStyles(): void {
  if (stylesInjected) return;
  stylesInjected = true;

  const style = document.createElement('style');
  style.textContent = `
    .icm-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.75);
      backdrop-filter: blur(6px);
      z-index: 10000;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: icm-fade-in 0.2s ease-out;
    }
    @keyframes icm-fade-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .icm-modal {
      background: linear-gradient(145deg, rgba(30, 28, 24, 0.97), rgba(20, 18, 14, 0.98));
      border: 1px solid rgba(212, 178, 78, 0.45);
      border-radius: 16px;
      padding: 28px 32px;
      max-width: 720px;
      max-height: 85vh;
      width: 90vw;
      overflow-y: auto;
      box-shadow: 0 24px 80px rgba(0, 0, 0, 0.6), 0 0 40px rgba(212, 178, 78, 0.08);
      animation: icm-scale-in 0.2s ease-out;
    }
    @keyframes icm-scale-in {
      from { transform: scale(0.95); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
    .icm-modal::-webkit-scrollbar {
      width: 6px;
    }
    .icm-modal::-webkit-scrollbar-track {
      background: transparent;
    }
    .icm-modal::-webkit-scrollbar-thumb {
      background: rgba(212, 178, 78, 0.4);
      border-radius: 3px;
    }
    .icm-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
    }
    .icm-title {
      font-family: 'Georgia', serif;
      font-size: 18px;
      color: rgba(212, 178, 78, 0.95);
      letter-spacing: 1px;
    }
    .icm-close {
      background: none;
      border: 1px solid rgba(212, 178, 78, 0.2);
      color: rgba(212, 178, 78, 0.75);
      font-size: 18px;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s ease;
    }
    .icm-close:hover {
      background: rgba(212, 178, 78, 0.12);
      color: rgba(212, 178, 78, 0.95);
      border-color: rgba(212, 178, 78, 0.55);
    }
    .icm-category-label {
      font-family: 'Georgia', serif;
      font-size: 11px;
      color: rgba(212, 178, 78, 0.65);
      text-transform: uppercase;
      letter-spacing: 2px;
      margin: 16px 0 8px 4px;
    }
    .icm-category-label:first-of-type {
      margin-top: 0;
    }
    .icm-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin-bottom: 8px;
    }
    @media (max-width: 640px) {
      .icm-grid {
        grid-template-columns: repeat(3, 1fr);
      }
    }
    @media (max-width: 480px) {
      .icm-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    .icm-card {
      width: 150px;
      height: 180px;
      background: rgba(40, 36, 28, 0.7);
      border: 1px solid rgba(212, 178, 78, 0.15);
      border-radius: 10px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      transition: all 0.15s ease;
      position: relative;
    }
    .icm-card:hover {
      border-color: rgba(212, 178, 78, 0.5);
      background: rgba(50, 46, 36, 0.8);
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
    }
    .icm-card.icm-selected {
      border-color: rgba(212, 178, 78, 0.8);
      background: rgba(60, 54, 38, 0.85);
      box-shadow: 0 0 20px rgba(212, 178, 78, 0.15);
    }
    .icm-card-header {
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      position: relative;
      overflow: hidden;
    }
    .icm-card-header::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.15), transparent);
    }
    .icm-card-name {
      font-family: 'Georgia', serif;
      font-size: 13px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.95);
      letter-spacing: 0.5px;
      text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
    }
    .icm-card-body {
      flex: 1;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .icm-badge {
      display: inline-block;
      font-size: 9px;
      font-family: system-ui, sans-serif;
      text-transform: uppercase;
      letter-spacing: 1.2px;
      padding: 2px 7px;
      border-radius: 4px;
      background: rgba(212, 178, 78, 0.15);
      color: rgba(212, 178, 78, 0.8);
      border: 1px solid rgba(212, 178, 78, 0.18);
      align-self: flex-start;
    }
    .icm-desc {
      font-size: 11px;
      line-height: 1.4;
      color: rgba(255, 255, 255, 0.5);
      font-family: system-ui, sans-serif;
      flex: 1;
    }
    .icm-card-footer {
      padding: 0 12px 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .icm-particle-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      opacity: 0.6;
    }
    .icm-preview-btn {
      background: rgba(212, 178, 78, 0.12);
      border: 1px solid rgba(212, 178, 78, 0.2);
      color: rgba(212, 178, 78, 0.8);
      font-size: 10px;
      font-family: system-ui, sans-serif;
      padding: 3px 10px;
      border-radius: 5px;
      cursor: pointer;
      transition: all 0.15s ease;
      letter-spacing: 0.5px;
    }
    .icm-preview-btn:hover {
      background: rgba(212, 178, 78, 0.2);
      color: rgba(212, 178, 78, 0.95);
      border-color: rgba(212, 178, 78, 0.55);
    }
    .icm-preview-btn.icm-playing {
      background: rgba(212, 178, 78, 0.4);
      color: rgba(212, 178, 78, 1);
      border-color: rgba(212, 178, 78, 0.65);
    }
    .icm-selected-indicator {
      position: absolute;
      top: 6px;
      right: 6px;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: rgba(212, 178, 78, 0.95);
      box-shadow: 0 0 8px rgba(212, 178, 78, 0.5);
      display: none;
    }
    .icm-selected .icm-selected-indicator {
      display: block;
    }
  `;
  document.head.appendChild(style);
}

export class InstrumentCardModal {
  private overlay: HTMLDivElement | null = null;
  private resolve: ((value: InstrumentType | null) => void) | null = null;
  private selectedInstrument: InstrumentType | null = null;
  private cards: Map<InstrumentType, HTMLDivElement> = new Map();
  private activePreviewSynth: Tone.PolySynth | null = null;
  private activePreviewInstrument: { dispose: () => void } | null = null;
  private activePreviewTimeout: ReturnType<typeof setTimeout> | null = null;

  show(currentInstrument: InstrumentType): Promise<InstrumentType | null> {
    injectStyles();

    return new Promise<InstrumentType | null>((resolve) => {
      this.resolve = resolve;
      this.selectedInstrument = currentInstrument;
      this.cards.clear();
      this.build(currentInstrument);
    });
  }

  private build(currentInstrument: InstrumentType): void {
    // Overlay
    this.overlay = document.createElement('div');
    this.overlay.className = 'icm-overlay';
    this.overlay.addEventListener('mousedown', (e) => {
      if (e.target === this.overlay) this.close(null);
    });

    // Modal container
    const modal = document.createElement('div');
    modal.className = 'icm-modal';

    // Header
    const header = document.createElement('div');
    header.className = 'icm-header';

    const title = document.createElement('div');
    title.className = 'icm-title';
    title.textContent = 'Choose Instrument';
    header.appendChild(title);

    const closeBtn = document.createElement('button');
    closeBtn.className = 'icm-close';
    closeBtn.innerHTML = '&#10005;';
    closeBtn.title = 'Close';
    closeBtn.addEventListener('click', () => this.close(null));
    header.appendChild(closeBtn);

    modal.appendChild(header);

    // Group instruments by category
    const grouped = new Map<InstrumentMeta['category'], InstrumentType[]>();
    for (const cat of CATEGORY_ORDER) {
      grouped.set(cat, []);
    }
    for (const inst of ALL_INSTRUMENTS) {
      const meta = INSTRUMENT_METADATA[inst];
      const list = grouped.get(meta.category);
      if (list) list.push(inst);
    }

    // Build category sections
    for (const cat of CATEGORY_ORDER) {
      const instruments = grouped.get(cat);
      if (!instruments || instruments.length === 0) continue;

      const label = document.createElement('div');
      label.className = 'icm-category-label';
      label.textContent = CATEGORY_LABELS[cat];
      modal.appendChild(label);

      const grid = document.createElement('div');
      grid.className = 'icm-grid';

      for (const inst of instruments) {
        const card = this.buildCard(inst, inst === currentInstrument);
        grid.appendChild(card);
        this.cards.set(inst, card);
      }

      modal.appendChild(grid);
    }

    this.overlay.appendChild(modal);
    document.body.appendChild(this.overlay);

    // Keyboard support
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        document.removeEventListener('keydown', onKey);
        this.close(null);
      } else if (e.key === 'Enter' && this.selectedInstrument) {
        document.removeEventListener('keydown', onKey);
        this.close(this.selectedInstrument);
      }
    };
    document.addEventListener('keydown', onKey);
  }

  private buildCard(inst: InstrumentType, isSelected: boolean): HTMLDivElement {
    const meta = INSTRUMENT_METADATA[inst];

    const card = document.createElement('div');
    card.className = 'icm-card' + (isSelected ? ' icm-selected' : '');

    // Selected indicator dot
    const indicator = document.createElement('div');
    indicator.className = 'icm-selected-indicator';
    card.appendChild(indicator);

    // Color header bar
    const headerBar = document.createElement('div');
    headerBar.className = 'icm-card-header';
    headerBar.style.background = `linear-gradient(135deg, ${meta.color}cc, ${meta.color}88)`;

    const nameEl = document.createElement('div');
    nameEl.className = 'icm-card-name';
    nameEl.textContent = meta.name;
    headerBar.appendChild(nameEl);
    card.appendChild(headerBar);

    // Body
    const body = document.createElement('div');
    body.className = 'icm-card-body';

    const badge = document.createElement('span');
    badge.className = 'icm-badge';
    badge.textContent = CATEGORY_LABELS[meta.category];
    body.appendChild(badge);

    const desc = document.createElement('div');
    desc.className = 'icm-desc';
    desc.textContent = meta.description;
    body.appendChild(desc);

    card.appendChild(body);

    // Footer with particle dot and preview button
    const footer = document.createElement('div');
    footer.className = 'icm-card-footer';

    const dot = document.createElement('div');
    dot.className = 'icm-particle-dot';
    dot.style.background = meta.color;
    dot.title = meta.particleShape;
    footer.appendChild(dot);

    const previewBtn = document.createElement('button');
    previewBtn.className = 'icm-preview-btn';
    previewBtn.textContent = 'Preview';
    previewBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.playPreview(inst, previewBtn);
    });
    footer.appendChild(previewBtn);

    card.appendChild(footer);

    // Click to select
    card.addEventListener('click', () => {
      this.selectCard(inst);
    });

    // Double-click to select and close
    card.addEventListener('dblclick', () => {
      this.selectCard(inst);
      this.close(inst);
    });

    return card;
  }

  private selectCard(inst: InstrumentType): void {
    // Deselect previous
    if (this.selectedInstrument) {
      const prev = this.cards.get(this.selectedInstrument);
      if (prev) prev.classList.remove('icm-selected');
    }

    // Select new
    this.selectedInstrument = inst;
    const card = this.cards.get(inst);
    if (card) card.classList.add('icm-selected');
  }

  private async playPreview(inst: InstrumentType, btn: HTMLButtonElement): Promise<void> {
    // Stop any running preview
    this.stopPreview();

    const meta = INSTRUMENT_METADATA[inst];
    btn.classList.add('icm-playing');
    btn.textContent = 'Playing';

    try {
      await Tone.start();
      const instrument = createInstrument(inst);

      if (isDrumKit(instrument)) {
        // Connect all three components
        instrument.membrane.toDestination();
        instrument.noise.toDestination();
        instrument.metal.toDestination();
        instrument.membrane.volume.value = -12;
        instrument.noise.volume.value = -15;
        instrument.metal.volume.value = -18;

        this.activePreviewInstrument = {
          dispose: () => {
            try { instrument.membrane.dispose(); } catch {}
            try { instrument.noise.dispose(); } catch {}
            try { instrument.metal.dispose(); } catch {}
          }
        };

        const now = Tone.now();
        // Quick drum pattern
        instrument.membrane.triggerAttackRelease('C2', '8n', now);
        instrument.metal.triggerAttackRelease('C4', '16n', now + 0.25);
        instrument.noise.triggerAttackRelease('8n', now + 0.5);
        instrument.metal.triggerAttackRelease('C4', '16n', now + 0.75);
        instrument.membrane.triggerAttackRelease('C2', '8n', now + 1.0);
        instrument.noise.triggerAttackRelease('8n', now + 1.0);

        this.activePreviewTimeout = setTimeout(() => {
          this.stopPreview();
          btn.classList.remove('icm-playing');
          btn.textContent = 'Preview';
        }, 2000);

      } else if (instrument instanceof Tone.PluckSynth) {
        (instrument as Tone.PluckSynth).toDestination();
        (instrument as Tone.PluckSynth).volume.value = -12;
        this.activePreviewInstrument = instrument;

        const now = Tone.now();
        let offset = 0;
        for (let i = 0; i < meta.previewNotes.length; i++) {
          const freq = Tone.Frequency(meta.previewNotes[i], 'midi').toFrequency();
          (instrument as Tone.PluckSynth).triggerAttack(freq, now + offset);
          offset += meta.previewDurations[i];
        }

        const totalDuration = meta.previewDurations.reduce((a, b) => a + b, 0);
        this.activePreviewTimeout = setTimeout(() => {
          this.stopPreview();
          btn.classList.remove('icm-playing');
          btn.textContent = 'Preview';
        }, (totalDuration + 0.5) * 1000);

      } else if (instrument instanceof Tone.MonoSynth) {
        (instrument as Tone.MonoSynth).toDestination();
        (instrument as Tone.MonoSynth).volume.value = -12;
        this.activePreviewInstrument = instrument;

        const now = Tone.now();
        let offset = 0;
        for (let i = 0; i < meta.previewNotes.length; i++) {
          const freq = Tone.Frequency(meta.previewNotes[i], 'midi').toFrequency();
          const dur = meta.previewDurations[i];
          (instrument as Tone.MonoSynth).triggerAttackRelease(freq, dur * 0.9, now + offset, 0.6);
          offset += dur;
        }

        const totalDuration = meta.previewDurations.reduce((a, b) => a + b, 0);
        this.activePreviewTimeout = setTimeout(() => {
          this.stopPreview();
          btn.classList.remove('icm-playing');
          btn.textContent = 'Preview';
        }, (totalDuration + 0.5) * 1000);

      } else {
        // PolySynth
        const synth = instrument as Tone.PolySynth;
        synth.toDestination();
        synth.volume.value = -12;
        this.activePreviewInstrument = synth;

        const now = Tone.now();
        let offset = 0;
        for (let i = 0; i < meta.previewNotes.length; i++) {
          const freq = Tone.Frequency(meta.previewNotes[i], 'midi').toFrequency();
          const dur = meta.previewDurations[i];
          synth.triggerAttackRelease(freq, dur * 0.9, now + offset, 0.6);
          offset += dur;
        }

        const totalDuration = meta.previewDurations.reduce((a, b) => a + b, 0);
        this.activePreviewTimeout = setTimeout(() => {
          this.stopPreview();
          btn.classList.remove('icm-playing');
          btn.textContent = 'Preview';
        }, (totalDuration + 0.5) * 1000);
      }
    } catch {
      btn.classList.remove('icm-playing');
      btn.textContent = 'Preview';
    }
  }

  private stopPreview(): void {
    if (this.activePreviewTimeout) {
      clearTimeout(this.activePreviewTimeout);
      this.activePreviewTimeout = null;
    }
    if (this.activePreviewSynth) {
      try {
        this.activePreviewSynth.releaseAll();
        this.activePreviewSynth.dispose();
      } catch {}
      this.activePreviewSynth = null;
    }
    if (this.activePreviewInstrument) {
      try {
        this.activePreviewInstrument.dispose();
      } catch {}
      this.activePreviewInstrument = null;
    }
  }

  private close(result: InstrumentType | null): void {
    this.stopPreview();

    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }

    if (this.resolve) {
      this.resolve(result);
      this.resolve = null;
    }
  }
}
