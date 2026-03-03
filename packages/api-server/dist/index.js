import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { router } from './routes.js';
import { initStorage } from './storage.js';
import { SessionManager } from './session-manager.js';
const PORT = parseInt(process.env.PORT ?? '3001', 10);
const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(router);
const server = createServer(app);
const sessionManager = new SessionManager();
sessionManager.attachToServer(server);
async function start() {
    await initStorage();
    server.listen(PORT, () => {
        console.log(`midi-fractal API server listening on port ${PORT}`);
    });
}
start().catch((err) => {
    console.error('Failed to start API server:', err);
    process.exit(1);
});
//# sourceMappingURL=index.js.map