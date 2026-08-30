import express from 'express';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { apiRouter } from './backend/routes/apiRoutes';

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server });
  const PORT = 3000;

  app.use(express.json());

  // Mount clean backend Express routes powered by Prisma Client
  app.use('/api', apiRouter);

  // WebSocket real-time event broadcasting
  wss.on('connection', (ws) => {
    console.log('[SANI WebSocket] Client connected');
    ws.on('message', (message) => {
      wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(message.toString());
        }
      });
    });
    ws.send(JSON.stringify({ type: 'welcome', message: 'Connected to SANI Real-Time WebSocket Hub' }));
  });

  // Vite middleware for development / Static build for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[SANI FASHION Haute Couture Server] running on http://0.0.0.0:${PORT} with WebSocket`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
