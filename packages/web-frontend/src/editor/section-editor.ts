import { toast } from '../ui/toast';
import { createHelpIcon } from './editor-styles';
import { attachSliderFill } from '../ui/slider-fill';
import type { Section, SectionType, VisualizationType, VisualTransitionType, ClientMessage } from '../types';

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

const SECTION_COLORS: Record<SectionType, string> = {
  intro: 'rgba(100, 160, 255, 0.5)',
  verse: 'rgba(100, 200, 100, 0.5)',
  chorus: 'rgba(255, 180, 50, 0.5)',
  bridge: 'rgba(180, 100, 255, 0.5)',
  outro: 'rgba(100, 160, 255, 0.3)',
  drop: 'rgba(255, 80, 80, 0.6)',
  breakdown: 'rgba(80, 80, 255, 0.4)',
  buildup: 'rgba(255, 200, 80, 0.5)',
  solo: 'rgba(255, 100, 200, 0.5)',
};

export class SectionEditor {
  private container: HTMLElement;
  private send: (msg: ClientMessage) => boolean;
  private sections: Section[] = [];
  private totalBeats = 64;
  private timelineEl: HTMLElement;
  private listEl: HTMLElement;
  private panelEl: HTMLElement;

  constructor(container: HTMLElement, send: (msg: ClientMessage) => boolean) {
    this.container = container;
    this.send = send;

    this.panelEl = document.createElement('div');
    this.panelEl.className = 'editor-panel';

    const header = document.createElement('div');
    header.className = 'editor-panel-header';
    const title = document.createElement('div');
    title.className = 'editor-panel-title';
    title.innerHTML = '<span class="editor-panel-chevron">\u25BC</span> Sections';
    title.appendChild(createHelpIcon('Sections define song structure (intro, verse, chorus). They drive visual transitions.'));
    header.addEventListener('click', () => this.toggle());

    const headerActions = document.createElement('div');
    headerActions.className = 'editor-panel-header-actions';
    const addBtn = document.createElement('button');
    addBtn.className = 'editor-btn small primary';
    addBtn.textContent = '+ Add';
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

    // Timeline visualization
    this.timelineEl = document.createElement('div');
    this.timelineEl.className = 'section-timeline';
    body.appendChild(this.timelineEl);

    // Section list
    this.listEl = document.createElement('div');
    this.listEl.className = 'section-list';
    body.appendChild(this.listEl);

    this.panelEl.appendChild(body);
    this.container.appendChild(this.panelEl);
    this.render();
  }

  collapse(): void { this.panelEl.classList.add('collapsed'); }
  expand(): void { this.panelEl.classList.remove('collapsed'); }
  toggle(): void { this.panelEl.classList.toggle('collapsed'); }

  updateSections(sections: Section[]): void {
    this.sections = sections;
    if (sections.length > 0) {
      this.totalBeats = Math.max(...sections.map(s => s.endBeat));
    }
    this.render();
  }

