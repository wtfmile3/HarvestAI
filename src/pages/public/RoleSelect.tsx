import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout, IndianRupee, ArrowRight, LayoutGrid, Check, Globe, Volume2 } from 'lucide-react';
import { usePageTitle, Card, Button, Badge } from '../../components/ui';
import { useStore } from '../../lib/store';
import { useI18n } from '../../lib/i18n';

export default function RoleSelect() {
  usePageTitle('Choose Your Role');
  const navigate = useNavigate();
  const { state, loginDemoFarmer, loginDemoTrader } = useStore();
  const { lang } = useI18n();

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="text-center mb-10">
        <Badge tone="green" className="mb-3"><Globe size={12} /> Available in 7 Indian languages</Badge>
        <h1 className="text-3xl md:text-4xl font-extrabold">Who are you today?</h1>
        <p className="text-gray-600 mt-3">
          Pick a role to continue. Demo logins let you explore everything instantly — no real OTP or payment needed.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-7 border-2 border-brand-200 flex flex-col">
          <span className="w-14 h-14 rounded-2xl bg-brand-600 text-white flex items-center justify-center mb-4"><Sprout size={26} /></span>
          <h2 className="text-2xl font-bold">Farmer</h2>
          <p className="text-sm text-gray-500 mt-2 mb-5">
            Simple words, big buttons, voice guidance. Sell lots, track offers, earnings and weather.
          </p>
          <ul className="space-y-2.5 text-sm text-gray-700 mb-6">
            {['Sell Your Produce in 2 minutes', 'Buyer Offers & My Orders', 'My Earnings in ₹ with withdrawals', 'Voice guidance in Tamil, Hindi, Telugu…'].map((f) => (
              <li key={f} className="flex items-center gap-2"><Check size={16} className="text-brand-600 shrink-0" /> {f}</li>
            ))}
          </ul>
          <div className="mt-auto space-y-2.5">
            <Button size="lg" full onClick={() => navigate('/farmer/login')}>Continue as Farmer <ArrowRight size={18} /></Button>
            <Button
              size="lg"
              variant="secondary"
              full
              onClick={() => {
                loginDemoFarmer();
                navigate('/farmer/dashboard');
              }}
            >
              <Volume2 size={16} /> Instant Demo Login (Ramesh, Thanjavur)
            </Button>
          </div>
        </Card>

        <Card className="p-7 flex flex-col">
          <span className="w-14 h-14 rounded-2xl bg-gray-900 text-white flex items-center justify-center mb-4"><IndianRupee size={26} /></span>
          <h2 className="text-2xl font-bold">Trader</h2>
          <p className="text-sm text-gray-500 mt-2 mb-5">
            A professional wholesale portal. Browse lots, compare mandi prices, buy complete stock.
          </p>
          <ul className="space-y-2.5 text-sm text-gray-700 mb-6">
            {['Wholesale marketplace with search & filters', 'Complete-lot buying — full stock, upfront ₹ value', 'Cart, checkout, UPI/card/credit payment', 'Order tracking & contract farming'].map((f) => (
              <li key={f} className="flex items-center gap-2"><Check size={16} className="text-gray-900 shrink-0" /> {f}</li>
            ))}
          </ul>
          <div className="mt-auto space-y-2.5">
            <Button size="lg" variant="dark" full onClick={() => navigate('/trader/login')}>Continue as Trader <ArrowRight size={18} /></Button>
            <Button
              size="lg"
              variant="secondary"
              full
              onClick={() => {
                loginDemoTrader();
                navigate('/trader/dashboard');
              }}
            >
              <LayoutGrid size={16} /> Instant Demo Login (Kumar Traders, Chennai)
            </Button>
          </div>
        </Card>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to="/demo">
          <Button variant="ghost">Explore all 50 screens as a judge →</Button>
        </Link>
        {state.auth.role && (
          <span className="text-xs text-gray-500">
            Signed in as <b>{state.auth.role}</b> · language: {lang}
          </span>
        )}
      </div>
    </div>
  );
}
