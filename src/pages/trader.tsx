import React, { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  Store, Search, ShoppingCart, MapPin, IndianRupee, Star, CheckCircle2,
  Truck, Package, Filter, ArrowUpDown, Tag, MapPinned, ChevronRight,
  ClipboardList, CreditCard, Settings, ShieldCheck, BadgeCheck, Phone,
  Banknote, Landmark, Wifi, Minus, Plus, Trash2, X,
} from 'lucide-react'
import { Card, Badge, Btn, Field, inputCls, PageHeader, EmptyState, Stat } from '../components/ui'
import { useStore } from '../lib/store'
import { inr, ratePerKg } from '../lib/currency'
import { kgLabel, fmtWeight, lotValue } from '../lib/weight'
import { Listing, Order } from '../lib/types'

const LOT_NOTICE = 'FULL LOT PURCHASE ONLY — NO PARTIAL ORDERS'

/* shared product card */
export function ProductCard({ l, compact = false }: { l: Listing; compact?: boolean }) {
  const { cart, addToCart, t } = useStore()
  const inCart = cart.includes(l.id)
  const sold = l.status !== 'available'
  return (
    <Card className={`overflow-hidden flex flex-col ${compact ? '' : 'hover:shadow-md transition'}`}>
      {l.image ? <img src={l.image} className="w-full h-40 object-cover" alt={l.name} /> : <div className="w-full h-40 bg-gradient-to-br from-light to-green-100 flex items-center justify-center text-5xl">🌱</div>}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-bold text-lg leading-tight">{l.name}</div>
            <div className="text-xs text-muted mt-0.5">{l.category} · {l.grade} · {l.farmerName}</div>
          </div>
          <Badge color={sold ? 'gray' : 'green'}>{sold ? 'SOLD' : 'Available'}</Badge>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-3 text-sm">
          <div className="bg-bg rounded-lg p-2"><div className="text-[11px] text-muted">Available</div><b>{kgLabel(l.weightKg)}</b></div>
          <div className="bg-bg rounded-lg p-2"><div className="text-[11px] text-muted">Rate</div><b>{ratePerKg(l.ratePerKg)}</b></div>
        </div>
        <div className="mt-2 bg-light rounded-lg p-2.5 flex justify-between items-center">
          <span className="text-xs font-semibold text-forest">Complete Lot Value</span>
          <span className="font-extrabold text-forest">{inr(lotValue(l.weightKg, l.ratePerKg))}</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted mt-2"><MapPin size={12} /> {l.location}</div>
        <div className="mt-3 flex gap-2">
          <Link to={`/trader/products/${l.id}`} className="flex-1 text-center border-2 border-primary text-primary rounded-xl py-2.5 font-bold text-sm hover:bg-light transition">View Product</Link>
          {sold ? (
            <span className="flex-1 text-center bg-gray-100 text-gray-400 rounded-xl py-2.5 font-bold text-sm cursor-not-allowed">Sold</span>
          ) : inCart ? (
            <span className="flex-1 text-center bg-light text-forest rounded-xl py-2.5 font-bold text-sm">✓ In Cart</span>
          ) : (
            <button onClick={() => addToCart(l.id)} className="flex-1 bg-primary text-white rounded-xl py-2.5 font-bold text-sm hover:bg-forest transition">Buy Complete Lot</button>
          )}
        </div>
      </div>
    </Card>
  )
}

/* ============ 36. Trader Dashboard ============ */
export function TraderDashboard() {
  const { listings, orders, currentUser, cart } = useStore()
  const available = listings.filter(l => l.status === 'available')
  const myOrders = orders.filter(o => o.traderId === currentUser?.id)
  const spent = myOrders.reduce((a, o) => a + o.total, 0)
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-ink">Welcome, {currentUser?.businessName?.split(' ')[0] ?? currentUser?.name}</h1>
        <p className="text-muted mt-1">Wholesale marketplace · {available.length} lots available now</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Stat label="Available lots" value={String(available.length)} icon={<Package size={20} />} />
        <Stat label="My orders" value={String(myOrders.length)} icon={<ClipboardList size={20} />} />
        <Stat label="Cart lots" value={String(cart.length)} icon={<ShoppingCart size={20} />} />
        <Stat label="Total spent" value={inr(spent)} icon={<IndianRupee size={20} />} />
      </div>
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 flex items-start gap-3">
        <X className="text-amber-600 shrink-0 mt-0.5" size={20} />
        <p className="text-sm text-amber-800 font-semibold">{LOT_NOTICE}</p>
      </div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-xl">Fresh listings</h2>
        <Link to="/trader/marketplace" className="text-primary font-bold text-sm flex items-center gap-1">View all <ChevronRight size={16} /></Link>
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {available.slice(0, 6).map(l => <ProductCard key={l.id} l={l} />)}
      </div>
      {available.length === 0 && <EmptyState icon={<Store size={48} />} title="No lots available" desc="Check back soon or browse all listings." />}
    </div>
  )
}

