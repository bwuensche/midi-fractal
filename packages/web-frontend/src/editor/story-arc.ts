import type { Section, SectionType, VisualizationType, VisualTransitionType } from '../types';
import type { StoryCard, StoryTemplate } from '../data/story-templates';
import { STORY_TEMPLATES } from '../data/story-templates';
import { createHelpIcon } from './editor-styles';

// ── Constants ──────────────────────────────────────────────

const VIZ_MODES: VisualizationType[] = [
  'julia', 'mandelbrot', 'domain-warp', 'voronoi',
  'flow-field', 'kaleidoscope', 'reaction-diffusion',
  'constellation', 'eq-landscape',
];

const TRANSITION_TYPES: VisualTransitionType[] = [
  'crossfade', 'hard-cut', 'zoom-punch', 'pull-back',
  'flash-white', 'flash-black', 'bloom-burst', 'ripple',
];

const THEME_IDS = [
  'cosmic', 'warm-jazz', 'neon-electric', 'earth-ambient', 'ocean-deep',
  'fire-forge', 'aurora', 'midnight', 'sunrise', 'crystal',
  'hip-hop-gold', 'world-spice', 'punk-raw', 'gospel-light', 'vapor-wave', 'forest-night',
];

const SECTION_TYPE_ICONS: Record<SectionType, string> = {
  intro: '\u2726',      // four-pointed star
  verse: '\u266A',      // eighth note
  chorus: '\u2605',     // black star
  bridge: '\u2550',     // double horizontal
  outro: '\u2736',      // six-pointed star
  drop: '\u26A1',       // lightning
  breakdown: '\u2756',  // diamond
  buildup: '\u25B2',    // triangle up
  solo: '\u2742',       // asterisk
};

const SECTION_COLORS: Record<SectionType, string> = {
  intro: 'rgba(100, 160, 255, 0.6)',
  verse: 'rgba(100, 200, 100, 0.6)',
  chorus: 'rgba(255, 180, 50, 0.6)',
  bridge: 'rgba(180, 100, 255, 0.6)',
  outro: 'rgba(100, 160, 255, 0.4)',
  drop: 'rgba(255, 80, 80, 0.7)',
  breakdown: 'rgba(80, 80, 255, 0.5)',
  buildup: 'rgba(255, 200, 80, 0.6)',
  solo: 'rgba(255, 100, 200, 0.6)',
};

// ── Internal card state ────────────────────────────────────

interface CardState {
  uid: string;
  narrativeName: string;
  sectionType: SectionType;
  energyLevel: number;
  defaultBeats: number;
  visualMode?: VisualizationType;
  visualTheme?: string;
  transitionIn?: VisualTransitionType;
  expanded: boolean;
}

let _nextUid = 0;
function nextUid(): string {
  return 'sac-' + (++_nextUid);
}

// ── StoryArcBuilder ────────────────────────────────────────

export class StoryArcBuilder {
  private container: HTMLElement;
  private panelEl!: HTMLElement;
  private bodyEl!: HTMLElement;
  private templateSelectEl!: HTMLSelectElement;
  private cardListEl!: HTMLElement;
  private arcBarEl!: HTMLElement;
  private applyBtnEl!: HTMLButtonElement;
  private emptyStateEl!: HTMLElement;

  private cards: CardState[] = [];
  private changeCallback: ((sections: Section[]) => void) | null = null;

  // Drag state
  private dragIndex: number = -1;
  private dropIndex: number = -1;
  private dragGhost: HTMLElement | null = null;

  constructor(container: HTMLElement) {
    this.container = container;
    this.injectStyles();
    this.build();
  }

  // ── Public API ──────────────────────────────────────────

  collapse(): void { this.panelEl.classList.add('collapsed'); }

