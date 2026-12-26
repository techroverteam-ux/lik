'use strict';

const { prisma } = require('../config/db');
const { ApiError } = require('../utils/apiResponse');
const { parsePagination, paginationMeta } = require('../utils/pagination');
const { memberOf, otherMemberId } = require('../utils/match');
const mediaService = require('./mediaService');
const notificationService = require('./notificationService');
const { emitToUser } = require('../sockets/io');

async function assertActiveMatch(userId, matchId) {
  const match = await prisma.match.findFirst({ where: { id: matchId, ...memberOf(userId), status: 'active' } });
  if (!match) throw new ApiError(404, 'Match not found or no longer active', { code: 'MATCH_NOT_FOUND' });
  return match;
}

async function listMessages(userId, matchId, query) {
  await assertActiveMatch(userId, matchId);
  const { limit, page, skip } = parsePagination(query);
  const where = { matchId, deletedForEveryone: false };
  const [messages, total] = await Promise.all([
    prisma.message.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: limit }),
    prisma.message.count({ where }),
  ]);
  return { messages: messages.reverse(), meta: paginationMeta({ page, limit, total }) };
}

async function sendMessage(userId, matchId, { type = 'text', text, blobUrl }) {
  const match = await assertActiveMatch(userId, matchId);
  const otherUserId = otherMemberId(match, userId);

  let mediaUrl;
  if (type !== 'text' && type !== 'system' && type !== 'icebreaker') {
    if (!blobUrl) throw new ApiError(400, 'blobUrl is required for media messages', { code: 'MEDIA_REQUIRED' });
    const meta = await mediaService.confirmUpload({ blobUrl, kind: 'chat_attachment', userId });
    mediaUrl = meta.url;
  } else if (!text) {
    throw new ApiError(400, 'text is required', { code: 'TEXT_REQUIRED' });
  }

  const now = new Date();
  const [message] = await prisma.$transaction([
    prisma.message.create({
      data: {
        matchId,
        senderId: userId,
        type,
        text,
        mediaUrl,
        mediaBlobPathname: mediaUrl ? new URL(mediaUrl).pathname.replace(/^\//, '') : undefined,
        deliveredAt: now,
      },
    }),
    prisma.match.update({ where: { id: matchId }, data: { lastMessageAt: now } }),
  ]);

  // Instant in-app delivery over the socket, if the recipient is connected;
  // push (below) is the fallback for when they aren't.
  emitToUser(otherUserId, 'message:new', { matchId, message });
  emitToUser(userId, 'message:sent', { matchId, message }); // other devices of the sender

  notificationService
    .notifyUser(otherUserId, {
      icon: 'mail',
      title: 'New message',
      body: type === 'text' ? text.slice(0, 120) : `Sent ${type === 'image' ? 'a photo' : type}`,
      data: { type: 'message', matchId },
    })
    .catch(() => {});

  return message;
}

async function markRead(userId, matchId) {
  const match = await assertActiveMatch(userId, matchId);
  await prisma.message.updateMany({
    where: { matchId, senderId: { not: userId }, readAt: null },
    data: { readAt: new Date() },
  });
  return match;
}

module.exports = { listMessages, sendMessage, markRead, assertActiveMatch };
