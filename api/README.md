# Lik API

Production backend for **Lik** — the marriage-minded dating app for India (matches the `Lik` Expo/React Native app in the sibling `Lik/` folder). Node.js + Express + **Neon Postgres (Prisma 7)**, built for the Android client: auth, onboarding, discovery, matching, realtime chat, Kundli (Ashtakoot) matching, media upload/streaming via Vercel Blob, subscriptions, referrals, safety/moderation, an AI companion ("Saathi"), and video calling.

## Quick start

```bash
npm install               # also generates the Prisma client
npx prisma migrate deploy # creates/updates tables on Neon (safe to re-run)
npm run seed:demo         # admin + demo boys/girls (skip if already seeded)
npm run dev               # nodemon, http://localhost:4000
```

`GET /health` should return `{"success":true,"data":{"status":"ok",...}}` once it's up. You need a Postgres `DATABASE_URL` (Neon pooled string) at minimum; everything else (Redis, Vercel Blob, Razorpay, FCM, Agora, Saathi's LLM, a Kundli provider) is optional and gracefully degrades or clearly errors when unconfigured — see `.env.example` for what each one unlocks.

## Project layout

```
src/
  config/       env validation (zod), Prisma/Postgres + Redis connections, logger
  constants/    shared enums (intent, gender, plans, report reasons, ...)
  middleware/   auth, admin auth, validation, security headers, rate limits, error handling
  services/     business logic — this is where almost everything actually happens
    kundli/     the Ashtakoot Guna Milan engine (astronomy + classical scoring tables)
  controllers/  thin HTTP glue: parse req -> call a service -> shape a response
  validators/   zod request schemas, one file per domain
  routes/       Express routers, one file per domain, mounted in routes/index.js
  sockets/      Socket.io — realtime chat, typing, match notifications
  jobs/         scheduled maintenance (node-cron)
prisma/         schema.prisma (all tables) + migrations/ (SQL, applied with `prisma migrate deploy`)
docs/           API reference, security notes, deployment guide, Kundli engine notes
postman/        importable Postman collection for the Android team
scripts/seed.js bootstraps the first admin account; `--demo` adds demo users
test/           Jest unit tests (kundli engine, crypto) + test/smoke.e2e.js (45-check end-to-end run against a real Postgres)
```

## Why these choices

- **Auth**: phone + OTP (no passwords for end users), short-lived JWT access tokens + rotating, revocable refresh tokens stored hashed in Postgres. Admin auth is a completely separate token audience/collection — a compromised user token can never become an admin token.
- **Encryption**: phone numbers and government ID numbers are AES-256-GCM encrypted at rest (`src/utils/crypto.js`), with an HMAC "blind index" for the one field (phone) we still need to look up by equality. See `docs/SECURITY.md`.
- **Media**: photos/videos never pass through this server. The Android app uploads directly to Vercel Blob using a short-lived, tightly-scoped presigned URL this API mints (`src/services/mediaService.js`), then confirms the upload; the server independently re-verifies what was actually uploaded before trusting it. See `docs/API.md`'s Media section for exactly what the Android client does.
- **Kundli matching**: a real Ashtakoot Guna Milan engine computed from actual planetary positions (`astronomy-engine`) with a Lahiri ayanamsa sidereal correction — not a mock. It's an honest best-effort implementation of a classical system with a few documented simplifications; a pluggable third-party provider adapter is included for when certified accuracy matters more than self-hosting. See `docs/KUNDLI_ENGINE.md`.
- **Realtime**: Socket.io reuses the same JWT the REST API uses — no separate realtime auth system. Every REST chat endpoint also works standalone over plain HTTP; sockets are additive (typing indicators, instant delivery, read receipts).

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | nodemon, auto-restart on change |
| `npm start` | production start |
| `npm run seed` | bootstrap the first admin account |
| `npm run seed:demo` | + 14 demo users (Aarti/Arjun logins, 6 boys, 6 girls), likes, matches, chats |
| `npx prisma migrate deploy` | apply pending migrations to the database in `DIRECT_URL` |
| `npx prisma migrate dev --name <change>` | after editing `prisma/schema.prisma`: create + apply a new migration (use a Neon **branch**, not main) |
| `npx prisma studio` | browse/edit data in a local web UI |
| `node test/smoke.e2e.js` | end-to-end API test against the DB in `.env` (never point it at production) |
| `npm test` | Jest unit tests (kundli engine + crypto — no DB needed) |
| `npm run lint` | ESLint |

## Deployment

See `docs/DEPLOYMENT.md`. Short version: this needs a long-running Node process (Socket.io), so it's not a fit for Vercel serverless functions specifically for the API itself — Render, Railway, Fly.io, a plain VPS with PM2, or a container on any cloud all work. Vercel Blob for media storage works from anywhere, not just from Vercel-hosted code.

## Database: Neon Postgres

- **Project** `lik` (id `blue-sound-49157186`), region **AWS Singapore** (closest Neon region to India), Postgres 17, database `lik`.
- `DATABASE_URL` = the **pooled** string (host contains `-pooler`) — what the API uses. `DIRECT_URL` = the same without `-pooler` — used only by `prisma migrate`.
- Schema lives in `prisma/schema.prisma`; every change ships as a SQL migration in `prisma/migrations/`. Try schema changes on a Neon branch first (Neon console → Branches → create from `main`, point `DIRECT_URL` at it, `npx prisma migrate dev`).
- No TTL indexes in Postgres: expired OTPs, refresh tokens and 24-hour stories (and their blobs) are purged by `src/jobs` every 15 minutes; every query also filters on expiry.
- Concurrency guarantees are enforced in the database, not in JS: the free daily-like limit is one conditional `UPDATE … RETURNING`; one match per pair via a unique `pairKey`; refresh tokens and OTPs are claimed with conditional updates so they can't be used twice.

## Demo accounts

After `npm run seed:demo`, with `OTP_DEV_BYPASS_CODE=000000` in `.env` (ignored when `NODE_ENV=production`):

| Login | Phone | OTP | Sees in Discover |
|---|---|---|---|
| Aarti (girl, 26) | 9000000001 | 000000 | Vikram, Manish, Siddharth, Karan, Aditya, Arjun |
| Arjun (boy, 28) | 9000000002 | 000000 | Nidhi, Kavya, Sneha, Aarti, Priya, Meera |

Each also has 3 people in "Likes you" and one match with a short chat (Aarti ↔ Rohit, Arjun ↔ Aarushi). Other demo users are 9000000003–9000000014.
