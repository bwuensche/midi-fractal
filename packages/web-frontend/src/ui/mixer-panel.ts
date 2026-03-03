import type { Composition, Track, InstrumentType } from '../types';

type MuteCallback = (trackId: string, muted: boolean) => void;
type VolumeCallback = (trackId: string, volume: number) => void;

const INSTRUMENT_ICONS: Record<InstrumentType, string> = {
  piano: '\u{1F3B9}',
  strings: '\u{1F3BB}',
  bass: '\u{1F3B8}',
  synth: '\u{1F3B6}',
  drums: '\u{1F941}',
  organ: '\u{1F3B9}',
  bells: '\u{1F514}',
  pluck: '\u{1F3B5}',
  pad: '\u{2601}',
  lead: '\u{26A1}',
  brass: '\u{1F3BA}',
  woodwind: '\u{1F3B7}',
  marimba: '\u{1F3B6}',
  harp: '\u{1F3B5}',
  guitar: '\u{1F3B8}',
  sitar: '\u{1F3B6}',
  kalimba: '\u{1F3B5}',
  cello: '\u{1F3BB}',
  flute: '\u{1F3B5}',
  choir: '\u{1F3A4}',
  subbass: '\u{1F50A}',
  wobble: '\u{1F30A}',
};

export class MixerPanel {
  private panel: HTMLDivElement;
  private toggleBtn: HTMLButtonElement;
  private trackList: HTMLDivElement;
  private isOpen = false;
  private muteCallbacks: MuteCallback[] = [];
  private volumeCallbacks: VolumeCallback[] = [];
  private composition: Composition | null = null;

  constructor() {
    this.injectStyles();

    // Toggle button — small tab on right edge
    this.toggleBtn = document.createElement('button');
    this.toggleBtn.id = 'mixer-toggle';
    this.toggleBtn.innerHTML = '\u{266B}';
    this.toggleBtn.title = 'Toggle Mixer';
    this.toggleBtn.setAttribute('aria-label', 'Toggle mixer panel');
    this.toggleBtn.setAttribute('aria-expanded', 'false');
    this.toggleBtn.addEventListener('click', () => this.toggle());
    document.body.appendChild(this.toggleBtn);

    // Panel
    this.panel = document.createElement('div');
    this.panel.id = 'mixer-panel';
    this.panel.setAttribute('role', 'dialog');
    this.panel.setAttribute('aria-label', 'Track mixer');
    this.panel.setAttribute('aria-hidden', 'true');

    const header = document.createElement('div');
    header.className = 'mixer-header';
    header.textContent = 'Mixer';
    this.panel.appendChild(header);

    this.trackList = document.createElement('div');
    this.trackList.className = 'mixer-tracks';
    this.panel.appendChild(this.trackList);

    document.body.appendChild(this.panel);
  }

  private injectStyles() {
    const style = document.createElement('style');
    style.textContent = `
      #mixer-toggle {
        position: fixed;
        right: 0;
        top: 50%;
        transform: translateY(-50%);
        z-index: 11;
        width: 28px;
        height: 64px;
        background: rgba(5, 8, 16, 0.7);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid rgba(196, 164, 65, 0.12);
        border-right: none;
        border-radius: 8px 0 0 8px;
        color: rgba(196, 164, 65, 0.6);
        font-size: 14px;
        cursor: pointer;
        font-family: 'Cormorant Garamond', serif;
        transition: background 0.2s, color 0.2s;
        padding: 0;
        line-height: 64px;
        text-align: center;
      }
      #mixer-toggle:hover {
        background: rgba(5, 8, 16, 0.85);
        color: rgba(196, 164, 65, 0.9);
      }
      #mixer-panel {
        position: fixed;
        right: 0;
        top: 0;
        width: 260px;
        height: 100%;
        z-index: 10;
        background: rgba(5, 8, 16, 0.6);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border-left: 1px solid rgba(196, 164, 65, 0.12);
        box-shadow: -4px 0 40px rgba(26, 58, 138, 0.15), inset 1px 0 0 rgba(255, 255, 255, 0.05);
        font-family: 'Cormorant Garamond', serif;
        color: rgba(255, 255, 255, 0.7);
        transform: translateX(100%);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      #mixer-panel.open {
        transform: translateX(0);
      }
      .mixer-header {
        padding: 20px 20px 12px;
        font-size: 1.1rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.7);
        border-bottom: 1px solid rgba(196, 164, 65, 0.08);
      }
      .mixer-tracks {
        flex: 1;
        overflow-y: auto;
        padding: 8px 0;
      }
      .mixer-track {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 16px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.03);
        transition: background 0.2s;
      }
      .mixer-track:hover {
        background: rgba(255, 255, 255, 0.02);
      }
      .mixer-track-icon {
        font-size: 18px;
        width: 26px;
        text-align: center;
        flex-shrink: 0;
      }
      .mixer-track-info {
        flex: 1;
        min-width: 0;
      }
      .mixer-track-name {
        font-size: 0.85rem;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        color: rgba(255, 255, 255, 0.8);
      }
      .mixer-track-instrument {
        font-size: 0.7rem;
        color: rgba(255, 255, 255, 0.35);
        text-transform: capitalize;
      }
      .mixer-track-controls {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }
      .mixer-mute-btn {
        width: 26px;
        height: 22px;
        border: 1px solid rgba(196, 164, 65, 0.15);
        border-radius: 4px;
        background: transparent;
        color: rgba(255, 255, 255, 0.5);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.65rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
        padding: 0;
        line-height: 22px;
        text-align: center;
      }
      .mixer-mute-btn:hover {
        border-color: rgba(196, 164, 65, 0.4);
        color: rgba(255, 255, 255, 0.8);
      }
      .mixer-mute-btn.muted {
        background: rgba(220, 50, 50, 0.3);
        border-color: rgba(220, 50, 50, 0.5);
        color: rgba(255, 100, 100, 0.9);
      }
      .mixer-volume {
        width: 60px;
        height: 4px;
        -webkit-appearance: none;
        appearance: none;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 2px;
        outline: none;
        cursor: pointer;
      }
      .mixer-volume::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.7);
        cursor: pointer;
        transition: background 0.2s;
      }
      .mixer-volume::-webkit-slider-thumb:hover {
        background: rgba(196, 164, 65, 1);
      }
      .mixer-volume::-moz-range-thumb {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.7);
        border: none;
        cursor: pointer;
      }
    `;
    document.head.appendChild(style);
  }

