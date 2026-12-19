import {
  Auth, ConfirmationResult, RecaptchaVerifier, User,
  signInWithPhoneNumber, onAuthStateChanged as fbOnAuthStateChanged, signOut as fbSignOut,
} from 'firebase/auth'
import { auth, firebaseConfigured } from '../lib/firebase'

/**
 * Firebase Phone Authentication service.
 *
 * Security rules enforced here:
 * - OTP codes are generated and verified ONLY by Firebase — never by this app.
 * - No OTP, ConfirmationResult or reCAPTCHA token is ever written to
 *   localStorage/sessionStorage, URLs, logs or the DOM.
 * - The pending ConfirmationResult lives only in this module's memory;
 *   a page refresh loses it and the user must request a new code.
 * - Phone numbers travel between login and OTP screens via React Router
 *   navigation state (memory), never via query params.
 */

export class AuthConfigError extends Error {
  constructor() { super('Firebase is not configured. Add VITE_FIREBASE_* env vars (see .env.example).') }
}

// ---- in-memory pending verification session (never persisted) ----
let pendingConfirmation: ConfirmationResult | null = null
let pendingPhone = ''
let pendingRole: 'farmer' | 'trader' | null = null
let verifier: RecaptchaVerifier | null = null

const RECAPTCHA_CONTAINER_ID = 'agribulk-recaptcha-container'

function ensureRecaptcha(authInstance: Auth): RecaptchaVerifier {
  if (verifier) return verifier
  let container = document.getElementById(RECAPTCHA_CONTAINER_ID)
  if (!container) {
    container = document.createElement('div')
    container.id = RECAPTCHA_CONTAINER_ID
    document.body.appendChild(container)
  }
  verifier = new RecaptchaVerifier(authInstance, container, { size: 'invisible' })
  return verifier
}

function resetRecaptcha() {
  try { verifier?.clear() } catch { /* already cleared */ }
  verifier = null
  document.getElementById(RECAPTCHA_CONTAINER_ID)?.remove()
}

/** Normalize an Indian 10-digit mobile to E.164 (+91…). */
export function normalizeIndianPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '')
  if (/^[6-9]\d{9}$/.test(digits)) return `+91${digits}`
  if (/^91[6-9]\d{9}$/.test(digits)) return `+${digits}`
  const e164 = raw.trim().replace(/[^\d+]/g, '')
  if (/^\+[1-9]\d{7,14}$/.test(e164)) return e164
  return null
}

export function maskPhone(e164orRaw: string): string {
  const digits = (e164orRaw ?? '').replace(/\D/g, '')
  const last4 = digits.slice(-4)
  return digits.length > 4 ? `+91 ••••••${last4}` : '••••••••••'
}

/** Step 1+2: request Firebase to send the SMS OTP. */
export async function sendPhoneOtp(phone: string, role: 'farmer' | 'trader'): Promise<void> {
  if (!firebaseConfigured || !auth) throw new AuthConfigError()
  const e164 = normalizeIndianPhone(phone)
  if (!e164) throw new Error('Please enter a valid 10-digit Indian mobile number.')

  clearPendingSession()
  resetRecaptcha()
  const v = ensureRecaptcha(auth)
  try {
    const confirmation = await signInWithPhoneNumber(auth, e164, v)
    pendingConfirmation = confirmation
    pendingPhone = e164
    pendingRole = role
  } catch (e) {
    resetRecaptcha() // allow retry with a fresh verifier
    throw mapFirebaseError(e)
  }
}

export function hasPendingSession(): boolean {
  return pendingConfirmation !== null
}

export function pendingSessionInfo(): { phone: string; role: 'farmer' | 'trader' } | null {
  return pendingConfirmation && pendingRole ? { phone: pendingPhone, role: pendingRole } : null
}

/** Step 3: verify the user-entered code with Firebase. */
export async function confirmPhoneOtp(code: string): Promise<User> {
  if (!pendingConfirmation) {
    throw new Error('SESSION_EXPIRED')
  }
  try {
    const cred = await pendingConfirmation.confirm(code.trim())
    pendingConfirmation = null
    return cred.user
  } catch (e) {
    throw mapFirebaseError(e)
  }
}

/** Clear any pending session (e.g. user goes back to login). */
export function clearPendingSession() {
  pendingConfirmation = null
  pendingPhone = ''
  pendingRole = null
  resetRecaptcha()
}

export async function firebaseSignOut() {
  if (auth) await fbSignOut(auth).catch(() => { /* ignore */ })
  clearPendingSession()
}

export function onAuthState(cb: (user: User | null) => void) {
  if (!auth) return () => {}
  return fbOnAuthStateChanged(auth, cb)
}

/** Map Firebase error codes to farmer-friendly messages. Never leak internals. */
export function mapFirebaseError(e: unknown): Error {
  const code = (e as { code?: string })?.code ?? ''
  const friendly: Record<string, string> = {
    'auth/invalid-phone-number': 'Please enter a valid mobile number.',
    'auth/invalid-verification-code': 'Incorrect verification code. Please try again.',
    'auth/code-expired': 'This verification code has expired. Request a new code.',
    'auth/too-many-requests': 'Too many attempts. Please wait a while and try again.',
    'auth/quota-exceeded': 'SMS quota exceeded. Please try again later.',
    'auth/captcha-check-failed': 'Security check failed. Please refresh and try again.',
    'auth/network-request-failed': 'Network error. Check your connection and try again.',
    'auth/app-not-authorized': 'This domain is not authorized for SMS login. Contact support.',
    'auth/missing-phone-number': 'Phone number is required.',
    'auth/operation-not-allowed': 'Phone sign-in is not enabled. Check Firebase Console settings.',
  }
  if (friendly[code]) return new Error(friendly[code])
  if (code === 'auth/invalid-verification-id' || code === 'auth/session-expired' || code === 'auth/user-disabled') {
    return new Error('Your verification session has expired. Please request a new code.')
  }
  return new Error('Something went wrong. Please try again.')
}
