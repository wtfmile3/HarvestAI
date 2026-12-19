import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PartyPopper, Share2, PlusCircle, Package } from 'lucide-react';
import { usePageTitle, Card, Button, Breadcrumbs, Badge } from '../../components/ui';
import ProductForm, { ProductFormValues } from '../../components/ProductForm';
import { useStore } from '../../lib/store';
import { useI18n } from '../../lib/i18n';
import { inrKg, num, inr } from '../../lib/format';

export default function SellProduce() {
  usePageTitle('Sell Your Produce');
  const navigate = useNavigate();
  const { addProduct, toast } = useStore();
  const { t } = useI18n();
  const [published, setPublished] = useState<null | { name: string; qty: number; price: number }>(null);

  if (published) {
    return (
      <div className="max-w-lg mx-auto">
        <Card className="p-8 text-center">
          <span className="w-20 h-20 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center mx-auto mb-5 animate-pop">
            <PartyPopper size={38} />
          </span>
          <h1 className="text-2xl font-extrabold">{t('published')}!</h1>
          <p className="text-sm text-gray-500 mt-2">
            {published.name} · {num(published.qty)} kg at {inrKg(published.price)} ({inr(published.qty * published.price)} lot)
          </p>
          <div className="bg-brand-50 rounded-xl p-4 text-sm text-brand-900 mt-5 text-left">
            ✅ Visible to 3,150+ verified traders across 11 states.<br />
            📲 You'll get a notification the moment someone makes an offer.
          </div>
          <div className="grid grid-cols-2 gap-3 mt-6">
            <Button variant="secondary" size="lg" onClick={() => toast('Share link copied (demo)', 'info')}>
              <Share2 size={16} /> Share
            </Button>
            <Button size="lg" onClick={() => navigate('/farmer/products')}>
              <Package size={16} /> {t('myProducts')}
            </Button>
          </div>
          <button onClick={() => setPublished(null)} className="text-sm font-bold text-brand-700 mt-5">
            + {t('sellProduce')} (add another lot)
          </button>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <Breadcrumbs items={[{ label: t('dashboard'), to: '/farmer/dashboard' }, { label: t('sellProduce') }]} />
      <div className="flex items-center gap-2 mb-1">
        <PlusCircle size={22} className="text-brand-600" />
        <h1 className="text-xl md:text-2xl font-extrabold">{t('sellProduce')}</h1>
      </div>
      <p className="text-sm text-gray-500 mb-5">
        One lot = one listing. Traders buy the <b>complete quantity</b> — set a fair price and relax.
      </p>

      <ProductForm
        submitLabel="Publish My Lot"
        onSubmit={(v: ProductFormValues) => {
          const p = addProduct(v);
          toast('Your produce is now live!');
          setPublished({ name: p.name, qty: p.qtyKg, price: p.pricePerKg });
        }}
      />

      <div className="mt-4">
        <Badge tone="blue">Listing is always free for farmers · 0% commission on your first lot</Badge>
      </div>
    </div>
  );
}
