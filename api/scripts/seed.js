'use strict';
/* eslint-disable no-console */

/**
 * Seeds the database.
 *
 *   npm run seed           → bootstrap super-admin (from ADMIN_BOOTSTRAP_EMAIL/PASSWORD)
 *   npm run seed:demo      → the above + demo accounts (6 boys, 6 girls, and
 *                            two ready-to-use logins) with likes, matches and
 *                            a chat, matching the demo data in the Lik app.
 *
 * Idempotent: safe to run repeatedly — rows are upserted on unique keys.
 * Demo data is refused when NODE_ENV=production unless you pass --force.
 *
 * Demo logins (phone OTP): set OTP_DEV_BYPASS_CODE=000000 in .env (works only
 * outside production), then sign in with
 *   Aarti (girl) → 9000000001
 *   Arjun (boy)  → 9000000002
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { prisma, disconnectDB } = require('../src/config/db');
const { env } = require('../src/config');
const { encryptField, hmacIndex } = require('../src/utils/crypto');
const { normalizePhone } = require('../src/services/otpService');
const { sortedPair, buildPairKey } = require('../src/utils/match');

const args = new Set(process.argv.slice(2));
const WANT_DEMO = args.has('--demo');
const FORCE = args.has('--force');

// Approximate centres of Jodhpur neighbourhoods used by the demo profiles.
const AREAS = {
  Sardarpura: [26.283, 73.005],
  Ratanada: [26.27, 73.03],
  Basni: [26.235, 73.0],
  Chopasni: [26.305, 72.985],
  'Civil Lines': [26.285, 73.03],
  'Bhagat ki Kothi': [26.26, 73.005],
  Paota: [26.3, 73.03],
  'Shastri Nagar': [26.265, 73.02],
};

const L = (o = {}) => ({ smoking: 'Never', drinking: 'Never', diet: 'Vegetarian', marital: 'Never married', children: 'Want kids', ...o });

// key, phone (10 digits), profile. `demoLogin` marks the two accounts the
// mobile app's "Try a demo account" buttons represent.
const DEMO_USERS = [
  { key: 'aarti', phone: '9000000001', demoLogin: true, name: 'Aarti', gender: 'Woman', age: 26, area: 'Shastri Nagar', work: 'School teacher', intent: 'Marriage-minded', bio: 'School teacher by day, kathak student by evening. Family matters to me — so does a good sense of humour.', lifestyle: L({ profession: 'School teacher' }) },
  { key: 'arjun', phone: '9000000002', demoLogin: true, name: 'Arjun', gender: 'Man', age: 28, area: 'Paota', work: 'Civil engineer · solar', intent: 'Marriage-minded', bio: 'Civil engineer at a solar firm. Weekend cricket, Sunday family lunches, always up for a road trip to Jaisalmer.', lifestyle: L({ profession: 'Civil engineer', drinking: 'Socially' }) },
  // ---- Boys ----
  { key: 'vikram', phone: '9000000003', name: 'Vikram', gender: 'Man', age: 29, area: 'Ratanada', work: 'Own business · handicraft export', intent: 'Serious dating', bio: 'Third-generation exporter. I travel for trade fairs but Jodhpur is home. Early gym, evening Rao Jodha park walks. Want a partner, not a project.', lifestyle: L({ profession: 'Business owner', drinking: 'Socially', diet: 'Non-vegetarian' }) },
  { key: 'rohit', phone: '9000000004', name: 'Rohit', gender: 'Man', age: 28, area: 'Sardarpura', work: 'Chartered Accountant', intent: 'Marriage-minded', bio: 'Numbers at work, novels at night. Same bookshop every Saturday. Looking for someone to argue about endings with.', lifestyle: L({ profession: 'Chartered Accountant' }) },
  { key: 'karan', phone: '9000000005', name: 'Karan', gender: 'Man', age: 30, area: 'Basni', work: 'Doctor · AIIMS Jodhpur', intent: 'Marriage-minded', bio: 'Resident doctor, long shifts, short replies — but I always call back. Guitar on off-days.', lifestyle: L({ profession: 'Doctor' }) },
  { key: 'aditya', phone: '9000000006', name: 'Aditya', gender: 'Man', age: 27, area: 'Chopasni', work: 'Software engineer · remote', intent: 'Serious dating', bio: 'Moved back from Bengaluru to work remote and be near family. Best kachori in town is a debate I will win.', lifestyle: L({ profession: 'Software engineer', drinking: 'Socially' }) },
  { key: 'siddharth', phone: '9000000007', name: 'Siddharth', gender: 'Man', age: 31, area: 'Civil Lines', work: 'Lawyer · Rajasthan High Court', intent: 'Marriage-minded', bio: 'Advocate. I like old havelis, older music and honest people. Divorced, no kids — happy to talk about it.', lifestyle: L({ profession: 'Lawyer', marital: 'Divorced', children: 'Open to kids', diet: 'Eggetarian' }) },
  { key: 'manish', phone: '9000000008', name: 'Manish', gender: 'Man', age: 26, area: 'Bhagat ki Kothi', work: 'Indian Railways', intent: 'Marriage-minded', bio: 'Simple, settled, punctual (railways habit). Want a home with lots of laughter and a balcony garden.', lifestyle: L({ profession: 'Government job' }) },
  // ---- Girls ----
  { key: 'aarushi', phone: '9000000009', name: 'Aarushi', gender: 'Woman', age: 25, area: 'Sardarpura', work: 'Dentist', intent: 'Marriage-minded', bio: 'Clinic in the morning, bookshop in the evening. Looking for someone who can hold a conversation about anything.', lifestyle: L({ profession: 'Dentist', children: 'Open to kids' }) },
  { key: 'priya', phone: '9000000010', name: 'Priya', gender: 'Woman', age: 27, area: 'Chopasni', work: 'Software engineer', intent: 'Serious dating', bio: 'Divorced, no kids, upfront about it. Morning yoga, weekend drives. Looking for something serious and kind.', lifestyle: L({ profession: 'Software engineer', marital: 'Divorced', drinking: 'Socially', diet: 'Non-vegetarian' }) },
  { key: 'nidhi', phone: '9000000011', name: 'Nidhi', gender: 'Woman', age: 24, area: 'Paota', work: 'Fashion designer · own label', intent: 'Marriage-minded', bio: 'Bandhej and block prints are my love language. I will absolutely judge your kurta (kindly).', lifestyle: L({ profession: 'Fashion designer' }) },
  { key: 'sneha', phone: '9000000012', name: 'Sneha', gender: 'Woman', age: 26, area: 'Shastri Nagar', work: 'Bank officer · SBI', intent: 'Marriage-minded', bio: 'Bank by day, best dal baati in my family by weekend. Looking for someone grounded and respectful.', lifestyle: L({ profession: 'Bank officer' }) },
  { key: 'kavya', phone: '9000000013', name: 'Kavya', gender: 'Woman', age: 28, area: 'Ratanada', work: 'Assistant professor · English', intent: 'Serious dating', bio: 'I teach literature and still underline books. Evenings at Mehrangarh, chai at Ghanta Ghar.', lifestyle: L({ profession: 'Professor', children: 'Open to kids' }) },
  { key: 'meera', phone: '9000000014', name: 'Meera', gender: 'Woman', age: 25, area: 'Basni', work: 'Physiotherapist', intent: 'Marriage-minded', bio: 'I fix backs for a living. Two indie dogs, one very loud family. Must love both.', lifestyle: L({ profession: 'Physiotherapist', diet: 'Eggetarian' }) },
];

// Likes *into* the two demo logins (so "Likes you" isn't empty), plus one
// mutual match each with a short chat.
const LIKES = [
  ['karan', 'aarti', 'like'],
  ['aditya', 'aarti', 'superlike'],
  ['siddharth', 'aarti', 'like'],
  ['priya', 'arjun', 'like'],
  ['nidhi', 'arjun', 'superlike'],
  ['kavya', 'arjun', 'like'],
  // mutual pairs
  ['aarti', 'rohit', 'like'],
  ['rohit', 'aarti', 'like'],
  ['arjun', 'aarushi', 'like'],
  ['aarushi', 'arjun', 'like'],
];

const CHATS = [
  ['rohit', 'aarti', [
    ['rohit', 'Saw you at Kitab Ghar on Saturday — was that you with the Premchand?'],
    ['aarti', 'Haha guilty. You were the one hogging the poetry shelf.'],
    ['rohit', 'Chai this week? Sardarpura has a good spot.'],
  ]],
  ['arjun', 'aarushi', [
    ['arjun', 'Morning walk at Kaylana this Sunday?'],
    ['aarushi', '6:30, actually. Serious business.'],
  ]],
];

function dobForAge(age) {
  const d = new Date();
  d.setFullYear(d.getFullYear() - age, 5, 15);
  d.setHours(0, 0, 0, 0);
  return d;
}

async function seedAdmin() {
  if (!env.ADMIN_BOOTSTRAP_EMAIL || !env.ADMIN_BOOTSTRAP_PASSWORD) {
    console.log('[seed] ADMIN_BOOTSTRAP_EMAIL/PASSWORD not set — skipping admin bootstrap');
    return;
  }
  const email = env.ADMIN_BOOTSTRAP_EMAIL.toLowerCase();
  const existing = await prisma.adminUser.findUnique({ where: { email }, select: { id: true } });
  if (existing) {
    console.log('[seed] bootstrap admin already exists, skipping');
    return;
  }
  await prisma.adminUser.create({
    data: {
      name: 'Super Admin',
      email,
      passwordHash: await bcrypt.hash(env.ADMIN_BOOTSTRAP_PASSWORD, 10),
      role: 'super_admin',
      active: true,
    },
  });
  console.log(`[seed] created super_admin ${email} — log in and change the password immediately`);
}

async function seedDemo() {
  const ids = {};
  for (const u of DEMO_USERS) {
    const phoneE164 = normalizePhone('+91', u.phone);
    const phoneHash = hmacIndex(phoneE164);
    const [lat, lng] = AREAS[u.area];
    const profile = {
      name: u.name,
      gender: u.gender,
      showMe: u.gender === 'Man' ? 'Women' : 'Men',
      dob: dobForAge(u.age),
      city: 'Jodhpur',
      area: u.area,
      lat,
      lng,
      bio: u.bio,
      work: u.work,
      intent: u.intent,
      lifestyle: u.lifestyle,
      prompts: [],
      preferences: { ageMin: 21, ageMax: 40, distanceKm: 40, intent: [] },
      onboardingStep: 'completed',
      verified: true,
      kycConsent: true,
      kycConsentAt: new Date(),
      selfieStatus: 'verified',
      idStatus: 'verified',
      status: 'active',
      lastActiveAt: new Date(),
    };
    // eslint-disable-next-line no-await-in-loop
    const row = await prisma.user.upsert({
      where: { phoneHash },
      update: profile,
      create: {
        ...profile,
        phoneHash,
        phoneEncrypted: encryptField(phoneE164),
        countryCode: '+91',
        referralCode: `DEMO${u.key.slice(0, 4).toUpperCase()}${u.phone.slice(-2)}`,
      },
      select: { id: true },
    });
    ids[u.key] = row.id;
  }

  for (const [from, to, action] of LIKES) {
    // eslint-disable-next-line no-await-in-loop
    await prisma.like.upsert({
      where: { fromUserId_toUserId: { fromUserId: ids[from], toUserId: ids[to] } },
      update: { action },
      create: { fromUserId: ids[from], toUserId: ids[to], action },
    });
  }

  for (const [a, b, messages] of CHATS) {
    const [userAId, userBId] = sortedPair(ids[a], ids[b]);
    const pairKey = buildPairKey(ids[a], ids[b]);
    // eslint-disable-next-line no-await-in-loop
    const match = await prisma.match.upsert({
      where: { pairKey },
      update: { status: 'active' },
      create: { userAId, userBId, pairKey, status: 'active' },
    });
    // eslint-disable-next-line no-await-in-loop
    const existing = await prisma.message.count({ where: { matchId: match.id } });
    if (existing === 0) {
      const start = Date.now() - messages.length * 60 * 1000;
      // eslint-disable-next-line no-await-in-loop
      await prisma.message.createMany({
        data: messages.map(([who, text], i) => ({
          matchId: match.id,
          senderId: ids[who],
          type: 'text',
          text,
          deliveredAt: new Date(start + i * 60 * 1000),
          createdAt: new Date(start + i * 60 * 1000),
        })),
      });
      // eslint-disable-next-line no-await-in-loop
      await prisma.match.update({ where: { id: match.id }, data: { lastMessageAt: new Date() } });
    }
  }

  console.log(`[seed] demo data ready: ${DEMO_USERS.length} users, ${LIKES.length} likes, ${CHATS.length} matches with chats`);
  console.log('[seed] demo logins (needs OTP_DEV_BYPASS_CODE in .env, non-production only):');
  console.log('        Aarti (girl) → phone 9000000001');
  console.log('        Arjun (boy)  → phone 9000000002');
}

async function main() {
  await seedAdmin();
  if (WANT_DEMO) {
    if (env.NODE_ENV === 'production' && !FORCE) {
      console.error('[seed] refusing to create demo users with NODE_ENV=production (pass --force to override)');
      process.exitCode = 1;
    } else {
      await seedDemo();
    }
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => disconnectDB());