  private toggle() {
    this.isOpen = !this.isOpen;
    this.panel.classList.toggle('open', this.isOpen);
    this.toggleBtn.setAttribute('aria-expanded', String(this.isOpen));
    this.panel.setAttribute('aria-hidden', String(!this.isOpen));
  }

  updateComposition(composition: Composition) {
    this.composition = composition;
    this.rebuildTrackList(composition.tracks);
  }

  private rebuildTrackList(tracks: Track[]) {
    this.trackList.innerHTML = '';

    if (tracks.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'padding: 20px 16px; color: rgba(255,255,255,0.3); font-size: 0.8rem; text-align: center;';
      empty.textContent = 'No tracks';
      this.trackList.appendChild(empty);
      return;
    }

    for (const track of tracks) {
      const row = document.createElement('div');
      row.className = 'mixer-track';
      row.dataset.trackId = track.id;

      // Icon
      const icon = document.createElement('div');
      icon.className = 'mixer-track-icon';
      icon.textContent = INSTRUMENT_ICONS[track.instrument] ?? '\u{1F3B5}';
      row.appendChild(icon);

      // Info
      const info = document.createElement('div');
      info.className = 'mixer-track-info';
      const name = document.createElement('div');
      name.className = 'mixer-track-name';
      name.textContent = track.name;
      info.appendChild(name);
      const inst = document.createElement('div');
      inst.className = 'mixer-track-instrument';
      inst.textContent = track.instrument;
      info.appendChild(inst);
      row.appendChild(info);

      // Controls
      const controls = document.createElement('div');
      controls.className = 'mixer-track-controls';

      // Mute button
      const muteBtn = document.createElement('button');
      muteBtn.className = 'mixer-mute-btn' + (track.muted ? ' muted' : '');
      muteBtn.textContent = 'M';
      muteBtn.title = track.muted ? 'Unmute' : 'Mute';
      muteBtn.setAttribute('aria-label', `${track.muted ? 'Unmute' : 'Mute'} ${track.name}`);
      muteBtn.addEventListener('click', () => {
        const newMuted = !track.muted;
        this.muteCallbacks.forEach(cb => cb(track.id, newMuted));
      });
      controls.appendChild(muteBtn);

      // Volume slider
      const vol = document.createElement('input');
      vol.type = 'range';
      vol.className = 'mixer-volume';
      vol.min = '0';
      vol.max = '1';
      vol.step = '0.01';
      vol.value = String(track.volume);
      vol.title = `Volume: ${Math.round(track.volume * 100)}%`;
      vol.setAttribute('aria-label', `Volume for ${track.name}`);
      vol.addEventListener('input', () => {
        const newVol = parseFloat(vol.value);
        vol.title = `Volume: ${Math.round(newVol * 100)}%`;
        this.volumeCallbacks.forEach(cb => cb(track.id, newVol));
      });
      controls.appendChild(vol);

      row.appendChild(controls);
      this.trackList.appendChild(row);
    }
  }

  onMuteChange(cb: MuteCallback) {
    this.muteCallbacks.push(cb);
  }

  onVolumeChange(cb: VolumeCallback) {
    this.volumeCallbacks.push(cb);
  }
}
