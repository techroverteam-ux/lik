# Lik

- `mobile/` Expo app (currently a UI prototype on mock data, not yet wired to the API)
- `api/` Express + Prisma (Neon Postgres) backend, deployed to Vercel

## Builds
- **Android APK**: every push to `main` that touches `mobile/` publishes a GitHub Release with `lik.apk`.
  Signed with the Expo template debug key: fine for testing, not for the Play Store.
- **iOS**: builds an *unsigned* IPA as a workflow artifact. Installing on devices needs an Apple Developer account.

## Deploy the API (Vercel)
Project root directory is `api/`. Add the variables from `api/.env.example` in Project Settings, then redeploy.
Set `NODE_ENV=production` and a `CRON_SECRET`. Do not set `OTP_DEV_BYPASS_CODE` in production.

Download page: `/downloadapp`
