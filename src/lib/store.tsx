import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { AppState, Lang, Listing, Notification, Offer, Order, OrderItem, User } from './types'
import { firebaseSignOut } from '../services/firebaseAuth'

const KEY = 'agribulk-state-v1'

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

function seed(): AppState {
  const farmer1: User = { id: 'demo-farmer', name: 'Rajesh Farms', phone: '9876543210', role: 'farmer', village: 'Krishnanagar', district: 'Nadia', language: 'en' }
  const farmer2: User = { id: 'demo-farmer-2', name: 'Meena Vegetables', phone: '9876500001', role: 'farmer', village: 'Gobichettipalayam', district: 'Erode', language: 'ta' }
  const trader1: User = { id: 'demo-trader', name: 'Kolkata Wholesale Traders', phone: '9000000001', role: 'trader', businessName: 'Kolkata Wholesale Traders', district: 'Kolkata', verified: true }
  const trader2: User = { id: 'demo-trader-2', name: 'Bengal Agri Supplies', phone: '9000000002', role: 'trader', businessName: 'Bengal Agri Supplies', district: 'Howrah', verified: true }

  const now = Date.now()
  const listings: Listing[] = [
    {
      id: 'lst-tomato-1', farmerId: 'demo-farmer', farmerName: 'Rajesh Farms',
      category: 'Vegetables', name: 'Fresh Tomatoes', weightKg: 2000, ratePerKg: 25,
      grade: 'Grade A', harvestDate: '2026-12-15', location: 'Nadia, West Bengal',
      description: 'Freshly harvested desi tomatoes, uniform size, suitable for wholesale.',
      status: 'available', image: '', createdAt: now - 86400000 * 2,
    },
    {
      id: 'lst-onion-1', farmerId: 'demo-farmer', farmerName: 'Rajesh Farms',
      category: 'Vegetables', name: 'Onions', weightKg: 5000, ratePerKg: 18,
      grade: 'Grade A', harvestDate: '2026-12-10', location: 'Nadia, West Bengal',
      description: 'Firm red onions, long storage variety.',
      status: 'available', image: '', createdAt: now - 86400000 * 3,
    },
    {
      id: 'lst-potato-1', farmerId: 'demo-farmer-2', farmerName: 'Meena Vegetables',
      category: 'Vegetables', name: 'Potatoes', weightKg: 10000, ratePerKg: 14,
      grade: 'Grade B', harvestDate: '2026-12-12', location: 'Erode, Tamil Nadu',
      description: 'Table grade potatoes, cleaned and sorted.',
      status: 'available', image: '', createdAt: now - 86400000,
    },
    {
      id: 'lst-rice-1', farmerId: 'demo-farmer', farmerName: 'Rajesh Farms',
      category: 'Grains', name: 'Basmati Rice', weightKg: 2000, ratePerKg: 62,
      grade: 'Grade A', harvestDate: '2026-11-28', location: 'Nadia, West Bengal',
      description: 'Long grain aromatic basmati, milled and packed in gunny bags.',
      status: 'available', image: '', createdAt: now - 86400000 * 4,
    },
    {
      id: 'lst-mango-1', farmerId: 'demo-farmer-2', farmerName: 'Meena Vegetables',
      category: 'Fruits', name: 'Alphonso Mangoes', weightKg: 500, ratePerKg: 120,
      grade: 'Premium', harvestDate: '2026-12-05', location: 'Erode, Tamil Nadu',
      description: 'Seasonal alphonso, carefully hand-picked.',
      status: 'available', image: '', createdAt: now - 43200000,
    },
    {
      id: 'lst-wheat-1', farmerId: 'demo-farmer', farmerName: 'Rajesh Farms',
      category: 'Grains', name: 'Wheat', weightKg: 15000, ratePerKg: 24,
      grade: 'Grade A', harvestDate: '2026-04-20', location: 'Nadia, West Bengal',
      description: 'Dry, clean wheat suitable for milling.',
      status: 'available', image: '', createdAt: now - 86400000 * 6,
    },
  ]

  const offers: Offer[] = []
  const orders: Order[] = []
  const notifications: Notification[] = [
    { id: uid(), userId: 'demo-farmer', text: 'Welcome to AgriBulk! Publish your first produce listing to start selling.', read: false, createdAt: now - 3600000 },
    { id: uid(), userId: 'demo-trader', text: 'Welcome to AgriBulk wholesale marketplace. Browse fresh lots from farmers.', read: false, createdAt: now - 3600000 },
  ]

  return { users: [farmer1, farmer2, trader1, trader2], currentUserId: null, listings, offers, orders, notifications, cart: [] }
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...seed(), ...JSON.parse(raw) }
  } catch { /* corrupted state -> reseed */ }
  return seed()
}

