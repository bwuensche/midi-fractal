import { WebSocketServer, WebSocket } from 'ws';
import type { WSMessage, PlaybackCommandMessage, ClientMessage, CompositionListMessage, AgentVisualsUpdateMessage, ThemeUpdateMessage, VisualizationModeMessage, BlueprintUpdateMessage, CameraPathUpdateMessage, LayerSetupUpdateMessage, CompositionBlueprint, CameraPath, LayerSetup, VisualizationType } from '@midi-fractal/shared';
import { CompositionState } from './state.js';
import { validateClientMessage } from './ws-validation.js';
import {
  WS_MAX_PAYLOAD,
  WS_MAX_CONNECTIONS,
  WS_RATE_LIMIT_PER_SEC,
  WS_RATE_LIMIT_WINDOW_MS,
  WS_HEARTBEAT_INTERVAL_MS,
} from './tools/validation-constants.js';

const WS_PORT = parseInt(process.env.WS_PORT ?? '9900', 10);

export class WebSocketBridge {
  private wss: WebSocketServer;
  private state: CompositionState;
  private rateLimits = new Map<WebSocket, { count: number; resetTime: number }>();
  private aliveClients = new WeakSet<WebSocket>();
  private heartbeatInterval: ReturnType<typeof setInterval> | null = null;
  private stateListeners: Array<{ event: string; handler: (...args: any[]) => void }> = [];

