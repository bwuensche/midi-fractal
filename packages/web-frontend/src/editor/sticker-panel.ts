import * as Tone from 'tone';
import { STICKER_LIBRARY, getStickerCategories, getStickersByCategory } from '../data/sticker-library';
import type { SoundSticker, StickerNote } from '../data/sticker-library';
import type { ClientMessage, KeySignature } from '../types';
import { createHelpIcon } from './editor-styles';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function rootToMidi(root: string, octave: number): number {
  const idx = NOTE_NAMES.indexOf(root.replace('b', ''));
  // Handle flats
  if (root.includes('b')) {
    const flatIdx = NOTE_NAMES.indexOf(root.replace('b', ''));
    return (flatIdx - 1 + 12) % 12 + (octave + 1) * 12;
  }
  return idx + (octave + 1) * 12;
}

/**
 * Sound Sticker Panel (C2)
 * Displays draggable sound stickers organized by category.
 * Stickers can be dropped onto the piano roll to add pre-made phrases.
 */
export class StickerPanel {
  private container: HTMLElement;
  private panelEl: HTMLElement;
  private send: (msg: ClientMessage) => boolean;
  private currentKey: KeySignature = { root: 'C', mode: 'major' };
  private currentTrackId: string | null = null;
  private previewSynth: Tone.PolySynth | null = null;
  private selectedCategory: SoundSticker['category'] = 'melody';

  constructor(container: HTMLElement, send: (msg: ClientMessage) => boolean) {
    this.container = container;
    this.send = send;
    this.injectStyles();

    this.panelEl = document.createElement('div');
    this.panelEl.className = 'editor-panel';

    const header = document.createElement('div');
    header.className = 'editor-panel-header';
    const title = document.createElement('div');
    title.className = 'editor-panel-title';
    title.innerHTML = '<span class="editor-panel-chevron">\u25BC</span> Sound Stickers';
    title.appendChild(createHelpIcon('Pre-made musical phrases. Click to preview, double-click to add.'));
    header.addEventListener('click', () => this.toggle());
    header.appendChild(title);
    this.panelEl.appendChild(header);

    const body = document.createElement('div');
    body.className = 'editor-panel-body';

    // Category tabs
    const tabs = document.createElement('div');
    tabs.className = 'sticker-tabs';
    for (const cat of getStickerCategories()) {
      const tab = document.createElement('button');
      tab.className = 'sticker-tab';
      if (cat === this.selectedCategory) tab.classList.add('sticker-tab-active');
      tab.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
      tab.addEventListener('click', () => {
        this.selectedCategory = cat;
        tabs.querySelectorAll('.sticker-tab').forEach(t => t.classList.remove('sticker-tab-active'));
        tab.classList.add('sticker-tab-active');
        this.renderStickers(grid);
      });
      tabs.appendChild(tab);
    }
    body.appendChild(tabs);

    // Sticker grid
    const grid = document.createElement('div');
    grid.className = 'sticker-grid';
    this.renderStickers(grid);
    body.appendChild(grid);

    this.panelEl.appendChild(body);
    this.container.appendChild(this.panelEl);
    this.panelEl.classList.add('collapsed');
  }

  collapse(): void { this.panelEl.classList.add('collapsed'); }
  expand(): void { this.panelEl.classList.remove('collapsed'); }
  toggle(): void { this.panelEl.classList.toggle('collapsed'); }

  setKey(key: KeySignature): void {
    this.currentKey = key;
  }

  setTrackId(trackId: string | null): void {
    this.currentTrackId = trackId;
  }

  private renderStickers(grid: HTMLElement): void {
    grid.innerHTML = '';
    const stickers = getStickersByCategory(this.selectedCategory);
    for (const sticker of stickers) {
      const el = this.createStickerElement(sticker);
      grid.appendChild(el);
    }
  }

