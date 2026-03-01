export interface TabConfig {
  id: string;
  label: string;
  icon: string;
  content: HTMLElement;
}

type TabChangeCallback = (tabId: string) => void;

export class RightPanel {
  private container: HTMLElement;
  private tabBar: HTMLElement;
  private contentArea: HTMLElement;
  private tabs = new Map<string, { button: HTMLElement; pane: HTMLElement }>();
  private activeTabId = '';
  private changeCallbacks: TabChangeCallback[] = [];

  constructor(container: HTMLElement) {
    this.container = container;

    // Tab bar
    this.tabBar = document.createElement('div');
    this.tabBar.className = 'editor-right-tabs';
    this.container.appendChild(this.tabBar);

    // Content area
    this.contentArea = document.createElement('div');
    this.contentArea.className = 'editor-right-content';
    this.container.appendChild(this.contentArea);
  }

  addTab(id: string, label: string, icon: string, content: HTMLElement): void {
    // Tab button
    const button = document.createElement('button');
    button.className = 'editor-right-tab';
    button.innerHTML = `<span class="editor-right-tab-icon">${icon}</span>${label}`;
    button.addEventListener('click', () => this.switchTab(id));
    this.tabBar.appendChild(button);

    // Tab pane
    const pane = document.createElement('div');
    pane.className = 'editor-right-tab-pane';
    pane.style.display = 'none';
    pane.appendChild(content);
    this.contentArea.appendChild(pane);

    this.tabs.set(id, { button, pane });

    // Auto-activate first tab
    if (this.tabs.size === 1) {
      this.switchTab(id);
    }
  }

  switchTab(id: string): void {
    if (id === this.activeTabId) return;
    const entry = this.tabs.get(id);
    if (!entry) return;

    // Deactivate all
    for (const [, tab] of this.tabs) {
      tab.button.classList.remove('active');
      tab.pane.style.display = 'none';
    }

    // Activate target
    entry.button.classList.add('active');
    entry.pane.style.display = 'flex';
    this.activeTabId = id;

    for (const cb of this.changeCallbacks) {
      cb(id);
    }
  }

  getActiveTabId(): string {
    return this.activeTabId;
  }

  getTabContent(id: string): HTMLElement | null {
    const entry = this.tabs.get(id);
    return entry ? entry.pane : null;
  }

  onTabChange(cb: TabChangeCallback): void {
    this.changeCallbacks.push(cb);
  }
}
