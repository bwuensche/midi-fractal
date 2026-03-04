import type { InstrumentType } from '../types';

/** Genre definition with display info and instrument preview */
interface GenreDef {
  id: string;
  label: string;
  emoji: string;
  instruments: InstrumentType[];
}

const GENRES: GenreDef[] = [
  { id: 'jazz',       label: 'Jazz',       emoji: '\u{1F3B7}', instruments: ['piano', 'bass', 'drums', 'woodwind'] },
  { id: 'electronic', label: 'Electronic', emoji: '\u{1F3B9}', instruments: ['synth', 'drums', 'bass', 'pad'] },
  { id: 'ambient',    label: 'Ambient',    emoji: '\u{1F30A}', instruments: ['pad', 'strings', 'bells', 'flute'] },
  { id: 'rock',       label: 'Rock',       emoji: '\u{1F3B8}', instruments: ['guitar', 'bass', 'drums', 'lead'] },
  { id: 'classical',  label: 'Classical',  emoji: '\u{1F3BB}', instruments: ['piano', 'strings', 'cello', 'flute'] },
  { id: 'hip-hop',    label: 'Hip-Hop',    emoji: '\u{1F399}\u{FE0F}', instruments: ['drums', 'bass', 'synth', 'lead'] },
  { id: 'world',      label: 'World',      emoji: '\u{1F30D}', instruments: ['sitar', 'tabla', 'kalimba', 'pad'] },
];

/** Instrument color palette (matches step-sequencer.ts) */
const INSTRUMENT_COLORS: Partial<Record<InstrumentType, string>> = {
  piano: '#d4b24e', strings: '#8b5cf6', bass: '#3b82f6', synth: '#06b6d4',
  drums: '#ef4444', bells: '#a3e635', pad: '#a855f7', lead: '#facc15',
  woodwind: '#34d399', guitar: '#84cc16', sitar: '#d97706', kalimba: '#2dd4bf',
  cello: '#7c3aed', flute: '#67e8f9', tabla: '#fb923c',
};

export type GenreSelectCallback = (genreId: string) => void;

/**
 * Renders a genre selection grid overlay on top of the fractal canvas.
 * Shows 7 genre tiles + 1 "Blank Canvas" option.
 */
export class GenrePicker {
  private container: HTMLElement;
  private onSelect: GenreSelectCallback;

  constructor(container: HTMLElement, onSelect: GenreSelectCallback) {
    this.container = container;
    this.onSelect = onSelect;
  }

  render(): HTMLElement {
    const wrapper = document.createElement('div');
    wrapper.className = 'genre-picker';

    const heading = document.createElement('div');
    heading.className = 'genre-picker-heading';
    heading.textContent = 'Choose a Genre';
    wrapper.appendChild(heading);

    const subtitle = document.createElement('div');
    subtitle.className = 'genre-picker-subtitle';
    subtitle.textContent = 'Pick a style to start making music instantly';
    wrapper.appendChild(subtitle);

    const grid = document.createElement('div');
    grid.className = 'genre-picker-grid';

    for (const genre of GENRES) {
      const tile = this.createTile(genre);
      grid.appendChild(tile);
    }

    // Blank canvas tile
    const blankTile = document.createElement('button');
    blankTile.className = 'genre-tile genre-tile-blank';
    blankTile.innerHTML = `
      <div class="genre-tile-emoji">+</div>
      <div class="genre-tile-label">Blank Canvas</div>
    `;
    blankTile.addEventListener('click', () => this.onSelect('blank'));
    grid.appendChild(blankTile);

    wrapper.appendChild(grid);
    return wrapper;
  }

  private createTile(genre: GenreDef): HTMLElement {
    const tile = document.createElement('button');
    tile.className = 'genre-tile';

    const emoji = document.createElement('div');
    emoji.className = 'genre-tile-emoji';
    emoji.textContent = genre.emoji;
    tile.appendChild(emoji);

    const label = document.createElement('div');
    label.className = 'genre-tile-label';
    label.textContent = genre.label;
    tile.appendChild(label);

    // Instrument preview dots
    const dots = document.createElement('div');
    dots.className = 'genre-tile-dots';
    for (const inst of genre.instruments) {
      const dot = document.createElement('span');
      dot.className = 'genre-tile-dot';
      dot.style.background = INSTRUMENT_COLORS[inst] ?? '#d4b24e';
      dot.title = inst;
      dots.appendChild(dot);
    }
    tile.appendChild(dots);

    // Instrument names text
    const instNames = document.createElement('div');
    instNames.className = 'genre-tile-instruments';
    instNames.textContent = genre.instruments.join(', ');
    tile.appendChild(instNames);

    tile.addEventListener('click', () => this.onSelect(genre.id));
    return tile;
  }
}
