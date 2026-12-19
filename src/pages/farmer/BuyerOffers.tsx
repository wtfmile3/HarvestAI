import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, ArrowUpRight, ArrowDownRight, Inbox } from 'lucide-react';
import { usePageTitle, Card, Button, Badge, EmptyState, Tabs, Breadcrumbs, ProductImage } from '../../components/ui';
import { useStore } from '../../lib/store';
import { useI18n } from '../../lib/i18n';
import { inr, num, inrKg, timeAgo } from '../../lib/format';

export default function BuyerOffers() {
  usePageTitle('Buyer Offers');
  const { state, acceptOffer, declineOffer, toast } = useStore();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [tab, setTab] = React.useState('pending');

  const offers = state.offers;
  const tabs = [
    { id: 'pending', label: t('pending'), count: offers.filter((o) => o.status === 'pending').length },
    { id: 'accepted', label: t('accepted'), count: offers.filter((o) => o.status === 'accepted').length },
    { id: 'declined', label: t('declined'), count: offers.filter((o) => o.status === 'declined').length },
  ];
  const list = offers.filter((o) => o.status === tab);

  return (
    <div className="max-w-2xl">
      <Breadcrumbs items={[{ label: t('dashboard'), to: '/farmer/dashboard' }, { label: t('buyerOffers') }]} />
      <div className="flex items-center gap-2 mb-1">
        <TrendingUp size={22} className="text-brand-600" />
        <h1 className="text-xl md:text-2xl font-extrabold">{t('buyerOffers')}</h1>
      </div>
      <p className="text-sm text-gray-500 mb-5">Traders bid on your lots. Accept only prices you like — you're in control.</p>

      <Tabs tabs={tabs} active={tab} onChange={setTab} />

      <div className="mt-4 space-y-3">
        {list.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Inbox size={30} />}
              title={tab === 'pending' ? 'No pending offers right now' : `No ${tab} offers`}
              desc="Keep lots online with photos — most lots receive their first offer within 48 hours."
              action={<Button variant="secondary" onClick={() => navigate('/farmer/sell')}>Add another lot</Button>}
            />
          </Card>
        ) : (
          list.map((o) => {
            const premium = o.offerPrice - o.listPrice;
            const pct = Math.round((premium / o.listPrice) * 100);
            return (
              <Card key={o.id} className="p-4">
                <div className="flex gap-3.5">
                  <ProductImage emoji={o.emoji} seed={o.id} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm">{o.productName}</span>
                      {premium !== 0 && (
                        <Badge tone={premium > 0 ? 'green' : 'red'}>
                          {premium > 0 ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
                          {pct > 0 ? '+' : ''}{pct}% vs listing
                        </Badge>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">{o.traderName} · {num(o.qtyKg)} kg · {timeAgo(o.createdAt)}</div>
                    <div className="mt-1.5 text-sm">
                      <b className="text-brand-700 text-base">{inrKg(o.offerPrice)}</b>
                      <span className="text-gray-400"> · listed {inrKg(o.listPrice)} · lot total <b>{inr(o.qtyKg * o.offerPrice)}</b></span>
                    </div>
                    {o.message && <p className="text-xs text-gray-600 bg-stone-50 rounded-xl px-3 py-2 mt-2">"{o.message}"</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-3.5">
                  {o.status === 'pending' ? (
                    <>
                      <Button size="md" onClick={() => acceptOffer(o.id)}>✓ {t('accept')} {inrKg(o.offerPrice)}</Button>
                      <Button size="md" variant="secondary" onClick={() => navigate(`/farmer/offers/${o.id}`)}>
                        {t('counter')}
                      </Button>
                      <Button size="md" variant="ghost" className="text-red-600" onClick={() => { declineOffer(o.id); toast(t('offerDeclined'), 'info'); }}>
                        ✕ {t('decline')}
                      </Button>
                    </>
                  ) : (
                    <Button size="md" variant="secondary" onClick={() => navigate(`/farmer/offers/${o.id}`)}>
                      {t('viewDetails')}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
