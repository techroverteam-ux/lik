'use strict';

const { env } = require('../config');
const logger = require('../config/logger');
const { prisma } = require('../config/db');

let fcmReady = false;
try {
  fcmReady = Boolean(env.FCM_PROJECT_ID && env.FCM_CLIENT_EMAIL && env.FCM_PRIVATE_KEY);
} catch {
  fcmReady = false;
}

/**
 * Push delivery is intentionally decoupled from the in-app notification
 * record: the Notification doc is always written (so Notifications.js has
 * something to show even if push fails or FCM isn't configured yet in
 * dev), and FCM is a best-effort side channel on top of that.
 */
async function sendPush(fcmTokens, { title, body, data }) {
  if (!fcmReady || fcmTokens.length === 0) return;
  try {
    // Lazy require so firebase-admin (not a hard dependency at runtime
    // unless push is actually configured) doesn't need to load on every boot.
    // eslint-disable-next-line global-require
    const admin = require('firebase-admin');
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: env.FCM_PROJECT_ID,
          clientEmail: env.FCM_CLIENT_EMAIL,
          privateKey: env.FCM_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
      });
    }
    await admin.messaging().sendEachForMulticast({
      tokens: fcmTokens,
      notification: { title, body },
      data: Object.fromEntries(Object.entries(data || {}).map(([k, v]) => [k, String(v)])),
    });
  } catch (err) {
    logger.warn({ err }, '[push] send failed (continuing without push)');
  }
}

async function notifyUser(userId, { icon = 'bell', title, body, data }) {
  const notification = await prisma.notification.create({
    data: { userId: String(userId), icon, title, body, data: data || undefined },
  });

  const user = await prisma.user.findUnique({ where: { id: String(userId) }, select: { fcmTokens: true } });
  if (user?.fcmTokens?.length) {
    await sendPush(user.fcmTokens, { title, body, data });
  }

  return notification;
}

module.exports = { notifyUser };
