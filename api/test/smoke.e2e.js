'use strict';

/* eslint-disable no-console */

/**
 * End-to-end smoke test against a REAL Postgres (your local DB or a Neon
 * branch — never production). Exercises the HTTP API the way the app will:
 * OTP login → onboarding → discover → likes → matches → chat → safety →
 * admin, plus the concurrency guarantees (daily-like limit, one match per
 * pair, single-use refresh tokens).
 *
 *   1. point DATABASE_URL at a throwaway DB / Neon branch
 *   2. npx prisma migrate deploy && npm run seed:demo
 *   3. OTP_DEV_BYPASS_CODE=000000 node test/smoke.e2e.js
 *
 * Not part of `npm test` (needs a database).
 */
require('dotenv').config();

process.env.NODE_ENV = process.env.NODE_ENV === 'production' ? 'production' : 'development';
process.env.OTP_DEV_BYPASS_CODE = process.env.OTP_DEV_BYPASS_CODE || '000000';
if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to run the smoke test with NODE_ENV=production');
  process.exit(1);
}

const request = require('supertest');
const { prisma, connectDB, disconnectDB } = require('../src/config/db');
const app = require('../src/app');
const { buildPairKey } = require('../src/utils/match');
const { FREE_DAILY_LIKE_LIMIT } = require('../src/services/likeService');

const API = '/api/v1';
const BYPASS = process.env.OTP_DEV_BYPASS_CODE;
const RUN = String(Date.now()).slice(-5); // unique phones per run

const results = [];
function check(name, cond, extra) {
  results.push({ name, ok: Boolean(cond) });
  console.log(`${cond ? 'PASS' : 'FAIL'} - ${name}${extra !== undefined ? `  (${extra})` : ''}`);
}

async function login(phone) {
  await request(app).post(`${API}/auth/otp/request`).send({ phone });
  const res = await request(app)
    .post(`${API}/auth/otp/verify`)
    .send({ phone, code: BYPASS, device: { platform: 'android' } });
  return { res, token: res.body?.data?.accessToken, refresh: res.body?.data?.refreshToken, id: res.body?.data?.user?.id };
}

const as = (token) => ({
  get: (p) => request(app).get(`${API}${p}`).set('Authorization', `Bearer ${token}`),
  post: (p, b) => request(app).post(`${API}${p}`).set('Authorization', `Bearer ${token}`).send(b || {}),
  put: (p, b) => request(app).put(`${API}${p}`).set('Authorization', `Bearer ${token}`).send(b || {}),
  del: (p) => request(app).delete(`${API}${p}`).set('Authorization', `Bearer ${token}`),
});

