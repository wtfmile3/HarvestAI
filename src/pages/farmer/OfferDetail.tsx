import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowUpRight, ArrowDownRight, Building2, Star, MapPin, Clock, CheckCircle, XCircle } from 'lucide-react';
import { usePageTitle, Card, Button, Badge, Breadcrumbs, ProductImage, Input, Field } from '../../components/ui';
import { useStore } from '../../lib/store';
import { useI18n } from '../../lib/i18n';
import { inr, num, inrKg, fmtDateTime, timeAgo } from '../../lib/format';

export default function OfferDetail() {
  usePageTitle('Offer Details');
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, acceptOffer, declineOffer, toast } = useStore();
  const { t } = useI18n();
  const offer = state.offers.find((o) => o.id === id);
  const [counter, setCounter] = useState('');

  if (!offer) {
    return <Card className="p-8 text-center text-sm text-gray-500">Offer not found.</Card>;
  }

  const premium = offer.offerPrice - offer.listPrice;
  const pct = Math.round((premium / offer.listPrice) * 100);
  const counterValue = Number(counter) || 0;

  const sendCounter = () => {
    if (counterValue <= offer.listPrice) {
      toast('Counter price should be above your listing price', 'error');
      return;
    }
    toast(`Counter offer of ${inrKg(counterValue)} sent to ${offer.traderName}`);
    setCounter('');
  };

  return (
    <div className="max-w-xl">
      <Breadcrumbs
        items={[
          { label: t('dashboard'), to: '/farmer/dashboard' },
          { label: t('buyerOffers'), to: '/farmer/offers' },
          { label: offer.productName },
        ]}
      />

      <Card className="p-5">
        <div className="flex gap-4">
          <ProductImage emoji={offer.emoji} seed={offer.id} size="lg" className="w-24 h-24 rounded-2xl text-5xl" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-extrabold text-lg">{offer.productName}</h1>
              <Badge tone={offer.status === 'pending' ? 'amber' : offer.status === 'accepted' ? 'green' : 'red'}>
                {offer.status.toUpperCase()}
              </Badge>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1"><Clock size={12} /> {timeAgo(offer.createdAt)} · {fmtDateTime(offer.createdAt)}</div>
            <div className="mt-2 flex items-center gap-2 text-sm">
              <b className="text-brand-700 text-xl">{inrKg(offer.offerPrice)}</b>
              <span className="text-gray-400">listed at {inrKg(offer.listPrice)}</span>
              <Badge tone={premium >= 0 ? 'green' : 'red'}>
                {premium >= 0 ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
                {pct > 0 ? '+' : ''}{pct}%
              </Badge>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-5">
          {[
            { l: 'Quantity', v: `${num(offer.qtyKg)} kg` },
            { l: 'Lot value (offer)', v: inr(offer.qtyKg * offer.offerPrice) },
            { l: 'Extra vs listing', v: inr(offer.qtyKg * premium) },
          ].map((s) => (
            <div key={s.l} className="bg-stone-50 rounded-xl p-3 text-center">
              <div className="text-[11px] text-gray-500 font-semibold">{s.l}</div>
              <div className="font-bold text-sm mt-0.5">{s.v}</div>
            </div>
          ))}
        </div>

        <div className="mt-5 bg-blue-50 rounded-xl p-4">
          <div className="text-xs font-bold text-blue-800 uppercase tracking-wide mb-1">Buyer's message</div>
          <p className="text-sm text-blue-900">"{offer.message}"</p>
        </div>

        <Card className="p-4 mt-4">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-xl bg-gray-900 text-white flex items-center justify-center"><Building2 size={18} /></span>
            <div className="flex-1">
              <div className="font-bold text-sm">{offer.traderName}</div>
              <div className="text-xs text-gray-500 flex items-center gap-2">
                <span className="flex items-center gap-0.5 text-amber-500">{Array.from({ length: 4 }).map((_, i) => <Star key={i} size={10} className="fill-current" />)} 4.6</span>
                · <MapPin size={10} /> Verified GST buyer
              </div>
            </div>
            <Button size="sm" variant="secondary" onClick={() => { navigate('/farmer/messages'); toast('Opening chat…', 'info'); }}>Chat</Button>
          </div>
        </Card>

        {offer.status === 'pending' ? (
          <div className="mt-5 space-y-4">
            <div className="flex gap-2.5">
              <Button size="lg" full onClick={() => { acceptOffer(offer.id); navigate('/farmer/offers'); }}>
                <CheckCircle size={18} /> {t('accept')} — {inr(offer.qtyKg * offer.offerPrice)}
              </Button>
              <Button size="lg" variant="secondary" onClick={() => { declineOffer(offer.id); navigate('/farmer/offers'); }}>
                <XCircle size={18} /> {t('decline')}
              </Button>
            </div>

            <Card className="p-4">
              <Field label={`${t('counter')} — ask for a better ₹/kg`} hint={`Your listing: ${inrKg(offer.listPrice)} · buyer offered ${inrKg(offer.offerPrice)}`}>
                <div className="flex gap-2">
                  <span className="inline-flex items-center px-3.5 rounded-xl border border-gray-300 bg-stone-50 font-bold text-gray-600">₹</span>
                  <Input type="number" value={counter} onChange={(e) => setCounter(e.target.value)} placeholder={`e.g. ${offer.listPrice + 4}`} />
                  <Button onClick={sendCounter} disabled={!counterValue}>Send</Button>
                </div>
              </Field>
              {counterValue > 0 && (
                <p className="text-xs text-gray-500 mt-2">Lot value at counter price: <b>{inr(offer.qtyKg * counterValue)}</b></p>
              )}
            </Card>
          </div>
        ) : (
          <div className={`mt-5 rounded-xl p-4 text-sm font-semibold ${offer.status === 'accepted' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>
            {offer.status === 'accepted'
              ? `You accepted this offer on ${fmtDateTime(offer.createdAt)}. The buyer is arranging pickup & payment.`
              : 'You declined this offer. Your lot stays live for other buyers.'}
          </div>
        )}
      </Card>
    </div>
  );
}
