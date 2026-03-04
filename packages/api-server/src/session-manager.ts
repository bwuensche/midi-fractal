import { WebSocketServer, WebSocket } from 'ws';
import type { IncomingMessage } from 'http';
import type { Server } from 'http';
import crypto from 'crypto';

// ── Types ────────────────────────────────────────────────────

interface JamParticipant {
  id: string;
  name: string;
  ws: WebSocket;
  lockedTrackIds: Set<string>;
  cursorBeat: number;
  cursorTrack: string | null;
  color: string;
}

interface JamSession {
  id: string;
  hostId: string;
  composition: any;
  participants: Map<string, JamParticipant>;
  createdAt: string;
  maxParticipants: number;
}

// Client -> Server messages
type JamClientMessage =
  | { type: 'create_session'; name: string; composition: any }
  | { type: 'join_session'; sessionId: string; name: string }
  | { type: 'leave_session' }
  | { type: 'lock_track'; trackId: string }
  | { type: 'unlock_track'; trackId: string }
  | { type: 'edit_track'; trackId: string; changes: any }
  | { type: 'cursor_update'; beat: number; trackId: string | null }
  | { type: 'chat_message'; text: string }
  | { type: 'transport_command'; command: 'play' | 'pause' | 'stop' };

// Server -> Client messages
type JamServerMessage =
  | { type: 'session_created'; sessionId: string; participantId: string; name: string; color: string }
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

interface ParticipantInfo {
  id: string;
  name: string;
  color: string;
}

// ── Constants ────────────────────────────────────────────────

const PARTICIPANT_COLORS = [
  '#c4a441', // gold (host)
  '#6495ed', // cornflower blue
  '#da70d6', // orchid
  '#20b2aa', // light sea green
];

const MAX_PARTICIPANTS = 4;
const CURSOR_THROTTLE_MS = 100; // 10Hz max
const MAX_NAME_LENGTH = 50;
const MAX_SESSION_ID_LENGTH = 20;
const MAX_TRACK_ID_LENGTH = 200;
const MAX_CHAT_LENGTH = 500;
const MAX_CURSOR_BEAT = 10000;
const MAX_COMPOSITION_SIZE = 2 * 1024 * 1024; // 2MB
const SESSION_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours
const SESSION_CLEANUP_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes
const EDIT_RATE_LIMIT_PER_SEC = 30;
const CHAT_RATE_LIMIT_PER_SEC = 5;
const RATE_LIMIT_WINDOW_MS = 1000;

const ALLOWED_TRACK_CHANGE_FIELDS = new Set([
  'notes', 'expression', 'instrument', 'name', 'volume', 'muted'
]);

// ── Message Validation ───────────────────────────────────────

function validateMessage(data: unknown): JamClientMessage | null {
  if (!data || typeof data !== 'object' || !('type' in data)) return null;
  const msg = data as Record<string, unknown>;
  switch (msg.type) {
    case 'create_session':
      if (typeof msg.name !== 'string' || msg.name.length < 1 || msg.name.length > MAX_NAME_LENGTH) return null;
      if (!msg.composition || typeof msg.composition !== 'object') return null;
      return msg as unknown as JamClientMessage;
    case 'join_session':
      if (typeof msg.sessionId !== 'string' || msg.sessionId.length < 1 || msg.sessionId.length > MAX_SESSION_ID_LENGTH) return null;
      if (typeof msg.name !== 'string' || msg.name.length < 1 || msg.name.length > MAX_NAME_LENGTH) return null;
      return msg as unknown as JamClientMessage;
    case 'lock_track':
    case 'unlock_track':
      if (typeof msg.trackId !== 'string' || msg.trackId.length < 1 || msg.trackId.length > MAX_TRACK_ID_LENGTH) return null;
      return msg as unknown as JamClientMessage;
    case 'edit_track':
      if (typeof msg.trackId !== 'string' || msg.trackId.length < 1 || msg.trackId.length > MAX_TRACK_ID_LENGTH) return null;
      if (!msg.changes || typeof msg.changes !== 'object' || Array.isArray(msg.changes)) return null;
      // Whitelist allowed change fields
      const changeKeys = Object.keys(msg.changes as object);
      if (changeKeys.length === 0) return null;
      for (const key of changeKeys) {
        if (!ALLOWED_TRACK_CHANGE_FIELDS.has(key)) return null;
      }
      return msg as unknown as JamClientMessage;
    case 'cursor_update':
      if (typeof msg.beat !== 'number' || !Number.isFinite(msg.beat) || msg.beat < 0 || msg.beat > MAX_CURSOR_BEAT) return null;
      if (msg.trackId !== null && typeof msg.trackId !== 'string') return null;
      if (typeof msg.trackId === 'string' && msg.trackId.length > MAX_TRACK_ID_LENGTH) return null;
      return msg as unknown as JamClientMessage;
    case 'chat_message':
      if (typeof msg.text !== 'string' || msg.text.length < 1 || msg.text.length > MAX_CHAT_LENGTH) return null;
      return msg as unknown as JamClientMessage;
    case 'transport_command':
      if (!['play', 'pause', 'stop'].includes(msg.command as string)) return null;
      return msg as unknown as JamClientMessage;
    case 'leave_session':
      return msg as unknown as JamClientMessage;
    default:
      return null;
  }
}

