import { WebSocketServer, WebSocket } from 'ws';
import type { WSMessage, PlaybackCommandMessage, ClientMessage, CompositionListMessage, AgentVisualsUpdateMessage, ThemeUpdateMessage, VisualizationModeMessage, BlueprintUpdateMessage, CameraPathUpdateMessage, LayerSetupUpdateMessage, TransitionTriggerMessage, CompositionBlueprint, CameraPath, LayerSetup } from '@midi-fractal/shared';
import { CompositionState } from './state.js';

const WS_PORT = 9900;

export class WebSocketBridge {
  private wss: WebSocketServer;
  private state: CompositionState;

  constructor(state: CompositionState) {
    this.state = state;
    this.wss = new WebSocketServer({ port: WS_PORT });

    this.wss.on('connection', (ws) => {
      // Send full state to newly connected client
      const msg: WSMessage = {
        type: 'state_update',
        composition: this.state.getComposition(),
      };
      ws.send(JSON.stringify(msg));

      // Send composition list to newly connected client
      const listMsg: CompositionListMessage = {
        type: 'composition_list',
        compositions: this.state.listCompositions(),
      };
      ws.send(JSON.stringify(listMsg));

      // Send agent visuals to newly connected client
      const visualsMsg: AgentVisualsUpdateMessage = {
        type: 'agent_visuals_update',
        visuals: this.state.getAgentVisuals(),
      };
      ws.send(JSON.stringify(visualsMsg));

      // Send current theme to newly connected client
      const themeMsg: ThemeUpdateMessage = {
        type: 'theme_update',
        themeId: this.state.getTheme(),
      };
      ws.send(JSON.stringify(themeMsg));

      // Send current visualization mode to newly connected client
      const vizMsg: VisualizationModeMessage = {
        type: 'visualization_mode',
        mode: this.state.getVisualizationMode(),
      };
      ws.send(JSON.stringify(vizMsg));

      // Send current blueprint to newly connected client
      const blueprint = this.state.getBlueprint();
      if (blueprint) {
        const bpMsg: BlueprintUpdateMessage = { type: 'blueprint_update', blueprint };
        ws.send(JSON.stringify(bpMsg));
      }

      // Send current camera path to newly connected client
      const cameraPath = this.state.getCameraPath();
      if (cameraPath) {
        ws.send(JSON.stringify({ type: 'camera_path_update', cameraPath } as CameraPathUpdateMessage));
      }

      // Send current layer setup to newly connected client
      const layerSetup = this.state.getLayerSetup();
      if (layerSetup) {
        ws.send(JSON.stringify({ type: 'layer_setup_update', layerSetup } as LayerSetupUpdateMessage));
      }

      // Handle incoming messages from client
      ws.on('message', (data) => {
        try {
          const message = JSON.parse(String(data)) as ClientMessage;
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
          }
        } catch (err) {
          console.error('[ws-bridge] Error handling client message:', err);
        }
      });
    });

    // Broadcast state updates whenever composition changes
    this.state.on('change', (composition) => {
      this.broadcast({ type: 'state_update', composition });
    });

    // Broadcast agent visuals updates
    this.state.on('visuals_change', (visuals) => {
      this.broadcast({ type: 'agent_visuals_update', visuals });
    });

    // Broadcast theme changes
    this.state.on('theme_change', (themeId: string) => {
      const msg: ThemeUpdateMessage = { type: 'theme_update', themeId };
      this.broadcast(msg);
    });

    // Broadcast visualization mode changes
    this.state.on('visualization_mode_change', (mode: string) => {
      const msg: VisualizationModeMessage = { type: 'visualization_mode', mode: mode as any };
      this.broadcast(msg);
    });

    // Broadcast blueprint changes
    this.state.on('blueprint_change', (blueprint: CompositionBlueprint) => {
      const msg: BlueprintUpdateMessage = { type: 'blueprint_update', blueprint };
      this.broadcast(msg);
    });

    // Broadcast camera path changes
    this.state.on('camera_path_change', (cameraPath: CameraPath | null) => {
      const msg: CameraPathUpdateMessage = { type: 'camera_path_update', cameraPath };
      this.broadcast(msg);
    });

    // Broadcast layer setup changes
    this.state.on('layer_setup_change', (layerSetup: LayerSetup | null) => {
      const msg: LayerSetupUpdateMessage = { type: 'layer_setup_update', layerSetup };
      this.broadcast(msg);
    });

    console.error(`[ws-bridge] WebSocket server listening on port ${WS_PORT}`);
  }

  broadcast(message: WSMessage): void {
    const data = JSON.stringify(message);
    for (const client of this.wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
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
}
