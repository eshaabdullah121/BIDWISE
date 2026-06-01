import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { initSocketService } from '../services/socket.service.js';
import logger from '../utils/logger.js';

export const initSockets = (io) => {
  initSocketService(io);

  io.use((socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.cookie
        ?.split(';')
        .find((c) => c.trim().startsWith('accessToken='))
        ?.split('=')[1];

    if (token) {
      try {
        const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
        socket.userId = decoded.userId;
      } catch {
        // proceed as unauthenticated
      }
    }
    next();
  });

  io.on('connection', (socket) => {
    logger.debug(`Socket connected: ${socket.id} | user: ${socket.userId || 'guest'}`);

    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    socket.on('join_auction', (auctionId) => {
      if (typeof auctionId === 'string' && auctionId.match(/^[a-f\d]{24}$/i)) {
        socket.join(`auction:${auctionId}`);
        logger.debug(`Socket ${socket.id} joined auction:${auctionId}`);
      }
    });

    socket.on('leave_auction', (auctionId) => {
      socket.leave(`auction:${auctionId}`);
    });

    socket.on('disconnect', () => {
      logger.debug(`Socket disconnected: ${socket.id}`);
    });
  });
};
