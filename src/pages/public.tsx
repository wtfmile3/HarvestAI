import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Tractor, Store, ArrowRight, CheckCircle2, Truck, ShieldCheck, IndianRupee,
  Phone, Mail, MapPin, Send, HelpCircle, ChevronDown, Sprout,
} from 'lucide-react'
import { PublicNav, PublicFooter } from '../components/Layout'
import { Btn, Card, PageHeader, Field, inputCls } from '../components/ui'
import { inr } from '../lib/currency'
import { fmtWeight } from '../lib/weight'

/* ============ 01. Landing ============ */
export function Landing() {
  const steps = [
    { icon: <Tractor size={28} />, title: 'Farmers list produce', desc: 'Publish weight, grade, photos and your asking price per kg.' },
    { icon: <Store size={28} />, title: 'Traders discover lots', desc: 'Wholesale buyers search, filter and compare complete lots.' },
    { icon: <Truck size={28} />, title: 'Deal & deliver', desc: 'Full-lot purchase only. Offers, orders and delivery in one place.' },
  ]
  return (
    <div className="min-h-screen bg-bg">
      <PublicNav />
      {/* hero */}
      <section className="bg-forest text-white">
        <div className="max-w-7xl mx-auto px-4 py-20 md:py-28 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-sm font-semibold mb-6">
              <Sprout size={16} /> India's wholesale farm marketplace
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
              Sell harvest lots.<br />Buy at farm-gate prices.
            </h1>
            <p className="text-green-200 text-lg mt-5 max-w-lg">
              AgriBulk connects farmers directly with wholesalers and traders. No middlemen. Full lot purchases. Transparent INR pricing.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Btn to="/select-role" className="!bg-fresh !text-forest hover:!bg-green-300 !px-8 !py-4 !text-lg">Start Selling</Btn>
              <Btn to="/select-role" variant="outline" className="!border-white !text-white hover:!bg-white/10 !px-8 !py-4 !text-lg">Start Buying</Btn>
            </div>
            <p className="text-green-300/70 text-sm mt-4">Demo accounts available — no signup needed to explore.</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { v: 'Vegetables', d: 'Tomatoes, onions, potatoes & more' },
              { v: 'Fruits', d: 'Seasonal wholesale lots' },
              { v: 'Grains', d: 'Rice, wheat & pulses' },
              { v: 'Full lots', d: '100% of each listing only' },
            ].map(x => (
              <Card key={x.v} className="!bg-white/10 !border-white/10 backdrop-blur p-5">
                <div className="font-bold text-lg">{x.v}</div>
                <div className="text-green-200 text-sm mt-1">{x.d}</div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* how it works strip */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-extrabold text-center text-ink">How AgriBulk works</h2>
        <div className="grid md:grid-cols-3 gap-6 mt-10">
          {steps.map((s, i) => (
            <Card key={s.title} className="p-6 text-center">
              <div className="bg-light text-primary rounded-2xl w-14 h-14 mx-auto flex items-center justify-center mb-4">{s.icon}</div>
              <div className="text-xs font-bold text-muted uppercase">Step {i + 1}</div>
              <h3 className="font-bold text-lg mt-1">{s.title}</h3>
              <p className="text-muted text-sm mt-2">{s.desc}</p>
            </Card>
          ))}
        </div>
        <div className="text-center mt-8">
          <Btn to="/how-it-works" variant="secondary">See detailed steps <ArrowRight size={18} /></Btn>
        </div>
      </section>

      {/* stats */}
      <section className="bg-white border-y border-black/5">
        <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            ['0%', 'Commission for farmers'],
            ['100%', 'Lot purchase — no partial orders'],
            ['7', 'Indian languages supported'],
            ['INR', 'Transparent per-kg pricing'],
          ].map(([v, l]) => (
            <div key={l}><div className="text-3xl md:text-4xl font-extrabold text-primary">{v}</div><div className="text-muted text-sm mt-1">{l}</div></div>
          ))}
        </div>
      </section>

      {/* categories */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-extrabold text-center">What farmers sell</h2>
        <div className="grid md:grid-cols-3 gap-6 mt-10">
          {[
            { name: 'Vegetables', items: 'Tomatoes, onions, potatoes, chillies, leafy greens', icon: '🥬' },
            { name: 'Fruits', items: 'Mangoes, bananas, citrus, seasonal fruits', icon: '🍎' },
            { name: 'Grains', items: 'Rice, wheat, pulses, maize', icon: '🌾' },
          ].map(c => (
            <Card key={c.name} className="p-6">
              <div className="text-4xl mb-3">{c.icon}</div>
              <h3 className="font-bold text-lg">{c.name}</h3>
              <p className="text-muted text-sm mt-1">{c.items}</p>
            </Card>
          ))}
        </div>
        <div className="mt-10 rounded-2xl bg-light border border-green-200 p-6 flex items-start gap-4">
          <ShieldCheck className="text-primary shrink-0 mt-1" size={28} />
          <div>
            <div className="font-bold text-forest">Full-lot purchase rule</div>
            <p className="text-sm text-muted mt-1">Every listing is one indivisible lot. Traders buy 100% of the listed weight — e.g. 2,000 kg of tomatoes at ₹25/kg = ₹50,000. No partial quantities.</p>
          </div>
        </div>
      </section>
      <PublicFooter />
    </div>
  )
}

