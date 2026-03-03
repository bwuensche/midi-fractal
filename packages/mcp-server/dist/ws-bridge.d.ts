import type { WSMessage } from '@midi-fractal/shared';
import { CompositionState } from './state.js';
export declare class WebSocketBridge {
    private wss;
    private state;
    private safeSend;
    constructor(state: CompositionState);
    broadcast(message: WSMessage): void;
    broadcastCompositionList(): void;
    sendPlaybackCommand(command: 'play' | 'stop' | 'pause'): void;
}
//# sourceMappingURL=ws-bridge.d.ts.map