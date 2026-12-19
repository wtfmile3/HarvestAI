import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Building2, MapPin, Phone, Truck, CheckCircle, Circle, IndianRupee, HelpCircle } from 'lucide-react';
import { usePageTitle, Card, Button, Badge, Breadcrumbs, StatusBadge } from '../../components/ui';
import { useStore } from '../../lib/store';
import { useI18n } from '../../lib/i18n';
import { inr, num, inrKg, fmtDateTime } from '../../lib/format';

export default function FarmerOrderDetail() {
  usePageTitle('Order Details');
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, toast } = useStore();
  const { t } = useI18n();
  const order = state.orders.find((o) => o.id === id);

  if (!order) {
    return <Card className="p-8 text-center text-sm text-gray-500">Order not found.</Card>;
  }

  const myItems = order.items.filter((i) => i.farmerId === 'f-demo');
  const myTotal = myItems.reduce((s, i) => s + i.qtyKg * i.pricePerKg, 0);

  return (
    <div className="max-w-2xl">
      <Breadcrumbs
        items={[
          { label: t('dashboard'), to: '/farmer/dashboard' },
          { label: t('myOrders'), to: '/farmer/orders' },
          { label: order.code },
        ]}
      />

      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold">Order {order.code}</h1>
          <p className="text-sm text-gray-500">{fmtDateTime(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {/* timeline */}
      <Card className="p-5 mb-4">
        <h3 className="font-bold text-sm mb-4">Delivery progress</h3>
        <div className="space-y-0">
          {order.timeline.map((s, i) => (
            <div key={s.label} className="flex gap-3">
              <div className="flex flex-col items-center">
                {s.done ? <CheckCircle size={20} className="text-brand-600" /> : <Circle size={20} className="text-gray-300" />}
                {i < order.timeline.length - 1 && (
                  <div className={`w-0.5 flex-1 min-h-6 ${s.done ? 'bg-brand-300' : 'bg-gray-200'}`} />
                )}
              </div>
              <div className="pb-4">
                <div className={`text-sm font-semibold ${s.done ? 'text-gray-900' : 'text-gray-400'}`}>{s.label}</div>
                {s.at && <div className="text-[11px] text-gray-400">{fmtDateTime(s.at)}</div>}
              </div>
            </div>
          ))}
        </div>
        {order.status === 'in-transit' && (
          <div className="flex items-center gap-2 bg-amber-50 text-amber-900 rounded-xl p-3 text-xs font-semibold">
            <Truck size={15} /> Truck on the way · Driver Murugan (9791•••21)
            <button className="ml-auto underline" onClick={() => toast('Calling driver… (demo)', 'info')}>Call</button>
          </div>
        )}
      </Card>

      {/* my items */}
      <Card className="p-5 mb-4">
        <h3 className="font-bold text-sm mb-3">Your produce in this order</h3>
        <div className="space-y-3">
          {myItems.map((i) => (
            <div key={i.productId} className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-xl bg-stone-100 flex items-center justify-center text-xl">{i.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-sm truncate">{i.name}</div>
                <div className="text-xs text-gray-500">{num(i.qtyKg)} kg × {inrKg(i.pricePerKg)} · Grade {i.grade}</div>
              </div>
              <div className="font-bold text-brand-700">{inr(i.qtyKg * i.pricePerKg)}</div>
            </div>
          ))}
        </div>
        <div className="border-t border-dashed border-gray-200 mt-4 pt-3 flex justify-between text-sm">
          <span className="font-semibold text-gray-600">Your earnings (before TDS)</span>
          <span className="font-extrabold text-brand-700 text-lg">{inr(myTotal)}</span>
        </div>
      </Card>

      {/* buyer */}
      <Card className="p-5 mb-4">
        <h3 className="font-bold text-sm mb-3">Buyer</h3>
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-xl bg-gray-900 text-white flex items-center justify-center"><Building2 size={18} /></span>
          <div className="flex-1">
            <div className="font-bold text-sm">{order.traderName}</div>
            <div className="text-xs text-gray-500 flex items-center gap-1"><MapPin size={11} /> {order.deliveryAddress}</div>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <Button size="sm" variant="secondary" onClick={() => toast('Calling buyer… (demo)', 'info')}><Phone size={14} /> Call</Button>
          <Button size="sm" variant="secondary" onClick={() => navigate('/farmer/messages')}><Building2 size={14} /> Chat</Button>
          <Button size="sm" variant="ghost" onClick={() => toast('Support ticket raised (demo)', 'info')}><HelpCircle size={14} /> Issue?</Button>
        </div>
      </Card>

      {/* payment */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <IndianRupee size={17} className="text-brand-600" />
          <h3 className="font-bold text-sm">Payment</h3>
          <Badge tone={order.status === 'delivered' ? 'green' : 'amber'} className="ml-auto">
            {order.status === 'delivered' ? 'Paid to bank' : 'In escrow — releases on delivery'}
          </Badge>
        </div>
        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between text-gray-600"><span>Lot value</span><span>{inr(myTotal)}</span></div>
          <div className="flex justify-between text-gray-600"><span>Platform fee (paid by buyer)</span><span className="text-emerald-600">₹0 for you</span></div>
          <div className="flex justify-between font-bold"><span>You receive</span><span className="text-brand-700">{inr(myTotal)}</span></div>
        </div>
        <Button size="md" variant="secondary" full className="mt-4" onClick={() => navigate('/farmer/payments')}>
          <IndianRupee size={15} /> {order.status === 'delivered' ? 'Money added — see balance' : 'View escrow details'}
        </Button>
      </Card>
    </div>
  );
}