  loadTemplate(template: StoryTemplate): void {
    this.cards = template.cards.map(c => ({
      uid: nextUid(),
      narrativeName: c.narrativeName,
      sectionType: c.sectionType,
      energyLevel: c.energyLevel,
      defaultBeats: c.defaultBeats,
      visualMode: c.visualMode,
      visualTheme: c.visualTheme,
      transitionIn: c.transitionIn,
      expanded: false,
    }));
    this.render();
  }

  toSections(): Section[] {
    let currentBeat = 1;
    return this.cards.map((card) => {
      const startBeat = currentBeat;
      const endBeat = currentBeat + card.defaultBeats;
      currentBeat = endBeat;
      const section: Section = {
        id: card.uid,
        name: card.narrativeName,
        type: card.sectionType,
        startBeat,
        endBeat,
        energyLevel: card.energyLevel,
      };
      if (card.visualMode) section.visualMode = card.visualMode;
      if (card.visualTheme) section.visualTheme = card.visualTheme;
      if (card.transitionIn) section.transitionIn = card.transitionIn;
      return section;
    });
  }

  onChange(cb: (sections: Section[]) => void): void {
    this.changeCallback = cb;
  }

  setFromSections(sections: Section[]): void {
    this.cards = sections.map(s => ({
      uid: nextUid(),
      narrativeName: s.name,
      sectionType: s.type,
      energyLevel: s.energyLevel,
      defaultBeats: s.endBeat - s.startBeat,
      visualMode: s.visualMode,
      visualTheme: s.visualTheme,
      transitionIn: s.transitionIn,
      expanded: false,
    }));

    // Try to match a template
    this.templateSelectEl.value = '';
    for (const t of STORY_TEMPLATES) {
      if (t.cards.length === this.cards.length &&
          t.cards.every((tc, i) => tc.narrativeName === this.cards[i].narrativeName)) {
        this.templateSelectEl.value = t.id;
        break;
      }
    }
    this.render();
  }

  // ── Build ───────────────────────────────────────────────

