import React from 'react';
import { Link } from 'react-router-dom';
import { Target, Eye, HeartHandshake, Star, MapPin, Sprout, ShieldCheck, IndianRupee } from 'lucide-react';
import { usePageTitle, Card, Badge, Button } from '../../components/ui';

export default function About() {
  usePageTitle('About Us');

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <Badge tone="green" className="mb-4"><Sprout size={12} /> Our Story</Badge>
      <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight max-w-3xl">
        We're removing the middlemen between India's farms and its markets.
      </h1>
      <p className="mt-5 text-lg text-gray-600 max-w-3xl leading-relaxed">
        AgriBulk started in Thanjavur's paddy belt with one question: why does a farmer who sells tomatoes at ₹25/kg
        watch the same tomatoes retail at ₹60? Our answer — let traders buy <b>complete lots</b> directly, with
        transparent per-kg pricing in ₹, escrow payments and arranged transport.
      </p>

      <div className="grid md:grid-cols-3 gap-5 mt-10">
        <Card className="p-6">
          <span className="w-11 h-11 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center mb-4"><Target size={20} /></span>
          <h3 className="font-bold mb-2">Our Mission</h3>
          <p className="text-sm text-gray-500">
            Put ₹0.30 of every ₹1 the consumer spends back into the farmer's hands — up from ₹0.15 in today's supply chain.
          </p>
        </Card>
        <Card className="p-6">
          <span className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4"><Eye size={20} /></span>
          <h3 className="font-bold mb-2">Our Vision</h3>
          <p className="text-sm text-gray-500">
            A wholesale mandi in every farmer's pocket — in their own language, with voice guidance, by 2030.
          </p>
        </Card>
        <Card className="p-6">
          <span className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mb-4"><HeartHandshake size={20} /></span>
          <h3 className="font-bold mb-2">Our Values</h3>
          <p className="text-sm text-gray-500">
            Complete-lot honesty (no cherry-picking), INR-only transparent pricing, and farmer-first design.
          </p>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-5 mt-12">
        <Card className="p-7">
          <h3 className="text-xl font-bold mb-4">The problem we solve</h3>
          <ul className="space-y-3 text-sm text-gray-600">
            <li className="flex gap-2.5"><span className="text-red-500 font-bold">✗</span> Farmers sell small quantities to agents at distress prices</li>
            <li className="flex gap-2.5"><span className="text-red-500 font-bold">✗</span> Traders waste hours negotiating crate-by-crate at 4 AM</li>
            <li className="flex gap-2.5"><span className="text-red-500 font-bold">✗</span> 6–8 layers of commission between farm and retail</li>
            <li className="flex gap-2.5"><span className="text-brand-600 font-bold">✓</span> AgriBulk: one lot, one price, one pickup, direct payment</li>
          </ul>
        </Card>
        <Card className="p-7">
          <h3 className="text-xl font-bold mb-4">Impact so far</h3>
          <div className="grid grid-cols-2 gap-4">
            {[
              { v: '+31%', l: 'Average farmer realisation' },
              { v: '48 hrs', l: 'Payment turnaround' },
              { v: '6,200', l: 'Lots delivered' },
              { v: '11 states', l: 'Coverage' },
            ].map((s) => (
              <div key={s.l} className="bg-stone-50 rounded-xl p-4">
                <div className="text-2xl font-extrabold text-brand-700">{s.v}</div>
                <div className="text-xs text-gray-500 mt-1">{s.l}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <h2 className="text-2xl font-bold mt-14 mb-6">Team AgriBulk</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {[
          { n: 'Arjun Selvam', r: 'Co-founder · Agri Ops', c: 'bg-brand-600' },
          { n: 'Priya Nair', r: 'Co-founder · Product', c: 'bg-amber-500' },
          { n: 'Karthik Iyer', r: 'Engineering Lead', c: 'bg-blue-600' },
          { n: 'Divya Reddy', r: 'Farmer Success', c: 'bg-purple-600' },
        ].map((m) => (
          <Card key={m.n} className="p-5 text-center">
            <div className={`w-16 h-16 mx-auto rounded-2xl ${m.c} text-white flex items-center justify-center text-xl font-extrabold mb-3`}>
              {m.n.split(' ').map((w) => w[0]).join('')}
            </div>
            <div className="font-bold text-sm">{m.n}</div>
            <div className="text-xs text-gray-500 mt-0.5">{m.r}</div>
          </Card>
        ))}
      </div>

      <div className="mt-14 rounded-3xl bg-brand-700 text-white p-8 text-center">
        <div className="flex items-center justify-center gap-2 text-brand-200 text-sm font-semibold mb-3">
          <MapPin size={15} /> Thanjavur · Nashik · Guntur · Ludhiana
        </div>
        <h3 className="text-2xl font-extrabold">Experience the platform yourself</h3>
        <p className="text-emerald-100 text-sm mt-2">Explore both farmer and trader journeys with one tap demo logins.</p>
        <div className="mt-6 flex flex-wrap gap-3 justify-center">
          <Link to="/demo"><Button variant="secondary">Open Demo Directory</Button></Link>
          <Link to="/role-selection"><Button className="bg-white text-brand-800 hover:bg-emerald-50">Choose a Role</Button></Link>
        </div>
      </div>
    </div>
  );
}
