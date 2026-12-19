import React, { useState } from 'react';
import { Building2, IndianRupee, ShieldCheck, ArrowDownToLine, CheckCircle2 } from 'lucide-react';
import { usePageTitle, Card, Button, Input, Field, Badge, Breadcrumbs, EmptyState } from '../../components/ui';
import { useStore } from '../../lib/store';
import { useI18n } from '../../lib/i18n';
import { inr, fmtDate } from '../../lib/format';

export default function Payments() {
  usePageTitle('Payments & Withdraw');
  const { state, withdraw, farmer, toast } = useStore();
  const { t } = useI18n();
  const [amount, setAmount] = useState('');
  const [done, setDone] = useState(false);

  const amt = Number(amount) || 0;
  const payouts = state.transactions.filter((x) => x.type === 'debit' && x.label.includes('Withdrawal'));

  const doWithdraw = () => {
    if (amt <= 0) {
      toast('Enter an amount to withdraw', 'error');
      return;
    }
    if (amt > state.balance) {
      toast('Amount is more than your balance', 'error');
      return;
    }
    if (withdraw(amt)) {
      setDone(true);
      setAmount('');
      setTimeout(() => setDone(false), 4000);
    }
  };

  return (
    <div className="max-w-xl">
      <Breadcrumbs
        items={[
          { label: t('dashboard'), to: '/farmer/dashboard' },
          { label: t('myEarnings'), to: '/farmer/earnings' },
          { label: t('withdraw') },
        ]}
      />
      <h1 className="text-xl md:text-2xl font-extrabold mb-1">{t('withdraw')} to your bank</h1>
      <p className="text-sm text-gray-500 mb-5">IMPS transfers usually arrive within 30 minutes. No withdrawal fees.</p>

      <Card className="p-5 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-gray-500 font-semibold uppercase tracking-wide">Available to withdraw</div>
            <div className="text-3xl font-extrabold text-brand-700 mt-1">{inr(state.balance)}</div>
          </div>
          <span className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center"><IndianRupee size={24} /></span>
        </div>
      </Card>

      <Card className="p-5 mb-4">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center"><Building2 size={20} /></span>
          <div className="flex-1">
            <div className="font-bold text-sm">State Bank of India · {farmer?.bankAccount}</div>
            <div className="text-xs text-gray-500">Primary account · {farmer?.name}</div>
          </div>
          {farmer?.bankLinked ? (
            <Badge tone="green"><ShieldCheck size={11} /> Verified</Badge>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => toast('Bank linking is available on the full app', 'info')}>Link bank</Button>
          )}
        </div>
      </Card>

      <Card className="p-5 mb-4">
        <Field label="Amount to withdraw (₹)" required>
          <div className="flex">
            <span className="inline-flex items-center px-3.5 rounded-l-xl border border-r-0 border-gray-300 bg-stone-50 font-bold text-gray-600">₹</span>
            <Input
              type="number"
              min={100}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={`Max ${state.balance}`}
              className="rounded-l-none"
            />
          </div>
        </Field>
        <div className="flex flex-wrap gap-2 mt-3">
          {[5000, 10000, 25000, state.balance].map((v, i) => (
            <button
              key={i}
              onClick={() => setAmount(String(Math.floor(v)))}
              className="px-3.5 py-1.5 rounded-full border border-gray-200 text-xs font-bold text-gray-700 hover:border-brand-400"
            >
              {i === 3 ? 'Full balance' : inr(v)}
            </button>
          ))}
        </div>

        {done ? (
          <div className="mt-4 flex items-center gap-2.5 bg-emerald-50 text-emerald-800 rounded-xl p-4 text-sm font-bold">
            <CheckCircle2 size={18} /> {inr(amt || 0)} sent to your bank! (demo — arrives "in 30 min")
          </div>
        ) : (
          <Button size="xl" full className="mt-4" onClick={doWithdraw}>
            <ArrowDownToLine size={18} /> {t('withdraw')} {amt > 0 ? inr(amt) : ''}
          </Button>
        )}
      </Card>

      <Card className="p-5">
        <h3 className="font-bold text-sm mb-3">Payout history</h3>
        {payouts.length === 0 ? (
          <EmptyState icon={<ArrowDownToLine size={26} />} title="No withdrawals yet" desc="Money you withdraw to your bank shows up here." />
        ) : (
          <div className="space-y-2.5">
            {payouts.map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-lg bg-gray-100 text-gray-600 flex items-center justify-center"><ArrowDownToLine size={15} /></span>
                <div className="flex-1">
                  <div className="text-sm font-semibold">{inr(p.amount)} → Bank {farmer?.bankAccount}</div>
                  <div className="text-[11px] text-gray-400">{fmtDate(p.createdAt)} · {p.method}</div>
                </div>
                <Badge tone="green">Success</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
