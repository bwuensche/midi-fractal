import type { AgentVisuals, CameraPath, Composition, CompositionBlueprint, LayerSetup, SavedCompositionInfo, VisualizationType, VisualTransitionType, WSMessage } from './types';

export type StateUpdateCallback = (composition: Composition) => void;
export type PlaybackCommandCallback = (command: 'play' | 'stop' | 'pause') => void;
export type ConnectionCallback = (connected: boolean) => void;
export type AgentVisualsCallback = (visuals: AgentVisuals) => void;
export type BlueprintCallback = (blueprint: CompositionBlueprint) => void;
export type CameraPathCallback = (cameraPath: CameraPath | null) => void;
export type LayerSetupCallback = (layerSetup: LayerSetup | null) => void;
export type TransitionTriggerCallback = (transitionType: VisualTransitionType, duration?: number) => void;

const MESSAGE_QUEUE_CAP = 50;

export class StateManager {
  private ws: WebSocket | null = null;
  private composition: Composition | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private messageQueue: object[] = [];

  private stateListeners: StateUpdateCallback[] = [];
  private playbackListeners: PlaybackCommandCallback[] = [];
  private connectionListeners: ConnectionCallback[] = [];
  private compositionListListeners: ((list: SavedCompositionInfo[]) => void)[] = [];
  private agentVisualsListeners: AgentVisualsCallback[] = [];
  private themeListeners: ((themeId: string) => void)[] = [];
  private visualizationModeListeners: ((mode: VisualizationType) => void)[] = [];
  private blueprintListeners: BlueprintCallback[] = [];
  private cameraPathListeners: CameraPathCallback[] = [];
  private layerSetupListeners: LayerSetupCallback[] = [];
  private transitionTriggerListeners: TransitionTriggerCallback[] = [];

  private url: string;

  constructor(url = 'ws://localhost:9900') {
    this.url = url;
    this.connect();
  }

  private connect() {
    try {
      console.log('[state] Connecting to', this.url);
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        console.log('[state] WebSocket connected');
        this.notifyConnection(true);
        // Flush queued messages from disconnection period
        if (this.messageQueue.length > 0) {
          const queued = this.messageQueue.splice(0);
          console.log(`[state] Flushing ${queued.length} queued messages`);
          for (const msg of queued) {
            this.ws!.send(JSON.stringify(msg));
          }
        }
        this.send({ type: 'list_compositions' });
        if (this.reconnectTimer) {
          clearTimeout(this.reconnectTimer);
          this.reconnectTimer = null;
        }
      };

      this.ws.onmessage = (event) => {
        try {
          const msg: WSMessage = JSON.parse(event.data);
          console.log('[state] Received:', msg.type);
          this.handleMessage(msg);
        } catch (err) {
          console.error('[state] Error handling message:', err);
        }
      };

      this.ws.onclose = (event) => {
        console.log('[state] WebSocket closed, code:', event.code, 'reason:', event.reason);
        this.notifyConnection(false);
        this.scheduleReconnect();
      };

      this.ws.onerror = (event) => {
        console.error('[state] WebSocket error:', event);
        this.ws?.close();
      };
    } catch {
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) return;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, 2000);
  }

  private handleMessage(msg: WSMessage) {
    switch (msg.type) {
      case 'state_update':
        this.composition = msg.composition;
        this.stateListeners.forEach((cb) => cb(msg.composition));
        break;
      case 'playback_command':
        this.playbackListeners.forEach((cb) => cb(msg.command));
        break;
      case 'beat_position':
        // Beat positions are handled by the audio player directly
        break;
      case 'composition_list':
        this.compositionListListeners.forEach((cb) => cb(msg.compositions));
        break;
      case 'agent_visuals_update':
        this.agentVisualsListeners.forEach((cb) => cb(msg.visuals));
        break;
      case 'theme_update':
        this.themeListeners.forEach((cb) => cb(msg.themeId));
        break;
      case 'visualization_mode':
        this.visualizationModeListeners.forEach((cb) => cb(msg.mode));
        break;
      case 'blueprint_update':
        this.blueprintListeners.forEach((cb) => cb(msg.blueprint));
        break;
      case 'camera_path_update':
        this.cameraPathListeners.forEach((cb) => cb(msg.cameraPath));
        break;
      case 'layer_setup_update':
        this.layerSetupListeners.forEach((cb) => cb(msg.layerSetup));
        break;
      case 'transition_trigger':
        this.transitionTriggerListeners.forEach((cb) => cb(msg.transitionType, msg.duration));
        break;
    }
  }

  private notifyConnection(connected: boolean) {
    this.connectionListeners.forEach((cb) => cb(connected));
  }

  getComposition(): Composition | null {
    return this.composition;
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  onStateUpdate(cb: StateUpdateCallback) {
    this.stateListeners.push(cb);
  }

  removeStateListener(cb: StateUpdateCallback) {
    const idx = this.stateListeners.indexOf(cb);
    if (idx >= 0) this.stateListeners.splice(idx, 1);
  }

  onPlaybackCommand(cb: PlaybackCommandCallback) {
    this.playbackListeners.push(cb);
  }

  onConnectionChange(cb: ConnectionCallback) {
    this.connectionListeners.push(cb);
  }

  onCompositionList(cb: (list: SavedCompositionInfo[]) => void) {
    this.compositionListListeners.push(cb);
  }

  onAgentVisualsUpdate(cb: AgentVisualsCallback) {
    this.agentVisualsListeners.push(cb);
  }

  onThemeUpdate(cb: (themeId: string) => void) {
    this.themeListeners.push(cb);
  }

  onVisualizationModeUpdate(cb: (mode: VisualizationType) => void) {
    this.visualizationModeListeners.push(cb);
  }

  onBlueprintUpdate(cb: BlueprintCallback) {
    this.blueprintListeners.push(cb);
  }

  onCameraPathUpdate(cb: CameraPathCallback) {
    this.cameraPathListeners.push(cb);
  }

  onLayerSetupUpdate(cb: LayerSetupCallback) {
    this.layerSetupListeners.push(cb);
  }

  onTransitionTrigger(cb: TransitionTriggerCallback) {
    this.transitionTriggerListeners.push(cb);
  }

  send(msg: object): boolean {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
      return true;
    }
    // Queue message for later delivery when reconnected
    if (this.messageQueue.length < MESSAGE_QUEUE_CAP) {
      this.messageQueue.push(msg);
      console.log(`[state] Queued message (${this.messageQueue.length}/${MESSAGE_QUEUE_CAP}):`, (msg as { type?: string }).type);
    } else {
      console.warn('[state] Message queue full, dropping:', (msg as { type?: string }).type);
    }
    return false;
  }

  /** Number of messages waiting to be sent on reconnection */
  getQueuedCount(): number {
    return this.messageQueue.length;
  }

  destroy() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.ws?.close();
    this.stateListeners = [];
    this.playbackListeners = [];
    this.connectionListeners = [];
    this.compositionListListeners = [];
    this.agentVisualsListeners = [];
    this.themeListeners = [];
    this.visualizationModeListeners = [];
    this.blueprintListeners = [];
    this.cameraPathListeners = [];
    this.layerSetupListeners = [];
    this.transitionTriggerListeners = [];
  }
}
