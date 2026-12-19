import React, { useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import {
  Carrot, Apple, Wheat, Package, Camera, ArrowRight, ArrowLeft, CheckCircle2,
  Scale, IndianRupee, Award, CalendarDays, MapPin, PartyPopper, ImagePlus,
} from 'lucide-react'
import { BigButton, Card, Badge, Field, inputCls, VoiceButton, PageHeader } from '../components/ui'
import { useStore } from '../lib/store'
import { inr, ratePerKg } from '../lib/currency'
import { toKg, kgLabel, lotValue, WeightUnit } from '../lib/weight'

export const CATEGORIES = [
  { id: 'Vegetables', icon: <Carrot size={40} className="text-primary" />, desc: 'Tomatoes, onions, potatoes, greens…' },
  { id: 'Fruits', icon: <Apple size={40} className="text-primary" />, desc: 'Mangoes, bananas, citrus, seasonal…' },
  { id: 'Grains', icon: <Wheat size={40} className="text-primary" />, desc: 'Rice, wheat, pulses, maize…' },
  { id: 'Other', icon: <Package size={40} className="text-primary" />, desc: 'Spices, herbs, dairy, other produce' },
]

export const PRODUCTS: Record<string, string[]> = {
  Vegetables: ['Tomatoes', 'Onions', 'Potatoes', 'Carrots', 'Chillies', 'Leafy Greens', 'Cabbage', 'Brinjal'],
  Fruits: ['Mangoes', 'Bananas', 'Oranges', 'Watermelon', 'Pomegranate', 'Grapes'],
  Grains: ['Basmati Rice', 'Wheat', 'Pulses', 'Maize', 'Barley', 'Millet'],
  Other: ['Turmeric', 'Ginger', 'Cotton', 'Sugarcane', 'Mustard', 'Custom product'],
}

export const GRADES = ['Grade A', 'Grade B', 'Premium', 'Standard', 'Organic']

interface Draft {
  category: string
  product: string
  photo: string
  weightVal: string
  weightUnit: WeightUnit
  pricePerKg: string
  grade: string
  harvestDate: string
  description: string
  village: string
  district: string
  state: string
}

const DRAFT_KEY = 'agribulk-listing-draft'
const defaultDraft = (): Draft => ({ category: '', product: '', photo: '', weightVal: '', weightUnit: 'kg', pricePerKg: '', grade: 'Grade A', harvestDate: '', description: '', village: '', district: '', state: 'West Bengal' })
function loadDraft(): Draft {
  try { return { ...defaultDraft(), ...JSON.parse(localStorage.getItem(DRAFT_KEY) ?? '{}') } } catch { return defaultDraft() }
}

const STEPS = ['category', 'product', 'photo', 'weight', 'price', 'grade', 'harvest', 'location', 'review']

export function SellFlow() {
  const { step = 'category' } = useParams()
  const nav = useNavigate()
  const { t, createListing, currentUser } = useStore()
  const idx = Math.max(0, STEPS.indexOf(step))
  const [d, setDState] = useState<Draft>(loadDraft)
  const set = (p: Partial<Draft>) => {
    setDState(prev => {
      const next = { ...prev, ...p }
      localStorage.setItem(DRAFT_KEY, JSON.stringify(next))
      return next
    })
  }

  const weightKg = d.weightVal ? toKg(parseFloat(d.weightVal) || 0, d.weightUnit) : 0
  const rate = parseFloat(d.pricePerKg) || 0
  const total = lotValue(weightKg, rate)
  const cur = STEPS[idx]
  const titles: Record<string, string> = {
    category: t('chooseCategory'), product: t('chooseProduct'), photo: t('uploadPhoto'),
    weight: t('enterWeight'), price: t('enterPrice'), grade: t('qualityGrade'),
    harvest: t('harvestDetails'), location: t('farmLocation'), review: t('reviewListing'),
  }

  const canNext = () => {
    switch (cur) {
      case 'category': return !!d.category
      case 'product': return !!d.product
      case 'photo': return true
      case 'weight': return weightKg > 0
      case 'price': return rate > 0
      case 'grade': return !!d.grade
      case 'harvest': return !!d.harvestDate
      case 'location': return !!(d.village && d.district)
      default: return true
    }
  }

  const next = () => {
    if (!canNext()) return
    if (idx < STEPS.length - 1) nav(`/farmer/sell/${STEPS[idx + 1]}`)
  }
  const back = () => {
    if (idx > 0) nav(`/farmer/sell/${STEPS[idx - 1]}`)
    else nav('/farmer')
  }

  const publish = () => {
    const id = createListing({
      category: d.category, name: d.product, image: d.photo || undefined,
      weightKg, ratePerKg: rate, grade: d.grade, harvestDate: d.harvestDate,
      location: `${d.village}, ${d.district}, ${d.state}`,
      description: d.description || undefined,
    })
    localStorage.removeItem(DRAFT_KEY)
    nav(`/farmer/published/${id}`)
  }

  const footer = (
    <div className="flex gap-3 mt-6">
      <BigButton tone="light" onClick={back}><ArrowLeft size={20} /> {t('back')}</BigButton>
      {cur === 'review'
        ? <BigButton onClick={publish}><CheckCircle2 size={20} /> {t('publishListing') || 'Publish Listing'}</BigButton>
        : <BigButton onClick={next} disabled={!canNext()}>{t('next')} <ArrowRight size={20} /></BigButton>}
    </div>
  )

  const header = (
    <div>
      <PageHeader title={titles[cur]} subtitle={`${t('step')} ${idx + 1} ${t('of')} ${STEPS.length}`} />
      <div className="mb-5 flex items-center gap-2">
        <div className="flex-1 h-2 bg-black/10 rounded-full overflow-hidden">
          <div className="h-full bg-primary transition-all" style={{ width: `${((idx + 1) / STEPS.length) * 100}%` }} />
        </div>
        <VoiceButton text={titles[cur]} />
      </div>
    </div>
  )

  let body: React.ReactNode = null
  switch (cur) {
    case 'category':
      body = (
        <div className="grid grid-cols-2 gap-4">
          {CATEGORIES.map(c => (
            <button key={c.id} onClick={() => set({ category: c.id, product: '' })}
              className={`rounded-2xl border-2 bg-white p-6 text-center transition ${d.category === c.id ? 'border-primary ring-4 ring-primary/20' : 'border-black/10 hover:border-primary/40'}`}>
              <div className="flex justify-center mb-3">{c.icon}</div>
              <div className="font-bold text-lg">{c.id}</div>
              <div className="text-xs text-muted mt-1">{c.desc}</div>
            </button>
          ))}
        </div>
      )
      break
    case 'product':
      body = (
        <div className="grid grid-cols-2 gap-3">
          {(PRODUCTS[d.category] ?? []).map(p => (
            <button key={p} onClick={() => set({ product: p })}
              className={`rounded-2xl border-2 bg-white p-5 text-center font-bold transition ${d.product === p ? 'border-primary bg-light' : 'border-black/10 hover:border-primary/40'}`}>
              {p}
            </button>
          ))}
          {d.category === 'Other' && (
            <input className={`${inputCls} col-span-2`} placeholder="Type custom product name" value={d.product === 'Custom product' ? '' : d.product}
              onChange={e => set({ product: e.target.value })} />
          )}
        </div>
      )
      break
    case 'photo':
      body = (
        <Card className="p-6 text-center">
          <div className="border-2 border-dashed border-black/15 rounded-2xl p-10">
            {d.photo ? (
              <img src={d.photo} alt="Produce" className="max-h-56 mx-auto rounded-xl object-cover" />
            ) : (
              <>
                <ImagePlus size={56} className="mx-auto text-muted" />
                <p className="mt-3 font-semibold">Take or choose a photo</p>
                <p className="text-sm text-muted mt-1">A clear photo helps buyers trust your lot. Photo is optional for this demo.</p>
              </>
            )}
            <div className="mt-4 flex gap-3 justify-center">
              <label className="bg-primary text-white rounded-xl px-5 py-2.5 font-bold cursor-pointer">
                <Camera size={18} className="inline mr-2 -mt-0.5" />Upload photo
                <input type="file" accept="image/*" className="hidden" onChange={e => {
                  const f = e.target.files?.[0]
                  if (f) {
                    const r = new FileReader()
                    r.onload = () => set({ photo: String(r.result) })
                    r.readAsDataURL(f)
                  }
                }} />
              </label>
              {d.photo && <BigButton tone="light" onClick={() => set({ photo: '' })}>Remove</BigButton>}
            </div>
          </div>
        </Card>
      )
      break
    case 'weight':
      body = (
        <Card className="p-6">
          <div className="flex items-center gap-3 text-primary mb-4"><Scale size={28} /><h3 className="font-bold text-lg">{t('enterWeight')}</h3></div>
          <Field label="Quantity available">
            <div className="flex gap-3">
              <input className={inputCls} type="number" min="0" step="any" placeholder="e.g. 20" value={d.weightVal}
                onChange={e => set({ weightVal: e.target.value })} />
              <select className={`${inputCls} !w-36`} value={d.weightUnit} onChange={e => set({ weightUnit: e.target.value as WeightUnit })}>
                <option value="kg">kg</option>
                <option value="quintal">quintal (100 kg)</option>
                <option value="tonne">tonne (1000 kg)</option>
              </select>
            </div>
          </Field>
          {weightKg > 0 && (
            <div className="mt-4 bg-light rounded-xl p-4">
              <div className="text-sm text-muted">Total weight</div>
              <div className="text-2xl font-extrabold text-forest">{kgLabel(weightKg)}</div>
              <div className="text-xs text-muted mt-1">1 quintal = 100 kg · 1 tonne = 1,000 kg</div>
            </div>
          )}
        </Card>
      )
      break
    case 'price':
      body = (
        <Card className="p-6">
          <div className="flex items-center gap-3 text-primary mb-4"><IndianRupee size={28} /><h3 className="font-bold text-lg">{t('enterPrice')}</h3></div>
          <Field label="Price per kg (₹)" hint="You can change this later. Buyers may also send offers.">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-muted">₹</span>
              <input className={`${inputCls} !pl-9`} type="number" min="0" step="any" placeholder="e.g. 25" value={d.pricePerKg}
                onChange={e => set({ pricePerKg: e.target.value })} />
            </div>
          </Field>
          {weightKg > 0 && rate > 0 && (
            <div className="mt-4 bg-light rounded-xl p-4">
              <div className="text-sm text-muted">{t('totalValue')} ({kgLabel(weightKg)} × {ratePerKg(rate)})</div>
              <div className="text-3xl font-extrabold text-forest">{inr(total)}</div>
            </div>
          )}
        </Card>
      )
      break
    case 'grade':
      body = (
        <Card className="p-6">
          <div className="flex items-center gap-3 text-primary mb-4"><Award size={28} /><h3 className="font-bold text-lg">{t('qualityGrade')}</h3></div>
          <div className="grid grid-cols-2 gap-3">
            {GRADES.map(g => (
              <button key={g} onClick={() => set({ grade: g })}
                className={`rounded-2xl border-2 bg-white p-5 font-bold transition ${d.grade === g ? 'border-primary bg-light' : 'border-black/10 hover:border-primary/40'}`}>
                {g}
              </button>
            ))}
          </div>
        </Card>
      )
      break
    case 'harvest':
      body = (
        <Card className="p-6">
          <div className="flex items-center gap-3 text-primary mb-4"><CalendarDays size={28} /><h3 className="font-bold text-lg">{t('harvestDetails')}</h3></div>
          <Field label="Harvest date">
            <input className={inputCls} type="date" value={d.harvestDate} onChange={e => set({ harvestDate: e.target.value })} />
          </Field>
          <Field label="Additional details (optional)" hint="e.g. freshly harvested, no damage, sorted">
            <textarea className={inputCls} rows={4} value={d.description} onChange={e => set({ description: e.target.value })}
              placeholder="Tell buyers about quality, packing, freshness…" />
          </Field>
        </Card>
      )
      break
    case 'location':
      body = (
        <Card className="p-6">
          <div className="flex items-center gap-3 text-primary mb-4"><MapPin size={28} /><h3 className="font-bold text-lg">{t('farmLocation')}</h3></div>
          <div className="space-y-4">
            <Field label="Village"><input className={inputCls} value={d.village} onChange={e => set({ village: e.target.value })} placeholder="e.g. Krishnanagar" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="District"><input className={inputCls} value={d.district} onChange={e => set({ district: e.target.value })} placeholder="e.g. Nadia" /></Field>
              <Field label="State"><input className={inputCls} value={d.state} onChange={e => set({ state: e.target.value })} /></Field>
            </div>
          </div>
        </Card>
      )
      break
    case 'review':
      body = (
        <Card className="p-6">
          <h3 className="font-bold text-lg mb-4">{t('reviewListing')}</h3>
          <div className="space-y-3">
            {d.photo && <img src={d.photo} alt="" className="w-full h-48 object-cover rounded-xl" />}
            <div className="flex justify-between text-sm"><span className="text-muted">Product</span><b>{d.product}</b></div>
            <div className="flex justify-between text-sm"><span className="text-muted">Category</span><b>{d.category}</b></div>
            <div className="flex justify-between text-sm"><span className="text-muted">{t('weight')}</span><b>{kgLabel(weightKg)}</b></div>
            <div className="flex justify-between text-sm"><span className="text-muted">{t('pricePerKg')}</span><b>{ratePerKg(rate)}</b></div>
            <div className="flex justify-between text-sm"><span className="text-muted">{t('grade')}</span><b>{d.grade}</b></div>
            <div className="flex justify-between text-sm"><span className="text-muted">{t('harvestDate')}</span><b>{d.harvestDate}</b></div>
            <div className="flex justify-between text-sm"><span className="text-muted">{t('location')}</span><b>{d.village}, {d.district}</b></div>
            {d.description && <div className="text-sm"><span className="text-muted">{t('description')}:</span> {d.description}</div>}
            <div className="border-t border-black/10 pt-3 flex justify-between items-center">
              <span className="font-bold">{t('totalValue')}</span>
              <span className="text-2xl font-extrabold text-primary">{inr(total)}</span>
            </div>
            <Badge color="green">Full lot only — buyers purchase 100%</Badge>
          </div>
        </Card>
      )
      break
    default:
      body = null
  }

  return (
    <div>
      {header}
      {body}
      {footer}
    </div>
  )
}

/* ============ 21. Product Published ============ */
export function ProductPublished() {
  const { id } = useParams()
  const { listings, t } = useStore()
  const nav = useNavigate()
  const l = listings.find(x => x.id === id)
  void nav
  return (
    <div className="text-center py-10">
      <PartyPopper size={72} className="text-primary mx-auto" />
      <h1 className="text-3xl font-extrabold mt-4 text-ink">{t('published')}</h1>
      <p className="text-muted mt-2">{t('listingLive')}</p>
      {l && (
        <Card className="p-6 mt-8 max-w-md mx-auto text-left">
          <div className="font-bold text-lg">{l.name}</div>
          <div className="text-sm text-muted mt-1">{l.category} · {l.grade} · {l.location}</div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
            <div className="bg-bg rounded-lg p-2"><div className="text-muted text-xs">{t('weight')}</div><b>{kgLabel(l.weightKg)}</b></div>
            <div className="bg-bg rounded-lg p-2"><div className="text-muted text-xs">{t('rate')}</div><b>{ratePerKg(l.ratePerKg)}</b></div>
            <div className="bg-bg rounded-lg p-2"><div className="text-muted text-xs">{t('lotValue')}</div><b>{inr(l.weightKg * l.ratePerKg)}</b></div>
          </div>
        </Card>
      )}
      <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
        <BigButton onClick={() => nav('/farmer/sell')} tone="light">Sell another product</BigButton>
        <BigButton onClick={() => nav('/farmer/products')}>View My Products</BigButton>
      </div>
    </div>
  )
}
