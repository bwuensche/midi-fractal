let injected = false;

export function createHelpIcon(text: string): HTMLElement {
  const icon = document.createElement('span');
  icon.className = 'editor-help-icon';
  icon.textContent = '?';
  const tooltip = document.createElement('span');
  tooltip.className = 'editor-help-tooltip';
  tooltip.textContent = text;
  icon.appendChild(tooltip);
  return icon;
}

export function injectEditorStyles(): void {
  if (injected) return;
  injected = true;

  const style = document.createElement('style');
  style.textContent = `
    /* ===== Editor Page Layout ===== */
    #editor-page {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      background: #050810;
      font-family: 'Cormorant Garamond', serif;
      color: rgba(255, 255, 255, 0.85);
      overflow: hidden;
    }

    .editor-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 20px;
      background: rgba(5, 8, 16, 0.8);
      border-bottom: 1px solid rgba(212, 178, 78, 0.15);
      flex-shrink: 0;
      z-index: 10;
    }

    .editor-header-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 14px;
      letter-spacing: 0.2em;
      color: rgba(212, 178, 78, 0.8);
      text-transform: uppercase;
      flex: 1;
    }

    .editor-body {
      display: flex;
      flex: 1;
      min-height: 0;
    }

    .editor-left {
      flex: 0 0 50%;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      border-right: 1px solid rgba(212, 178, 78, 0.1);
    }

    .editor-right {
      flex: 0 0 50%;
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      background: #030508;
    }

    /* ===== Right Panel Tabs ===== */
    .editor-right-tabs {
      display: flex;
      gap: 0;
      flex-shrink: 0;
      background: rgba(5, 8, 16, 0.9);
      border-bottom: 1px solid rgba(212, 178, 78, 0.12);
    }

    .editor-right-tab {
      display: flex;
      align-items: center;
      gap: 5px;
      padding: 7px 16px;
      background: transparent;
      border: none;
      border-bottom: 2px solid transparent;
      color: rgba(212, 178, 78, 0.55);
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      letter-spacing: 0.08em;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }

    .editor-right-tab:hover {
      color: rgba(212, 178, 78, 0.8);
      background: rgba(212, 178, 78, 0.03);
    }

    .editor-right-tab.active {
      color: rgba(212, 178, 78, 0.92);
      border-bottom-color: rgba(212, 178, 78, 0.65);
    }

    .editor-right-tab-icon {
      font-size: 13px;
    }

    .editor-right-content {
      flex: 1;
      position: relative;
      min-height: 0;
    }

    .editor-right-tab-pane {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .editor-right-tab-pane canvas {
      width: 100% !important;
      height: 100% !important;
    }

    /* Scrollbar for editor panels */
    .editor-left::-webkit-scrollbar {
      width: 4px;
    }
    .editor-left::-webkit-scrollbar-thumb {
      background: rgba(212, 178, 78, 0.2);
      border-radius: 2px;
    }

    /* ===== Editor Panel (shared card style) ===== */
    .editor-panel {
      background: rgba(10, 14, 31, 0.5);
      border: 1px solid rgba(212, 178, 78, 0.12);
      border-radius: 10px;
      padding: 14px 16px;
      backdrop-filter: blur(8px);
    }

    .editor-panel.collapsed {
      padding-bottom: 10px;
    }

    .editor-panel.collapsed .editor-panel-body {
      display: none;
    }

    .editor-panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
      cursor: pointer;
      user-select: none;
    }

    .editor-panel.collapsed .editor-panel-header {
      margin-bottom: 0;
    }

    .editor-panel-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 11px;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: rgba(212, 178, 78, 0.75);
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .editor-panel-chevron {
      display: inline-block;
      font-size: 9px;
      transition: transform 0.2s;
      color: rgba(212, 178, 78, 0.5);
    }

    .editor-panel.collapsed .editor-panel-chevron {
      transform: rotate(-90deg);
    }

    .editor-panel-header:hover .editor-panel-title {
      color: rgba(212, 178, 78, 0.92);
    }

    .editor-panel-header:hover .editor-panel-chevron {
      color: rgba(212, 178, 78, 0.75);
    }

    .editor-panel-body {
      /* wrapper for collapsible content */
    }

    .editor-panel-header-actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .editor-panel.collapsed .editor-panel-header-actions {
      display: none;
    }

    .editor-panel.collapsed {
      min-height: unset !important;
      flex: 0 0 auto !important;
    }

    /* ===== Editor Buttons ===== */
    .editor-btn {
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(212, 178, 78, 0.18);
      color: rgba(212, 178, 78, 0.75);
      border-radius: 6px;
      padding: 5px 12px;
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      letter-spacing: 0.08em;
      cursor: pointer;
      transition: all 0.3s;
    }

    .editor-btn:hover {
      background: rgba(212, 178, 78, 0.06);
      border-color: rgba(212, 178, 78, 0.45);
      color: rgba(212, 178, 78, 0.95);
    }

    .editor-btn.primary {
      border-color: rgba(212, 178, 78, 0.45);
      color: rgba(212, 178, 78, 0.88);
    }

    .editor-btn.primary:hover {
      background: rgba(212, 178, 78, 0.12);
      border-color: rgba(212, 178, 78, 0.65);
      color: rgba(212, 178, 78, 1);
      box-shadow: 0 0 12px rgba(212, 178, 78, 0.15);
    }

    .editor-btn.danger {
      border-color: rgba(200, 60, 60, 0.3);
      color: rgba(200, 60, 60, 0.7);
    }

    .editor-btn.danger:hover {
      background: rgba(200, 60, 60, 0.08);
      border-color: rgba(200, 60, 60, 0.5);
      color: rgba(200, 60, 60, 0.9);
    }

    .editor-btn.small {
      padding: 3px 8px;
      font-size: 11px;
    }

    /* ===== Editor Inputs ===== */
    .editor-input {
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(212, 178, 78, 0.15);
      border-radius: 6px;
      padding: 5px 10px;
      color: rgba(212, 178, 78, 0.92);
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      outline: none;
      transition: border-color 0.3s;
    }

    .editor-input:focus {
      border-color: rgba(212, 178, 78, 0.5);
    }

    .editor-input::placeholder {
      color: rgba(212, 178, 78, 0.45);
    }

    .editor-select {
      background: rgba(10, 14, 31, 0.8);
      border: 1px solid rgba(212, 178, 78, 0.15);
      border-radius: 6px;
      padding: 5px 8px;
      color: rgba(212, 178, 78, 0.92);
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      outline: none;
      cursor: pointer;
      transition: border-color 0.3s;
    }

    .editor-select:focus {
      border-color: rgba(212, 178, 78, 0.5);
    }

    .editor-select option {
      background: #0a0e1f;
      color: rgba(212, 178, 78, 0.92);
    }

    /* ===== Metadata Editor ===== */
    .metadata-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .metadata-field {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .metadata-field.full-width {
      grid-column: 1 / -1;
    }

    .metadata-label {
      font-size: 10px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: rgba(212, 178, 78, 0.55);
    }

    .metadata-title-input {
      font-size: 18px;
      font-family: 'Cinzel Decorative', serif;
      background: transparent;
      border: 1px solid transparent;
      border-radius: 6px;
      padding: 4px 8px;
      color: rgba(212, 178, 78, 0.92);
      outline: none;
      transition: border-color 0.3s;
    }

    .metadata-title-input:hover,
    .metadata-title-input:focus {
      border-color: rgba(212, 178, 78, 0.2);
    }

    /* ===== Track Editor ===== */
    .track-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .track-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 6px;
      background: rgba(5, 8, 16, 0.4);
      border: 1px solid transparent;
      cursor: pointer;
      transition: all 0.2s;
    }

    .track-item:hover {
      background: rgba(212, 178, 78, 0.03);
      border-color: rgba(212, 178, 78, 0.1);
    }

    .track-item.selected {
      background: rgba(212, 178, 78, 0.06);
      border-color: rgba(212, 178, 78, 0.2);
    }

    .track-color {
      width: 4px;
      height: 28px;
      border-radius: 2px;
      flex-shrink: 0;
    }

    .track-info {
      flex: 1;
      min-width: 0;
    }

    .track-name {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.8);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .track-meta {
      font-size: 10px;
      color: rgba(212, 178, 78, 0.55);
    }

    .track-actions {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }

    .note-badge {
      font-size: 10px;
      color: rgba(212, 178, 78, 0.65);
      background: rgba(212, 178, 78, 0.06);
      padding: 1px 6px;
      border-radius: 8px;
    }

    /* ===== Song Browser ===== */
    .browser-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .browser-card {
      background: rgba(5, 8, 16, 0.5);
      border: 1px solid rgba(212, 178, 78, 0.1);
      border-radius: 8px;
      padding: 12px;
      cursor: pointer;
      transition: all 0.3s;
    }

    .browser-card:hover {
      background: rgba(212, 178, 78, 0.04);
      border-color: rgba(212, 178, 78, 0.2);
    }

    /* Action cards (New Composition, Surprise Me) — solid border */
    .browser-card.action-card {
      border: 1px solid rgba(212, 178, 78, 0.15);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-height: 80px;
      color: rgba(212, 178, 78, 0.55);
    }

    .browser-card.action-card:hover {
      color: rgba(212, 178, 78, 0.88);
      border-color: rgba(212, 178, 78, 0.45);
      background: rgba(212, 178, 78, 0.04);
    }

    .action-card-icon {
      font-size: 22px;
      line-height: 1;
      opacity: 0.7;
      transition: opacity 0.2s;
    }

    .browser-card.action-card:hover .action-card-icon {
      opacity: 1;
    }

    .action-card-label {
      font-size: 12px;
      letter-spacing: 0.06em;
    }

    .browser-card-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 13px;
      color: rgba(212, 178, 78, 0.88);
      margin-bottom: 6px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .browser-card-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-bottom: 8px;
    }

    .browser-card-badge {
      display: inline-block;
      padding: 1px 7px;
      border-radius: 8px;
      font-size: 10px;
      letter-spacing: 0.04em;
      background: rgba(212, 178, 78, 0.06);
      border: 1px solid rgba(212, 178, 78, 0.12);
      color: rgba(212, 178, 78, 0.7);
    }

    .browser-card-actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .browser-card-load {
      flex: 1;
    }

    .browser-card-delete {
      width: 26px;
      height: 26px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      border: 1px solid rgba(255, 255, 255, 0.06);
      border-radius: 6px;
      color: rgba(255, 255, 255, 0.25);
      font-size: 14px;
      cursor: pointer;
      transition: all 0.2s;
      padding: 0;
      line-height: 1;
      font-family: 'Cormorant Garamond', serif;
      flex-shrink: 0;
    }

    .browser-card-delete:hover {
      border-color: rgba(200, 60, 60, 0.3);
      color: rgba(200, 60, 60, 0.7);
      background: rgba(200, 60, 60, 0.06);
    }

    .browser-card-delete.confirm {
      border-color: rgba(200, 60, 60, 0.5);
      color: rgba(200, 60, 60, 0.9);
      background: rgba(200, 60, 60, 0.1);
    }

    .browser-search {
      width: 100%;
      margin-bottom: 10px;
    }

    /* ===== Piano Roll ===== */
    .piano-roll-container {
      position: relative;
      min-height: 0;
      flex: 1;
    }

    .piano-roll-canvas {
      display: block;
      width: 100%;
      height: 100%;
      border-radius: 6px;
      cursor: crosshair;
    }

    .piano-roll-toolbar {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border-bottom: 1px solid rgba(212, 178, 78, 0.1);
      flex-shrink: 0;
    }

    .piano-roll-info {
      font-size: 11px;
      color: rgba(212, 178, 78, 0.55);
      margin-left: auto;
    }

    /* ===== Section Editor ===== */
    .section-timeline {
      display: flex;
      height: 32px;
      gap: 1px;
      border-radius: 4px;
      overflow: hidden;
      background: rgba(0, 0, 0, 0.3);
      margin-bottom: 8px;
    }

    .section-block {
      flex-grow: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 9px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.7);
      cursor: pointer;
      transition: filter 0.2s;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      padding: 0 4px;
    }

    .section-block:hover {
      filter: brightness(1.3);
    }

    .section-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .section-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 8px;
      border-radius: 4px;
      background: rgba(5, 8, 16, 0.4);
      font-size: 12px;
    }

    .section-color-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .section-item-info {
      flex: 1;
      min-width: 0;
      color: rgba(255, 255, 255, 0.7);
    }

    .section-item-beats {
      font-size: 10px;
      color: rgba(212, 178, 78, 0.55);
    }

    /* ===== Connection indicator in editor ===== */
    .editor-status {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      color: rgba(212, 178, 78, 0.65);
    }

    .editor-status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: rgba(180, 60, 60, 0.6);
    }

    .editor-status-dot.connected {
      background: rgba(100, 200, 100, 0.8);
      box-shadow: 0 0 6px rgba(100, 200, 100, 0.4);
    }

    /* ===== Header Transport & Save Controls ===== */
    .editor-header-controls {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .editor-header-sep {
      width: 1px;
      height: 18px;
      background: rgba(212, 178, 78, 0.12);
      margin: 0 4px;
      flex-shrink: 0;
    }

    .editor-midi-wrapper {
      position: relative;
    }

    .editor-midi-dropdown {
      position: absolute;
      top: calc(100% + 6px);
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: 6px;
      background: rgba(5, 8, 16, 0.95);
      border: 1px solid rgba(212, 178, 78, 0.18);
      border-radius: 8px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
      z-index: 20;
      min-width: 120px;
    }

    .editor-midi-dropdown button {
      text-align: left;
      border-radius: 4px;
    }

    .editor-transport-btn {
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(212, 178, 78, 0.18);
      border-radius: 6px;
      color: rgba(212, 178, 78, 0.75);
      font-size: 14px;
      cursor: pointer;
      transition: all 0.3s;
      padding: 0;
      line-height: 1;
    }

    .editor-transport-btn:hover {
      background: rgba(212, 178, 78, 0.06);
      border-color: rgba(212, 178, 78, 0.45);
      color: rgba(212, 178, 78, 0.95);
    }

    .editor-transport-btn.playing {
      border-color: rgba(100, 200, 100, 0.3);
      color: rgba(100, 200, 100, 0.8);
    }

    .editor-transport-btn.playing:hover {
      background: rgba(100, 200, 100, 0.06);
      border-color: rgba(100, 200, 100, 0.5);
      color: rgba(100, 200, 100, 1);
    }

    /* ===== Section Override Badges ===== */
    .section-override-badge {
      font-size: 8px;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      padding: 1px 4px;
      border-radius: 3px;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .section-override-badge.mode {
      background: rgba(80, 140, 255, 0.15);
      color: rgba(120, 170, 255, 0.8);
      border: 1px solid rgba(80, 140, 255, 0.2);
    }

    .section-override-badge.theme {
      background: rgba(212, 178, 78, 0.12);
      color: rgba(212, 178, 78, 0.8);
      border: 1px solid rgba(212, 178, 78, 0.2);
    }

    .section-override-badge.transition {
      background: rgba(160, 100, 255, 0.12);
      color: rgba(180, 130, 255, 0.8);
      border: 1px solid rgba(160, 100, 255, 0.2);
    }

    /* ===== Section Energy Bar ===== */
    .section-energy-bar {
      width: 30px;
      height: 6px;
      background: rgba(255, 255, 255, 0.06);
      border-radius: 3px;
      overflow: hidden;
      flex-shrink: 0;
    }

    .section-energy-fill {
      height: 100%;
      background: rgba(212, 178, 78, 0.65);
      border-radius: 3px;
      transition: width 0.3s;
    }

    /* ===== Chord Helper ===== */
    .chord-grid {
      display: flex;
      gap: 4px;
      margin-bottom: 10px;
      transition: opacity 0.2s;
    }

    .chord-btn {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      padding: 8px 4px;
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(212, 178, 78, 0.15);
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .chord-btn:hover {
      background: rgba(212, 178, 78, 0.12);
      border-color: rgba(212, 178, 78, 0.5);
    }

    .chord-btn:active {
      background: rgba(212, 178, 78, 0.18);
      transform: scale(0.96);
    }

    .chord-btn-name {
      font-family: 'Cormorant Garamond', serif;
      font-size: 14px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.85);
    }

    .chord-btn-numeral {
      font-size: 10px;
      color: rgba(212, 178, 78, 0.65);
      letter-spacing: 0.05em;
    }

    .chord-controls {
      display: flex;
      align-items: flex-end;
      gap: 10px;
      flex-wrap: wrap;
    }

    .chord-control-group {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .chord-disabled-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(5, 8, 16, 0.6);
      color: rgba(212, 178, 78, 0.55);
      font-size: 11px;
      letter-spacing: 0.08em;
      border-radius: 8px;
      pointer-events: none;
    }

    /* ===== Generation Toolbar ===== */
    .gen-toolbar {
      display: flex;
      align-items: center;
      padding: 6px 10px;
      border-bottom: 1px solid rgba(212, 178, 78, 0.1);
      background: rgba(10, 14, 31, 0.4);
      flex-shrink: 0;
      overflow-x: auto;
      gap: 8px;
    }

    .gen-toolbar::-webkit-scrollbar {
      height: 3px;
    }
    .gen-toolbar::-webkit-scrollbar-thumb {
      background: rgba(212, 178, 78, 0.18);
      border-radius: 2px;
    }

    .gen-toolbar-controls {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: nowrap;
      width: 100%;
    }

    .gen-toolbar-label {
      font-family: 'Cinzel Decorative', serif;
      font-size: 10px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: rgba(212, 178, 78, 0.65);
      flex-shrink: 0;
    }

    .gen-toolbar-sep {
      width: 1px;
      height: 20px;
      background: rgba(212, 178, 78, 0.12);
      flex-shrink: 0;
    }

    .gen-pill-group {
      display: flex;
      gap: 3px;
      flex-shrink: 0;
    }

    .gen-pill {
      padding: 3px 8px;
      background: rgba(10, 14, 31, 0.5);
      border: 1px solid rgba(212, 178, 78, 0.12);
      border-radius: 10px;
      color: rgba(212, 178, 78, 0.65);
      font-family: 'Cormorant Garamond', serif;
      font-size: 11px;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }

    .gen-pill:hover {
      border-color: rgba(212, 178, 78, 0.45);
      color: rgba(212, 178, 78, 0.88);
    }

    .gen-pill.active {
      background: rgba(212, 178, 78, 0.15);
      border-color: rgba(212, 178, 78, 0.55);
      color: rgba(212, 178, 78, 0.95);
    }

    .gen-pill.small {
      font-size: 10px;
      padding: 2px 6px;
    }

    .gen-pill.large {
      font-size: 13px;
      padding: 6px 14px;
      border-radius: 14px;
    }

    .gen-beat-input {
      width: 48px;
      text-align: center;
      font-size: 11px;
      padding: 3px 4px;
    }

    .gen-btn {
      flex-shrink: 0;
    }

    .gen-slider-group {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }

    .gen-slider-label {
      font-size: 9px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: rgba(212, 178, 78, 0.55);
      white-space: nowrap;
    }

    .gen-slider {
      width: 50px;
      height: 3px;
      -webkit-appearance: none;
      appearance: none;
      background: rgba(212, 178, 78, 0.18);
      border-radius: 2px;
      outline: none;
      cursor: pointer;
    }

    .gen-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: rgba(212, 178, 78, 0.75);
      cursor: pointer;
    }

    /* ===== Quick Start Modal ===== */
    .qs-overlay {
      position: fixed;
      inset: 0;
      z-index: 1000;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      backdrop-filter: blur(4px);
    }

    .qs-modal {
      position: relative;
      background: rgba(10, 14, 31, 0.95);
      border: 1px solid rgba(212, 178, 78, 0.2);
      border-radius: 16px;
      padding: 32px 36px;
      max-width: 520px;
      width: 90%;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
    }

    .qs-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 20px;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: rgba(212, 178, 78, 0.92);
      text-align: center;
      margin-bottom: 4px;
    }

    .qs-subtitle {
      font-size: 12px;
      color: rgba(212, 178, 78, 0.55);
      text-align: center;
      margin-bottom: 24px;
      letter-spacing: 0.06em;
    }

    .qs-section {
      margin-bottom: 18px;
    }

    .qs-label {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: rgba(212, 178, 78, 0.65);
      margin-bottom: 8px;
    }

    .qs-pill-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .qs-status {
      font-size: 11px;
      color: rgba(212, 178, 78, 0.65);
      text-align: center;
      min-height: 18px;
      margin-bottom: 8px;
      letter-spacing: 0.04em;
    }

    .qs-create-btn {
      display: block;
      width: 100%;
      padding: 10px 0;
      font-size: 14px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }

    .qs-create-btn:disabled {
      opacity: 0.5;
      cursor: default;
    }

    .qs-close {
      position: absolute;
      top: 12px;
      right: 16px;
      background: none;
      border: none;
      color: rgba(212, 178, 78, 0.55);
      font-size: 20px;
      cursor: pointer;
      padding: 4px;
      line-height: 1;
    }

    .qs-close:hover {
      color: rgba(212, 178, 78, 0.88);
    }

    /* ===== Preview Empty State ===== */
    .editor-preview-empty {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 40px 20px;
      text-align: center;
      opacity: 0.6;
      transition: opacity 0.3s ease;
      pointer-events: none;
      z-index: 1;
    }

    .editor-preview-empty-icon {
      font-size: 48px;
      color: rgba(212, 178, 78, 0.4);
      line-height: 1;
    }

    .editor-preview-empty-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 14px;
      letter-spacing: 0.1em;
      color: rgba(212, 178, 78, 0.55);
      text-transform: uppercase;
    }

    .editor-preview-empty-hint {
      font-size: 11px;
      color: rgba(220, 210, 190, 0.3);
      letter-spacing: 0.04em;
      max-width: 220px;
    }

    .browser-card.qs-card {
      border-color: rgba(212, 178, 78, 0.2);
      color: rgba(212, 178, 78, 0.75);
    }

    .browser-card.qs-card:hover {
      border-color: rgba(212, 178, 78, 0.55);
      color: rgba(212, 178, 78, 0.95);
      background: rgba(212, 178, 78, 0.06);
    }

    .qs-card-icon {
      margin-right: 4px;
    }

    /* ===== Help Icons ===== */
    .editor-help-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      border: 1px solid rgba(212, 178, 78, 0.2);
      color: rgba(212, 178, 78, 0.55);
      font-size: 10px;
      font-weight: 600;
      cursor: help;
      position: relative;
      flex-shrink: 0;
      font-family: 'Cormorant Garamond', serif;
      transition: color 0.2s, border-color 0.2s;
    }
    .editor-help-icon:hover {
      color: rgba(212, 178, 78, 0.88);
      border-color: rgba(212, 178, 78, 0.65);
    }
    .editor-help-tooltip {
      position: absolute;
      bottom: calc(100% + 8px);
      left: 50%;
      transform: translateX(-50%);
      padding: 6px 12px;
      background: rgba(5, 8, 16, 0.95);
      border: 1px solid rgba(212, 178, 78, 0.2);
      border-radius: 6px;
      color: rgba(255, 255, 255, 0.7);
      font-size: 11px;
      font-weight: 400;
      letter-spacing: 0.02em;
      text-transform: none;
      white-space: nowrap;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.2s;
      z-index: 120;
    }
    .editor-help-icon:hover .editor-help-tooltip {
      opacity: 1;
    }

    /* ===== Panel Group Labels ===== */
    .editor-panel-group-label {
      font-size: 9px;
      font-weight: 600;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: rgba(212, 178, 78, 0.45);
      padding: 0 0 4px 4px;
    }

    /* ===== Track Button States (Solo/Mute) ===== */
    .track-solo-active {
      background: rgba(218, 165, 32, 0.15) !important;
      border-color: rgba(218, 165, 32, 0.5) !important;
      color: rgba(218, 165, 32, 0.95) !important;
      box-shadow: 0 0 8px rgba(218, 165, 32, 0.2);
      font-weight: 700;
    }
    .track-mute-active {
      background: rgba(200, 60, 60, 0.12) !important;
      border-color: rgba(200, 60, 60, 0.5) !important;
      color: rgba(200, 60, 60, 0.9) !important;
      box-shadow: 0 0 8px rgba(200, 60, 60, 0.15);
    }

    /* ===== Track Slide-In Animation ===== */
    @keyframes trackSlideIn {
      from {
        opacity: 0;
        transform: translateX(-12px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }
    .track-item-animate {
      animation: trackSlideIn 0.25s ease-out both;
    }
    .track-item.selected .track-color {
      box-shadow: 0 0 6px currentColor;
    }

    /* ===== Button Bounce ===== */
    @keyframes btnBounce {
      0% { transform: scale(1); }
      40% { transform: scale(1.15); }
      100% { transform: scale(1.05); }
    }
  `;
  document.head.appendChild(style);
}
