'use strict';

const { prisma } = require('../config/db');
const logger = require('../config/logger');

const DEFAULTS = { companionEnabled: true, companionGuidance: '', freeDailyLikes: 10 };

/** Falls back to the defaults if the table can't be read (e.g. the migration
 * has not been applied yet), so likes and chat keep working. */
async function getSettings() {
  try {
    const rows = await prisma.appSetting.findMany();
    const saved = Object.fromEntries(rows.filter((r) => r.key in DEFAULTS).map((r) => [r.key, r.value]));
    return { ...DEFAULTS, ...saved };
  } catch (err) {
    logger.warn({ err }, '[settings] using defaults');
    return { ...DEFAULTS };
  }
}

async function saveSettings(changes) {
  await prisma.$transaction(
    Object.entries(changes).map(([key, value]) =>
      prisma.appSetting.upsert({ where: { key }, create: { key, value }, update: { value } }),
    ),
  );
  return getSettings();
}

module.exports = { DEFAULTS, getSettings, saveSettings };
