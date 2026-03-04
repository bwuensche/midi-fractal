import type { Composition, ClientMessage } from '../types';

// Display-friendly names (uses 'Bb' instead of 'A#' for musician familiarity)
const NOTE_NAMES_DISPLAY = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];

export class MetadataEditor {
  private container: HTMLElement;
  private send: (msg: ClientMessage) => boolean;

  private titleInput!: HTMLInputElement;
  private tempoInput!: HTMLInputElement;
  private rootSelect!: HTMLSelectElement;
  private modeSelect!: HTMLSelectElement;
  private tsNumInput!: HTMLInputElement;
  private tsDenInput!: HTMLInputElement;

  constructor(container: HTMLElement, send: (msg: ClientMessage) => boolean) {
    this.container = container;
    this.send = send;
    this.build();
  }

  private panelEl!: HTMLElement;

  collapse(): void { this.panelEl.classList.add('collapsed'); }
  expand(): void { this.panelEl.classList.remove('collapsed'); }
  toggle(): void { this.panelEl.classList.toggle('collapsed'); }

  private build(): void {
    this.panelEl = document.createElement('div');
    this.panelEl.className = 'editor-panel';

    const header = document.createElement('div');
    header.className = 'editor-panel-header';
    const title = document.createElement('div');
    title.className = 'editor-panel-title';
    title.innerHTML = '<span class="editor-panel-chevron">\u25BC</span> Metadata';
    header.addEventListener('click', () => this.toggle());
    header.appendChild(title);
    this.panelEl.appendChild(header);

    // Collapsible body
    const body = document.createElement('div');
    body.className = 'editor-panel-body';

    // Title (full width)
    this.titleInput = document.createElement('input');
    this.titleInput.className = 'metadata-title-input';
    this.titleInput.style.width = '100%';
    this.titleInput.style.marginBottom = '10px';
    this.titleInput.placeholder = 'Composition Title';
    this.titleInput.addEventListener('change', () => {
      this.send({ type: 'set_title', title: this.titleInput.value });
    });
    body.appendChild(this.titleInput);

    // Grid
    const grid = document.createElement('div');
    grid.className = 'metadata-grid';

    // Tempo
    const tempoField = this.createField('Tempo (BPM)');
    this.tempoInput = document.createElement('input');
    this.tempoInput.className = 'editor-input';
    this.tempoInput.type = 'number';
    this.tempoInput.min = '20';
    this.tempoInput.max = '300';
    this.tempoInput.addEventListener('change', () => {
      const bpm = Math.max(20, Math.min(300, parseInt(this.tempoInput.value) || 120));
      this.tempoInput.value = String(bpm);
      this.send({ type: 'set_tempo', bpm });
    });
    tempoField.appendChild(this.tempoInput);
    grid.appendChild(tempoField);

    // Key root
    const rootField = this.createField('Key');
    const keyRow = document.createElement('div');
    keyRow.style.display = 'flex';
    keyRow.style.gap = '6px';

    this.rootSelect = document.createElement('select');
    this.rootSelect.className = 'editor-select';
    for (const n of NOTE_NAMES_DISPLAY) {
      const opt = document.createElement('option');
      opt.value = n;
      opt.textContent = n;
      this.rootSelect.appendChild(opt);
    }
    this.rootSelect.addEventListener('change', () => {
      this.send({ type: 'set_key', root: this.rootSelect.value, mode: this.modeSelect.value as 'major' | 'minor' });
    });

    this.modeSelect = document.createElement('select');
    this.modeSelect.className = 'editor-select';
    for (const m of ['major', 'minor']) {
      const opt = document.createElement('option');
      opt.value = m;
      opt.textContent = m;
      this.modeSelect.appendChild(opt);
    }
    this.modeSelect.addEventListener('change', () => {
      this.send({ type: 'set_key', root: this.rootSelect.value, mode: this.modeSelect.value as 'major' | 'minor' });
    });

    keyRow.appendChild(this.rootSelect);
    keyRow.appendChild(this.modeSelect);
    rootField.appendChild(keyRow);
    grid.appendChild(rootField);

    // Time signature
    const tsField = this.createField('Time Signature');
    const tsRow = document.createElement('div');
    tsRow.style.display = 'flex';
    tsRow.style.alignItems = 'center';
    tsRow.style.gap = '4px';

    this.tsNumInput = document.createElement('input');
    this.tsNumInput.className = 'editor-input';
    this.tsNumInput.type = 'number';
    this.tsNumInput.min = '1';
    this.tsNumInput.max = '16';
    this.tsNumInput.style.width = '50px';

    const slash = document.createElement('span');
    slash.textContent = '/';
    slash.style.color = 'rgba(212, 178, 78, 0.55)';

    this.tsDenInput = document.createElement('input');
    this.tsDenInput.className = 'editor-input';
    this.tsDenInput.type = 'number';
    this.tsDenInput.min = '1';
    this.tsDenInput.max = '16';
    this.tsDenInput.style.width = '50px';

    const onTsChange = () => {
      const num = parseInt(this.tsNumInput.value) || 4;
      const den = parseInt(this.tsDenInput.value) || 4;
      this.send({ type: 'set_time_signature', numerator: num, denominator: den });
    };
    this.tsNumInput.addEventListener('change', onTsChange);
    this.tsDenInput.addEventListener('change', onTsChange);

    tsRow.appendChild(this.tsNumInput);
    tsRow.appendChild(slash);
    tsRow.appendChild(this.tsDenInput);
    tsField.appendChild(tsRow);
    grid.appendChild(tsField);

    body.appendChild(grid);
    this.panelEl.appendChild(body);
    this.container.appendChild(this.panelEl);
  }

  private createField(labelText: string): HTMLElement {
    const field = document.createElement('div');
    field.className = 'metadata-field';
    const label = document.createElement('div');
    label.className = 'metadata-label';
    label.textContent = labelText;
    field.appendChild(label);
    return field;
  }

  updateFromComposition(comp: Composition): void {
    // Only update if the element isn't focused (focus guard)
    if (document.activeElement !== this.titleInput) {
      this.titleInput.value = comp.metadata.title;
    }
    if (document.activeElement !== this.tempoInput) {
      this.tempoInput.value = String(comp.metadata.tempo);
    }
    if (document.activeElement !== this.rootSelect) {
      this.rootSelect.value = comp.metadata.key.root;
    }
    if (document.activeElement !== this.modeSelect) {
      this.modeSelect.value = comp.metadata.key.mode;
    }
    if (document.activeElement !== this.tsNumInput) {
      this.tsNumInput.value = String(comp.metadata.timeSignature.numerator);
    }
    if (document.activeElement !== this.tsDenInput) {
      this.tsDenInput.value = String(comp.metadata.timeSignature.denominator);
    }
  }
}
