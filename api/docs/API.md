# API reference

Base URL: `https://<host>/api/v1`. Realtime: `wss://<host>` (Socket.io).

## Conventions

- Every response is `{ "success": true, "data": {...}, "meta"?: {...} }` or `{ "success": false, "error": { "code", "message", "details"? } }`. HTTP status codes are meaningful (200/201/204, 400/401/403/404/409/422/429, 500) — the Android client should branch on status, and use `error.code` for user-facing copy/telemetry rather than parsing `message`.
- Auth: `Authorization: Bearer <accessToken>` on every endpoint below marked **auth**. Get one from `POST /auth/otp/verify` or `POST /auth/refresh`.
- Validation errors are `422` with `error.code = "VALIDATION_ERROR"` and `error.details = [{ path, message }, ...]`.
- Dates are ISO-8601 strings. All IDs are opaque string ids (cuid, e.g. `cmwcywlgo0001cz7d75j3w1ja`) — treat them as strings, never parse them.

## Auth

| Method & path | Auth | Body | Notes |
|---|---|---|---|
| `POST /auth/otp/request` | — | `{ phone, countryCode? }` | `phone` is 10 digits, no country code. Rate-limited per phone+IP. |
| `POST /auth/otp/verify` | — | `{ phone, countryCode?, code, referralCode?, device? }` | Creates the user on first verify. Returns `{ isNewUser, onboardingStep, accessToken, refreshToken, user }`. `device` = `{ platform, appVersion, deviceId, pushToken }`, recommended so refresh tokens are per-device revocable. |
| `POST /auth/refresh` | — | `{ refreshToken }` | Rotates the refresh token — store the new one, the old one is now invalid. |
| `POST /auth/logout` | — | `{ refreshToken }` | Revokes one device's refresh token. |
| `POST /auth/logout-all` | auth | — | Revokes every refresh token for the account ("log out everywhere"). |

## Onboarding (all **auth**, one endpoint per app screen)

| Method & path | Body |
|---|---|
| `PUT /onboarding/basics` | `{ name, dob, gender, showMe? }` |
| `PUT /onboarding/location` | `{ city, area?, lat, lng }` |
| `PUT /onboarding/lifestyle-work` | `{ work?, profession?, smoking?, drinking?, diet?, marital?, children? }` |
| `PUT /onboarding/intent` | `{ intent }` |
| `PUT /onboarding/prompts` | `{ prompts: [{ question, answer }] }` (1-3) |
| `PUT /onboarding/preferences` | `{ ageMin, ageMax, distanceKm, intent? }` |
| `POST /onboarding/kyc-consent` | `{ consent: true }` |
| `PUT /onboarding/kundli-details` | `{ dob, timeOfBirth: "HH:mm", placeOfBirth: { label, lat, lng, timezone } }` — computes and returns the Kundli chart immediately |
| `POST /onboarding/selfie-match` | `{ blobUrl }` (see Media flow below) — queues manual review |
| `POST /onboarding/id-check` | `{ blobUrl, documentType, documentNumber }` — queues manual review |
| `POST /onboarding/complete` | — | Fails with `422` if no photo or no KYC consent yet |

Every response includes `{ onboardingStep }` so the client always knows exactly where to resume — steps can be completed out of order, `onboardingStep` only ever moves forward.

## Profile (**auth**)

| Method & path | Notes |
|---|---|
| `GET /profile/me` | Full own profile |
| `PATCH /profile/me/bio` | `{ bio }` |
| `POST /profile/me/heartbeat` | Call periodically while the app is foregrounded — powers the "active now" badge |
| `DELETE /profile/me` | Soft-delete account |
| `POST /profile/me/fcm-token` / `DELETE /profile/me/fcm-token` | `{ token }` — register/unregister a push token |
| `GET /profile/:userId` | Public profile of another user (blocked users 404) |

## Media (**auth**) — direct-to-Vercel-Blob upload

Two-step flow for every photo, video, and status post. See `docs/SECURITY.md`/`docs/DEPLOYMENT.md` for why it's shaped this way.

1. **`POST /media/upload-url`** — `{ kind, contentType }` where `kind` is one of `profile_photo`, `profile_video`, `status`, `chat_attachment`, `id_document`, `selfie_check`. Returns:
   ```json
   {
     "uploadUrl": "https://<store>.public.blob.vercel-storage.com/...&signature=...",
     "method": "PUT",
     "headers": { "content-type": "image/jpeg" },
     "blobUrl": "https://<store>.public.blob.vercel-storage.com/profile-photos/<userId>/<uuid>.jpg",
     "expiresAt": "..."
   }
   ```
2. **Android uploads directly**: a plain `PUT` to `uploadUrl` with the exact `headers` given and the raw file bytes as the body. No SDK, no auth header of ours needed — the URL itself is the credential, and it only works once, for that exact content-type/size, before `expiresAt`. **Never route the file through this API's own endpoints.**
3. **Confirm**, using `blobUrl` from step 1:
   - `POST /media/photos/confirm` — `{ blobUrl, isPrimary? }`
   - `DELETE /media/photos/:photoId`
   - `POST /media/profile-video/confirm` — `{ blobUrl }`
   - `POST /media/status/confirm` — `{ blobUrl, mediaType: "image"|"video", caption? }`
   - (KYC: `POST /onboarding/selfie-match` / `POST /onboarding/id-check` use the same `blobUrl` pattern)

