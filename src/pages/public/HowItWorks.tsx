import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sprout, IndianRupee, Truck, Camera, PackageSearch, ShoppingCart, ClipboardCheck, FileSignature, Warehouse, Scale } from 'lucide-react';
import { usePageTitle, Card, Button, Badge } from '../../components/ui';

const FARMER_JOURNEY = [
  { icon: Camera, title: 'List your produce', desc: 'Snap a photo, enter weight in kg and your asking price in ₹/kg. Pick quality grade A, B or C using our photo guide.' },
  { icon: PackageSearch, title: 'Get discovered', desc: 'Your lot appears instantly to verified traders across 11 states. We translate your listing into 7 languages.' },
  { icon: IndianRupee, title: 'Receive offers', desc: 'Traders may buy at your price or send counter-offers. Accept only what you like — zero pressure.' },
  { icon: Truck, title: 'We arrange pickup', desc: 'Book an AgriBulk truck or bring the lot to the collection centre. Weight is verified at pickup with a digital slip.' },
  { icon: IndianRupee, title: 'Get paid in 48 hrs', desc: 'Escrow releases payment straight to your bank account. Track every ₹ in My Earnings.' },
];

const TRADER_JOURNEY = [
  { icon: ClipboardCheck, title: 'Verify your business', desc: 'Add GSTIN and PAN. Verification takes under a minute in the demo and unlocks wholesale pricing.' },
  { icon: PackageSearch, title: 'Browse complete lots', desc: 'Search by crop, state, grade and price. Every card shows available kg, price/kg and the complete lot value in ₹.' },
  { icon: ShoppingCart, title: 'Buy the entire lot', desc: 'No partial buying — the listed quantity is what you get. Add lots to cart or buy instantly.' },
  { icon: FileSignature, title: 'Pay your way', desc: 'UPI, card, net banking, or AgriBulk credit line for regulars. Simulated payments in this demo.' },
  { icon: Warehouse, title: 'Track to your mandi', desc: 'Live tracking with delivery OTP. Rate the farmer to build the trust network.' },
];

export default function HowItWorks() {
  usePageTitle('How It Works');
  const [tab, setTab] = useState<'farmer' | 'trader'>('farmer');
  const journey = tab === 'farmer' ? FARMER_JOURNEY : TRADER_JOURNEY;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="text-center max-w-2xl mx-auto">
        <Badge tone="green" className="mb-3"><Scale size={12} /> Simple, transparent, complete-lot</Badge>
        <h1 className="text-3xl md:text-5xl font-extrabold">How AgriBulk works</h1>
        <p className="text-gray-600 mt-4">
          The same core rule for everyone: <b>what is listed is what is bought</b>. Traders purchase the entire
          listed stock — never partial quantities.
        </p>
      </div>

      <div className="flex justify-center gap-2 mt-8 mb-10">
        <button
          onClick={() => setTab('farmer')}
          className={`px-5 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 ${tab === 'farmer' ? 'bg-brand-600 text-white' : 'bg-white border border-gray-200 text-gray-600'}`}
        >
          <Sprout size={16} /> Farmer Journey
        </button>
        <button
          onClick={() => setTab('trader')}
          className={`px-5 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 ${tab === 'trader' ? 'bg-gray-900 text-white' : 'bg-white border border-gray-200 text-gray-600'}`}
        >
          <IndianRupee size={16} /> Trader Journey
        </button>
      </div>

      <div className="relative">
        <div className="absolute left-6 top-4 bottom-4 w-0.5 bg-gradient-to-b from-brand-200 via-brand-300 to-brand-100 hidden md:block" />
        <div className="space-y-5">
          {journey.map((s, i) => (
            <Card key={s.title} className="p-5 md:p-6 flex gap-4 md:gap-6 items-start relative">
              <div className="relative shrink-0">
                <span className="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-extrabold">
                  <s.icon size={20} />
                </span>
                <span className="hidden md:flex absolute -top-2 -right-2 w-6 h-6 rounded-full bg-amber-400 text-gray-900 text-xs font-extrabold items-center justify-center">
                  {i + 1}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-lg">{s.title}</h3>
                <p className="text-sm text-gray-500 mt-1 leading-relaxed">{s.desc}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <Card className="mt-10 p-7 bg-amber-50 border-amber-200">
        <h3 className="font-bold text-lg mb-2">₹ Pricing rules you can trust</h3>
        <div className="grid sm:grid-cols-3 gap-4 text-sm text-gray-700 mt-4">
          <div className="bg-white rounded-xl p-4 border border-amber-100">
            <div className="font-bold">Price per kg</div>
            <p className="text-gray-500 mt-1">Always shown in ₹ with en-IN formatting: ₹25/kg, ₹1,25,000.</p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-amber-100">
            <div className="font-bold">Complete lot value</div>
            <p className="text-gray-500 mt-1">qty × price, computed upfront. No hidden commissions.</p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-amber-100">
            <div className="font-bold">1.5% platform fee</div>
            <p className="text-gray-500 mt-1">Shown before checkout. Delivery free on lots above ₹10,000.</p>
          </div>
        </div>
      </Card>

      <div className="text-center mt-10 flex flex-wrap gap-3 justify-center">
        <Link to="/farmer/register"><Button size="lg">Start as Farmer</Button></Link>
        <Link to="/trader/verify"><Button size="lg" variant="dark">Start as Trader</Button></Link>
      </div>
    </div>
  );
}
