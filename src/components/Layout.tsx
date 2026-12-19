import React from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, PlusCircle, Package, Handshake, ShoppingBag, Wallet,
  User as UserIcon, Bell, Globe, LogOut, Sprout, Search, ShoppingCart,
  Store, ClipboardList, Truck, Settings, BarChart3, History, MapPin, CreditCard,
} from 'lucide-react'
import { useStore } from '../lib/store'
import { Logo, Btn } from './ui'
import { LANGUAGES, translate } from '../lib/i18n'

/* ---------------- Public navbar ---------------- */
export function PublicNav() {
  const { currentUser } = useStore()
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-black/5">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Logo />
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-ink">
          <NavLink to="/" className="hover:text-primary">Home</NavLink>
          <NavLink to="/about" className="hover:text-primary">About</NavLink>
          <NavLink to="/how-it-works" className="hover:text-primary">How It Works</NavLink>
          <NavLink to="/contact" className="hover:text-primary">Contact & Help</NavLink>
          <NavLink to="/demo" className="hover:text-primary">Demo</NavLink>
        </nav>
        <div className="flex items-center gap-2">
          {currentUser ? (
            <Btn to={currentUser.role === 'farmer' ? '/farmer' : '/trader'} variant="secondary" className="!py-2">Dashboard</Btn>
          ) : (
            <Btn to="/select-role" className="!py-2">Get Started</Btn>
          )}
        </div>
      </div>
    </header>
  )
}

export function PublicFooter() {
  return (
    <footer className="bg-forest text-green-100 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10 grid md:grid-cols-4 gap-8 text-sm">
        <div>
          <Logo dark />
          <p className="mt-3 text-green-200/80">Connecting farmers directly with wholesale buyers across India.</p>
        </div>
        <div>
          <div className="font-bold text-white mb-2">Marketplace</div>
          <ul className="space-y-1 text-green-200/80">
            <li><Link to="/how-it-works">How it works</Link></li>
            <li><Link to="/select-role">Join as farmer</Link></li>
            <li><Link to="/select-role">Join as trader</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-bold text-white mb-2">Support</div>
          <ul className="space-y-1 text-green-200/80">
            <li><Link to="/contact">Contact us</Link></li>
            <li><Link to="/demo">Demo screens</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-bold text-white mb-2">Demo</div>
          <p className="text-green-200/80">Use demo accounts: Farmer — 9876543210, Trader — 9000000001</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-green-200/60">© 2026 AgriBulk. Hackathon demonstration project.</div>
    </footer>
  )
}

/* ---------------- Farmer mobile shell ---------------- */
const farmerNav = [
  { to: '/farmer', label: 'dashboard', icon: LayoutDashboard, end: true },
  { to: '/farmer/sell', label: 'sellProduce', icon: PlusCircle },
  { to: '/farmer/products', label: 'myProducts', icon: Package },
  { to: '/farmer/offers', label: 'buyerOffers', icon: Handshake },
  { to: '/farmer/orders', label: 'myOrders', icon: ShoppingBag },
  { to: '/farmer/earnings', label: 'myEarnings', icon: Wallet },
  { to: '/farmer/profile', label: 'myProfile', icon: UserIcon },
]

export function FarmerShell({ children }: { children: React.ReactNode }) {
  const { currentUser, logout, t, lang, setLang } = useStore()
  const navigate = useNavigate()

  if (!currentUser) return <>{children}</>

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* top bar */}
      <header className="bg-forest text-white sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/farmer" className="flex items-center gap-2 font-extrabold">
            <Sprout size={22} /> AgriBulk
          </Link>
          <div className="flex items-center gap-2">
            <select value={lang} onChange={e => setLang(e.target.value as any)}
              className="bg-white/10 text-white text-xs rounded-lg px-2 py-1.5 border border-white/20">
              {LANGUAGES.map(l => <option key={l.code} value={l.code} className="text-ink">{l.native}</option>)}
            </select>
            <Link to="/farmer/notifications" className="relative p-2 rounded-lg hover:bg-white/10">
              <Bell size={20} />
              <NotifDot userId={currentUser.id} />
            </Link>
            <button onClick={() => { logout(); navigate('/') }} className="p-2 rounded-lg hover:bg-white/10" title={t('logout')}>
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 pb-24">{children}</main>

      {/* bottom nav */}
      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-black/10 z-40">
        <div className="max-w-3xl mx-auto flex">
          {farmerNav.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => `flex-1 flex flex-col items-center py-2 text-[11px] font-semibold ${isActive ? 'text-primary' : 'text-muted'}`}>
              {({ isActive }) => (<><Icon size={22} strokeWidth={isActive ? 2.5 : 2} /><span>{t(label)}</span></>)}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}

