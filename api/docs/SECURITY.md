# Security overview

## Authentication

- **End users**: phone + OTP only, no passwords. OTP codes are bcrypt-hashed at rest (never stored or logged in plaintext), rate-limited per phone number and per IP, capped at `OTP_MAX_ATTEMPTS` guesses, and expire after `OTP_TTL_SECONDS`.
- **Tokens**: short-lived JWT access tokens (`JWT_ACCESS_TTL`, default 15m) + long-lived rotating refresh tokens (`JWT_REFRESH_TTL`, default 30d). Refresh tokens are stored **hashed** (SHA-256) in `RefreshToken`, one document per device, and rotate on every use — reuse of an already-rotated refresh token revokes the entire chain for that user (theft detection), see `src/services/authService.js`.
- **Admins**: a completely separate system — different table (`admin_users`), different JWT audience (`${JWT_AUDIENCE}-admin`), bcrypt password hashing, role-gated (`moderator` < `admin` < `super_admin`). A regular user's access token cannot pass `requireAdmin()` under any circumstance, and vice versa.

## Encryption at rest

- Phone numbers and government ID numbers are encrypted with **AES-256-GCM** (`src/utils/crypto.js`) before being written to Postgres — a database dump alone is not enough to recover them without `FIELD_ENCRYPTION_KEY`, which lives only in the environment.
- Because AES-GCM ciphertext isn't equality-queryable (random IV per encryption), phone lookup uses a separate **HMAC-SHA256 blind index** (`phoneHash`) — deterministic, but one-way, so it can't be reversed to the plaintext number even if leaked.
- Selfie/ID document images are uploaded to Vercel Blob with **`access: 'private'`** — never reachable by a bare URL, only via a freshly-minted, short-lived signed GET URL issued to an authorized admin during moderation review (`mediaService.presignPrivateRead`).

## Transport & request hardening

- `helmet` (HSTS, no-sniff, frameguard, etc.), strict CORS allowlist in production (native Android traffic has no `Origin` header and is always allowed; browser-based admin/staging origins are allowlisted via `CORS_ORIGINS`).
- **Injection**: every database value goes through Prisma as a bound parameter (the two raw-SQL statements use tagged templates, also parameterized), so SQL injection via request data isn't possible. `src/middleware/security.js` additionally strips `$`-prefixed and prototype-pollution keys (`__proto__`, `constructor`) from request bodies, and HTML-escapes `<`/`>` in body strings as defence in depth for the admin panel.
- A small recursive HTML-escaping pass on `req.body` strings (`middleware/security.js`) blunts stored/reflected XSS in free-text fields that might later render in the admin panel, without mangling all HTML wholesale.
- `hpp` blocks HTTP parameter pollution.
- Every request body/query/params is validated and **type-coerced** by a zod schema before it reaches a controller (`middleware/validate.js`) — controllers never see raw untrusted input shapes.
- Tiered rate limiting: a general API-wide limiter, a tighter auth-endpoint limiter (keyed by IP+phone), and a dedicated OTP-dispatch limiter to control SMS cost/abuse independent of everything else.

## Payments

- Razorpay order creation and pricing are entirely server-side (`PLAN_CATALOG` in `subscriptionService.js`) — a client can never negotiate its own price.
- The client-side "payment succeeded" signal (`POST /subscription/verify`) only verifies a checkout signature for fast UX feedback; it **never grants Gold by itself**. Only the server-to-server Razorpay webhook (`POST /webhooks/razorpay`, signature-verified against the raw request body) actually activates a subscription — a malicious client hitting `/verify` with a forged signature (which it can't produce without the key secret) still can't grant itself anything.

## Media uploads

- The API never proxies file bytes. It mints a Vercel Blob **signed URL** scoped to one pathname, one content-type allowlist, one max size, expiring in minutes (`src/services/mediaService.js`) — a leaked upload URL is useless shortly after and can't be reused for a different file or a different user's path.
- After the client-side PUT, the server independently calls Vercel's `head()` to confirm what was **actually** uploaded (size, content-type) before writing anything into Postgres — a client's self-reported metadata is never trusted.

## Logging

- `pino` redacts `authorization`/`cookie` headers and any `password`/`otp`/`token`/`refreshToken` field automatically (`config/logger.js`) — secrets never land in log output even by accident.
- Errors ≥500 are logged with full detail server-side but return a generic message to the client in production; validation/4xx errors return their real message (that's what the client needs to fix the request) but never a stack trace.

## What's intentionally out of scope for v1 (and how to add it)

- **Automated selfie liveness / face-match and ID document verification** currently lands in a `pending` state for manual admin review (`onboarding.controller.js`'s `saveSelfieMatch`/`saveIdCheck`). Wiring a vendor (HyperVerge, IDfy, Aadhaar/DigiLocker eKYC — all common for Indian KYC) means calling their API from those two functions and setting `status` from the response instead of always `pending`.
- **WAF / DDoS protection** at the edge (Cloudflare, AWS WAF) is expected to sit in front of wherever this is deployed — this API's own rate limiting is a second layer, not a replacement.
- **Automated content moderation** (photo NSFW scanning, message toxicity) isn't wired up; the moderation queue is currently fed by user reports only. A vendor call in `mediaService.confirmUpload` (for photos) or `chatService.sendMessage` (for messages) is the natural integration point.

## Upload ownership

`mediaService.confirmUpload()` now checks that the uploaded blob's path is inside the caller's own folder (`<kind>/<userId>/…`). Before this, a user who learned another user's blob URL (e.g. a selfie) could confirm it as their own photo or ID document.

## Sensitive columns are hidden by default

`src/config/db.js` configures Prisma's global `omit` so `phoneEncrypted`, the selfie/ID blob URLs, `idDocumentNumberEncrypted`, admin `passwordHash`, OTP `codeHash` and raw payment webhooks are never returned by a query unless the code explicitly opts in (`omit: { field: false }`) — the Postgres equivalent of Mongoose's `select: false`.
