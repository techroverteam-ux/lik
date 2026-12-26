'use strict';

const { prisma } = require('../config/db');
const { ApiError } = require('../utils/apiResponse');
const { primaryPhotoUrl } = require('./profileService');
const mediaService = require('./mediaService');

/** Active (non-expired) stories grouped by author, excluding blocked users
 * in either direction. Postgres has no TTL index, so expiry is filtered
 * here and expired rows (plus their blobs) are purged by src/jobs. */
async function getStoriesFeed(userId) {
  const stories = await prisma.story.findMany({
    where: {
      expiresAt: { gt: new Date() },
      user: {
        status: 'active',
        blocksMade: { none: { blockedUserId: userId } },
        blockedBy: { none: { blockerId: userId } },
      },
    },
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, name: true, photos: { orderBy: { order: 'asc' } } } },
      views: { where: { userId }, select: { userId: true } },
    },
  });

  const grouped = new Map();
  for (const story of stories) {
    const authorId = story.userId;
    if (!grouped.has(authorId)) {
      grouped.set(authorId, {
        userId: authorId,
        name: story.user.name,
        avatar: primaryPhotoUrl(story.user),
        stories: [],
      });
    }
    grouped.get(authorId).stories.push({
      id: story.id,
      mediaType: story.mediaType,
      mediaUrl: story.mediaUrl,
      caption: story.caption,
      viewed: story.views.length > 0,
      createdAt: story.createdAt,
    });
  }
  return Array.from(grouped.values());
}

async function viewStory(userId, storyId) {
  const story = await prisma.story.findFirst({ where: { id: storyId, expiresAt: { gt: new Date() } }, select: { id: true } });
  if (!story) throw new ApiError(404, 'Status not found', { code: 'STORY_NOT_FOUND' });
  // Composite primary key (storyId, userId) makes repeat views a no-op.
  await prisma.storyView.upsert({
    where: { storyId_userId: { storyId, userId } },
    update: {},
    create: { storyId, userId },
  });
}

async function deleteStory(userId, storyId) {
  const story = await prisma.story.findFirst({ where: { id: storyId, userId } });
  if (!story) throw new ApiError(404, 'Status not found', { code: 'STORY_NOT_FOUND' });
  await mediaService.deleteBlob(story.mediaUrl);
  await prisma.story.delete({ where: { id: story.id } });
}

module.exports = { getStoriesFeed, viewStory, deleteStory };
