'use strict';

const crypto = require('crypto');
const { issueSignedToken, presignUrl, head, del } = require('@vercel/blob');
const { env } = require('../config');
const { ApiError } = require('../utils/apiResponse');
const logger = require('../config/logger');

/**
 * === Why this shape, for an Android client ===
 *
 * Vercel Blob's `@vercel/blob/client` browser helpers (`upload`,
 * `uploadPresigned`) assume a JS runtime and are not usable from a native
 * Android app. The officially-documented alternative that IS plain-HTTP and
 * platform-agnostic is Vercel Signed URLs: our server (holding the static
 * BLOB_READ_WRITE_TOKEN) calls `issueSignedToken()` + `presignUrl()` to mint
 * a short-lived, tightly-scoped PUT URL, and the Android app does a
 * completely ordinary `PUT` with the file bytes — no SDK, no bearer token,
 * no special headers beyond `Content-Type`. This also means:
 *   - Video/photo bytes never pass through our Express server (no memory
 *     pressure, no request-body size limit to raise, no doubled bandwidth).
 *   - Every upload URL is scoped to one pathname, one content-type
 *     allowlist, one max size, and expires in minutes — a leaked URL is
 *     useless a few minutes later and can't be used to upload something
 *     else or overwrite someone else's file.
 *   - KYC documents/selfies are stored with `access: 'private'`, so they
 *     are never fetchable by a bare URL — only via a freshly presigned GET
 *     issued to an authorized admin. Profile photos/videos/stories are
 *     `access: 'public'`, served straight off Vercel's CDN, which supports
 *     HTTP range requests out of the box — that's what lets a video player
 *     seek/scrub a profile video or status clip without us running any
 *     video infrastructure ourselves.
 *
 * The client never gets to assert what it uploaded, either: after the PUT
 * succeeds we call `head()` (using the real read-write token) to read back
 * the object's actual size/content-type from Vercel before trusting it and
 * writing it into Postgres — see confirmUpload().
 */

const KIND_RULES = {
  profile_photo: { access: 'public', contentTypes: ['image/jpeg', 'image/png', 'image/webp'], maxMb: () => env.BLOB_MAX_IMAGE_MB, folder: 'profile-photos' },
  profile_video: { access: 'public', contentTypes: ['video/mp4', 'video/quicktime'], maxMb: () => env.BLOB_MAX_VIDEO_MB, folder: 'profile-videos' },
  status: { access: 'public', contentTypes: ['image/jpeg', 'image/png', 'image/webp', 'video/mp4'], maxMb: () => env.BLOB_MAX_VIDEO_MB, folder: 'status' },
  chat_attachment: { access: 'public', contentTypes: ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'audio/aac', 'audio/mpeg', 'audio/mp4'], maxMb: () => env.BLOB_MAX_VIDEO_MB, folder: 'chat' },
  id_document: { access: 'private', contentTypes: ['image/jpeg', 'image/png', 'application/pdf'], maxMb: () => env.BLOB_MAX_IMAGE_MB, folder: 'kyc/id-documents' },
  selfie_check: { access: 'private', contentTypes: ['image/jpeg', 'image/png'], maxMb: () => env.BLOB_MAX_IMAGE_MB, folder: 'kyc/selfies' },
};

function extensionFor(contentType) {
  const map = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'video/mp4': 'mp4',
    'video/quicktime': 'mov',
    'audio/aac': 'aac',
    'audio/mpeg': 'mp3',
    'audio/mp4': 'm4a',
    'application/pdf': 'pdf',
  };
  return map[contentType] || 'bin';
}

/**
 * Step 1: mint a presigned PUT URL for one file.
 * Returns everything the Android client needs to upload directly.
 */