function NotifDot({ userId }: { userId: string }) {
  const { notifications } = useStore()
  const unread = notifications.some(n => n.userId === userId && !n.read)
  return unread ? <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full" /> : null
}

/* ---------------- Trader desktop shell ---------------- */
const traderNav = [
  { to: '/trader', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/trader/marketplace', label: 'Marketplace', icon: Store },
  { to: '/trader/cart', label: 'Cart', icon: ShoppingCart },
  { to: '/trader/orders', label: 'Orders', icon: ClipboardList },
  { to: '/trader/profile', label: 'Profile', icon: UserIcon },
]

export function TraderShell({ children, showSearch = true }: { children: React.ReactNode; showSearch?: boolean }) {
  const { currentUser, logout, cart, listings, t } = useStore()
  const navigate = useNavigate()
  const [q, setQ] = React.useState('')
  const cartCount = cart.length
  const availableInCart = cart.filter(id => listings.find(l => l.id === id && l.status === 'available')).length

  if (!currentUser) return <>{children}</>

  return (
    <div className="min-h-screen bg-bg">
      <header className="bg-forest text-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link to="/trader" className="flex items-center gap-2 font-extrabold text-lg shrink-0">
            <span className="bg-white/15 rounded-lg p-1.5"><Sprout size={20} /></span>
            AgriBulk <span className="text-green-300 text-xs font-bold bg-white/10 rounded-full px-2 py-0.5">TRADER</span>
          </Link>
          {showSearch && (
            <form className="flex-1 max-w-xl" onSubmit={e => { e.preventDefault(); navigate(`/trader/search?q=${encodeURIComponent(q)}`) }}>
              <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-green-200" />
                <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search tomatoes, rice, onions…"
                  className="w-full bg-white/10 border border-white/20 rounded-xl pl-10 pr-4 py-2.5 text-sm placeholder:text-green-200/60 focus:outline-none focus:bg-white/15" />
              </div>
            </form>
          )}
          <div className="flex items-center gap-1 ml-auto">
            <Link to="/trader/cart" className="relative p-2.5 rounded-xl hover:bg-white/10">
              <ShoppingCart size={22} />
              {cartCount > 0 && <span className="absolute -top-0.5 -right-0.5 bg-fresh text-forest text-[10px] font-extrabold rounded-full w-5 h-5 flex items-center justify-center">{availableInCart}</span>}
            </Link>
            <Link to="/trader/notifications" className="relative p-2.5 rounded-xl hover:bg-white/10"><Bell size={22} /><NotifDot userId={currentUser.id} /></Link>
            <Link to="/trader/profile" className="p-2.5 rounded-xl hover:bg-white/10" title={t('myProfile')}><UserIcon size={22} /></Link>
            <button onClick={() => { logout(); navigate('/') }} className="p-2.5 rounded-xl hover:bg-white/10" title={t('logout')}><LogOut size={22} /></button>
          </div>
        </div>
        <nav className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 flex gap-1 overflow-x-auto">
            {traderNav.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end}
                className={({ isActive }) => `flex items-center gap-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 ${isActive ? 'border-fresh text-white' : 'border-transparent text-green-200/70 hover:text-white'}`}>
                <Icon size={16} /> {label}
              </NavLink>
            ))}
            <NavLink to="/trader/orders" className="hidden">orders</NavLink>
          </div>
        </nav>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
    </div>
  )
}

/* ---------------- Auth layout ---------------- */
export function AuthShell({ children, title, subtitle }: { children: React.ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="min-h-screen bg-bg flex">
      <div className="hidden lg:flex w-1/2 bg-forest text-white flex-col justify-center px-16">
        <Logo dark />
        <h1 className="text-5xl font-extrabold mt-8 leading-tight">Wholesale agriculture,<br />direct from the farm.</h1>
        <p className="text-green-200 mt-4 text-lg">Buy complete lots. Sell with confidence. AgriBulk connects farmers and traders across India.</p>
        <div className="mt-10 grid grid-cols-3 gap-4 text-sm">
          {['100% lot purchase', 'INR pricing', 'Pan-India reach'].map(x => (
            <div key={x} className="bg-white/10 rounded-xl p-3 text-center font-semibold">{x}</div>
          ))}
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-6"><Logo /></div>
          <h2 className="text-3xl font-extrabold text-ink">{title}</h2>
          {subtitle && <p className="text-muted mt-2">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  )
}

/* extra trader subnav icons used in some pages */
export { Truck, MapPin, CreditCard, BarChart3, History, Settings, Store, ClipboardList }
