import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ShieldCheck, Store, Tractor } from 'lucide-react'
import { AuthShell } from '../components/Layout'
import { Btn, Field, inputCls, Badge } from '../components/ui'
import { useStore } from '../lib/store'
import { LANGUAGES } from '../lib/i18n'
import { Lang } from '../lib/types'

/* ============ 06. Farmer Login ============ */
export function FarmerLogin() {
  const { loginDemo, register, currentUser } = useStore()
  const nav = useNavigate()
  const [phone, setPhone] = useState('')
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [otp, setOtp] = useState('')
  const [sentOtp, setSentOtp] = useState('')
  const [name, setName] = useState('')
  const [isNew, setIsNew] = useState(false)

  React.useEffect(() => {
    if (currentUser?.role === 'farmer') nav('/farmer')
    else if (currentUser?.role === 'trader') nav('/trader')
  }, [currentUser])

  const sendOtp = () => {
    if (!/^\d{10}$/.test(phone)) return alert('Enter a valid 10-digit phone number')
    const code = String(Math.floor(1000 + Math.random() * 9000))
    setSentOtp(code)
    setStep('otp')
    setIsNew(!useStorePhoneExists(phone))
  }

  const verify = () => {
    if (otp !== sentOtp) return alert('Incorrect OTP. Try again.')
    if (isNew) {
      if (!name.trim()) return alert('Please enter your name')
      register({ name: name.trim(), phone, role: 'farmer' })
    } else {
      loginDemo('farmer') // demo login for known farmer number
    }
    nav('/farmer')
  }

  return (
    <AuthShell title="Farmer Login" subtitle="Log in or create your farmer account">
      {step === 'phone' ? (
        <div className="space-y-4">
          <Field label="Phone number" hint="We will send a one-time password (OTP)">
            <input className={inputCls} inputMode="numeric" maxLength={10} placeholder="98765 43210" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, ''))} />
          </Field>
          <Btn onClick={sendOtp} className="w-full !py-4">Send OTP</Btn>
          <div className="relative my-2"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-black/10" /></div><div className="relative text-center text-xs text-muted bg-bg px-2">or</div></div>
          <Btn variant="secondary" className="w-full !py-4" onClick={() => { loginDemo('farmer'); nav('/farmer') }}>
            <Tractor size={18} /> Demo Login (Farmer)
          </Btn>
          <p className="text-xs text-muted text-center">Demo farmer: 9876543210 — instant access, no OTP needed</p>
          <p className="text-sm text-center text-muted">Trader? <Link to="/trader/login" className="text-primary font-bold">Trader login</Link></p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800">
            Demo mode: your OTP is <b>{sentOtp}</b> {isNew && '(new account — we will ask your name next)'}
          </div>
          {isNew && (
            <Field label="Your name"><input className={inputCls} value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ramesh Kumar" /></Field>
          )}
          <Field label="Enter OTP"><input className={inputCls} inputMode="numeric" maxLength={4} placeholder="••••" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ''))} /></Field>
          <Btn onClick={verify} className="w-full !py-4">Verify & Continue</Btn>
          <Btn variant="ghost" className="w-full" onClick={() => setStep('phone')}>Change number</Btn>
        </div>
      )}
    </AuthShell>
  )
}

function useStorePhoneExists(phone: string) {
  // simple check against seeded demo farmer phones
  return phone === '9876543210' || phone === '9876500001'
}

/* ============ 07. Farmer OTP Verification ============ */
export function FarmerOtp() {
  const [otp, setOtp] = useState(['', '', '', ''])
  const nav = useNavigate()
  const setOtpDigit = (i: number, v: string) => {
    const d = v.replace(/\D/g, '').slice(-1)
    const next = [...otp]; next[i] = d; setOtp(next)
    if (d && i < 3) {
      const el = document.getElementById(`otp-${i + 1}`) as HTMLInputElement
      el?.focus()
    }
  }
  return (
    <AuthShell title="Verify OTP" subtitle="Enter the 4-digit code sent to your phone">
      <div className="flex gap-3 justify-center my-6">
        {otp.map((d, i) => (
          <input key={i} id={`otp-${i}`} value={d} onChange={e => setOtpDigit(i, e.target.value)}
            className="w-16 h-16 text-center text-2xl font-bold rounded-xl border-2 border-black/15 focus:border-primary focus:outline-none" inputMode="numeric" maxLength={1} />
        ))}
      </div>
      <Btn className="w-full !py-4" onClick={() => nav('/farmer/register')}>Verify</Btn>
      <p className="text-sm text-center text-muted mt-4">Didn't get it? <button className="text-primary font-bold">Resend OTP</button></p>
      <Link to="/farmer/login" className="flex items-center justify-center gap-1 text-sm text-muted mt-2"><ArrowLeft size={14} /> Back to login</Link>
    </AuthShell>
  )
}

/* ============ 08. Farmer Registration ============ */
export function FarmerRegister() {
  const { register, loginDemo } = useStore()
  const nav = useNavigate()
  const [f, setF] = useState({ name: '', phone: '', village: '', district: '', language: 'en' as Lang })
  return (
    <AuthShell title="Create Farmer Account" subtitle="Tell us about yourself — takes less than a minute">
      <div className="space-y-4">
        <Field label="Full name"><input className={inputCls} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="e.g. Suresh Patil" /></Field>
        <Field label="Phone number"><input className={inputCls} inputMode="numeric" maxLength={10} value={f.phone} onChange={e => setF({ ...f, phone: e.target.value.replace(/\D/g, '') })} /></Field>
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
  const [otpSent, setOtpSent] = useState(false)
  React.useEffect(() => {
    if (currentUser?.role === 'trader') nav('/trader')
    else if (currentUser?.role === 'farmer') nav('/farmer')
  }, [currentUser])
  return (
    <AuthShell title="Trader Login" subtitle="Log in to the AgriBulk wholesale marketplace">
      <div className="space-y-4">
        <Field label="Business phone number">
          <input className={inputCls} inputMode="numeric" maxLength={10} placeholder="90000 00001" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, ''))} />
        </Field>
        <Btn className="w-full !py-4" onClick={() => {
          if (phone.length !== 10) return alert('Enter a valid 10-digit number')
          setOtpSent(true)
        }}>Send OTP</Btn>
        {otpSent && (
          <div className="bg-light border border-green-200 rounded-xl p-4 text-sm text-forest">
            <Badge color="green">Demo</Badge>
            <p className="mt-2">Demo mode: OTP verification simulated. Continue to business verification.</p>
            <Btn className="w-full mt-3" onClick={() => nav('/trader/verify')}>Continue to Verification</Btn>
          </div>
        )}
        <div className="relative my-2"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-black/10" /></div><div className="relative text-center text-xs text-muted bg-bg px-2">or</div></div>
        <Btn variant="secondary" className="w-full !py-4" onClick={() => { loginDemo('trader'); nav('/trader/verify') }}>
          <Store size={18} /> Demo Login (Trader)
        </Btn>
        <p className="text-xs text-muted text-center">Demo trader: 9000000001 — goes straight to business verification</p>
        <p className="text-sm text-center text-muted">Farmer? <Link to="/farmer/login" className="text-primary font-bold">Farmer login</Link></p>
      </div>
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
