import React from 'react'
import { Link } from 'react-router-dom'
import { PublicNav, PublicFooter } from '../components/Layout'
import { Card, PageHeader, Badge, Btn } from '../components/ui'
import { useStore } from '../lib/store'

interface DemoScreen { n: number; name: string; path: string; group: 'public' | 'auth' | 'farmer' | 'trader' }

export const DEMO_SCREENS: DemoScreen[] = [
  // Public 01-05
  { n: 1, name: 'Landing Page', path: '/', group: 'public' },
  { n: 2, name: 'About', path: '/about', group: 'public' },
  { n: 3, name: 'How It Works', path: '/how-it-works', group: 'public' },
  { n: 4, name: 'Contact & Help', path: '/contact', group: 'public' },
  { n: 5, name: 'Role Selection', path: '/select-role', group: 'public' },
  // Auth 06-10
  { n: 6, name: 'Farmer Login', path: '/farmer/login', group: 'auth' },
  { n: 7, name: 'Farmer OTP Verification', path: '/farmer/otp?phone=9876543210', group: 'auth' },
  { n: 8, name: 'Farmer Registration', path: '/farmer/register', group: 'auth' },
  { n: 9, name: 'Trader Login', path: '/trader/login', group: 'auth' },
  { n: 10, name: 'Trader Business Verification', path: '/trader/verify', group: 'auth' },
  // Farmer 11-35
  { n: 11, name: 'Farmer Dashboard', path: '/farmer', group: 'farmer' },
  { n: 12, name: 'Select Produce Category', path: '/farmer/sell/category', group: 'farmer' },
  { n: 13, name: 'Select Product', path: '/farmer/sell/product', group: 'farmer' },
  { n: 14, name: 'Upload Product Photo', path: '/farmer/sell/photo', group: 'farmer' },
  { n: 15, name: 'Enter Available Weight', path: '/farmer/sell/weight', group: 'farmer' },
  { n: 16, name: 'Enter Selling Price', path: '/farmer/sell/price', group: 'farmer' },
  { n: 17, name: 'Select Quality & Grade', path: '/farmer/sell/grade', group: 'farmer' },
  { n: 18, name: 'Harvest Date & Details', path: '/farmer/sell/harvest', group: 'farmer' },
  { n: 19, name: 'Farm Location', path: '/farmer/sell/location', group: 'farmer' },
  { n: 20, name: 'Review Product Listing', path: '/farmer/sell/review', group: 'farmer' },
  { n: 21, name: 'Product Published', path: '/farmer/sell', group: 'farmer' },
  { n: 22, name: 'My Products', path: '/farmer/products', group: 'farmer' },
  { n: 23, name: 'Product Details', path: '/farmer/products/demo', group: 'farmer' },
  { n: 24, name: 'Edit Product', path: '/farmer/products/demo/edit', group: 'farmer' },
  { n: 25, name: 'Received Trader Offers', path: '/farmer/offers', group: 'farmer' },
  { n: 26, name: 'Trader Offer Details', path: '/farmer/offers/demo', group: 'farmer' },
  { n: 27, name: 'Accept or Reject Offer', path: '/farmer/offers', group: 'farmer' },
  { n: 28, name: 'Farmer Order Management', path: '/farmer/orders', group: 'farmer' },
  { n: 29, name: 'Order Details', path: '/farmer/orders/demo', group: 'farmer' },
  { n: 30, name: 'Delivery Coordination', path: '/farmer/orders/demo/delivery', group: 'farmer' },
  { n: 31, name: 'Earnings Dashboard', path: '/farmer/earnings', group: 'farmer' },
  { n: 32, name: 'Payment History', path: '/farmer/earnings/payments', group: 'farmer' },
  { n: 33, name: 'Notifications', path: '/farmer/notifications', group: 'farmer' },
  { n: 34, name: 'Farmer Profile', path: '/farmer/profile', group: 'farmer' },
  { n: 35, name: 'Language & Accessibility', path: '/farmer/language', group: 'farmer' },
  // Trader 36-50
  { n: 36, name: 'Trader Dashboard', path: '/trader', group: 'trader' },
  { n: 37, name: 'Wholesale Marketplace', path: '/trader/marketplace', group: 'trader' },
  { n: 38, name: 'Product Categories', path: '/trader/categories', group: 'trader' },
  { n: 39, name: 'Search Results', path: '/trader/search?q=tomato', group: 'trader' },
  { n: 40, name: 'Filters & Sorting', path: '/trader/filters', group: 'trader' },
  { n: 41, name: 'Product Details', path: '/trader/products/demo', group: 'trader' },
  { n: 42, name: 'Shopping Cart', path: '/trader/cart', group: 'trader' },
  { n: 43, name: 'Checkout', path: '/trader/checkout', group: 'trader' },
  { n: 44, name: 'Delivery Address', path: '/trader/checkout/address', group: 'trader' },
  { n: 45, name: 'Payment Selection', path: '/trader/checkout/payment', group: 'trader' },
  { n: 46, name: 'Simulated Payment', path: '/trader/checkout/pay', group: 'trader' },
  { n: 47, name: 'Order Confirmation', path: '/trader/order-confirmation', group: 'trader' },
  { n: 48, name: 'Order History', path: '/trader/orders', group: 'trader' },
  { n: 49, name: 'Order Tracking', path: '/trader/orders/demo/track', group: 'trader' },
  { n: 50, name: 'Trader Profile & Settings', path: '/trader/profile', group: 'trader' },
]

