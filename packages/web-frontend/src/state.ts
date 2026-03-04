import type { AgentVisuals, CameraPath, Composition, CompositionBlueprint, LayerSetup, SavedCompositionInfo, VisualizationType, VisualTransitionType, WSMessage } from './types';
import { validateWSMessage } from './ws-message-validation';

export type StateUpdateCallback = (composition: Composition) => void;
export type PlaybackCommandCallback = (command: 'play' | 'stop' | 'pause') => void;
export type ConnectionCallback = (connected: boolean) => void;
export type AgentVisualsCallback = (visuals: AgentVisuals) => void;
export type BlueprintCallback = (blueprint: CompositionBlueprint) => void;
export type CameraPathCallback = (cameraPath: CameraPath | null) => void;
export type LayerSetupCallback = (layerSetup: LayerSetup | null) => void;
export type TransitionTriggerCallback = (transitionType: VisualTransitionType, duration?: number) => void;

const MESSAGE_QUEUE_CAP = 50;
const BASE_RECONNECT_MS = 1000;
const MAX_RECONNECT_MS = 30000;

export class StateManager {
  private ws: WebSocket | null = null;
  private composition: Composition | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempt = 0;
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

  private safeInvoke(fn: Function, ...args: any[]): void {
    try { fn(...args); } catch (err) { console.error('StateManager listener error:', err); }
  }

  private safeForEach<T extends any[]>(listeners: Array<(...args: T) => void>, ...args: T): void {
    for (const listener of listeners) {
      try { listener(...args); } catch (err) { console.error('StateManager listener error:', err); }
    }
  }

  constructor(url?: string) {
    const envUrl = (import.meta as any).env?.VITE_WS_URL;
    if (url) {
      this.url = url;
    } else if (envUrl) {
      this.url = envUrl;
    } else if (typeof window !== 'undefined' && window.location.hostname !== 'localhost') {
      // Auto-detect: use reverse proxy path when not on localhost
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      this.url = `${proto}//${window.location.host}/ws-mcp`;
    } else {
      this.url = 'ws://localhost:9900';
    }
    this.connect();
  }

  private connect() {
    try {
      // Clean up old WebSocket before creating a new one to prevent
      // duplicate onclose handlers from triggering extra reconnect cycles
      if (this.ws) {
        this.ws.onclose = null;
        this.ws.onmessage = null;
        this.ws.onerror = null;
        if (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING) {
          this.ws.close();
        }
        this.ws = null;
      }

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
        this.reconnectAttempt = 0;
      };

      this.ws.onmessage = (event) => {
        try {
          const raw = JSON.parse(event.data);
          const msg = validateWSMessage(raw);
          if (!msg) {
            console.warn('[state] Rejected invalid WS message:', raw?.type ?? 'unknown');
            return;
          }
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
    const delay = Math.min(BASE_RECONNECT_MS * Math.pow(2, this.reconnectAttempt), MAX_RECONNECT_MS);
    const jitter = delay * (0.8 + Math.random() * 0.4); // +/-20% jitter
    console.log(`[state] Reconnecting in ${Math.round(jitter)}ms (attempt ${this.reconnectAttempt + 1})`);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.reconnectAttempt++;
      this.connect();
    }, jitter);
  }

  private handleMessage(msg: WSMessage) {
    switch (msg.type) {
      case 'state_update':
        this.composition = msg.composition;
        this.safeForEach(this.stateListeners, msg.composition);
        break;
      case 'playback_command':
        this.safeForEach(this.playbackListeners, msg.command);
        break;
      case 'beat_position':
        // Beat positions are handled by the audio player directly
        break;
      case 'composition_list':
        this.safeForEach(this.compositionListListeners, msg.compositions);
        break;
      case 'agent_visuals_update':
        this.safeForEach(this.agentVisualsListeners, msg.visuals);
        break;
      case 'theme_update':
        this.safeForEach(this.themeListeners, msg.themeId);
        break;
      case 'visualization_mode':
        this.safeForEach(this.visualizationModeListeners, msg.mode);
        break;
      case 'blueprint_update':
        this.safeForEach(this.blueprintListeners, msg.blueprint);
        break;
      case 'camera_path_update':
        this.safeForEach(this.cameraPathListeners, msg.cameraPath);
        break;
      case 'layer_setup_update':
        this.safeForEach(this.layerSetupListeners, msg.layerSetup);
        break;
      case 'transition_trigger':
        this.safeForEach(this.transitionTriggerListeners, msg.transitionType, msg.duration);
        break;
    }
  }

