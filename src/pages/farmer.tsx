import React, { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Package, PlusCircle, Handshake, ShoppingBag, Wallet, Bell, User as UserIcon,
  Globe, TrendingUp, CheckCircle2, XCircle, Phone, Truck, MapPin, IndianRupee,
  Eye, Pencil, Trash2, RefreshCw, Volume2, Type, Contrast, ChevronRight,
  ClipboardList, CreditCard, Languages, CircleAlert,
} from 'lucide-react'
import { BigButton, Card, Badge, Stat, Field, inputCls, PageHeader, EmptyState, Btn, VoiceButton } from '../components/ui'
import { useStore } from '../lib/store'
import { inr, ratePerKg } from '../lib/currency'
import { kgLabel, fmtWeight, lotValue } from '../lib/weight'
import { LANGUAGES, speak } from '../lib/i18n'
import { Listing, Order } from '../lib/types'

/* ============ 11. Farmer Dashboard ============ */
export function FarmerDashboard() {
  const { currentUser, listings, offers, orders, t } = useStore()
  const myListings = listings.filter(l => l.farmerId === currentUser?.id)
  const active = myListings.filter(l => l.status === 'available').length
  const pendingOffers = offers.filter(o => o.status === 'pending' && myListings.some(l => l.id === o.listingId)).length
  const myOrders = orders.filter(o => o.farmerId === currentUser?.id)
  const earned = myOrders.filter(o => o.status === 'delivered').reduce((a, o) => a + o.total, 0)

  const cards = [
    { to: '/farmer/sell', label: t('sellProduce'), icon: <PlusCircle size={26} />, big: true },
    { to: '/farmer/products', label: t('myProducts'), icon: <Package size={22} />, badge: active },
    { to: '/farmer/offers', label: t('buyerOffers'), icon: <Handshake size={22} />, badge: pendingOffers },
    { to: '/farmer/orders', label: t('myOrders'), icon: <ShoppingBag size={22} />, badge: myOrders.length },
    { to: '/farmer/earnings', label: t('myEarnings'), icon: <Wallet size={22} /> },
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-ink">{t('welcome')}, {currentUser?.name?.split(' ')[0]}!</h1>
        <p className="text-muted mt-1">{currentUser?.district ?? ''} · {t('tagline')}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <Stat label={t('activeListings')} value={String(active)} icon={<Package size={20} />} />
        <Stat label={t('pendingOffers')} value={String(pendingOffers)} icon={<Handshake size={20} />} />
        <Stat label={t('totalEarned')} value={inr(earned)} icon={<IndianRupee size={20} />} />
        <Stat label={t('myOrders')} value={String(myOrders.length)} icon={<ShoppingBag size={20} />} />
      </div>

      <Link to="/farmer/sell" className="block mb-6">
        <div className="bg-primary text-white rounded-3xl p-6 flex items-center gap-4 shadow-lg">
          <div className="bg-white/20 rounded-2xl p-4"><PlusCircle size={36} /></div>
          <div>
            <div className="text-xl font-extrabold">{t('sellProduce')}</div>
            <div className="text-green-200 text-sm">List your harvest in under 2 minutes</div>
          </div>
          <ChevronRight size={28} className="ml-auto" />
        </div>
      </Link>

      <div className="grid grid-cols-2 gap-3">
        {cards.slice(1).map(c => (
          <Link key={c.to} to={c.to}>
            <Card className="p-5 flex flex-col items-center text-center hover:border-primary/50 transition relative">
              {c.badge ? <span className="absolute top-3 right-3 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">{c.badge}</span> : null}
              <div className="text-primary mb-2">{c.icon}</div>
              <div className="font-bold text-sm">{c.label}</div>
            </Card>
          </Link>
        ))}
      </div>

      {myListings.length > 0 && (
        <div className="mt-8">
          <h2 className="font-bold text-lg mb-3">{t('myListings')}</h2>
          <div className="space-y-3">
            {myListings.slice(0, 3).map(l => <ListingRow key={l.id} l={l} />)}
          </div>
        </div>
      )}
    </div>
  )
}

