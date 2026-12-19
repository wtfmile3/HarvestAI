import React, { useEffect, useState } from 'react';
import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Store,
  ClipboardList,
  FileSignature,
  Handshake,
  Heart,
  Radar,
  Bell,
  UserCog,
  ShoppingCart,
  Menu,
  X,
  LogOut,
  Wheat,
  ChevronRight,
  Building2,
} from 'lucide-react';
import { useStore } from '../lib/store';
import { Toaster } from './ui';

const NAV = [
  { to: '/trader/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/trader/marketplace', icon: Store, label: 'Marketplace' },
  { to: '/trader/orders', icon: ClipboardList, label: 'My Orders' },
  { to: '/trader/contracts', icon: FileSignature, label: 'Contracts' },
  { to: '/trader/offers', icon: Handshake, label: 'My Offers' },
  { to: '/trader/watchlist', icon: Heart, label: 'Watchlist' },
  { to: '/trader/tracking', icon: Radar, label: 'Tracking' },
  { to: '/trader/notifications', icon: Bell, label: 'Notifications' },
  { to: '/trader/profile', icon: UserCog, label: 'Profile & Settings' },
];

const MOBILE_NAV = [
  { to: '/trader/dashboard', icon: LayoutDashboard, label: 'Home' },
  { to: '/trader/marketplace', icon: Store, label: 'Market' },
  { to: '/trader/orders', icon: ClipboardList, label: 'Orders' },
  { to: '/trader/watchlist', icon: Heart, label: 'Saved' },
];

export default function TraderLayout() {
  const { state, trader, logout } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawer, setDrawer] = useState(false);

  const unread = state.notifications.filter((n) => n.audience === 'trader' && !n.read).length;

  useEffect(() => {
    setDrawer(false);
  }, [location.pathname]);

  const SideNav = (
    <>
      <div className="px-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center">
            <Wheat size={18} />
          </span>
          <span className="text-lg font-extrabold">
            Agri<span className="text-brand-600">Bulk</span>
          </span>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-gray-500 bg-gray-50 rounded-xl px-3 py-2">
          <Building2 size={14} className="text-brand-600 shrink-0" />
          <span className="truncate font-semibold text-gray-700">{trader?.businessName || 'Kumar Wholesale Traders'}</span>
        </div>
      </div>
      {NAV.map((it) => {
        const Icon = it.icon;
        const badge = it.to === '/trader/notifications' ? unread : 0;
        return (
          <NavLink
            key={it.to}
            to={it.to}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold mb-0.5 ${
                isActive ? 'bg-brand-600 text-white' : 'text-gray-600 hover:bg-brand-50 hover:text-brand-800'
              }`
            }
          >
            <Icon size={17} />
            <span className="flex-1">{it.label}</span>
            {badge > 0 && (
              <span className="min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {badge}
              </span>
            )}
          </NavLink>
        );
      })}
      <div className="mt-4 pt-3 border-t border-gray-100 space-y-0.5">
        <Link to="/" className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-50">
          <Store size={16} /> Public Website
        </Link>
        <button
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50"
        >
          <LogOut size={16} /> Log out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-stone-50">
      {/* top bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100">
        <div className="px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button className="lg:hidden w-10 h-10 flex items-center justify-center -ml-1" onClick={() => setDrawer(true)}>
              <Menu size={22} />
            </button>
            <Link to="/trader/dashboard" className="lg:hidden flex items-center gap-1.5">
              <span className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center"><Wheat size={16} /></span>
              <span className="font-extrabold">AgriBulk</span>
            </Link>
            <span className="hidden lg:block text-xs text-gray-400 font-medium">
              {location.pathname === '/trader/dashboard' ? 'Business Overview' : NAV.find((n) => location.pathname.startsWith(n.to))?.label || 'Trader Portal'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/trader/marketplace')}
              className="hidden sm:flex h-10 items-center gap-2 px-4 rounded-xl border border-gray-200 text-sm text-gray-500 hover:border-gray-300"
            >
              <Store size={15} /> Browse marketplace
            </button>
            <button
              onClick={() => navigate('/trader/notifications')}
              className="relative w-10 h-10 rounded-xl border border-gray-200 bg-white flex items-center justify-center"
            >
              <Bell size={18} />
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {unread}
                </span>
              )}
            </button>
            <button
              onClick={() => navigate('/trader/cart')}
              className="relative h-10 px-4 rounded-xl bg-brand-600 text-white flex items-center gap-2 text-sm font-semibold hover:bg-brand-700"
            >
              <ShoppingCart size={17} />
              <span className="hidden sm:inline">Cart</span>
              {state.cart.length > 0 && (
                <span className="min-w-5 h-5 px-1 rounded-full bg-white text-brand-700 text-[11px] font-bold flex items-center justify-center">
                  {state.cart.length}
                </span>
              )}
            </button>
            <button
              onClick={() => navigate('/trader/profile')}
              className="w-10 h-10 rounded-full bg-gray-900 text-white font-bold flex items-center justify-center"
            >
              {(trader?.businessName || 'K').charAt(0)}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto flex">
        <aside className="hidden lg:block w-60 shrink-0 sticky top-16 self-start h-[calc(100vh-4rem)] overflow-y-auto no-scrollbar py-4">
          {SideNav}
        </aside>

        {drawer && (
          <div className="lg:hidden fixed inset-0 z-50">
            <div className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} />
            <div className="absolute left-0 top-0 bottom-0 w-72 bg-white p-4 overflow-y-auto animate-slide-up">
              <div className="flex items-center justify-between mb-4">
                <span className="font-extrabold">AgriBulk Trader</span>
                <button onClick={() => setDrawer(false)} className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100">
                  <X size={18} />
                </button>
              </div>
              {SideNav}
            </div>
          </div>
        )}

        <main className="flex-1 min-w-0 px-4 py-5 pb-24 lg:pb-8">
          <Outlet />
        </main>
      </div>

      {/* mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-gray-100">
        <div className="grid grid-cols-4 h-16">
          {MOBILE_NAV.map((it) => {
            const Icon = it.icon;
            return (
              <NavLink
                key={it.to}
                to={it.to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-0.5 ${isActive ? 'text-brand-700' : 'text-gray-400'}`
                }
              >
                {({ isActive }: { isActive: boolean }) => (
                  <>
                    <Icon size={21} className={isActive ? 'text-brand-700' : 'text-gray-400'} />
                    <span className="text-[10px] font-semibold">{it.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* floating cart shortcut on mobile for non-cart pages */}
      {state.cart.length > 0 && !location.pathname.startsWith('/trader/cart') && (
        <button
          onClick={() => navigate('/trader/cart')}
          className="lg:hidden fixed bottom-20 right-4 z-40 w-14 h-14 rounded-full bg-brand-600 text-white shadow-pop flex items-center justify-center"
        >
          <ShoppingCart size={22} />
          <span className="absolute -top-1 -right-1 min-w-6 h-6 px-1 rounded-full bg-amber-400 text-gray-900 text-xs font-bold flex items-center justify-center">
            {state.cart.length}
          </span>
        </button>
      )}

      <Toaster />
    </div>
  );
}
