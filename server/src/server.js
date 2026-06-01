import './config/env.js';
import http from 'http';
import { Server } from 'socket.io';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { initSockets } from './sockets/socket.handler.js';
import { seedDefaultAdmin } from './seed/admin.seed.js';
import { seedDemoData } from './seed/data.seed.js';
import { startAuctionCron } from './cron/auction.cron.js';
import logger from './utils/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ensureUploadDir = () => {
  const uploadPath = path.resolve(__dirname, '..', env.UPLOAD_DIR);
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
    logger.info(`Created uploads directory: ${uploadPath}`);
  }
};

const ensureLogDir = () => {
  const logPath = path.resolve(__dirname, '..', 'logs');
  if (!fs.existsSync(logPath)) {
    fs.mkdirSync(logPath, { recursive: true });
  }
};

const startServer = async () => {
  ensureLogDir();
  ensureUploadDir();

  await connectDB();
  await seedDefaultAdmin();
  await seedDemoData();

  const httpServer = http.createServer(app);

  const io = new Server(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      credentials: true,
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
  });

  initSockets(io);
  startAuctionCron();

  httpServer.listen(env.PORT, () => {
    logger.info(`BidWise API running on http://localhost:${env.PORT}`);
    logger.info(`Environment: ${env.NODE_ENV}`);
    logger.info(`Client URL: ${env.CLIENT_URL}`);
  });

  process.on('unhandledRejection', (err) => {
    logger.error(`Unhandled Rejection: ${err.message}`);
    httpServer.close(() => process.exit(1));
  });

  process.on('SIGTERM', () => {
    logger.info('SIGTERM received. Shutting down gracefully...');
    httpServer.close(() => process.exit(0));
  });
};

startServer();
