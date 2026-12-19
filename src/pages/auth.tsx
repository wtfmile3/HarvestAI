import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShieldCheck, Store, Tractor, AlertTriangle, Loader2 } from 'lucide-react'
import { AuthShell } from '../components/Layout'
import { Btn, Field, inputCls, Badge } from '../components/ui'
import { OtpVerify } from '../components/OtpVerify'
import { useStore } from '../lib/store'
import { sendPhoneOtp, maskPhone } from '../services/firebaseAuth'
import { firebaseConfigured } from '../lib/firebase'
import { LANGUAGES } from '../lib/i18n'
import { Lang } from '../lib/types'

function ConfigWarning() {
  if (firebaseConfigured) return null
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800 flex gap-2 items-start">
      <AlertTriangle size={18} className="shrink-0 mt-0.5" />
      <span>Firebase is not configured — SMS verification is unavailable. Add <code>VITE_FIREBASE_*</code> env vars (see <code>.env.example</code>). Demo Login still works.</span>
    </div>
  )
}

/* ============ 06. Farmer Login ============ */
export function FarmerLogin() {
  const { loginDemo, currentUser } = useStore()
  const nav = useNavigate()
  const [phone, setPhone] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  React.useEffect(() => {
    if (currentUser?.role === 'farmer') nav('/farmer')
    else if (currentUser?.role === 'trader') nav('/trader')
  }, [currentUser])

  const sendCode = async () => {
    if (!/^\d{10}$/.test(phone)) { setError('Enter a valid 10-digit phone number'); return }
    setSending(true); setError('')
    try {
      await sendPhoneOtp(phone, 'farmer')
      nav('/farmer/otp', { state: { phone } })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send verification code.')
    } finally {
      setSending(false)
    }
  }

  return (
    <AuthShell title="Farmer Login" subtitle="Log in or create your farmer account">
      <div className="space-y-4">
        <ConfigWarning />
        <Field label="Phone number" hint="We will send a one-time verification code on WhatsApp/SMS">
          <input className={inputCls} inputMode="numeric" maxLength={10} placeholder="98765 43210" value={phone} onChange={e => { setPhone(e.target.value.replace(/\D/g, '')); setError('') }} />
        </Field>
        {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm font-semibold">{error}</div>}
        <Btn onClick={sendCode} disabled={sending || !firebaseConfigured} className="w-full !py-4">
          {sending ? <><Loader2 size={20} className="animate-spin" /> Sending code…</> : 'Send Verification Code'}
        </Btn>
        <div className="relative my-2"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-black/10" /></div><div className="relative text-center text-xs text-muted bg-bg px-2">or</div></div>
        <Btn variant="secondary" className="w-full !py-4" onClick={() => { loginDemo('farmer'); nav('/farmer') }}>
          <Tractor size={18} /> Demo Login (Farmer)
        </Btn>
        <p className="text-xs text-muted text-center">Demo farmer: {maskPhone('9876543210')} — instant access, no OTP needed</p>
        <p className="text-sm text-center text-muted">Trader? <Link to="/trader/login" className="text-primary font-bold">Trader login</Link></p>
      </div>
    </AuthShell>
  )
}

/* ============ 07. Farmer OTP Verification (Firebase) ============ */
export function FarmerOtp() {
  return (
    <AuthShell title="Verify your mobile number" subtitle="Farmer sign-in">
      <OtpVerify role="farmer" />
    </AuthShell>
  )
}

/* ============ 08. Farmer Registration ============ */
export function FarmerRegister() {
  const { register, loginDemo } = useStore()
  const nav = useNavigate()
  const pendingPhone = sessionStorage.getItem('agribulk-pending-phone') ?? ''
  const [f, setF] = useState({ name: '', phone: pendingPhone, village: '', district: '', language: 'en' as Lang })
  return (
    <AuthShell title="Create Farmer Account" subtitle="Tell us about yourself — takes less than a minute">
      <div className="space-y-4">
        <Field label="Full name"><input className={inputCls} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="e.g. Suresh Patil" /></Field>
        <Field label="Phone number" hint={pendingPhone ? 'Verified mobile number' : undefined}>
          <input className={inputCls} inputMode="numeric" maxLength={10} value={f.phone} disabled={!!pendingPhone} onChange={e => setF({ ...f, phone: e.target.value.replace(/\D/g, '') })} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Village"><input className={inputCls} value={f.village} onChange={e => setF({ ...f, village: e.target.value })} /></Field>
          <Field label="District"><input className={inputCls} value={f.district} onChange={e => setF({ ...f, district: e.target.value })} /></Field>
        </div>
        <Field label="Preferred language">
          <select className={inputCls} value={f.language} onChange={e => setF({ ...f, language: e.target.value as Lang })}>
            {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.native}</option>)}
          </select>
        </Field>
        <Btn className="w-full !py-4" onClick={() => {
          if (!f.name || f.phone.length !== 10) return alert('Please fill name and a valid 10-digit phone')
          register({ name: f.name, phone: f.phone, role: 'farmer', village: f.village, district: f.district, language: f.language })
          sessionStorage.removeItem('agribulk-pending-phone')
          nav('/farmer')
        }}>Register & Start Selling</Btn>
        <Btn variant="secondary" className="w-full !py-4" onClick={() => { loginDemo('farmer'); nav('/farmer') }}>
          <Tractor size={18} /> Skip — use Demo Farmer account
        </Btn>
      </div>
    </AuthShell>
  )
}

