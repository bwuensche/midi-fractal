// ── Types ────────────────────────────────────────────────────

export interface JamSessionState {
  sessionId: string;
  participantId: string;
  isHost: boolean;
  participants: ParticipantInfo[];
  lockedTracks: Map<string, string>; // trackId -> participantId
}

export interface ParticipantInfo {
  id: string;
  name: string;
  color: string;
}

export interface ChatMessage {
  participantId: string;
  name: string;
  text: string;
  timestamp: string;
}

// Server -> Client messages
type JamServerMessage =
  | { type: 'session_created'; sessionId: string; participantId: string }
  | { type: 'session_joined'; sessionId: string; participantId: string; composition: any; participants: ParticipantInfo[]; lockedTracks: { trackId: string; participantId: string }[] }
  | { type: 'participant_joined'; participant: ParticipantInfo }
  | { type: 'participant_left'; participantId: string }
  | { type: 'track_locked'; trackId: string; participantId: string }
  | { type: 'track_unlocked'; trackId: string }
  | { type: 'track_edited'; trackId: string; changes: any; participantId: string }
  | { type: 'cursor_moved'; participantId: string; beat: number; trackId: string | null }
  | { type: 'chat'; participantId: string; name: string; text: string; timestamp: string }
  | { type: 'transport'; command: 'play' | 'pause' | 'stop'; participantId: string }
  | { type: 'error'; message: string };

// ── Callback types ───────────────────────────────────────────

type StateChangeCallback = (state: JamSessionState) => void;
type TrackEditCallback = (trackId: string, changes: any, participantId: string) => void;
type ChatCallback = (msg: ChatMessage) => void;
type TransportCallback = (command: string) => void;
type CursorCallback = (participantId: string, beat: number, trackId: string | null) => void;
type CompositionCallback = (composition: any) => void;
type ErrorCallback = (message: string) => void;

// ── Jam Session Client ───────────────────────────────────────

export class JamSession {
  private ws: WebSocket | null = null;
  private sessionId: string | null = null;
  private participantId: string | null = null;
  private isHost = false;
  private participants: Map<string, ParticipantInfo> = new Map();
  private lockedTracks: Map<string, string> = new Map(); // trackId -> participantId

  private stateChangeCallbacks: StateChangeCallback[] = [];
  private trackEditCallbacks: TrackEditCallback[] = [];
  private chatCallbacks: ChatCallback[] = [];
  private transportCallbacks: TransportCallback[] = [];
  private cursorCallbacks: CursorCallback[] = [];
  private compositionCallbacks: CompositionCallback[] = [];
  private errorCallbacks: ErrorCallback[] = [];

  private pendingCreate: { name: string; composition: any } | null = null;
  private pendingJoin: { sessionId: string; name: string } | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private connectTimeout: ReturnType<typeof setTimeout> | null = null;
  private intentionalDisconnect = false;
  private reconnectAttempts = 0;
  private maxReconnectDelay = 30000;

  // ── Connection ──────────────────────────────────────────────

