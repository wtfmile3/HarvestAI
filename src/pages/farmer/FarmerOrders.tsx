import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, Search } from 'lucide-react';
import { usePageTitle, Card, Input, Tabs, EmptyState, StatusBadge, Breadcrumbs } from '../../components/ui';
import { useStore } from '../../lib/store';
import { useI18n } from '../../lib/i18n';
import { inr, num, fmtDate, timeAgo } from '../../lib/format';

export default function FarmerOrders() {
  usePageTitle('My Orders');
  const { state } = useStore();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');

  const mine = state.orders.filter((o) => o.items.some((i) => i.farmerId === 'f-demo'));
  const tabs = [
    { id: 'all', label: t('viewAll'), count: mine.length },
    { id: 'active', label: 'Active', count: mine.filter((o) => ['confirmed', 'packed', 'in-transit'].includes(o.status)).length },
    { id: 'delivered', label: t('delivered'), count: mine.filter((o) => o.status === 'delivered').length },
  ];
  const list = mine
    .filter((o) =>
      tab === 'all' ? true : tab === 'active' ? ['confirmed', 'packed', 'in-transit'].includes(o.status) : o.status === tab,
    )
    .filter((o) => (o.code + o.traderName).toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="max-w-2xl">
      <Breadcrumbs items={[{ label: t('dashboard'), to: '/farmer/dashboard' }, { label: t('myOrders') }]} />
      <div className="flex items-center gap-2 mb-1">
        <ClipboardList size={22} className="text-brand-600" />
        <h1 className="text-xl md:text-2xl font-extrabold">{t('myOrders')}</h1>
      </div>
      <p className="text-sm text-gray-500 mb-5">Track your sold lots — from pickup to payment in your bank.</p>

      <div className="relative mb-3">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <Input placeholder={`${t('search')} by order code or buyer…`} value={q} onChange={(e) => setQ(e.target.value)} className="pl-10" />
      </div>

      <Tabs tabs={tabs} active={tab} onChange={setTab} />

      <div className="mt-4 space-y-3">
        {list.length === 0 ? (
          <Card>
            <EmptyState icon={<ClipboardList size={30} />} title="No orders here" desc="Once traders buy your lots, orders appear here with live status." />
          </Card>
        ) : (
          list.map((o) => {
            const myItems = o.items.filter((i) => i.farmerId === 'f-demo');
            const myTotal = myItems.reduce((s, i) => s + i.qtyKg * i.pricePerKg, 0);
            return (
              <Card key={o.id} className="p-4" onClick={() => navigate(`/farmer/orders/${o.id}`)}>
                <div className="flex items-center gap-3.5">
                  <span className="w-12 h-12 rounded-2xl bg-stone-100 flex items-center justify-center text-2xl shrink-0">
                    {myItems[0]?.emoji}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm">{o.code}</span>
                      <StatusBadge status={o.status} />
                    </div>
                    <div className="text-xs text-gray-500 truncate mt-0.5">
                      {o.traderName} · {myItems.map((i) => `${i.name} (${num(i.qtyKg)} kg)`).join(', ')}
                    </div>
                    <div className="text-[11px] text-gray-400 mt-0.5">{fmtDate(o.createdAt)} · {timeAgo(o.createdAt)}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-extrabold text-brand-700">{inr(myTotal)}</div>
                    <div className="text-[11px] text-gray-400">your share</div>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
