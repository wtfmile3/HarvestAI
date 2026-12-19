import React, { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Loader2, CheckCircle2, AlertTriangle } from 'lucide-react'
import { Btn, Card } from './ui'
import {
  confirmPhoneOtp, sendPhoneOtp, hasPendingSession, maskPhone,
  firebaseSignOut,
} from '../services/firebaseAuth'
import { firebaseConfigured } from '../lib/firebase'
import { useStore } from '../lib/store'

const LENGTH = 6
const RESEND_SECONDS = 30

interface NavState { phone?: string; e164?: string }

/**
 * Firebase Phone OTP verification screen.
 * The OTP is verified exclusively by Firebase — this component never sees it.
 * Phone + pending session live in memory (nav state + module), never in URLs/storage.
 */
export function OtpVerify({ role }: { role: 'farmer' | 'trader' }) {
  const nav = useNavigate()
  const loc = useLocation()
  const state = (loc.state ?? {}) as NavState
  const phone = state.phone ?? ''
  const { loginById, register, users } = useStore()

  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(''))
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [resendIn, setResendIn] = useState(RESEND_SECONDS)
  const [resending, setResending] = useState(false)
  const [sessionExpired, setSessionExpired] = useState(!hasPendingSession())
  const inputs = useRef<(HTMLInputElement | null)[]>([])

  const code = digits.join('')
  const complete = code.length === LENGTH && /^\d{6}$/.test(code)

  // countdown ticker
  useEffect(() => {
    if (resendIn <= 0) return
    const t = setTimeout(() => setResendIn(v => v - 1), 1000)
    return () => clearTimeout(t)
  }, [resendIn])

  const setDigit = (i: number, v: string) => {
    const d = v.replace(/\D/g, '')
    if (!d) return
    const next = [...digits]
    if (d.length > 1) {
      const chars = d.slice(0, LENGTH - i).split('')
      chars.forEach((c, k) => { next[i + k] = c })
      setDigits(next)
      inputs.current[Math.min(i + chars.length, LENGTH - 1)]?.focus()
      setError('')
      return
    }
    next[i] = d
    setDigits(next)
    setError('')
    if (i < LENGTH - 1) inputs.current[i + 1]?.focus()
  }

  const onKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      inputs.current[i - 1]?.focus()
      const next = [...digits]; next[i - 1] = ''; setDigits(next)
    }
  }

  const onPaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH)
    if (!text) return
    const next = Array(LENGTH).fill('')
    text.split('').forEach((c, i) => { next[i] = c })
    setDigits(next)
    setError('')
    inputs.current[Math.min(text.length, LENGTH - 1)]?.focus()
  }

  const afterVerified = async (firebasePhone?: string | null) => {
    // Firebase user is authenticated; resolve the AgriBulk app role.
    const phoneDigits = (firebasePhone ?? phone).replace(/\D/g, '')
    const digits10 = phoneDigits.slice(-10)
    const existing = users.find(u => u.phone.replace(/\D/g, '').slice(-10) === digits10)
    if (existing) {
      if (existing.role !== role) {
        await firebaseSignOut()
        setError(`This mobile number is registered as a ${existing.role === 'farmer' ? 'Farmer' : 'Trader'} account. Please use the correct login.`)
        setSuccess(false)
        return
      }
      loginById(existing.id)
      nav(role === 'farmer' ? '/farmer' : '/trader')
      return
    }
    // New user → role-specific registration flow.
    if (role === 'farmer') {
      sessionStorage.setItem('agribulk-pending-phone', digits10)
      nav('/farmer/register')
    } else {
      register({ name: 'New Trader', phone: digits10, role: 'trader' })
      nav('/trader/verify')
    }
  }

  const verify = async () => {
    if (!complete || loading) return
    setLoading(true)
    setError('')
    try {
      const fbUser = await confirmPhoneOtp(code)
      setSuccess(true)
      setInfo('Mobile number verified successfully!')
      setTimeout(() => { afterVerified(fbUser.phoneNumber) }, 900)
    } catch (e) {
      setLoading(false)
      const msg = e instanceof Error ? e.message : 'Something went wrong. Please try again.'
      if (msg === 'SESSION_EXPIRED') {
        setSessionExpired(true)
        setError('Your verification session has expired. Please request a new code.')
      } else {
        setError(msg)
        setDigits(Array(LENGTH).fill(''))
        inputs.current[0]?.focus()
      }
    }
  }

  const resend = async () => {
    if (resendIn > 0 || resending || !phone) return
    setResending(true)
    setError('')
    setInfo('')
    try {
      await sendPhoneOtp(phone, role)
      setInfo('A new verification code has been sent to your phone.')
      setSessionExpired(false)
      setResendIn(RESEND_SECONDS)
      setDigits(Array(LENGTH).fill(''))
      inputs.current[0]?.focus()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send a new code. Please try again.')
    } finally {
      setResending(false)
    }
  }

  if (!firebaseConfigured) {
    return (
      <Card className="p-6 text-center">
        <AlertTriangle size={40} className="text-amber-500 mx-auto" />
        <h3 className="font-bold text-lg mt-3">Firebase not configured</h3>
        <p className="text-sm text-muted mt-2">
          Phone verification requires Firebase environment variables. See <code>.env.example</code> and docs/AUTHENTICATION.md.
          Demo Login remains available on the login page.
        </p>
        <Btn variant="secondary" className="mt-4" onClick={() => nav(role === 'farmer' ? '/farmer/login' : '/trader/login')}>Back to Login</Btn>
      </Card>
    )
  }

  if (!phone) {
    return (
      <Card className="p-6 text-center">
        <AlertTriangle size={40} className="text-amber-500 mx-auto" />
        <h3 className="font-bold text-lg mt-3">Verification session expired</h3>
        <p className="text-sm text-muted mt-2">Please start again from the login page.</p>
        <Btn className="mt-4" onClick={() => nav(role === 'farmer' ? '/farmer/login' : '/trader/login')}>Back to Login</Btn>
      </Card>
    )
  }

  return (
    <div>
      <h2 className="text-3xl font-extrabold text-ink">Verify your mobile number</h2>
      <p className="text-muted mt-2">Enter the 6-digit code sent to your phone.</p>
      <div className="mt-3 inline-flex items-center gap-2 bg-light text-forest rounded-full px-4 py-1.5 text-sm font-bold">
        {maskPhone(phone)}
      </div>

      {sessionExpired && !success && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-4 py-3 text-sm font-semibold mt-4">
          Your verification session has expired. Please request a new code.
        </div>
      )}

      {success ? (
        <Card className="mt-6 p-6 text-center">
          <CheckCircle2 size={48} className="text-primary mx-auto" />
          <p className="font-bold text-lg mt-2 text-forest">{info}</p>
        </Card>
      ) : (
        <>
          <div className="flex gap-2 sm:gap-3 justify-center my-8" onPaste={onPaste}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={el => { inputs.current[i] = el }}
                value={d}
                onChange={e => setDigit(i, e.target.value)}
                onKeyDown={e => onKeyDown(i, e)}
                inputMode="numeric"
                autoComplete={i === 0 ? 'one-time-code' : 'off'}
                maxLength={LENGTH}
                disabled={sessionExpired}
                className={`w-11 h-14 sm:w-12 sm:h-16 text-center text-2xl font-extrabold rounded-xl border-2 bg-white focus:outline-none transition disabled:bg-black/5 disabled:text-muted ${
                  error ? 'border-red-400 focus:border-red-500' : 'border-black/15 focus:border-primary focus:ring-2 focus:ring-primary/30'
                }`}
              />
            ))}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm font-semibold text-center mb-4">
              {error}
            </div>
          )}
          {info && !error && (
            <div className="bg-light border border-green-200 text-forest rounded-xl px-4 py-3 text-sm font-semibold text-center mb-4">
              {info}
            </div>
          )}

          {!sessionExpired && (
            <Btn onClick={verify} disabled={!complete || loading} className="w-full !py-4 !text-lg">
              {loading ? <><Loader2 size={20} className="animate-spin" /> Verifying…</> : 'Verify & Continue'}
            </Btn>
          )}

          <div className="mt-5 text-center space-y-2">
            {resendIn > 0 ? (
              <p className="text-sm text-muted">Resend code in <b className="text-ink">{resendIn}s</b></p>
            ) : (
              <button onClick={resend} disabled={resending || !phone} className="text-sm font-bold text-primary hover:underline disabled:opacity-50">
                {resending ? 'Sending…' : 'Resend OTP'}
              </button>
            )}
            <div className="flex items-center justify-center gap-4 text-sm">
              <button onClick={() => nav(role === 'farmer' ? '/farmer/login' : '/trader/login', { state: null })} className="text-muted hover:text-ink font-semibold">
                Change mobile number
              </button>
              <span className="text-black/15">|</span>
              <button onClick={() => nav(role === 'farmer' ? '/farmer/login' : '/trader/login', { state: null })} className="text-muted hover:text-ink font-semibold">
                Back to Login
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
