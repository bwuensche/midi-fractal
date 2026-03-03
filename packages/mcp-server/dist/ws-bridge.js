import { WebSocketServer, WebSocket } from 'ws';
const WS_PORT = 9900;
export class WebSocketBridge {
    wss;
    state;
    safeSend(ws, data) {
        try {
            if (ws.readyState === WebSocket.OPEN) {
                ws.send(data);
            }
        }
        catch {
            // Client disconnected during send
        }
    }
    constructor(state) {
        this.state = state;
        this.wss = new WebSocketServer({ port: WS_PORT });
        this.wss.on('connection', (ws) => {
            // Send full state to newly connected client
            const msg = {
                type: 'state_update',
                composition: this.state.getComposition(),
            };
            this.safeSend(ws, JSON.stringify(msg));
            // Send composition list to newly connected client
            const listMsg = {
                type: 'composition_list',
                compositions: this.state.listCompositions(),
            };
            this.safeSend(ws, JSON.stringify(listMsg));
            // Send agent visuals to newly connected client
            const visualsMsg = {
                type: 'agent_visuals_update',
                visuals: this.state.getAgentVisuals(),
            };
            this.safeSend(ws, JSON.stringify(visualsMsg));
            // Send current theme to newly connected client
            const themeMsg = {
                type: 'theme_update',
                themeId: this.state.getTheme(),
            };
            this.safeSend(ws, JSON.stringify(themeMsg));
            // Send current visualization mode to newly connected client
            const vizMsg = {
                type: 'visualization_mode',
                mode: this.state.getVisualizationMode(),
            };
            this.safeSend(ws, JSON.stringify(vizMsg));
            // Send current blueprint to newly connected client
            const blueprint = this.state.getBlueprint();
            if (blueprint) {
                const bpMsg = { type: 'blueprint_update', blueprint };
                this.safeSend(ws, JSON.stringify(bpMsg));
            }
            // Send current camera path to newly connected client
            const cameraPath = this.state.getCameraPath();
            if (cameraPath) {
                this.safeSend(ws, JSON.stringify({ type: 'camera_path_update', cameraPath }));
            }
            // Send current layer setup to newly connected client
            const layerSetup = this.state.getLayerSetup();
            if (layerSetup) {
                this.safeSend(ws, JSON.stringify({ type: 'layer_setup_update', layerSetup }));
            }
            // Handle incoming messages from client
            ws.on('message', (data) => {
                try {
                    const message = JSON.parse(String(data));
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
                        }
                    }
                    catch (err) {
                        console.error('[ws-bridge] Error handling client message:', err);
                        this.safeSend(ws, JSON.stringify({ type: 'error', message: err.message }));
                    }
                }
                catch (err) {
                    console.error('[ws-bridge] Failed to parse client message:', err);
                    this.safeSend(ws, JSON.stringify({ type: 'error', message: 'Invalid message format' }));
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
        this.state.on('theme_change', (themeId) => {
            const msg = { type: 'theme_update', themeId };
            this.broadcast(msg);
        });
        // Broadcast visualization mode changes
        this.state.on('visualization_mode_change', (mode) => {
            const msg = { type: 'visualization_mode', mode: mode };
            this.broadcast(msg);
        });
        // Broadcast blueprint changes
        this.state.on('blueprint_change', (blueprint) => {
            const msg = { type: 'blueprint_update', blueprint };
            this.broadcast(msg);
        });
        // Broadcast camera path changes
        this.state.on('camera_path_change', (cameraPath) => {
            const msg = { type: 'camera_path_update', cameraPath };
            this.broadcast(msg);
        });
        // Broadcast layer setup changes
        this.state.on('layer_setup_change', (layerSetup) => {
            const msg = { type: 'layer_setup_update', layerSetup };
            this.broadcast(msg);
        });
        console.log(`[ws-bridge] WebSocket server listening on port ${WS_PORT}`);
    }
    broadcast(message) {
        const data = JSON.stringify(message);
        for (const client of this.wss.clients) {
            if (client.readyState === WebSocket.OPEN) {
                try {
                    client.send(data);
                }
                catch {
                    // Client disconnected during send
                }
            }
        }
    }
    broadcastCompositionList() {
        const msg = {
            type: 'composition_list',
            compositions: this.state.listCompositions(),
        };
        this.broadcast(msg);
    }
    sendPlaybackCommand(command) {
        const msg = {
            type: 'playback_command',
            command,
        };
        this.broadcast(msg);
    }
}
//# sourceMappingURL=ws-bridge.js.map