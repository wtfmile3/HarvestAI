import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PlusCircle, Search, Package, Eye, Pencil, Trash2, IndianRupee, CheckCircle } from 'lucide-react';
import { usePageTitle, Card, Button, Badge, Input, Select, EmptyState, StatusBadge, ProductImage, Tabs, Breadcrumbs } from '../../components/ui';
import { useStore } from '../../lib/store';
import { useI18n } from '../../lib/i18n';
import { inr, num, inrKg, fmtDate } from '../../lib/format';

export default function MyProducts() {
  usePageTitle('My Products');
  const { state, deleteProduct, updateProduct, toast } = useStore();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('newest');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const mine = state.products.filter((p) => p.farmerId === 'f-demo');
  const tabs = [
    { id: 'all', label: t('viewAll'), count: mine.length },
    { id: 'available', label: t('available'), count: mine.filter((p) => p.status === 'available').length },
    { id: 'sold', label: t('sold'), count: mine.filter((p) => p.status === 'sold').length },
  ];

  let list = mine.filter((p) => (tab === 'all' ? true : p.status === tab));
  list = list.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
  list = [...list].sort((a, b) => {
    if (sort === 'price') return b.pricePerKg - a.pricePerKg;
    if (sort === 'qty') return b.qtyKg - a.qtyKg;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const totalLive = mine.filter((p) => p.status === 'available').reduce((s, p) => s + p.qtyKg * p.pricePerKg, 0);

  return (
    <div>
      <Breadcrumbs items={[{ label: t('dashboard'), to: '/farmer/dashboard' }, { label: t('myProducts') }]} />
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold">{t('myProducts')}</h1>
          <p className="text-sm text-gray-500">{mine.length} lots · live value {inr(totalLive)}</p>
        </div>
        <Link to="/farmer/sell">
          <Button size="lg"><PlusCircle size={18} /> {t('sellProduce')}</Button>
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input placeholder={`${t('search')} your lots…`} value={q} onChange={(e) => setQ(e.target.value)} className="pl-10" />
        </div>
        <Select value={sort} onChange={(e) => setSort(e.target.value)} className="md:w-44">
          <option value="newest">Newest first</option>
          <option value="price">Highest price</option>
          <option value="qty">Largest quantity</option>
        </Select>
      </div>

      <Tabs tabs={tabs} active={tab} onChange={setTab} />

      <div className="mt-4 space-y-3">
        {list.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Package size={30} />}
              title="No lots here yet"
              desc="List your harvest and reach 3,150+ verified traders."
              action={<Link to="/farmer/sell"><Button><PlusCircle size={16} /> {t('sellProduce')}</Button></Link>}
            />
          </Card>
        ) : (
          list.map((p) => (
            <Card key={p.id} className="p-4">
              <div className="flex gap-4">
                <ProductImage emoji={p.emoji} image={p.image} seed={p.id} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold">{p.name}</span>
                        <Badge tone={p.grade === 'A' ? 'green' : p.grade === 'B' ? 'blue' : 'gray'}>Grade {p.grade}</Badge>
                        {p.organic && <Badge tone="green">🌱 Organic</Badge>}
                        <StatusBadge status={p.status} />
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {num(p.qtyKg)} kg · harvested {fmtDate(p.harvestedAt)} · <Eye size={11} className="inline" /> {p.views} views
                      </div>
                      <div className="mt-1.5 text-sm">
                        <span className="font-bold text-brand-700">{inrKg(p.pricePerKg)}</span>
                        <span className="text-gray-400"> · lot {inr(p.qtyKg * p.pricePerKg)}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      {p.status === 'available' && (
                        <>
                          <Button size="sm" variant="secondary" onClick={() => navigate(`/farmer/product/${p.id}/edit`)}>
                            <Pencil size={13} /> {t('edit')}
                          </Button>
                          {confirmDelete === p.id ? (
                            <div className="flex gap-1.5">
                              <Button size="sm" variant="danger" onClick={() => { deleteProduct(p.id); setConfirmDelete(null); toast('Lot deleted', 'info'); }}>
                                Confirm
                              </Button>
                              <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(null)}>✕</Button>
                            </div>
                          ) : (
                            <Button size="sm" variant="ghost" className="text-red-600" onClick={() => setConfirmDelete(p.id)}>
                              <Trash2 size={13} /> {t('delete')}
                            </Button>
                          )}
                          <Button size="sm" variant="ghost" onClick={() => { updateProduct(p.id, { status: 'sold' }); toast('Marked as sold', 'info'); }}>
                            <CheckCircle size={13} /> {t('markSold')}
                          </Button>
                        </>
                      )}
                      {p.status === 'sold' && (
                        <Button size="sm" variant="ghost" onClick={() => navigate(`/farmer/orders`)}>
                          <IndianRupee size={13} /> View earnings
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
