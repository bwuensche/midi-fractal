import type { Router } from '../router';
import type { GalleryItem } from '../api-client';
import { fetchGallery, fetchComposition, forkComposition } from '../api-client';

const PAGE_SIZE = 20;

export class GalleryPage {
  private container: HTMLElement;
  private router: Router;
  private built = false;
  private destroyed = false;

  private gridEl: HTMLElement | null = null;
  private searchInput: HTMLInputElement | null = null;
  private loadMoreBtn: HTMLElement | null = null;
  private emptyEl: HTMLElement | null = null;
  private errorEl: HTMLElement | null = null;
  private loadingEl: HTMLElement | null = null;
  private statusEl: HTMLElement | null = null;

  private items: GalleryItem[] = [];
  private total = 0;
  private searchQuery = '';
  private loading = false;

  private searchTimeout: ReturnType<typeof setTimeout> | null = null;
  private onLoadCallback: ((composition: any) => void) | null = null;

  // Bound event handlers for proper cleanup
  private boundHandleSearchInput = () => this.handleSearchInput();
  private boundHandleBackClick = () => this.router.navigate('viewer');
  private boundHandleLoadMore = () => this.loadMore();

  constructor(container: HTMLElement, router: Router) {
    this.container = container;
    this.router = router;
  }

  build(): void {
    if (this.built) return;
    this.built = true;

    this.injectStyles();

    const page = document.createElement('div');
    page.className = 'gallery-page';

    // ── Header ──────────────────────────────────────────────
    const header = document.createElement('div');
    header.className = 'gallery-header';

    const leftGroup = document.createElement('div');
    leftGroup.style.cssText = 'display: flex; align-items: center; gap: 12px;';

    const backBtn = document.createElement('button');
    backBtn.className = 'gallery-btn';
    backBtn.textContent = '\u2190 Viewer';
    backBtn.addEventListener('click', this.boundHandleBackClick);
    leftGroup.appendChild(backBtn);

    const titleWrap = document.createElement('div');
    titleWrap.style.cssText = 'display: flex; flex-direction: column;';

    const title = document.createElement('div');
    title.className = 'gallery-title';
    title.textContent = 'Gallery';
    titleWrap.appendChild(title);

    const subtitle = document.createElement('div');
    subtitle.className = 'gallery-subtitle';
    subtitle.textContent = 'Community Compositions';
    titleWrap.appendChild(subtitle);

    leftGroup.appendChild(titleWrap);

    header.appendChild(leftGroup);

    // Search bar
    const searchWrap = document.createElement('div');
    searchWrap.className = 'gallery-search-wrap';

    const searchIcon = document.createElement('span');
    searchIcon.className = 'gallery-search-icon';
    searchIcon.textContent = '\u{1F50D}';
    searchWrap.appendChild(searchIcon);

    this.searchInput = document.createElement('input');
    this.searchInput.className = 'gallery-search';
    this.searchInput.type = 'text';
    this.searchInput.placeholder = 'Search compositions...';
    this.searchInput.addEventListener('input', this.boundHandleSearchInput);
    searchWrap.appendChild(this.searchInput);

    header.appendChild(searchWrap);
    page.appendChild(header);

    // ── Status bar ──────────────────────────────────────────
    this.statusEl = document.createElement('div');
    this.statusEl.className = 'gallery-status';
    page.appendChild(this.statusEl);

    // ── Grid ────────────────────────────────────────────────
    this.gridEl = document.createElement('div');
    this.gridEl.className = 'gallery-grid';
    page.appendChild(this.gridEl);

    // ── Loading state ────────────────────────────────────────
    this.loadingEl = document.createElement('div');
    this.loadingEl.className = 'gallery-loading';
    this.loadingEl.innerHTML = `
      <div class="gallery-loading-spinner"></div>
      <div class="gallery-loading-text">Loading compositions...</div>
    `;
    this.loadingEl.style.display = 'none';
    page.appendChild(this.loadingEl);

    // ── Error state ──────────────────────────────────────────
    this.errorEl = document.createElement('div');
    this.errorEl.className = 'gallery-empty';
    this.errorEl.style.display = 'none';
    page.appendChild(this.errorEl);

    // ── Empty state ─────────────────────────────────────────
    this.emptyEl = document.createElement('div');
    this.emptyEl.className = 'gallery-empty';
    this.emptyEl.innerHTML = `
      <div class="gallery-empty-icon">\u{266B}</div>
      <div class="gallery-empty-title">No compositions yet</div>
      <div class="gallery-empty-sub" style="line-height: 2; max-width: 300px;">
        <div style="margin-bottom: 8px;">How to get started:</div>
        <div>1. Open the Editor and create a composition</div>
        <div>2. Save it with a name</div>
        <div>3. Click the Publish button in the Viewer</div>
        <div>4. Your creation appears here!</div>
      </div>
    `;
    const openEditorBtn = document.createElement('button');
    openEditorBtn.className = 'gallery-btn';
    openEditorBtn.textContent = 'Open Editor';
    openEditorBtn.style.marginTop = '16px';
    openEditorBtn.addEventListener('click', () => this.router.navigate('editor'));
    this.emptyEl.appendChild(openEditorBtn);
    this.emptyEl.style.display = 'none';
    page.appendChild(this.emptyEl);

    // ── Load more button ────────────────────────────────────
    this.loadMoreBtn = document.createElement('button');
    this.loadMoreBtn.className = 'gallery-load-more';
    this.loadMoreBtn.textContent = 'Load More';
    this.loadMoreBtn.style.display = 'none';
    this.loadMoreBtn.addEventListener('click', this.boundHandleLoadMore);
    page.appendChild(this.loadMoreBtn);

    this.container.appendChild(page);

    // Initial fetch
    this.refresh();
  }