  private build(): void {
    this.panelEl = document.createElement('div');
    this.panelEl.className = 'editor-panel sa-panel';

    // Header
    const header = document.createElement('div');
    header.className = 'editor-panel-header';
    const title = document.createElement('div');
    title.className = 'editor-panel-title';
    title.innerHTML = '<span class="editor-panel-chevron">\u25BC</span> Story Arc';
    title.appendChild(createHelpIcon('Choose a template to auto-generate song structure with one click.'));
    header.addEventListener('click', () => this.panelEl.classList.toggle('collapsed'));

    const headerActions = document.createElement('div');
    headerActions.className = 'editor-panel-header-actions';
    const addBtn = document.createElement('button');
    addBtn.className = 'editor-btn small primary';
    addBtn.textContent = '+ Card';
    addBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.addBlankCard();
    });
    headerActions.appendChild(addBtn);

    header.appendChild(title);
    header.appendChild(headerActions);
    this.panelEl.appendChild(header);

    // Body
    this.bodyEl = document.createElement('div');
    this.bodyEl.className = 'editor-panel-body';

    // Template selector row
    const templateRow = document.createElement('div');
    templateRow.className = 'sa-template-row';

    const templateLabel = document.createElement('span');
    templateLabel.className = 'sa-template-label';
    templateLabel.textContent = 'Template';
    templateRow.appendChild(templateLabel);

    this.templateSelectEl = document.createElement('select');
    this.templateSelectEl.className = 'editor-select sa-template-select';
    const defaultOpt = document.createElement('option');
    defaultOpt.value = '';
    defaultOpt.textContent = 'Choose a narrative arc...';
    this.templateSelectEl.appendChild(defaultOpt);
    for (const t of STORY_TEMPLATES) {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = t.name;
      this.templateSelectEl.appendChild(opt);
    }
    this.templateSelectEl.addEventListener('change', () => {
      const t = STORY_TEMPLATES.find(x => x.id === this.templateSelectEl.value);
      if (t) this.loadTemplate(t);
    });
    templateRow.appendChild(this.templateSelectEl);
    this.bodyEl.appendChild(templateRow);

    // Energy arc bar
    this.arcBarEl = document.createElement('div');
    this.arcBarEl.className = 'sa-arc-bar';
    this.bodyEl.appendChild(this.arcBarEl);

    // Card list
    this.cardListEl = document.createElement('div');
    this.cardListEl.className = 'sa-card-list';
    this.bodyEl.appendChild(this.cardListEl);

    // Empty state
    this.emptyStateEl = document.createElement('div');
    this.emptyStateEl.className = 'sa-empty';
    this.emptyStateEl.textContent = 'Choose a template or add cards to build your story';
    this.bodyEl.appendChild(this.emptyStateEl);

    // Apply button
    this.applyBtnEl = document.createElement('button');
    this.applyBtnEl.className = 'editor-btn primary sa-apply-btn';
    this.applyBtnEl.textContent = 'Apply to Composition';
    this.applyBtnEl.addEventListener('click', () => this.applyToComposition());
    this.bodyEl.appendChild(this.applyBtnEl);

    this.panelEl.appendChild(this.bodyEl);
    this.container.appendChild(this.panelEl);

    this.render();
  }

  // ── Rendering ───────────────────────────────────────────

  private render(): void {
    const hasCards = this.cards.length > 0;

    this.emptyStateEl.style.display = hasCards ? 'none' : 'block';
    this.applyBtnEl.style.display = hasCards ? 'block' : 'none';
    this.arcBarEl.style.display = hasCards ? 'flex' : 'none';
    this.cardListEl.style.display = hasCards ? 'flex' : 'none';

    this.renderArcBar();
    this.renderCards();
  }

  private renderArcBar(): void {
    this.arcBarEl.innerHTML = '';
    if (this.cards.length === 0) return;

    const totalBeats = this.cards.reduce((s, c) => s + c.defaultBeats, 0);
    for (const card of this.cards) {
      const seg = document.createElement('div');
      seg.className = 'sa-arc-segment';
      const widthPct = (card.defaultBeats / totalBeats) * 100;
      seg.style.flex = `0 0 ${widthPct}%`;

      const fill = document.createElement('div');
      fill.className = 'sa-arc-fill';
      fill.style.height = `${Math.round(card.energyLevel * 100)}%`;
      fill.style.background = SECTION_COLORS[card.sectionType] || 'rgba(212, 178, 78, 0.65)';
      seg.appendChild(fill);

      const label = document.createElement('div');
      label.className = 'sa-arc-label';
      label.textContent = card.narrativeName;
      seg.appendChild(label);

      this.arcBarEl.appendChild(seg);
    }
  }

  private renderCards(): void {
    this.cardListEl.innerHTML = '';
    for (let i = 0; i < this.cards.length; i++) {
      const card = this.cards[i];

      // Drop indicator before
      const dropBefore = document.createElement('div');
      dropBefore.className = 'sa-drop-indicator';
      dropBefore.dataset.dropIndex = String(i);
      this.setupDropTarget(dropBefore, i);
      this.cardListEl.appendChild(dropBefore);

      // Card element
      const el = this.createCardElement(card, i);
      this.cardListEl.appendChild(el);
    }

    // Drop indicator after last
    if (this.cards.length > 0) {
      const dropAfter = document.createElement('div');
      dropAfter.className = 'sa-drop-indicator';
      dropAfter.dataset.dropIndex = String(this.cards.length);
      this.setupDropTarget(dropAfter, this.cards.length);
      this.cardListEl.appendChild(dropAfter);
    }
  }

  private createCardElement(card: CardState, index: number): HTMLElement {
    const el = document.createElement('div');
    el.className = 'sa-card' + (card.expanded ? ' expanded' : '');
    el.draggable = true;
    el.dataset.index = String(index);

    // Drag events
    el.addEventListener('dragstart', (e) => this.onDragStart(e, index));
    el.addEventListener('dragend', () => this.onDragEnd());
    el.addEventListener('dragover', (e) => e.preventDefault());

    // Card header (always visible)
    const headerRow = document.createElement('div');
    headerRow.className = 'sa-card-header';

    // Drag handle
    const handle = document.createElement('div');
    handle.className = 'sa-card-handle';
    handle.textContent = '\u2261';
    headerRow.appendChild(handle);

    // Section type pill
    const typePill = document.createElement('div');
    typePill.className = 'sa-card-type-pill';
    typePill.style.borderColor = SECTION_COLORS[card.sectionType] || 'rgba(212,178,78,0.45)';
    typePill.textContent = `${SECTION_TYPE_ICONS[card.sectionType] || ''} ${card.sectionType}`;
    headerRow.appendChild(typePill);

    // Narrative name
    const nameEl = document.createElement('div');
    nameEl.className = 'sa-card-name';
    nameEl.textContent = card.narrativeName;
    headerRow.appendChild(nameEl);

    // Energy bar
    const energyWrap = document.createElement('div');
    energyWrap.className = 'sa-card-energy-wrap';
    const energyBar = document.createElement('div');
    energyBar.className = 'sa-card-energy-bar';
    const energyFill = document.createElement('div');
    energyFill.className = 'sa-card-energy-fill';
    energyFill.style.width = `${Math.round(card.energyLevel * 100)}%`;
    energyBar.appendChild(energyFill);
    energyWrap.appendChild(energyBar);
    const energyLabel = document.createElement('span');
    energyLabel.className = 'sa-card-energy-label';
    energyLabel.textContent = `${Math.round(card.energyLevel * 100)}%`;
    energyWrap.appendChild(energyLabel);
    headerRow.appendChild(energyWrap);

    // Beats badge
    const beatsBadge = document.createElement('div');
    beatsBadge.className = 'sa-card-beats';
    beatsBadge.textContent = `${card.defaultBeats}b`;
    headerRow.appendChild(beatsBadge);

    // Expand/collapse button
    const expandBtn = document.createElement('button');
    expandBtn.className = 'sa-card-expand-btn';
    expandBtn.textContent = card.expanded ? '\u25B4' : '\u25BE';
    expandBtn.title = card.expanded ? 'Collapse' : 'Expand';
    expandBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      card.expanded = !card.expanded;
      this.render();
    });
    headerRow.appendChild(expandBtn);

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'sa-card-delete-btn';
    deleteBtn.textContent = '\u00D7';
    deleteBtn.title = 'Remove card';
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.cards.splice(index, 1);
      this.render();
    });
    headerRow.appendChild(deleteBtn);

    el.appendChild(headerRow);

    // Click header to toggle
    headerRow.addEventListener('click', () => {
      card.expanded = !card.expanded;
      this.render();
    });

    // Expanded details
    if (card.expanded) {
      const details = this.createCardDetails(card, index);
      el.appendChild(details);
    }

    return el;
  }

  private createCardDetails(card: CardState, index: number): HTMLElement {
    const details = document.createElement('div');
    details.className = 'sa-card-details';

    // Row 1: Name + Section type
    const row1 = document.createElement('div');
    row1.className = 'sa-details-row';

    row1.appendChild(this.labeledField('Name', () => {
      const input = document.createElement('input');
      input.className = 'editor-input sa-detail-input';
      input.value = card.narrativeName;
      input.addEventListener('change', () => {
        card.narrativeName = input.value.trim() || card.sectionType;
        this.render();
      });
      return input;
    }));

    row1.appendChild(this.labeledField('Type', () => {
      const select = document.createElement('select');
      select.className = 'editor-select sa-detail-select';
      for (const st of ['intro', 'verse', 'chorus', 'bridge', 'outro', 'drop', 'breakdown', 'buildup', 'solo'] as SectionType[]) {
        const opt = document.createElement('option');
        opt.value = st;
        opt.textContent = `${SECTION_TYPE_ICONS[st]} ${st}`;
        if (st === card.sectionType) opt.selected = true;
        select.appendChild(opt);
      }
      select.addEventListener('change', () => {
        card.sectionType = select.value as SectionType;
        this.render();
      });
      return select;
    }));

    details.appendChild(row1);

    // Row 2: Energy + Beats
    const row2 = document.createElement('div');
    row2.className = 'sa-details-row';

    row2.appendChild(this.labeledField('Energy', () => {
      const wrap = document.createElement('div');
      wrap.className = 'sa-slider-wrap';
      const slider = document.createElement('input');
      slider.type = 'range';
      slider.min = '0';
      slider.max = '100';
      slider.value = String(Math.round(card.energyLevel * 100));
      slider.className = 'sa-detail-slider';
      const val = document.createElement('span');
      val.className = 'sa-slider-value';
      val.textContent = `${Math.round(card.energyLevel * 100)}%`;
      slider.addEventListener('input', () => {
        const v = parseInt(slider.value);
        card.energyLevel = v / 100;
        val.textContent = `${v}%`;
      });
      slider.addEventListener('change', () => this.render());
      wrap.appendChild(slider);
      wrap.appendChild(val);
      return wrap;
    }));

    row2.appendChild(this.labeledField('Beats', () => {
      const input = document.createElement('input');
      input.className = 'editor-input sa-detail-input';
      input.type = 'number';
      input.min = '4';
      input.step = '4';
      input.value = String(card.defaultBeats);
      input.style.width = '60px';
      input.addEventListener('change', () => {
        card.defaultBeats = Math.max(4, parseInt(input.value) || 16);
        this.render();
      });
      return input;
    }));

    details.appendChild(row2);

    // Row 3: Visual overrides
    const row3 = document.createElement('div');
    row3.className = 'sa-details-row';

    row3.appendChild(this.labeledField('Mode', () => {
      const select = document.createElement('select');
      select.className = 'editor-select sa-detail-select';
      const def = document.createElement('option');
      def.value = '';
      def.textContent = 'Auto';
      select.appendChild(def);
      for (const m of VIZ_MODES) {
        const opt = document.createElement('option');
        opt.value = m;
        opt.textContent = m;
        if (m === card.visualMode) opt.selected = true;
        select.appendChild(opt);
      }
      select.addEventListener('change', () => {
        card.visualMode = select.value as VisualizationType || undefined;
      });
      return select;
    }));

    row3.appendChild(this.labeledField('Theme', () => {
      const select = document.createElement('select');
      select.className = 'editor-select sa-detail-select';
      const def = document.createElement('option');
      def.value = '';
      def.textContent = 'Auto';
      select.appendChild(def);
      for (const t of THEME_IDS) {
        const opt = document.createElement('option');
        opt.value = t;
        opt.textContent = t;
        if (t === card.visualTheme) opt.selected = true;
        select.appendChild(opt);
      }
      select.addEventListener('change', () => {
        card.visualTheme = select.value || undefined;
      });
      return select;
    }));

    row3.appendChild(this.labeledField('Transition', () => {
      const select = document.createElement('select');
      select.className = 'editor-select sa-detail-select';
      const def = document.createElement('option');
      def.value = '';
      def.textContent = 'None';
      select.appendChild(def);
      for (const tr of TRANSITION_TYPES) {
        const opt = document.createElement('option');
        opt.value = tr;
        opt.textContent = tr;
        if (tr === card.transitionIn) opt.selected = true;
        select.appendChild(opt);
      }
      select.addEventListener('change', () => {
        card.transitionIn = select.value as VisualTransitionType || undefined;
      });
      return select;
    }));

    details.appendChild(row3);

    return details;
  }

  private labeledField(label: string, buildControl: () => HTMLElement): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'sa-field';
    const lbl = document.createElement('div');
    lbl.className = 'sa-field-label';
    lbl.textContent = label;
    wrap.appendChild(lbl);
    wrap.appendChild(buildControl());
    return wrap;
  }

  // ── Drag & Drop ─────────────────────────────────────────

  private onDragStart(e: DragEvent, index: number): void {
    this.dragIndex = index;
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(index));
    }
    // Add dragging class after a tick so the browser captures the element first
    const target = e.currentTarget as HTMLElement;
    requestAnimationFrame(() => target.classList.add('dragging'));
  }

  private onDragEnd(): void {
    this.dragIndex = -1;
    this.dropIndex = -1;
    // Remove all drag classes
    const dragging = this.cardListEl.querySelectorAll('.dragging');
    dragging.forEach(el => el.classList.remove('dragging'));
    const indicators = this.cardListEl.querySelectorAll('.sa-drop-indicator.active');
    indicators.forEach(el => el.classList.remove('active'));
  }

  private setupDropTarget(el: HTMLElement, targetIndex: number): void {
    el.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (this.dragIndex === -1) return;
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      this.dropIndex = targetIndex;
      // Highlight this indicator
      const allIndicators = this.cardListEl.querySelectorAll('.sa-drop-indicator');
      allIndicators.forEach(ind => ind.classList.remove('active'));
      el.classList.add('active');
    });

    el.addEventListener('dragleave', () => {
      el.classList.remove('active');
    });

    el.addEventListener('drop', (e) => {
      e.preventDefault();
      el.classList.remove('active');
      if (this.dragIndex === -1) return;

      const fromIndex = this.dragIndex;
      let toIndex = targetIndex;

      if (fromIndex === toIndex || fromIndex + 1 === toIndex) {
        // No move needed
        this.dragIndex = -1;
        return;
      }

      // Remove the card
      const [moved] = this.cards.splice(fromIndex, 1);
      // Adjust target index if it was after the removed element
      if (toIndex > fromIndex) toIndex--;
      this.cards.splice(toIndex, 0, moved);

      this.dragIndex = -1;
      this.dropIndex = -1;
      this.render();
    });
  }

  // ── Actions ─────────────────────────────────────────────

  private addBlankCard(): void {
    this.cards.push({
      uid: nextUid(),
      narrativeName: 'New Section',
      sectionType: 'verse',
      energyLevel: 0.5,
      defaultBeats: 16,
      expanded: true,
    });
    this.render();

    // Scroll to the new card
    requestAnimationFrame(() => {
      const lastCard = this.cardListEl.querySelector('.sa-card:last-of-type');
      if (lastCard) lastCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  private applyToComposition(): void {
    if (this.cards.length === 0) return;
    const sections = this.toSections();
    if (this.changeCallback) {
      this.changeCallback(sections);
    }
  }

  // ── Styles ──────────────────────────────────────────────

  private stylesInjected = false;

  private injectStyles(): void {
    if (this.stylesInjected) return;
    this.stylesInjected = true;

    const existing = document.getElementById('story-arc-styles');
    if (existing) return;

    const style = document.createElement('style');
    style.id = 'story-arc-styles';
    style.textContent = `
      /* ===== Story Arc Panel ===== */
      .sa-panel {
        min-height: 0;
      }

      /* ===== Template Selector ===== */
      .sa-template-row {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 10px;
      }

      .sa-template-label {
        font-size: 10px;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: rgba(212, 178, 78, 0.55);
        flex-shrink: 0;
      }

      .sa-template-select {
        flex: 1;
        font-size: 12px;
      }

      /* ===== Energy Arc Bar ===== */
      .sa-arc-bar {
        display: flex;
        height: 40px;
        gap: 1px;
        border-radius: 6px;
        overflow: hidden;
        background: rgba(0, 0, 0, 0.35);
        margin-bottom: 10px;
        border: 1px solid rgba(212, 178, 78, 0.06);
      }

      .sa-arc-segment {
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        align-items: center;
        position: relative;
        min-width: 0;
        overflow: hidden;
      }

      .sa-arc-fill {
        width: 100%;
        border-radius: 2px 2px 0 0;
        transition: height 0.3s ease;
        position: relative;
      }

      .sa-arc-fill::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(to top, transparent, rgba(255, 255, 255, 0.15));
        pointer-events: none;
      }

      .sa-arc-label {
        position: absolute;
        bottom: 2px;
        left: 0;
        right: 0;
        text-align: center;
        font-size: 8px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: rgba(255, 255, 255, 0.55);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        padding: 0 2px;
        pointer-events: none;
      }

      /* ===== Card List ===== */
      .sa-card-list {
        display: flex;
        flex-direction: column;
        gap: 0;
        margin-bottom: 10px;
        max-height: 340px;
        overflow-y: auto;
        padding-right: 2px;
      }

      .sa-card-list::-webkit-scrollbar {
        width: 3px;
      }
      .sa-card-list::-webkit-scrollbar-thumb {
        background: rgba(212, 178, 78, 0.18);
        border-radius: 2px;
      }

      /* ===== Drop Indicator ===== */
      .sa-drop-indicator {
        height: 0;
        transition: height 0.15s ease, background 0.15s ease;
        border-radius: 3px;
        margin: 0 4px;
        flex-shrink: 0;
      }

      .sa-drop-indicator.active {
        height: 4px;
        background: rgba(212, 178, 78, 0.65);
        box-shadow: 0 0 8px rgba(212, 178, 78, 0.3);
        margin: 2px 4px;
      }

      /* ===== Card ===== */
      .sa-card {
        background: rgba(8, 12, 24, 0.65);
        border: 1px solid rgba(212, 178, 78, 0.12);
        border-radius: 8px;
        margin: 2px 0;
        transition: all 0.25s ease;
        backdrop-filter: blur(6px);
        overflow: hidden;
      }

      .sa-card:hover {
        border-color: rgba(212, 178, 78, 0.2);
        background: rgba(10, 14, 31, 0.75);
      }

      .sa-card.expanded {
        border-color: rgba(212, 178, 78, 0.25);
        background: rgba(10, 14, 31, 0.8);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
      }

      .sa-card.dragging {
        opacity: 0.4;
        transform: scale(0.97);
        border-color: rgba(212, 178, 78, 0.3);
      }

      /* ===== Card Header ===== */
      .sa-card-header {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 10px;
        cursor: pointer;
        user-select: none;
      }

      .sa-card-handle {
        font-size: 16px;
        color: rgba(212, 178, 78, 0.4);
        cursor: grab;
        line-height: 1;
        flex-shrink: 0;
        transition: color 0.2s;
      }

      .sa-card-handle:hover {
        color: rgba(212, 178, 78, 0.65);
      }

      .sa-card-handle:active {
        cursor: grabbing;
      }

      .sa-card-type-pill {
        font-size: 9px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        padding: 2px 6px;
        border-radius: 4px;
        border: 1px solid rgba(212, 178, 78, 0.2);
        background: rgba(10, 14, 31, 0.5);
        color: rgba(255, 255, 255, 0.65);
        flex-shrink: 0;
        white-space: nowrap;
      }

      .sa-card-name {
        flex: 1;
        min-width: 0;
        font-family: 'Cinzel Decorative', serif;
        font-size: 12px;
        letter-spacing: 0.08em;
        color: rgba(212, 178, 78, 0.92);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* ===== Card Energy ===== */
      .sa-card-energy-wrap {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
      }

      .sa-card-energy-bar {
        width: 40px;
        height: 6px;
        background: rgba(255, 255, 255, 0.06);
        border-radius: 3px;
        overflow: hidden;
      }

      .sa-card-energy-fill {
        height: 100%;
        background: linear-gradient(90deg, rgba(212, 178, 78, 0.55), rgba(212, 178, 78, 0.8));
        border-radius: 3px;
        transition: width 0.3s ease;
      }

      .sa-card-energy-label {
        font-size: 9px;
        color: rgba(212, 178, 78, 0.55);
        min-width: 24px;
        text-align: right;
      }

      .sa-card-beats {
        font-size: 9px;
        color: rgba(212, 178, 78, 0.6);
        background: rgba(212, 178, 78, 0.05);
        padding: 1px 5px;
        border-radius: 6px;
        flex-shrink: 0;
      }

      .sa-card-expand-btn {
        background: none;
        border: none;
        color: rgba(212, 178, 78, 0.45);
        font-size: 12px;
        cursor: pointer;
        padding: 2px 4px;
        line-height: 1;
        transition: color 0.2s;
        flex-shrink: 0;
      }

      .sa-card-expand-btn:hover {
        color: rgba(212, 178, 78, 0.8);
      }

      .sa-card-delete-btn {
        background: none;
        border: none;
        color: rgba(200, 60, 60, 0.3);
        font-size: 14px;
        cursor: pointer;
        padding: 2px 4px;
        line-height: 1;
        transition: color 0.2s;
        flex-shrink: 0;
      }

      .sa-card-delete-btn:hover {
        color: rgba(200, 60, 60, 0.8);
      }

      /* ===== Card Details (expanded) ===== */
      .sa-card-details {
        padding: 4px 10px 10px 10px;
        border-top: 1px solid rgba(212, 178, 78, 0.06);
        display: flex;
        flex-direction: column;
        gap: 8px;
        animation: sa-expand-in 0.2s ease;
      }

      @keyframes sa-expand-in {
        from {
          opacity: 0;
          max-height: 0;
          padding-top: 0;
          padding-bottom: 0;
        }
        to {
          opacity: 1;
          max-height: 200px;
          padding-top: 4px;
          padding-bottom: 10px;
        }
      }

      .sa-details-row {
        display: flex;
        gap: 8px;
        align-items: flex-end;
        flex-wrap: wrap;
      }

      .sa-field {
        display: flex;
        flex-direction: column;
        gap: 3px;
        flex: 1;
        min-width: 70px;
      }

      .sa-field-label {
        font-size: 9px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: rgba(212, 178, 78, 0.5);
      }

      .sa-detail-input {
        font-size: 12px;
        padding: 4px 8px;
      }

      .sa-detail-select {
        font-size: 11px;
        padding: 4px 6px;
      }

      .sa-slider-wrap {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .sa-detail-slider {
        flex: 1;
        height: 4px;
        -webkit-appearance: none;
        appearance: none;
        background: rgba(212, 178, 78, 0.15);
        border-radius: 2px;
        outline: none;
        cursor: pointer;
      }

      .sa-detail-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: rgba(212, 178, 78, 0.75);
        border: 1px solid rgba(212, 178, 78, 0.3);
        cursor: pointer;
        transition: background 0.2s;
      }

      .sa-detail-slider::-webkit-slider-thumb:hover {
        background: rgba(212, 178, 78, 0.92);
      }

      .sa-slider-value {
        font-size: 10px;
        color: rgba(212, 178, 78, 0.65);
        min-width: 28px;
        text-align: right;
      }

      /* ===== Empty State ===== */
      .sa-empty {
        text-align: center;
        padding: 20px 12px;
        color: rgba(212, 178, 78, 0.4);
        font-size: 12px;
        letter-spacing: 0.04em;
        line-height: 1.5;
      }

      /* ===== Apply Button ===== */
      .sa-apply-btn {
        display: block;
        width: 100%;
        text-align: center;
        padding: 8px 0;
        font-size: 12px;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        margin-top: 2px;
      }
    `;
    document.head.appendChild(style);
  }
}
