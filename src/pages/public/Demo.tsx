import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, Search, PlayCircle, Sprout, IndianRupee, Globe, Lock, ChevronLeft } from 'lucide-react';
import { usePageTitle, Card, Chip, Input } from '../../components/ui';
import PublicLayout from '../../components/PublicLayout';
import { useStore } from '../../lib/store';

interface Screen {
  n: number;
  title: string;
  to: string;
  group: 'Public' | 'Auth' | 'Farmer' | 'Trader';
  desc: string;
}

export const SCREENS: Screen[] = [
  { n: 1, title: 'Landing Page', to: '/', group: 'Public', desc: 'Hero, role CTAs, stats, featured lots' },
  { n: 2, title: 'About', to: '/about', group: 'Public', desc: 'Mission, impact, team' },
  { n: 3, title: 'How It Works', to: '/how-it-works', group: 'Public', desc: 'Farmer & trader journeys' },
  { n: 4, title: 'Contact', to: '/contact', group: 'Public', desc: 'Form, helplines, FAQs' },
  { n: 5, title: 'Role Selection', to: '/role-selection', group: 'Public', desc: 'Choose Farmer or Trader + demo logins' },
  { n: 6, title: 'Farmer Login', to: '/farmer/login', group: 'Auth', desc: 'Phone + OTP entry, demo login' },
  { n: 7, title: 'Farmer OTP', to: '/farmer/otp', group: 'Auth', desc: '6-digit code, resend timer (123456)' },
  { n: 8, title: 'Farmer Registration', to: '/farmer/register', group: 'Auth', desc: 'Name, village, crops' },
  { n: 9, title: 'Trader Login', to: '/trader/login', group: 'Auth', desc: 'Business credentials + demo' },
  { n: 10, title: 'Trader Verification', to: '/trader/verify', group: 'Auth', desc: 'GSTIN/PAN check simulation' },
  { n: 11, title: 'Farmer Dashboard', to: '/farmer/dashboard', group: 'Farmer', desc: 'Balance, actions, prices, voice' },
  { n: 12, title: 'Sell Your Produce', to: '/farmer/sell', group: 'Farmer', desc: 'Upload lot with photo preview' },
  { n: 13, title: 'My Products', to: '/farmer/products', group: 'Farmer', desc: 'Manage listings, sold lots' },
  { n: 14, title: 'Product Details', to: '/farmer/product/p1', group: 'Farmer', desc: 'Lot info, views, actions' },
  { n: 15, title: 'Edit Product', to: '/farmer/product/p1/edit', group: 'Farmer', desc: 'Update price/qty' },
  { n: 16, title: 'Buyer Offers', to: '/farmer/offers', group: 'Farmer', desc: 'Accept / decline offers' },
  { n: 17, title: 'Offer Details', to: '/farmer/offers/of1', group: 'Farmer', desc: 'Counter-offer, trader info' },
  { n: 18, title: 'My Orders (Farmer)', to: '/farmer/orders', group: 'Farmer', desc: 'Sold lot orders & statuses' },
  { n: 19, title: 'Order Details (Farmer)', to: '/farmer/orders/o4', group: 'Farmer', desc: 'Timeline, buyer, payment' },
  { n: 20, title: 'My Earnings', to: '/farmer/earnings', group: 'Farmer', desc: 'Balance chart & credits' },
  { n: 21, title: 'Transactions', to: '/farmer/earnings/transactions', group: 'Farmer', desc: 'Full ₹ ledger' },
  { n: 22, title: 'Payments / Withdraw', to: '/farmer/payments', group: 'Farmer', desc: 'Bank payout simulation' },
  { n: 23, title: 'Market Prices', to: '/farmer/prices', group: 'Farmer', desc: 'Today mandi rates' },
  { n: 24, title: 'Price Trends', to: '/farmer/trends', group: 'Farmer', desc: '30-day crop chart' },
  { n: 25, title: 'Weather', to: '/farmer/weather', group: 'Farmer', desc: 'Forecast & advisories' },
  { n: 26, title: 'Notifications', to: '/farmer/notifications', group: 'Farmer', desc: 'Offers, payments, alerts' },
  { n: 27, title: 'Messages', to: '/farmer/messages', group: 'Farmer', desc: 'Chat with traders' },
  { n: 28, title: 'Transport', to: '/farmer/transport', group: 'Farmer', desc: 'Book trucks per km ₹' },
  { n: 29, title: 'Quality Guide', to: '/farmer/quality-guide', group: 'Farmer', desc: 'Grade A/B/C explained' },
  { n: 30, title: 'Cold Storage', to: '/farmer/storage', group: 'Farmer', desc: 'Nearby facilities, booking' },
  { n: 31, title: 'Calendar', to: '/farmer/calendar', group: 'Farmer', desc: 'Harvest & mandi reminders' },
  { n: 32, title: 'Settings', to: '/farmer/settings', group: 'Farmer', desc: 'Voice, big text, reset demo' },
  { n: 33, title: 'Language', to: '/farmer/language', group: 'Farmer', desc: '7 languages + voice preview' },
  { n: 34, title: 'Profile', to: '/farmer/profile', group: 'Farmer', desc: 'Editable farmer profile' },
  { n: 35, title: 'Help & Support', to: '/farmer/help', group: 'Farmer', desc: 'FAQs, helpline, guides' },
  { n: 36, title: 'Trader Dashboard', to: '/trader/dashboard', group: 'Trader', desc: 'KPIs, trending lots, orders' },
  { n: 37, title: 'Marketplace', to: '/trader/marketplace', group: 'Trader', desc: 'Search, filters, complete lots' },
  { n: 38, title: 'Product Details (Trader)', to: '/trader/product/p4', group: 'Trader', desc: 'Lot breakdown, buy options' },
  { n: 39, title: 'Cart', to: '/trader/cart', group: 'Trader', desc: 'Full lots, totals in ₹' },
  { n: 40, title: 'Checkout', to: '/trader/checkout', group: 'Trader', desc: 'Address, slot, method' },
  { n: 41, title: 'Payment', to: '/trader/payment', group: 'Trader', desc: 'UPI/card/netbanking/credit' },
  { n: 42, title: 'Order Confirmation', to: '/trader/order-confirmation/last', group: 'Trader', desc: 'Success, code, ETA' },
  { n: 43, title: 'My Orders (Trader)', to: '/trader/orders', group: 'Trader', desc: 'History & statuses' },
  { n: 44, title: 'Order Details (Trader)', to: '/trader/orders/o1', group: 'Trader', desc: 'Timeline, OTP, invoice' },
  { n: 45, title: 'Contracts', to: '/trader/contracts', group: 'Trader', desc: 'Bulk booking with farmers' },
  { n: 46, title: 'My Offers', to: '/trader/offers', group: 'Trader', desc: 'Send & track offers' },
  { n: 47, title: 'Watchlist', to: '/trader/watchlist', group: 'Trader', desc: 'Saved lots with alerts' },
  { n: 48, title: 'Tracking', to: '/trader/tracking', group: 'Trader', desc: 'Live route & delivery OTP' },
  { n: 49, title: 'Notifications (Trader)', to: '/trader/notifications', group: 'Trader', desc: 'Orders, price drops' },
  { n: 50, title: 'Profile & Settings', to: '/trader/profile', group: 'Trader', desc: 'Business info, credit line' },
];

