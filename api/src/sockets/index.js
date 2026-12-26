'use strict';

const { Server } = require('socket.io');
const { verifyAccessToken } = require('../utils/jwt');
const { corsOrigins, isProd } = require('../config');
const logger = require('../config/logger');
const { prisma } = require('../config/db');
const { setIO } = require('./io');
const { registerChatHandlers } = require('./chatSocket');

/**
 * Socket.io uses the SAME short-lived JWT access token as the REST API
 * (sent once at connection time, not per-event) — no separate realtime
 * auth system to keep in sync, and a revoked/expired access token can't
 * be used to open a new socket connection either.
 */
function authenticateSocket(socket, next) {
  const token = socket.handshake.auth?.token || socket.handshake.query?.token;
  if (!token) return next(new Error('Missing auth token'));
  try {
    const payload = verifyAccessToken(token);
    socket.data.userId = payload.sub;
    next();
  } catch {
    next(new Error('Invalid or expired token'));
  }
}

function initSockets(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: isProd ? corsOrigins : true,
      credentials: true,
    },
    pingTimeout: 20000,
  });

  io.use(authenticateSocket);

  io.on('connection', async (socket) => {
    const { userId } = socket.data;
    socket.join(`user:${userId}`);
    logger.debug({ userId, socketId: socket.id }, '[socket] connected');

    prisma.user.update({ where: { id: userId }, data: { lastActiveAt: new Date() }, select: { id: true } }).catch(() => {});

    registerChatHandlers(io, socket);

    socket.on('disconnect', (reason) => {
      logger.debug({ userId, reason }, '[socket] disconnected');
      prisma.user.update({ where: { id: userId }, data: { lastActiveAt: new Date() }, select: { id: true } }).catch(() => {});
    });
  });

  setIO(io);
  return io;
}

module.exports = { initSockets };
