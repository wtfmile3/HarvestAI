# AgriBulk Authentication

## Current state (hackathon demo)

Authentication is **simulated**. There is no backend and no SMS provider connected.

### OTP flow

- `src/lib/otp.ts` is a self-contained simulated OTP service.
- `sendOtp(phone)` generates a 6-digit code, stores only a demo hash **in memory** (never localStorage, never rendered, never logged), with:
  - 5-minute expiry
  - 5 max verification attempts per code
  - 30-second resend cooldown + rate limit (3 sends / 10 min per phone)
- `verifyOtp(phone, code)` returns `ok | incorrect | expired | no_code | too_many_attempts`.
- The OTP value is **never displayed anywhere** — not in UI, alerts, toasts, URLs, console logs, or storage.
- Phone numbers are masked as `+91 ••••••3210`.

### Demo login

Judges can bypass OTP entirely via the **Demo Login** buttons:
- Farmer: `/farmer/login` → demo accounts `9876543210`, `9876500001`
- Trader: `/trader/login` → demo accounts `9000000001`, `9000000002` (→ business verification)

A successful OTP verification for the demo farmer numbers also logs in as that farmer; any other verified phone proceeds to `/farmer/register` (phone prefilled from `sessionStorage`) or `/trader/verify`.

### OTP screen (`src/components/OtpVerify.tsx`)

- 6-digit input, auto-focus, auto-advance, backspace navigation, paste support, numeric keyboard
- Verify button disabled until 6 digits entered; loading state during verification
- Errors: incorrect / expired / no code / too many attempts
- Resend with 30s countdown, loading feedback, throttling
- Change mobile number / Back to login / Demo login links
- Success → "Mobile number verified successfully!" → role dashboard

## Production requirements (not implemented)

To go live, replace `src/lib/otp.ts` with a backend:

1. Backend generates OTP server-side; never returns it in API responses.
2. Store `SHA-256(phone + otp + salt)` server-side with expiry + attempt counter.
3. Send via SMS provider (MSG91, Twilio, etc.) — only claim "sent" after provider success.
4. Rate-limit send endpoint per phone/IP.
5. Frontend calls `POST /auth/otp/send` and `POST /auth/otp/verify`.

## Known demo limitations

- OTP codes cannot be retrieved by the user (by design) — real SMS needed for non-demo phones.
- OTP store is in-memory: refresh clears pending codes (a new code is auto-sent on OTP page mount).
- The demo hash is not cryptographic; fine for demo, must not ship to production.
