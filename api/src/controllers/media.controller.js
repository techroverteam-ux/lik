'use strict';

const { prisma } = require('../config/db');
const mediaService = require('../services/mediaService');
const { ok, created } = require('../utils/apiResponse');
const { ApiError } = require('../utils/apiResponse');

const MAX_PHOTOS = 6;

function pathnameFromUrl(url) {
  // blobUrl looks like https://<store>.public.blob.vercel-storage.com/<pathname>
  return new URL(url).pathname.replace(/^\//, '');
}

async function listPhotos(userId) {
  return prisma.photo.findMany({
    where: { userId },
    orderBy: { order: 'asc' },
    select: { id: true, url: true, isPrimary: true, order: true },
  });
}

async function getUploadUrl(req, res) {
  const { kind, contentType } = req.body;
  const result = await mediaService.createUploadUrl({ userId: req.userId, kind, contentType });
  return ok(res, result);
}

async function confirmProfilePhoto(req, res) {
  const { blobUrl, isPrimary } = req.body;
  const meta = await mediaService.confirmUpload({ blobUrl, kind: 'profile_photo', userId: req.userId });

  await prisma.$transaction(async (tx) => {
    // Lock this user's row so two uploads finishing together can't both see
    // "5 photos" and push the total to 7.
    await tx.$queryRaw`SELECT 1 FROM "users" WHERE "id" = ${req.userId} FOR UPDATE`;
    const count = await tx.photo.count({ where: { userId: req.userId } });
    if (count >= MAX_PHOTOS) {
      throw new ApiError(422, `Maximum ${MAX_PHOTOS} photos allowed`, { code: 'PHOTO_LIMIT' });
    }
    const makePrimary = Boolean(isPrimary) || count === 0;
    if (makePrimary) await tx.photo.updateMany({ where: { userId: req.userId }, data: { isPrimary: false } });
    await tx.photo.create({
      data: {
        userId: req.userId,
        url: meta.url,
        blobPathname: pathnameFromUrl(meta.url),
        isPrimary: makePrimary,
        order: count,
      },
    });
  });

  return created(res, { photos: await listPhotos(req.userId) });
}

async function deletePhoto(req, res) {
  const { photoId } = req.params;
  const photo = await prisma.photo.findFirst({ where: { id: photoId, userId: req.userId } });
  if (!photo) throw new ApiError(404, 'Photo not found');

  await mediaService.deleteBlob(photo.url);
  await prisma.$transaction(async (tx) => {
    await tx.photo.delete({ where: { id: photo.id } });
    // Re-number the remaining photos and make sure one is still primary.
    const remaining = await tx.photo.findMany({ where: { userId: req.userId }, orderBy: { order: 'asc' } });
    const hasPrimary = remaining.some((p) => p.isPrimary);
    await Promise.all(
      remaining.map((p, i) =>
        tx.photo.update({
          where: { id: p.id },
          data: { order: i, ...(!hasPrimary && i === 0 ? { isPrimary: true } : {}) },
        }),
      ),
    );
  });

  return ok(res, { photos: await listPhotos(req.userId) });
}

async function confirmProfileVideo(req, res) {
  const { blobUrl } = req.body;
  const meta = await mediaService.confirmUpload({ blobUrl, kind: 'profile_video', userId: req.userId });
  const user = await prisma.user.findUnique({ where: { id: req.userId }, select: { profileVideoUrl: true } });
  if (!user) throw new ApiError(404, 'User not found');
  if (user.profileVideoUrl && user.profileVideoUrl !== meta.url) await mediaService.deleteBlob(user.profileVideoUrl);

  const updated = await prisma.user.update({
    where: { id: req.userId },
    data: { profileVideoUrl: meta.url, profileVideoPathname: pathnameFromUrl(meta.url), profileVideoUploadedAt: new Date() },
    select: { profileVideoUrl: true, profileVideoUploadedAt: true },
  });
  return created(res, { profileVideo: { url: updated.profileVideoUrl, uploadedAt: updated.profileVideoUploadedAt } });
}

async function confirmStatus(req, res) {
  const { blobUrl, mediaType, caption } = req.body;
  const meta = await mediaService.confirmUpload({ blobUrl, kind: 'status', userId: req.userId });
  const story = await prisma.story.create({
    data: {
      userId: req.userId,
      mediaType,
      mediaUrl: meta.url,
      mediaBlobPathname: pathnameFromUrl(meta.url),
      caption,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });
  return created(res, { story });
}

module.exports = { getUploadUrl, confirmProfilePhoto, deletePhoto, confirmProfileVideo, confirmStatus, pathnameFromUrl };
