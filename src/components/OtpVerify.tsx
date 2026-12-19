import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2, CheckCircle2, ArrowLeft } from 'lucide-react'
import { Btn, Card } from './ui'
import { sendOtp, verifyOtp, maskPhone, resendCooldownRemaining } from '../lib/otp'
import { useStore } from '../lib/store'

const LENGTH = 6

/**
 * Professional 6-digit OTP verification screen.
 * The actual code is never rendered — it lives only inside lib/otp.ts (memory).
 */
export function OtpVerify({ phone, role, title = 'Verify your mobile number' }: {
  phone: string
  role: 'farmer' | 'trader'
  title?: string
}) {
  const nav = useNavigate()
  const { loginDemo } = useStore()
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(''))
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [resendIn, setResendIn] = useState(() => resendCooldownRemaining(phone))
  const [resending, setResending] = useState(false)
  const inputs = useRef<(HTMLInputElement | null)[]>([])

  const code = digits.join('')
  const complete = code.length === LENGTH && /^\d{6}$/.test(code)

  // Ensure a code exists for this phone (silently respects cooldown/rate-limit).
  useEffect(() => {
    sendOtp(phone)
    inputs.current[0]?.focus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phone])

  // resend countdown ticker
  useEffect(() => {
    if (resendIn <= 0) return
    const t = setTimeout(() => setResendIn(resendCooldownRemaining(phone)), 1000)
    return () => clearTimeout(t)
  }, [resendIn, phone])

  const setDigit = (i: number, v: string) => {
    const d = v.replace(/\D/g, '')
    if (!d) return
    const next = [...digits]
    // allow paste of multiple digits into one box
    if (d.length > 1) {
      const chars = d.slice(0, LENGTH - i).split('')
      chars.forEach((c, k) => { next[i + k] = c })
      setDigits(next)
      const focusIdx = Math.min(i + chars.length, LENGTH - 1)
      inputs.current[focusIdx]?.focus()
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

  const verify = async () => {
    if (!complete || loading) return
    setLoading(true)
    setError('')
    // small artificial delay for realistic UX
    await new Promise(r => setTimeout(r, 500))
    const result = verifyOtp(phone, code)
    setLoading(false)
    if (result === 'ok') {
      setSuccess(true)
      setInfo('Mobile number verified successfully!')
      setTimeout(() => {
        if (role === 'farmer') {
          const demoFarmer = ['9876543210', '9876500001'].includes(phone)
          if (demoFarmer) { loginDemo('farmer'); nav('/farmer') }
          else { sessionStorage.setItem('agribulk-pending-phone', phone); nav('/farmer/register') }
        } else {
          loginDemo('trader')
          nav('/trader/verify')
        }
      }, 900)
    } else {
      const messages: Record<string, string> = {
        incorrect: 'Incorrect verification code. Please try again.',
        expired: 'This verification code has expired. Request a new code.',
        no_code: 'No verification code found. Please request a new code.',
        too_many_attempts: 'Too many incorrect attempts. Please request a new code.',
      }
      setError(messages[result])
      setDigits(Array(LENGTH).fill(''))
      inputs.current[0]?.focus()
    }
  }

  const resend = async () => {
    if (resendIn > 0 || resending) return
    setResending(true)
    setError('')
    const r = sendOtp(phone)
    await new Promise(res => setTimeout(res, 400))
    setResending(false)
    if (r.ok) {
      setInfo('A new verification code has been sent.')
      setResendIn(r.resendAfterSec)
    } else {
      setError(r.error)
      setResendIn(resendCooldownRemaining(phone))
    }
  }

  return (
    <div>
      <h2 className="text-3xl font-extrabold text-ink">{title}</h2>
      <p className="text-muted mt-2">
        Enter the 6-digit verification code sent to your registered mobile number.
      </p>
      <div className="mt-3 inline-flex items-center gap-2 bg-light text-forest rounded-full px-4 py-1.5 text-sm font-bold">
        {maskPhone(phone)}
      </div>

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
                className={`w-11 h-14 sm:w-12 sm:h-16 text-center text-2xl font-extrabold rounded-xl border-2 bg-white focus:outline-none transition ${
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

          <Btn onClick={verify} disabled={!complete || loading} className="w-full !py-4 !text-lg">
            {loading ? <><Loader2 size={20} className="animate-spin" /> Verifying…</> : 'Verify & Continue'}
          </Btn>

          <div className="mt-5 text-center space-y-2">
            {resendIn > 0 ? (
              <p className="text-sm text-muted">Resend code in <b className="text-ink">{resendIn}s</b></p>
            ) : (
              <button onClick={resend} disabled={resending} className="text-sm font-bold text-primary hover:underline disabled:opacity-50">
                {resending ? 'Sending…' : 'Resend OTP'}
              </button>
            )}
            <div className="flex items-center justify-center gap-4 text-sm">
              <button onClick={() => nav(role === 'farmer' ? '/farmer/login' : '/trader/login')} className="text-muted hover:text-ink font-semibold inline-flex items-center gap-1">
                <ArrowLeft size={14} /> Change mobile number
              </button>
              <span className="text-black/15">|</span>
              <button onClick={() => nav(role === 'farmer' ? '/farmer/login' : '/trader/login')} className="text-muted hover:text-ink font-semibold">
                Back to Login
              </button>
            </div>
            <p className="text-xs text-muted pt-1">
              {role === 'farmer' ? 'Want instant access? ' : ''}
              {role === 'farmer' && (
                <button className="text-primary font-bold" onClick={() => { loginDemo('farmer'); nav('/farmer') }}>Use Demo Login →</button>
              )}
            </p>
          </div>
        </>
      )}
    </div>
  )
}
