import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Eye, Pencil, TrendingUp, MessageSquare, IndianRupee, MapPin, Sprout } from 'lucide-react';
import { usePageTitle, Card, Button, Badge, Breadcrumbs, StatusBadge, ProductImage, GradeBadge } from '../../components/ui';
import { useStore } from '../../lib/store';
import { useI18n } from '../../lib/i18n';
import { inr, num, inrKg, fmtDate, todayPrice, MANDI_BASE } from '../../lib/format';

export default function FarmerProductDetail() {
  usePageTitle('Product Details');
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, updateProduct, toast } = useStore();
  const { t } = useI18n();
  const product = state.products.find((p) => p.id === id);

  if (!product) {
    return <Card className="p-8 text-center text-sm text-gray-500">Product not found.</Card>;
  }

  const mandi = MANDI_BASE[product.name] ? todayPrice(MANDI_BASE[product.name], product.name) : null;
  const diff = mandi ? product.pricePerKg - mandi : 0;
  const offersOnLot = state.offers.filter((o) => o.productId === product.id);

  return (
    <div className="max-w-3xl">
      <Breadcrumbs
        items={[
          { label: t('dashboard'), to: '/farmer/dashboard' },
          { label: t('myProducts'), to: '/farmer/products' },
          { label: product.name },
        ]}
      />

      <Card className="overflow-hidden mb-5">
        <div className="relative">
          <ProductImage emoji={product.emoji} image={product.image} seed={product.id} size="xl" />
          <div className="absolute top-4 left-4 flex gap-2">
            <StatusBadge status={product.status} />
            {product.organic && <Badge tone="green">🌱 Organic</Badge>}
          </div>
        </div>
        <div className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-xl font-extrabold">{product.name}</h1>
              <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-1">
                <MapPin size={13} /> {product.location} · {product.category}
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-extrabold text-brand-700">{inrKg(product.pricePerKg)}</div>
              <div className="text-xs text-gray-500">{t('totalValue')}: <b>{inr(product.qtyKg * product.pricePerKg)}</b></div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
            {[
              { label: t('availableStock'), value: `${num(product.qtyKg)} kg` },
              { label: t('quality'), value: `Grade ${product.grade}` },
              { label: 'Harvested', value: fmtDate(product.harvestedAt) },
              { label: 'Views', value: `${product.views}` },
            ].map((s) => (
              <div key={s.label} className="bg-stone-50 rounded-xl p-3">
                <div className="text-[11px] text-gray-500 font-semibold">{s.label}</div>
                <div className="font-bold text-sm mt-0.5">{s.value}</div>
              </div>
            ))}
          </div>

          {product.description && <p className="text-sm text-gray-600 mt-4 bg-stone-50 rounded-xl p-3.5">{product.description}</p>}

          <div className="flex flex-wrap gap-2 mt-5">
            <GradeBadge grade={product.grade} />
            {product.negotiable && <Badge tone="amber">🤝 Open to offers</Badge>}
          </div>

          {product.status === 'available' && (
            <div className="flex flex-wrap gap-2.5 mt-5">
              <Button variant="secondary" size="lg" onClick={() => navigate(`/farmer/product/${product.id}/edit`)}>
                <Pencil size={16} /> {t('edit')}
              </Button>
              <Button variant="secondary" size="lg" onClick={() => { updateProduct(product.id, { status: 'sold' }); toast('Marked as sold', 'info'); }}>
                <IndianRupee size={16} /> {t('markSold')}
              </Button>
              <Button variant="ghost" size="lg" className="text-red-600" onClick={() => { updateProduct(product.id, { status: 'sold' }); toast('We will confirm with buyers first (demo)', 'info'); }}>
                Take down (demo)
              </Button>
            </div>
          )}
        </div>
      </Card>

      <div className="grid sm:grid-cols-2 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={17} className="text-brand-600" />
            <h3 className="font-bold text-sm">Price check</h3>
          </div>
          {mandi ? (
            <>
              <p className="text-sm text-gray-600">
                Today's mandi reference for {product.name}: <b>{inrKg(mandi)}</b>
              </p>
              <p className={`text-sm font-bold mt-1 ${diff >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                Your listing is {diff >= 0 ? '+' : ''}{inr(diff)}/kg vs mandi
                {diff < 0 && ' — consider a small revision for faster sale'}
              </p>
            </>
          ) : (
            <p className="text-sm text-gray-500">No mandi reference for custom crops — your price sets the market.</p>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <MessageSquare size={17} className="text-brand-600" />
            <h3 className="font-bold text-sm">Buyer activity</h3>
          </div>
          {offersOnLot.length > 0 ? (
            <div className="space-y-2">
              {offersOnLot.slice(0, 3).map((o) => (
                <button key={o.id} onClick={() => navigate(`/farmer/offers/${o.id}`)} className="w-full text-left text-sm flex justify-between bg-stone-50 rounded-xl px-3 py-2 hover:bg-brand-50">
                  <span className="truncate">{o.traderName}</span>
                  <b className="text-brand-700">{inrKg(o.offerPrice)}</b>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">
              <Eye size={13} className="inline mr-1" /> {product.views} traders viewed. Offers usually arrive within 48 hrs.
            </p>
          )}
        </Card>
      </div>

      <Card className="p-4 mt-4 flex items-center gap-3">
        <Sprout size={18} className="text-brand-600 shrink-0" />
        <p className="text-xs text-gray-500">
          Tip: lots with a photo and clear description sell <b>3× faster</b>. Keep your phone number updated in {t('profile')}.
        </p>
      </Card>
    </div>
  );
}