/* ============ 37. Marketplace ============ */
export function Marketplace() {
  const [params] = useSearchParams()
  const { listings } = useStore()
  const cat = params.get('category') ?? ''
  const grade = params.get('grade') ?? ''
  const loc = params.get('location') ?? ''
  const sort = params.get('sort') ?? 'newest'
  const q = (params.get('q') ?? '').toLowerCase()
  const minRate = parseFloat(params.get('minRate') ?? '') || 0
  const maxRate = parseFloat(params.get('maxRate') ?? '') || Infinity

  const shown = useMemo(() => {
    let arr = listings.filter(l => l.status === 'available')
    if (cat) arr = arr.filter(l => l.category === cat)
    if (grade) arr = arr.filter(l => l.grade === grade)
    if (loc) arr = arr.filter(l => l.location.toLowerCase().includes(loc.toLowerCase()))
    if (q) arr = arr.filter(l => (l.name + l.category + l.farmerName + l.location).toLowerCase().includes(q))
    arr = arr.filter(l => l.ratePerKg >= minRate && l.ratePerKg <= maxRate)
    const rate = (l: Listing) => l.ratePerKg
    if (sort === 'priceLowHigh') arr = [...arr].sort((a, b) => rate(a) - rate(b))
    else if (sort === 'priceHighLow') arr = [...arr].sort((a, b) => rate(b) - rate(a))
    else if (sort === 'weightHighLow') arr = [...arr].sort((a, b) => b.weightKg - a.weightKg)
    else arr = [...arr].sort((a, b) => b.createdAt - a.createdAt)
    return arr
  }, [listings, cat, grade, loc, sort, q, minRate, maxRate])

  return (
    <div>
      <PageHeader title="Wholesale Marketplace" subtitle={`${shown.length} lot(s) available · ${LOT_NOTICE}`} />
      <ActiveFilterChips params={params} />
      {shown.length === 0 ? (
        <EmptyState icon={<Search size={48} />} title="No listings match" desc="Try clearing filters or search for something else."
          action={<Link to="/trader/marketplace"><Btn variant="secondary">Clear filters</Btn></Link>} />
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{shown.map(l => <ProductCard key={l.id} l={l} />)}</div>
      )}
    </div>
  )
}

function ActiveFilterChips({ params }: { params: URLSearchParams }) {
  const chips = ['category', 'grade', 'location', 'sort', 'q'].map(k => params.get(k)).filter(Boolean) as string[]
  if (!chips.length) return null
  return <div className="flex flex-wrap gap-2 mb-4">{chips.map((c, i) => <Badge key={i} color="blue">{c}</Badge>)}</div>
}