interface Store extends AppState {
  currentUser: User | null
  lang: Lang
  t: (key: string) => string
  loginDemo: (role: 'farmer' | 'trader') => void
  loginById: (id: string) => void
  register: (u: Omit<User, 'id'>) => void
  logout: () => void
  setLang: (l: Lang) => void
  createListing: (l: Omit<Listing, 'id' | 'farmerId' | 'farmerName' | 'status' | 'createdAt'>) => string
  updateListing: (id: string, patch: Partial<Listing>) => void
  deleteListing: (id: string) => void
  setListingStatus: (id: string, status: Listing['status']) => void
  addOffer: (o: Omit<Offer, 'id' | 'traderId' | 'traderName' | 'status' | 'createdAt'>) => void
  respondOffer: (id: string, accept: boolean) => void
  addToCart: (listingId: string) => void
  removeFromCart: (listingId: string) => void
  clearCart: () => void
  checkout: (addr: string, paymentMethod: string, transport: number, charges: number) => Order | null
  updateOrderStatus: (id: string, status: Order['status']) => void
  updateProfile: (patch: Partial<User>) => void
  notify: (userId: string, text: string) => void
  markNotificationsRead: () => void
  resetDemo: () => void
}

const Ctx = createContext<Store | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(load)
  const [lang, setLangState] = useState<Lang>('en')

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  }, [state])

  const api = useMemo<Store>(() => {
    const currentUser = state.users.find(u => u.id === state.currentUserId) ?? null
    const patch = (fn: (s: AppState) => AppState) => setState(prev => fn(prev))
    const notify = (userId: string, text: string) =>
      patch(s => ({ ...s, notifications: [{ id: uid(), userId, text, read: false, createdAt: Date.now() }, ...s.notifications] }))

    const t = (key: string) => {
      // lazy import avoided; i18n dicts loaded statically below
      return translateKey(lang, key)
    }

    return {
      ...state, currentUser, lang, t,
      setLang: (l) => { setLangState(l); if (currentUser) patch(s => ({ ...s, users: s.users.map(u => u.id === currentUser.id ? { ...u, language: l } : u) })) },
      loginDemo: (role) => {
        const demo = state.users.find(u => u.role === role && u.id === `demo-${role}`)
        if (demo) { setState(s => ({ ...s, currentUserId: demo.id })); setLangState(demo.language ?? 'en') }
      },
      loginById: (id) => setState(s => ({ ...s, currentUserId: id })),
      register: (u) => {
        const nu: User = { ...u, id: uid() }
        setState(s => ({ ...s, users: [...s.users, nu], currentUserId: nu.id }))
        setLangState(u.language ?? 'en')
      },
      logout: () => { firebaseSignOut(); setState(s => ({ ...s, currentUserId: null, cart: [] })) },
      createListing: (l) => {
        const id = uid()
        patch(s => ({
          ...s,
          listings: [{ ...l, id, farmerId: currentUser!.id, farmerName: currentUser!.name, status: 'available', createdAt: Date.now() }, ...s.listings],
        }))
        return id
      },
      updateListing: (id, p) => patch(s => ({ ...s, listings: s.listings.map(l => l.id === id ? { ...l, ...p } : l) })),
      deleteListing: (id) => patch(s => ({ ...s, listings: s.listings.filter(l => l.id !== id) })),
      setListingStatus: (id, status) => patch(s => ({ ...s, listings: s.listings.map(l => l.id === id ? { ...l, status } : l) })),
      addOffer: (o) => {
        const id = uid()
        patch(s => {
          const listing = s.listings.find(l => l.id === o.listingId)
          const offer: Offer = { ...o, id, traderId: currentUser!.id, traderName: currentUser!.businessName ?? currentUser!.name, status: 'pending', createdAt: Date.now() }
          if (listing) notify(listing.farmerId, `New offer of ₹${o.pricePerKg}/kg for your ${listing.name} from ${offer.traderName}`)
          return { ...s, offers: [offer, ...s.offers] }
        })
      },
      respondOffer: (id, accept) => {
        patch(s => {
          const offer = s.offers.find(o => o.id === id)
          if (!offer || offer.status !== 'pending') return s
          const updated: Offer = { ...offer, status: accept ? 'accepted' : 'rejected' }
          const listing = s.listings.find(l => l.id === offer.listingId)
          let orders = s.orders
          if (accept && listing) {
            // accepted offer -> create an order for the complete lot
            const order: Order = {
              id: uid(), farmerId: listing.farmerId, traderId: offer.traderId, traderName: offer.traderName,
              items: [{ listingId: listing.id, name: listing.name, weightKg: listing.weightKg, ratePerKg: offer.pricePerKg, lotValue: listing.weightKg * offer.pricePerKg }],
              subtotal: listing.weightKg * offer.pricePerKg, transport: 0, charges: 0, total: listing.weightKg * offer.pricePerKg,
              status: 'confirmed', address: 'Farm gate pickup', paymentMethod: 'Offer agreement', createdAt: Date.now(),
            }
            orders = [order, ...s.orders]
            s = { ...s, listings: s.listings.map(l => l.id === listing.id ? { ...l, status: 'sold' as const } : l) }
            notify(offer.traderId, `Your offer for ${listing.name} was accepted! Order ${order.id} created.`)
          } else {
            notify(offer.traderId, `Your offer for ${listing?.name ?? 'a listing'} was ${accept ? 'accepted' : 'rejected'}.`)
          }
          notify(listing?.farmerId ?? '', accept ? `Offer accepted — order placed for ${listing?.name}.` : `Offer rejected for ${listing?.name}.`)
          return { ...s, offers: s.offers.map(o => o.id === id ? updated : o), orders }
        })
      },
      addToCart: (listingId) => patch(s => s.cart.includes(listingId) ? s : { ...s, cart: [...s.cart, listingId] }),
      removeFromCart: (listingId) => patch(s => ({ ...s, cart: s.cart.filter(id => id !== listingId) })),
      clearCart: () => patch(s => ({ ...s, cart: [] })),
      checkout: (addr, paymentMethod, transport, charges) => {
        const s = state
        const cartListings = s.cart.map(id => s.listings.find(x => x.id === id)).filter((l): l is Listing => !!l && l.status === 'available')
        if (cartListings.length === 0) return null
        const items = cartListings.map(l => ({ listingId: l.id, name: l.name, weightKg: l.weightKg, ratePerKg: l.ratePerKg, lotValue: l.weightKg * l.ratePerKg }))
        const subtotal = items.reduce((a, i) => a + i.lotValue, 0)
        const total = subtotal + transport + charges
        const byFarmer = new Map<string, OrderItem[]>()
        items.forEach(i => {
          const l = s.listings.find(x => x.id === i.listingId)!
          byFarmer.set(l.farmerId, [...(byFarmer.get(l.farmerId) ?? []), i])
        })
        const newOrders: Order[] = []
        for (const [farmerId, farmerItems] of byFarmer) {
          const fsub = farmerItems.reduce((a, i) => a + i.lotValue, 0)
          const share = subtotal > 0 ? fsub / subtotal : 0
          newOrders.push({
            id: uid(), farmerId, traderId: currentUser!.id, traderName: currentUser!.businessName ?? currentUser!.name,
            items: farmerItems, subtotal: fsub, transport: transport * share, charges: charges * share,
            total: fsub + transport * share + charges * share, status: 'placed',
            address: addr, paymentMethod, createdAt: Date.now(),
          })
        }
        const soldIds = new Set(items.map(i => i.listingId))
        const next: AppState = {
          ...s,
          orders: [...newOrders, ...s.orders],
          cart: [],
          listings: s.listings.map(l => soldIds.has(l.id) ? { ...l, status: 'sold' as const } : l),
        }
        items.forEach(i => {
          const l = s.listings.find(x => x.id === i.listingId)
          if (l) next.notifications = [{ id: uid(), userId: l.farmerId, text: `New order for your ${l.name} (${l.weightKg.toLocaleString('en-IN')} kg).`, read: false, createdAt: Date.now() }, ...next.notifications]
        })
        next.notifications = [{ id: uid(), userId: currentUser!.id, text: `Order placed! ${items.length} lot(s), total ₹${total.toLocaleString('en-IN')}.`, read: false, createdAt: Date.now() }, ...next.notifications]
        setState(next)
        return { ...newOrders[0], id: newOrders.map(o => o.id).join(',') , items, subtotal, transport, charges, total } as Order
      },
      updateOrderStatus: (id, status) => patch(s => ({ ...s, orders: s.orders.map(o => o.id === id ? { ...o, status } : o) })),
      updateProfile: (p) => patch(s => currentUser ? { ...s, users: s.users.map(u => u.id === currentUser.id ? { ...u, ...p } : u) } : s),
      notify,
      markNotificationsRead: () => patch(s => ({ ...s, notifications: s.notifications.map(n => n.userId === currentUser?.id ? { ...n, read: true } : n) })),
      resetDemo: () => { localStorage.removeItem(KEY); setState(seed()); setLangState('en') },
    }
  }, [state, lang])

  // currentUser used in deps
  const currentUser = state.users.find(u => u.id === state.currentUserId) ?? null

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

import { translate } from './i18n'
function translateKey(lang: Lang, key: string) { return translate(lang, key) }

export function useStore() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useStore outside provider')
  return ctx
}
