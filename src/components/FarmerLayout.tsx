import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Package,
  PlusCircle,
  ClipboardList,
  IndianRupee,
  Menu,
  Bell,
  Globe,
  X,
  LogOut,
  Sprout,
  TrendingUp,
  LineChart,
  CloudSun,
  Truck,
  Warehouse,
  BookOpen,
  CalendarDays,
  Settings,
  MessageCircle,
  HelpCircle,
  User,
  ChevronRight,
  Languages,
} from 'lucide-react';
import { useStore } from '../lib/store';
import { useI18n, LANGS } from '../lib/i18n';
import { Toaster } from './ui';
import type { Lang } from '../lib/types';

const NAV_MAIN = [
  { to: '/farmer/dashboard', icon: Home, key: 'dashboard' as const },
  { to: '/farmer/products', icon: Package, key: 'myProducts' as const },
  { to: '/farmer/sell', icon: PlusCircle, key: 'sellProduce' as const, center: true },
  { to: '/farmer/orders', icon: ClipboardList, key: 'myOrders' as const },
  { to: '/farmer/earnings', icon: IndianRupee, key: 'myEarnings' as const },
];

const SIDEBAR_GROUPS: { title: string; items: { to: string; icon: React.ElementType; key: any }[] }[] = [
  {
    title: 'Main',
    items: [
      { to: '/farmer/dashboard', icon: Home, key: 'dashboard' },
      { to: '/farmer/sell', icon: PlusCircle, key: 'sellProduce' },
      { to: '/farmer/products', icon: Package, key: 'myProducts' },
      { to: '/farmer/offers', icon: TrendingUp, key: 'buyerOffers' },
      { to: '/farmer/orders', icon: ClipboardList, key: 'myOrders' },
      { to: '/farmer/earnings', icon: IndianRupee, key: 'myEarnings' },
    ],
  },
  {
    title: 'Market Info',
    items: [
      { to: '/farmer/prices', icon: Sprout, key: 'marketPrices' },
      { to: '/farmer/trends', icon: LineChart, key: 'priceTrends' },
      { to: '/farmer/weather', icon: CloudSun, key: 'weather' },
    ],
  },
  {
    title: 'Services',
    items: [
      { to: '/farmer/transport', icon: Truck, key: 'transport' },
      { to: '/farmer/storage', icon: Warehouse, key: 'storage' },
      { to: '/farmer/quality-guide', icon: BookOpen, key: 'qualityGuide' },
      { to: '/farmer/calendar', icon: CalendarDays, key: 'calendar' },
      { to: '/farmer/messages', icon: MessageCircle, key: 'messages' },
      { to: '/farmer/notifications', icon: Bell, key: 'notifications' },
    ],
  },
  {
    title: 'Account',
    items: [
      { to: '/farmer/profile', icon: User, key: 'profile' },
      { to: '/farmer/language', icon: Languages, key: 'language' },
      { to: '/farmer/settings', icon: Settings, key: 'settings' },
      { to: '/farmer/help', icon: HelpCircle, key: 'help' },
    ],
  },
];