async function createUploadUrl({ userId, kind, contentType }) {
  const rule = KIND_RULES[kind];
  if (!rule) throw new ApiError(400, `Unknown media kind: ${kind}`, { code: 'BAD_MEDIA_KIND' });
  if (!rule.contentTypes.includes(contentType)) {
    throw new ApiError(400, `${contentType} is not allowed for ${kind}`, { code: 'BAD_CONTENT_TYPE' });
  }
  if (!env.BLOB_READ_WRITE_TOKEN) {
    throw new ApiError(500, 'Media storage is not configured (BLOB_READ_WRITE_TOKEN missing)', { code: 'BLOB_NOT_CONFIGURED' });
  }

  const maximumSizeInBytes = Math.round(rule.maxMb() * 1024 * 1024);
  const uniqueId = crypto.randomUUID();
  const pathname = `${rule.folder}/${userId}/${uniqueId}.${extensionFor(contentType)}`;
  const validUntil = Date.now() + 10 * 60 * 1000; // 10 minutes to complete the upload

  const signed = await issueSignedToken({
    pathname,
    operations: ['put'],
    allowedContentTypes: [contentType],
    maximumSizeInBytes,
    validUntil,
  });

  const { presignedUrl } = await presignUrl(signed, {
    operation: 'put',
    pathname,
    access: rule.access,
    allowedContentTypes: [contentType],
    maximumSizeInBytes,
    addRandomSuffix: false, // pathname already contains a uuid
    allowOverwrite: false,
    validUntil,
  });

  // The stable resource URL is the presigned URL without the signature
  // query string — that's what we store and what confirmUpload() verifies.
  const blobUrl = presignedUrl.split('?')[0];

  return {
    uploadUrl: presignedUrl,
    method: 'PUT',
    headers: { 'content-type': contentType },
    pathname,
    blobUrl,
    access: rule.access,
    maxSizeBytes: maximumSizeInBytes,
    expiresAt: new Date(validUntil).toISOString(),
  };
}

/**
 * Step 2: the client calls this after the PUT succeeds. We independently
 * verify the object actually exists in the store (and matches size/type)
 * before letting any controller write it into Mongo — never trust a
 * client's self-report of what it uploaded.
 */
async function confirmUpload({ blobUrl, kind, userId }) {
  const rule = KIND_RULES[kind];
  if (!rule) throw new ApiError(400, `Unknown media kind: ${kind}`, { code: 'BAD_MEDIA_KIND' });

  // Ownership: createUploadUrl() always issues `<folder>/<userId>/<uuid>.<ext>`.
  // Without this check a user could claim someone else's uploaded file (e.g.
  // another person's selfie) as their own profile photo.
  let pathname;
  try {
    pathname = new URL(blobUrl).pathname.replace(/^\//, '');
  } catch {
    throw new ApiError(400, 'Invalid blobUrl', { code: 'BAD_BLOB_URL' });
  }
  if (userId && !pathname.startsWith(`${rule.folder}/${userId}/`)) {
    throw new ApiError(403, 'This upload does not belong to you', { code: 'UPLOAD_NOT_OWNED' });
  }

  let meta;
  try {
    meta = await head(blobUrl);
  } catch (err) {
    logger.warn({ err, blobUrl }, '[media] confirmUpload: blob not found');
    throw new ApiError(422, 'Upload not found — the PUT may not have completed', { code: 'UPLOAD_NOT_FOUND' });
  }

  if (!rule.contentTypes.includes(meta.contentType)) {
    throw new ApiError(422, 'Uploaded content type does not match what was authorized', { code: 'CONTENT_TYPE_MISMATCH' });
  }
  const maxBytes = Math.round(rule.maxMb() * 1024 * 1024);
  if (meta.size > maxBytes) {
    await del(blobUrl).catch(() => {});
    throw new ApiError(422, 'Uploaded file exceeds the allowed size', { code: 'FILE_TOO_LARGE' });
  }

  return { url: meta.url, size: meta.size, contentType: meta.contentType, uploadedAt: meta.uploadedAt };
}

async function deleteBlob(blobUrl) {
  if (!blobUrl) return;
  try {
    await del(blobUrl);
  } catch (err) {
    logger.warn({ err, blobUrl }, '[media] failed to delete blob (continuing)');
  }
}

/** Mints a short-lived signed GET URL for a private blob (KYC documents,
 * selfie checks) — used only by admin moderation screens. Never expose
 * private blob URLs any other way. */
async function presignPrivateRead(pathname, { validForSeconds = 300 } = {}) {
  const validUntil = Date.now() + validForSeconds * 1000;
  const signed = await issueSignedToken({ pathname, operations: ['get'], validUntil });
  const { presignedUrl } = await presignUrl(signed, { operation: 'get', pathname, access: 'private', validUntil });
  return presignedUrl;
}

module.exports = { createUploadUrl, confirmUpload, deleteBlob, presignPrivateRead, KIND_RULES };
