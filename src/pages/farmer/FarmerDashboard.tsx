import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  Package,
  TrendingUp,
  ClipboardList,
  IndianRupee,
  Sprout,
  CloudSun,
  Truck,
  Warehouse,
  CalendarDays,
  MessageCircle,
  BookOpen,
  ChevronRight,
  CloudRain,
  Thermometer,
} from 'lucide-react';
import { usePageTitle, Card, Badge, SectionTitle, SpeakButton, StatusBadge, ProductImage, Stat } from '../../components/ui';
import { useStore } from '../../lib/store';
import { useI18n } from '../../lib/i18n';
import { inr, num, inrKg, timeAgo, todayPrice, MANDI_BASE } from '../../lib/format';
import { WEATHER } from '../../lib/seed';

export default function FarmerDashboard() {
  usePageTitle('Farmer Dashboard');
  const { state, farmer } = useStore();
  const { t, lang } = useI18n();
  const navigate = useNavigate();

  const myProducts = state.products.filter((p) => p.farmerId === 'f-demo');
  const liveLots = myProducts.filter((p) => p.status === 'available');
  const pendingOffers = state.offers.filter((o) => o.status === 'pending');
  const myOrderIds = new Set(
    state.orders.filter((o) => o.items.some((i) => i.farmerId === 'f-demo')).map((o) => o.id),
  );
  const myOrders = state.orders.filter((o) => myOrderIds.has(o.id)).slice(0, 3);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('goodMorning') : hour < 17 ? t('goodAfternoon') : t('goodEvening');

  const speakText = `${greeting} ${farmer?.name}. You have ${liveLots.length} live lots, ${pendingOffers.length} pending buyer offers, and a balance of ${inr(state.balance)}.`;

  const quick = [
    { to: '/farmer/sell', icon: PlusCircle, label: t('sellProduce'), tone: 'bg-brand-600 text-white' },
    { to: '/farmer/products', icon: Package, label: t('myProducts'), tone: 'bg-amber-100 text-amber-800' },
    { to: '/farmer/offers', icon: TrendingUp, label: t('buyerOffers'), badge: pendingOffers.length, tone: 'bg-blue-100 text-blue-800' },
    { to: '/farmer/orders', icon: ClipboardList, label: t('myOrders'), tone: 'bg-purple-100 text-purple-800' },
    { to: '/farmer/earnings', icon: IndianRupee, label: t('myEarnings'), tone: 'bg-emerald-100 text-emerald-800' },
    { to: '/farmer/prices', icon: Sprout, label: t('marketPrices'), tone: 'bg-lime-100 text-lime-800' },
    { to: '/farmer/weather', icon: CloudSun, label: t('weather'), tone: 'bg-sky-100 text-sky-800' },
    { to: '/farmer/transport', icon: Truck, label: t('transport'), tone: 'bg-orange-100 text-orange-800' },
    { to: '/farmer/storage', icon: Warehouse, label: t('storage'), tone: 'bg-cyan-100 text-cyan-800' },
    { to: '/farmer/calendar', icon: CalendarDays, label: t('calendar'), tone: 'bg-rose-100 text-rose-800' },
    { to: '/farmer/messages', icon: MessageCircle, label: t('messages'), badge: state.conversations.reduce((s, c) => s + c.unread, 0), tone: 'bg-indigo-100 text-indigo-800' },
    { to: '/farmer/quality-guide', icon: BookOpen, label: t('qualityGuide'), tone: 'bg-stone-200 text-stone-800' },
  ];

  const ticker = ['Tomato', 'Onion', 'Ponni Rice', 'Coconut', 'Banana', 'Wheat', 'Turmeric'].map((c) => ({
    crop: c,
    price: todayPrice(MANDI_BASE[c] || 30, c),
    base: MANDI_BASE[c] || 30,
  }));

  return (
    <div className="space-y-5">
      {/* greeting + speak */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold">
            {greeting}, {farmer?.name.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-gray-500 flex items-center gap-1.5">
            <Sprout size={14} className="text-brand-600" /> {farmer?.village}, {farmer?.district} · {farmer?.landAcres} acres
          </p>
        </div>
        {state.settings.voiceGuidance && <SpeakButton text={speakText} />}
      </div>

      {/* balance card */}
      <Card className="p-5 bg-gradient-to-r from-brand-700 to-emerald-600 border-0 text-white">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-emerald-100 text-sm font-semibold">{t('earningsBalance')}</div>
            <div className="text-3xl md:text-4xl font-extrabold mt-1">{inr(state.balance)}</div>
            <div className="text-emerald-100 text-xs mt-2">
              {t('thisMonth')}: +{inr(132240)} · {state.transactions.filter((x) => x.type === 'credit').length} payments received
            </div>
          </div>
          <Link to="/farmer/payments">
            <button className="px-4 py-2.5 rounded-xl bg-white text-brand-800 text-sm font-bold hover:bg-emerald-50">
              {t('withdraw')}
            </button>
          </Link>
        </div>
      </Card>

      {/* price ticker */}
      <Card className="p-3">
        <div className="flex gap-4 overflow-x-auto no-scrollbar">
          {ticker.map((x) => {
            const up = x.price >= x.base;
            return (
              <Link key={x.crop} to="/farmer/prices" className="flex items-center gap-1.5 shrink-0 text-xs">
                <span className="font-semibold text-gray-700">{x.crop}</span>
                <span className="font-bold">{inr(x.price)}</span>
                <span className={up ? 'text-emerald-600' : 'text-red-500'}>
                  {up ? '▲' : '▼'} {Math.abs(Math.round(((x.price - x.base) / x.base) * 100))}%
                </span>
              </Link>
            );
          })}
        </div>
      </Card>

      {/* quick actions */}
      <div>
        <SectionTitle title={t('quickActions')} />
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {quick.map((q) => {
            const Icon = q.icon;
            return (
              <Link key={q.to} to={q.to}>
                <Card className="p-3.5 flex flex-col items-center gap-2 text-center h-full">
                  <span className={`relative w-12 h-12 rounded-2xl flex items-center justify-center ${q.tone}`}>
                    <Icon size={22} />
                    {!!q.badge && q.badge > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                        {q.badge}
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] font-bold leading-tight text-gray-700">{q.label}</span>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* pending offers */}
      {pendingOffers.length > 0 && (
        <div>
          <SectionTitle
            title={`${t('buyerOffers')} (${pendingOffers.length})`}
            action={<Link to="/farmer/offers" className="text-sm font-bold text-brand-700">{t('viewAll')}</Link>}
          />
          <div className="space-y-2.5">
            {pendingOffers.slice(0, 2).map((o) => {
              const premium = o.offerPrice - o.listPrice;
              return (
                <Card key={o.id} className="p-4 flex items-center gap-3" onClick={() => navigate('/farmer/offers')}>
                  <ProductImage emoji={o.emoji} seed={o.id} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-sm truncate">{o.productName}</div>
                    <div className="text-xs text-gray-500 truncate">{o.traderName} · {num(o.qtyKg)} kg</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-brand-700">{inrKg(o.offerPrice)}</div>
                    <div className={`text-[11px] font-bold ${premium >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                      {premium >= 0 ? '+' : ''}{inr(premium)} vs listing
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-gray-300 shrink-0" />
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* live lots */}
      <div>
        <SectionTitle
          title={`${t('myProducts')} — ${liveLots.length} live`}
          action={<Link to="/farmer/products" className="text-sm font-bold text-brand-700">{t('viewAll')}</Link>}
        />
        {liveLots.length === 0 ? (
          <Card className="p-6 text-center text-sm text-gray-500">
            No live lots. <Link to="/farmer/sell" className="font-bold text-brand-700">{t('sellProduce')}</Link>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {liveLots.slice(0, 4).map((p) => (
              <Card key={p.id} className="p-4 flex gap-3" onClick={() => navigate(`/farmer/product/${p.id}`)}>
                <ProductImage emoji={p.emoji} image={p.image} seed={p.id} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm truncate">{p.name}</span>
                    <Badge tone="green">{p.grade}</Badge>
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">{num(p.qtyKg)} kg · {p.views} views</div>
                  <div className="font-bold text-brand-700 text-sm mt-1">{inrKg(p.pricePerKg)} · {t('lotValue')} {inr(p.qtyKg * p.pricePerKg)}</div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* recent orders */}
      <div>
        <SectionTitle
          title={t('recentOrders')}
          action={<Link to="/farmer/orders" className="text-sm font-bold text-brand-700">{t('viewAll')}</Link>}
        />
        <div className="space-y-2.5">
          {myOrders.map((o) => (
            <Card key={o.id} className="p-4 flex items-center gap-3" onClick={() => navigate(`/farmer/orders/${o.id}`)}>
              <span className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center text-lg">
                {o.items[0]?.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-sm">{o.code} · {o.traderName}</div>
                <div className="text-xs text-gray-500">{timeAgo(o.createdAt)}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-bold">{inr(o.items.filter((i) => i.farmerId === 'f-demo').reduce((s, i) => s + i.qtyKg * i.pricePerKg, 0))}</div>
                <StatusBadge status={o.status} />
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* weather strip */}
      <Card className="p-4 flex items-center gap-4" onClick={() => navigate('/farmer/weather')}>
        <span className="text-4xl">{WEATHER.current.icon}</span>
        <div className="flex-1">
          <div className="font-bold text-sm">{WEATHER.city} · {WEATHER.current.condition}</div>
          <div className="text-xs text-gray-500 flex items-center gap-3 mt-0.5">
            <span className="flex items-center gap-1"><Thermometer size={12} /> {WEATHER.current.temp}°C</span>
            <span className="flex items-center gap-1"><CloudRain size={12} /> {WEATHER.current.rain}% rain</span>
          </div>
        </div>
        <Badge tone="amber">{WEATHER.days[1].rain > 60 ? 'Rain tomorrow' : 'Clear tomorrow'}</Badge>
      </Card>
    </div>
  );
}
