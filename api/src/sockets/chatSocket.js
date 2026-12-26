'use strict';

const { prisma } = require('../config/db');
const { memberOf, otherMemberId } = require('../utils/match');
const chatService = require('../services/chatService');
const logger = require('../config/logger');

/**
 * Realtime layer on top of the REST chat endpoints (src/routes/chat.routes.js).
 * REST remains the source of truth (send/list/read all work with a plain
 * HTTP client too); sockets add typing indicators and push delivery/read
 * receipts without polling. A client that only ever used REST would still
 * have a fully working chat — sockets are additive.
 */
function registerChatHandlers(io, socket) {
  const userId = socket.data.userId;

  socket.on('typing:start', async ({ matchId }) => {
    try {
      const match = await prisma.match.findFirst({
        where: { id: matchId, ...memberOf(userId), status: 'active' },
        select: { userAId: true, userBId: true },
      });
      if (!match) return;
      const other = otherMemberId(match, userId);
      io.to(`user:${other}`).emit('typing:start', { matchId, userId });
    } catch (err) {
      logger.debug({ err }, '[socket] typing:start failed');
    }
  });

  socket.on('typing:stop', async ({ matchId }) => {
    try {
      const match = await prisma.match.findFirst({
        where: { id: matchId, ...memberOf(userId), status: 'active' },
        select: { userAId: true, userBId: true },
      });
      if (!match) return;
      const other = otherMemberId(match, userId);
      io.to(`user:${other}`).emit('typing:stop', { matchId, userId });
    } catch (err) {
      logger.debug({ err }, '[socket] typing:stop failed');
    }
  });

  socket.on('message:read', async ({ matchId }) => {
    try {
      // markRead also verifies membership + active status.
      const match = await chatService.markRead(userId, matchId);
      const other = otherMemberId(match, userId);
      io.to(`user:${other}`).emit('message:read', { matchId, byUserId: userId });
    } catch (err) {
      logger.debug({ err }, '[socket] message:read failed');
    }
  });
}

module.exports = { registerChatHandlers };
