import type { AgentVisuals, AgentAvatar, FractalInfluence, Composition, Note } from '../types';

export interface FractalInfluenceResult {
  juliaCDelta: [number, number];
  colorShiftDelta: number;
  zoomMultiplier: number;
}

export class AgentLayer {
  private container: HTMLDivElement;
  private avatarElements: Map<string, HTMLDivElement> = new Map();
  private visuals: AgentVisuals = { avatars: [], fractalInfluences: [] };
  private composition: Composition | null = null;
  private currentBeat = 0;
  private lastBeatInt = -1;
  private trackIntensities: Map<string, number> = new Map();

  constructor() {
    this.container = document.createElement('div');
    this.container.id = 'agent-layer';
    this.container.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:4;overflow:hidden;';
    document.body.appendChild(this.container);
    this.injectStyles();
  }

  private injectStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .agent-avatar {
        position: absolute;
        transform-origin: center;
        transition: opacity 0.3s ease;
        opacity: 0;
      }
      .agent-avatar.active {
        opacity: 1;
      }
      .agent-avatar .avatar-svg {
        width: 200px;
        height: 200px;
      }
      .agent-avatar .avatar-svg svg {
        width: 100%;
        height: 100%;
      }
      .agent-avatar .avatar-glow {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        border-radius: 50%;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.3s ease;
      }
      @keyframes breathe {
        0%, 100% { transform: translate(-50%, -50%) scale(1); }
        50% { transform: translate(-50%, -50%) scale(1.08); }
      }
      @keyframes orbit {
        0% { transform: translate(-50%, -50%) rotate(0deg) translateX(10px) rotate(0deg); }
        100% { transform: translate(-50%, -50%) rotate(360deg) translateX(10px) rotate(-360deg); }
      }
      @keyframes float {
        0%, 100% { transform: translate(-50%, -50%) translateY(0); }
        50% { transform: translate(-50%, -50%) translateY(-12px); }
      }
      @keyframes spin {
        0% { transform: translate(-50%, -50%) rotate(0deg); }
        100% { transform: translate(-50%, -50%) rotate(360deg); }
      }
      @keyframes pulse {
        0%, 100% { transform: translate(-50%, -50%) scale(1); }
        15% { transform: translate(-50%, -50%) scale(1.15); }
        30% { transform: translate(-50%, -50%) scale(1); }
      }
      @keyframes ripple-ring {
        0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0.8; }
        100% { transform: translate(-50%, -50%) scale(2.5); opacity: 0; }
      }
      .agent-avatar .ripple-effect {
        position: absolute;
        top: 50%;
        left: 50%;
        width: 100px;
        height: 100px;
        border-radius: 50%;
        border: 2px solid currentColor;
        pointer-events: none;
        animation: ripple-ring 0.8s ease-out forwards;
      }
    `;
    document.head.appendChild(style);
  }

  updateVisuals(visuals: AgentVisuals) {
    this.visuals = visuals;
    this.reconcileDOM();
  }

  updateComposition(composition: Composition) {
    this.composition = composition;
  }

  updateBeat(beat: number) {
    this.currentBeat = beat;
  }

  private reconcileDOM() {
    const currentIds = new Set(this.visuals.avatars.map(a => a.trackId));

    // Remove stale avatars
    for (const [id, el] of this.avatarElements) {
      if (!currentIds.has(id)) {
        el.remove();
        this.avatarElements.delete(id);
        this.trackIntensities.delete(id);
      }
    }

    // Create or update avatars
    for (const avatar of this.visuals.avatars) {
      let el = this.avatarElements.get(avatar.trackId);
      if (!el) {
        el = document.createElement('div');
        el.className = 'agent-avatar';
        el.innerHTML = `<div class="avatar-glow"></div><div class="avatar-svg"></div>`;
        this.container.appendChild(el);
        this.avatarElements.set(avatar.trackId, el);
        this.trackIntensities.set(avatar.trackId, 0);
      }
      this.updateAvatarElement(el, avatar);
    }
  }

  private updateAvatarElement(el: HTMLDivElement, avatar: AgentAvatar) {
    // Position
    const x = avatar.position.x * 100;
    const y = avatar.position.y * 100;
    el.style.left = `${x}%`;
    el.style.top = `${y}%`;
    el.style.transform = `translate(-50%, -50%) scale(${avatar.scale})`;

    // Hue-based color
    const hsl = `hsl(${avatar.hueShift}, 80%, 70%)`;
    el.style.color = hsl;

    // SVG content (sanitized)
    const svgDiv = el.querySelector('.avatar-svg') as HTMLDivElement;
    if (svgDiv) {
      svgDiv.innerHTML = this.sanitizeSVG(avatar.svgContent);
    }

    // Glow element
    const glow = el.querySelector('.avatar-glow') as HTMLDivElement;
    if (glow) {
      glow.style.width = '250px';
      glow.style.height = '250px';
      glow.style.background = `radial-gradient(circle, ${hsl.replace('70%', '50%')} 0%, transparent 70%)`;
    }

    // Animation
    if (avatar.animation !== 'none' && avatar.animation !== 'ripple') {
      let duration: string;
      if (avatar.animation === 'spin') {
        duration = '8s';
      } else if (avatar.animation === 'orbit') {
        duration = '12s';
      } else if (avatar.animation === 'pulse') {
        // Sync pulse to BPM
        const bpm = this.composition?.metadata.tempo ?? 120;
        duration = `${60 / bpm}s`;
      } else {
        duration = '4s';
      }
      el.style.animation = `${avatar.animation} ${duration} ease-in-out infinite`;
    } else if (avatar.animation === 'ripple') {
      // Ripple is triggered on beats in tick(), no continuous animation
      el.style.animation = 'none';
    } else {
      el.style.animation = 'none';
    }
  }

  private sanitizeSVG(svgContent: string): string {
    // Strip script tags, on* handlers, javascript: URIs
    let clean = svgContent.replace(/<script[\s\S]*?<\/script>/gi, '');
    clean = clean.replace(/\bon\w+\s*=\s*["'][^"']*["']/gi, '');
    clean = clean.replace(/javascript\s*:/gi, '');
    return clean;
  }

  private getTrackActivity(trackId: string): { active: boolean; avgVelocity: number; noteCount: number } {
    if (!this.composition) return { active: false, avgVelocity: 0, noteCount: 0 };

    const track = this.composition.tracks.find(t => t.id === trackId);
    if (!track || track.muted) return { active: false, avgVelocity: 0, noteCount: 0 };

    const beat = this.currentBeat;
    const activeNotes = track.notes.filter(
      (n: Note) => beat >= n.startBeat && beat < n.startBeat + n.duration
    );

    if (activeNotes.length === 0) return { active: false, avgVelocity: 0, noteCount: 0 };

    const avgVelocity = activeNotes.reduce((sum: number, n: Note) => sum + n.velocity, 0) / activeNotes.length;
    return { active: true, avgVelocity, noteCount: activeNotes.length };
  }

  tick(): FractalInfluenceResult {
    const result: FractalInfluenceResult = {
      juliaCDelta: [0, 0],
      colorShiftDelta: 0,
      zoomMultiplier: 1.0,
    };

    // Detect beat boundaries for ripple animations
    const beatInt = Math.floor(this.currentBeat);
    const isNewBeat = beatInt > this.lastBeatInt;
    this.lastBeatInt = beatInt;

    for (const avatar of this.visuals.avatars) {
      const activity = this.getTrackActivity(avatar.trackId);
      const currentIntensity = this.trackIntensities.get(avatar.trackId) ?? 0;

      // Target intensity based on activity
      let targetIntensity = 0;
      if (activity.active) {
        targetIntensity = (activity.avgVelocity / 127) * Math.min(1.0, 0.5 + activity.noteCount * 0.15);
      }

      // Lerp 8% per frame
      const newIntensity = currentIntensity + (targetIntensity - currentIntensity) * 0.08;
      this.trackIntensities.set(avatar.trackId, newIntensity);

      // Update DOM based on intensity
      const el = this.avatarElements.get(avatar.trackId);
      if (el) {
        const isActive = newIntensity > 0.05;
        el.classList.toggle('active', isActive);

        // Glow intensity
        const glow = el.querySelector('.avatar-glow') as HTMLDivElement;
        if (glow) {
          glow.style.opacity = String(newIntensity * 0.6);
        }

        // Drop shadow glow
        const hsl = `hsl(${avatar.hueShift}, 80%, 60%)`;
        el.style.filter = newIntensity > 0.05
          ? `drop-shadow(0 0 ${Math.round(newIntensity * 20)}px ${hsl})`
          : 'none';

        // Spawn ripple element on beat boundary for ripple-animated avatars
        if (isNewBeat && avatar.animation === 'ripple' && newIntensity > 0.05) {
          const ripple = document.createElement('div');
          ripple.className = 'ripple-effect';
          el.appendChild(ripple);
          ripple.addEventListener('animationend', () => ripple.remove());
        }
      }

      // Accumulate fractal influence
      const influence = this.visuals.fractalInfluences.find(f => f.trackId === avatar.trackId);
      if (influence && newIntensity > 0.01) {
        const weight = newIntensity * influence.intensity;
        result.juliaCDelta[0] += influence.juliaCOffset[0] * weight;
        result.juliaCDelta[1] += influence.juliaCOffset[1] * weight;
        result.colorShiftDelta += influence.colorShiftOffset * weight;
        result.zoomMultiplier *= 1.0 + (influence.zoomFactor - 1.0) * weight;
      }
    }

    return result;
  }
}
