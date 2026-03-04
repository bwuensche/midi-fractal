import type { JamSession, JamSessionState, ChatMessage, ParticipantInfo } from './jam-session';
import { toast } from '../ui/toast';

// ── Jam UI ───────────────────────────────────────────────────

export class JamUI {
  private container: HTMLElement;
  private session: JamSession;

  private panelEl: HTMLDivElement | null = null;
  private participantsListEl: HTMLDivElement | null = null;
  private chatMessagesEl: HTMLDivElement | null = null;
  private chatInputEl: HTMLInputElement | null = null;
  private sessionIdDisplayEl: HTMLSpanElement | null = null;
  private sessionIdCopyBtn: HTMLButtonElement | null = null;
  private playbackIndicatorEl: HTMLDivElement | null = null;
  private leaveBtn: HTMLButtonElement | null = null;
  private closeBtn: HTMLButtonElement | null = null;

  private isVisible = false;

  // Bound handlers for removable event listeners
  private boundSessionIdClick = () => {
    const id = this.session.getSessionId();
    if (id) {
      navigator.clipboard.writeText(id).then(() => {
        toast.show('Copied to clipboard', 'success');
        if (this.sessionIdCopyBtn) {
          this.sessionIdCopyBtn.textContent = 'Copied!';
          this.sessionIdCopyBtn.classList.add('jam-code-copy-btn--copied');
          setTimeout(() => {
            if (this.sessionIdCopyBtn) {
              this.sessionIdCopyBtn.textContent = 'Copy';
              this.sessionIdCopyBtn.classList.remove('jam-code-copy-btn--copied');
            }
          }, 2000);
        }
      }).catch(() => {});
      this.sessionIdDisplayEl!.classList.add('jam-panel-session-id--copied');
      setTimeout(() => {
        this.sessionIdDisplayEl?.classList.remove('jam-panel-session-id--copied');
      }, 1500);
    }
  };
  private boundChatKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      const text = this.chatInputEl!.value.trim();
      if (text) {
        this.session.sendChat(text);
        this.chatInputEl!.value = '';
      }
    }
    e.stopPropagation();
  };
  private boundChatSendClick = () => {
    const text = this.chatInputEl!.value.trim();
    if (text) {
      this.session.sendChat(text);
      this.chatInputEl!.value = '';
    }
  };
  private boundLeaveClick = () => {
    // Delayed leave with undo option
    let cancelled = false;
    const leaveTimeout = setTimeout(() => {
      if (!cancelled) {
        this.session.leaveSession();
        this.hide();
      }
    }, 3000);
    toast.show('Leaving session...', 'info', {
      label: 'Undo',
      onClick: () => {
        cancelled = true;
        clearTimeout(leaveTimeout);
        toast.show('Leave cancelled', 'success');
      },
    });
  };

  constructor(container: HTMLElement, session: JamSession) {
    this.container = container;
    this.session = session;

    this.injectStyles();

    // Wire up session callbacks
    this.session.onStateChange((state) => this.handleStateChange(state));
    this.session.onChat((msg) => this.addChatMessage(msg));
    this.session.onError((msg) => this.showError(msg));

    // Update playback indicator on transport events
    this.session.onTransport((command) => {
      if (this.playbackIndicatorEl) {
        if (command === 'play') {
          this.playbackIndicatorEl.textContent = 'Playing';
          this.playbackIndicatorEl.classList.add('jam-playback--active');
        } else {
          this.playbackIndicatorEl.textContent = command === 'stop' ? 'Stopped' : 'Paused';
          this.playbackIndicatorEl.classList.remove('jam-playback--active');
        }
      }
    });
  }

  // ── Join Modal ──────────────────────────────────────────────

  showJoinModal(prefilledSessionId?: string): Promise<{ action: 'create' | 'join'; name: string; sessionId?: string } | null> {
    return new Promise((resolve) => {
      const overlay = document.createElement('div');
      overlay.className = 'jam-modal-overlay';

      const modal = document.createElement('div');
      modal.className = 'jam-modal';

      // Header
      const header = document.createElement('div');
      header.className = 'jam-modal-header';
      header.textContent = 'Jam Session';
      modal.appendChild(header);

      // Subtext
      const subtext = document.createElement('div');
      subtext.className = 'jam-modal-subtext';
      subtext.textContent = 'Collaborate with up to 4 musicians in real-time';
      modal.appendChild(subtext);

      // Tab container
      const tabs = document.createElement('div');
      tabs.className = 'jam-modal-tabs';

      const startTab = document.createElement('button');
      startTab.className = 'jam-modal-tab jam-modal-tab--active';
      startTab.textContent = 'Start a Jam';

      const joinTab = document.createElement('button');
      joinTab.className = 'jam-modal-tab';
      joinTab.textContent = 'Join a Jam';

      tabs.appendChild(startTab);
      tabs.appendChild(joinTab);
      modal.appendChild(tabs);

      // Content area
      const content = document.createElement('div');
      content.className = 'jam-modal-content';
      modal.appendChild(content);

      // Start form
      const startForm = this.buildStartForm();
      // Join form
      const joinForm = this.buildJoinForm();

      content.appendChild(startForm);

      let activeTab: 'start' | 'join' = 'start';

      startTab.addEventListener('click', () => {
        if (activeTab === 'start') return;
        activeTab = 'start';
        startTab.classList.add('jam-modal-tab--active');
        joinTab.classList.remove('jam-modal-tab--active');
        content.innerHTML = '';
        content.appendChild(startForm);
      });

      joinTab.addEventListener('click', () => {
        if (activeTab === 'join') return;
        activeTab = 'join';
        joinTab.classList.add('jam-modal-tab--active');
        startTab.classList.remove('jam-modal-tab--active');
        content.innerHTML = '';
        content.appendChild(joinForm);
      });

      // Close on overlay click
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          overlay.remove();
          document.removeEventListener('keydown', handleEsc);
          resolve(null);
        }
      });

      // Close on escape
      const handleEsc = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          overlay.remove();
          document.removeEventListener('keydown', handleEsc);
          resolve(null);
        }
      };
      document.addEventListener('keydown', handleEsc);

      // Wire up form submissions
      const startBtn = startForm.querySelector('.jam-modal-submit') as HTMLButtonElement;
      const startNameInput = startForm.querySelector('.jam-modal-name-input') as HTMLInputElement;

      startBtn.addEventListener('click', () => {
        const name = startNameInput.value.trim();
        if (!name) {
          startNameInput.classList.add('jam-modal-input--error');
          return;
        }
        overlay.remove();
        document.removeEventListener('keydown', handleEsc);
        resolve({ action: 'create', name });
      });

      startNameInput.addEventListener('keydown', (e) => {
        startNameInput.classList.remove('jam-modal-input--error');
        if (e.key === 'Enter') startBtn.click();
      });

      const joinBtn = joinForm.querySelector('.jam-modal-submit') as HTMLButtonElement;
      const joinNameInput = joinForm.querySelector('.jam-modal-name-input') as HTMLInputElement;
      const sessionIdInput = joinForm.querySelector('.jam-modal-session-input') as HTMLInputElement;

      joinBtn.addEventListener('click', () => {
        const name = joinNameInput.value.trim();
        const sessionId = sessionIdInput.value.trim().toUpperCase();
        let hasError = false;
        if (!name) {
          joinNameInput.classList.add('jam-modal-input--error');
          hasError = true;
        }
        if (!sessionId) {
          sessionIdInput.classList.add('jam-modal-input--error');
          hasError = true;
        }
        if (hasError) return;
        overlay.remove();
        document.removeEventListener('keydown', handleEsc);
        resolve({ action: 'join', name, sessionId });
      });

      joinNameInput.addEventListener('keydown', (e) => {
        joinNameInput.classList.remove('jam-modal-input--error');
        if (e.key === 'Enter') joinBtn.click();
      });

      sessionIdInput.addEventListener('keydown', (e) => {
        sessionIdInput.classList.remove('jam-modal-input--error');
        if (e.key === 'Enter') joinBtn.click();
      });

      overlay.appendChild(modal);
      this.container.appendChild(overlay);

      // Auto-switch to Join tab if prefilled session ID
      if (prefilledSessionId) {
        activeTab = 'join';
        joinTab.classList.add('jam-modal-tab--active');
        startTab.classList.remove('jam-modal-tab--active');
        content.innerHTML = '';
        content.appendChild(joinForm);
        sessionIdInput.value = prefilledSessionId.toUpperCase();
        setTimeout(() => joinNameInput.focus(), 100);
      } else {
        // Focus the name input
        setTimeout(() => startNameInput.focus(), 100);
      }
    });
  }

  private buildStartForm(): HTMLDivElement {
    const form = document.createElement('div');
    form.className = 'jam-modal-form';

    const nameLabel = document.createElement('label');
    nameLabel.className = 'jam-modal-label';
    nameLabel.textContent = 'Your Name';

    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'jam-modal-input jam-modal-name-input';
    nameInput.placeholder = 'Enter your name...';
    nameInput.maxLength = 24;

    const submitBtn = document.createElement('button');
    submitBtn.className = 'jam-modal-submit';
    submitBtn.textContent = 'Create Session';

    form.appendChild(nameLabel);
    form.appendChild(nameInput);
    form.appendChild(submitBtn);
    return form;
  }

  private buildJoinForm(): HTMLDivElement {
    const form = document.createElement('div');
    form.className = 'jam-modal-form';

    const nameLabel = document.createElement('label');
    nameLabel.className = 'jam-modal-label';
    nameLabel.textContent = 'Your Name';

    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'jam-modal-input jam-modal-name-input';
    nameInput.placeholder = 'Enter your name...';
    nameInput.maxLength = 24;

    const sessionLabel = document.createElement('label');
    sessionLabel.className = 'jam-modal-label';
    sessionLabel.textContent = 'Session Code';

    const sessionInput = document.createElement('input');
    sessionInput.type = 'text';
    sessionInput.className = 'jam-modal-input jam-modal-session-input';
    sessionInput.placeholder = 'e.g. ABC123';
    sessionInput.maxLength = 6;
    sessionInput.style.textTransform = 'uppercase';
    sessionInput.style.letterSpacing = '0.2em';
    sessionInput.style.textAlign = 'center';
    sessionInput.style.fontFamily = 'monospace';
    sessionInput.style.fontSize = '1.1rem';

    const submitBtn = document.createElement('button');
    submitBtn.className = 'jam-modal-submit';
    submitBtn.textContent = 'Join Session';

    form.appendChild(nameLabel);
    form.appendChild(nameInput);
    form.appendChild(sessionLabel);
    form.appendChild(sessionInput);
    form.appendChild(submitBtn);
    return form;
  }

  // ── Sidebar Panel ───────────────────────────────────────────

  buildPanel(): void {
    if (this.panelEl) return;

    this.panelEl = document.createElement('div');
    this.panelEl.id = 'jam-panel';

    // Header with close button
    const header = document.createElement('div');
    header.className = 'jam-panel-header';

    const title = document.createElement('span');
    title.className = 'jam-panel-title';
    title.textContent = 'Jam Session';

    this.closeBtn = document.createElement('button');
    this.closeBtn.className = 'jam-panel-close';
    this.closeBtn.innerHTML = '&times;';
    this.closeBtn.title = 'Close panel';
    this.closeBtn.addEventListener('click', () => this.hide());

    header.appendChild(title);
    header.appendChild(this.closeBtn);
    this.panelEl.appendChild(header);

    // Session code card (prominent, monospace, with dedicated copy button)
    const codeCard = document.createElement('div');
    codeCard.className = 'jam-code-card';

    const codeLabel = document.createElement('div');
    codeLabel.className = 'jam-code-label';
    codeLabel.textContent = 'Session Code';
    codeCard.appendChild(codeLabel);

    const codeRow = document.createElement('div');
    codeRow.className = 'jam-code-row';

    this.sessionIdDisplayEl = document.createElement('span');
    this.sessionIdDisplayEl.className = 'jam-panel-session-id';
    codeRow.appendChild(this.sessionIdDisplayEl);

    this.sessionIdCopyBtn = document.createElement('button');
    this.sessionIdCopyBtn.className = 'jam-code-copy-btn';
    this.sessionIdCopyBtn.textContent = 'Copy';
    this.sessionIdCopyBtn.addEventListener('click', this.boundSessionIdClick);
    codeRow.appendChild(this.sessionIdCopyBtn);

    codeCard.appendChild(codeRow);
    this.panelEl.appendChild(codeCard);

    // Invite link button
    const inviteBtn = document.createElement('button');
    inviteBtn.className = 'jam-invite-btn';
    inviteBtn.textContent = 'Copy Invite Link';
    inviteBtn.addEventListener('click', () => {
      const sessionId = this.session.getSessionId();
      if (!sessionId) return;
      const url = `${window.location.origin}${window.location.pathname}?jam=${sessionId}`;
      navigator.clipboard.writeText(url).then(() => {
        toast.show('Invite link copied to clipboard', 'success');
        inviteBtn.textContent = 'Copied!';
        setTimeout(() => { inviteBtn.textContent = 'Copy Invite Link'; }, 2000);
      }).catch(() => {
        toast.show('Failed to copy invite link', 'error');
      });
    });
    this.panelEl.appendChild(inviteBtn);

    // Playback sync indicator
    this.playbackIndicatorEl = document.createElement('div');
    this.playbackIndicatorEl.className = 'jam-playback-indicator';
    this.playbackIndicatorEl.textContent = 'Paused';
    this.panelEl.appendChild(this.playbackIndicatorEl);

    // Participants section
    const participantsHeader = document.createElement('div');
    participantsHeader.className = 'jam-section-title';
    participantsHeader.textContent = 'Participants';
    this.panelEl.appendChild(participantsHeader);

    this.participantsListEl = document.createElement('div');
    this.participantsListEl.className = 'jam-participants-list';
    this.panelEl.appendChild(this.participantsListEl);

    // Divider
    const divider1 = document.createElement('div');
    divider1.className = 'jam-divider';
    this.panelEl.appendChild(divider1);

    // Chat section
    const chatHeader = document.createElement('div');
    chatHeader.className = 'jam-section-title';
    chatHeader.textContent = 'Chat';
    this.panelEl.appendChild(chatHeader);

    this.chatMessagesEl = document.createElement('div');
    this.chatMessagesEl.className = 'jam-chat-messages';
    this.panelEl.appendChild(this.chatMessagesEl);

    // Chat input
    const chatInputRow = document.createElement('div');
    chatInputRow.className = 'jam-chat-input-row';

    this.chatInputEl = document.createElement('input');
    this.chatInputEl.type = 'text';
    this.chatInputEl.className = 'jam-chat-input';
    this.chatInputEl.placeholder = 'Type a message...';
    this.chatInputEl.maxLength = 500;

    this.chatInputEl.addEventListener('keydown', this.boundChatKeydown);

    const sendBtn = document.createElement('button');
    sendBtn.className = 'jam-chat-send';
    sendBtn.innerHTML = '&#9654;'; // right-pointing triangle
    sendBtn.addEventListener('click', this.boundChatSendClick);

    chatInputRow.appendChild(this.chatInputEl);
    chatInputRow.appendChild(sendBtn);
    this.panelEl.appendChild(chatInputRow);

    // Leave button
    const divider2 = document.createElement('div');
    divider2.className = 'jam-divider';
    this.panelEl.appendChild(divider2);

    this.leaveBtn = document.createElement('button');
    this.leaveBtn.className = 'jam-leave-btn';
    this.leaveBtn.textContent = 'Leave Session';
    this.leaveBtn.addEventListener('click', this.boundLeaveClick);
    this.panelEl.appendChild(this.leaveBtn);

    this.container.appendChild(this.panelEl);
  }

  // ── State Updates ───────────────────────────────────────────

  private handleStateChange(state: JamSessionState): void {
    if (!state.sessionId) {
      // Left the session
      this.hide();
      return;
    }

    if (this.sessionIdDisplayEl) {
      this.sessionIdDisplayEl.textContent = state.sessionId;
    }

    this.updateParticipants(state.participants);
  }

  updateParticipants(participants: ParticipantInfo[]): void {
    if (!this.participantsListEl) return;
    this.participantsListEl.innerHTML = '';

    const myId = this.session.getParticipantId();

    for (const p of participants) {
      const row = document.createElement('div');
      row.className = 'jam-participant-row';

      const dot = document.createElement('span');
      dot.className = 'jam-participant-dot';
      dot.style.backgroundColor = p.color;

      const name = document.createElement('span');
      name.className = 'jam-participant-name';
      name.textContent = p.name || 'Unknown';

      if (p.id === myId) {
        name.textContent += ' (you)';
      }

      row.appendChild(dot);
      row.appendChild(name);

      // Show host badge — first participant is always the host
      const isFirstParticipant = participants.indexOf(p) === 0;
      if (isFirstParticipant) {
        const badge = document.createElement('span');
        badge.className = 'jam-participant-badge';
        badge.textContent = 'HOST';
        row.appendChild(badge);
      }

      this.participantsListEl.appendChild(row);
    }
  }

  addChatMessage(msg: ChatMessage): void {
    if (!this.chatMessagesEl) return;

    const row = document.createElement('div');
    row.className = 'jam-chat-msg';

    const participant = this.session.getParticipantById(msg.participantId);
    const color = participant?.color ?? '#888';

    const nameEl = document.createElement('span');
    nameEl.className = 'jam-chat-name';
    nameEl.style.color = color;
    nameEl.textContent = msg.name;

    const textEl = document.createElement('span');
    textEl.className = 'jam-chat-text';
    textEl.textContent = msg.text;

    row.appendChild(nameEl);
    row.appendChild(textEl);
    this.chatMessagesEl.appendChild(row);

    // Auto-scroll to bottom
    this.chatMessagesEl.scrollTop = this.chatMessagesEl.scrollHeight;
  }

  private showError(message: string): void {
    if (!this.chatMessagesEl) return;

    const row = document.createElement('div');
    row.className = 'jam-chat-msg jam-chat-error';
    row.textContent = message;
    this.chatMessagesEl.appendChild(row);
    this.chatMessagesEl.scrollTop = this.chatMessagesEl.scrollHeight;
  }

  // ── Show / Hide ─────────────────────────────────────────────

  show(): void {
    if (!this.panelEl) {
      this.buildPanel();
    }
    this.isVisible = true;
    this.panelEl!.classList.add('jam-panel--open');

    // Show connecting overlay until session is established
    if (!this.session.isInSession()) {
      this.showConnecting();
    }
  }

  private showConnecting(): void {
    if (!this.panelEl) return;
    const overlay = document.createElement('div');
    overlay.className = 'jam-connecting-overlay';
    overlay.id = 'jam-connecting';
    const spinner = document.createElement('div');
    spinner.className = 'jam-connecting-spinner';
    overlay.appendChild(spinner);
    const text = document.createElement('div');
    text.className = 'jam-connecting-text';
    text.textContent = 'Connecting...';
    overlay.appendChild(text);
    this.panelEl.appendChild(overlay);

    // Remove overlay when session is established (one-shot: guard prevents repeated firing)
    let alreadyRemoved = false;
    const removeOnState = (s: any) => {
      if (alreadyRemoved) return;
      if (s.sessionId) {
        alreadyRemoved = true;
        const el = document.getElementById('jam-connecting');
        if (el) el.remove();
      }
    };
    this.session.onStateChange(removeOnState);
  }

  hide(): void {
    this.isVisible = false;
    if (this.panelEl) {
      this.panelEl.classList.remove('jam-panel--open');
    }
  }

  toggle(): void {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }

  getIsVisible(): boolean {
    return this.isVisible;
  }

  destroy(): void {
    // Remove event listeners before removing DOM
    if (this.sessionIdDisplayEl) {
      this.sessionIdDisplayEl.removeEventListener('click', this.boundSessionIdClick);
    }
    if (this.chatInputEl) {
      this.chatInputEl.removeEventListener('keydown', this.boundChatKeydown);
    }
    if (this.leaveBtn) {
      this.leaveBtn.removeEventListener('click', this.boundLeaveClick);
    }
    if (this.panelEl) {
      this.panelEl.remove();
      this.panelEl = null;
    }
    this.sessionIdDisplayEl = null;
    this.sessionIdCopyBtn = null;
    this.playbackIndicatorEl = null;
    this.chatInputEl = null;
    this.chatMessagesEl = null;
    this.participantsListEl = null;
    this.leaveBtn = null;
    this.closeBtn = null;
    // Remove styles
    const style = document.getElementById('jam-styles');
    if (style) style.remove();
  }

  // ── Style Injection ─────────────────────────────────────────

  private injectStyles(): void {
    if (document.getElementById('jam-styles')) return;

    const style = document.createElement('style');
    style.id = 'jam-styles';
    style.textContent = `
      /* ── Modal Overlay ───────────────────────────── */

      .jam-modal-overlay {
        position: fixed;
        inset: 0;
        z-index: 1000;
        background: rgba(2, 4, 10, 0.75);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        display: flex;
        align-items: center;
        justify-content: center;
        animation: jam-fade-in 0.2s ease-out;
      }

      @keyframes jam-fade-in {
        from { opacity: 0; }
        to { opacity: 1; }
      }

      /* ── Modal ───────────────────────────────────── */

      .jam-modal {
        width: 380px;
        max-width: 90vw;
        background: rgba(8, 12, 24, 0.95);
        border: 1px solid rgba(212, 178, 78, 0.2);
        border-radius: 16px;
        box-shadow:
          0 0 80px rgba(26, 58, 138, 0.15),
          0 0 40px rgba(212, 178, 78, 0.05),
          inset 0 1px 0 rgba(255, 255, 255, 0.04);
        padding: 32px 28px;
        font-family: 'Cormorant Garamond', serif;
        color: rgba(255, 255, 255, 0.85);
        animation: jam-modal-in 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      }

      @keyframes jam-modal-in {
        from {
          opacity: 0;
          transform: scale(0.95) translateY(10px);
        }
        to {
          opacity: 1;
          transform: scale(1) translateY(0);
        }
      }

      .jam-modal-header {
        font-size: 1.4rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(212, 178, 78, 0.92);
        text-align: center;
        margin-bottom: 4px;
      }

      .jam-modal-subtext {
        font-size: 0.8rem;
        color: rgba(255, 255, 255, 0.4);
        text-align: center;
        margin-bottom: 24px;
        letter-spacing: 0.04em;
      }

      /* ── Tabs ────────────────────────────────────── */

      .jam-modal-tabs {
        display: flex;
        gap: 0;
        margin-bottom: 20px;
        border-bottom: 1px solid rgba(212, 178, 78, 0.12);
      }

      .jam-modal-tab {
        flex: 1;
        padding: 10px 0;
        background: none;
        border: none;
        border-bottom: 2px solid transparent;
        color: rgba(255, 255, 255, 0.4);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.85rem;
        font-weight: 500;
        letter-spacing: 0.08em;
        cursor: pointer;
        transition: all 0.2s;
      }

      .jam-modal-tab:hover {
        color: rgba(255, 255, 255, 0.7);
      }

      .jam-modal-tab--active {
        color: rgba(212, 178, 78, 0.95);
        border-bottom-color: rgba(212, 178, 78, 0.75);
      }

      /* ── Form ────────────────────────────────────── */

      .jam-modal-form {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .jam-modal-label {
        font-size: 0.7rem;
        font-weight: 500;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: rgba(212, 178, 78, 0.65);
        margin-bottom: -6px;
      }

      .jam-modal-input {
        padding: 10px 14px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(212, 178, 78, 0.18);
        border-radius: 8px;
        color: rgba(255, 255, 255, 0.9);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.95rem;
        outline: none;
        transition: border-color 0.2s, box-shadow 0.2s;
      }

      .jam-modal-input::placeholder {
        color: rgba(255, 255, 255, 0.2);
      }

      .jam-modal-input:focus {
        border-color: rgba(212, 178, 78, 0.55);
        box-shadow: 0 0 12px rgba(212, 178, 78, 0.08);
      }

      .jam-modal-input--error {
        border-color: rgba(220, 80, 80, 0.6) !important;
        box-shadow: 0 0 8px rgba(220, 80, 80, 0.15) !important;
      }

      .jam-modal-submit {
        margin-top: 8px;
        padding: 12px 20px;
        background: linear-gradient(135deg, rgba(212, 178, 78, 0.2) 0%, rgba(212, 178, 78, 0.1) 100%);
        border: 1px solid rgba(212, 178, 78, 0.5);
        border-radius: 8px;
        color: rgba(212, 178, 78, 0.95);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.9rem;
        font-weight: 600;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        cursor: pointer;
        transition: all 0.2s;
      }

      .jam-modal-submit:hover {
        background: linear-gradient(135deg, rgba(212, 178, 78, 0.3) 0%, rgba(212, 178, 78, 0.18) 100%);
        border-color: rgba(212, 178, 78, 0.65);
        box-shadow: 0 0 20px rgba(212, 178, 78, 0.12);
      }

      .jam-modal-submit:active {
        transform: scale(0.98);
      }

      /* ── Sidebar Panel ───────────────────────────── */

      #jam-panel {
        position: fixed;
        right: 0;
        top: 0;
        width: 300px;
        height: 100%;
        z-index: 15;
        background: rgba(5, 8, 16, 0.85);
        backdrop-filter: blur(24px);
        -webkit-backdrop-filter: blur(24px);
        border-left: 1px solid rgba(212, 178, 78, 0.15);
        box-shadow: -4px 0 40px rgba(26, 58, 138, 0.15), inset 1px 0 0 rgba(255, 255, 255, 0.03);
        font-family: 'Cormorant Garamond', serif;
        color: rgba(255, 255, 255, 0.75);
        display: flex;
        flex-direction: column;
        transform: translateX(100%);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        overflow: hidden;
      }

      #jam-panel.jam-panel--open {
        transform: translateX(0);
      }

      /* ── Panel Header ────────────────────────────── */

      .jam-panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 18px 20px 14px;
        border-bottom: 1px solid rgba(212, 178, 78, 0.1);
        flex-shrink: 0;
      }

      .jam-panel-title {
        font-size: 0.9rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(212, 178, 78, 0.8);
      }

      /* ── Invite Button ───────────────────────────── */

      .jam-invite-btn {
        margin: 8px 16px 4px;
        padding: 8px 12px;
        background: rgba(65, 105, 225, 0.1);
        border: 1px solid rgba(65, 105, 225, 0.25);
        border-radius: 6px;
        color: rgba(65, 105, 225, 0.85);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.78rem;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        cursor: pointer;
        transition: all 0.2s;
        flex-shrink: 0;
        text-align: center;
      }

      .jam-invite-btn:hover {
        background: rgba(65, 105, 225, 0.2);
        border-color: rgba(65, 105, 225, 0.4);
        color: rgba(100, 140, 255, 0.95);
        box-shadow: 0 0 12px rgba(65, 105, 225, 0.12);
      }

      .jam-invite-btn:active {
        transform: scale(0.98);
      }

      /* ── Section Title ───────────────────────────── */

      .jam-section-title {
        font-size: 0.65rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(212, 178, 78, 0.6);
        padding: 12px 20px 6px;
        flex-shrink: 0;
      }

      .jam-divider {
        height: 1px;
        background: rgba(212, 178, 78, 0.06);
        margin: 4px 16px;
        flex-shrink: 0;
      }

      /* ── Participants ────────────────────────────── */

      .jam-participants-list {
        padding: 4px 20px 8px;
        flex-shrink: 0;
      }

      .jam-participant-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px 0;
      }

      .jam-participant-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        flex-shrink: 0;
        box-shadow: 0 0 6px currentColor;
      }

      .jam-participant-name {
        font-size: 0.85rem;
        color: rgba(255, 255, 255, 0.75);
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .jam-participant-badge {
        font-size: 0.55rem;
        font-weight: 700;
        letter-spacing: 0.12em;
        color: rgba(212, 178, 78, 0.88);
        background: rgba(212, 178, 78, 0.12);
        border: 1px solid rgba(212, 178, 78, 0.2);
        border-radius: 4px;
        padding: 2px 6px;
      }

      /* ── Chat ────────────────────────────────────── */

      .jam-chat-messages {
        flex: 1;
        overflow-y: auto;
        padding: 8px 20px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-height: 80px;
      }

      .jam-chat-msg {
        font-size: 0.8rem;
        line-height: 1.4;
        word-wrap: break-word;
      }

      .jam-chat-name {
        font-weight: 600;
        margin-right: 6px;
      }

      .jam-chat-name::after {
        content: ':';
      }

      .jam-chat-text {
        color: rgba(255, 255, 255, 0.65);
      }

      .jam-chat-error {
        color: rgba(220, 100, 100, 0.8);
        font-style: italic;
        font-size: 0.75rem;
      }

      .jam-chat-input-row {
        display: flex;
        gap: 6px;
        padding: 8px 16px 12px;
        flex-shrink: 0;
      }

      .jam-chat-input {
        flex: 1;
        padding: 8px 12px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(212, 178, 78, 0.15);
        border-radius: 6px;
        color: rgba(255, 255, 255, 0.85);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.82rem;
        outline: none;
        transition: border-color 0.2s;
      }

      .jam-chat-input::placeholder {
        color: rgba(255, 255, 255, 0.2);
      }

      .jam-chat-input:focus {
        border-color: rgba(212, 178, 78, 0.45);
      }

      .jam-chat-send {
        width: 34px;
        height: 34px;
        background: rgba(212, 178, 78, 0.12);
        border: 1px solid rgba(212, 178, 78, 0.2);
        border-radius: 6px;
        color: rgba(212, 178, 78, 0.8);
        font-size: 0.75rem;
        cursor: pointer;
        transition: all 0.2s;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .jam-chat-send:hover {
        background: rgba(212, 178, 78, 0.2);
        color: rgba(212, 178, 78, 0.95);
      }

      /* ── Leave Button ────────────────────────────── */

      .jam-leave-btn {
        margin: 8px 16px 16px;
        padding: 10px;
        background: rgba(180, 60, 60, 0.1);
        border: 1px solid rgba(180, 60, 60, 0.25);
        border-radius: 8px;
        color: rgba(180, 60, 60, 0.8);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.8rem;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        cursor: pointer;
        transition: all 0.2s;
        flex-shrink: 0;
      }

      .jam-leave-btn:hover {
        background: rgba(180, 60, 60, 0.2);
        border-color: rgba(180, 60, 60, 0.4);
        color: rgba(220, 80, 80, 0.95);
      }

      /* ── Scrollbar ───────────────────────────────── */

      .jam-chat-messages::-webkit-scrollbar {
        width: 4px;
      }
      .jam-chat-messages::-webkit-scrollbar-track {
        background: transparent;
      }
      .jam-chat-messages::-webkit-scrollbar-thumb {
        background: rgba(212, 178, 78, 0.18);
        border-radius: 2px;
      }
      .jam-chat-messages::-webkit-scrollbar-thumb:hover {
        background: rgba(212, 178, 78, 0.45);
      }

      /* ── Close Button ─────────────────────────── */

      .jam-panel-close {
        width: 28px;
        height: 28px;
        background: transparent;
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 6px;
        color: rgba(255, 255, 255, 0.5);
        font-size: 1.2rem;
        line-height: 1;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
        flex-shrink: 0;
      }

      .jam-panel-close:hover {
        background: rgba(255, 255, 255, 0.06);
        color: rgba(255, 255, 255, 0.85);
        border-color: rgba(255, 255, 255, 0.2);
      }

      /* ── Session Code Card ────────────────────── */

      .jam-code-card {
        margin: 10px 16px 4px;
        padding: 12px 14px;
        background: rgba(212, 178, 78, 0.04);
        border: 1px solid rgba(212, 178, 78, 0.12);
        border-radius: 10px;
        flex-shrink: 0;
      }

      .jam-code-label {
        font-size: 0.6rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(212, 178, 78, 0.5);
        margin-bottom: 6px;
      }

      .jam-code-row {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .jam-panel-session-id {
        font-family: monospace;
        font-size: 1.3rem;
        letter-spacing: 0.25em;
        color: rgba(212, 178, 78, 0.95);
        flex: 1;
        user-select: all;
        transition: color 0.2s;
      }

      .jam-panel-session-id--copied {
        color: rgba(100, 200, 100, 0.9) !important;
      }

      .jam-code-copy-btn {
        padding: 4px 12px;
        background: rgba(212, 178, 78, 0.1);
        border: 1px solid rgba(212, 178, 78, 0.25);
        border-radius: 6px;
        color: rgba(212, 178, 78, 0.8);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.72rem;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        cursor: pointer;
        transition: all 0.2s;
        flex-shrink: 0;
      }

      .jam-code-copy-btn:hover {
        background: rgba(212, 178, 78, 0.18);
        border-color: rgba(212, 178, 78, 0.4);
      }

      .jam-code-copy-btn--copied {
        background: rgba(100, 200, 100, 0.12) !important;
        border-color: rgba(100, 200, 100, 0.3) !important;
        color: rgba(100, 200, 100, 0.9) !important;
      }

      /* ── Playback Indicator ───────────────────── */

      .jam-playback-indicator {
        margin: 4px 16px;
        padding: 6px 12px;
        background: rgba(255, 255, 255, 0.02);
        border: 1px solid rgba(255, 255, 255, 0.06);
        border-radius: 6px;
        font-size: 0.72rem;
        font-weight: 500;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: rgba(255, 255, 255, 0.35);
        text-align: center;
        transition: all 0.3s;
        flex-shrink: 0;
      }

      .jam-playback-indicator.jam-playback--active {
        color: rgba(100, 200, 100, 0.85);
        border-color: rgba(100, 200, 100, 0.15);
        background: rgba(100, 200, 100, 0.04);
      }

      /* ── Loading / Connecting State ───────────── */

      .jam-connecting-overlay {
        position: absolute;
        inset: 0;
        background: rgba(5, 8, 16, 0.85);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        z-index: 20;
      }

      .jam-connecting-spinner {
        width: 24px;
        height: 24px;
        border: 2px solid rgba(212, 178, 78, 0.2);
        border-top-color: rgba(212, 178, 78, 0.8);
        border-radius: 50%;
        animation: jam-spin 0.8s linear infinite;
      }

      @keyframes jam-spin {
        to { transform: rotate(360deg); }
      }

      .jam-connecting-text {
        font-size: 0.78rem;
        color: rgba(212, 178, 78, 0.6);
        letter-spacing: 0.08em;
      }

      /* ── Responsive: Mobile Overlay ───────────── */

      @media (max-width: 600px) {
        #jam-panel {
          width: 100% !important;
          border-left: none;
          border-radius: 0;
        }

        .jam-modal {
          width: 100%;
          max-width: 100vw;
          border-radius: 12px 12px 0 0;
          margin: auto 0 0;
        }

        .jam-modal-overlay {
          align-items: flex-end;
        }
      }
    `;
    document.head.appendChild(style);
  }
}
