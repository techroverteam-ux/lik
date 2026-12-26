'use strict';

const { prisma } = require('../config/db');
const { ApiError } = require('../utils/apiResponse');
const { memberOf, otherMemberId } = require('../utils/match');
const { primaryPhotoUrl } = require('./profileService');

function otherUserId(match, userId) {
  return otherMemberId(match, userId);
}

const MEMBER_INCLUDE = {
  userA: { select: { id: true, name: true, photos: { orderBy: { order: 'asc' } } } },
  userB: { select: { id: true, name: true, photos: { orderBy: { order: 'asc' } } } },
};

/** Chats list (core: ChatsList.js). One query for the matches, one for each
 * match's last message, and a single grouped count for all unread totals. */
async function listMatches(userId) {
  const matches = await prisma.match.findMany({
    where: { ...memberOf(userId), status: 'active' },
    orderBy: [{ lastMessageAt: { sort: 'desc', nulls: 'last' } }, { matchedAt: 'desc' }],
    include: {
      ...MEMBER_INCLUDE,
      messages: {
        where: { deletedForEveryone: false },
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
  });
  if (matches.length === 0) return [];

  const unread = await prisma.message.groupBy({
    by: ['matchId'],
    where: { matchId: { in: matches.map((m) => m.id) }, senderId: { not: userId }, readAt: null, deletedForEveryone: false },
    _count: { _all: true },
  });
  const unreadByMatch = new Map(unread.map((u) => [u.matchId, u._count._all]));

  return matches.map((m) => {
    const other = m.userAId === userId ? m.userB : m.userA;
    const last = m.messages[0];
    return {
      matchId: m.id,
      user: other ? { id: other.id, name: other.name, photo: primaryPhotoUrl(other) } : null,
      lastMessage: last
        ? { text: last.text, type: last.type, time: last.createdAt, fromMe: last.senderId === userId }
        : null,
      unreadCount: unreadByMatch.get(m.id) || 0,
      matchedAt: m.matchedAt,
    };
  });
}

async function getMatch(userId, matchId) {
  const match = await prisma.match.findFirst({
    where: { id: matchId, ...memberOf(userId), status: 'active' },
    include: MEMBER_INCLUDE,
  });
  if (!match) throw new ApiError(404, 'Match not found', { code: 'MATCH_NOT_FOUND' });
  return match;
}

async function unmatch(userId, matchId) {
  const result = await prisma.match.updateMany({
    where: { id: matchId, ...memberOf(userId), status: 'active' },
    data: { status: 'unmatched', unmatchedById: userId },
  });
  if (result.count === 0) throw new ApiError(404, 'Match not found', { code: 'MATCH_NOT_FOUND' });
  return prisma.match.findUnique({ where: { id: matchId } });
}

module.exports = { listMatches, getMatch, unmatch, otherUserId };
