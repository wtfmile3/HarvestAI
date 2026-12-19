/**
 * Simulated OTP service for AgriBulk demo mode.
 *
 * SECURITY NOTES (demo):
 * - The OTP is generated here and NEVER leaves this module.
 * - Only a non-reversible hash is kept, in memory only (never localStorage).
 * - OTPs expire after OTP_TTL_MS and allow OTP_MAX_ATTEMPTS guesses.
 * - Resends are rate-limited per phone number.
 * - In production this module would be replaced by a backend + SMS provider
 *   (MSG91/Twilio/etc.) that generates, hashes, stores and verifies OTPs
 *   server-side. See docs/AUTHENTICATION.md.
 */

const OTP_TTL_MS = 5 * 60 * 1000 // 5 minutes
const OTP_MAX_ATTEMPTS = 5
const RESEND_COOLDOWN_MS = 30 * 1000 // 30 seconds
const MAX_SENDS_PER_WINDOW = 3
const SEND_WINDOW_MS = 10 * 60 * 1000

interface OtpRecord {
  hash: string
  expiresAt: number
  attempts: number
}

interface SendRecord {
  count: number
  windowStart: number
  lastSentAt: number
}

// In-memory only — cleared on refresh, never persisted.
const otpStore = new Map<string, OtpRecord>()
const sendLog = new Map<string, SendRecord>()

function hash(code: string, phone: string): string {
  // Demo-grade hash. NOT cryptographic — production must use SHA-256 + salt server-side.
  let h = 0
  const s = `${phone}:${code}:agribulk`
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0
  }
  return `demo-${(h >>> 0).toString(16)}`
}

function generateCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000)) // 6 digits
}

export type SendResult = { ok: true; resendAfterSec: number } | { ok: false; error: string }

/** "Send" an OTP. In demo mode no SMS is actually dispatched. */
export function sendOtp(phone: string): SendResult {
  const now = Date.now()
  const log = sendLog.get(phone) ?? { count: 0, windowStart: now, lastSentAt: 0 }

  // resend cooldown
  const sinceLast = now - log.lastSentAt
  if (log.lastSentAt && sinceLast < RESEND_COOLDOWN_MS) {
    return { ok: false, error: `Please wait ${Math.ceil((RESEND_COOLDOWN_MS - sinceLast) / 1000)}s before resending.` }
  }
  // rate limit window
  if (now - log.windowStart > SEND_WINDOW_MS) {
    log.windowStart = now
    log.count = 0
  }
  if (log.count >= MAX_SENDS_PER_WINDOW) {
    return { ok: false, error: 'Too many OTP requests. Please try again later.' }
  }

  const code = generateCode()
  otpStore.set(phone, { hash: hash(code, phone), expiresAt: now + OTP_TTL_MS, attempts: 0 })
  sendLog.set(phone, { ...log, count: log.count + 1, lastSentAt: now })
  return { ok: true, resendAfterSec: RESEND_COOLDOWN_MS / 1000 }
}

export type VerifyResult = 'ok' | 'incorrect' | 'expired' | 'no_code' | 'too_many_attempts'

export function verifyOtp(phone: string, code: string): VerifyResult {
  const rec = otpStore.get(phone)
  if (!rec) return 'no_code'
  if (rec.attempts >= OTP_MAX_ATTEMPTS) return 'too_many_attempts'
  if (Date.now() > rec.expiresAt) return 'expired'
  if (rec.hash !== hash(code.trim(), phone)) {
    rec.attempts += 1
    otpStore.set(phone, rec)
    return rec.attempts >= OTP_MAX_ATTEMPTS ? 'too_many_attempts' : 'incorrect'
  }
  otpStore.delete(phone)
  return 'ok'
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  const last4 = digits.slice(-4)
  return `+91 ••••••${last4}`
}

/** Seconds remaining on the resend cooldown for a phone (0 = can resend). */
export function resendCooldownRemaining(phone: string): number {
  const log = sendLog.get(phone)
  if (!log?.lastSentAt) return 0
  const remaining = RESEND_COOLDOWN_MS - (Date.now() - log.lastSentAt)
  return Math.max(0, Math.ceil(remaining / 1000))
}
