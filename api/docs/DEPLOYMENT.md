# Deployment guide

## What kind of host this needs

This API keeps a persistent Socket.io connection for realtime chat, so it needs a **long-running Node process** — not a serverless/edge function platform (that rules out deploying the API itself as Vercel Functions, though Vercel Blob for media storage works fine from anywhere). Good fits: **Render**, **Railway**, **Fly.io**, a plain **VPS with PM2 + Nginx**, or a container on any cloud (ECS, Cloud Run with min-instances ≥1, etc.).

## 1. Database — Neon Postgres

The project `lik` already exists (AWS Singapore, Postgres 17) with the schema applied and demo data loaded.

1. **Connection strings**: Neon console → project `lik` → Connect. Use the **pooled** string (host has `-pooler`) for `DATABASE_URL` and the non-pooled one for `DIRECT_URL`.
2. **Production vs demo data**: the `main` branch currently holds demo users. Before real launch, either create a fresh `production` branch from an empty point, or delete the demo rows (`DELETE FROM users WHERE "referralCode" LIKE 'DEMO%';` — cascades to their likes/matches/messages).
3. **Migrations** run as a deploy step, not at boot: `npx prisma migrate deploy` (uses `DIRECT_URL`). It's idempotent — safe on every deploy.
4. **Schema changes**: edit `prisma/schema.prisma`, then against a Neon *branch* run `npx prisma migrate dev --name <what-changed>`; commit the new folder in `prisma/migrations/`; deploy runs `migrate deploy`.
5. **Compute size**: the project starts at 0.25 CU with scale-to-zero. The first request after idle takes ~0.5–2 s (the pool's 15 s connect timeout covers it). Raise the minimum CU / disable scale-to-zero in the Neon console once you have real traffic.
6. **Backups**: Neon keeps point-in-time history (6 hours on the current plan — raise it before launch) and you can restore any branch to a timestamp.

## 2. Environment variables

Copy `.env.example` → set every value described there. At minimum for a working (if feature-light) boot: `DATABASE_URL`, `DIRECT_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `FIELD_ENCRYPTION_KEY`, `HASH_PEPPER`. Generate secrets with:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"   # JWT secrets
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"   # FIELD_ENCRYPTION_KEY (must be exactly 32 bytes / 64 hex chars)
```

Everything else (`BLOB_READ_WRITE_TOKEN`, `RAZORPAY_*`, `SMS_PROVIDER` + its credentials, `FCM_*`, `AGORA_*`, `ANTHROPIC_API_KEY`/`OPENAI_API_KEY`, `KUNDLI_PROVIDER` credentials) unlocks one feature area each and is safe to leave unset until you're ready for that feature — the relevant endpoint returns a clear `*_NOT_CONFIGURED` error instead of crashing the server.

## 3. Vercel Blob (media storage)

1. In any Vercel project's dashboard (doesn't need to be this API's deployment) → Storage → Create Database → **Blob**.
2. Copy the `BLOB_READ_WRITE_TOKEN` it gives you into this API's `.env` — that's the only thing this API needs from Vercel; it talks to the Blob HTTP API directly and works from any host.
3. No further setup needed — `src/services/mediaService.js` handles signed-URL issuance and confirmation.

## 4. SMS (OTP delivery)

Set `SMS_PROVIDER` to `msg91`, `twilio`, or `2factor` and fill in that provider's credentials in `.env`. Indian numbers need **DLT template registration** with whichever provider you pick (a regulatory requirement for transactional SMS in India, not something this API can do for you) — do that with the provider first, then plug the resulting template ID/sender ID in. Until then, leave `SMS_PROVIDER=console` (the default) — OTP codes print to the server log instead of sending, which is enough to develop and test the entire app end-to-end.

## 5. Razorpay (payments)

1. Get `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` from the Razorpay dashboard.
2. Add a webhook pointed at `https://<your-api-host>/api/v1/webhooks/razorpay` for the `payment.captured` and `payment.failed` events, and copy its signing secret into `RAZORPAY_WEBHOOK_SECRET`. This webhook is what actually activates a Gold subscription — see `docs/SECURITY.md`.

## 6. Push notifications (FCM)

Firebase Console → Project Settings → Service Accounts → Generate new private key. That JSON has `project_id`, `client_email`, and `private_key` — map those to `FCM_PROJECT_ID`, `FCM_CLIENT_EMAIL`, `FCM_PRIVATE_KEY` (keep the `\n` escapes in the private key string as-is; the code un-escapes them at runtime).

## 7. Video calling (Agora)

Create an Agora project, grab `AGORA_APP_ID` and `AGORA_APP_CERTIFICATE`. Note: `videoCallService.js`'s token generation is a placeholder HMAC scheme, not Agora's exact binary token format — install `agora-access-token` and swap in its `RtcTokenBuilder` before relying on this for real calls (see the comment in that file).

## 8. Deploying the process itself

Example for a plain VPS with PM2:

```bash
npm install --omit=dev
npm run seed        # once, to create the first admin
pm2 start src/server.js --name lik-api
pm2 save
```

Put Nginx (or your platform's equivalent) in front for TLS termination and as a reverse proxy — `app.set('trust proxy', 1)` in `src/app.js` already expects one, so `req.ip` and rate limiting work correctly behind it. Point your DNS/health checks at `GET /health`.

For Render/Railway/Fly: connect the repo, set the build command to `npm install` and the start command to `npm start`, paste in the environment variables, and set the health check path to `/health`.

## 9. Android app configuration

Point the Android app's base URL at `https://<your-api-host>/api/v1` for REST and `https://<your-api-host>` for the Socket.io connection (auth token passed as `socket.handshake.auth.token`, same JWT access token as REST — see `src/sockets/index.js`). See `docs/API.md` and `postman/Lik-API.postman_collection.json`.
