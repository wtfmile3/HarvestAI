import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  LayoutGrid,
  IndianRupee,
  ShieldCheck,
  Truck,
  Star,
  TrendingUp,
  Users,
  Wheat,
  Sprout,
  Phone,
  Quote,
} from 'lucide-react';
import { usePageTitle, Button, Card, ProductImage, Badge } from '../../components/ui';
import { useStore } from '../../lib/store';
import { inr, num, inrKg } from '../../lib/format';

export default function Landing() {
  usePageTitle('India\'s Complete-Lot Farm Marketplace');
  const { state } = useStore();
  const navigate = useNavigate();
  const featured = state.products.filter((p) => p.status === 'available').slice(0, 3);

  return (
    <div>
      {/* hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-white to-white">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-brand-100 blur-3xl opacity-60" />
        <div className="max-w-6xl mx-auto px-4 pt-14 pb-16 md:pt-20 md:pb-24 relative">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <Badge tone="green" className="mb-4">
                <Wheat size={12} /> India's first complete-lot mandi
              </Badge>
              <h1 className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight">
                Farm to Business, <span className="text-brand-600">Direct.</span>
              </h1>
              <p className="mt-4 text-lg text-gray-600 leading-relaxed">
                Farmers list their harvest in bulk. Traders buy the entire lot at transparent per-kg prices — no
                middlemen, no partial buying, fair deals in ₹.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Link to="/role-selection" className="sm:w-auto">
                  <Button size="xl" className="w-full sm:w-auto" onClick={() => {}}>
                    Get Started <ArrowRight size={20} />
                  </Button>
                </Link>
                <Link to="/demo">
                  <Button size="xl" variant="secondary" className="w-full sm:w-auto">
                    <LayoutGrid size={18} /> Explore All 50 Screens
                  </Button>
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-500">
                <span className="flex items-center gap-1.5"><ShieldCheck size={15} className="text-brand-600" /> Escrow-secured payments</span>
                <span className="flex items-center gap-1.5"><Truck size={15} className="text-brand-600" /> Pickup & transport included</span>
                <span className="flex items-center gap-1.5"><IndianRupee size={15} className="text-brand-600" /> 100% INR pricing</span>
              </div>
            </div>
            <div className="relative hidden md:block">
              <div className="grid grid-cols-2 gap-4">
                {featured.map((p, i) => (
                  <Card
                    key={p.id}
                    className={`p-4 ${i === 1 ? 'translate-y-6' : ''}`}
                    onClick={() => navigate('/trader/marketplace')}
                  >
                    <ProductImage emoji={p.emoji} image={p.image} seed={p.id} size="md" className="mb-3" />
                    <div className="font-bold text-sm">{p.name}</div>
                    <div className="text-xs text-gray-500 mb-2">{p.location}</div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-brand-700">{inrKg(p.pricePerKg)}</span>
                      <span className="text-gray-400">{num(p.qtyKg)} kg</span>
                    </div>
                  </Card>
                ))}
              </div>
              <Card className="absolute -bottom-6 left-6 right-6 p-4 flex items-center gap-3 shadow-pop">
                <span className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">₹</span>
                <div className="text-xs">
                  <div className="font-bold text-gray-900">Tomato mandi rate today</div>
                  <div className="text-gray-500">₹25/kg in Nashik · +6% vs last week</div>
                </div>
                <TrendingUp size={18} className="text-emerald-600 ml-auto" />
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* role CTAs */}
      <section className="max-w-6xl mx-auto px-4 py-14">
        <div className="grid md:grid-cols-2 gap-5">
          <Card className="p-7 border-2 border-brand-100 hover:border-brand-300 transition-colors">
            <span className="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center mb-4"><Sprout size={22} /></span>
            <h3 className="text-xl font-bold">I am a Farmer</h3>
            <p className="text-sm text-gray-500 mt-2 mb-5">
              Sell your entire harvest in one click. Get buyer offers, track payments in ₹ and book transport — all in
              your language.
            </p>
            <Link to="/farmer/login">
              <Button size="lg" full>Continue as Farmer <ArrowRight size={18} /></Button>
            </Link>
          </Card>
          <Card className="p-7 hover:border-brand-300 transition-colors">
            <span className="w-12 h-12 rounded-2xl bg-gray-900 text-white flex items-center justify-center mb-4"><IndianRupee size={22} /></span>
            <h3 className="text-xl font-bold">I am a Trader</h3>
            <p className="text-sm text-gray-500 mt-2 mb-5">
              Source complete lots directly from verified farmers. Compare grades, lock prices and track deliveries to
              your mandi.
            </p>
            <Link to="/trader/login">
              <Button size="lg" variant="dark" full>Continue as Trader <ArrowRight size={18} /></Button>
            </Link>
          </Card>
        </div>
      </section>

      {/* stats */}
      <section className="bg-gray-900 text-white">
        <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { v: '12,400+', l: 'Verified Farmers' },
            { v: '3,150', l: 'Wholesale Traders' },
            { v: '48,000 T', l: 'Produce Traded' },
            { v: '₹96 Cr', l: 'Paid to Farmers' },
          ].map((s) => (
            <div key={s.l}>
              <div className="text-3xl md:text-4xl font-extrabold text-brand-400">{s.v}</div>
              <div className="text-xs md:text-sm text-gray-400 mt-1">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* how it works teaser */}
      <section className="max-w-6xl mx-auto px-4 py-14">
        <h2 className="text-2xl md:text-3xl font-bold text-center">How AgriBulk works</h2>
        <p className="text-center text-gray-500 mt-2 mb-10">Three steps. Zero middlemen. Fair prices in ₹.</p>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { icon: Sprout, t: 'Farmer lists the lot', d: 'Photo, weight, grade and per-kg price. One lot = one listing, complete purchase only.' },
            { icon: IndianRupee, t: 'Trader buys the full lot', d: 'Transparent per-kg pricing with complete lot value shown upfront. Escrow secures the deal.' },
            { icon: Truck, t: 'Pickup & payment', d: 'AgriBulk arranges transport. Money reaches the farmer within 48 hours of pickup.' },
          ].map((s, i) => (
            <Card key={s.t} className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center"><s.icon size={20} /></span>
                <span className="text-xs font-bold text-brand-600">STEP {i + 1}</span>
              </div>
              <h4 className="font-bold mb-1.5">{s.t}</h4>
              <p className="text-sm text-gray-500">{s.d}</p>
            </Card>
          ))}
        </div>
        <div className="text-center mt-8">
          <Link to="/how-it-works">
            <Button variant="secondary" size="lg">See the full journey</Button>
          </Link>
        </div>
      </section>

      {/* testimonial */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="grid md:grid-cols-2 gap-5">
          <Card className="p-6">
            <Quote size={22} className="text-brand-300 mb-3" />
            <p className="text-gray-700 text-sm leading-relaxed">
              "I sold my entire 5,000 kg Ponni rice lot in two days — at ₹42/kg against ₹36 at the local mandi. That's
              <b> ₹30,000 more</b> in my pocket."
            </p>
            <div className="flex items-center gap-3 mt-4">
              <span className="w-10 h-10 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold">R</span>
              <div>
                <div className="text-sm font-bold">Ramesh Kumar</div>
                <div className="text-xs text-gray-500">Farmer · Thanjavur, Tamil Nadu</div>
              </div>
              <div className="ml-auto flex text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={13} className="fill-current" />)}
              </div>
            </div>
          </Card>
          <Card className="p-6">
            <Quote size={22} className="text-brand-300 mb-3" />
            <p className="text-gray-700 text-sm leading-relaxed">
              "No more haggling crate by crate at 4 AM. I buy complete tomato lots from Nashik farmers and know the
              exact ₹ cost before pickup."
            </p>
            <div className="flex items-center gap-3 mt-4">
              <span className="w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center font-bold">V</span>
              <div>
                <div className="text-sm font-bold">Vijay Kumar</div>
                <div className="text-xs text-gray-500">Trader · Koyambedu Market, Chennai</div>
              </div>
              <div className="ml-auto flex text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={13} className="fill-current" />)}
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* final CTA */}
      <section className="max-w-6xl mx-auto px-4 pb-4">
        <div className="rounded-3xl bg-gradient-to-r from-brand-700 to-emerald-600 text-white p-8 md:p-12 text-center relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/10" />
          <h2 className="text-2xl md:text-4xl font-extrabold">Ready to trade the fair way?</h2>
          <p className="text-emerald-100 mt-3 max-w-xl mx-auto text-sm md:text-base">
            Join thousands of farmers and traders moving produce directly. Every price in Indian Rupees. Every lot bought complete.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/farmer/register">
              <Button size="lg" className="bg-white text-brand-800 hover:bg-emerald-50 w-full sm:w-auto">
                <Sprout size={17} /> Farmer Sign Up
              </Button>
            </Link>
            <Link to="/trader/verify">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                <Users size={17} /> Verify Your Business
              </Button>
            </Link>
            <Link to="/contact">
              <Button size="lg" variant="ghost" className="text-white hover:bg-white/10 w-full sm:w-auto">
                <Phone size={17} /> Talk to Us
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