function ListingRow({ l }: { l: Listing }) {
  const { t } = useStore()
  return (
    <Link to={`/farmer/products/${l.id}`}>
      <Card className="p-4 flex items-center gap-4">
        {l.image ? <img src={l.image} className="w-16 h-16 rounded-xl object-cover" alt="" /> : <div className="w-16 h-16 rounded-xl bg-light flex items-center justify-center text-2xl">🌱</div>}
        <div className="flex-1 min-w-0">
          <div className="font-bold truncate">{l.name}</div>
          <div className="text-xs text-muted">{kgLabel(l.weightKg)} · {ratePerKg(l.ratePerKg)}</div>
        </div>
        <div className="text-right">
          <Badge color={l.status === 'available' ? 'green' : l.status === 'sold' ? 'blue' : 'gray'}>{l.status === 'available' ? t('available') : l.status === 'sold' ? t('sold') : t('cancelled')}</Badge>
          <div className="text-sm font-bold text-forest mt-1">{inr(l.weightKg * l.ratePerKg)}</div>
        </div>
      </Card>
    </Link>
  )
}

/* ============ 22. My Products ============ */
export function MyProducts() {
  const { listings, currentUser, t } = useStore()
  const nav = useNavigate()
  const [filter, setFilter] = useState<'all' | 'available' | 'sold'>('all')
  const mine = listings.filter(l => l.farmerId === currentUser?.id)
  const shown = mine.filter(l => filter === 'all' || l.status === filter)
  return (
    <div>
      <PageHeader title={t('myProducts')} back="/farmer" />
      <div className="flex gap-2 mb-4">
        {(['all', 'available', 'sold'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full text-sm font-bold ${filter === f ? 'bg-primary text-white' : 'bg-white border border-black/10 text-muted'}`}>
            {f === 'all' ? 'All' : f === 'available' ? t('activeListings') : t('soldListings')} ({f === 'all' ? mine.length : mine.filter(l => l.status === f).length})
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <EmptyState icon={<Package size={48} />} title={t('noListings')} action={<BigButton onClick={() => nav('/farmer/sell')}>{t('sellProduce')}</BigButton>} />
      ) : (
        <div className="space-y-3">{shown.map(l => <ListingRow key={l.id} l={l} />)}</div>
      )}
    </div>
  )
}

/* ============ 23. Product Details ============ */
export function ProductDetails() {
  const { id } = useParams()
  const { listings, offers, t } = useStore()
  const l = listings.find(x => x.id === id) ?? (id === 'demo' ? listings[0] : undefined)
  if (!l) return <EmptyState icon={<CircleAlert size={48} />} title="Listing not found" />
  const lotOffers = offers.filter(o => o.listingId === l.id)
  return (
    <div>
      <PageHeader title={l.name} back="/farmer/products" />
      <Card className="overflow-hidden mb-4">
        {l.image ? <img src={l.image} className="w-full h-64 object-cover" alt={l.name} /> : <div className="w-full h-48 bg-light flex items-center justify-center text-6xl">🌱</div>}
        <div className="p-5">
          <div className="flex items-center justify-between">
            <Badge color={l.status === 'available' ? 'green' : 'blue'}>{l.status}</Badge>
            <span className="text-xs text-muted">{l.category} · {l.grade}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="bg-bg rounded-xl p-3"><div className="text-xs text-muted">{t('weight')}</div><div className="font-bold">{fmtWeight(l.weightKg)}</div></div>
            <div className="bg-bg rounded-xl p-3"><div className="text-xs text-muted">{t('pricePerKg')}</div><div className="font-bold">{ratePerKg(l.ratePerKg)}</div></div>
            <div className="bg-bg rounded-xl p-3"><div className="text-xs text-muted">{t('lotValue')}</div><div className="font-bold text-primary">{inr(lotValue(l.weightKg, l.ratePerKg))}</div></div>
            <div className="bg-bg rounded-xl p-3"><div className="text-xs text-muted">{t('harvestDate')}</div><div className="font-bold">{l.harvestDate}</div></div>
          </div>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex gap-2"><MapPin size={16} className="text-muted mt-0.5" /><span>{l.location}</span></div>
            {l.description && <p className="text-muted">{l.description}</p>}
          </div>
          <div className="flex gap-3 mt-5">
            <Btn to={`/farmer/products/${l.id}/edit`} variant="secondary" className="flex-1"><Pencil size={16} /> {t('edit')}</Btn>
            {l.status === 'available' && <ManageButtons l={l} />}
          </div>
        </div>
      </Card>
      <h3 className="font-bold text-lg mb-3">{t('offers')} ({lotOffers.length})</h3>
      {lotOffers.length === 0 ? <p className="text-muted text-sm">No offers yet. Buyers will see your listing in the marketplace.</p> : (
        <div className="space-y-3">{lotOffers.map(o => <OfferMini key={o.id} offerId={o.id} />)}</div>
      )}
    </div>
  )
}

function ManageButtons({ l }: { l: Listing }) {
  const { setListingStatus, deleteListing, t } = useStore()
  const nav = useNavigate()
  return (
    <div className="flex gap-2">
      <button onClick={() => setListingStatus(l.id, l.status === 'available' ? 'cancelled' : 'available')}
        className="bg-amber-100 text-amber-800 rounded-xl px-4 py-3 font-bold text-sm flex items-center gap-2">
        <RefreshCw size={16} /> {l.status === 'available' ? t('markUnavailable') : t('republish')}
      </button>
      <button onClick={() => { if (confirm('Delete this listing?')) { deleteListing(l.id); nav('/farmer/products') } }}
        className="bg-red-50 text-red-600 rounded-xl px-4 py-3 font-bold text-sm flex items-center gap-2">
        <Trash2 size={16} />
      </button>
    </div>
  )
}

/* ============ 24. Edit Product ============ */
export function EditProduct() {
  const { id } = useParams()
  const { listings, updateListing, t } = useStore()
  const nav = useNavigate()
  const l = listings.find(x => x.id === id) ?? (id === 'demo' ? listings[0] : undefined)
  const [f, setF] = useState({
    weightVal: l ? String(l.weightKg) : '', weightUnit: 'kg' as const,
    pricePerKg: l ? String(l.ratePerKg) : '', grade: l?.grade ?? 'Grade A',
    harvestDate: l?.harvestDate ?? '', description: l?.description ?? '', location: l?.location ?? '',
  })
  if (!l) return <EmptyState icon={<CircleAlert size={48} />} title="Listing not found" />
  const weightKg = parseFloat(f.weightVal) || 0
  const rate = parseFloat(f.pricePerKg) || 0
  return (
    <div>
      <PageHeader title={`${t('edit')} — ${l.name}`} back={`/farmer/products/${l.id}`} />
      <Card className="p-6 space-y-4">
        <Field label="Weight (kg — normalized automatically)">
          <input className={inputCls} type="number" value={f.weightVal} onChange={e => setF({ ...f, weightVal: e.target.value })} />
        </Field>
        <Field label="Price per kg (₹)">
          <input className={inputCls} type="number" value={f.pricePerKg} onChange={e => setF({ ...f, pricePerKg: e.target.value })} />
        </Field>
        <Field label="Grade">
          <select className={inputCls} value={f.grade} onChange={e => setF({ ...f, grade: e.target.value })}>
            {['Grade A', 'Grade B', 'Premium', 'Standard', 'Organic'].map(g => <option key={g}>{g}</option>)}
          </select>
        </Field>
        <Field label="Harvest date"><input className={inputCls} type="date" value={f.harvestDate} onChange={e => setF({ ...f, harvestDate: e.target.value })} /></Field>
        <Field label="Location"><input className={inputCls} value={f.location} onChange={e => setF({ ...f, location: e.target.value })} /></Field>
        <Field label="Description"><textarea className={inputCls} rows={3} value={f.description} onChange={e => setF({ ...f, description: e.target.value })} /></Field>
        <div className="bg-light rounded-xl p-4 text-center">
          <div className="text-sm text-muted">{t('totalValue')}</div>
          <div className="text-2xl font-extrabold text-forest">{inr(weightKg * rate)}</div>
        </div>
        <div className="flex gap-3">
          <BigButton tone="light" onClick={() => nav(`/farmer/products/${l.id}`)}>{t('cancel')}</BigButton>
          <BigButton onClick={() => {
            if (weightKg <= 0 || rate <= 0) return alert('Weight and price must be greater than zero')
            updateListing(l.id, { weightKg, ratePerKg: rate, grade: f.grade, harvestDate: f.harvestDate, description: f.description || undefined, location: f.location })
            nav(`/farmer/products/${l.id}`)
          }}>{t('save')}</BigButton>
        </div>
      </Card>
    </div>
  )
}

/* ============ 25/26/27. Offers ============ */
function OfferMini({ offerId }: { offerId: string }) {
  const { offers, listings, respondOffer, t } = useStore()
  const o = offers.find(x => x.id === offerId)!
  const l = listings.find(x => x.id === o.listingId)
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-bold">{o.traderName}</div>
          <div className="text-sm text-muted">{ratePerKg(o.pricePerKg)} → <b className="text-forest">{inr(o.totalValue)}</b></div>
          {o.message && <div className="text-xs text-muted mt-1">"{o.message}"</div>}
        </div>
        <Badge color={o.status === 'pending' ? 'amber' : o.status === 'accepted' ? 'green' : 'red'}>{o.status === 'pending' ? t('pending') : o.status === 'accepted' ? t('accepted') : t('rejected')}</Badge>
      </div>
      {o.status === 'pending' && l && (
        <div className="flex gap-2 mt-3">
          <Btn className="flex-1 !py-2.5 !text-sm" onClick={() => respondOffer(o.id, true)}><CheckCircle2 size={16} /> {t('accept')}</Btn>
          <Btn variant="danger" className="flex-1 !py-2.5 !text-sm" onClick={() => respondOffer(o.id, false)}><XCircle size={16} /> {t('reject')}</Btn>
        </div>
      )}
      {o.status === 'accepted' && <div className="text-xs text-primary font-semibold mt-2">✓ {t('orderPlaced')} — see {t('myOrders')}</div>}
    </Card>
  )
}

export function OffersList() {
  const { offers, listings, currentUser, t } = useStore()
  const mine = listings.filter(l => l.farmerId === currentUser?.id).map(l => l.id)
  const myOffers = offers.filter(o => mine.includes(o.listingId))
  const pending = myOffers.filter(o => o.status === 'pending')
  const rest = myOffers.filter(o => o.status !== 'pending')
  return (
    <div>
      <PageHeader title={t('buyerOffers')} subtitle={t('negotiateHint')} back="/farmer" />
      {myOffers.length === 0 ? <EmptyState icon={<Handshake size={48} />} title="No offers yet" desc="When traders make offers on your listings, they appear here." /> : (
        <div className="space-y-3">
          {pending.length > 0 && <h3 className="font-bold text-amber-700">{t('pendingOffers')} ({pending.length})</h3>}
          {[...pending, ...rest].map(o => <OfferMini key={o.id} offerId={o.id} />)}
        </div>
      )}
    </div>
  )
}

export function OfferDetails() {
  const { id } = useParams()
  const nav = useNavigate()
  const { offers, listings, respondOffer, t } = useStore()
  const o = offers.find(x => x.id === id) ?? (id === 'demo' ? offers[0] : undefined)
  if (!o) return <EmptyState icon={<CircleAlert size={48} />} title="Offer not found" />
  const l = listings.find(x => x.id === o.listingId)
  return (
    <div>
      <PageHeader title="Offer Details" back="/farmer/offers" />
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-light flex items-center justify-center"><Store2 /></div>
          <div><div className="font-bold text-lg">{o.traderName}</div><Badge color={o.status === 'pending' ? 'amber' : o.status === 'accepted' ? 'green' : 'red'}>{o.status}</Badge></div>
        </div>
        {l && (
          <div className="bg-bg rounded-xl p-4 space-y-2 text-sm">
            <div className="font-bold">{l.name} — {kgLabel(l.weightKg)}</div>
            <div className="flex justify-between"><span className="text-muted">{t('askingPrice')}</span><b>{ratePerKg(l.ratePerKg)}</b></div>
            <div className="flex justify-between"><span className="text-muted">{t('offeredPrice')}</span><b className="text-primary">{ratePerKg(o.pricePerKg)}</b></div>
            <div className="flex justify-between border-t border-black/10 pt-2"><span className="font-bold">{t('agreedPrice')} / {t('totalValue')}</span><b className="text-forest text-lg">{inr(o.totalValue)}</b></div>
          </div>
        )}
        {o.message && <p className="text-sm text-muted">Message: "{o.message}"</p>}
        <p className="text-xs text-muted">{new Date(o.createdAt).toLocaleString('en-IN')}</p>
        {o.status === 'pending' && (
          <div className="flex gap-3">
            <Btn className="flex-1" onClick={() => { respondOffer(o.id, true); nav(-1) }}><CheckCircle2 size={18} /> {t('accept')}</Btn>
            <Btn variant="danger" className="flex-1" onClick={() => { respondOffer(o.id, false); nav(-1) }}><XCircle size={18} /> {t('reject')}</Btn>
          </div>
        )}
      </Card>
    </div>
  )
}
function Store2() { return <Handshake size={26} className="text-primary" /> }

/* ============ 28/29. Orders ============ */
export function MyOrders() {
  const { orders, currentUser, t } = useStore()
  const mine = orders.filter(o => o.farmerId === currentUser?.id)
  return (
    <div>
      <PageHeader title={t('myOrders')} back="/farmer" />
      {mine.length === 0 ? <EmptyState icon={<ShoppingBag size={48} />} title="No orders yet" desc="When a trader buys your lot, the order appears here." /> : (
        <div className="space-y-3">{mine.map(o => <OrderCard key={o.id} o={o} />)}</div>
      )}
    </div>
  )
}

function OrderCard({ o }: { o: Order }) {
  const { t } = useStore()
  const statusColor = { placed: 'amber', confirmed: 'blue', out_for_delivery: 'blue', delivered: 'green', cancelled: 'red' }[o.status]
  return (
    <Link to={`/farmer/orders/${o.id}`}>
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-bold">{o.traderName}</div>
            <div className="text-xs text-muted">{o.id.slice(0, 8).toUpperCase()} · {new Date(o.createdAt).toLocaleDateString('en-IN')}</div>
          </div>
          <Badge color={statusColor as any}>{t(o.status === 'out_for_delivery' ? 'outForDelivery' : o.status)}</Badge>
        </div>
        <div className="mt-3 flex justify-between items-center">
          <div className="text-sm text-muted">{o.items.map(i => i.name).join(', ')} · {kgLabel(o.items.reduce((a, i) => a + i.weightKg, 0))}</div>
          <div className="font-extrabold text-forest">{inr(o.total)}</div>
        </div>
      </Card>
    </Link>
  )
}

export function OrderDetails() {
  const { id } = useParams()
  const { orders, updateOrderStatus, t } = useStore()
  const nav = useNavigate()
  const o = orders.find(x => x.id === id) ?? (id === 'demo' ? orders[0] : undefined)
  if (!o) return <EmptyState icon={<CircleAlert size={48} />} title="Order not found" />
  return (
    <div>
      <PageHeader title={`Order ${o.id.slice(0, 8).toUpperCase()}`} back="/farmer/orders" />
      <Card className="p-5 mb-4">
        <div className="flex items-center justify-between mb-3">
          <div className="font-bold text-lg">{o.traderName}</div>
          <Badge color={o.status === 'delivered' ? 'green' : o.status === 'cancelled' ? 'red' : 'blue'}>{t(o.status === 'out_for_delivery' ? 'outForDelivery' : o.status)}</Badge>
        </div>
        <div className="space-y-2">
          {o.items.map((i, k) => (
            <div key={k} className="flex justify-between text-sm border-b border-black/5 pb-2">
              <span>{i.name} — {kgLabel(i.weightKg)} @ {ratePerKg(i.ratePerKg)}</span>
              <b>{inr(i.lotValue)}</b>
            </div>
          ))}
          <div className="flex justify-between text-sm pt-1"><span className="text-muted">{t('subtotal')}</span><span>{inr(o.subtotal)}</span></div>
          <div className="flex justify-between text-sm"><span className="text-muted">{t('transportCharges')}</span><span>{inr(o.transport)}</span></div>
          <div className="flex justify-between text-sm"><span className="text-muted">{t('additionalCharges')}</span><span>{inr(o.charges)}</span></div>
          <div className="flex justify-between font-extrabold text-lg border-t border-black/10 pt-2"><span>{t('finalAmount')}</span><span className="text-primary">{inr(o.total)}</span></div>
        </div>
      </Card>
      {o.status === 'confirmed' && (
        <Link to={`/farmer/orders/${o.id}/delivery`}><BigButton><Truck size={20} /> {t('deliveryCoordination')}</BigButton></Link>
      )}
      {o.status === 'out_for_delivery' && (
        <BigButton onClick={() => { updateOrderStatus(o.id, 'delivered'); nav('/farmer/orders') }}><CheckCircle2 size={20} /> {t('confirmDelivery')}</BigButton>
      )}
    </div>
  )
}

/* ============ 30. Delivery Coordination ============ */
export function DeliveryCoordination() {
  const { id } = useParams()
  const { orders, updateOrderStatus, t } = useStore()
  const nav = useNavigate()
  const o = orders.find(x => x.id === id) ?? (id === 'demo' ? orders[0] : undefined)
  if (!o) return <EmptyState icon={<CircleAlert size={48} />} title="Order not found" />
  return (
    <div>
      <PageHeader title={t('deliveryCoordination')} back={`/farmer/orders/${o.id}`} />
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-light flex items-center justify-center"><Truck size={26} className="text-primary" /></div>
          <div>
            <div className="font-bold text-lg">{o.traderName}</div>
            <div className="text-sm text-muted">{o.items.map(i => i.name).join(', ')}</div>
          </div>
        </div>
        <div className="bg-bg rounded-xl p-4 space-y-2 text-sm">
          <div className="flex gap-2"><MapPin size={16} className="text-muted" /><span>{o.address}</span></div>
          <div className="flex gap-2"><Phone size={16} className="text-muted" /><span>Contact via AgriBulk (demo)</span></div>
          <div className="flex gap-2"><IndianRupee size={16} className="text-muted" /><span>Transport: {inr(o.transport)}</span></div>
        </div>
        <p className="text-sm text-muted">{t('arrangePickup')}</p>
        <div className="flex flex-col gap-3">
          <BigButton onClick={() => { updateOrderStatus(o.id, 'out_for_delivery'); nav('/farmer/orders') }}><Truck size={20} /> Mark Out for Delivery</BigButton>
          <BigButton tone="light" onClick={() => { updateOrderStatus(o.id, 'delivered'); nav('/farmer/orders') }}><CheckCircle2 size={20} /> {t('confirmDelivery')}</BigButton>
        </div>
      </Card>
    </div>
  )
}

/* ============ 31. Earnings Dashboard ============ */
export function Earnings() {
  const { orders, currentUser, t } = useStore()
  const mine = orders.filter(o => o.farmerId === currentUser?.id)
  const delivered = mine.filter(o => o.status === 'delivered')
  const pending = mine.filter(o => o.status !== 'delivered' && o.status !== 'cancelled')
  const monthKey = new Date().toISOString().slice(0, 7)
  const thisMonth = delivered.filter(o => new Date(o.createdAt).toISOString().slice(0, 7) === monthKey).reduce((a, o) => a + o.total, 0)
  const total = delivered.reduce((a, o) => a + o.total, 0)
  const pendingAmt = pending.reduce((a, o) => a + o.total, 0)
  return (
    <div>
      <PageHeader title={t('earnings')} back="/farmer" />
      <div className="grid grid-cols-2 gap-3 mb-6">
        <Stat label={t('thisMonth')} value={inr(thisMonth)} icon={<TrendingUp size={20} />} />
        <Stat label={t('totalEarned')} value={inr(total)} icon={<Wallet size={20} />} />
        <Stat label={t('pendingPayout')} value={inr(pendingAmt)} icon={<IndianRupee size={20} />} />
        <Stat label={t('orders')} value={String(mine.length)} icon={<ClipboardList size={20} />} />
      </div>
      <h3 className="font-bold text-lg mb-3">{t('earningsSummary')}</h3>
      {delivered.length === 0 ? <EmptyState icon={<Wallet size={48} />} title="No earnings yet" desc="Earnings appear after orders are delivered." /> : (
        <div className="space-y-3">{delivered.map(o => (
          <Card key={o.id} className="p-4 flex justify-between items-center">
            <div><div className="font-bold">{o.traderName}</div><div className="text-xs text-muted">{new Date(o.createdAt).toLocaleDateString('en-IN')}</div></div>
            <div className="font-extrabold text-forest">{inr(o.total)}</div>
          </Card>
        ))}</div>
      )}
    </div>
  )
}

/* ============ 32. Payment History ============ */
export function PaymentHistory() {
  const { orders, currentUser, t } = useStore()
  const mine = orders.filter(o => o.farmerId === currentUser?.id)
  return (
    <div>
      <PageHeader title={t('paymentHistory')} back="/farmer/earnings" />
      {mine.length === 0 ? <EmptyState icon={<CreditCard size={48} />} title="No payments yet" /> : (
        <div className="space-y-3">{mine.map(o => (
          <Card key={o.id} className="p-4">
            <div className="flex justify-between items-center">
              <div>
                <div className="font-bold">{o.traderName}</div>
                <div className="text-xs text-muted">{o.id.slice(0, 8).toUpperCase()} · {o.paymentMethod}</div>
              </div>
              <div className="text-right">
                <div className="font-extrabold text-forest">{inr(o.total)}</div>
                <Badge color={o.status === 'delivered' ? 'green' : 'amber'}>{o.status === 'delivered' ? t('paymentReceived') : t('paymentPending')}</Badge>
              </div>
            </div>
          </Card>
        ))}</div>
      )}
    </div>
  )
}

/* ============ 33. Notifications ============ */
export function Notifications() {
  const { notifications, currentUser, markNotificationsRead, t } = useStore()
  const mine = notifications.filter(n => n.userId === currentUser?.id)
  React.useEffect(() => { markNotificationsRead() }, [])
  return (
    <div>
      <PageHeader title={t('notifications')} back="/farmer" />
      {mine.length === 0 ? <EmptyState icon={<Bell size={48} />} title={t('noNotifications')} /> : (
        <div className="space-y-3">{mine.map(n => (
          <Card key={n.id} className="p-4 flex gap-3">
            <Bell size={20} className="text-primary shrink-0 mt-0.5" />
            <div>
              <p className="text-sm">{n.text}</p>
              <p className="text-xs text-muted mt-1">{new Date(n.createdAt).toLocaleString('en-IN')}</p>
            </div>
          </Card>
        ))}</div>
      )}
    </div>
  )
}

/* ============ 34. Farmer Profile ============ */
export function FarmerProfile() {
  const { currentUser, updateProfile, logout, t } = useStore()
  const nav = useNavigate()
  const [f, setF] = useState({ name: currentUser?.name ?? '', phone: currentUser?.phone ?? '', village: currentUser?.village ?? '', district: currentUser?.district ?? '', state: 'West Bengal' })
  const [saved, setSaved] = useState(false)
  return (
    <div>
      <PageHeader title={t('myProfile')} back="/farmer" />
      <Card className="p-6 mb-4">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-16 h-16 rounded-full bg-primary text-white flex items-center justify-center text-2xl font-extrabold">{currentUser?.name?.[0]}</div>
          <div>
            <div className="font-bold text-lg">{currentUser?.name}</div>
            <div className="text-sm text-muted">{currentUser?.phone} · {currentUser?.district}</div>
          </div>
          <Badge color="green">{t('farmer')}</Badge>
        </div>
        <div className="space-y-4">
          <Field label={t('name')}><input className={inputCls} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field>
          <Field label={t('phone')}><input className={inputCls} value={f.phone} disabled /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Village"><input className={inputCls} value={f.village} onChange={e => setF({ ...f, village: e.target.value })} /></Field>
            <Field label="District"><input className={inputCls} value={f.district} onChange={e => setF({ ...f, district: e.target.value })} /></Field>
          </div>
          <BigButton onClick={() => { updateProfile({ name: f.name, village: f.village, district: f.district }); setSaved(true); setTimeout(() => setSaved(false), 2000) }}>
            {saved ? '✓ Saved!' : t('save')}
          </BigButton>
        </div>
      </Card>
      <Link to="/farmer/language"><Card className="p-5 flex items-center justify-between hover:border-primary/50 transition">
        <div className="flex items-center gap-3"><Languages className="text-primary" size={22} /><div><div className="font-bold">{t('language')}</div><div className="text-xs text-muted">{LANGUAGES.find(l => l.code === currentUser?.language)?.native ?? 'English'}</div></div></div>
        <ChevronRight size={20} className="text-muted" />
      </Card></Link>
      <Link to="/farmer/notifications"><Card className="p-5 flex items-center justify-between hover:border-primary/50 transition mt-3">
        <div className="flex items-center gap-3"><Bell className="text-primary" size={22} /><div className="font-bold">{t('notifications')}</div></div>
        <ChevronRight size={20} className="text-muted" />
      </Card></Link>
      <button onClick={() => { logout(); nav('/') }} className="w-full mt-4 bg-red-50 text-red-600 rounded-2xl py-4 font-bold">{t('logout')}</button>
    </div>
  )
}

/* ============ 35. Language & Accessibility ============ */
export function LanguageSettings() {
  const { lang, setLang, t, currentUser } = useStore()
  const [largeText, setLargeText] = useState(localStorage.getItem('agribulk-large-text') === '1')
  const [contrast, setContrast] = useState(localStorage.getItem('agribulk-contrast') === '1')

  React.useEffect(() => {
    document.documentElement.style.fontSize = largeText ? '18px' : ''
    document.documentElement.classList.toggle('high-contrast', contrast)
    localStorage.setItem('agribulk-large-text', largeText ? '1' : '0')
    localStorage.setItem('agribulk-contrast', contrast ? '1' : '0')
  }, [largeText, contrast])

  const sampleKeys = ['dashboard', 'sellProduce', 'myProducts', 'buyerOffers', 'myOrders', 'myEarnings', 'welcome']

  return (
    <div>
      <PageHeader title={t('language')} subtitle={t('languageNote')} back="/farmer/profile" />
      <Card className="p-5 mb-4">
        <div className="flex items-center gap-2 mb-4"><Globe className="text-primary" size={22} /><h3 className="font-bold">{t('language')}</h3></div>
        <div className="grid grid-cols-2 gap-3">
          {LANGUAGES.map(l => (
            <button key={l.code} onClick={() => setLang(l.code)}
              className={`rounded-xl border-2 p-4 text-left font-bold transition ${lang === l.code ? 'border-primary bg-light' : 'border-black/10 hover:border-primary/40'}`}>
              <div>{l.native}</div>
              <div className="text-xs font-normal text-muted">{l.label}</div>
            </button>
          ))}
        </div>
        <p className="text-xs text-muted mt-3">{t('languageNote')}</p>
      </Card>

      <Card className="p-5 mb-4">
        <h3 className="font-bold mb-4">Accessibility</h3>
        <div className="space-y-3">
          <button onClick={() => setLargeText(!largeText)} className="w-full flex items-center justify-between p-4 rounded-xl border border-black/10">
            <span className="flex items-center gap-3 font-semibold"><Type size={20} className="text-primary" /> {t('largeText')}</span>
            <span className={`w-12 h-7 rounded-full transition ${largeText ? 'bg-primary' : 'bg-black/15'} relative`}><span className={`absolute top-1 w-5 h-5 bg-white rounded-full transition ${largeText ? 'left-6' : 'left-1'}`} /></span>
          </button>
          <button onClick={() => setContrast(!contrast)} className="w-full flex items-center justify-between p-4 rounded-xl border border-black/10">
            <span className="flex items-center gap-3 font-semibold"><Contrast size={20} className="text-primary" /> {t('highContrast')}</span>
            <span className={`w-12 h-7 rounded-full transition ${contrast ? 'bg-primary' : 'bg-black/15'} relative`}><span className={`absolute top-1 w-5 h-5 bg-white rounded-full transition ${contrast ? 'left-6' : 'left-1'}`} /></span>
          </button>
          <button onClick={() => speak(sampleKeys.map(k => t(k)).join('. '), lang)} className="w-full flex items-center justify-between p-4 rounded-xl border border-black/10">
            <span className="flex items-center gap-3 font-semibold"><Volume2 size={20} className="text-primary" /> {t('voiceGuidance')}</span>
            <ChevronRight size={20} className="text-muted" />
          </button>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="font-bold mb-3">Preview</h3>
        <div className="bg-bg rounded-xl p-4 space-y-2 text-sm">
          {sampleKeys.slice(0, 5).map(k => <div key={k} className="flex justify-between"><span className="text-muted">{k}</span><b>{t(k)}</b></div>)}
        </div>
      </Card>
    </div>
  )
}
