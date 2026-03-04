import type { Composition, Track, InstrumentType, GrooveTemplate } from '../types';
import type { EffectsManager } from '../audio/effects';
import { attachSliderFill } from './slider-fill';
import { SoundDesigner } from './sound-designer';
import { SampleManager, type SampleStatus } from '../audio/sample-manager';

type MuteCallback = (trackId: string, muted: boolean) => void;
type VolumeCallback = (trackId: string, volume: number) => void;
type GrooveCallback = (trackId: string, groove: GrooveTemplate) => void;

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
  timpani: '\u{1F941}',
  tabla: '\u{1F941}',
  vibraphone: '\u{1F514}',
  clavinet: '\u{1F3B9}',
  harpsichord: '\u{1F3B9}',
  steelpan: '\u{1F941}',
  noise: '\u{1F30A}',
  accordion: '\u{1F3B6}',
  glockenspiel: '\u{1F514}',
  rain: '\u{1F327}',
  wind: '\u{1F32C}',
  ocean: '\u{1F30A}',
  musicbox: '\u{1F3B5}',
  rhodes: '\u{1F3B9}',
  supersaw: '\u{26A1}',
  didgeridoo: '\u{1F3B6}',
};

export class MixerPanel {
  private panel: HTMLDivElement;
  private toggleBtn: HTMLButtonElement;
  private trackList: HTMLDivElement;
  private isOpen = false;
  private muteCallback: MuteCallback | null = null;
  private volumeCallback: VolumeCallback | null = null;
  private grooveCallback: GrooveCallback | null = null;
  private composition: Composition | null = null;
  private soundDesigner: SoundDesigner | null = null;
  private expandedTrackId: string | null = null;
  private effectsManager: EffectsManager | null = null;
  private jamSession: { isTrackLockedByMe(trackId: string): boolean; getTrackLockerName(trackId: string): string | null; getTrackLockerColor(trackId: string): string | null; getParticipantId(): string | null } | null = null;
  private sampleStatusUnsub: (() => void) | null = null;
  private toastShown = false;
  private pendingSampleTypes: Set<InstrumentType> = new Set();

