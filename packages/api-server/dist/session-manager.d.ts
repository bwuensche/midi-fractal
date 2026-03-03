import type { Server } from 'http';
export declare class SessionManager {
    private sessions;
    private participantToSession;
    private wsToParticipant;
    private cursorThrottles;
    attachToServer(httpServer: Server): void;
    private handleMessage;
    private handleCreateSession;
    private handleJoinSession;
    private handleLeaveSession;
    private handleDisconnect;
    private removeParticipant;
    private handleLockTrack;
    private handleUnlockTrack;
    private handleEditTrack;
    private applyTrackChanges;
    private handleCursorUpdate;
    private handleChatMessage;
    private handleTransportCommand;
    private getContext;
    private send;
    private broadcastToAll;
    private broadcastToOthers;
    private generateSessionId;
}
//# sourceMappingURL=session-manager.d.ts.map