const GROUP_META: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  Public: { icon: Globe, color: 'bg-blue-100 text-blue-700', label: 'Public Website' },
  Auth: { icon: Lock, color: 'bg-amber-100 text-amber-800', label: 'Authentication' },
  Farmer: { icon: Sprout, color: 'bg-brand-100 text-brand-700', label: 'Farmer App' },
  Trader: { icon: IndianRupee, color: 'bg-gray-200 text-gray-800', label: 'Trader Portal' },
};

export default function Demo() {
  usePageTitle('Demo — All 50 Screens');
  const navigate = useNavigate();
  const { loginDemoFarmer, loginDemoTrader } = useStore();
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<string>('All');

  const go = (s: Screen) => {
    if (s.group === 'Farmer') loginDemoFarmer();
    if (s.group === 'Trader') loginDemoTrader();
    navigate(s.to);
  };

  const filtered = SCREENS.filter(
    (s) =>
      (group === 'All' || s.group === group) &&
      (s.title.toLowerCase().includes(q.toLowerCase()) || String(s.n) === q),
  );

  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <button onClick={() => navigate('/')} className="text-sm text-gray-500 flex items-center gap-1 mb-5 hover:text-gray-800">
          <ChevronLeft size={15} /> Back to website
        </button>

        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-100 text-amber-900 text-sm font-bold">
            <PlayCircle size={16} /> Judge Demo Directory
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold mt-4">All 50 Screens of AgriBulk</h1>
          <p className="text-gray-500 mt-2 max-w-xl mx-auto text-sm">
            Tap any screen to jump straight in. Farmer and trader screens auto-login with the demo account, so every
            button works. Data persists in your browser (localStorage).
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-3 md:items-center mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input placeholder="Search screens (e.g. 'payment' or '41')" value={q} onChange={(e) => setQ(e.target.value)} className="pl-10" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {['All', 'Public', 'Auth', 'Farmer', 'Trader'].map((g) => (
              <Chip key={g} active={group === g} onClick={() => setGroup(g)}>{g}</Chip>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((s) => {
            const meta = GROUP_META[s.group];
            const Icon = meta.icon;
            return (
              <Card key={s.n} className="p-4 flex gap-3 items-start" onClick={() => go(s)}>
                <span className="shrink-0 w-11 h-11 rounded-xl bg-stone-100 text-gray-700 font-extrabold flex items-center justify-center">
                  {String(s.n).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{s.title}</span>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${meta.color}`}>
                      <Icon size={10} /> {s.group}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{s.desc}</p>
                  <p className="text-[11px] text-brand-700 font-mono mt-1.5">{s.to}</p>
                </div>
              </Card>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-14 text-gray-500">
            <LayoutGrid size={36} className="mx-auto mb-3 opacity-40" />
            No screens match "{q}".
          </div>
        )}

        <p className="text-center text-xs text-gray-400 mt-10">
          {SCREENS.length} screens total · 7 public/auth · 25 farmer · 15 trader · Prices in INR (₹) · Simulated payments
        </p>
      </div>
    </PublicLayout>
  );
}
