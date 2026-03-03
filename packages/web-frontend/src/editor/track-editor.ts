import type { Composition, InstrumentType, Track, ClientMessage } from '../types';

const INSTRUMENTS: InstrumentType[] = [
  'piano', 'strings', 'bass', 'synth', 'drums',
  'organ', 'bells', 'pluck', 'pad', 'lead',
  'brass', 'woodwind', 'marimba', 'harp',
  'guitar', 'sitar', 'kalimba',
  'cello', 'flute', 'choir', 'subbass', 'wobble',
];

export const INSTRUMENT_COLORS: Record<InstrumentType, string> = {
  piano: '#c4a441',
  strings: '#8b5cf6',
  bass: '#3b82f6',
  synth: '#06b6d4',
  drums: '#ef4444',
  organ: '#f59e0b',
  bells: '#a3e635',
  pluck: '#22d3ee',
  pad: '#a855f7',
  lead: '#facc15',
  brass: '#f97316',
  woodwind: '#34d399',
  marimba: '#fb923c',
  harp: '#e879f9',
  guitar: '#84cc16',
  sitar: '#d97706',
  kalimba: '#2dd4bf',
  cello: '#7c3aed',
  flute: '#67e8f9',
  choir: '#f9a8d4',
  subbass: '#4338ca',
  wobble: '#4ade80',
};

export class TrackEditor {
  private container: HTMLElement;
  private send: (msg: ClientMessage) => boolean;
  private listEl: HTMLElement;
  private panelEl: HTMLElement;
  private selectedTrackId: string | null = null;
  private trackSelectListeners: ((trackId: string | null) => void)[] = [];
  private soloChangeListeners: ((soloIds: Set<string>) => void)[] = [];
  private sidechainChangeListeners: ((targetTrackId: string, sourceTrackId: string | null) => void)[] = [];
  private soloedTracks = new Set<string>();
  private tracks: Track[] = [];
  private pendingSelectNew = false;

