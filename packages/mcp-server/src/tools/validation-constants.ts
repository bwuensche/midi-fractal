export const MAX_BEAT = 10000;
export const MAX_DURATION = 1000;
export const MAX_STRING = 500;
export const MAX_NOTES = 5000;
export const MAX_ARRAY = 500;
export const MAX_VELOCITY = 127;
export const MAX_PITCH = 127;
export const MAX_OCTAVE = 9;
export const MAX_TEMPO = 300;
export const MIN_TEMPO = 20;

// ── WebSocket Hardening Constants ────────────────────────────
export const WS_MAX_PAYLOAD = 1 * 1024 * 1024;
export const WS_MAX_CONNECTIONS = 10;
export const WS_RATE_LIMIT_PER_SEC = 60;
export const WS_RATE_LIMIT_WINDOW_MS = 1000;
export const WS_HEARTBEAT_INTERVAL_MS = 30000;