// Export for testing
export {
  validateMessage,
  ALLOWED_TRACK_CHANGE_FIELDS,
  MAX_NAME_LENGTH,
  MAX_SESSION_ID_LENGTH,
  MAX_TRACK_ID_LENGTH,
  MAX_CHAT_LENGTH,
  MAX_CURSOR_BEAT,
  MAX_COMPOSITION_SIZE,
  SESSION_TTL_MS,
  SESSION_CLEANUP_INTERVAL_MS,
  EDIT_RATE_LIMIT_PER_SEC,
  CHAT_RATE_LIMIT_PER_SEC,
  RATE_LIMIT_WINDOW_MS,
};

// ── Session Manager ──────────────────────────────────────────

export class SessionManager {
  private sessions: Map<string, JamSession> = new Map();
  private participantToSession: Map<string, string> = new Map(); // participantId -> sessionId
  private wsToParticipant: Map<WebSocket, string> = new Map(); // ws -> participantId
  private cursorThrottles: Map<string, number> = new Map(); // participantId -> last cursor broadcast time
  private editRateLimits = new Map<string, { count: number; resetTime: number }>();
  private chatRateLimits = new Map<string, { count: number; resetTime: number }>();
  private sessionLastActivity = new Map<string, number>();
  private cleanupInterval: ReturnType<typeof setInterval> | null = null;

  attachToServer(httpServer: Server): void {
    const wss = new WebSocketServer({
      server: httpServer,
      path: '/ws/jam',
      maxPayload: 1 * 1024 * 1024,
    });

    wss.on('connection', (ws: WebSocket, _req: IncomingMessage) => {
      ws.on('message', (raw) => {
        try {
          const parsed = JSON.parse(String(raw));
          const message = validateMessage(parsed);
          if (!message) {
            this.send(ws, { type: 'error', message: 'Invalid message format' });
            return;
          }
          this.handleMessage(ws, message);
        } catch {
          this.send(ws, { type: 'error', message: 'Invalid JSON' });
        }
      });

      ws.on('close', () => {
        this.handleDisconnect(ws);
      });

      ws.on('error', () => {
        this.handleDisconnect(ws);
      });
    });

    this.cleanupInterval = setInterval(() => {
      this.cleanupStaleSessions();
    }, SESSION_CLEANUP_INTERVAL_MS);

    console.log('[session-manager] WebSocket jam server attached on /ws/jam');
  }

  // ── Message Handling ─────────────────────────────────────────