  connect(apiUrl: string): void {
    if (this.ws && (this.ws.readyState === WebSocket.CONNECTING || this.ws.readyState === WebSocket.OPEN)) {
      return; // Already connected
    }

    this.intentionalDisconnect = false;

    const wsUrl = apiUrl.replace(/^http/, 'ws') + '/ws/jam';
    this.ws = new WebSocket(wsUrl);

    // Connection timeout
    this.connectTimeout = setTimeout(() => {
      if (this.ws && this.ws.readyState === WebSocket.CONNECTING) {
        console.warn('[jam-session] Connection timeout after 10s');
        this.ws.close();
      }
    }, 10000);

    this.ws.onopen = () => {
      if (this.connectTimeout) {
        clearTimeout(this.connectTimeout);
        this.connectTimeout = null;
      }
      this.reconnectAttempts = 0;

      // If we had a pending operation, execute it now
      if (this.pendingCreate) {
        const { name, composition } = this.pendingCreate;
        this.pendingCreate = null;
        this.sendMessage({ type: 'create_session', name, composition });
      } else if (this.pendingJoin) {
        const { sessionId, name } = this.pendingJoin;
        this.pendingJoin = null;
        this.sendMessage({ type: 'join_session', sessionId, name });
      }
    };

    this.ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data as string) as JamServerMessage;
        this.handleMessage(message);
      } catch (err) {
        console.warn('[jam-session] Failed to parse message:', err);
      }
    };

    this.ws.onclose = () => {
      if (this.connectTimeout) {
        clearTimeout(this.connectTimeout);
        this.connectTimeout = null;
      }
      if (this.intentionalDisconnect) return;

      // If we were in a session, attempt reconnection with backoff
      if (this.sessionId) {
        this.cleanup();
        this.emitStateChange();
        this.scheduleReconnect(apiUrl);
      }
    };

    this.ws.onerror = () => {
      // Error will trigger close, handled there
    };
  }

  disconnect(): void {
    this.intentionalDisconnect = true;

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.connectTimeout) {
      clearTimeout(this.connectTimeout);
      this.connectTimeout = null;
    }

    if (this.ws) {
      this.ws.onclose = null; // Prevent auto-cleanup notifications
      this.ws.close();
      this.ws = null;
    }

    this.cleanup();
  }

  destroy(): void {
    this.disconnect();
    this.stateChangeCallbacks = [];
    this.trackEditCallbacks = [];
    this.chatCallbacks = [];
    this.transportCallbacks = [];
    this.cursorCallbacks = [];
    this.compositionCallbacks = [];
    this.errorCallbacks = [];
  }

  private scheduleReconnect(apiUrl: string): void {
    if (this.intentionalDisconnect) return;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), this.maxReconnectDelay);
    this.reconnectAttempts++;
    console.log(`[jam-session] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect(apiUrl);
    }, delay);
  }

  private cleanup(): void {
    // Close WebSocket if still open
    if (this.ws && (this.ws.readyState === WebSocket.CONNECTING || this.ws.readyState === WebSocket.OPEN)) {
      this.ws.onclose = null; // Prevent recursive cleanup via onclose handler
      this.ws.close();
      this.ws = null;
    }
    this.reconnectAttempts = 0;
    this.sessionId = null;
    this.participantId = null;
    this.isHost = false;
    this.participants.clear();
    this.lockedTracks.clear();
  }

  // ── Session Operations ──────────────────────────────────────

  createSession(name: string, composition: any): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      this.pendingCreate = { name, composition };
      return;
    }
    this.sendMessage({ type: 'create_session', name, composition });
  }

  joinSession(sessionId: string, name: string): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      this.pendingJoin = { sessionId, name };
      return;
    }
    this.sendMessage({ type: 'join_session', sessionId, name });
  }

  leaveSession(): void {
    this.sendMessage({ type: 'leave_session' });
    this.cleanup();
    this.emitStateChange();
  }

  // ── Track Operations ────────────────────────────────────────

  lockTrack(trackId: string): void {
    this.sendMessage({ type: 'lock_track', trackId });
  }

  unlockTrack(trackId: string): void {
    this.sendMessage({ type: 'unlock_track', trackId });
  }

  editTrack(trackId: string, changes: any): void {
    this.sendMessage({ type: 'edit_track', trackId, changes });
  }

  // ── Cursor / Chat / Transport ───────────────────────────────

  updateCursor(beat: number, trackId: string | null): void {
    this.sendMessage({ type: 'cursor_update', beat, trackId });
  }

  sendChat(text: string): void {
    this.sendMessage({ type: 'chat_message', text });
  }

  sendTransport(command: 'play' | 'pause' | 'stop'): void {
    this.sendMessage({ type: 'transport_command', command });
  }

  // ── Query State ─────────────────────────────────────────────

  isTrackLocked(trackId: string): boolean {
    return this.lockedTracks.has(trackId);
  }

  getTrackLocker(trackId: string): string | null {
    return this.lockedTracks.get(trackId) ?? null;
  }

  isTrackLockedByMe(trackId: string): boolean {
    return this.lockedTracks.get(trackId) === this.participantId;
  }

  getTrackLockerName(trackId: string): string | null {
    const lockerId = this.lockedTracks.get(trackId);
    if (!lockerId) return null;
    const p = this.participants.get(lockerId);
    return p ? p.name : null;
  }

  getTrackLockerColor(trackId: string): string | null {
    const lockerId = this.lockedTracks.get(trackId);
    if (!lockerId) return null;
    const p = this.participants.get(lockerId);
    return p ? p.color : null;
  }

  getSessionId(): string | null {
    return this.sessionId;
  }

  getParticipantId(): string | null {
    return this.participantId;
  }

  getIsHost(): boolean {
    return this.isHost;
  }

  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  isInSession(): boolean {
    return this.sessionId !== null;
  }

  getParticipants(): ParticipantInfo[] {
    return Array.from(this.participants.values());
  }

  getParticipantById(id: string): ParticipantInfo | null {
    return this.participants.get(id) ?? null;
  }

  // ── Callbacks ───────────────────────────────────────────────

  onStateChange(cb: StateChangeCallback): void {
    this.stateChangeCallbacks.push(cb);
  }

  onTrackEdit(cb: TrackEditCallback): void {
    this.trackEditCallbacks.push(cb);
  }

  onChat(cb: ChatCallback): void {
    this.chatCallbacks.push(cb);
  }

  onTransport(cb: TransportCallback): void {
    this.transportCallbacks.push(cb);
  }

  onCursor(cb: CursorCallback): void {
    this.cursorCallbacks.push(cb);
  }

  onComposition(cb: CompositionCallback): void {
    this.compositionCallbacks.push(cb);
  }

  onError(cb: ErrorCallback): void {
    this.errorCallbacks.push(cb);
  }

  // ── Message Handling ────────────────────────────────────────

  private handleMessage(message: JamServerMessage): void {
    switch (message.type) {
      case 'session_created':
        this.sessionId = message.sessionId;
        this.participantId = message.participantId;
        this.isHost = true;
        this.participants.set(message.participantId, {
          id: message.participantId,
          name: '', // Will be set from the create call context
          color: '#c4a441',
        });
        this.emitStateChange();
        break;

      case 'session_joined':
        this.sessionId = message.sessionId;
        this.participantId = message.participantId;
        this.isHost = false;
        this.participants.clear();
        for (const p of message.participants) {
          this.participants.set(p.id, p);
          if (p.id === message.participantId) {
            // Not the host since we're joining
          }
        }
        // Restore locked tracks
        this.lockedTracks.clear();
        for (const lt of message.lockedTracks) {
          this.lockedTracks.set(lt.trackId, lt.participantId);
        }
        this.emitStateChange();
        // Emit the composition so the frontend can load it
        this.compositionCallbacks.forEach(cb => cb(message.composition));
        break;

      case 'participant_joined':
        this.participants.set(message.participant.id, message.participant);
        this.emitStateChange();
        break;

      case 'participant_left':
        this.participants.delete(message.participantId);
        // Remove any locks held by this participant (collect first to avoid mutation during iteration)
        const toDelete: string[] = [];
        for (const [trackId, lockerId] of this.lockedTracks) {
          if (lockerId === message.participantId) {
            toDelete.push(trackId);
          }
        }
        toDelete.forEach(id => this.lockedTracks.delete(id));
        this.emitStateChange();
        break;

      case 'track_locked':
        this.lockedTracks.set(message.trackId, message.participantId);
        this.emitStateChange();
        break;

      case 'track_unlocked':
        this.lockedTracks.delete(message.trackId);
        this.emitStateChange();
        break;

      case 'track_edited':
        this.trackEditCallbacks.forEach(cb => cb(message.trackId, message.changes, message.participantId));
        break;

      case 'cursor_moved':
        this.cursorCallbacks.forEach(cb => cb(message.participantId, message.beat, message.trackId));
        break;

      case 'chat':
        this.chatCallbacks.forEach(cb => cb({
          participantId: message.participantId,
          name: message.name,
          text: message.text,
          timestamp: message.timestamp,
        }));
        break;

      case 'transport':
        this.transportCallbacks.forEach(cb => cb(message.command));
        break;

      case 'error':
        this.errorCallbacks.forEach(cb => cb(message.message));
        break;
    }
  }

  // ── Internal Helpers ────────────────────────────────────────

  private emitStateChange(): void {
    if (!this.sessionId || !this.participantId) {
      // Emit a disconnected state
      this.stateChangeCallbacks.forEach(cb => cb({
        sessionId: '',
        participantId: '',
        isHost: false,
        participants: [],
        lockedTracks: new Map(),
      }));
      return;
    }

    const state: JamSessionState = {
      sessionId: this.sessionId,
      participantId: this.participantId,
      isHost: this.isHost,
      participants: this.getParticipants(),
      lockedTracks: new Map(this.lockedTracks),
    };
    this.stateChangeCallbacks.forEach(cb => cb(state));
  }

  private sendMessage(message: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }
}