/* ============ 09. Trader Login ============ */
export function TraderLogin() {
  const { loginDemo, currentUser } = useStore()
  const nav = useNavigate()
  const [phone, setPhone] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  React.useEffect(() => {
    if (currentUser?.role === 'trader') nav('/trader')
    else if (currentUser?.role === 'farmer') nav('/farmer')
  }, [currentUser])
  return (
    <AuthShell title="Trader Login" subtitle="Log in to the AgriBulk wholesale marketplace">
      <div className="space-y-4">
        <ConfigWarning />
        <Field label="Business phone number">
          <input className={inputCls} inputMode="numeric" maxLength={10} placeholder="90000 00001" value={phone} onChange={e => { setPhone(e.target.value.replace(/\D/g, '')); setError('') }} />
        </Field>
        {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm font-semibold">{error}</div>}
        <Btn className="w-full !py-4" disabled={sending || !firebaseConfigured} onClick={async () => {
          if (phone.length !== 10) { setError('Enter a valid 10-digit number'); return }
          setSending(true); setError('')
          try {
            await sendPhoneOtp(phone, 'trader')
            nav('/trader/otp', { state: { phone } })
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Could not send verification code.')
          } finally {
            setSending(false)
          }
        }}>{sending ? <><Loader2 size={20} className="animate-spin" /> Sending code…</> : 'Send Verification Code'}</Btn>
        <div className="relative my-2"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-black/10" /></div><div className="relative text-center text-xs text-muted bg-bg px-2">or</div></div>
        <Btn variant="secondary" className="w-full !py-4" onClick={() => { loginDemo('trader'); nav('/trader/verify') }}>
          <Store size={18} /> Demo Login (Trader)
        </Btn>
        <p className="text-xs text-muted text-center">Demo trader: {maskPhone('9000000001')} — goes straight to business verification</p>
        <p className="text-sm text-center text-muted">Farmer? <Link to="/farmer/login" className="text-primary font-bold">Farmer login</Link></p>
      </div>
    </AuthShell>
  )
}

/* ============ Trader OTP Verification (Firebase) ============ */
export function TraderOtp() {
  return (
    <AuthShell title="Verify your mobile number" subtitle="Trader sign-in">
      <OtpVerify role="trader" />
    </AuthShell>
  )
}

/* ============ 10. Trader Business Verification ============ */
export function TraderVerify() {
  const { currentUser, updateProfile, loginDemo } = useStore()
  const nav = useNavigate()
  const [f, setF] = useState({ businessName: currentUser?.businessName ?? '', pan: '', address: '', city: '', state: 'West Bengal', pincode: '' })
  const [submitted, setSubmitted] = useState(false)
  const [verified, setVerified] = useState(!!currentUser?.verified)

  React.useEffect(() => {
    if (!currentUser) { loginDemo('trader') }
  }, [])

  return (
    <AuthShell title="Business Verification" subtitle="Verify your trading business to unlock wholesale buying">
      {verified ? (
        <div className="space-y-4">
          <div className="bg-light border border-green-300 rounded-2xl p-6 text-center">
            <ShieldCheck size={48} className="text-primary mx-auto" />
            <h3 className="font-extrabold text-xl mt-3 text-forest">Business Verified</h3>
            <p className="text-muted text-sm mt-1">{currentUser?.businessName} is verified. You can now browse and buy lots.</p>
          </div>
          <Btn className="w-full !py-4" onClick={() => nav('/trader')}>Go to Dashboard</Btn>
        </div>
      ) : submitted ? (
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center">
            <Badge color="amber">Pending</Badge>
            <h3 className="font-extrabold text-xl mt-3">Verification under review</h3>
            <p className="text-muted text-sm mt-1">We will review {f.businessName}'s documents. This usually takes 1–2 business days.</p>
          </div>
          <Btn variant="secondary" className="w-full !py-4" onClick={() => { setVerified(true); nav('/trader') }}>Simulate approval (demo)</Btn>
        </div>
      ) : (
        <div className="space-y-4">
          <Field label="Business / firm name"><input className={inputCls} value={f.businessName} onChange={e => setF({ ...f, businessName: e.target.value })} placeholder="e.g. Sharma Wholesale Traders" /></Field>
          <Field label="PAN or GST number" hint="For business verification"><input className={inputCls} value={f.pan} onChange={e => setF({ ...f, pan: e.target.value.toUpperCase() })} placeholder="ABCDE1234F" /></Field>
          <Field label="Business address"><input className={inputCls} value={f.address} onChange={e => setF({ ...f, address: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="City"><input className={inputCls} value={f.city} onChange={e => setF({ ...f, city: e.target.value })} /></Field>
            <Field label="Pincode"><input className={inputCls} inputMode="numeric" maxLength={6} value={f.pincode} onChange={e => setF({ ...f, pincode: e.target.value.replace(/\D/g, '') })} /></Field>
          </div>
          <Btn className="w-full !py-4" onClick={() => {
            if (!f.businessName || f.pan.length < 8 || !f.city || f.pincode.length !== 6) {
              return alert('Please fill business name, PAN/GST, city and 6-digit pincode')
            }
            updateProfile({ businessName: f.businessName, district: f.city, verified: false })
            setSubmitted(true)
          }}>Submit for Verification</Btn>
          <p className="text-xs text-muted text-center">Demo mode — no documents are actually verified.</p>
        </div>
      )}
    </AuthShell>
  )
}