  private notifyConnection(connected: boolean) {
    this.safeForEach(this.connectionListeners, connected);
  }

  getComposition(): Composition | null {
    return this.composition;
  }

  /** Replace the current composition and notify all listeners (used by jam session) */
  setComposition(comp: Composition): void {
    this.composition = comp;
    this.safeForEach(this.stateListeners, comp);
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  onStateUpdate(cb: StateUpdateCallback): () => void {
    this.stateListeners.push(cb);
    return () => { this.stateListeners = this.stateListeners.filter(l => l !== cb); };
  }

  removeStateListener(cb: StateUpdateCallback): void {
    this.stateListeners = this.stateListeners.filter(l => l !== cb);
  }

  onPlaybackCommand(cb: PlaybackCommandCallback): () => void {
    this.playbackListeners.push(cb);
    return () => { const i = this.playbackListeners.indexOf(cb); if (i >= 0) this.playbackListeners.splice(i, 1); };
  }

  onConnectionChange(cb: ConnectionCallback): () => void {
    this.connectionListeners.push(cb);
    return () => { const i = this.connectionListeners.indexOf(cb); if (i >= 0) this.connectionListeners.splice(i, 1); };
  }

  onCompositionList(cb: (list: SavedCompositionInfo[]) => void): () => void {
    this.compositionListListeners.push(cb);
    return () => { const i = this.compositionListListeners.indexOf(cb); if (i >= 0) this.compositionListListeners.splice(i, 1); };
  }

  onAgentVisualsUpdate(cb: AgentVisualsCallback): () => void {
    this.agentVisualsListeners.push(cb);
    return () => { const i = this.agentVisualsListeners.indexOf(cb); if (i >= 0) this.agentVisualsListeners.splice(i, 1); };
  }

  onThemeUpdate(cb: (themeId: string) => void): () => void {
    this.themeListeners.push(cb);
    return () => { const i = this.themeListeners.indexOf(cb); if (i >= 0) this.themeListeners.splice(i, 1); };
  }

  onVisualizationModeUpdate(cb: (mode: VisualizationType) => void): () => void {
    this.visualizationModeListeners.push(cb);
    return () => { const i = this.visualizationModeListeners.indexOf(cb); if (i >= 0) this.visualizationModeListeners.splice(i, 1); };
  }

  onBlueprintUpdate(cb: BlueprintCallback): () => void {
    this.blueprintListeners.push(cb);
    return () => { const i = this.blueprintListeners.indexOf(cb); if (i >= 0) this.blueprintListeners.splice(i, 1); };
  }

  onCameraPathUpdate(cb: CameraPathCallback): () => void {
    this.cameraPathListeners.push(cb);
    return () => { const i = this.cameraPathListeners.indexOf(cb); if (i >= 0) this.cameraPathListeners.splice(i, 1); };
  }

  onLayerSetupUpdate(cb: LayerSetupCallback): () => void {
    this.layerSetupListeners.push(cb);
    return () => { const i = this.layerSetupListeners.indexOf(cb); if (i >= 0) this.layerSetupListeners.splice(i, 1); };
  }

  onTransitionTrigger(cb: TransitionTriggerCallback): () => void {
    this.transitionTriggerListeners.push(cb);
    return () => { const i = this.transitionTriggerListeners.indexOf(cb); if (i >= 0) this.transitionTriggerListeners.splice(i, 1); };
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
    this.reconnectAttempt = 0;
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
