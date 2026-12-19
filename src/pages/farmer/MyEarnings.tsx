import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IndianRupee, TrendingUp, Clock, ArrowUpRight, ArrowDownRight, Wallet, Download } from 'lucide-react';
import { usePageTitle, Card, Button, Badge, Breadcrumbs, BarChart, SectionTitle, Stat } from '../../components/ui';
import { useStore } from '../../lib/store';
import { useI18n } from '../../lib/i18n';
import { inr, fmtDate, timeAgo, inrShort } from '../../lib/format';

export default function MyEarnings() {
  usePageTitle('My Earnings');
  const { state } = useStore();
  const { t } = useI18n();
  const navigate = useNavigate();

  const credits = state.transactions.filter((x) => x.type === 'credit');
  const debits = state.transactions.filter((x) => x.type === 'debit');
  const totalEarned = credits.reduce((s, x) => s + x.amount, 0);
  const totalWithdrawn = debits.reduce((s, x) => s + x.amount, 0);

  // last 6 months chart (demo values seeded from transactions + baseline)
  const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const chart = [42000, 58500, 31000, 76000, 49400, Math.max(totalEarned, 51000) % 90000 + 20000];

  return (
    <div className="max-w-2xl">
      <Breadcrumbs items={[{ label: t('dashboard'), to: '/farmer/dashboard' }, { label: t('myEarnings') }]} />
      <div className="flex items-center gap-2 mb-1">
        <IndianRupee size={22} className="text-brand-600" />
        <h1 className="text-xl md:text-2xl font-extrabold">{t('myEarnings')}</h1>
      </div>
      <p className="text-sm text-gray-500 mb-5">Every ₹ from your lots — transparent, escrow-protected, paid in 48 hrs.</p>

      <Card className="p-5 bg-gradient-to-r from-brand-700 to-emerald-600 border-0 text-white mb-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-emerald-100 text-sm font-semibold">{t('earningsBalance')}</div>
            <div className="text-4xl font-extrabold mt-1">{inr(state.balance)}</div>
          </div>
          <Wallet size={30} className="text-emerald-200" />
        </div>
        <Button className="mt-4 bg-white text-brand-800 hover:bg-emerald-50" size="lg" onClick={() => navigate('/farmer/payments')}>
          {t('withdraw')} to bank →
        </Button>
      </Card>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <Stat icon={<TrendingUp size={20} />} label="Total earned (all time)" value={inr(totalEarned)} tone="green" />
        <Stat icon={<ArrowDownRight size={20} />} label="Withdrawn to bank" value={inr(totalWithdrawn)} tone="blue" />
        <Stat icon={<Clock size={20} />} label={t('pendingPayment')} value={inr(33240)} sub="Escrow · releases on delivery" tone="amber" />
        <Stat icon={<IndianRupee size={20} />} label="Avg per lot" value={inrShort(Math.round(totalEarned / Math.max(1, credits.length)))} tone="purple" />
      </div>

      <Card className="p-5 mb-4">
        <SectionTitle title="Monthly earnings (₹)" action={<Badge tone="green">+18% vs last month</Badge>} />
        <BarChart data={chart} labels={months} />
      </Card>

      <Card className="p-5">
        <SectionTitle
          title="Recent credits"
          action={<Link to="/farmer/earnings/transactions" className="text-sm font-bold text-brand-700">{t('transactions')} →</Link>}
        />
        <div className="space-y-2.5">
          {credits.slice(0, 4).map((x) => (
            <div key={x.id} className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <ArrowUpRight size={17} />
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold truncate">{x.label}</div>
                <div className="text-[11px] text-gray-400">{fmtDate(x.createdAt)} · {x.method}</div>
              </div>
              <div className="font-bold text-emerald-700">+{inr(x.amount)}</div>
            </div>
          ))}
        </div>
      </Card>

      <div className="flex gap-2.5 mt-4">
        <Button variant="secondary" full onClick={() => navigate('/farmer/earnings/transactions')}>
          Full ledger
        </Button>
        <Button variant="secondary" full onClick={() => window.print()}>
          <Download size={15} /> Statement
        </Button>
      </div>
      <p className="text-[11px] text-gray-400 mt-3 text-center">Last withdrawal {debits[0] ? timeAgo(debits[0].createdAt) : '—'} · TDS as applicable</p>
    </div>
  );
}
