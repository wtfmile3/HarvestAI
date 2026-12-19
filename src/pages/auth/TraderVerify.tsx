import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, ShieldCheck, ArrowRight, FileCheck, BadgeCheck, Loader2 } from 'lucide-react';
import { usePageTitle, Card, Button, Input, Select, Field, Badge } from '../../components/ui';
import { useStore } from '../../lib/store';
import { INDIAN_STATES } from '../../lib/seed';

type Step = 'form' | 'checking' | 'done';

export default function TraderVerify() {
  usePageTitle('Trader Verification');
  const navigate = useNavigate();
  const { loginTrader, toast } = useStore();
  const [step, setStep] = useState<Step>('form');
  const [progress, setProgress] = useState(0);
  const [form, setForm] = useState({
    business: '',
    owner: '',
    phone: '',
    gstin: '',
    pan: '',
    city: '',
    state: 'Tamil Nadu',
  });

  const startVerification = () => {
    if (!form.business.trim() || form.gstin.trim().length < 10 || form.pan.trim().length < 5) {
      toast('Enter business name, GSTIN (15 char) and PAN', 'error');
      return;
    }
    setStep('checking');
    const checks = ['Validating GSTIN…', 'Matching PAN…', 'Checking market yard licence…', 'Creating trader account…'];
    let i = 0;
    const tick = () => {
      i += 1;
      setProgress(i);
      if (i < 4) setTimeout(tick, 700);
      else {
        setStep('done');
        toast('Business verified successfully');
      }
    };
    setTimeout(tick, 700);
  };

  const checks = ['Validating GSTIN', 'Matching PAN', 'Market yard licence', 'Creating account'];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-100 to-stone-50">
      <div className="max-w-lg w-full mx-auto px-4 py-10 flex-1">
        <Link to="/" className="flex items-center gap-2 mb-8">
          <span className="w-9 h-9 rounded-xl bg-gray-900 text-white flex items-center justify-center"><Building2 size={18} /></span>
          <span className="text-lg font-extrabold">Agri<span className="text-brand-600">Bulk</span> <span className="text-xs text-gray-400 font-semibold">TRADER PORTAL</span></span>
        </Link>

        {step === 'form' && (
          <Card className="p-6 shadow-pop">
            <span className="w-14 h-14 rounded-2xl bg-gray-900 text-white flex items-center justify-center mb-4"><ShieldCheck size={24} /></span>
            <h1 className="text-2xl font-extrabold">Verify Your Business</h1>
            <p className="text-sm text-gray-500 mt-1.5 mb-6">
              One-time GST verification unlocks wholesale complete-lot buying.
            </p>
            <div className="space-y-4">
              <Field label="Business / Firm Name" required>
                <Input value={form.business} onChange={(e) => setForm({ ...form, business: e.target.value })} placeholder="Kumar Wholesale Traders" />
              </Field>
              <Field label="Owner Name" required>
                <Input value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} placeholder="Vijay Kumar" />
              </Field>
              <Field label="Mobile Number" required>
                <Input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
                  placeholder="98450 12345"
                />
              </Field>
              <Field label="GSTIN" required hint="15 characters, e.g. 33ABCDE1234F1Z5">
                <Input value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })} placeholder="33ABCDE1234F1Z5" maxLength={15} />
              </Field>
              <Field label="PAN" required hint="10 characters">
                <Input value={form.pan} onChange={(e) => setForm({ ...form, pan: e.target.value.toUpperCase() })} placeholder="ABCDE1234F" maxLength={10} />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="City / Market" required>
                  <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Chennai (Koyambedu)" />
                </Field>
                <Field label="State" required>
                  <Select value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })}>
                    {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
                  </Select>
                </Field>
              </div>
              <Button size="xl" full onClick={startVerification}>
                Verify & Create Account <ArrowRight size={20} />
              </Button>
            </div>
            <p className="text-center text-sm text-gray-600 mt-6">
              Already verified? <Link to="/trader/login" className="font-bold text-brand-700">Login</Link>
            </p>
          </Card>
        )}

        {step === 'checking' && (
          <Card className="p-8">
            <div className="text-center mb-6">
              <Loader2 size={44} className="text-brand-600 mx-auto animate-spin" />
              <h2 className="font-extrabold text-xl mt-4">Verifying {form.business}</h2>
              <p className="text-sm text-gray-500">This usually takes under a minute. (Simulated)</p>
            </div>
            <div className="space-y-3">
              {checks.map((c, i) => (
                <div key={c} className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${i < progress ? 'border-brand-200 bg-brand-50' : 'border-gray-100 bg-stone-50'}`}>
                  {i < progress ? <BadgeCheck size={18} className="text-brand-600" /> : <Loader2 size={16} className="text-gray-300 animate-spin" />}
                  <span className={`text-sm font-semibold ${i < progress ? 'text-brand-800' : 'text-gray-400'}`}>{c}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {step === 'done' && (
          <Card className="p-8 text-center shadow-pop">
            <span className="w-20 h-20 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center mx-auto mb-5 animate-pop">
              <FileCheck size={40} />
            </span>
            <h1 className="text-2xl font-extrabold">You're verified! 🎉</h1>
            <p className="text-sm text-gray-500 mt-2 mb-6">
              {form.business} is now a verified AgriBulk trader. GSTIN {form.gstin} accepted.
            </p>
            <div className="bg-stone-50 rounded-xl p-4 text-left text-sm space-y-2 mb-6">
              <div className="flex justify-between"><span className="text-gray-500">Credit line offered</span><b>₹5,00,000</b></div>
              <div className="flex justify-between"><span className="text-gray-500">Platform fee</span><b>1.5% per lot</b></div>
              <div className="flex justify-between"><span className="text-gray-500">Delivery</span><b>Free above ₹10,000</b></div>
            </div>
            <Button
              size="xl"
              full
              onClick={() => {
                loginTrader();
                navigate('/trader/dashboard');
              }}
            >
              Enter Trader Portal <ArrowRight size={20} />
            </Button>
          </Card>
        )}

        <Badge tone="blue" className="block text-center mt-8">
          Demo verification — no real GST API is called
        </Badge>
      </div>
    </div>
  );
}
