import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { router } from './routes.js';
import { initStorage } from './storage.js';
import { SessionManager } from './session-manager.js';

const PORT = parseInt(process.env.PORT ?? '3001', 10);

const app = express();

// CORS: restrict to known origins
const allowedOrigins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173,http://localhost:4173')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins }));

app.use(express.json({ limit: '2mb' }));

// Global rate limiter: 100 requests per 15 minutes
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(globalLimiter);

// Stricter write limiter for POST/PUT/DELETE: 20 requests per 15 minutes
const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use((req, res, next) => {
  if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
    writeLimiter(req, res, next);
  } else {
    next();
  }
});

app.use(router);

const server = createServer(app);
const sessionManager = new SessionManager();
sessionManager.attachToServer(server);

function gracefulShutdown(signal: string): void {
  console.log(`[api] Received ${signal}, shutting down gracefully...`);
  sessionManager.destroy();
  server.close(() => {
    console.log('[api] Server closed');
    process.exit(0);
  });
  // Force exit after 5 seconds if server hasn't closed
  setTimeout(() => {
    console.error('[api] Forced shutdown after timeout');
    process.exit(1);
  }, 5000).unref();
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

async function start(): Promise<void> {
  await initStorage();

  server.listen(PORT, () => {
    console.log(`midi-fractal API server listening on port ${PORT}`);
  });
}

// Export for testing
export { gracefulShutdown, server, sessionManager };

start().catch((err) => {
  console.error('Failed to start API server:', err);
  process.exit(1);
});
