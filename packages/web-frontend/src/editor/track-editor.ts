import { toast } from '../ui/toast';
import type { Composition, InstrumentType, Track, ClientMessage } from '../types';
import { LayerBuilder } from './layer-builder';
import { INSTRUMENT_METADATA } from '../data/instrument-metadata';
import { createHelpIcon } from './editor-styles';

const INSTRUMENT_GROUPS: { label: string; category: string }[] = [
  { label: 'Keys', category: 'keys' },
  { label: 'Strings', category: 'strings' },
  { label: 'Bass', category: 'bass' },
  { label: 'Synth', category: 'synth' },
  { label: 'Percussion', category: 'percussion' },
  { label: 'Wind', category: 'wind' },
  { label: 'Vocal', category: 'vocal' },
  { label: 'World', category: 'world' },
  { label: 'Nature', category: 'nature' },
];

const INSTRUMENTS: InstrumentType[] = [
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
  timpani: '#b8860b',
  tabla: '#cd6839',
  vibraphone: '#87ceeb',
  clavinet: '#daa520',
  harpsichord: '#c9b06b',
  steelpan: '#e6d466',
  noise: '#9a9a9e',
  accordion: '#c05a3c',
  glockenspiel: '#b0e0e6',
  rain: '#7a8fa6',
  wind: '#a3b0b8',
  ocean: '#1a6680',
  musicbox: '#d4a860',
  rhodes: '#c88a30',
  supersaw: '#e63399',
  didgeridoo: '#8b4513',
};

export class TrackEditor {
  private container: HTMLElement;
  private send: (msg: ClientMessage) => boolean;
  private listEl: HTMLElement;
  private panelEl: HTMLElement;
  private selectedTrackId: string | null = null;
  private trackSelectCallback: ((trackId: string | null) => void) | null = null;
  private soloChangeCallback: ((soloIds: Set<string>) => void) | null = null;
  private sidechainChangeCallback: ((targetTrackId: string, sourceTrackId: string | null) => void) | null = null;
  private soloedTracks = new Set<string>();
  private tracks: Track[] = [];
  private pendingSelectNew = false;
  private composition: Composition | null = null;
  private layerBuilder: LayerBuilder;

  constructor(container: HTMLElement, send: (msg: ClientMessage) => boolean) {
    this.container = container;
    this.send = send;
    this.layerBuilder = new LayerBuilder(send);

    this.panelEl = document.createElement('div');
    this.panelEl.className = 'editor-panel';

    const header = document.createElement('div');
    header.className = 'editor-panel-header';
    const title = document.createElement('div');
    title.className = 'editor-panel-title';
    title.innerHTML = '<span class="editor-panel-chevron">\u25BC</span> Tracks';
    title.appendChild(createHelpIcon('Each track is one instrument voice. Click a track to edit its notes.'));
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
    this.trackSelectCallback = cb;
  }

  onSoloChange(cb: (soloIds: Set<string>) => void): void {
    this.soloChangeCallback = cb;
  }

  onSidechainChange(cb: (targetTrackId: string, sourceTrackId: string | null) => void): void {
    this.sidechainChangeCallback = cb;
  }

  getSoloedTracks(): Set<string> {
    return this.soloedTracks;
  }

  getSelectedTrackId(): string | null {
    return this.selectedTrackId;
  }

  selectTrack(trackId: string): void {
    this.selectedTrackId = trackId;
    this.trackSelectCallback?.(trackId);
    this.renderList();
  }