export default function FarmerLayout() {
  const { state, farmer, logout } = useStore();
  const { t, lang, setLang } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawer, setDrawer] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const unread = state.notifications.filter((n) => n.audience === 'farmer' && !n.read).length;
  const unreadMsg = state.conversations.filter((c) => c.unread > 0).length;

  useEffect(() => {
    document.documentElement.classList.toggle('big-text', state.settings.largeText);
  }, [state.settings.largeText]);

  useEffect(() => {
    setDrawer(false);
    setLangOpen(false);
  }, [location.pathname]);

  const title = (() => {
    if (location.pathname.includes('/sell')) return t('sellProduce');
    if (location.pathname.includes('/products')) return t('myProducts');
    if (location.pathname.includes('/offers')) return t('buyerOffers');
    if (location.pathname.includes('/orders')) return t('myOrders');
    if (location.pathname.includes('/earnings')) return t('myEarnings');
    return t('dashboard');
  })();

  const LangGlobe = (
    <div className="relative">
      <button
        onClick={() => setLangOpen(!langOpen)}
        className="h-10 px-3 rounded-xl border border-gray-200 bg-white flex items-center gap-1.5 text-sm font-semibold"
      >
        <Globe size={16} className="text-brand-600" />
        <span className="hidden sm:inline">{LANGS.find((l) => l.code === lang)?.native}</span>
      </button>
      {langOpen && (
        <div className="absolute right-0 mt-2 w-44 bg-white rounded-xl border border-gray-100 shadow-pop py-1.5 z-50">
          {LANGS.map((l) => (
            <button
              key={l.code}
              onClick={() => {
                setLang(l.code as Lang);
                setLangOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 text-sm flex items-center justify-between hover:bg-brand-50 ${
                lang === l.code ? 'text-brand-700 font-bold' : 'text-gray-700'
              }`}
            >
              {l.native}
              <span className="text-xs text-gray-400">{l.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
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
            <div className="lg:hidden flex items-center gap-1.5">
              <span className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center"><Sprout size={16} /></span>
              <span className="font-extrabold">AgriBulk</span>
            </div>
            <h1 className="hidden lg:block font-bold text-lg truncate">{title}</h1>
          </div>
          <div className="flex items-center gap-2">
            {LangGlobe}
            <button
              onClick={() => navigate('/farmer/notifications')}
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
              onClick={() => navigate('/farmer/profile')}
              className="w-10 h-10 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center"
            >
              {farmer?.name.charAt(0) || 'F'}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto flex">
        {/* desktop sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 sticky top-16 self-start h-[calc(100vh-4rem)] overflow-y-auto no-scrollbar py-4 pr-2">
          {SIDEBAR_GROUPS.map((g) => (
            <div key={g.title} className="mb-4">
              <div className="px-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">{g.title}</div>
              {g.items.map((it) => {
                const Icon = it.icon;
                const badge = it.key === 'notifications' ? unread : it.key === 'messages' ? unreadMsg : 0;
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
                    <span className="flex-1">{t(it.key)}</span>
                    {badge > 0 && (
                      <span className="min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                        {badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-500 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={17} /> {t('logout')}
          </button>
        </aside>

        {/* mobile drawer */}
        {drawer && (
          <div className="lg:hidden fixed inset-0 z-50">
            <div className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} />
            <div className="absolute left-0 top-0 bottom-0 w-72 bg-white p-4 overflow-y-auto animate-slide-up">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center"><Sprout size={18} /></span>
                  <div>
                    <div className="font-bold text-sm">{farmer?.name}</div>
                    <div className="text-xs text-gray-500">{farmer?.village}</div>
                  </div>
                </div>
                <button onClick={() => setDrawer(false)} className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100">
                  <X size={18} />
                </button>
              </div>
              {SIDEBAR_GROUPS.map((g) => (
                <div key={g.title} className="mb-3">
                  <div className="px-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">{g.title}</div>
                  {g.items.map((it) => {
                    const Icon = it.icon;
                    return (
                      <NavLink
                        key={it.to}
                        to={it.to}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                            isActive ? 'bg-brand-600 text-white' : 'text-gray-600'
                          }`
                        }
                      >
                        <Icon size={17} /> {t(it.key)} <ChevronRight size={14} className="ml-auto opacity-40" />
                      </NavLink>
                    );
                  })}
                </div>
              ))}
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600"
              >
                <LogOut size={17} /> {t('logout')}
              </button>
            </div>
          </div>
        )}

        {/* content */}
        <main className="flex-1 min-w-0 px-4 py-5 pb-28 lg:pb-8">
          <Outlet />
        </main>
      </div>

      {/* bottom nav (mobile) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-gray-100 pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5 h-16">
          {NAV_MAIN.map((it) => {
            const Icon = it.icon;
            if (it.center) {
              return (
                <NavLink key={it.to} to={it.to} className="flex items-center justify-center">
                  <span className="w-12 h-12 -mt-6 rounded-2xl bg-brand-600 text-white flex items-center justify-center shadow-pop">
                    <Icon size={22} />
                  </span>
                </NavLink>
              );
            }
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
                    <span className="text-[10px] font-semibold">{t(it.key)}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      <Toaster />
    </div>
  );
}