const GROUPS: { key: DemoScreen['group']; label: string }[] = [
  { key: 'public', label: 'Public Website' },
  { key: 'auth', label: 'Authentication & Onboarding' },
  { key: 'farmer', label: 'Farmer Application' },
  { key: 'trader', label: 'Trader Website' },
]

export function DemoExplorer() {
  const { currentUser, loginDemo } = useStore()
  return (
    <div className="min-h-screen bg-bg">
      <PublicNav />
      <main className="max-w-6xl mx-auto px-4 py-10">
        <PageHeader title="Demo Screen Directory" subtitle="All 50 AgriBulk screens — open any screen directly" />
        <Card className="p-4 mb-8 bg-light !border-green-200 flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold">Quick demo login:</span>
          <Btn className="!py-2 !px-4 !text-sm" onClick={() => loginDemo('farmer')}>Login as Farmer</Btn>
          <Btn variant="secondary" className="!py-2 !px-4 !text-sm" onClick={() => loginDemo('trader')}>Login as Trader</Btn>
          {currentUser && <Badge color="green">Logged in as {currentUser.name}</Badge>}
        </Card>
        {GROUPS.map(g => {
          const items = DEMO_SCREENS.filter(s => s.group === g.key)
          return (
            <div key={g.key} className="mb-8">
              <h2 className="font-extrabold text-lg mb-3">{g.label} <span className="text-muted text-sm font-normal">({items.length} screens)</span></h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {items.map(s => (
                  <Link key={s.n} to={s.path}>
                    <Card className="p-4 flex items-center gap-3 hover:border-primary/50 hover:shadow transition">
                      <span className="bg-light text-forest font-extrabold rounded-lg w-9 h-9 flex items-center justify-center text-sm shrink-0">{s.n}</span>
                      <span className="font-semibold text-sm flex-1">{s.name}</span>
                      <span className="text-primary text-xs font-bold">Open →</span>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )
        })}
      </main>
      <PublicFooter />
    </div>
  )
}

export function NotFound() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-6">
      <Card className="p-10 text-center max-w-md">
        <div className="text-7xl font-extrabold text-primary/20">404</div>
        <h1 className="text-2xl font-extrabold mt-2">Page not found</h1>
        <p className="text-muted mt-2">The page you are looking for does not exist.</p>
        <div className="flex gap-3 justify-center mt-6">
          <Link to="/"><Btn>Back to home</Btn></Link>
          <Link to="/demo"><Btn variant="secondary">Demo directory</Btn></Link>
        </div>
      </Card>
    </div>
  )
}

/* Trader notifications (trader app uses same store) */
export function TraderNotifications() {
  const { notifications, currentUser, markNotificationsRead } = useStore()
  const mine = notifications.filter(n => n.userId === currentUser?.id)
  React.useEffect(() => { markNotificationsRead() }, [])
  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader title="Notifications" />
      {mine.length === 0 ? (
        <Card className="p-10 text-center text-muted">No notifications</Card>
      ) : (
        <div className="space-y-3">{mine.map(n => (
          <Card key={n.id} className="p-4"><p className="text-sm">{n.text}</p><p className="text-xs text-muted mt-1">{new Date(n.createdAt).toLocaleString('en-IN')}</p></Card>
        ))}</div>
      )}
    </div>
  )
}