  private createStickerElement(sticker: SoundSticker): HTMLElement {
    const el = document.createElement('div');
    el.className = 'sticker-item';
    el.draggable = true;
    el.style.borderColor = sticker.color + '40';
    el.innerHTML = `
      <span class="sticker-icon" style="color: ${sticker.color}">${sticker.icon}</span>
      <span class="sticker-name">${sticker.name}</span>
    `;

    // Preview on hover
    el.addEventListener('mouseenter', () => {
      el.style.borderColor = sticker.color + '80';
      el.style.background = sticker.color + '10';
    });
    el.addEventListener('mouseleave', () => {
      el.style.borderColor = sticker.color + '40';
      el.style.background = '';
    });

    // Click to preview sound
    el.addEventListener('click', () => this.previewSticker(sticker));

    // Double-click to place at beat 1 of current track
    el.addEventListener('dblclick', () => {
      if (this.currentTrackId) {
        this.placeSticker(sticker, this.currentTrackId, 1);
      }
    });

    // Drag data
    el.addEventListener('dragstart', (e) => {
      e.dataTransfer?.setData('application/x-sticker-id', sticker.id);
      el.classList.add('sticker-dragging');
    });
    el.addEventListener('dragend', () => {
      el.classList.remove('sticker-dragging');
    });

    return el;
  }

  /** Place a sticker on a track at a specific beat */
  placeSticker(sticker: SoundSticker, trackId: string, startBeat: number): void {
    const rootMidi = rootToMidi(this.currentKey.root, 4);
    const notes = sticker.notes.map(n => ({
      pitch: Math.max(0, Math.min(127, rootMidi + n.pitchOffset)),
      startBeat: startBeat + n.beatOffset,
      duration: n.duration,
      velocity: n.velocity,
    }));

    this.send({
      type: 'add_notes',
      trackId,
      notes,
    });
  }

  /** Find a sticker by ID (for drag-drop integration) */
  getStickerById(id: string): SoundSticker | undefined {
    return STICKER_LIBRARY.find(s => s.id === id);
  }

  private previewSticker(sticker: SoundSticker): void {
    if (!this.previewSynth) {
      this.previewSynth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.02, decay: 0.3, sustain: 0.3, release: 0.5 },
        volume: -12,
      }).toDestination();
    }

    const rootMidi = rootToMidi(this.currentKey.root, 4);
    const now = Tone.now();

    for (const n of sticker.notes) {
      const pitch = rootMidi + n.pitchOffset;
      const noteName = NOTE_NAMES[pitch % 12] + (Math.floor(pitch / 12) - 1);
      const time = now + n.beatOffset * 0.2; // faster preview tempo
      const dur = Math.max(0.05, n.duration * 0.2);
      try {
        this.previewSynth.triggerAttackRelease(noteName, dur, time, n.velocity / 127);
      } catch {
        // ignore trigger errors
      }
    }
  }

  private injectStyles(): void {
    if (document.getElementById('sticker-panel-styles')) return;
    const style = document.createElement('style');
    style.id = 'sticker-panel-styles';
    style.textContent = `
      .sticker-tabs {
        display: flex;
        gap: 4px;
        margin-bottom: 8px;
        flex-wrap: wrap;
      }
      .sticker-tab {
        background: rgba(10,14,31,0.4);
        border: 1px solid rgba(196,164,65,0.1);
        border-radius: 12px;
        padding: 3px 10px;
        color: rgba(196,164,65,0.5);
        font-family: 'Cormorant Garamond', serif;
        font-size: 11px;
        cursor: pointer;
        transition: all 0.2s;
      }
      .sticker-tab:hover {
        border-color: rgba(196,164,65,0.3);
        color: rgba(196,164,65,0.8);
      }
      .sticker-tab-active {
        border-color: rgba(196,164,65,0.4) !important;
        background: rgba(196,164,65,0.08) !important;
        color: rgba(196,164,65,1) !important;
      }
      .sticker-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
        gap: 6px;
      }
      .sticker-item {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 6px 8px;
        border: 1px solid rgba(196,164,65,0.1);
        border-radius: 8px;
        cursor: grab;
        transition: all 0.2s;
        user-select: none;
      }
      .sticker-item:active { cursor: grabbing; }
      .sticker-dragging {
        opacity: 0.5;
        transform: scale(0.95);
      }
      .sticker-icon {
        font-size: 16px;
        line-height: 1;
        flex-shrink: 0;
      }
      .sticker-name {
        font-family: 'Cormorant Garamond', serif;
        font-size: 11px;
        color: rgba(196,164,65,0.7);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    `;
    document.head.appendChild(style);
  }
}