  refresh(): void {
    this.items = [];
    this.total = 0;
    this.fetchItems(0);
  }

  onLoad(cb: (composition: any) => void): void {
    this.onLoadCallback = cb;
  }

  /** Pause background activity when page is not visible. */
  deactivate(): void {
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
      this.searchTimeout = null;
    }
  }

  destroy(): void {
    this.destroyed = true;
    // Remove event listeners before clearing DOM
    if (this.searchInput) {
      this.searchInput.removeEventListener('input', this.boundHandleSearchInput);
    }
    if (this.loadMoreBtn) {
      this.loadMoreBtn.removeEventListener('click', this.boundHandleLoadMore);
    }
    this.container.innerHTML = '';
    this.gridEl = null;
    this.searchInput = null;
    this.loadMoreBtn = null;
    this.emptyEl = null;
    this.errorEl = null;
    this.loadingEl = null;
    this.statusEl = null;
    this.items = [];
    this.total = 0;
    this.built = false;
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
      this.searchTimeout = null;
    }
  }

  // ── Private ──────────────────────────────────────────────────

  private handleSearchInput(): void {
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.searchQuery = this.searchInput?.value.trim() ?? '';
      this.items = [];
      this.total = 0;
      this.fetchItems(0);
    }, 300);
  }

  private async fetchItems(offset: number): Promise<void> {
    if (this.loading) return;
    this.loading = true;

    // Show loading state with skeleton cards
    if (this.errorEl) this.errorEl.style.display = 'none';
    if (this.emptyEl) this.emptyEl.style.display = 'none';
    if (offset === 0 && this.gridEl) {
      this.gridEl.style.display = 'grid';
      this.renderSkeletonCards();
    }
    if (this.loadingEl) this.loadingEl.style.display = 'none';
    this.updateStatus('');

    try {
      const res = await fetchGallery({
        limit: PAGE_SIZE,
        offset,
        search: this.searchQuery || undefined,
      });

      // If destroyed during the fetch, bail out without updating DOM
      if (this.destroyed) return;

      if (offset === 0) {
        this.items = res.items;
      } else {
        this.items = this.items.concat(res.items);
      }
      this.total = res.total;

      if (this.loadingEl) this.loadingEl.style.display = 'none';
      this.renderGrid();
      this.updateLoadMoreVisibility();
      this.updateEmptyState();
      this.updateStatus(
        this.total > 0
          ? `Showing ${this.items.length} of ${this.total} compositions`
          : ''
      );
    } catch (err) {
      console.error('Gallery fetch error:', err);
      if (this.loadingEl) this.loadingEl.style.display = 'none';
      if (this.gridEl) this.gridEl.style.display = 'none';
      this.showErrorState('Failed to load gallery. Is the API server running?');
    } finally {
      this.loading = false;
    }
  }

  private loadMore(): void {
    this.fetchItems(this.items.length);
  }

  private renderSkeletonCards(): void {
    if (!this.gridEl) return;
    this.gridEl.innerHTML = '';
    this.gridEl.classList.remove('gallery-grid-sparse');

    for (let i = 0; i < 6; i++) {
      const card = document.createElement('div');
      card.className = 'gallery-card gallery-skeleton-card';

      const thumb = document.createElement('div');
      thumb.className = 'gallery-skeleton-thumb gallery-skeleton-shimmer';
      card.appendChild(thumb);

      const title = document.createElement('div');
      title.className = 'gallery-skeleton-line gallery-skeleton-shimmer';
      title.style.width = `${60 + Math.random() * 30}%`;
      title.style.height = '16px';
      title.style.margin = '12px 16px 0';
      card.appendChild(title);

      const author = document.createElement('div');
      author.className = 'gallery-skeleton-line gallery-skeleton-shimmer';
      author.style.width = `${40 + Math.random() * 20}%`;
      author.style.height = '12px';
      author.style.margin = '6px 16px 0';
      card.appendChild(author);

      const meta = document.createElement('div');
      meta.className = 'gallery-skeleton-line gallery-skeleton-shimmer';
      meta.style.width = '50%';
      meta.style.height = '10px';
      meta.style.margin = '8px 16px 12px';
      card.appendChild(meta);

      this.gridEl.appendChild(card);
    }
  }

  private renderGrid(): void {
    if (!this.gridEl) return;
    this.gridEl.innerHTML = '';

    // Sparse state: center items when few
    if (this.items.length > 0 && this.items.length <= 3) {
      this.gridEl.classList.add('gallery-grid-sparse');
    } else {
      this.gridEl.classList.remove('gallery-grid-sparse');
    }

    for (const item of this.items) {
      this.gridEl.appendChild(this.createCard(item));
    }

    // Encouragement card when sparse
    if (this.items.length > 0 && this.items.length <= 3) {
      const encourageCard = document.createElement('div');
      encourageCard.className = 'gallery-card gallery-encourage-card';
      encourageCard.innerHTML = `
        <div class="gallery-encourage-icon">+</div>
        <div class="gallery-encourage-text">Create a new composition in the editor and publish it here</div>
      `;
      encourageCard.addEventListener('click', () => this.router.navigate('editor'));
      this.gridEl.appendChild(encourageCard);
    }
  }

  private createCard(item: GalleryItem): HTMLElement {
    const card = document.createElement('div');
    card.className = 'gallery-card';

    // Thumbnail header
    if (item.thumbnail) {
      const thumbEl = document.createElement('div');
      thumbEl.className = 'gallery-card-thumb';
      const img = document.createElement('img');
      img.src = item.thumbnail;
      img.alt = item.title || 'Fractal thumbnail';
      img.loading = 'lazy';
      thumbEl.appendChild(img);
      card.appendChild(thumbEl);
    } else {
      // Placeholder with fractal-like radial gradient pattern
      const placeholderEl = document.createElement('div');
      placeholderEl.className = 'gallery-card-thumb gallery-card-thumb-placeholder';
      const icon = document.createElement('span');
      icon.textContent = '\u25C9';
      placeholderEl.appendChild(icon);
      card.appendChild(placeholderEl);
    }

    // Title
    const titleEl = document.createElement('div');
    titleEl.className = 'gallery-card-title';
    titleEl.textContent = item.title || 'Untitled';
    card.appendChild(titleEl);

    // Author
    const authorEl = document.createElement('div');
    authorEl.className = 'gallery-card-author';
    authorEl.textContent = item.author || 'Anonymous';
    card.appendChild(authorEl);

    // Meta row: genre, tempo, tracks
    const metaEl = document.createElement('div');
    metaEl.className = 'gallery-card-meta';

    if (item.genre) {
      const genreBadge = document.createElement('span');
      genreBadge.className = 'gallery-card-genre';
      genreBadge.textContent = item.genre;
      metaEl.appendChild(genreBadge);
    }

    if (item.tempo) {
      const tempoEl = document.createElement('span');
      tempoEl.className = 'gallery-card-meta-item';
      tempoEl.textContent = `${item.tempo} BPM`;
      metaEl.appendChild(tempoEl);
    }

    const tracksEl = document.createElement('span');
    tracksEl.className = 'gallery-card-meta-item';
    tracksEl.textContent = `${item.trackCount} track${item.trackCount !== 1 ? 's' : ''}`;
    metaEl.appendChild(tracksEl);

    card.appendChild(metaEl);

    // Published date
    const dateEl = document.createElement('div');
    dateEl.className = 'gallery-card-date';
    dateEl.textContent = this.formatDate(item.publishedAt);
    card.appendChild(dateEl);

    // Provenance info (if forked)
    if (item.provenance) {
      const provEl = document.createElement('div');
      provEl.className = 'gallery-card-provenance';
      const forkIcon = document.createElement('span');
      forkIcon.className = 'gallery-card-fork-icon';
      forkIcon.textContent = '\u{2442}';
      provEl.appendChild(forkIcon);

      const forkText = document.createElement('span');
      forkText.textContent = `Forked from ${item.provenance.originalTitle || 'Unknown'}`;
      if (item.provenance.generation > 1) {
        forkText.textContent += ` (gen ${item.provenance.generation})`;
      }
      provEl.appendChild(forkText);
      card.appendChild(provEl);
    }

    // Actions row
    const actionsEl = document.createElement('div');
    actionsEl.className = 'gallery-card-actions';

    const playBtn = document.createElement('button');
    playBtn.className = 'gallery-btn gallery-btn-play';
    playBtn.textContent = '\u25B6 Play';
    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.handlePlay(item.id);
    });
    actionsEl.appendChild(playBtn);

    const forkBtn = document.createElement('button');
    forkBtn.className = 'gallery-btn gallery-btn-fork';
    forkBtn.textContent = '\u{2442} Fork';
    forkBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.handleFork(item.id);
    });
    actionsEl.appendChild(forkBtn);

    card.appendChild(actionsEl);

    // Emotional reaction pills
    const reactionsEl = document.createElement('div');
    reactionsEl.className = 'gallery-card-reactions';
    const REACTIONS: Array<{ emoji: string; intent: string }> = [
      { emoji: '\u{2764}', intent: 'yearning' },
      { emoji: '\u{2728}', intent: 'triumphant' },
      { emoji: '\u{1F30A}', intent: 'melancholy' },
      { emoji: '\u{1F525}', intent: 'building' },
      { emoji: '\u{1F33F}', intent: 'serene' },
    ];
    for (const r of REACTIONS) {
      const pill = document.createElement('button');
      pill.className = 'gallery-reaction-pill';
      pill.textContent = r.emoji;
      pill.title = r.intent;
      pill.addEventListener('click', (e) => {
        e.stopPropagation();
        pill.classList.toggle('gallery-reaction-active');
      });
      reactionsEl.appendChild(pill);
    }
    card.appendChild(reactionsEl);

    return card;
  }

  private async handlePlay(id: string): Promise<void> {
    try {
      this.updateStatus('Loading composition...');
      const composition = await fetchComposition(id);
      if (this.onLoadCallback) {
        this.onLoadCallback(composition);
      }
      this.router.navigate('viewer');
    } catch (err) {
      console.error('Failed to load composition:', err);
      this.updateStatus('Failed to load composition');
    }
  }

  private async handleFork(id: string): Promise<void> {
    try {
      this.updateStatus('Forking composition...');
      const forked = await forkComposition(id);
      if (this.onLoadCallback) {
        this.onLoadCallback(forked);
      }
      this.router.navigate('editor');
    } catch (err) {
      console.error('Failed to fork composition:', err);
      this.updateStatus('Failed to fork composition');
    }
  }

  private updateStatus(text: string): void {
    if (this.statusEl) {
      this.statusEl.textContent = text;
    }
  }

  private showErrorState(message: string): void {
    if (!this.errorEl) return;
    this.errorEl.innerHTML = '';

    const icon = document.createElement('div');
    icon.className = 'gallery-empty-icon';
    icon.textContent = '\u26A0';
    this.errorEl.appendChild(icon);

    const title = document.createElement('div');
    title.className = 'gallery-empty-title';
    title.textContent = message;
    this.errorEl.appendChild(title);

    const retryBtn = document.createElement('button');
    retryBtn.className = 'gallery-btn';
    retryBtn.textContent = 'Retry';
    retryBtn.style.marginTop = '12px';
    retryBtn.addEventListener('click', () => this.refresh());
    this.errorEl.appendChild(retryBtn);

    this.errorEl.style.display = 'flex';
    if (this.emptyEl) this.emptyEl.style.display = 'none';
    this.updateStatus('');
  }

  private updateEmptyState(): void {
    if (!this.emptyEl || !this.gridEl) return;
    const isEmpty = this.items.length === 0 && !this.loading;
    this.emptyEl.style.display = isEmpty ? 'flex' : 'none';
    this.gridEl.style.display = isEmpty ? 'none' : 'grid';
  }

  private updateLoadMoreVisibility(): void {
    if (!this.loadMoreBtn) return;
    const hasMore = this.items.length < this.total;
    this.loadMoreBtn.style.display = hasMore ? 'block' : 'none';
  }

  private formatDate(iso: string): string {
    try {
      const d = new Date(iso);
      const now = new Date();
      const diffMs = now.getTime() - d.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffDays === 0) return 'Today';
      if (diffDays === 1) return 'Yesterday';
      if (diffDays < 7) return `${diffDays} days ago`;
      if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;

      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
      });
    } catch {
      return iso;
    }
  }

  // ── Style Injection ──────────────────────────────────────────

  private injectStyles(): void {
    const existing = document.getElementById('gallery-styles');
    if (existing) return;

    const style = document.createElement('style');
    style.id = 'gallery-styles';
    style.textContent = `
      /* ===== Gallery Page ===== */
      .gallery-page {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        background: rgba(4, 6, 14, 0.95);
        color: rgba(220, 210, 190, 0.85);
        font-family: 'Cormorant Garamond', serif;
        overflow-y: auto;
        z-index: 100;
      }

      /* ── Header ────────────────────────────────── */
      .gallery-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 16px 24px;
        border-bottom: 1px solid rgba(212, 178, 78, 0.1);
        flex-shrink: 0;
      }

      .gallery-title {
        font-family: 'Cinzel Decorative', serif;
        font-size: 20px;
        color: rgba(212, 178, 78, 0.88);
        letter-spacing: 0.12em;
      }

      .gallery-subtitle {
        font-size: 10px;
        color: rgba(212, 178, 78, 0.45);
        letter-spacing: 0.15em;
        text-transform: uppercase;
        margin-top: 2px;
      }

      .gallery-btn {
        background: rgba(212, 178, 78, 0.06);
        border: 1px solid rgba(212, 178, 78, 0.18);
        color: rgba(212, 178, 78, 0.75);
        font-family: 'Cormorant Garamond', serif;
        font-size: 12px;
        padding: 5px 12px;
        border-radius: 4px;
        cursor: pointer;
        letter-spacing: 0.06em;
        transition: all 0.2s ease;
      }

      .gallery-btn:hover {
        background: rgba(212, 178, 78, 0.15);
        border-color: rgba(212, 178, 78, 0.45);
        color: rgba(212, 178, 78, 0.95);
      }

      /* ── Search ────────────────────────────────── */
      .gallery-search-wrap {
        position: relative;
        display: flex;
        align-items: center;
      }

      .gallery-search-icon {
        position: absolute;
        left: 10px;
        font-size: 13px;
        opacity: 0.4;
        pointer-events: none;
      }

      .gallery-search {
        background: rgba(212, 178, 78, 0.04);
        border: 1px solid rgba(212, 178, 78, 0.15);
        border-radius: 6px;
        color: rgba(220, 210, 190, 0.85);
        font-family: 'Cormorant Garamond', serif;
        font-size: 13px;
        padding: 7px 12px 7px 32px;
        width: 240px;
        outline: none;
        transition: border-color 0.2s ease, background 0.2s ease;
      }

      .gallery-search:focus {
        border-color: rgba(212, 178, 78, 0.45);
        background: rgba(212, 178, 78, 0.1);
      }

      .gallery-search::placeholder {
        color: rgba(212, 178, 78, 0.4);
      }

      /* ── Status ────────────────────────────────── */
      .gallery-status {
        padding: 8px 24px;
        font-size: 10px;
        color: rgba(212, 178, 78, 0.45);
        letter-spacing: 0.12em;
        text-transform: uppercase;
        min-height: 20px;
        flex-shrink: 0;
      }

      /* ── Grid ──────────────────────────────────── */
      .gallery-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 16px;
        padding: 8px 24px 24px;
        flex: 1;
      }

      /* ── Card ──────────────────────────────────── */
      .gallery-card {
        background: rgba(8, 12, 24, 0.75);
        border: 1px solid rgba(212, 178, 78, 0.12);
        border-radius: 8px;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0;
        overflow: hidden;
        transition: border-color 0.25s ease, transform 0.2s ease, box-shadow 0.25s ease;
        cursor: default;
      }

      .gallery-card:hover {
        border-color: rgba(212, 178, 78, 0.45);
        transform: translateY(-2px);
        box-shadow: 0 4px 20px rgba(212, 178, 78, 0.06);
      }

      .gallery-card-thumb {
        width: 100%;
        height: 140px;
        overflow: hidden;
        position: relative;
      }

      .gallery-card-thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .gallery-card-thumb-placeholder {
        background:
          radial-gradient(ellipse at 30% 40%, rgba(100, 60, 180, 0.2) 0%, transparent 50%),
          radial-gradient(ellipse at 70% 60%, rgba(40, 100, 180, 0.15) 0%, transparent 50%),
          radial-gradient(circle at 50% 50%, rgba(212, 178, 78, 0.06) 0%, transparent 70%),
          linear-gradient(135deg, rgba(20, 15, 40, 0.95), rgba(8, 25, 45, 0.95));
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .gallery-card-thumb-placeholder span {
        font-size: 32px;
        color: rgba(212, 178, 78, 0.2);
      }

      .gallery-card-title {
        font-family: 'Cinzel Decorative', serif;
        font-size: 15px;
        color: rgba(212, 178, 78, 0.92);
        letter-spacing: 0.06em;
        line-height: 1.3;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        padding: 12px 16px 0;
      }

      .gallery-card-author {
        font-size: 12px;
        color: rgba(220, 210, 190, 0.45);
        letter-spacing: 0.04em;
        padding: 0 16px;
      }

      .gallery-card-meta {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        margin-top: 2px;
        padding: 0 16px;
      }

      .gallery-card-genre {
        display: inline-block;
        background: rgba(212, 178, 78, 0.12);
        border: 1px solid rgba(212, 178, 78, 0.18);
        border-radius: 10px;
        padding: 1px 8px;
        font-size: 10px;
        color: rgba(212, 178, 78, 0.8);
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }

      .gallery-card-meta-item {
        font-size: 11px;
        color: rgba(220, 210, 190, 0.35);
        letter-spacing: 0.04em;
      }

      .gallery-card-date {
        font-size: 10px;
        color: rgba(220, 210, 190, 0.25);
        letter-spacing: 0.04em;
        padding: 0 16px;
      }

      .gallery-card-provenance {
        display: flex;
        align-items: center;
        gap: 5px;
        font-size: 10px;
        color: rgba(160, 140, 200, 0.5);
        letter-spacing: 0.04em;
        padding: 2px 16px 0;
        border-top: 1px solid rgba(212, 178, 78, 0.05);
      }

      .gallery-card-fork-icon {
        font-size: 13px;
        opacity: 0.6;
      }

      .gallery-card-actions {
        display: flex;
        gap: 8px;
        margin-top: 6px;
        padding: 10px 16px 0;
        border-top: 1px solid rgba(212, 178, 78, 0.06);
      }

      .gallery-btn-play {
        flex: 1;
        background: rgba(100, 200, 120, 0.08);
        border-color: rgba(100, 200, 120, 0.2);
        color: rgba(100, 200, 120, 0.7);
      }

      .gallery-btn-play:hover {
        background: rgba(100, 200, 120, 0.15);
        border-color: rgba(100, 200, 120, 0.4);
        color: rgba(100, 200, 120, 0.95);
      }

      .gallery-btn-fork {
        flex: 1;
        background: rgba(160, 140, 200, 0.06);
        border-color: rgba(160, 140, 200, 0.15);
        color: rgba(160, 140, 200, 0.6);
      }

      .gallery-btn-fork:hover {
        background: rgba(160, 140, 200, 0.12);
        border-color: rgba(160, 140, 200, 0.3);
        color: rgba(160, 140, 200, 0.9);
      }

      /* ── Reaction Pills ─────────────────────────── */
      .gallery-card-reactions {
        display: flex;
        gap: 4px;
        padding: 6px 16px 12px;
      }

      .gallery-reaction-pill {
        background: rgba(212, 178, 78, 0.04);
        border: 1px solid rgba(212, 178, 78, 0.12);
        border-radius: 16px;
        padding: 4px 10px;
        font-size: 16px;
        min-width: 36px;
        cursor: pointer;
        transition: all 0.2s ease;
        line-height: 1.4;
        text-align: center;
      }

      .gallery-reaction-pill:hover {
        background: rgba(212, 178, 78, 0.15);
        border-color: rgba(212, 178, 78, 0.4);
        transform: scale(1.15);
      }

      .gallery-reaction-active {
        background: rgba(212, 178, 78, 0.18);
        border-color: rgba(212, 178, 78, 0.55);
        box-shadow: 0 0 10px rgba(212, 178, 78, 0.18);
      }

      /* ── Empty State ───────────────────────────── */
      .gallery-empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 60px 24px;
        flex: 1;
        text-align: center;
      }

      .gallery-empty-icon {
        font-size: 48px;
        opacity: 0.15;
        margin-bottom: 16px;
      }

      .gallery-empty-title {
        font-family: 'Cinzel Decorative', serif;
        font-size: 16px;
        color: rgba(212, 178, 78, 0.55);
        letter-spacing: 0.08em;
        margin-bottom: 8px;
      }

      .gallery-empty-sub {
        font-size: 12px;
        color: rgba(220, 210, 190, 0.25);
        letter-spacing: 0.04em;
      }

      /* ── Loading State ─────────────────────────── */
      .gallery-loading {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 60px 24px;
        flex: 1;
        text-align: center;
      }

      .gallery-loading-spinner {
        width: 32px;
        height: 32px;
        border: 2px solid rgba(212, 178, 78, 0.18);
        border-top-color: rgba(212, 178, 78, 0.75);
        border-radius: 50%;
        animation: gallery-spin 0.8s linear infinite;
        margin-bottom: 12px;
      }

      @keyframes gallery-spin {
        to { transform: rotate(360deg); }
      }

      .gallery-loading-text {
        font-size: 12px;
        color: rgba(212, 178, 78, 0.55);
        letter-spacing: 0.06em;
      }

      /* ── Skeleton Loading ──────────────────────── */
      .gallery-skeleton-card {
        pointer-events: none;
      }

      .gallery-skeleton-thumb {
        width: 100%;
        height: 140px;
        border-radius: 0;
      }

      .gallery-skeleton-line {
        border-radius: 4px;
      }

      .gallery-skeleton-shimmer {
        background: linear-gradient(
          90deg,
          rgba(212, 178, 78, 0.04) 0%,
          rgba(212, 178, 78, 0.12) 50%,
          rgba(212, 178, 78, 0.04) 100%
        );
        background-size: 200% 100%;
        animation: gallery-shimmer 1.5s ease-in-out infinite;
      }

      @keyframes gallery-shimmer {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }

      /* ── Load More ─────────────────────────────── */
      .gallery-load-more {
        display: block;
        margin: 8px auto 32px;
        background: rgba(212, 178, 78, 0.06);
        border: 1px solid rgba(212, 178, 78, 0.18);
        color: rgba(212, 178, 78, 0.75);
        font-family: 'Cormorant Garamond', serif;
        font-size: 13px;
        padding: 8px 32px;
        border-radius: 6px;
        cursor: pointer;
        letter-spacing: 0.08em;
        transition: all 0.2s ease;
        flex-shrink: 0;
      }

      .gallery-load-more:hover {
        background: rgba(212, 178, 78, 0.15);
        border-color: rgba(212, 178, 78, 0.45);
        color: rgba(212, 178, 78, 0.95);
      }

      /* ── Sparse Grid ───────────────────────────── */
      .gallery-grid-sparse {
        justify-content: center;
        grid-template-columns: repeat(auto-fill, minmax(300px, 340px));
      }

      /* ── Encouragement Card ──────────────────────── */
      .gallery-encourage-card {
        border-style: dashed !important;
        border-color: rgba(212, 178, 78, 0.15) !important;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 40px 24px !important;
        gap: 12px;
        cursor: pointer;
        min-height: 200px;
        transition: all 0.25s ease;
      }

      .gallery-encourage-card:hover {
        border-color: rgba(212, 178, 78, 0.45) !important;
        background: rgba(212, 178, 78, 0.04);
      }

      .gallery-encourage-icon {
        font-size: 36px;
        color: rgba(212, 178, 78, 0.2);
        line-height: 1;
        transition: color 0.25s ease;
      }

      .gallery-encourage-card:hover .gallery-encourage-icon {
        color: rgba(212, 178, 78, 0.65);
      }

      .gallery-encourage-text {
        font-size: 12px;
        color: rgba(212, 178, 78, 0.45);
        letter-spacing: 0.04em;
        text-align: center;
        max-width: 200px;
        line-height: 1.5;
      }

      /* ── Responsive ────────────────────────────── */
      @media (max-width: 640px) {
        .gallery-header {
          flex-direction: column;
          gap: 10px;
          align-items: stretch;
        }

        .gallery-search {
          width: 100%;
        }

        .gallery-grid {
          grid-template-columns: 1fr;
          padding: 8px 12px 24px;
        }
      }

      @media (min-width: 1200px) {
        .gallery-grid {
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        }
      }
    `;
    document.head.appendChild(style);
  }
}