  private handleMessage(ws: WebSocket, message: JamClientMessage): void {
    // Touch session activity for TTL
    const pid = this.wsToParticipant.get(ws);
    if (pid) {
      const sid = this.participantToSession.get(pid);
      if (sid) this.touchSession(sid);
    }

    switch (message.type) {
      case 'create_session':
        this.handleCreateSession(ws, message.name, message.composition);
        break;
      case 'join_session':
        this.handleJoinSession(ws, message.sessionId, message.name);
        break;
      case 'leave_session':
        this.handleLeaveSession(ws);
        break;
      case 'lock_track':
        this.handleLockTrack(ws, message.trackId);
        break;
      case 'unlock_track':
        this.handleUnlockTrack(ws, message.trackId);
        break;
      case 'edit_track':
        this.handleEditTrack(ws, message.trackId, message.changes);
        break;
      case 'cursor_update':
        this.handleCursorUpdate(ws, message.beat, message.trackId);
        break;
      case 'chat_message':
        this.handleChatMessage(ws, message.text);
        break;
      case 'transport_command':
        this.handleTransportCommand(ws, message.command);
        break;
    }
  }

  // ── Create Session ───────────────────────────────────────────

  private handleCreateSession(ws: WebSocket, name: string, composition: any): void {
    if (name.length > 50) {
      this.send(ws, { type: 'error', message: 'Name must be 50 characters or fewer' });
      return;
    }

    // Check if this ws is already in a session
    const existingPid = this.wsToParticipant.get(ws);
    if (existingPid && this.participantToSession.has(existingPid)) {
      this.send(ws, { type: 'error', message: 'Already in a session. Leave first.' });
      return;
    }

    // Validate composition has required fields
    if (!composition || typeof composition !== 'object' || !Array.isArray(composition.tracks)) {
      this.send(ws, { type: 'error', message: 'Composition must have a tracks array' });
      return;
    }

    // Composition size cap
    const compositionStr = JSON.stringify(composition);
    if (compositionStr.length > MAX_COMPOSITION_SIZE) {
      this.send(ws, { type: 'error', message: 'Composition too large (max 2MB)' });
      return;
    }

    const sessionId = this.generateSessionId();
    const participantId = crypto.randomUUID();

    const participant: JamParticipant = {
      id: participantId,
      name,
      ws,
      lockedTrackIds: new Set(),
      cursorBeat: 0,
      cursorTrack: null,
      color: PARTICIPANT_COLORS[0],
    };

    const session: JamSession = {
      id: sessionId,
      hostId: participantId,
      composition: JSON.parse(compositionStr),
      participants: new Map([[participantId, participant]]),
      createdAt: new Date().toISOString(),
      maxParticipants: MAX_PARTICIPANTS,
    };

    this.sessions.set(sessionId, session);
    this.participantToSession.set(participantId, sessionId);
    this.wsToParticipant.set(ws, participantId);
    this.touchSession(sessionId);

    this.send(ws, {
      type: 'session_created',
      sessionId,
      participantId,
      name,
      color: PARTICIPANT_COLORS[0],
    });

    console.log(`[session-manager] Session ${sessionId} created by ${name} (${participantId})`);
  }

  // ── Join Session ─────────────────────────────────────────────

  private handleJoinSession(ws: WebSocket, sessionId: string, name: string): void {
    if (name.length > 50) {
      this.send(ws, { type: 'error', message: 'Name must be 50 characters or fewer' });
      return;
    }

    const existingPid = this.wsToParticipant.get(ws);
    if (existingPid && this.participantToSession.has(existingPid)) {
      this.send(ws, { type: 'error', message: 'Already in a session. Leave first.' });
      return;
    }

    const session = this.sessions.get(sessionId);
    if (!session) {
      this.send(ws, { type: 'error', message: `Session "${sessionId}" not found` });
      return;
    }

    if (session.participants.size >= session.maxParticipants) {
      this.send(ws, { type: 'error', message: 'Session is full (max 4 participants)' });
      return;
    }

    const participantId = crypto.randomUUID();
    const colorIndex = session.participants.size % PARTICIPANT_COLORS.length;

    const participant: JamParticipant = {
      id: participantId,
      name,
      ws,
      lockedTrackIds: new Set(),
      cursorBeat: 0,
      cursorTrack: null,
      color: PARTICIPANT_COLORS[colorIndex],
    };

    session.participants.set(participantId, participant);
    this.participantToSession.set(participantId, sessionId);
    this.wsToParticipant.set(ws, participantId);

    // Build participants list
    const participantsList: ParticipantInfo[] = [];
    for (const [, p] of session.participants) {
      participantsList.push({ id: p.id, name: p.name, color: p.color });
    }

    // Build locked tracks list
    const lockedTracks: { trackId: string; participantId: string }[] = [];
    for (const [, p] of session.participants) {
      for (const trackId of p.lockedTrackIds) {
        lockedTracks.push({ trackId, participantId: p.id });
      }
    }

    // Send full state to the joining participant
    this.send(ws, {
      type: 'session_joined',
      sessionId,
      participantId,
      composition: session.composition,
      participants: participantsList,
      lockedTracks,
    });

    // Broadcast the join to everyone else
    this.broadcastToOthers(session, participantId, {
      type: 'participant_joined',
      participant: { id: participantId, name, color: participant.color },
    });

    this.touchSession(sessionId);

    console.log(`[session-manager] ${name} (${participantId}) joined session ${sessionId}`);
  }

