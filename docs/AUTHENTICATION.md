# AgriBulk Authentication

## Current state

Phone authentication uses **Firebase Authentication (real SMS OTP)** via the
Firebase JS SDK (modular). Demo Login remains available for hackathon testing
without Firebase configuration.

### Architecture

| File | Role |
|------|------|
| `src/lib/firebase.ts` | Initializes Firebase app + Auth once; reads `VITE_FIREBASE_*` env vars; sets `browserLocalPersistence`; exports `firebaseConfigured` flag |
| `src/services/firebaseAuth.ts` | `sendPhoneOtp` (E.164 normalization + invisible reCAPTCHA + `signInWithPhoneNumber`), `confirmPhoneOtp` (`ConfirmationResult.confirm`), error mapping, in-memory pending session |
| `src/components/OtpVerify.tsx` | 6-digit OTP UI; masked phone; resend countdown; session-expired handling |
| `src/lib/otp.ts` | **Removed** — simulated OTP no longer exists |

### Security properties

- OTP codes are generated and verified **only by Firebase** — never by app code.
- No OTP, `ConfirmationResult`, or reCAPTCHA token is stored in
  localStorage/sessionStorage, URLs, logs, alerts, or the DOM.
- Phone travels login→OTP via React Router navigation **state** (memory only).
- Pending `ConfirmationResult` lives only in module memory — refresh loses it
  and the UI shows "verification session has expired" with a resend option.
- reCAPTCHA: invisible `RecaptchaVerifier`, singleton per session, cleared on
  success/error/unmount paths; never disabled.
- 30s resend cooldown in UI; Firebase enforces its own SMS quotas
  (`auth/too-many-requests`, `auth/quota-exceeded` mapped to friendly errors).
- Role resolution happens **after** Firebase verification by matching the
  verified phone against app user profiles — a farmer number cannot open the
  trader dashboard (mismatch signs out and shows an error).
- **Note:** role profiles are stored in localStorage (demo). Production needs
  Firestore/backend with security rules for real authorization.

### Demo Login

`/farmer/login` and `/trader/login` keep working without Firebase:
- Farmer: `9876543210`, `9876500001`
- Trader: `9000000001`, `9000000002` (→ business verification)

When Firebase env vars are missing, login pages show a clear configuration
warning and disable the SMS button; Demo Login stays enabled.

## Firebase Console setup (required for real SMS)

1. Go to https://console.firebase.google.com → **Create project** (e.g. `agribulk`).
2. Add a **Web app** → copy the config values.
3. **Authentication → Sign-in method → Phone** → Enable.
4. **Authentication → Settings → SMS region policy** → allow **India**.
5. **Authentication → Settings → Authorized domains** → add your deployed
   domain (e.g. `agribulk.web.app`, `agribulk.firebaseapp.com`). `localhost`
   is allowed by default for development.
6. **Billing**: Phone Auth SMS requires the Blaze (pay-as-you-go) plan —
   SMS segments are charged per message and quotas apply.
7. For testing without burning SMS quota: **Authentication → Sign-in method →
   Phone → Phone numbers for testing** → add fictional numbers like
   `+91 98765 43210` with a fixed 6-digit code (e.g. `123456`). Firebase will
   accept that code for those numbers **without sending SMS**. These are
   test-only — never shown in the UI.
8. Create `.env.local` from `.env.example` and paste the web app config:
   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
9. `npm run dev` — localhost works out of the box.
10. For real SMS on a real phone: deploy (`npm run build` → Firebase Hosting)
    and add the domain to Authorized domains, then test with a real number.

### Testing notes

- **localhost + fictional test numbers**: OTP screen appears, enter the
  configured test code — no SMS is sent. Do not claim real SMS delivery.
- **Real SMS** only works on authorized domains with billing enabled.
- reCAPTCHA may show a challenge on suspicious traffic; that is normal.

## Known limitations

- App user profiles (role, name, farm details) are localStorage-only — fine
  for demo; production needs Firestore + security rules.
- Firebase session persists via `browserLocalPersistence`; app session via
  localStorage store. `logout()` signs out of both.
- If Firebase config is absent the app still runs fully via Demo Login.
