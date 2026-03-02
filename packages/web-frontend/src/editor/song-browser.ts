import type { SavedCompositionInfo } from '../types';

export interface SongBrowserCallbacks {
  onLoad: (name: string) => void;
  onDelete: (name: string) => void;
  onNew: () => void;
  onQuickStart?: () => void;
}

export class SongBrowser {
  private container: HTMLElement;
  private callbacks: SongBrowserCallbacks;
  private list: SavedCompositionInfo[] = [];
  private searchTerm = '';
  private gridEl: HTMLElement;
  private searchInput: HTMLInputElement;
  private panelEl: HTMLElement;

  constructor(container: HTMLElement, callbacks: SongBrowserCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    // Panel wrapper
    this.panelEl = document.createElement('div');
    this.panelEl.className = 'editor-panel';

    const header = document.createElement('div');
    header.className = 'editor-panel-header';
    const title = document.createElement('div');
    title.className = 'editor-panel-title';
    title.innerHTML = '<span class="editor-panel-chevron">\u25BC</span> Compositions';
    header.addEventListener('click', () => this.toggle());
    header.appendChild(title);
    this.panelEl.appendChild(header);

    // Collapsible body
    const body = document.createElement('div');
    body.className = 'editor-panel-body';

    // Search
    this.searchInput = document.createElement('input');
    this.searchInput.className = 'editor-input browser-search';
    this.searchInput.type = 'text';
    this.searchInput.placeholder = 'Search compositions...';
    this.searchInput.addEventListener('input', () => {
      this.searchTerm = this.searchInput.value.toLowerCase();
      this.render();
    });
    body.appendChild(this.searchInput);

    // Grid
    this.gridEl = document.createElement('div');
    this.gridEl.className = 'browser-grid';
    body.appendChild(this.gridEl);

    this.panelEl.appendChild(body);
    this.container.appendChild(this.panelEl);
    this.render();
  }

  collapse(): void {
    this.panelEl.classList.add('collapsed');
  }

  expand(): void {
    this.panelEl.classList.remove('collapsed');
  }

  toggle(): void {
    this.panelEl.classList.toggle('collapsed');
  }

  isCollapsed(): boolean {
    return this.panelEl.classList.contains('collapsed');
  }

  updateList(list: SavedCompositionInfo[]): void {
    this.list = list;
    this.render();
  }

  private render(): void {
    this.gridEl.innerHTML = '';

    // New composition card
    const newCard = document.createElement('div');
    newCard.className = 'browser-card new-card';
    newCard.textContent = '+ New Composition';
    newCard.addEventListener('click', () => this.callbacks.onNew());
    this.gridEl.appendChild(newCard);

    // Surprise Me card
    if (this.callbacks.onQuickStart) {
      const qsCard = document.createElement('div');
      qsCard.className = 'browser-card new-card qs-card';
      qsCard.innerHTML = '<span class="qs-card-icon">\u2728</span> Surprise Me';
      qsCard.addEventListener('click', () => this.callbacks.onQuickStart!());
      this.gridEl.appendChild(qsCard);
    }

    // Filter by search
    const filtered = this.list.filter(c =>
      c.name.toLowerCase().includes(this.searchTerm) ||
      c.title.toLowerCase().includes(this.searchTerm)
    );

    for (const comp of filtered) {
      const card = document.createElement('div');
      card.className = 'browser-card';

      const titleEl = document.createElement('div');
      titleEl.className = 'browser-card-title';
      titleEl.textContent = comp.title || comp.name;
      card.appendChild(titleEl);

      const meta = document.createElement('div');
      meta.className = 'browser-card-meta';
      meta.textContent = `${comp.key.root} ${comp.key.mode} \u00b7 ${comp.tempo} bpm \u00b7 ${comp.trackCount} tracks`;
      card.appendChild(meta);

      const actions = document.createElement('div');
      actions.className = 'browser-card-actions';

      const loadBtn = document.createElement('button');
      loadBtn.className = 'editor-btn small primary';
      loadBtn.textContent = 'Load';
      loadBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.callbacks.onLoad(comp.name);
      });
      actions.appendChild(loadBtn);

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'editor-btn small danger';
      deleteBtn.textContent = 'Delete';
      let confirmTimer: ReturnType<typeof setTimeout> | null = null;
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (deleteBtn.textContent === 'Sure?') {
          this.callbacks.onDelete(comp.name);
          if (confirmTimer) clearTimeout(confirmTimer);
        } else {
          deleteBtn.textContent = 'Sure?';
          confirmTimer = setTimeout(() => {
            deleteBtn.textContent = 'Delete';
            confirmTimer = null;
          }, 3000);
        }
      });
      actions.appendChild(deleteBtn);

      card.appendChild(actions);
      this.gridEl.appendChild(card);
    }
  }
}