  // ── Leave Session ────────────────────────────────────────────

  private handleLeaveSession(ws: WebSocket): void {
    this.removeParticipant(ws);
  }

  private handleDisconnect(ws: WebSocket): void {
    this.removeParticipant(ws);
  }

  private removeParticipant(ws: WebSocket): void {
    const participantId = this.wsToParticipant.get(ws);
    if (!participantId) return;

    const sessionId = this.participantToSession.get(participantId);
    if (!sessionId) return;

    const session = this.sessions.get(sessionId);
    if (!session) return;

    const participant = session.participants.get(participantId);

    // Unlock all tracks held by this participant
    if (participant) {
      for (const trackId of participant.lockedTrackIds) {
        this.broadcastToAll(session, {
          type: 'track_unlocked',
          trackId,
        });
      }
    }

    // Remove participant
    session.participants.delete(participantId);
    this.participantToSession.delete(participantId);
    this.wsToParticipant.delete(ws);
    this.cursorThrottles.delete(participantId);
    this.editRateLimits.delete(participantId);
    this.chatRateLimits.delete(participantId);

    // Broadcast departure
    this.broadcastToAll(session, {
      type: 'participant_left',
      participantId,
    });

    console.log(`[session-manager] Participant ${participantId} left session ${sessionId}`);

    // If session is empty, clean it up
    if (session.participants.size === 0) {
      this.sessions.delete(sessionId);
      this.sessionLastActivity.delete(sessionId);
      console.log(`[session-manager] Session ${sessionId} closed (empty)`);
    }
  }

  // ── Track Locking ────────────────────────────────────────────

  private handleLockTrack(ws: WebSocket, trackId: string): void {
    const { session, participant } = this.getContext(ws);
    if (!session || !participant) return;

    // Check if track is already locked by someone else
    for (const [, p] of session.participants) {
      if (p.id !== participant.id && p.lockedTrackIds.has(trackId)) {
        this.send(ws, { type: 'error', message: `Track is locked by ${p.name}` });
        return;
      }
    }

    participant.lockedTrackIds.add(trackId);

    this.broadcastToAll(session, {
      type: 'track_locked',
      trackId,
      participantId: participant.id,
    });
  }

  private handleUnlockTrack(ws: WebSocket, trackId: string): void {
    const { session, participant } = this.getContext(ws);
    if (!session || !participant) return;

    if (!participant.lockedTrackIds.has(trackId)) {
      this.send(ws, { type: 'error', message: 'You do not hold the lock on this track' });
      return;
    }

    participant.lockedTrackIds.delete(trackId);

    this.broadcastToAll(session, {
      type: 'track_unlocked',
      trackId,
    });
  }

  // ── Track Editing ────────────────────────────────────────────

  private handleEditTrack(ws: WebSocket, trackId: string, changes: any): void {
    const { session, participant } = this.getContext(ws);
    if (!session || !participant) return;

    if (!this.checkMessageRateLimit(this.editRateLimits, participant.id, EDIT_RATE_LIMIT_PER_SEC)) {
      this.send(ws, { type: 'error', message: 'Edit rate limit exceeded' });
      return;
    }

    // Verify participant holds the lock
    if (!participant.lockedTrackIds.has(trackId)) {
      this.send(ws, { type: 'error', message: 'You must lock the track before editing' });
      return;
    }

    // Apply changes to session composition
    const error = this.applyTrackChanges(session, trackId, changes);
    if (error) {
      this.send(ws, { type: 'error', message: error });
      return;
    }

    // Broadcast to all other participants
    this.broadcastToOthers(session, participant.id, {
      type: 'track_edited',
      trackId,
      changes,
      participantId: participant.id,
    });
  }