  constructor() {
    this.injectStyles();

    // Toggle button — tab on right edge with icon + label
    this.toggleBtn = document.createElement('button');
    this.toggleBtn.id = 'mixer-toggle';
    this.toggleBtn.title = 'Toggle Mixer';
    this.toggleBtn.setAttribute('aria-label', 'Toggle mixer panel');
    this.toggleBtn.setAttribute('aria-expanded', 'false');
    // SVG sliders icon + label
    const icon = document.createElement('span');
    icon.className = 'mixer-toggle-icon';
    icon.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>`;
    this.toggleBtn.appendChild(icon);
    const label = document.createElement('span');
    label.className = 'mixer-toggle-label';
    label.textContent = 'Mix';
    this.toggleBtn.appendChild(label);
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
        width: 36px;
        height: 80px;
        background: rgba(5, 8, 16, 0.7);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid rgba(212, 178, 78, 0.15);
        border-right: none;
        border-radius: 8px 0 0 8px;
        color: rgba(212, 178, 78, 0.7);
        cursor: pointer;
        font-family: 'Cormorant Garamond', serif;
        transition: width 0.2s, background 0.2s, color 0.2s, box-shadow 0.2s;
        padding: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 6px;
      }
      #mixer-toggle:hover {
        width: 42px;
        background: rgba(5, 8, 16, 0.85);
        color: rgba(212, 178, 78, 0.95);
        box-shadow: -2px 0 16px rgba(212, 178, 78, 0.08);
      }
      .mixer-toggle-icon {
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .mixer-toggle-icon svg {
        opacity: 0.65;
        transition: opacity 0.2s;
      }
      #mixer-toggle:hover .mixer-toggle-icon svg {
        opacity: 1;
      }
      .mixer-toggle-label {
        font-size: 0.55rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        font-weight: 500;
      }
      @media (max-width: 768px) {
        .mixer-toggle-label {
          display: none;
        }
        #mixer-toggle {
          height: 64px;
        }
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
        border-left: 1px solid rgba(212, 178, 78, 0.15);
        box-shadow: -4px 0 40px rgba(26, 58, 138, 0.15), inset 1px 0 0 rgba(255, 255, 255, 0.05);
        font-family: 'Cormorant Garamond', serif;
        color: rgba(255, 255, 255, 0.7);
        transform: translateX(100%);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), width 0.25s ease;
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
        color: rgba(212, 178, 78, 0.8);
        border-bottom: 1px solid rgba(212, 178, 78, 0.1);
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
        transition: background 0.2s, border-left 0.2s;
      }
      .mixer-track.mixer-track--locked {
        border-left: 3px solid var(--mixer-lock-color, rgba(100, 100, 100, 0.5));
        padding-left: 13px;
      }
      .mixer-track-lock-info {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 0.6rem;
        color: rgba(255, 255, 255, 0.4);
        letter-spacing: 0.05em;
      }
      .mixer-track-lock-icon {
        font-size: 10px;
        opacity: 0.6;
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
        border: 1px solid rgba(212, 178, 78, 0.18);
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
        border-color: rgba(212, 178, 78, 0.55);
        color: rgba(255, 255, 255, 0.8);
      }
      .mixer-mute-btn.muted {
        background: rgba(220, 50, 50, 0.3);
        border-color: rgba(220, 50, 50, 0.5);
        color: rgba(255, 100, 100, 0.9);
        box-shadow: 0 0 8px rgba(220, 50, 50, 0.25);
        animation: mixerBtnBounce 0.3s ease;
      }
      @keyframes mixerBtnBounce {
        0% { transform: scale(1); }
        40% { transform: scale(1.15); }
        100% { transform: scale(1.05); }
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
        background: rgba(212, 178, 78, 0.8);
        cursor: pointer;
        transition: background 0.2s;
      }
      .mixer-volume::-webkit-slider-thumb:hover {
        background: rgba(212, 178, 78, 1);
      }
      .mixer-volume::-moz-range-thumb {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: rgba(212, 178, 78, 0.8);
        border: none;
        cursor: pointer;
      }
      .mixer-hd-badge {
        display: inline-block;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 8px;
        font-weight: 700;
        letter-spacing: 0.5px;
        padding: 1px 4px;
        border-radius: 3px;
        background: linear-gradient(135deg, rgba(212, 178, 78, 0.25), rgba(212, 178, 78, 0.15));
        color: rgba(212, 178, 78, 0.9);
        border: 1px solid rgba(212, 178, 78, 0.25);
        margin-left: 4px;
        vertical-align: middle;
        line-height: 1;
      }
      .mixer-hd-badge.mixer-hd--loading {
        background: rgba(255, 255, 255, 0.04);
        color: rgba(255, 255, 255, 0.25);
        border-color: rgba(255, 255, 255, 0.08);
        animation: mixer-hd-shimmer 1.5s ease-in-out infinite;
      }
      @keyframes mixer-hd-shimmer {
        0%, 100% { opacity: 0.4; }
        50% { opacity: 1; }
      }
      .mixer-samples-toast {
        position: fixed;
        bottom: 24px;
        left: 50%;
        transform: translateX(-50%) translateY(20px);
        background: rgba(18, 16, 12, 0.95);
        border: 1px solid rgba(212, 178, 78, 0.3);
        border-radius: 10px;
        padding: 10px 20px;
        color: rgba(212, 178, 78, 0.9);
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 12px;
        letter-spacing: 0.3px;
        z-index: 10001;
        opacity: 0;
        animation: mixer-toast-in 0.3s ease forwards, mixer-toast-out 0.3s ease 2.5s forwards;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
        pointer-events: none;
      }
      @keyframes mixer-toast-in {
        to { opacity: 1; transform: translateX(-50%) translateY(0); }
      }
      @keyframes mixer-toast-out {
        to { opacity: 0; transform: translateX(-50%) translateY(10px); }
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

  /** Hide panel and toggle (for non-viewer pages) */
  hide(): void {
    if (this.isOpen) {
      this.isOpen = false;
      this.panel.classList.remove('open');
      this.toggleBtn.setAttribute('aria-expanded', 'false');
      this.panel.setAttribute('aria-hidden', 'true');
    }
    this.panel.style.display = 'none';
    this.toggleBtn.style.display = 'none';
  }

  /** Show panel toggle (restore visibility) */
  show(): void {
    this.panel.style.display = '';
    this.toggleBtn.style.display = '';
  }

  /** Set the EffectsManager instance (call once after player is created) */
  setEffectsManager(effects: EffectsManager): void {
    this.effectsManager = effects;
    if (this.soundDesigner) {
      this.soundDesigner.close();
      this.soundDesigner = null;
    }
    this.soundDesigner = new SoundDesigner(effects);
    this.soundDesigner.onGrooveChange((trackId, groove) => {
      this.grooveCallback?.(trackId, groove);
    });
    this.expandedTrackId = null;
  }

  updateComposition(composition: Composition) {
    this.composition = composition;
    // If a designer is open, update it with the new track data
    if (this.soundDesigner?.isOpen() && this.expandedTrackId) {
      const track = composition.tracks.find(t => t.id === this.expandedTrackId);
      if (track) {
        this.soundDesigner.updateTrack(track);
      }
    }
    this.rebuildTrackList(composition.tracks);
    this.setupSampleTracking(composition.tracks);
  }

  private setupSampleTracking(tracks: Track[]): void {
    // Unsubscribe previous listener
    if (this.sampleStatusUnsub) {
      this.sampleStatusUnsub();
      this.sampleStatusUnsub = null;
    }

    const sm = SampleManager.instance;
    if (!sm.enabled) return;

    // Track which instrument types in this composition have sample definitions
    this.pendingSampleTypes = new Set(
      tracks
        .filter(t => sm.hasSampleDefinition(t.instrument))
        .map(t => t.instrument)
    );

    // If all already loaded, no need to listen
    const allLoaded = [...this.pendingSampleTypes].every(t => sm.isLoaded(t));
    if (allLoaded) return;

    this.sampleStatusUnsub = sm.onStatusChange((type, status) => {
      // Update HD badges in the mixer
      const badges = this.trackList.querySelectorAll(`[data-hd-instrument="${type}"]`);
      badges.forEach(badge => {
        const el = badge as HTMLElement;
        if (status === 'loaded') {
          el.textContent = 'HD';
          el.classList.remove('mixer-hd--loading');
          el.style.opacity = '1';
        } else if (status === 'loading') {
          el.textContent = 'HD';
          el.classList.add('mixer-hd--loading');
          el.style.opacity = '1';
        }
      });

      // Check if all composition samples are now loaded — show toast once
      if (status === 'loaded' && this.pendingSampleTypes.has(type)) {
        const allNowLoaded = [...this.pendingSampleTypes].every(t => sm.isLoaded(t));
        if (allNowLoaded && !this.toastShown) {
          this.toastShown = true;
          this.showSampleToast();
        }
      }
    });
  }

  private showSampleToast(): void {
    const toast = document.createElement('div');
    toast.className = 'mixer-samples-toast';
    toast.textContent = 'HD samples loaded — press Play for enhanced audio';
    document.body.appendChild(toast);
    setTimeout(() => {
      try { toast.remove(); } catch {}
    }, 3500);
  }

  private rebuildTrackList(tracks: Track[]) {
    // Close the sound designer before rebuild (it will be re-opened if same track)
    const wasExpanded = this.expandedTrackId;
    if (this.soundDesigner?.isOpen()) {
      this.soundDesigner.close();
    }

    this.trackList.innerHTML = '';

    if (tracks.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'padding: 20px 16px; color: rgba(255,255,255,0.3); font-size: 0.8rem; text-align: center;';
      empty.textContent = 'No tracks';
      this.trackList.appendChild(empty);
      this.expandedTrackId = null;
      return;
    }

    for (const track of tracks) {
      const wrapper = document.createElement('div');
      wrapper.className = 'mixer-track-wrapper';

      const row = document.createElement('div');
      row.className = 'mixer-track';
      row.dataset.trackId = track.id;

      // Track lock visualization
      const lockerName = this.jamSession?.getTrackLockerName(track.id) ?? null;
      const lockerColor = this.jamSession?.getTrackLockerColor(track.id) ?? null;
      const lockedByMe = this.jamSession?.isTrackLockedByMe(track.id) ?? false;
      const lockedByOther = lockerName !== null && !lockedByMe;

      if (lockerName) {
        row.classList.add('mixer-track--locked');
        row.style.setProperty('--mixer-lock-color', lockerColor || 'rgba(100,100,100,0.5)');
      }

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

      // HD sample badge
      const sm = SampleManager.instance;
      if (sm.hasSampleDefinition(track.instrument)) {
        const hdBadge = document.createElement('span');
        hdBadge.className = 'mixer-hd-badge';
        hdBadge.dataset.hdInstrument = track.instrument;
        const status = sm.getStatus(track.instrument);
        if (status === 'loaded') {
          hdBadge.textContent = 'HD';
        } else if (status === 'loading') {
          hdBadge.textContent = 'HD';
          hdBadge.classList.add('mixer-hd--loading');
        } else {
          hdBadge.textContent = 'HD';
          hdBadge.style.opacity = '0';
        }
        inst.appendChild(hdBadge);
      }
      info.appendChild(inst);

      // Show lock info below instrument name
      if (lockerName) {
        const lockInfo = document.createElement('div');
        lockInfo.className = 'mixer-track-lock-info';
        const lockIcon = document.createElement('span');
        lockIcon.className = 'mixer-track-lock-icon';
        lockIcon.textContent = '\u{1F512}';
        lockInfo.appendChild(lockIcon);
        const lockLabel = document.createElement('span');
        lockLabel.textContent = lockedByMe ? 'Locked by you' : `Locked by ${lockerName}`;
        lockInfo.appendChild(lockLabel);
        info.appendChild(lockInfo);
      }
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
      if (lockedByOther) {
        muteBtn.disabled = true;
        muteBtn.title = `Locked by ${lockerName}`;
      }
      muteBtn.addEventListener('click', () => {
        const newMuted = !track.muted;
        this.muteCallback?.(track.id, newMuted);
      });
      controls.appendChild(muteBtn);

      // Sound designer toggle button
      if (this.effectsManager) {
        const soundBtn = document.createElement('button');
        soundBtn.className = 'sd-sound-toggle' + (this.expandedTrackId === track.id ? ' active' : '');
        soundBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 10v4"/><path d="M6 6v12"/><path d="M10 3v18"/><path d="M14 8v8"/><path d="M18 5v14"/><path d="M22 10v4"/></svg>';
        soundBtn.title = 'Sound Designer';
        soundBtn.setAttribute('aria-label', `Open sound designer for ${track.name}`);
        soundBtn.setAttribute('data-tour', 'sound-designer');
        soundBtn.addEventListener('click', () => {
          this.toggleSoundDesigner(track, wrapper);
        });
        controls.appendChild(soundBtn);
      }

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
      if (lockedByOther) {
        vol.disabled = true;
        vol.title = `Locked by ${lockerName}`;
      }
      vol.addEventListener('input', () => {
        const newVol = parseFloat(vol.value);
        vol.title = `Volume: ${Math.round(newVol * 100)}%`;
        this.volumeCallback?.(track.id, newVol);
      });
      attachSliderFill(vol);
      controls.appendChild(vol);

      row.appendChild(controls);
      wrapper.appendChild(row);
      this.trackList.appendChild(wrapper);

      // Re-expand if this was the previously expanded track
      if (wasExpanded === track.id && this.soundDesigner && this.effectsManager) {
        this.expandedTrackId = track.id;
        this.soundDesigner.show(wrapper, track);
        // Update toggle button state
        const toggleBtns = wrapper.querySelectorAll('.sd-sound-toggle');
        toggleBtns.forEach(btn => btn.classList.add('active'));
      }
    }
  }

  private toggleSoundDesigner(track: Track, wrapper: HTMLElement): void {
    if (!this.soundDesigner) return;

    if (this.expandedTrackId === track.id) {
      // Collapse
      this.soundDesigner.close();
      this.expandedTrackId = null;
      // Update toggle button state
      this.trackList.querySelectorAll('.sd-sound-toggle').forEach(btn => btn.classList.remove('active'));
      // Restore panel width
      this.panel.style.width = '';
    } else {
      // Close any open designer first
      this.soundDesigner.close();
      this.trackList.querySelectorAll('.sd-sound-toggle').forEach(btn => btn.classList.remove('active'));

      // Open for this track
      this.expandedTrackId = track.id;
      this.soundDesigner.show(wrapper, track);

      // Highlight active toggle
      const btn = wrapper.querySelector('.sd-sound-toggle');
      if (btn) btn.classList.add('active');

      // Widen panel for designer
      this.panel.style.width = '360px';
    }
  }

  destroy(): void {
    if (this.soundDesigner) {
      this.soundDesigner.close();
    }
    if (this.sampleStatusUnsub) {
      this.sampleStatusUnsub();
      this.sampleStatusUnsub = null;
    }
    this.panel.remove();
    this.toggleBtn.remove();
    this.muteCallback = null;
    this.volumeCallback = null;
    this.grooveCallback = null;
    this.soundDesigner = null;
    this.effectsManager = null;
  }

  onMuteChange(cb: MuteCallback) {
    this.muteCallback = cb;
  }

  onVolumeChange(cb: VolumeCallback) {
    this.volumeCallback = cb;
  }

  onGrooveChange(cb: GrooveCallback) {
    this.grooveCallback = cb;
  }

  /** Set the active jam session for track lock visualization */
  setJamSession(session: MixerPanel['jamSession']): void {
    this.jamSession = session;
  }
}