  private render(): void {
    // Timeline
    this.timelineEl.innerHTML = '';
    if (this.sections.length === 0) {
      this.timelineEl.style.display = 'none';
    } else {
      this.timelineEl.style.display = 'flex';
      for (const section of this.sections) {
        const block = document.createElement('div');
        block.className = 'section-block';
        const width = ((section.endBeat - section.startBeat) / this.totalBeats) * 100;
        block.style.flex = `0 0 ${width}%`;
        block.style.background = SECTION_COLORS[section.type] || 'rgba(128,128,128,0.3)';
        block.textContent = section.name;
        block.title = `${section.type} (beats ${section.startBeat}-${section.endBeat})`;
        this.timelineEl.appendChild(block);
      }
    }

    // List
    this.listEl.innerHTML = '';
    if (this.sections.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'text-align: center; padding: 12px; color: rgba(212,178,78,0.45); font-size: 11px;';
      empty.textContent = 'No sections defined';
      this.listEl.appendChild(empty);
      return;
    }

    for (const section of this.sections) {
      const item = document.createElement('div');
      item.className = 'section-item';

      const dot = document.createElement('div');
      dot.className = 'section-color-dot';
      dot.style.background = SECTION_COLORS[section.type] || 'rgba(128,128,128,0.5)';
      item.appendChild(dot);

      const info = document.createElement('div');
      info.className = 'section-item-info';
      info.textContent = `${section.name} (${section.type})`;
      item.appendChild(info);

      const beats = document.createElement('div');
      beats.className = 'section-item-beats';
      beats.textContent = `${section.startBeat}-${section.endBeat}`;
      item.appendChild(beats);

      // Energy mini-bar
      const energyBar = document.createElement('div');
      energyBar.className = 'section-energy-bar';
      const energyFill = document.createElement('div');
      energyFill.className = 'section-energy-fill';
      energyFill.style.width = `${Math.round(section.energyLevel * 100)}%`;
      energyBar.appendChild(energyFill);
      energyBar.title = `Energy: ${Math.round(section.energyLevel * 100)}%`;
      item.appendChild(energyBar);

      // Visual override badges
      if (section.visualMode) {
        const badge = document.createElement('span');
        badge.className = 'section-override-badge mode';
        badge.textContent = section.visualMode.slice(0, 4);
        badge.title = `Mode: ${section.visualMode}`;
        item.appendChild(badge);
      }
      if (section.visualTheme) {
        const badge = document.createElement('span');
        badge.className = 'section-override-badge theme';
        badge.textContent = section.visualTheme.slice(0, 5);
        badge.title = `Theme: ${section.visualTheme}`;
        item.appendChild(badge);
      }
      if (section.transitionIn) {
        const badge = document.createElement('span');
        badge.className = 'section-override-badge transition';
        badge.textContent = section.transitionIn.slice(0, 5);
        badge.title = `Transition: ${section.transitionIn}`;
        item.appendChild(badge);
      }

      const delBtn = document.createElement('button');
      delBtn.className = 'editor-btn small danger';
      delBtn.textContent = 'Del';
      delBtn.addEventListener('click', () => {
        this.send({ type: 'remove_section', sectionId: section.id });
        toast.show('Section removed', 'info');
      });
      item.appendChild(delBtn);

      this.listEl.appendChild(item);
    }
  }

