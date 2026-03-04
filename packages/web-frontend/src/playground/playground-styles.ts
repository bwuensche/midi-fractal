let injected = false;

export function injectPlaygroundStyles(): void {
  if (injected) return;
  injected = true;

  const style = document.createElement('style');
  style.textContent = `
    /* ===== Playground Page Layout ===== */
    .playground-page {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .playground-canvas-container {
      position: absolute;
      inset: 0;
      z-index: 0;
    }

    .playground-canvas-container canvas {
      width: 100%;
      height: 100%;
      display: block;
    }

    /* ===== Overlay (above canvas, contains all UI) ===== */
    .playground-overlay {
      position: relative;
      z-index: 1;
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      pointer-events: none;
    }

    .playground-overlay > * {
      pointer-events: auto;
    }

    /* ===== Header Bar ===== */
    .playground-header {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 24px;
      background: linear-gradient(180deg, rgba(5, 8, 16, 0.7) 0%, transparent 100%);
      pointer-events: auto;
      z-index: 2;
    }

    .playground-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 13px;
      font-weight: 400;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: rgba(212, 178, 78, 0.75);
    }

    .playground-header-controls {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .playground-btn {
      background: rgba(10, 14, 31, 0.5);
      border: 1px solid rgba(212, 178, 78, 0.18);
      color: rgba(212, 178, 78, 0.65);
      border-radius: 20px;
      padding: 6px 16px;
      font-family: 'Cinzel Decorative', 'Cormorant Garamond', serif;
      font-size: 10px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      backdrop-filter: blur(12px);
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      white-space: nowrap;
    }

    .playground-btn:hover {
      background: rgba(212, 178, 78, 0.1);
      border-color: rgba(212, 178, 78, 0.5);
      color: rgba(212, 178, 78, 1);
      box-shadow: 0 0 16px rgba(212, 178, 78, 0.15);
    }

    .playground-btn:active {
      transform: scale(0.97);
    }

    .playground-btn.active {
      background: rgba(212, 178, 78, 0.15);
      border-color: rgba(212, 178, 78, 0.55);
      color: rgba(212, 178, 78, 0.95);
      box-shadow: 0 0 12px rgba(212, 178, 78, 0.2);
    }

    /* ===== Bar Length Selector ===== */
    .playground-bars {
      display: flex;
      gap: 4px;
    }

    .playground-bars .playground-btn {
      padding: 6px 12px;
      min-width: 40px;
      text-align: center;
    }

    /* ===== Sequencer Container ===== */
    .playground-sequencer-wrapper {
      width: 100%;
      max-width: 960px;
      background: rgba(5, 8, 16, 0.65);
      border: 1px solid rgba(212, 178, 78, 0.12);
      border-radius: 16px;
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      box-shadow:
        0 0 40px rgba(26, 58, 138, 0.12),
        inset 0 1px 0 rgba(255, 255, 255, 0.03);
      padding: 20px;
      overflow: hidden;
    }

    /* ===== Step Sequencer Grid ===== */
    .seq-grid-container {
      overflow-x: auto;
      overflow-y: visible;
    }

    .seq-grid-container::-webkit-scrollbar {
      height: 4px;
    }

    .seq-grid-container::-webkit-scrollbar-thumb {
      background: rgba(212, 178, 78, 0.2);
      border-radius: 2px;
    }

    .seq-grid {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: fit-content;
    }

    /* ===== Row (track) ===== */
    .seq-row {
      display: flex;
      align-items: center;
      gap: 0;
      height: 40px;
    }

    .seq-row-label {
      flex: 0 0 100px;
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      font-weight: 400;
      color: rgba(212, 178, 78, 0.75);
      padding-right: 12px;
      text-align: right;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      user-select: none;
    }

    .seq-row-label .seq-instrument-dot {
      display: inline-block;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      margin-right: 6px;
      vertical-align: middle;
      opacity: 0.7;
    }

    .seq-row-cells {
      display: flex;
      gap: 3px;
      flex: 1;
    }

    /* ===== Individual Step Pad ===== */
    .seq-pad {
      width: 40px;
      height: 36px;
      border-radius: 6px;
      border: 1px solid rgba(212, 178, 78, 0.06);
      background: rgba(10, 14, 31, 0.4);
      cursor: pointer;
      transition: background 0.15s, border-color 0.15s, box-shadow 0.15s, transform 0.1s;
      position: relative;
    }

    .seq-pad:hover {
      background: rgba(212, 178, 78, 0.06);
      border-color: rgba(212, 178, 78, 0.18);
    }

    .seq-pad:active {
      transform: scale(0.92);
    }

    .seq-pad.active {
      border-color: var(--pad-color, rgba(212, 178, 78, 0.55));
      background: var(--pad-color-bg, rgba(212, 178, 78, 0.18));
      box-shadow:
        0 0 8px var(--pad-color-glow, rgba(212, 178, 78, 0.2)),
        inset 0 0 6px var(--pad-color-glow, rgba(212, 178, 78, 0.1));
    }

    .seq-pad.active:hover {
      box-shadow:
        0 0 14px var(--pad-color-glow, rgba(212, 178, 78, 0.3)),
        inset 0 0 8px var(--pad-color-glow, rgba(212, 178, 78, 0.15));
    }

    /* Beat group separator (every 4 steps, subtle line) */
    .seq-pad.beat-start {
      margin-left: 4px;
    }

    .seq-pad.beat-start:first-child {
      margin-left: 0;
    }

    /* ===== Playhead ===== */
    .seq-pad.playhead {
      border-color: rgba(212, 178, 78, 0.65);
      box-shadow: 0 0 10px rgba(212, 178, 78, 0.25);
    }

    .seq-pad.playhead.active {
      box-shadow:
        0 0 14px var(--pad-color-glow, rgba(212, 178, 78, 0.35)),
        0 0 20px rgba(212, 178, 78, 0.15),
        inset 0 0 8px var(--pad-color-glow, rgba(212, 178, 78, 0.15));
    }

    /* ===== Playhead Column Line ===== */
    .seq-playhead-line {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 2px;
      background: rgba(212, 178, 78, 0.65);
      box-shadow: 0 0 8px rgba(212, 178, 78, 0.3);
      pointer-events: none;
      z-index: 5;
      transition: left 0.05s linear;
      border-radius: 1px;
    }

    /* ===== Step Numbers Row ===== */
    .seq-step-numbers {
      display: flex;
      align-items: center;
      gap: 0;
      height: 20px;
      margin-bottom: 4px;
    }

    .seq-step-numbers-spacer {
      flex: 0 0 100px;
    }

    .seq-step-numbers-cells {
      display: flex;
      gap: 3px;
    }

    .seq-step-number {
      width: 40px;
      text-align: center;
      font-family: 'Cormorant Garamond', serif;
      font-size: 10px;
      color: rgba(212, 178, 78, 0.4);
      user-select: none;
    }

    .seq-step-number.beat-start {
      margin-left: 4px;
      color: rgba(212, 178, 78, 0.55);
    }

    .seq-step-number.beat-start:first-child {
      margin-left: 0;
    }

    /* ===== Bottom Controls ===== */
    .playground-bottom-bar {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 16px 24px;
      background: linear-gradient(0deg, rgba(5, 8, 16, 0.7) 0%, transparent 100%);
      pointer-events: auto;
    }

    .playground-transport-btn {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: rgba(10, 14, 31, 0.5);
      border: 1px solid rgba(212, 178, 78, 0.2);
      color: rgba(212, 178, 78, 0.75);
      font-size: 16px;
      cursor: pointer;
      transition: all 0.3s;
      display: flex;
      align-items: center;
      justify-content: center;
      backdrop-filter: blur(12px);
    }

    .playground-transport-btn:hover {
      background: rgba(212, 178, 78, 0.1);
      border-color: rgba(212, 178, 78, 0.55);
      color: rgba(212, 178, 78, 1);
      box-shadow: 0 0 20px rgba(212, 178, 78, 0.2);
    }

    .playground-transport-btn.playing {
      border-color: rgba(212, 178, 78, 0.65);
      color: rgba(212, 178, 78, 1);
      box-shadow: 0 0 16px rgba(212, 178, 78, 0.25);
    }

    /* ===== Clear Button ===== */
    .playground-clear-btn {
      color: rgba(200, 60, 60, 0.5) !important;
      border-color: rgba(200, 60, 60, 0.15) !important;
    }

    .playground-clear-btn:hover {
      color: rgba(200, 60, 60, 0.9) !important;
      border-color: rgba(200, 60, 60, 0.4) !important;
      background: rgba(200, 60, 60, 0.08) !important;
      box-shadow: 0 0 12px rgba(200, 60, 60, 0.15) !important;
    }

    /* ===== Empty State ===== */
    .playground-empty {
      text-align: center;
      padding: 40px 20px;
    }

    .playground-empty-icon {
      font-size: 36px;
      margin-bottom: 12px;
      opacity: 0.3;
    }

    .playground-empty-text {
      font-family: 'Cormorant Garamond', serif;
      font-size: 15px;
      color: rgba(212, 178, 78, 0.55);
      line-height: 1.6;
    }

    /* ===== Responsive ===== */
    @media (max-width: 768px) {
      .playground-sequencer-wrapper {
        padding: 12px;
        border-radius: 12px;
        margin: 0 8px;
      }

      .seq-pad {
        width: 30px;
        height: 28px;
        border-radius: 4px;
      }

      .seq-step-number {
        width: 30px;
        font-size: 9px;
      }

      .seq-row-label {
        flex: 0 0 70px;
        font-size: 11px;
      }

      .seq-row {
        height: 32px;
      }

      .playground-header {
        padding: 12px 16px;
      }

      .playground-title {
        font-size: 11px;
      }

      .playground-btn {
        font-size: 9px;
        padding: 5px 10px;
      }

      .seq-pad.beat-start {
        margin-left: 3px;
      }

      .seq-step-number.beat-start {
        margin-left: 3px;
      }
    }

    @media (max-width: 480px) {
      .seq-pad {
        width: 24px;
        height: 24px;
      }

      .seq-step-number {
        width: 24px;
      }

      .seq-row-label {
        flex: 0 0 56px;
        font-size: 10px;
      }

      .playground-sequencer-wrapper {
        padding: 8px;
      }
    }

    /* ===== Playhead sweep animation ===== */
    @keyframes padFlash {
      0% { filter: brightness(1.5); }
      100% { filter: brightness(1); }
    }

    .seq-pad.playhead.active {
      animation: padFlash 0.15s ease-out;
    }

    /* ===== Genre Picker Overlay ===== */
    .genre-picker {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      padding: 24px;
      max-width: 600px;
      width: 100%;
    }

    .genre-picker-heading {
      font-family: 'Cormorant Garamond', serif;
      font-size: 28px;
      font-weight: 300;
      letter-spacing: 0.08em;
      color: rgba(212, 175, 55, 0.85);
      text-align: center;
    }

    .genre-picker-subtitle {
      font-family: 'Cormorant Garamond', serif;
      font-size: 14px;
      color: rgba(212, 178, 78, 0.55);
      text-align: center;
      margin-bottom: 8px;
    }

    .genre-picker-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      width: 100%;
    }

    .genre-tile {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 18px 12px 14px;
      background: rgba(10, 14, 31, 0.55);
      border: 1px solid rgba(212, 178, 78, 0.12);
      border-radius: 14px;
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      color: rgba(212, 178, 78, 0.8);
    }

    .genre-tile:hover {
      background: rgba(212, 178, 78, 0.1);
      border-color: rgba(212, 178, 78, 0.5);
      color: rgba(212, 178, 78, 1);
      box-shadow: 0 0 24px rgba(212, 178, 78, 0.15);
      transform: translateY(-2px);
    }

    .genre-tile:active {
      transform: translateY(0) scale(0.97);
    }

    .genre-tile-blank {
      border-style: dashed;
      opacity: 0.6;
    }

    .genre-tile-blank:hover {
      opacity: 1;
    }

    .genre-tile-emoji {
      font-size: 32px;
      line-height: 1;
    }

    .genre-tile-label {
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      font-weight: 500;
      letter-spacing: 0.05em;
    }

    .genre-tile-dots {
      display: flex;
      gap: 4px;
      margin-top: 2px;
    }

    .genre-tile-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      opacity: 0.7;
    }

    /* ===== Vibe Selector Bar ===== */
    .playground-vibe-bar {
      display: flex;
      align-items: center;
      gap: 6px;
      overflow-x: auto;
      padding: 4px 0;
      scrollbar-width: none;
    }

    .playground-vibe-bar::-webkit-scrollbar {
      display: none;
    }

    .playground-vibe-tile {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      background: rgba(10, 14, 31, 0.45);
      border: 1px solid rgba(212, 178, 78, 0.1);
      border-radius: 16px;
      backdrop-filter: blur(8px);
      color: rgba(212, 178, 78, 0.45);
      font-family: 'Cormorant Garamond', serif;
      font-size: 11px;
      letter-spacing: 0.04em;
      white-space: nowrap;
      cursor: pointer;
      transition: all 0.25s;
    }

    .playground-vibe-tile:hover {
      background: rgba(212, 178, 78, 0.06);
      border-color: rgba(212, 178, 78, 0.4);
      color: rgba(212, 178, 78, 0.88);
    }

    .playground-vibe-tile.active {
      background: rgba(212, 178, 78, 0.12);
      border-color: rgba(212, 178, 78, 0.5);
      color: rgba(212, 178, 78, 0.95);
      box-shadow: 0 0 10px rgba(212, 178, 78, 0.15);
    }

    .playground-vibe-emoji {
      font-size: 14px;
      line-height: 1;
    }

    /* ===== Change Genre Button ===== */
    .playground-change-genre {
      color: rgba(212, 178, 78, 0.55) !important;
      border-color: rgba(212, 178, 78, 0.12) !important;
      font-size: 9px !important;
    }

    .playground-change-genre:hover {
      color: rgba(212, 178, 78, 0.88) !important;
      border-color: rgba(212, 178, 78, 0.45) !important;
    }

    /* ===== Responsive genre picker ===== */
    @media (max-width: 768px) {
      .genre-picker-grid {
        grid-template-columns: repeat(2, 1fr);
      }

      .genre-picker-heading {
        font-size: 22px;
      }

      .genre-tile-emoji {
        font-size: 26px;
      }

      .genre-tile {
        padding: 14px 10px 12px;
      }
    }

    @media (max-width: 480px) {
      .genre-picker-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
      }

      .genre-tile {
        padding: 12px 8px 10px;
      }

      .genre-tile-emoji {
        font-size: 22px;
      }

      .genre-tile-label {
        font-size: 11px;
      }
    }

    /* ===== BPM/Key Display ===== */
    .playground-bpm-key {
      font-family: 'Cormorant Garamond', serif;
      font-size: 11px;
      color: rgba(212, 178, 78, 0.45);
      letter-spacing: 0.06em;
      margin-left: 12px;
      white-space: nowrap;
    }

    /* ===== Loading Overlay ===== */
    .playground-loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
      padding: 60px;
    }

    .playground-loading-spinner {
      width: 32px;
      height: 32px;
      border: 2px solid rgba(212, 178, 78, 0.18);
      border-top-color: rgba(212, 178, 78, 0.75);
      border-radius: 50%;
      animation: playgroundSpin 0.8s linear infinite;
    }

    @keyframes playgroundSpin {
      to { transform: rotate(360deg); }
    }

    .playground-loading-text {
      font-family: 'Cormorant Garamond', serif;
      font-size: 15px;
      color: rgba(212, 178, 78, 0.65);
      letter-spacing: 0.1em;
    }

    /* ===== Genre Picker Entrance Animation ===== */
    .genre-picker {
      animation: genrePickerEnter 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }

    @keyframes genrePickerEnter {
      from { opacity: 0; transform: scale(0.95) translateY(8px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }

    .genre-tile {
      animation: genreTileEnter 0.35s cubic-bezier(0.4, 0, 0.2, 1) backwards;
    }

    .genre-tile:nth-child(1) { animation-delay: 0.04s; }
    .genre-tile:nth-child(2) { animation-delay: 0.07s; }
    .genre-tile:nth-child(3) { animation-delay: 0.10s; }
    .genre-tile:nth-child(4) { animation-delay: 0.13s; }
    .genre-tile:nth-child(5) { animation-delay: 0.16s; }
    .genre-tile:nth-child(6) { animation-delay: 0.19s; }
    .genre-tile:nth-child(7) { animation-delay: 0.22s; }
    .genre-tile:nth-child(8) { animation-delay: 0.25s; }

    @keyframes genreTileEnter {
      from { opacity: 0; transform: scale(0.9) translateY(12px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }

    /* ===== Pad Glow Animation ===== */
    @keyframes padGlowOn {
      0% { box-shadow: 0 0 0 transparent; }
      40% { box-shadow: 0 0 16px var(--pad-color-glow, rgba(212, 178, 78, 0.4)), inset 0 0 10px var(--pad-color-glow, rgba(212, 178, 78, 0.2)); }
      100% { box-shadow: 0 0 8px var(--pad-color-glow, rgba(212, 178, 78, 0.2)), inset 0 0 6px var(--pad-color-glow, rgba(212, 178, 78, 0.1)); }
    }

    .seq-pad.active:not(.playhead) {
      animation: padGlowOn 0.25s ease-out;
    }

    /* ===== Larger Play Button ===== */
    .playground-play-btn {
      width: 52px;
      height: 52px;
      font-size: 20px;
    }

    .playground-play-btn.playing {
      box-shadow: 0 0 24px rgba(212, 178, 78, 0.3), 0 0 8px rgba(212, 178, 78, 0.15);
    }

    /* ===== Loop Wrap Flash ===== */
    @keyframes loopWrapFlash {
      0% { border-color: rgba(212, 178, 78, 0.55); }
      100% { border-color: rgba(212, 178, 78, 0.12); }
    }

    .seq-grid-container.seq-loop-wrap {
      animation: loopWrapFlash 0.3s ease-out;
    }

    /* ===== Genre Tile Instrument Names ===== */
    .genre-tile-instruments {
      font-family: 'Cormorant Garamond', serif;
      font-size: 10px;
      color: rgba(212, 178, 78, 0.45);
      text-align: center;
      margin-top: 2px;
    }
  `;
  document.head.appendChild(style);
}
