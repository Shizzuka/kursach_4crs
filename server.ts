/**
 * Главная точка входа серверного приложения Node.js (Express + WebSocket + Vite/Static).
 */
import 'dotenv/config';
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { initDatabase } from './server/dal/database';
import { createApiRouter } from './server/routes/apiRouter';
import { attachCollabWebSocket } from './server/ws/collabServer';

async function bootstrapServer() {
  // Асинхронная инициализация БД SQLite и идемпотентное наполнение каталога
  await initDatabase();

  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '10mb' }));

  // Подключение модульного REST API
  app.use('/api', createApiRouter());

  const httpServer = http.createServer(app);
  attachCollabWebSocket(httpServer);

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`LexiForge server listening on http://0.0.0.0:${port}`);
  });
}

bootstrapServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
