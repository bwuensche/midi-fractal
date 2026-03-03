import { WebSocketServer, WebSocket } from 'ws';
import crypto from 'crypto';
// ── Constants ────────────────────────────────────────────────
const PARTICIPANT_COLORS = [
    '#c4a441', // gold (host)
    '#6495ed', // cornflower blue
    '#da70d6', // orchid
    '#20b2aa', // light sea green
];
const MAX_PARTICIPANTS = 4;
const CURSOR_THROTTLE_MS = 100; // 10Hz max
// ── Session Manager ──────────────────────────────────────────
export class SessionManager {
    sessions = new Map();
    participantToSession = new Map(); // participantId -> sessionId
    wsToParticipant = new Map(); // ws -> participantId
    cursorThrottles = new Map(); // participantId -> last cursor broadcast time
    attachToServer(httpServer) {
        const wss = new WebSocketServer({
            server: httpServer,
            path: '/ws/jam',
        });
        wss.on('connection', (ws, _req) => {
            ws.on('message', (raw) => {
                try {
                    const message = JSON.parse(String(raw));
                    this.handleMessage(ws, message);
                }
                catch (err) {
                    this.send(ws, { type: 'error', message: 'Invalid message format' });
                }
            });
            ws.on('close', () => {
                this.handleDisconnect(ws);
            });
            ws.on('error', () => {
                this.handleDisconnect(ws);
            });
        });
        console.log('[session-manager] WebSocket jam server attached on /ws/jam');
    }
    // ── Message Handling ─────────────────────────────────────────
    handleMessage(ws, message) {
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
    handleCreateSession(ws, name, composition) {
        // Check if this ws is already in a session
        const existingPid = this.wsToParticipant.get(ws);
        if (existingPid && this.participantToSession.has(existingPid)) {
            this.send(ws, { type: 'error', message: 'Already in a session. Leave first.' });
            return;
        }
        const sessionId = this.generateSessionId();
        const participantId = crypto.randomUUID();
        const participant = {
            id: participantId,
            name,
            ws,
            lockedTrackIds: new Set(),
            cursorBeat: 0,
            cursorTrack: null,
            color: PARTICIPANT_COLORS[0],
        };
        const session = {
            id: sessionId,
            hostId: participantId,
            composition: composition ? JSON.parse(JSON.stringify(composition)) : {},
            participants: new Map([[participantId, participant]]),
            createdAt: new Date().toISOString(),
            maxParticipants: MAX_PARTICIPANTS,
        };
        this.sessions.set(sessionId, session);
        this.participantToSession.set(participantId, sessionId);
        this.wsToParticipant.set(ws, participantId);
        this.send(ws, {
            type: 'session_created',
            sessionId,
            participantId,
        });
        console.log(`[session-manager] Session ${sessionId} created by ${name} (${participantId})`);
    }
    // ── Join Session ─────────────────────────────────────────────
    handleJoinSession(ws, sessionId, name) {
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
        const participant = {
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
        const participantsList = [];
        for (const [, p] of session.participants) {
            participantsList.push({ id: p.id, name: p.name, color: p.color });
        }
        // Build locked tracks list
        const lockedTracks = [];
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
        console.log(`[session-manager] ${name} (${participantId}) joined session ${sessionId}`);
    }
    // ── Leave Session ────────────────────────────────────────────
    handleLeaveSession(ws) {
        this.removeParticipant(ws);
    }
    handleDisconnect(ws) {
        this.removeParticipant(ws);
    }
    removeParticipant(ws) {
        const participantId = this.wsToParticipant.get(ws);
        if (!participantId)
            return;
        const sessionId = this.participantToSession.get(participantId);
        if (!sessionId)
            return;
        const session = this.sessions.get(sessionId);
        if (!session)
            return;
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
        // Broadcast departure
        this.broadcastToAll(session, {
            type: 'participant_left',
            participantId,
        });
        console.log(`[session-manager] Participant ${participantId} left session ${sessionId}`);
        // If session is empty, clean it up
        if (session.participants.size === 0) {
            this.sessions.delete(sessionId);
            console.log(`[session-manager] Session ${sessionId} closed (empty)`);
        }
    }
    // ── Track Locking ────────────────────────────────────────────
    handleLockTrack(ws, trackId) {
        const { session, participant } = this.getContext(ws);
        if (!session || !participant)
            return;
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
    handleUnlockTrack(ws, trackId) {
        const { session, participant } = this.getContext(ws);
        if (!session || !participant)
            return;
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
    handleEditTrack(ws, trackId, changes) {
        const { session, participant } = this.getContext(ws);
        if (!session || !participant)
            return;
        // Verify participant holds the lock
        if (!participant.lockedTrackIds.has(trackId)) {
            this.send(ws, { type: 'error', message: 'You must lock the track before editing' });
            return;
        }
        // Apply changes to session composition
        this.applyTrackChanges(session, trackId, changes);
        // Broadcast to all other participants
        this.broadcastToOthers(session, participant.id, {
            type: 'track_edited',
            trackId,
            changes,
            participantId: participant.id,
        });
    }
    applyTrackChanges(session, trackId, changes) {
        if (!session.composition || !Array.isArray(session.composition.tracks))
            return;
        const tracks = session.composition.tracks;
        const trackIndex = tracks.findIndex((t) => t.id === trackId);
        if (trackIndex === -1)
            return;
        // Merge changes into the track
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
    }
    // ── Cursor Updates ───────────────────────────────────────────
    handleCursorUpdate(ws, beat, trackId) {
        const { session, participant } = this.getContext(ws);
        if (!session || !participant)
            return;
        participant.cursorBeat = beat;
        participant.cursorTrack = trackId;
        // Throttle cursor broadcasts to max 10Hz
        const now = Date.now();
        const lastBroadcast = this.cursorThrottles.get(participant.id) ?? 0;
        if (now - lastBroadcast < CURSOR_THROTTLE_MS)
            return;
        this.cursorThrottles.set(participant.id, now);
        this.broadcastToOthers(session, participant.id, {
            type: 'cursor_moved',
            participantId: participant.id,
            beat,
            trackId,
        });
    }
    // ── Chat ─────────────────────────────────────────────────────
    handleChatMessage(ws, text) {
        const { session, participant } = this.getContext(ws);
        if (!session || !participant)
            return;
        if (!text || text.trim().length === 0)
            return;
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
    handleTransportCommand(ws, command) {
        const { session, participant } = this.getContext(ws);
        if (!session || !participant)
            return;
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
    getContext(ws) {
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
    send(ws, message) {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(message));
        }
    }
    broadcastToAll(session, message) {
        const data = JSON.stringify(message);
        for (const [, p] of session.participants) {
            if (p.ws.readyState === WebSocket.OPEN) {
                p.ws.send(data);
            }
        }
    }
    broadcastToOthers(session, excludeId, message) {
        const data = JSON.stringify(message);
        for (const [, p] of session.participants) {
            if (p.id !== excludeId && p.ws.readyState === WebSocket.OPEN) {
                p.ws.send(data);
            }
        }
    }
    generateSessionId() {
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
//# sourceMappingURL=session-manager.js.map