  private applyTrackChanges(session: JamSession, trackId: string, changes: any): string | null {
    if (!session.composition || !Array.isArray(session.composition.tracks)) return 'Composition has no tracks';

    const tracks = session.composition.tracks as any[];
    const trackIndex = tracks.findIndex((t: any) => t.id === trackId);
    if (trackIndex === -1) return 'Track not found in composition';

    // Type-check changes before applying
    if (changes.volume !== undefined) {
      if (typeof changes.volume !== 'number' || changes.volume < 0 || changes.volume > 1) {
        return 'volume must be a number between 0 and 1';
      }
    }
    if (changes.muted !== undefined) {
      if (typeof changes.muted !== 'boolean') {
        return 'muted must be a boolean';
      }
    }
    if (changes.name !== undefined) {
      if (typeof changes.name !== 'string' || changes.name.length === 0 || changes.name.length > 100) {
        return 'name must be a non-empty string (max 100 chars)';
      }
    }
    if (changes.instrument !== undefined) {
      if (typeof changes.instrument !== 'string' || changes.instrument.length === 0) {
        return 'instrument must be a non-empty string';
      }
    }
    if (changes.notes !== undefined) {
      if (!Array.isArray(changes.notes)) {
        return 'notes must be an array';
      }
    }
    if (changes.expression !== undefined) {
      if (typeof changes.expression !== 'object' || changes.expression === null) {
        return 'expression must be an object';
      }
    }

    // Merge validated changes into the track
    if (changes.notes !== undefined) {
      tracks[trackIndex].notes = changes.notes;
    }
    if (changes.volume !== undefined) {
      tracks[trackIndex].volume = changes.volume;
    }
    if (changes.muted !== undefined) {
      tracks[trackIndex].muted = changes.muted;
    }
    if (changes.name !== undefined) {
      tracks[trackIndex].name = changes.name;
    }
    if (changes.instrument !== undefined) {
      tracks[trackIndex].instrument = changes.instrument;
    }
    if (changes.expression !== undefined) {
      tracks[trackIndex].expression = changes.expression;
    }

    return null; // success
  }

  // ── Cursor Updates ───────────────────────────────────────────

  private handleCursorUpdate(ws: WebSocket, beat: number, trackId: string | null): void {
    const { session, participant } = this.getContext(ws);
    if (!session || !participant) return;

    participant.cursorBeat = beat;
    participant.cursorTrack = trackId;

    // Throttle cursor broadcasts to max 10Hz
    const now = Date.now();
    const lastBroadcast = this.cursorThrottles.get(participant.id) ?? 0;
    if (now - lastBroadcast < CURSOR_THROTTLE_MS) return;
    this.cursorThrottles.set(participant.id, now);

    this.broadcastToOthers(session, participant.id, {
      type: 'cursor_moved',
      participantId: participant.id,
      beat,
      trackId,
    });
  }

  // ── Chat ─────────────────────────────────────────────────────

  private handleChatMessage(ws: WebSocket, text: string): void {
    const { session, participant } = this.getContext(ws);
    if (!session || !participant) return;

    if (!this.checkMessageRateLimit(this.chatRateLimits, participant.id, CHAT_RATE_LIMIT_PER_SEC)) {
      this.send(ws, { type: 'error', message: 'Chat rate limit exceeded' });
      return;
    }

    if (!text || text.trim().length === 0) return;

    // Limit message length
    const trimmedText = text.trim().slice(0, 500);

    this.broadcastToAll(session, {
      type: 'chat',
      participantId: participant.id,
      name: participant.name,
      text: trimmedText,
      timestamp: new Date().toISOString(),
    });
  }

  // ── Transport ────────────────────────────────────────────────