Playback: every returned photo/video/story URL is a normal HTTPS URL servable straight into an `ImageView`/`ExoPlayer` — Vercel's CDN supports HTTP range requests, so video seeking/scrubbing works without any extra streaming setup.

## Discover / Likes / Matches (**auth + onboarded**)

| Method & path | Notes |
|---|---|
| `GET /discover/deck?limit=15` | Swipe deck respecting the user's preferences, excludes already-swiped and blocked profiles |
| `POST /likes/swipe` | `{ toUserId, action: "like"\|"superlike"\|"pass" }` → `{ matched: bool, match? }`. Free plan: 10 likes/day (`403 OUT_OF_LIKES` past that); Gold is unlimited. |
| `GET /likes/likes-you` | Profiles that liked the current user and haven't been swiped on yet |
| `GET /matches` | `[{ matchId, user, lastMessage, unreadCount, matchedAt }]` |
| `DELETE /matches/:matchId` | Unmatch |

## Chat (**auth + onboarded**) — REST + realtime

| Method & path | Notes |
|---|---|
| `GET /chat/:matchId/messages?page=1&limit=20` | Paginated, oldest-first within the page |
| `POST /chat/:matchId/messages` | `{ type: "text"\|"image"\|"voice"\|"video"\|"icebreaker", text?, blobUrl? }` — `blobUrl` for non-text types, via the Media flow above with `kind: "chat_attachment"` |
| `POST /chat/:matchId/read` | Marks the other person's messages as read |

**Socket.io** (`wss://<host>`, `auth: { token: accessToken }` at connect time):
- Emits to your client: `message:new`, `message:sent` (your other devices), `match:new`, `typing:start`, `typing:stop`, `message:read`.
- You emit: `typing:start` / `typing:stop` / `message:read`, each `{ matchId }`.
- Every socket auto-joins room `user:<yourId>` — that's the only routing concept the client needs to know about.

## Stories / Status (**auth + onboarded**)

| Method & path | Notes |
|---|---|
| `GET /stories/feed` | Grouped by author, 24h TTL, excludes blocked users |
| `POST /stories/:storyId/view` | Idempotent view tracking |
| `DELETE /stories/:storyId` | Own story only |

## Kundli (**auth + onboarded**)

| Method & path | Notes |
|---|---|
| `GET /kundli/me` | Own computed chart summary |
| `GET /kundli/match/:userId` | Full Ashtakoot breakdown — **requires an active match** with that user first (403 otherwise) |
| `GET /kundli/love-score/:userId` | The fun, non-astrological score — no match required |

## Subscription / Gold (**auth**)

| Method & path | Notes |
|---|---|
| `GET /subscription/plans` | Server-side price catalog |
| `GET /subscription/me` | `{ plan, expiresAt }` |
| `POST /subscription/order` | `{ plan }` → Razorpay order to hand to the Android Razorpay Checkout SDK |
| `POST /subscription/verify` | Client-side post-checkout signature check — fast UX feedback only, does **not** itself grant Gold (the webhook does) |

`POST /webhooks/razorpay` (server-to-server, not called by the app) is what actually activates a subscription.

## Referrals (**auth**)

`GET /referrals/me` (own code) · `POST /referrals/invite` `{ phone, countryCode? }` · `GET /referrals` (list with status)

## Safety (**auth**)

`POST /safety/report` `{ reportedUserId, reason, details?, evidenceBlobUrls? }` · `POST /safety/block` `{ userId, reason? }` · `DELETE /safety/block/:userId` · `GET /safety/blocked`

## Saathi — AI companion (**auth + onboarded**)

`POST /saathi/message` `{ text, voiceInput? }` → `{ reply, conversationLength }` · `GET /saathi/history` · `DELETE /saathi/history`

Returns `503 SAATHI_DISABLED` until `SAATHI_PROVIDER` is configured.

## Video calling (**auth + onboarded**)

`POST /video-call/start` `{ matchId }` → provider token for the Android Agora/Twilio native SDK to join a call channel. Requires an active match.

## Admin (separate token — `POST /admin/login`, not a user token)

`POST /admin/login` `{ email, password }` · `GET /admin/stats` · `GET /admin/moderation/queue?status=open&limit=30` · `POST /admin/moderation/reports/:reportId/action` `{ action: "ban"|"shadow_ban"|"warn"|"dismiss", note? }` · `GET /admin/moderation/users/:userId/verification-docs` (signed, short-lived URLs to the private selfie/ID images) · `POST /admin/moderation/users/:userId/verification-decision` `{ kind: "selfie"|"id", approve }`

---

A ready-to-import Postman collection covering the flows above is in `postman/Lik-API.postman_collection.json`.