  private showAddForm(): void {
    if (this.listEl.querySelector('.add-section-form')) return;

    const form = document.createElement('div');
    form.className = 'section-item add-section-form';
    form.style.flexDirection = 'column';
    form.style.gap = '6px';
    form.style.padding = '8px';

    const row1 = document.createElement('div');
    row1.style.display = 'flex';
    row1.style.gap = '6px';

    const nameInput = document.createElement('input');
    nameInput.className = 'editor-input';
    nameInput.placeholder = 'Name';
    nameInput.style.flex = '1';
    row1.appendChild(nameInput);

    const typeSelect = document.createElement('select');
    typeSelect.className = 'editor-select';
    for (const t of ['intro', 'verse', 'chorus', 'bridge', 'outro', 'drop', 'breakdown', 'buildup', 'solo']) {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = t;
      typeSelect.appendChild(opt);
    }
    row1.appendChild(typeSelect);
    form.appendChild(row1);

    const row2 = document.createElement('div');
    row2.style.display = 'flex';
    row2.style.gap = '6px';
    row2.style.alignItems = 'center';

    const startLabel = document.createElement('span');
    startLabel.style.cssText = 'font-size: 10px; color: rgba(212,178,78,0.55);';
    startLabel.textContent = 'Start:';
    row2.appendChild(startLabel);

    const startInput = document.createElement('input');
    startInput.className = 'editor-input';
    startInput.type = 'number';
    startInput.min = '1';
    startInput.value = '1';
    startInput.style.width = '50px';
    row2.appendChild(startInput);

    const endLabel = document.createElement('span');
    endLabel.style.cssText = 'font-size: 10px; color: rgba(212,178,78,0.55);';
    endLabel.textContent = 'End:';
    row2.appendChild(endLabel);

    const endInput = document.createElement('input');
    endInput.className = 'editor-input';
    endInput.type = 'number';
    endInput.min = '2';
    endInput.value = '17';
    endInput.style.width = '50px';
    row2.appendChild(endInput);
    form.appendChild(row2);

    // Row 3: Energy + visual overrides
    const row3 = document.createElement('div');
    row3.style.display = 'flex';
    row3.style.gap = '6px';
    row3.style.alignItems = 'center';
    row3.style.flexWrap = 'wrap';

    const energyLabel = document.createElement('span');
    energyLabel.style.cssText = 'font-size: 10px; color: rgba(212,178,78,0.55);';
    energyLabel.textContent = 'Energy:';
    row3.appendChild(energyLabel);

    const energySlider = document.createElement('input');
    energySlider.type = 'range';
    energySlider.min = '0';
    energySlider.max = '100';
    energySlider.value = '50';
    energySlider.style.cssText = 'width: 60px; height: 4px; -webkit-appearance: none; appearance: none; background: rgba(255,255,255,0.1); border-radius: 2px; outline: none; cursor: pointer;';
    attachSliderFill(energySlider);
    row3.appendChild(energySlider);

    const energyValue = document.createElement('span');
    energyValue.style.cssText = 'font-size: 10px; color: rgba(212,178,78,0.65); min-width: 24px;';
    energyValue.textContent = '50%';
    energySlider.addEventListener('input', () => {
      energyValue.textContent = energySlider.value + '%';
    });
    row3.appendChild(energyValue);
    form.appendChild(row3);

    // Row 4: Visual overrides (mode, theme, transition)
    const row4 = document.createElement('div');
    row4.style.display = 'flex';
    row4.style.gap = '4px';
    row4.style.alignItems = 'center';

    const modeSelect = document.createElement('select');
    modeSelect.className = 'editor-select';
    modeSelect.style.fontSize = '10px';
    const modeDefault = document.createElement('option');
    modeDefault.value = '';
    modeDefault.textContent = 'Mode: auto';
    modeSelect.appendChild(modeDefault);
    for (const m of VIZ_MODES) {
      const opt = document.createElement('option');
      opt.value = m;
      opt.textContent = m;
      modeSelect.appendChild(opt);
    }
    row4.appendChild(modeSelect);

    const themeSelect = document.createElement('select');
    themeSelect.className = 'editor-select';
    themeSelect.style.fontSize = '10px';
    const themeDefault = document.createElement('option');
    themeDefault.value = '';
    themeDefault.textContent = 'Theme: auto';
    themeSelect.appendChild(themeDefault);
    for (const t of THEME_IDS) {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = t;
      themeSelect.appendChild(opt);
    }
    row4.appendChild(themeSelect);

    const transitionSelect = document.createElement('select');
    transitionSelect.className = 'editor-select';
    transitionSelect.style.fontSize = '10px';
    const transDefault = document.createElement('option');
    transDefault.value = '';
    transDefault.textContent = 'Transition: none';
    transitionSelect.appendChild(transDefault);
    for (const tr of TRANSITION_TYPES) {
      const opt = document.createElement('option');
      opt.value = tr;
      opt.textContent = tr;
      transitionSelect.appendChild(opt);
    }
    row4.appendChild(transitionSelect);
    form.appendChild(row4);

    // Row 5: Buttons
    const row5 = document.createElement('div');
    row5.style.display = 'flex';
    row5.style.gap = '6px';
    row5.style.justifyContent = 'flex-end';

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'editor-btn small';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', () => form.remove());
    row5.appendChild(cancelBtn);

    const addBtn = document.createElement('button');
    addBtn.className = 'editor-btn small primary';
    addBtn.textContent = 'Add';
    addBtn.addEventListener('click', () => {
      const type = typeSelect.value as SectionType;
      const name = nameInput.value.trim() || type.charAt(0).toUpperCase() + type.slice(1);
      const startBeat = parseInt(startInput.value) || 1;
      const endBeat = parseInt(endInput.value) || startBeat + 16;

      const section: any = {
        name, type, startBeat, endBeat,
        energyLevel: parseInt(energySlider.value) / 100,
      };
      if (modeSelect.value) section.visualMode = modeSelect.value;
      if (themeSelect.value) section.visualTheme = themeSelect.value;
      if (transitionSelect.value) section.transitionIn = transitionSelect.value;

      const sent = this.send({
        type: 'add_section',
        section,
      });
      if (sent) {
        form.remove();
        toast.show('Section added', 'success');
      } else {
        let errEl = form.querySelector('.add-section-error') as HTMLElement;
        if (!errEl) {
          errEl = document.createElement('div');
          errEl.className = 'add-section-error';
          errEl.style.cssText = 'color: #ef4444; font-size: 11px; text-align: center; margin-top: 4px;';
          form.appendChild(errEl);
        }
        errEl.textContent = 'Not connected to server. Check that the MCP server is running.';
      }
    });
    row5.appendChild(addBtn);

    form.appendChild(row5);
    this.listEl.insertBefore(form, this.listEl.firstChild);
    nameInput.focus();
  }
}