  private handleTransportCommand(ws: WebSocket, command: 'play' | 'pause' | 'stop'): void {
    const { session, participant } = this.getContext(ws);
    if (!session || !participant) return;

    // Only host can control transport
    if (participant.id !== session.hostId) {
      this.send(ws, { type: 'error', message: 'Only the host can control playback' });
      return;
    }

    this.broadcastToAll(session, {
      type: 'transport',
      command,
      participantId: participant.id,
    });
  }

  // ── Helpers ──────────────────────────────────────────────────

  private getContext(ws: WebSocket): { session: JamSession | null; participant: JamParticipant | null } {
    const participantId = this.wsToParticipant.get(ws);
    if (!participantId) {
      this.send(ws, { type: 'error', message: 'Not in a session' });
      return { session: null, participant: null };
    }

    const sessionId = this.participantToSession.get(participantId);
    if (!sessionId) {
      this.send(ws, { type: 'error', message: 'Not in a session' });
      return { session: null, participant: null };
    }

    const session = this.sessions.get(sessionId);
    if (!session) {
      this.send(ws, { type: 'error', message: 'Session not found' });
      return { session: null, participant: null };
    }

    const participant = session.participants.get(participantId) ?? null;
    return { session, participant };
  }

  private send(ws: WebSocket, message: JamServerMessage): void {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  private broadcastToAll(session: JamSession, message: JamServerMessage): void {
    const data = JSON.stringify(message);
    for (const [, p] of session.participants) {
      if (p.ws.readyState === WebSocket.OPEN) {
        p.ws.send(data);
      }
    }
  }

  private broadcastToOthers(session: JamSession, excludeId: string, message: JamServerMessage): void {
    const data = JSON.stringify(message);
    for (const [, p] of session.participants) {
      if (p.id !== excludeId && p.ws.readyState === WebSocket.OPEN) {
        p.ws.send(data);
      }
    }
  }

  private checkMessageRateLimit(
    limits: Map<string, { count: number; resetTime: number }>,
    id: string,
    maxPerSec: number
  ): boolean {
    const now = Date.now();
    let entry = limits.get(id);
    if (!entry || now >= entry.resetTime) {
      entry = { count: 0, resetTime: now + RATE_LIMIT_WINDOW_MS };
      limits.set(id, entry);
    }
    entry.count++;
    return entry.count <= maxPerSec;
  }

  private touchSession(sessionId: string): void {
    this.sessionLastActivity.set(sessionId, Date.now());
  }

  private cleanupStaleSessions(): void {
    const now = Date.now();
    for (const [sessionId, lastActivity] of this.sessionLastActivity) {
      if (now - lastActivity > SESSION_TTL_MS) {
        const session = this.sessions.get(sessionId);
        if (session) {
          console.log(`[session-manager] Session ${sessionId} expired (TTL exceeded)`);
          // Close all participant connections
          for (const [, p] of session.participants) {
            this.send(p.ws, { type: 'error', message: 'Session expired' });
            p.ws.close();
          }
          // Clean up maps
          for (const [, p] of session.participants) {
            this.participantToSession.delete(p.id);
            this.wsToParticipant.delete(p.ws);
            this.cursorThrottles.delete(p.id);
            this.editRateLimits.delete(p.id);
            this.chatRateLimits.delete(p.id);
          }
          this.sessions.delete(sessionId);
        }
        this.sessionLastActivity.delete(sessionId);
      }
    }
  }

  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    for (const [, session] of this.sessions) {
      for (const [, p] of session.participants) {
        p.ws.close();
      }
    }
    this.sessions.clear();
    this.participantToSession.clear();
    this.wsToParticipant.clear();
    this.cursorThrottles.clear();
    this.editRateLimits.clear();
    this.chatRateLimits.clear();
    this.sessionLastActivity.clear();
  }

  private generateSessionId(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Exclude ambiguous: I, O, 0, 1
    let id = '';
    for (let i = 0; i < 6; i++) {
      id += chars[Math.floor(Math.random() * chars.length)];
    }
    // Ensure uniqueness
    if (this.sessions.has(id)) {
      return this.generateSessionId();
    }
    return id;
  }
}