  constructor(container: HTMLElement, send: (msg: ClientMessage) => boolean) {
    this.container = container;
    this.send = send;

    this.panelEl = document.createElement('div');
    this.panelEl.className = 'editor-panel';

    const header = document.createElement('div');
    header.className = 'editor-panel-header';
    const title = document.createElement('div');
    title.className = 'editor-panel-title';
    title.innerHTML = '<span class="editor-panel-chevron">\u25BC</span> Tracks';
    header.addEventListener('click', () => this.toggle());

    const headerActions = document.createElement('div');
    headerActions.className = 'editor-panel-header-actions';
    const addBtn = document.createElement('button');
    addBtn.className = 'editor-btn small primary';
    addBtn.textContent = '+ Add Track';
    addBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.showAddForm();
    });
    headerActions.appendChild(addBtn);

    header.appendChild(title);
    header.appendChild(headerActions);
    this.panelEl.appendChild(header);

    // Collapsible body
    const body = document.createElement('div');
    body.className = 'editor-panel-body';

    this.listEl = document.createElement('div');
    this.listEl.className = 'track-list';
    body.appendChild(this.listEl);

    this.panelEl.appendChild(body);
    this.container.appendChild(this.panelEl);
  }

  collapse(): void { this.panelEl.classList.add('collapsed'); }
  expand(): void { this.panelEl.classList.remove('collapsed'); }
  toggle(): void { this.panelEl.classList.toggle('collapsed'); }

  onTrackSelect(cb: (trackId: string | null) => void): void {
    this.trackSelectListeners.push(cb);
  }

  onSoloChange(cb: (soloIds: Set<string>) => void): void {
    this.soloChangeListeners.push(cb);
  }

  onSidechainChange(cb: (targetTrackId: string, sourceTrackId: string | null) => void): void {
    this.sidechainChangeListeners.push(cb);
  }

  getSoloedTracks(): Set<string> {
    return this.soloedTracks;
  }

  getSelectedTrackId(): string | null {
    return this.selectedTrackId;
  }

  updateFromComposition(comp: Composition): void {
    const oldIds = new Set(this.tracks.map(t => t.id));
    this.tracks = comp.tracks;

    // Auto-select newly created track
    if (this.pendingSelectNew) {
      const newTrack = comp.tracks.find(t => !oldIds.has(t.id));
      if (newTrack) {
        this.pendingSelectNew = false;
        this.selectedTrackId = newTrack.id;
        this.trackSelectListeners.forEach(cb => cb(newTrack.id));
      }
    }

    // Prune stale solo IDs for deleted tracks
    const trackIds = new Set(comp.tracks.map(t => t.id));
    let prunedSolo = false;
    for (const id of this.soloedTracks) {
      if (!trackIds.has(id)) {
        this.soloedTracks.delete(id);
        prunedSolo = true;
      }
    }
    if (prunedSolo) {
      this.soloChangeListeners.forEach(cb => cb(this.soloedTracks));
    }
    this.render();
  }

  private render(): void {
    this.listEl.innerHTML = '';

    if (this.tracks.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'text-align: center; padding: 16px; color: rgba(196,164,65,0.3); font-size: 12px;';
      empty.textContent = 'No tracks yet';
      this.listEl.appendChild(empty);
      return;
    }

    for (const track of this.tracks) {
      const item = document.createElement('div');
      item.className = 'track-item' + (track.id === this.selectedTrackId ? ' selected' : '');
      item.addEventListener('click', () => {
        this.selectedTrackId = track.id === this.selectedTrackId ? null : track.id;
        this.render();
        this.trackSelectListeners.forEach(cb => cb(this.selectedTrackId));
      });

      // Color bar
      const color = document.createElement('div');
      color.className = 'track-color';
      color.style.background = INSTRUMENT_COLORS[track.instrument] || '#666';
      item.appendChild(color);

      // Info
      const info = document.createElement('div');
      info.className = 'track-info';
      const nameEl = document.createElement('div');
      nameEl.className = 'track-name';
      nameEl.textContent = track.name;
      const meta = document.createElement('div');
      meta.className = 'track-meta';
      meta.textContent = track.instrument;
      info.appendChild(nameEl);
      info.appendChild(meta);
      item.appendChild(info);

      // Note count badge
      const badge = document.createElement('span');
      badge.className = 'note-badge';
      badge.textContent = `${track.notes.length} notes`;
      item.appendChild(badge);

      // Actions
      const actions = document.createElement('div');
      actions.className = 'track-actions';

      // Instrument select
      const instSelect = document.createElement('select');
      instSelect.className = 'editor-select';
      instSelect.style.fontSize = '10px';
      instSelect.style.padding = '2px 4px';
      for (const inst of INSTRUMENTS) {
        const opt = document.createElement('option');
        opt.value = inst;
        opt.textContent = inst;
        if (inst === track.instrument) opt.selected = true;
        instSelect.appendChild(opt);
      }
      instSelect.addEventListener('click', (e) => e.stopPropagation());
      instSelect.addEventListener('change', (e) => {
        e.stopPropagation();
        this.send({ type: 'change_instrument', trackId: track.id, instrument: instSelect.value as InstrumentType });
      });
      actions.appendChild(instSelect);

      // Sidechain source select (duck this track when source plays)
      const otherTracks = this.tracks.filter(t => t.id !== track.id);
      if (otherTracks.length > 0) {
        const scSelect = document.createElement('select');
        scSelect.className = 'editor-select';
        scSelect.style.fontSize = '10px';
        scSelect.style.padding = '2px 4px';
        scSelect.style.maxWidth = '60px';
        scSelect.title = 'Sidechain source (ducks this track)';
        const noneOpt = document.createElement('option');
        noneOpt.value = '';
        noneOpt.textContent = 'SC:Off';
        scSelect.appendChild(noneOpt);
        for (const ot of otherTracks) {
          const opt = document.createElement('option');
          opt.value = ot.id;
          opt.textContent = `SC:${ot.name.substring(0, 6)}`;
          if (track.sidechainSource === ot.id) opt.selected = true;
          scSelect.appendChild(opt);
        }
        scSelect.addEventListener('click', (e) => e.stopPropagation());
        scSelect.addEventListener('change', (e) => {
          e.stopPropagation();
          const sourceId = scSelect.value || null;
          this.sidechainChangeListeners.forEach(cb => cb(track.id, sourceId));
        });
        actions.appendChild(scSelect);
      }

      // Solo toggle
      const isSoloed = this.soloedTracks.has(track.id);
      const soloBtn = document.createElement('button');
      soloBtn.className = 'editor-btn small';
      soloBtn.textContent = 'S';
      soloBtn.style.opacity = isSoloed ? '1' : '0.4';
      soloBtn.style.color = isSoloed ? 'rgba(218,165,32,0.95)' : '';
      soloBtn.style.fontWeight = isSoloed ? '700' : '';
      soloBtn.title = isSoloed ? 'Unsolo' : 'Solo';
      soloBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.soloedTracks.has(track.id)) {
          this.soloedTracks.delete(track.id);
        } else {
          this.soloedTracks.add(track.id);
        }
        this.soloChangeListeners.forEach(cb => cb(this.soloedTracks));
        this.render();
      });
      actions.appendChild(soloBtn);

      // Mute toggle
      const muteBtn = document.createElement('button');
      muteBtn.className = 'editor-btn small';
      muteBtn.textContent = track.muted ? 'M✕' : 'M';
      muteBtn.style.opacity = track.muted ? '1' : '0.4';
      muteBtn.style.color = track.muted ? 'rgba(200,60,60,0.9)' : '';
      muteBtn.title = track.muted ? 'Unmute' : 'Mute';
      muteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.send({ type: 'mute_track', trackId: track.id, muted: !track.muted });
      });
      actions.appendChild(muteBtn);

      // Clear button
      const clearBtn = document.createElement('button');
      clearBtn.className = 'editor-btn small';
      clearBtn.textContent = 'Clear';
      clearBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.send({ type: 'clear_track', trackId: track.id });
      });
      actions.appendChild(clearBtn);

      // Delete button
      const delBtn = document.createElement('button');
      delBtn.className = 'editor-btn small danger';
      delBtn.textContent = 'Del';
      let confirmTimer: ReturnType<typeof setTimeout> | null = null;
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (delBtn.textContent === 'Sure?') {
          this.send({ type: 'delete_track', trackId: track.id });
          if (track.id === this.selectedTrackId) {
            this.selectedTrackId = null;
            this.trackSelectListeners.forEach(cb => cb(null));
          }
          if (confirmTimer) clearTimeout(confirmTimer);
        } else {
          delBtn.textContent = 'Sure?';
          confirmTimer = setTimeout(() => {
            delBtn.textContent = 'Del';
            confirmTimer = null;
          }, 3000);
        }
      });
      actions.appendChild(delBtn);

      item.appendChild(actions);
      this.listEl.appendChild(item);
    }
  }

  private showAddForm(): void {
    // Check if form already exists
    if (this.listEl.querySelector('.add-track-form')) return;

    const form = document.createElement('div');
    form.className = 'track-item add-track-form';
    form.style.flexDirection = 'column';
    form.style.alignItems = 'stretch';
    form.style.gap = '8px';
    form.style.padding = '10px';
    form.style.borderColor = 'rgba(196,164,65,0.2)';

    const row = document.createElement('div');
    row.style.display = 'flex';
    row.style.gap = '6px';

    const nameInput = document.createElement('input');
    nameInput.className = 'editor-input';
    nameInput.placeholder = 'Track name';
    nameInput.style.flex = '1';
    row.appendChild(nameInput);

    const instSelect = document.createElement('select');
    instSelect.className = 'editor-select';
    for (const inst of INSTRUMENTS) {
      const opt = document.createElement('option');
      opt.value = inst;
      opt.textContent = inst;
      instSelect.appendChild(opt);
    }
    row.appendChild(instSelect);

    form.appendChild(row);

    const btnRow = document.createElement('div');
    btnRow.style.display = 'flex';
    btnRow.style.gap = '6px';
    btnRow.style.justifyContent = 'flex-end';

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'editor-btn small';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', () => form.remove());
    btnRow.appendChild(cancelBtn);

    const createBtn = document.createElement('button');
    createBtn.className = 'editor-btn small primary';
    createBtn.textContent = 'Create';
    createBtn.addEventListener('click', () => {
      const name = nameInput.value.trim() || `Track ${this.tracks.length + 1}`;
      const sent = this.send({ type: 'create_track', name, instrument: instSelect.value as InstrumentType });
      if (sent) {
        this.pendingSelectNew = true;
        form.remove();
      } else {
        let errEl = form.querySelector('.add-track-error') as HTMLElement;
        if (!errEl) {
          errEl = document.createElement('div');
          errEl.className = 'add-track-error';
          errEl.style.cssText = 'color: #ef4444; font-size: 11px; text-align: center; margin-top: 4px;';
          form.appendChild(errEl);
        }
        errEl.textContent = 'Not connected to server. Check that the MCP server is running.';
      }
    });
    btnRow.appendChild(createBtn);

    nameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') createBtn.click();
      if (e.key === 'Escape') form.remove();
    });

    form.appendChild(btnRow);
    this.listEl.insertBefore(form, this.listEl.firstChild);
    nameInput.focus();
  }
}
