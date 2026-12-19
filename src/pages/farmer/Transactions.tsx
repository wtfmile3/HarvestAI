import React, { useState } from 'react';
import { ArrowUpRight, ArrowDownRight, IndianRupee, Search } from 'lucide-react';
import { usePageTitle, Card, Input, Tabs, EmptyState, Breadcrumbs, Badge } from '../../components/ui';
import { useStore } from '../../lib/store';
import { useI18n } from '../../lib/i18n';
import { inr, fmtDateTime } from '../../lib/format';

export default function Transactions() {
  usePageTitle('Transactions');
  const { state } = useStore();
  const { t } = useI18n();
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');

  const tabs = [
    { id: 'all', label: t('viewAll'), count: state.transactions.length },
    { id: 'credit', label: 'Credits', count: state.transactions.filter((x) => x.type === 'credit').length },
    { id: 'debit', label: 'Debits', count: state.transactions.filter((x) => x.type === 'debit').length },
  ];

  const list = state.transactions
    .filter((x) => (tab === 'all' ? true : x.type === tab))
    .filter((x) => x.label.toLowerCase().includes(q.toLowerCase()));

  const net = state.transactions.filter((x) => x.type === 'credit').reduce((s, x) => s + x.amount, 0) -
    state.transactions.filter((x) => x.type === 'debit').reduce((s, x) => s + x.amount, 0);

  return (
    <div className="max-w-2xl">
      <Breadcrumbs
        items={[
          { label: t('dashboard'), to: '/farmer/dashboard' },
          { label: t('myEarnings'), to: '/farmer/earnings' },
          { label: t('transactions') },
        ]}
      />
      <div className="flex items-center gap-2 mb-1">
        <IndianRupee size={22} className="text-brand-600" />
        <h1 className="text-xl md:text-2xl font-extrabold">{t('transactions')}</h1>
      </div>
      <p className="text-sm text-gray-500 mb-5">
        Net position (credits − debits): <b className="text-brand-700">{inr(net)}</b>
      </p>

      <div className="relative mb-3">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <Input placeholder="Search transactions…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-10" />
      </div>
      <Tabs tabs={tabs} active={tab} onChange={setTab} />

      <div className="mt-4 space-y-2.5">
        {list.length === 0 ? (
          <Card><EmptyState icon={<IndianRupee size={30} />} title="Nothing here" desc="Credits and debits from lots, withdrawals and services appear in this ledger." /></Card>
        ) : (
          list.map((x) => (
            <Card key={x.id} className="p-4 flex items-center gap-3">
              <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${x.type === 'credit' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                {x.type === 'credit' ? <ArrowUpRight size={17} /> : <ArrowDownRight size={17} />}
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold truncate">{x.label}</div>
                <div className="text-[11px] text-gray-400">{fmtDateTime(x.createdAt)} · {x.method || 'AgriBulk'}</div>
              </div>
              <div className="text-right shrink-0">
                <div className={`font-bold ${x.type === 'credit' ? 'text-emerald-700' : 'text-red-600'}`}>
                  {x.type === 'credit' ? '+' : '−'}{inr(x.amount)}
                </div>
                {x.orderId && <Badge tone="gray" className="mt-0.5">{x.orderId}</Badge>}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
