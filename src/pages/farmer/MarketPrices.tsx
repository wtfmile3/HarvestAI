import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Sprout, TrendingUp, TrendingDown, Star, MapPin } from 'lucide-react';
import { usePageTitle, Card, Input, Chip, Badge, Breadcrumbs, SectionTitle, SpeakButton } from '../../components/ui';
import { useI18n } from '../../lib/i18n';
import { inr, num, todayPrice, MANDI_BASE, priceSeries } from '../../lib/format';

const LOCATIONS: Record<string, string> = {
  Tomato: 'Nashik, MH',
  Onion: 'Nashik, MH',
  Potato: 'Agra, UP',
  'Ponni Rice': 'Thanjavur, TN',
  Wheat: 'Ludhiana, PB',
  Banana: 'Theni, TN',
  'Alphonso Mango': 'Ratnagiri, MH',
  Carrot: 'Ooty, TN',
  'Green Chilli': 'Guntur, AP',
  Turmeric: 'Salem, TN',
  Coconut: 'Erode, TN',
  Cauliflower: 'Kolar, KA',
  Okra: 'Guntur, AP',
  Pomegranate: 'Solapur, MH',
  Groundnut: 'Thanjavur, TN',
  Cardamom: 'Bodinayakkanur, TN',
  Maize: 'Davangere, KA',
  Cotton: 'Warangal, TS',
  Soybean: 'Indore, MP',
  'Black Gram': 'Aduthurai, TN',
  Spinach: 'Kolar, KA',
};

export default function MarketPrices() {
  const { t } = useI18n();
  usePageTitle('Market Prices');
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [favs, setFavs] = useState<string[]>(['Tomato', 'Ponni Rice']);

  const rows = useMemo(
    () =>
      Object.keys(MANDI_BASE).map((crop) => {
        const price = todayPrice(MANDI_BASE[crop], crop);
        const series = priceSeries(MANDI_BASE[crop], crop, 6);
        const yesterday = series[series.length - 2] || price;
        const changePct = Math.round(((price - yesterday) / yesterday) * 100);
        return { crop, price, base: MANDI_BASE[crop], changePct, location: LOCATIONS[crop] || 'India' };
      }),
    [],
  );

  const filtered = rows
    .filter((r) => (filter === 'all' ? true : filter === 'favs' ? favs.includes(r.crop) : filter === 'up' ? r.changePct >= 0 : r.changePct < 0))
    .filter((r) => r.crop.toLowerCase().includes(q.toLowerCase()));

  const avgChange = Math.round(rows.reduce((s, r) => s + r.changePct, 0) / rows.length);

  return (
    <div className="max-w-2xl">
      <Breadcrumbs items={[{ label: t('dashboard'), to: '/farmer/dashboard' }, { label: t('marketPrices') }]} />
      <div className="flex items-center justify-between gap-3 mb-1">
        <div className="flex items-center gap-2">
          <Sprout size={22} className="text-brand-600" />
          <h1 className="text-xl md:text-2xl font-extrabold">{t('marketPrices')}</h1>
        </div>
        <SpeakButton text={`Today's mandi prices. ${rows.slice(0, 4).map((r) => `${r.crop} ${r.price} rupees per kg`).join(', ')}`} />
      </div>
      <p className="text-sm text-gray-500 mb-5">
        Today's rates across major mandis. Market mood: <b className={avgChange >= 0 ? 'text-emerald-600' : 'text-red-500'}>{avgChange >= 0 ? '▲' : '▼'} {Math.abs(avgChange)}%</b>
      </p>

      <div className="relative mb-3">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <Input placeholder={`${t('search')} crops…`} value={q} onChange={(e) => setQ(e.target.value)} className="pl-10" />
      </div>
      <div className="flex gap-2 flex-wrap mb-4">
        <Chip active={filter === 'all'} onClick={() => setFilter('all')}>All crops</Chip>
        <Chip active={filter === 'favs'} onClick={() => setFilter('favs')}>⭐ My crops</Chip>
        <Chip active={filter === 'up'} onClick={() => setFilter('up')}>Rising</Chip>
        <Chip active={filter === 'down'} onClick={() => setFilter('down')}>Falling</Chip>
      </div>

      <div className="space-y-2.5">
        {filtered.map((r) => {
          const up = r.changePct >= 0;
          return (
            <Card key={r.crop} className="p-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setFavs((f) => (f.includes(r.crop) ? f.filter((x) => x !== r.crop) : [...f, r.crop]))}
                  className={`shrink-0 ${favs.includes(r.crop) ? 'text-amber-400' : 'text-gray-300'}`}
                >
                  <Star size={18} className={favs.includes(r.crop) ? 'fill-current' : ''} />
                </button>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm">{r.crop}</div>
                  <div className="text-[11px] text-gray-400 flex items-center gap-1"><MapPin size={10} /> {r.location}</div>
                </div>
                <div className="text-right">
                  <div className="font-extrabold">{inr(r.price)}<span className="text-[11px] text-gray-400 font-semibold">/kg</span></div>
                  <div className={`text-[11px] font-bold flex items-center gap-0.5 justify-end ${up ? 'text-emerald-600' : 'text-red-500'}`}>
                    {up ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                    {up ? '+' : ''}{r.changePct}% today
                  </div>
                </div>
                <Link
                  to={`/farmer/trends?crop=${encodeURIComponent(r.crop)}`}
                  className="text-xs font-bold text-brand-700 shrink-0 px-3 py-2 rounded-xl bg-brand-50"
                >
                  Trend
                </Link>
              </div>
            </Card>
          );
        })}
        {filtered.length === 0 && <Card className="p-6 text-center text-sm text-gray-500">No crops match your search.</Card>}
      </div>

      <SectionTitle title="" action={<Badge tone="blue">Simulated eNAM-style data</Badge>} />
    </div>
  );
}