  updateFromComposition(comp: Composition): void {
    this.composition = comp;
    this.layerBuilder.setComposition(comp);
    const oldIds = new Set(this.tracks.map(t => t.id));
    this.tracks = comp.tracks;

    // Auto-select newly created track
    if (this.pendingSelectNew) {
      const newTrack = comp.tracks.find(t => !oldIds.has(t.id));
      if (newTrack) {
        this.pendingSelectNew = false;
        this.selectedTrackId = newTrack.id;
        this.trackSelectCallback?.(newTrack.id);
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
      this.soloChangeCallback?.(this.soloedTracks);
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
        this.trackSelectCallback?.(this.selectedTrackId);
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

      // Instrument select (grouped)
      const instSelect = document.createElement('select');
      instSelect.className = 'editor-select';
      instSelect.style.fontSize = '10px';
      instSelect.style.padding = '2px 4px';
      for (const group of INSTRUMENT_GROUPS) {
        const groupInsts = INSTRUMENTS.filter(i => INSTRUMENT_METADATA[i]?.category === group.category);
        if (groupInsts.length === 0) continue;
        const optgroup = document.createElement('optgroup');
        optgroup.label = group.label;
        for (const inst of groupInsts) {
          const opt = document.createElement('option');
          opt.value = inst;
          opt.textContent = INSTRUMENT_METADATA[inst]?.name || inst;
          if (inst === track.instrument) opt.selected = true;
          optgroup.appendChild(opt);
        }
        instSelect.appendChild(optgroup);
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
          this.sidechainChangeCallback?.(track.id, sourceId);
        });
        actions.appendChild(scSelect);
      }

      // Solo toggle
      const isSoloed = this.soloedTracks.has(track.id);
      const soloBtn = document.createElement('button');
      soloBtn.className = 'editor-btn small' + (isSoloed ? ' track-solo-active' : '');
      soloBtn.textContent = 'Solo';
      soloBtn.title = isSoloed ? 'Remove solo from this track' : 'Listen to only this track';
      soloBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.soloedTracks.has(track.id)) {
          this.soloedTracks.delete(track.id);
        } else {
          this.soloedTracks.add(track.id);
        }
        this.soloChangeCallback?.(this.soloedTracks);
        this.render();
      });
      actions.appendChild(soloBtn);

      // Mute toggle
      const muteBtn = document.createElement('button');
      muteBtn.className = 'editor-btn small' + (track.muted ? ' track-mute-active' : '');
      muteBtn.textContent = track.muted ? 'Unmute' : 'Mute';
      muteBtn.title = track.muted ? 'Unmute this track' : 'Silence this track';
      muteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.send({ type: 'mute_track', trackId: track.id, muted: !track.muted });
      });
      actions.appendChild(muteBtn);

      // Clear button
      const clearBtn = document.createElement('button');
      clearBtn.className = 'editor-btn small';
      clearBtn.textContent = 'Clear Notes';
      clearBtn.title = 'Remove all notes from this track';
      clearBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.send({ type: 'clear_track', trackId: track.id });
      });
      actions.appendChild(clearBtn);

      // Delete button
      const delBtn = document.createElement('button');
      delBtn.className = 'editor-btn small danger';
      delBtn.textContent = 'Remove';
      delBtn.title = 'Delete this track entirely';
      let confirmTimer: ReturnType<typeof setTimeout> | null = null;
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (delBtn.textContent === 'Sure?') {
          this.send({ type: 'delete_track', trackId: track.id });
          toast.show('Track deleted', 'info');
          if (track.id === this.selectedTrackId) {
            this.selectedTrackId = null;
            this.trackSelectCallback?.(null);
          }
          if (confirmTimer) clearTimeout(confirmTimer);
        } else {
          delBtn.textContent = 'Sure?';
          confirmTimer = setTimeout(() => {
            delBtn.textContent = 'Remove';
            confirmTimer = null;
          }, 3000);
        }
      });
      actions.appendChild(delBtn);

      item.appendChild(actions);
      this.listEl.appendChild(item);
    }
  }

  async showAddForm(): Promise<void> {
    // Show guided layer builder modal
    const result = await this.layerBuilder.show();
    if (!result) return;

    // Create the track via WebSocket
    const sent = this.send({
      type: 'create_track',
      name: result.name,
      instrument: result.instrument,
    });

    if (!sent) return;

    this.pendingSelectNew = true;

    // If notes were generated, add them after the track is created
    if (result.notes.length > 0) {
      // Wait briefly for the track to be created on the server
      setTimeout(() => {
        const newTrack = this.tracks.find(t => t.name === result.name);
        if (newTrack && result.notes.length > 0) {
          this.send({
            type: 'add_notes',
            trackId: newTrack.id,
            notes: result.notes.map(n => ({
              pitch: n.pitch,
              startBeat: n.startBeat,
              duration: n.duration,
              velocity: n.velocity,
            })),
          });
          toast.show(`Generated ${result.notes.length} notes`, 'success');
        }
      }, 500);
    }
  }
}