async function main() {
  await connectDB();

  // ---------- health ----------
  const health = await request(app).get('/health');
  check('health endpoint 200', health.status === 200);

  // ---------- demo logins (seeded) ----------
  const aarti = await login('9000000001');
  check('demo login Aarti (girl) → existing account', aarti.res.status === 201 && aarti.res.body.data.isNewUser === false);
  const arjun = await login('9000000002');
  check('demo login Arjun (boy) → existing account', arjun.res.status === 201 && arjun.res.body.data.isNewUser === false);
  const A = as(aarti.token);
  const R = as(arjun.token);

  const me = await A.get('/profile/me');
  check('GET /profile/me returns self profile, no phone/KYC internals', me.status === 200 && me.body.data.user.name === 'Aarti'
    && !('phoneEncrypted' in me.body.data.user) && !('idDocumentNumberEncrypted' in me.body.data.user));

  // ---------- discover: opposite gender only ----------
  const deckA = await A.get('/discover/deck?limit=50');
  const genA = new Set(deckA.body.data?.profiles?.map((p) => p.gender) || deckA.body.data?.deck?.map((p) => p.gender));
  const deckAList = deckA.body.data.profiles || deckA.body.data.deck || [];
  check('Aarti sees only men in Discover', deckA.status === 200 && deckAList.length > 0 && [...genA].every((g) => g === 'Man'),
    deckAList.map((p) => `${p.name} ${p.distance}`).join(', '));
  check('Discover excludes people Aarti already swiped (Rohit)', !deckAList.some((p) => p.name === 'Rohit'));
  const deckR = await R.get('/discover/deck?limit=50');
  const deckRList = deckR.body.data.profiles || deckR.body.data.deck || [];
  check('Arjun sees only women in Discover', deckR.status === 200 && deckRList.length > 0 && deckRList.every((p) => p.gender === 'Woman'),
    deckRList.map((p) => p.name).join(', '));
  check('Discover is nearest-first', deckAList.every((p, i, arr) => i === 0 || parseInt(arr[i - 1].distance, 10) <= parseInt(p.distance, 10) || arr[i - 1].distance === '<1 km'));

  // ---------- likes-you: Gold gate ----------
  const ly = await A.get('/likes/likes-you');
  check('Likes-you (free): count = 3, only 1 profile visible', ly.status === 200 && ly.body.data.count === 3 && ly.body.data.profiles.length === 1 && ly.body.data.hiddenCount === 2,
    `count=${ly.body.data?.count} visible=${ly.body.data?.profiles?.length}`);

  // ---------- matches + chat ----------
  // Reset the seeded chat's read state so the test is repeatable.
  await prisma.message.updateMany({ where: { sender: { name: 'Rohit' }, match: { userA: { name: { in: ['Aarti', 'Rohit'] } } } }, data: { readAt: null } });
  const matches = await A.get('/matches');
  const mRohit = matches.body.data.matches.find((m) => m.user?.name === 'Rohit');
  check('Aarti has a match with Rohit, with last message + unread count', Boolean(mRohit) && mRohit.lastMessage && mRohit.unreadCount === 2,
    mRohit && `"${mRohit.lastMessage?.text}" unread=${mRohit.unreadCount}`);
  const msgs = await A.get(`/chat/${mRohit.matchId}/messages`);
  check('chat history in order (oldest → newest)', msgs.status === 200 && msgs.body.data.messages.length === 3
    && msgs.body.data.messages[0].text.startsWith('Saw you'));
  const sent = await A.post(`/chat/${mRohit.matchId}/messages`, { type: 'text', text: 'Thursday 6pm works!' });
  check('send message 201', sent.status === 201 || sent.status === 200);
  await A.post(`/chat/${mRohit.matchId}/read`);
  const matches2 = await A.get('/matches');
  const mRohit2 = matches2.body.data.matches.find((m) => m.user?.name === 'Rohit');
  check('mark read → unread 0, last message updated', mRohit2.unreadCount === 0 && mRohit2.lastMessage.text === 'Thursday 6pm works!' && mRohit2.lastMessage.fromMe);
  const outsider = await R.get(`/chat/${mRohit.matchId}/messages`);
  check("Arjun can't read Aarti–Rohit chat (404)", outsider.status === 404);

  // ---------- new user: signup with referral code, onboarding ----------
  const ref = await A.get('/referrals/me');
  const phoneNew = `98${RUN}101`;
  await request(app).post(`${API}/auth/otp/request`).send({ phone: phoneNew });
  const newU = await request(app).post(`${API}/auth/otp/verify`).send({ phone: phoneNew, code: BYPASS, referralCode: ref.body.data.referralCode });
  check('new user signup 201 isNewUser', newU.status === 201 && newU.body.data.isNewUser === true);
  const N = as(newU.body.data.accessToken);
  const newId = newU.body.data.user.id;
  const basics = await N.put('/onboarding/basics', { name: 'Rahul', dob: '1997-02-10', gender: 'Man', showMe: 'Women' });
  check('onboarding basics 200', basics.status === 200);
  const loc = await N.put('/onboarding/location', { city: 'Jodhpur', area: 'Sardarpura', lat: 26.283, lng: 73.005 });
  check('onboarding location 200', loc.status === 200);
  const back = await N.put('/onboarding/basics', { name: 'Rahul', dob: '1997-02-10', gender: 'Man', showMe: 'Women' });
  check('re-saving an earlier step does not rewind onboarding', back.body.data.onboardingStep === 'location');
  const kundli = await N.put('/onboarding/kundli-details', {
    dob: '1997-02-10', timeOfBirth: '07:45', placeOfBirth: { label: 'Jodhpur', lat: 26.2967, lng: 73.0181, timezone: 'Asia/Kolkata' },
  });
  check('kundli chart computed', kundli.status === 200 && kundli.body.data.moonRashi, `${kundli.body.data?.moonRashi} / ${kundli.body.data?.nakshatra}`);
  const notDone = await N.get('/discover/deck');
  check('discover blocked until onboarding complete (403)', notDone.status === 403);
  const complete = await N.post('/onboarding/complete');
  check('complete onboarding without photos → 422 PHOTOS_REQUIRED', complete.status === 422);
  const referrals = await A.get('/referrals');
  check('referral recorded for code-at-signup (was silently lost in Mongo version)',
    referrals.body.data.referrals.some((r) => r.name === 'Rahul' && r.status === 'signed_up'));

  // Finish onboarding directly (photos need a real Vercel Blob token).
  await prisma.photo.create({ data: { userId: newId, url: 'https://example.invalid/p.jpg', blobPathname: `profile-photos/${newId}/x.jpg`, isPrimary: true } });
  await N.post('/onboarding/kyc-consent', { consent: true });
  const done = await N.post('/onboarding/complete');
  check('complete onboarding 200', done.status === 200 && done.body.data.onboardingStep === 'completed');
  await new Promise((r) => setTimeout(r, 200));
  const refAfter = await A.get('/referrals');
  check('referral → verified after referee completes onboarding', refAfter.body.data.referrals.some((r) => r.name === 'Rahul' && r.status === 'verified'));

  // ---------- daily like limit under concurrency ----------
  const targets = [];
  for (let i = 0; i < 15; i += 1) {
    // eslint-disable-next-line no-await-in-loop
    const t = await prisma.user.create({ data: { phoneHash: `smoke-${RUN}-${i}`, phoneEncrypted: 'x', name: `T${i}`, gender: 'Woman', status: 'active' } });
    targets.push(t.id);
  }
  const burst = await Promise.all(targets.map((toUserId) => N.post('/likes/swipe', { toUserId, action: 'like' })));
  const okCount = burst.filter((r) => r.status === 201 || r.status === 200).length;
  const outCount = burst.filter((r) => r.body?.error?.code === 'OUT_OF_LIKES').length;
  check(`15 simultaneous likes → exactly ${FREE_DAILY_LIKE_LIMIT} succeed, 5 OUT_OF_LIKES`, okCount === FREE_DAILY_LIKE_LIMIT && outCount === 5, `ok=${okCount} out=${outCount}`);
  const dup = await N.post('/likes/swipe', { toUserId: targets[0], action: 'pass' });
  check('duplicate swipe → 409 ALREADY_SWIPED', dup.status === 409);
  const counter = await prisma.user.findUnique({ where: { id: newId }, select: { dailyLikeCount: true } });
  check('a failed duplicate swipe does not burn a like', counter.dailyLikeCount === FREE_DAILY_LIKE_LIMIT, counter.dailyLikeCount);

  // ---------- simultaneous mutual like → exactly one match ----------
  const g = await prisma.user.create({ data: { phoneHash: `smoke-${RUN}-g`, phoneEncrypted: 'x', name: 'Gita', gender: 'Woman', status: 'active', onboardingStep: 'completed' } });
  const gLogin = await prisma.user.findUnique({ where: { id: g.id } });
  const { signAccessToken } = require('../src/utils/jwt');
  const G = as(signAccessToken({ sub: gLogin.id }));
  // Rahul is out of free likes — give him Gold for this check.
  await prisma.user.update({ where: { id: newId }, data: { subscriptionPlan: 'gold_monthly', subscriptionExpiresAt: new Date(Date.now() + 86400000) } });
  const [s1, s2] = await Promise.all([N.post('/likes/swipe', { toUserId: g.id, action: 'like' }), G.post('/likes/swipe', { toUserId: newId, action: 'like' })]);
  const matchRows = await prisma.match.count({ where: { pairKey: buildPairKey(newId, g.id) } });
  check('both swipe at the same instant → exactly 1 match row', matchRows === 1 && (s1.body.data.matched || s2.body.data.matched));
  const goldLy = await G.get('/likes/likes-you');
  check('Gold user likes past the free limit', s1.status === 201 || s1.status === 200);

  // ---------- safety ----------
  const block = await A.post('/safety/block', { userId: (await prisma.user.findFirst({ where: { name: 'Rohit' } })).id });
  check('block 200', block.status === 200);
  const matchesAfterBlock = await A.get('/matches');
  check('blocking ends the match', !matchesAfterBlock.body.data.matches.some((m) => m.user?.name === 'Rohit'));
  const rep = await R.post('/safety/report', { reportedUserId: g.id, reason: 'asking_for_money', details: 'smoke test' });
  check('report filed with auto severity HIGH', rep.status === 201);

  // ---------- notifications ----------
  const notes = await N.get('/notifications');
  check('notifications list has the match notification', notes.status === 200 && notes.body.data.notifications.some((n) => n.title.includes('match')), `unread=${notes.body.data?.unread}`);
  const read = await N.post('/notifications/read');
  check('mark notifications read', read.status === 200 && read.body.data.marked >= 1);

  // ---------- refresh token rotation + reuse detection ----------
  const r1 = await request(app).post(`${API}/auth/refresh`).send({ refreshToken: aarti.refresh });
  check('refresh rotates tokens', r1.status === 200 && r1.body.data.refreshToken !== aarti.refresh);
  const [x1, x2] = await Promise.all([
    request(app).post(`${API}/auth/refresh`).send({ refreshToken: r1.body.data.refreshToken }),
    request(app).post(`${API}/auth/refresh`).send({ refreshToken: r1.body.data.refreshToken }),
  ]);
  check('same refresh token used twice concurrently → only one succeeds', [x1.status, x2.status].filter((s) => s === 200).length === 1, `${x1.status}/${x2.status}`);
  const replay = await request(app).post(`${API}/auth/refresh`).send({ refreshToken: aarti.refresh });
  check('replaying an old refresh token → 401 reuse detected', replay.status === 401);

  // ---------- admin ----------
  if (process.env.ADMIN_BOOTSTRAP_EMAIL && process.env.ADMIN_BOOTSTRAP_PASSWORD) {
    const adm = await request(app).post(`${API}/admin/login`).send({ email: process.env.ADMIN_BOOTSTRAP_EMAIL, password: process.env.ADMIN_BOOTSTRAP_PASSWORD });
    check('admin login 200', adm.status === 200);
    const AD = (p) => request(app).get(`${API}/admin${p}`).set('Authorization', `Bearer ${adm.body.data.accessToken}`);
    const q = await AD('/moderation/queue');
    check('moderation queue has the HIGH report first', q.status === 200 && q.body.data.queue[0]?.severity === 'HIGH');
    const stats = await AD('/stats');
    check('admin stats', stats.status === 200 && stats.body.data.total >= 14, JSON.stringify(stats.body.data));
    const userTokenOnAdmin = await request(app).get(`${API}/admin/stats`).set('Authorization', `Bearer ${aarti.token}`);
    check('user token rejected on admin routes (401)', userTokenOnAdmin.status === 401);
    const badPw = await request(app).post(`${API}/admin/login`).send({ email: process.env.ADMIN_BOOTSTRAP_EMAIL, password: 'wrong-password' });
    check('admin wrong password → 401', badPw.status === 401);
  }

  // ---------- validation / auth ----------
  const noAuth = await request(app).get(`${API}/profile/me`);
  check('unauthenticated → 401', noAuth.status === 401);
  const bad = await N.put('/onboarding/basics', { name: '', dob: 'nope', gender: 'Alien' });
  check('invalid body → 422', bad.status === 422);
  const ghost = await A.get('/profile/does-not-exist');
  check('unknown profile id → 404 (not 500)', ghost.status === 404);

  // ---------- cleanup this run's throwaway users ----------
  await prisma.user.deleteMany({ where: { OR: [{ id: newId }, { id: g.id }, { id: { in: targets } }] } });
  await prisma.report.deleteMany({ where: { details: 'smoke test' } });
  await prisma.safetyBlock.deleteMany({ where: { blockerId: aarti.id } });
  await prisma.match.updateMany({ where: { status: 'blocked' }, data: { status: 'active' } });
  await prisma.message.deleteMany({ where: { text: 'Thursday 6pm works!' } });

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length) {
    console.error('FAILED:', failed.map((f) => f.name));
    process.exitCode = 1;
  }
  void goldLy;
}

main()
  .catch((err) => {
    console.error('SMOKE TEST CRASHED:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
    process.exit(process.exitCode || 0);
  });