/* ============ 38. Categories ============ */
export function Categories() {
  const cats = ['Vegetables', 'Fruits', 'Grains', 'Other']
  const icons: Record<string, string> = { Vegetables: '🥬', Fruits: '🍎', Grains: '🌾', Other: '📦' }
  const { listings } = useStore()
  return (
    <div>
      <PageHeader title="Product Categories" subtitle="Browse wholesale lots by category" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cats.map(c => {
          const count = listings.filter(l => l.status === 'available' && l.category === c).length
          return (
            <Link key={c} to={`/trader/marketplace?category=${encodeURIComponent(c)}`}>
              <Card className="p-6 text-center hover:border-primary/50 hover:shadow-md transition">
                <div className="text-5xl mb-3">{icons[c]}</div>
                <div className="font-bold text-lg">{c}</div>
                <div className="text-sm text-muted mt-1">{count} lot(s) available</div>
                <div className="text-primary font-bold text-sm mt-3 flex items-center justify-center gap-1">Browse <ChevronRight size={16} /></div>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

/* ============ 39. Search Results ============ */
export function SearchResults() {
  const [params] = useSearchParams()
  const q = params.get('q') ?? ''
  const { listings } = useStore()
  const shown = listings.filter(l => l.status === 'available' && (l.name + l.category + l.farmerName + l.location + l.grade).toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <PageHeader title={`Search: "${q}"`} subtitle={`${shown.length} result(s)`} back="/trader/marketplace" />
      {shown.length === 0 ? <EmptyState icon={<Search size={48} />} title="No results" desc={`Nothing found for "${q}". Try different keywords.`} /> : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{shown.map(l => <ProductCard key={l.id} l={l} />)}</div>
      )}
    </div>
  )
}

/* ============ 40. Filters & Sorting ============ */
export function Filters() {
  const [params, setParams] = useSearchParams()
  const { listings } = useStore()
  const [f, setF] = useState({
    category: params.get('category') ?? '', grade: params.get('grade') ?? '',
    location: params.get('location') ?? '', sort: params.get('sort') ?? 'newest',
    minRate: params.get('minRate') ?? '', maxRate: params.get('maxRate') ?? '',
  })
  const grades = [...new Set(listings.map(l => l.grade))]
  const locations = [...new Set(listings.map(l => l.location.split(',').slice(-1)[0].trim()))].slice(0, 8)
  const apply = () => {
    const p = new URLSearchParams()
    Object.entries(f).forEach(([k, v]) => v && p.set(k, v))
    setParams(p)
  }
  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader title="Filters & Sorting" subtitle="Refine marketplace results" back="/trader/marketplace" />
      <Card className="p-6 space-y-5">
        <Field label="Category">
          <select className={inputCls} value={f.category} onChange={e => setF({ ...f, category: e.target.value })}>
            <option value="">All categories</option>
            {['Vegetables', 'Fruits', 'Grains', 'Other'].map(c => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Quality grade">
          <select className={inputCls} value={f.grade} onChange={e => setF({ ...f, grade: e.target.value })}>
            <option value="">All grades</option>
            {grades.map(g => <option key={g}>{g}</option>)}
          </select>
        </Field>
        <Field label="State / region">
          <select className={inputCls} value={f.location} onChange={e => setF({ ...f, location: e.target.value })}>
            <option value="">All locations</option>
            {locations.map(l => <option key={l}>{l}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Min rate ₹/kg"><input className={inputCls} type="number" value={f.minRate} onChange={e => setF({ ...f, minRate: e.target.value })} placeholder="e.g. 10" /></Field>
          <Field label="Max rate ₹/kg"><input className={inputCls} type="number" value={f.maxRate} onChange={e => setF({ ...f, maxRate: e.target.value })} placeholder="e.g. 100" /></Field>
        </div>
        <Field label="Sort by">
          <select className={inputCls} value={f.sort} onChange={e => setF({ ...f, sort: e.target.value })}>
            <option value="newest">Newest first</option>
            <option value="priceLowHigh">Price: low to high</option>
            <option value="priceHighLow">Price: high to low</option>
            <option value="weightHighLow">Weight: high to low</option>
          </select>
        </Field>
        <div className="flex gap-3">
          <Btn variant="secondary" className="flex-1" onClick={() => { setF({ category: '', grade: '', location: '', sort: 'newest', minRate: '', maxRate: '' }); setParams({}) }}>Clear</Btn>
          <Btn className="flex-1" onClick={apply}><Filter size={18} /> Apply filters</Btn>
        </div>
      </Card>
    </div>
  )
}

/* ============ 41. Product Details (trader) ============ */
export function TraderProductDetails() {
  const { id } = useParams()
  const { listings, addOffer, addToCart, cart, currentUser } = useStore()
  const l = listings.find(x => x.id === id) ?? (id === 'demo' ? listings.find(x => x.status === 'available') : undefined)
  const [offerPrice, setOfferPrice] = useState('')
  const [offerMsg, setOfferMsg] = useState('')
  const [showOffer, setShowOffer] = useState(false)
  const [offerSent, setOfferSent] = useState(false)
  if (!l) return <EmptyState icon={<Package size={48} />} title="Listing not found" />
  const sold = l.status !== 'available'
  const inCart = cart.includes(l.id)
  const total = l.weightKg * l.ratePerKg
  const offerTotal = offerPrice ? l.weightKg * (parseFloat(offerPrice) || 0) : 0

  return (
    <div className="max-w-4xl mx-auto">
      <Link to="/trader/marketplace" className="text-sm text-muted hover:text-ink">← Back to marketplace</Link>
      <div className="grid md:grid-cols-2 gap-6 mt-3">
        <Card className="overflow-hidden">
          {l.image ? <img src={l.image} className="w-full h-80 object-cover" alt={l.name} /> : <div className="w-full h-80 bg-gradient-to-br from-light to-green-100 flex items-center justify-center text-7xl">🌱</div>}
        </Card>
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge color={sold ? 'gray' : 'green'}>{sold ? 'SOLD' : 'In stock'}</Badge>
            <Badge color="blue">{l.grade}</Badge>
          </div>
          <h1 className="text-3xl font-extrabold">{l.name}</h1>
          <p className="text-muted mt-1">{l.category} · Sold by <b className="text-ink">{l.farmerName}</b></p>
          <div className="flex items-center gap-1 text-sm text-muted mt-1"><MapPin size={14} /> {l.location}</div>

          <Card className="p-4 mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted">Available weight</span><b>{fmtWeight(l.weightKg)}</b></div>
            <div className="flex justify-between"><span className="text-muted">Asking rate</span><b>{ratePerKg(l.ratePerKg)}</b></div>
            <div className="flex justify-between"><span className="text-muted">Harvest date</span><b>{l.harvestDate}</b></div>
            {l.description && <p className="text-muted pt-1">{l.description}</p>}
          </Card>

          <Card className="p-5 mt-4 bg-light !border-green-200">
            <div className="flex justify-between items-center">
              <span className="font-bold">Complete Lot Value</span>
              <span className="text-3xl font-extrabold text-forest">{inr(total)}</span>
            </div>
            <p className="text-xs text-amber-700 font-semibold mt-2">⚠ {LOT_NOTICE}</p>
          </Card>

          {!sold && (
            <div className="flex flex-col gap-3 mt-4">
              <Btn className="!py-4 !text-lg" onClick={() => addToCart(l.id)} disabled={inCart}>
                <ShoppingCart size={20} /> {inCart ? 'Added to Cart ✓' : 'Buy Complete Lot'}
              </Btn>
              <Btn variant="outline" className="!py-3" onClick={() => setShowOffer(!showOffer)}>Make an Offer</Btn>
            </div>
          )}
          {sold && <div className="mt-4"><Badge color="gray">This lot has already been purchased</Badge></div>}

          {showOffer && !sold && (
            <Card className="p-5 mt-4">
              <h3 className="font-bold mb-3">Send offer to {l.farmerName}</h3>
              <Field label="Your price per kg (₹)">
                <input className={inputCls} type="number" placeholder={String(l.ratePerKg)} value={offerPrice} onChange={e => setOfferPrice(e.target.value)} />
              </Field>
              {offerPrice && <div className="text-sm mt-2 bg-bg rounded-lg p-3">Lot value at your offer: <b>{inr(offerTotal)}</b> ({kgLabel(l.weightKg)} × ₹{offerPrice}/kg)</div>}
              <Field label="Message (optional)"><input className={inputCls} value={offerMsg} onChange={e => setOfferMsg(e.target.value)} placeholder="e.g. We can pick up this week" /></Field>
              {offerSent ? (
                <div className="bg-light text-forest rounded-xl p-3 font-semibold text-sm mt-3">✓ Offer sent! The farmer will accept or reject it.</div>
              ) : (
                <Btn className="w-full mt-3" onClick={() => {
                  const p = parseFloat(offerPrice)
                  if (!p || p <= 0) return alert('Enter a valid offer price')
                  addOffer({ listingId: l.id, pricePerKg: p, totalValue: l.weightKg * p, message: offerMsg || undefined })
                  setOfferSent(true)
                }}>Send Offer</Btn>
              )}
            </Card>
          )}
        </div>
      </div>
      <p className="text-xs text-muted mt-6">Seller: {l.farmerName} · Listed {new Date(l.createdAt).toLocaleDateString('en-IN')} · {currentUser ? '' : ''}</p>
    </div>
  )
}

/* ============ 42. Shopping Cart ============ */
export function Cart() {
  const { cart, listings, removeFromCart, clearCart } = useStore()
  const nav = useNavigate()
  const items = cart.map(id => listings.find(l => l.id === id)).filter((l): l is Listing => !!l && l.status === 'available')
  const subtotal = items.reduce((a, l) => a + l.weightKg * l.ratePerKg, 0)
  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader title="Shopping Cart" subtitle={`${items.length} complete lot(s)`} />
      {items.length === 0 ? (
        <EmptyState icon={<ShoppingCart size={48} />} title="Your cart is empty" desc="Add complete lots from the marketplace." action={<Link to="/trader/marketplace"><Btn>Browse Marketplace</Btn></Link>} />
      ) : (
        <div className="space-y-4">
          {items.map(l => (
            <Card key={l.id} className="p-4 flex gap-4">
              {l.image ? <img src={l.image} className="w-20 h-20 rounded-xl object-cover" alt="" /> : <div className="w-20 h-20 rounded-xl bg-light flex items-center justify-center text-3xl">🌱</div>}
              <div className="flex-1">
                <div className="font-bold">{l.name}</div>
                <div className="text-sm text-muted">{l.farmerName} · {l.location}</div>
                <div className="text-sm mt-1">{kgLabel(l.weightKg)} × {ratePerKg(l.ratePerKg)}</div>
                <div className="font-extrabold text-forest mt-1">{inr(lotValue(l.weightKg, l.ratePerKg))}</div>
                <p className="text-[11px] text-amber-700 font-semibold mt-1">Complete lot — quantity fixed</p>
              </div>
              <button onClick={() => removeFromCart(l.id)} className="text-red-500 hover:bg-red-50 rounded-lg p-2 self-start"><Trash2 size={18} /></button>
            </Card>
          ))}
          <Card className="p-5">
            <div className="flex justify-between font-bold text-lg"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
            <p className="text-xs text-muted mt-1">Transport & charges calculated at checkout.</p>
            <div className="flex gap-3 mt-4">
              <Btn variant="ghost" onClick={clearCart}>Clear cart</Btn>
              <Btn className="flex-1 !py-4" onClick={() => nav('/trader/checkout')}><IndianRupee size={20} /> Proceed to Checkout</Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}

/* checkout draft helpers */
const CK = 'agribulk-checkout'
interface CheckoutDraft { addressId?: string; payment?: string }
function getDraft(): CheckoutDraft { try { return JSON.parse(localStorage.getItem(CK) ?? '{}') } catch { return {} } }
function setDraft(d: Partial<CheckoutDraft>) { localStorage.setItem(CK, JSON.stringify({ ...getDraft(), ...d })) }

const ADDRESSES_KEY = 'agribulk-addresses'
export interface Address { id: string; label: string; name: string; phone: string; line: string; city: string; state: string; pincode: string }
export function getAddresses(): Address[] { try { return JSON.parse(localStorage.getItem(ADDRESSES_KEY) ?? '[]') } catch { return [] } }
export function saveAddress(a: Omit<Address, 'id'>) {
  const list = getAddresses()
  const addr: Address = { ...a, id: Math.random().toString(36).slice(2) }
  localStorage.setItem(ADDRESSES_KEY, JSON.stringify([...list, addr]))
  return addr
}

/* ============ 43. Checkout ============ */
export function Checkout() {
  const { cart, listings } = useStore()
  const nav = useNavigate()
  const items = cart.map(id => listings.find(l => l.id === id)).filter((l): l is Listing => !!l && l.status === 'available')
  const subtotal = items.reduce((a, l) => a + l.weightKg * l.ratePerKg, 0)
  const transport = items.length ? Math.min(5000, items.length * 1500) : 0
  const charges = items.length ? 500 : 0
  const total = subtotal + transport + charges
  if (items.length === 0) return <EmptyState icon={<ShoppingCart size={48} />} title="Cart is empty" action={<Link to="/trader/marketplace"><Btn>Browse Marketplace</Btn></Link>} />
  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader title="Checkout" subtitle="Review your order" />
      <div className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-2 space-y-4">
          <Card className="p-5">
            <h3 className="font-bold mb-3">Order summary ({items.length} lot(s))</h3>
            <div className="space-y-2 max-h-64 overflow-auto">
              {items.map(l => (
                <div key={l.id} className="flex justify-between text-sm border-b border-black/5 pb-2">
                  <span>{l.name} — {kgLabel(l.weightKg)}</span>
                  <b>{inr(l.weightKg * l.ratePerKg)}</b>
                </div>
              ))}
            </div>
            <div className="mt-3 space-y-1 text-sm">
              <div className="flex justify-between"><span className="text-muted">{/* subtotal */}Subtotal</span><span>{inr(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Transport</span><span>{inr(transport)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Platform charges</span><span>{inr(charges)}</span></div>
              <div className="flex justify-between font-extrabold text-lg border-t border-black/10 pt-2"><span>Total</span><span className="text-primary">{inr(total)}</span></div>
            </div>
          </Card>
          <Link to="/trader/checkout/address"><Card className="p-5 flex items-center justify-between hover:border-primary/50 transition">
            <div className="flex items-center gap-3"><MapPin className="text-primary" size={22} /><div><div className="font-bold">Delivery Address</div><div className="text-xs text-muted">Choose or add a delivery address</div></div></div>
            <ChevronRight size={20} className="text-muted" />
          </Card></Link>
          <Link to="/trader/checkout/payment"><Card className="p-5 flex items-center justify-between hover:border-primary/50 transition">
            <div className="flex items-center gap-3"><CreditCard className="text-primary" size={22} /><div><div className="font-bold">Payment</div><div className="text-xs text-muted">Choose payment method (simulated)</div></div></div>
            <ChevronRight size={20} className="text-muted" />
          </Card></Link>
        </div>
        <Card className="p-5 h-fit">
          <h3 className="font-bold mb-3">Price breakup</h3>
          {items.map(l => (
            <div key={l.id} className="text-sm flex justify-between py-1">
              <span className="text-muted truncate mr-2">{l.name}</span><span className="whitespace-nowrap">{inr(l.weightKg * l.ratePerKg)}</span>
            </div>
          ))}
          <div className="border-t border-black/10 mt-2 pt-2 space-y-1 text-sm">
            <div className="flex justify-between"><span className="text-muted">Transport</span><span>{inr(transport)}</span></div>
            <div className="flex justify-between"><span className="text-muted">Charges</span><span>{inr(charges)}</span></div>
            <div className="flex justify-between font-extrabold text-lg"><span>Total</span><span className="text-primary">{inr(total)}</span></div>
          </div>
          <p className="text-[11px] text-muted mt-3">Payments in this demo are simulated — no real money is charged.</p>
        </Card>
      </div>
    </div>
  )
}

/* ============ 44. Delivery Address ============ */
export function DeliveryAddress() {
  const nav = useNavigate()
  const addresses = getAddresses()
  const draft = getDraft()
  const [selected, setSelected] = useState(draft.addressId || addresses[0]?.id || '')
  const [adding, setAdding] = useState(addresses.length === 0)
  const [f, setF] = useState({ label: 'Home', name: '', phone: '', line: '', city: '', state: 'West Bengal', pincode: '' })
  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader title="Delivery Address" back="/trader/checkout" />
      {!adding && addresses.length > 0 && (
        <div className="space-y-3 mb-4">
          {addresses.map(a => (
            <Card key={a.id} className={`p-4 cursor-pointer ${selected === a.id ? 'ring-2 ring-primary' : ''}`} onClick={() => setSelected(a.id)}>
              <div className="flex items-center gap-3">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selected === a.id ? 'border-primary' : 'border-black/20'}`}>
                  {selected === a.id && <div className="w-2.5 h-2.5 bg-primary rounded-full" />}
                </div>
                <div>
                  <div className="font-bold">{a.label} — {a.name}</div>
                  <div className="text-sm text-muted">{a.line}, {a.city}, {a.state} — {a.pincode} · {a.phone}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      {(adding || addresses.length === 0) && (
        <Card className="p-6 space-y-4">
          <h3 className="font-bold">{addresses.length ? 'Add new address' : 'Add delivery address'}</h3>
          <div className="grid grid-cols-3 gap-3">
            {['Home', 'Shop', 'Warehouse'].map(l => (
              <button key={l} onClick={() => setF({ ...f, label: l })} className={`rounded-xl border-2 p-3 font-bold text-sm ${f.label === l ? 'border-primary bg-light' : 'border-black/10'}`}>{l}</button>
            ))}
          </div>
          <Field label="Receiver name"><input className={inputCls} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field>
          <Field label="Phone"><input className={inputCls} inputMode="numeric" maxLength={10} value={f.phone} onChange={e => setF({ ...f, phone: e.target.value.replace(/\D/g, '') })} /></Field>
          <Field label="Full address"><textarea className={inputCls} rows={2} value={f.line} onChange={e => setF({ ...f, line: e.target.value })} placeholder="House/plot, street, area" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="City / District"><input className={inputCls} value={f.city} onChange={e => setF({ ...f, city: e.target.value })} /></Field>
            <Field label="Pincode"><input className={inputCls} inputMode="numeric" maxLength={6} value={f.pincode} onChange={e => setF({ ...f, pincode: e.target.value.replace(/\D/g, '') })} /></Field>
          </div>
          <Field label="State"><input className={inputCls} value={f.state} onChange={e => setF({ ...f, state: e.target.value })} /></Field>
        </Card>
      )}
      <div className="flex gap-3 mt-5">
        {addresses.length > 0 && !adding && <Btn variant="secondary" onClick={() => { setDraft({ addressId: selected }); nav('/trader/checkout/payment') }}>Use selected</Btn>}
        <Btn className="flex-1" onClick={() => {
          let id = selected
          if (adding || !selected) {
            if (!f.name || !f.phone || !f.line || !f.city || f.pincode.length !== 6) return alert('Please fill all address fields correctly')
            id = saveAddress(f).id
          }
          setDraft({ addressId: id })
          nav('/trader/checkout/payment')
        }}>{addresses.length && !adding ? 'Continue' : 'Save & Continue'}</Btn>
        {addresses.length > 0 && !adding && <Btn variant="ghost" onClick={() => setAdding(true)}>+ New</Btn>}
      </div>
    </div>
  )
}

/* ============ 45. Payment Selection ============ */
export function PaymentSelection() {
  const nav = useNavigate()
  const draft = getDraft()
  const methods = [
    { id: 'upi', label: 'UPI', desc: 'Google Pay, PhonePe, Paytm', icon: <Wifi size={22} /> },
    { id: 'bank', label: 'Bank Transfer', desc: 'NEFT / IMPS / RTGS', icon: <Landmark size={22} /> },
    { id: 'card', label: 'Card', desc: 'Credit / Debit card', icon: <CreditCard size={22} /> },
    { id: 'cod', label: 'Cash on Delivery', desc: 'Pay at delivery', icon: <Banknote size={22} /> },
  ]
  const [sel, setSel] = useState(draft.payment || 'upi')
  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader title="Payment Method" subtitle="All payments are simulated in this demo" back="/trader/checkout/address" />
      <div className="space-y-3">
        {methods.map(m => (
          <Card key={m.id} className={`p-4 flex items-center gap-4 cursor-pointer ${sel === m.id ? 'ring-2 ring-primary' : ''}`} onClick={() => setSel(m.id)}>
            <div className="text-primary">{m.icon}</div>
            <div className="flex-1"><div className="font-bold">{m.label}</div><div className="text-xs text-muted">{m.desc}</div></div>
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${sel === m.id ? 'border-primary' : 'border-black/20'}`}>{sel === m.id && <div className="w-2.5 h-2.5 bg-primary rounded-full" />}</div>
          </Card>
        ))}
      </div>
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800 font-semibold mt-4">
        SIMULATED PAYMENT — no real money will be charged. This is a hackathon demo.
      </div>
      <Btn className="w-full !py-4 mt-4" onClick={() => { setDraft({ payment: sel }); nav('/trader/checkout/pay') }}>Continue to Payment</Btn>
    </div>
  )
}

/* ============ 46. Simulated Payment ============ */
export function SimulatedPayment() {
  const { cart, listings, checkout, currentUser } = useStore()
  const nav = useNavigate()
  const draft = getDraft()
  const addresses = getAddresses()
  const addr = addresses.find(a => a.id === draft.addressId)
  const items = cart.map(id => listings.find(l => l.id === id)).filter((l): l is Listing => !!l && l.status === 'available')
  const subtotal = items.reduce((a, l) => a + l.weightKg * l.ratePerKg, 0)
  const transport = items.length ? Math.min(5000, items.length * 1500) : 0
  const charges = items.length ? 500 : 0
  const total = subtotal + transport + charges
  const [phase, setPhase] = useState<'idle' | 'processing' | 'done'>('idle')

  const pay = () => {
    if (phase !== 'idle') return
    setPhase('processing')
    setTimeout(() => {
      const addressStr = addr ? `${addr.label}: ${addr.name}, ${addr.line}, ${addr.city}, ${addr.state} — ${addr.pincode}` : 'Farm gate pickup'
      checkout(addressStr, draft.payment ?? 'upi', transport, charges)
      setPhase('done')
      setTimeout(() => { localStorage.removeItem(CK); nav('/trader/order-confirmation') }, 800)
    }, 1600)
  }

  return (
    <div className="max-w-md mx-auto text-center">
      <PageHeader title="Payment" back="/trader/checkout/payment" />
      <Card className="p-8">
        <div className="text-5xl font-extrabold text-forest">{inr(total)}</div>
        <div className="text-sm text-muted mt-1">{items.length} lot(s) · {draft.payment?.toUpperCase() ?? 'UPI'}</div>
        {addr && <div className="text-xs text-muted mt-2">Deliver to: {addr.name}, {addr.city}</div>}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800 font-semibold mt-4">
          SIMULATED PAYMENT — demo only, no real charge
        </div>
        {phase === 'idle' && <Btn className="w-full !py-4 mt-6 !text-lg" onClick={pay}><IndianRupee size={22} /> Pay {inr(total)}</Btn>}
        {phase === 'processing' && (
          <div className="mt-6">
            <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full mx-auto" />
            <p className="font-bold mt-3">Processing simulated payment…</p>
          </div>
        )}
        {phase === 'done' && <div className="mt-6 text-primary font-bold text-lg">✓ Payment successful</div>}
      </Card>
    </div>
  )
}

/* ============ 47. Order Confirmation ============ */
export function OrderConfirmation() {
  const { orders, currentUser } = useStore()
  const latest = orders.filter(o => o.traderId === currentUser?.id).sort((a, b) => b.createdAt - a.createdAt)[0]
  return (
    <div className="max-w-md mx-auto text-center py-8">
      <CheckCircle2 size={80} className="text-primary mx-auto" />
      <h1 className="text-3xl font-extrabold mt-4">Order Confirmed!</h1>
      <p className="text-muted mt-2">{latest ? `Order ${latest.id.slice(0, 8).toUpperCase()} placed successfully` : 'Your order has been placed'}</p>
      {latest && (
        <Card className="p-5 mt-6 text-left">
          <div className="space-y-2 text-sm">
            {latest.items.map((i, k) => <div key={k} className="flex justify-between"><span>{i.name}</span><b>{inr(i.lotValue)}</b></div>)}
            <div className="border-t border-black/10 pt-2 flex justify-between font-extrabold"><span>Total paid</span><span className="text-primary">{inr(latest.total)}</span></div>
          </div>
          <Badge color="green" >{latest.status}</Badge>
        </Card>
      )}
      <div className="flex flex-col gap-3 mt-6">
        <Link to="/trader/orders"><Btn className="w-full !py-4">View Order History</Btn></Link>
        <Link to="/trader/marketplace"><Btn variant="secondary" className="w-full !py-4">Continue Shopping</Btn></Link>
      </div>
      <p className="text-xs text-muted mt-4">The purchased lots are now marked as sold and cannot be bought again.</p>
    </div>
  )
}

/* ============ 48. Order History ============ */
export function OrderHistory() {
  const { orders, currentUser } = useStore()
  const mine = orders.filter(o => o.traderId === currentUser?.id)
  const [filter, setFilter] = useState<'all' | 'active' | 'delivered'>('all')
  const shown = mine.filter(o => filter === 'all' || (filter === 'active' ? o.status !== 'delivered' && o.status !== 'cancelled' : o.status === 'delivered'))
  return (
    <div>
      <PageHeader title="Order History" subtitle={`${mine.length} order(s)`} />
      <div className="flex gap-2 mb-4">
        {(['all', 'active', 'delivered'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-full text-sm font-bold ${filter === f ? 'bg-primary text-white' : 'bg-white border border-black/10 text-muted'}`}>
            {f === 'all' ? 'All' : f === 'active' ? 'Active' : 'Delivered'}
          </button>
        ))}
      </div>
      {shown.length === 0 ? <EmptyState icon={<ClipboardList size={48} />} title="No orders" desc="Your orders will appear here after checkout." /> : (
        <div className="space-y-3">{shown.map(o => <TraderOrderCard key={o.id} o={o} />)}</div>
      )}
    </div>
  )
}

function TraderOrderCard({ o }: { o: Order }) {
  const color = { placed: 'amber', confirmed: 'blue', out_for_delivery: 'blue', delivered: 'green', cancelled: 'red' }[o.status]
  return (
    <Link to={`/trader/orders/${o.id}/track`}>
      <Card className="p-4 flex items-center justify-between hover:border-primary/50 transition">
        <div>
          <div className="font-bold">{o.id.slice(0, 8).toUpperCase()}</div>
          <div className="text-sm text-muted">{o.items.map(i => i.name).join(', ')} · {new Date(o.createdAt).toLocaleDateString('en-IN')}</div>
        </div>
        <div className="text-right">
          <div className="font-extrabold text-forest">{inr(o.total)}</div>
          <Badge color={color as any}>{o.status.replace(/_/g, ' ')}</Badge>
        </div>
      </Card>
    </Link>
  )
}

/* ============ 49. Order Tracking ============ */
export function OrderTracking() {
  const { id } = useParams()
  const { orders, currentUser, listings } = useStore()
  const o = orders.find(x => x.id === id && x.traderId === currentUser?.id) ?? (id === 'demo' ? orders.find(x => x.traderId === currentUser?.id) : undefined)
  if (!o) return <EmptyState icon={<Package size={48} />} title="Order not found" />
  const steps = ['placed', 'confirmed', 'out_for_delivery', 'delivered']
  const idx = steps.indexOf(o.status)
  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader title={`Track Order ${o.id.slice(0, 8).toUpperCase()}`} back="/trader/orders" />
      <Card className="p-6 mb-4">
        <div className="space-y-0">
          {steps.map((s, i) => (
            <div key={s} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${i <= idx ? 'bg-primary text-white' : 'bg-black/10 text-muted'}`}>
                  {i < idx ? <CheckCircle2 size={16} /> : i + 1}
                </div>
                {i < steps.length - 1 && <div className={`w-0.5 flex-1 min-h-8 ${i < idx ? 'bg-primary' : 'bg-black/10'}`} />}
              </div>
              <div className="pb-6">
                <div className={`font-bold ${i <= idx ? 'text-ink' : 'text-muted'}`}>{s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</div>
                <div className="text-xs text-muted">{i <= idx ? 'Done' : 'Pending'}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>
      <Card className="p-5">
        <h3 className="font-bold mb-3">Order details</h3>
        {o.items.map((i, k) => {
          const l = listings.find(x => x.id === i.listingId)
          return (
            <div key={k} className="flex justify-between text-sm py-1.5 border-b border-black/5">
              <span>{i.name} · {kgLabel(i.weightKg)}{l ? ` · from ${l.farmerName}` : ''}</span>
              <b>{inr(i.lotValue)}</b>
            </div>
          )
        })}
        <div className="flex justify-between font-extrabold mt-3"><span>Total</span><span className="text-primary">{inr(o.total)}</span></div>
        <div className="text-sm text-muted mt-2">Deliver to: {o.address} · Paid via {o.paymentMethod}</div>
      </Card>
    </div>
  )
}

/* ============ 50. Trader Profile & Settings ============ */
export function TraderProfile() {
  const { currentUser, updateProfile, logout, orders } = useStore()
  const nav = useNavigate()
  const [f, setF] = useState({ businessName: currentUser?.businessName ?? '', district: currentUser?.district ?? '', phone: currentUser?.phone ?? '' })
  const [saved, setSaved] = useState(false)
  const myOrders = orders.filter(o => o.traderId === currentUser?.id)
  const totalSpent = myOrders.reduce((a, o) => a + o.total, 0)
  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader title="Profile & Settings" />
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="p-6 md:col-span-1 text-center">
          <div className="w-20 h-20 rounded-full bg-forest text-white flex items-center justify-center text-3xl font-extrabold mx-auto">{(currentUser?.businessName ?? currentUser?.name ?? '?')[0]}</div>
          <div className="font-bold text-lg mt-3">{currentUser?.businessName ?? currentUser?.name}</div>
          <div className="text-sm text-muted">{currentUser?.phone}</div>
          <Badge color={currentUser?.verified ? 'green' : 'amber'}>{currentUser?.verified ? '✓ Verified business' : 'Pending verification'}</Badge>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted">Orders</span><b>{myOrders.length}</b></div>
            <div className="flex justify-between"><span className="text-muted">Total spent</span><b>{inr(totalSpent)}</b></div>
          </div>
        </Card>
        <Card className="p-6 md:col-span-2">
          <h3 className="font-bold text-lg mb-4">Business details</h3>
          <div className="space-y-4">
            <Field label="Business name"><input className={inputCls} value={f.businessName} onChange={e => setF({ ...f, businessName: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="District"><input className={inputCls} value={f.district} onChange={e => setF({ ...f, district: e.target.value })} /></Field>
              <Field label="Phone"><input className={inputCls} value={f.phone} disabled /></Field>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted bg-bg rounded-xl p-3">
              <ShieldCheck size={18} className="text-primary" />
              {currentUser?.verified ? 'Your business is verified. Full marketplace access enabled.' : 'Business verification pending. You can still browse; buying unlocks after verification.'}
            </div>
            <Btn className="w-full" onClick={() => { updateProfile({ businessName: f.businessName, district: f.district }); setSaved(true); setTimeout(() => setSaved(false), 2000) }}>{saved ? '✓ Saved!' : 'Save changes'}</Btn>
            <Link to="/trader/verify"><Btn variant="outline" className="w-full"><BadgeCheck size={18} /> Business verification</Btn></Link>
          </div>
        </Card>
      </div>
      <Card className="p-5 mt-4 flex items-center justify-between">
        <div className="flex items-center gap-3"><Settings className="text-primary" size={22} /><span className="font-bold">Settings</span></div>
        <span className="text-sm text-muted">Demo mode — settings stored locally</span>
      </Card>
      <button onClick={() => { logout(); nav('/') }} className="w-full mt-4 bg-red-50 text-red-600 rounded-2xl py-4 font-bold">Log out</button>
    </div>
  )
}

/* shared bits re-exported for other files */
export { LOT_NOTICE }