/* ============ 02. About ============ */
export function About() {
  return (
    <div className="min-h-screen bg-bg">
      <PublicNav />
      <main className="max-w-4xl mx-auto px-4 py-12">
        <PageHeader title="About AgriBulk" subtitle="Farm-to-wholesale, without the middlemen" />
        <div className="space-y-6">
          <Card className="p-6"><h3 className="font-bold text-lg mb-2">Our mission</h3>
            <p className="text-muted leading-relaxed">AgriBulk is a B2B wholesale agricultural marketplace built to connect farmers directly with wholesalers and traders. Farmers often lose value through layers of intermediaries; AgriBulk lets them publish produce lots with transparent per-kg pricing and receive offers directly from verified buyers.</p></Card>
          <Card className="p-6"><h3 className="font-bold text-lg mb-2">How we are different</h3>
            <ul className="space-y-2 text-muted">
              <li className="flex gap-2"><CheckCircle2 size={18} className="text-primary shrink-0 mt-0.5" /> Farmers set their own asking price per kg</li>
              <li className="flex gap-2"><CheckCircle2 size={18} className="text-primary shrink-0 mt-0.5" /> Traders see complete lot value upfront — no hidden quantities</li>
              <li className="flex gap-2"><CheckCircle2 size={18} className="text-primary shrink-0 mt-0.5" /> 100% lot purchase rule keeps wholesale simple and fair</li>
              <li className="flex gap-2"><CheckCircle2 size={18} className="text-primary shrink-0 mt-0.5" /> Farmer app designed for low digital literacy, in 7 Indian languages</li>
            </ul></Card>
          <Card className="p-6"><h3 className="font-bold text-lg mb-2">The team</h3>
            <p className="text-muted">AgriBulk is a hackathon project demonstrating how a focused two-sided marketplace can digitize India's agricultural wholesale trade.</p></Card>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}

/* ============ 03. How It Works ============ */
export function HowItWorks() {
  const farmerSteps = [
    'Register with your phone number and verify OTP',
    'Tap "Sell Your Produce" and choose a category',
    'Pick the product, add a photo, enter weight (kg / quintal / tonne)',
    'Set your price per kg — we show the total lot value',
    'Add harvest date, grade and farm location',
    'Review and publish — buyers can now see your lot',
  ]
  const traderSteps = [
    'Register your trading business and complete verification',
    'Browse the wholesale marketplace or search products',
    'Filter by category, grade and location',
    'View complete lot details — weight, rate, lot value',
    'Add full lots to cart (partial purchase not possible)',
    'Checkout, choose delivery address and pay (simulated in demo)',
    'Track orders and coordinate delivery with farmers',
  ]
  return (
    <div className="min-h-screen bg-bg">
      <PublicNav />
      <main className="max-w-5xl mx-auto px-4 py-12">
        <PageHeader title="How AgriBulk works" subtitle="Simple steps for farmers and traders" />
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-4"><Tractor className="text-primary" size={28} /><h3 className="font-extrabold text-xl">For Farmers</h3></div>
            <ol className="space-y-3">
              {farmerSteps.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span className="bg-primary text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-bold shrink-0">{i + 1}</span>
                  <span className="text-muted text-sm pt-1">{s}</span>
                </li>
              ))}
            </ol>
          </Card>
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-4"><Store className="text-primary" size={28} /><h3 className="font-extrabold text-xl">For Traders</h3></div>
            <ol className="space-y-3">
              {traderSteps.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span className="bg-primary text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-bold shrink-0">{i + 1}</span>
                  <span className="text-muted text-sm pt-1">{s}</span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
        <Card className="p-6 mt-6 bg-light !border-green-200">
          <h3 className="font-bold mb-2 flex items-center gap-2"><IndianRupee size={20} className="text-primary" /> Pricing example</h3>
          <p className="text-muted text-sm">2,000 kg of tomatoes at ₹25/kg = <b className="text-ink">{inr(50000)}</b> complete lot value. Trader pays the full lot — quantity cannot be split.</p>
        </Card>
      </main>
      <PublicFooter />
    </div>
  )
}

/* ============ 04. Contact & Help ============ */
export function Contact() {
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', message: '' })
  const faqs = [
    { q: 'Is there any commission for farmers?', a: 'No. Farmers keep the full agreed price. AgriBulk currently charges no commission in the demo.' },
    { q: 'Can I buy only part of a lot?', a: 'No. AgriBulk is designed for wholesale — each listing must be purchased 100%.' },
    { q: 'How do payments work?', a: 'The demo uses simulated payments. In production, UPI/bank transfer settlement would be handled by a payment gateway.' },
    { q: 'Which languages does the farmer app support?', a: 'English, Tamil, Hindi, Telugu, Kannada, Malayalam and Bengali.' },
  ]
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="min-h-screen bg-bg">
      <PublicNav />
      <main className="max-w-5xl mx-auto px-4 py-12">
        <PageHeader title="Contact & Help" subtitle="We're here to help farmers and traders" />
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="font-bold text-lg mb-4">Send us a message</h3>
            {sent ? (
              <div className="bg-light text-forest rounded-xl p-4 font-semibold flex items-center gap-2"><CheckCircle2 size={20} /> Message sent! We will reply soon.</div>
            ) : (
              <form className="space-y-4" onSubmit={e => { e.preventDefault(); setSent(true) }}>
                <Field label="Your name"><input className={inputCls} required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></Field>
                <Field label="Phone"><input className={inputCls} required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></Field>
                <Field label="Message"><textarea className={inputCls} rows={4} required value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></Field>
                <Btn type="submit"><Send size={18} /> Send message</Btn>
              </form>
            )}
          </Card>
          <div className="space-y-4">
            <Card className="p-5 flex items-center gap-4"><Phone className="text-primary" size={24} /><div><div className="font-bold">Phone</div><div className="text-muted text-sm">1800-AGRI-BULK (toll free)</div></div></Card>
            <Card className="p-5 flex items-center gap-4"><Mail className="text-primary" size={24} /><div><div className="font-bold">Email</div><div className="text-muted text-sm">support@agribulk.in</div></div></Card>
            <Card className="p-5 flex items-center gap-4"><MapPin className="text-primary" size={24} /><div><div className="font-bold">Office</div><div className="text-muted text-sm">Kolkata, West Bengal, India</div></div></Card>
            <Card className="p-5">
              <h3 className="font-bold flex items-center gap-2 mb-3"><HelpCircle size={20} className="text-primary" /> Help & FAQ</h3>
              <div className="space-y-2">
                {faqs.map((f, i) => (
                  <div key={i} className="border border-black/10 rounded-xl overflow-hidden">
                    <button className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-left" onClick={() => setOpen(open === i ? null : i)}>
                      {f.q}<ChevronDown size={16} className={`transition ${open === i ? 'rotate-180' : ''}`} />
                    </button>
                    {open === i && <div className="px-4 pb-3 text-sm text-muted">{f.a}</div>}
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}

/* ============ 05. Role Selection ============ */
export function RoleSelect() {
  return (
    <div className="min-h-screen bg-bg">
      <PublicNav />
      <main className="max-w-4xl mx-auto px-4 py-14">
        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold text-ink">I am a...</h1>
          <p className="text-muted mt-2">Choose how you want to use AgriBulk</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6 mt-10">
          <Link to="/farmer/login" className="group">
            <Card className="p-8 h-full hover:shadow-lg hover:border-primary/40 transition text-center">
              <div className="bg-light text-primary rounded-2xl w-16 h-16 mx-auto flex items-center justify-center mb-4 group-hover:scale-110 transition"><Tractor size={32} /></div>
              <h2 className="text-2xl font-extrabold text-ink">Farmer</h2>
              <p className="text-muted mt-2">Sell your harvest directly to wholesale buyers. Simple app, big buttons, your language.</p>
              <div className="mt-4 inline-flex items-center gap-2 text-primary font-bold">Continue as Farmer <ArrowRight size={18} /></div>
            </Card>
          </Link>
          <Link to="/trader/login" className="group">
            <Card className="p-8 h-full hover:shadow-lg hover:border-primary/40 transition text-center">
              <div className="bg-light text-primary rounded-2xl w-16 h-16 mx-auto flex items-center justify-center mb-4 group-hover:scale-110 transition"><Store size={32} /></div>
              <h2 className="text-2xl font-extrabold text-ink">Trader / Wholesaler</h2>
              <p className="text-muted mt-2">Source fresh produce lots at farm-gate prices. Buy complete lots, track orders.</p>
              <div className="mt-4 inline-flex items-center gap-2 text-primary font-bold">Continue as Trader <ArrowRight size={18} /></div>
            </Card>
          </Link>
        </div>
        <Card className="p-5 mt-8 bg-light !border-green-200 text-center">
          <p className="text-sm text-muted">Just want to explore? <Link to="/demo" className="text-primary font-bold">Open the Demo Screen Directory</Link> — or use demo login: Farmer 9876543210 / Trader 9000000001.</p>
        </Card>
      </main>
      <PublicFooter />
    </div>
  )
}