  private safeSend(ws: WebSocket, data: string): void {
    try {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(data);
      }
    } catch (err) {
      console.warn('WebSocket send failed for client:', err);
      // Clean up rate limit entry for dead clients
      this.rateLimits.delete(ws);
    }
  }

  private checkRateLimit(ws: WebSocket): boolean {
    const now = Date.now();
    let entry = this.rateLimits.get(ws);
    if (!entry || now >= entry.resetTime) {
      entry = { count: 0, resetTime: now + WS_RATE_LIMIT_WINDOW_MS };
      this.rateLimits.set(ws, entry);
    }
    entry.count++;
    if (entry.count > WS_RATE_LIMIT_PER_SEC) {
      this.safeSend(ws, JSON.stringify({ type: 'error', message: 'Rate limit exceeded' }));
      return false;
    }
    return true;
  }

  constructor(state: CompositionState) {
    this.state = state;
    this.wss = new WebSocketServer({ port: WS_PORT, maxPayload: WS_MAX_PAYLOAD });

    this.heartbeatInterval = setInterval(() => {
      for (const client of this.wss.clients) {
        if (!this.aliveClients.has(client)) {
          client.terminate();
          continue;
        }
        this.aliveClients.delete(client);
        client.ping();
      }
    }, WS_HEARTBEAT_INTERVAL_MS);

    this.wss.on('connection', (ws) => {
      if (this.wss.clients.size > WS_MAX_CONNECTIONS) {
        ws.close(1013, 'Maximum connections exceeded');
        return;
      }

      this.aliveClients.add(ws);
      ws.on('pong', () => this.aliveClients.add(ws));

      // Send full state to newly connected client
      const msg: WSMessage = {
        type: 'state_update',
        composition: this.state.getComposition(),
      };
      this.safeSend(ws, JSON.stringify(msg));

      // Send composition list to newly connected client
      const listMsg: CompositionListMessage = {
        type: 'composition_list',
        compositions: this.state.listCompositions(),
      };
      this.safeSend(ws, JSON.stringify(listMsg));

      // Send agent visuals to newly connected client
      const visualsMsg: AgentVisualsUpdateMessage = {
        type: 'agent_visuals_update',
        visuals: this.state.getAgentVisuals(),
      };
      this.safeSend(ws, JSON.stringify(visualsMsg));

      // Send current theme to newly connected client
      const themeMsg: ThemeUpdateMessage = {
        type: 'theme_update',
        themeId: this.state.getTheme(),
      };
      this.safeSend(ws, JSON.stringify(themeMsg));

      // Send current visualization mode to newly connected client
      const vizMsg: VisualizationModeMessage = {
        type: 'visualization_mode',
        mode: this.state.getVisualizationMode(),
      };
      this.safeSend(ws, JSON.stringify(vizMsg));

      // Send current blueprint to newly connected client
      const blueprint = this.state.getBlueprint();
      if (blueprint) {
        const bpMsg: BlueprintUpdateMessage = { type: 'blueprint_update', blueprint };
        this.safeSend(ws, JSON.stringify(bpMsg));
      }

      // Send current camera path to newly connected client
      const cameraPath = this.state.getCameraPath();
      if (cameraPath) {
        this.safeSend(ws, JSON.stringify({ type: 'camera_path_update', cameraPath } as CameraPathUpdateMessage));
      }

      // Send current layer setup to newly connected client
      const layerSetup = this.state.getLayerSetup();
      if (layerSetup) {
        this.safeSend(ws, JSON.stringify({ type: 'layer_setup_update', layerSetup } as LayerSetupUpdateMessage));
      }

      ws.on('close', () => {
        this.rateLimits.delete(ws);
      });

      // Handle incoming messages from client
      ws.on('message', (data) => {
        if (!this.checkRateLimit(ws)) return;
        try {
          const raw = JSON.parse(String(data));
          const message = validateClientMessage(raw);
          if (!message) {
            this.safeSend(ws, JSON.stringify({ type: 'error', message: 'Invalid message format or fields' }));
            return;
          }
          try {
            switch (message.type) {
              case 'save_composition':
                this.state.saveComposition(message.name);
                this.broadcastCompositionList();
                break;
              case 'load_composition':
                this.state.loadComposition(message.name);
                this.broadcastCompositionList();
                break;
              case 'delete_composition':
                this.state.deleteComposition(message.name);
                this.broadcastCompositionList();
                break;
              case 'list_compositions':
                this.broadcastCompositionList();
                break;
              case 'mute_track':
                this.state.muteTrack(message.trackId, message.muted);
                break;
              case 'set_track_volume':
                this.state.setTrackVolume(message.trackId, message.volume);
                break;
              case 'create_track':
                this.state.createTrack(message.name, message.instrument);
                break;
              case 'delete_track':
                this.state.deleteTrack(message.trackId);
                break;
              case 'rename_track':
                this.state.renameTrack(message.trackId, message.name);
                break;
              case 'change_instrument':
                this.state.changeInstrument(message.trackId, message.instrument);
                break;
              case 'set_tempo':
                this.state.setTempo(message.bpm);
                break;
              case 'set_key':
                this.state.setKey(message.root, message.mode);
                break;
              case 'set_time_signature':
                this.state.setTimeSignature(message.numerator, message.denominator);
                break;
              case 'clear_track':
                this.state.clearTrack(message.trackId);
                break;
              case 'add_notes':
                this.state.addNotes(message.trackId, message.notes);
                break;
              case 'delete_notes':
                this.state.deleteNotesInRange(message.trackId, message.startBeat, message.endBeat);
                break;
              case 'add_section':
                this.state.addSection(message.section);
                break;
              case 'remove_section':
                this.state.removeSection(message.sectionId);
                break;
              case 'new_composition':
                this.state.resetComposition();
                this.broadcastCompositionList();
                break;
              case 'set_title':
                this.state.setTitle(message.title);
                break;
              case 'set_theme':
                this.state.setTheme(message.themeId);
                break;
              case 'set_visualization_mode':
                this.state.setVisualizationMode(message.mode);
                break;
              case 'set_automation':
                this.state.addAutomation(message.trackId, message.param, message.points);
                break;
              case 'clear_automation':
                this.state.clearAutomation(message.trackId, message.param);
                break;
              case 'set_track_expression':
                this.state.setTrackExpression(message.trackId, message.expression);
                break;
            }
          } catch (err) {
            console.error('[ws-bridge] Error handling client message:', err);
            this.safeSend(ws, JSON.stringify({ type: 'error', message: String((err as Error)?.message ?? err) }));
          }
        } catch (err) {
          console.error('[ws-bridge] Failed to parse client message:', err);
          this.safeSend(ws, JSON.stringify({ type: 'error', message: 'Invalid message format' }));
        }
      });
    });

    // Broadcast state updates whenever composition changes — track listeners for cleanup
    const onChange = (composition: any) => {
      this.broadcast({ type: 'state_update', composition });
    };
    const onVisualsChange = (visuals: any) => {
      this.broadcast({ type: 'agent_visuals_update', visuals });
    };
    const onThemeChange = (themeId: string) => {
      const msg: ThemeUpdateMessage = { type: 'theme_update', themeId };
      this.broadcast(msg);
    };
    const onVizModeChange = (mode: string) => {
      const msg: VisualizationModeMessage = { type: 'visualization_mode', mode: mode as VisualizationType };
      this.broadcast(msg);
    };
    const onBlueprintChange = (blueprint: CompositionBlueprint) => {
      const msg: BlueprintUpdateMessage = { type: 'blueprint_update', blueprint };
      this.broadcast(msg);
    };
    const onCameraPathChange = (cameraPath: CameraPath | null) => {
      const msg: CameraPathUpdateMessage = { type: 'camera_path_update', cameraPath };
      this.broadcast(msg);
    };
    const onLayerSetupChange = (layerSetup: LayerSetup | null) => {
      const msg: LayerSetupUpdateMessage = { type: 'layer_setup_update', layerSetup };
      this.broadcast(msg);
    };

    this.state.on('change', onChange);
    this.state.on('visuals_change', onVisualsChange);
    this.state.on('theme_change', onThemeChange);
    this.state.on('visualization_mode_change', onVizModeChange);
    this.state.on('blueprint_change', onBlueprintChange);
    this.state.on('camera_path_change', onCameraPathChange);
    this.state.on('layer_setup_change', onLayerSetupChange);

    this.stateListeners = [
      { event: 'change', handler: onChange },
      { event: 'visuals_change', handler: onVisualsChange },
      { event: 'theme_change', handler: onThemeChange },
      { event: 'visualization_mode_change', handler: onVizModeChange },
      { event: 'blueprint_change', handler: onBlueprintChange },
      { event: 'camera_path_change', handler: onCameraPathChange },
      { event: 'layer_setup_change', handler: onLayerSetupChange },
    ];

    console.log(`[ws-bridge] WebSocket server listening on port ${WS_PORT}`);
  }

  broadcast(message: WSMessage): void {
    const data = JSON.stringify(message);
    let sent = 0;
    let failed = 0;
    for (const client of this.wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        try {
          client.send(data);
          sent++;
        } catch {
          failed++;
          // Clean up rate limit entry for dead clients
          this.rateLimits.delete(client);
        }
      }
    }
    if (failed > 0) {
      console.warn(`WebSocket broadcast: ${sent} sent, ${failed} failed`);
    }
  }

  broadcastCompositionList(): void {
    const msg: CompositionListMessage = {
      type: 'composition_list',
      compositions: this.state.listCompositions(),
    };
    this.broadcast(msg);
  }

  sendPlaybackCommand(command: 'play' | 'stop' | 'pause'): void {
    const msg: PlaybackCommandMessage = {
      type: 'playback_command',
      command,
    };
    this.broadcast(msg);
  }

  destroy(): void {
    // Remove all EventEmitter listeners from state to prevent accumulation
    for (const { event, handler } of this.stateListeners) {
      this.state.off(event, handler);
    }
    this.stateListeners = [];

    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
    for (const client of this.wss.clients) {
      client.terminate();
    }
    this.rateLimits.clear();
  }
}
