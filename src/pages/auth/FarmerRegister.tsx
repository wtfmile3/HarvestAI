import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout, ArrowRight, Check } from 'lucide-react';
import { usePageTitle, Card, Button, Input, Select, Field, Chip } from '../../components/ui';
import { useStore } from '../../lib/store';
import { useI18n } from '../../lib/i18n';
import { INDIAN_STATES } from '../../lib/seed';

const CROP_OPTIONS = ['Ponni Rice', 'Tomato', 'Onion', 'Coconut', 'Banana', 'Wheat', 'Cotton', 'Turmeric', 'Chilli', 'Mango', 'Groundnut', 'Maize'];

export default function FarmerRegister() {
  usePageTitle('Farmer Registration');
  const navigate = useNavigate();
  const { registerFarmer, toast } = useStore();
  const { t } = useI18n();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    village: '',
    district: '',
    state: 'Tamil Nadu',
    landAcres: 2,
    crops: [] as string[],
    agree: false,
  });

  const toggleCrop = (c: string) =>
    setForm((f) => ({
      ...f,
      crops: f.crops.includes(c) ? f.crops.filter((x) => x !== c) : f.crops.length < 6 ? [...f.crops, c] : f.crops,
    }));

  const submit = () => {
    if (!form.name.trim() || form.phone.length !== 10 || !form.village.trim() || !form.district.trim()) {
      toast('Please fill name, valid phone, village and district', 'error');
      return;
    }
    if (!form.agree) {
      toast('Please accept the farmer terms', 'error');
      return;
    }
    registerFarmer({ ...form, landAcres: Number(form.landAcres) || 1 });
    navigate('/farmer/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-brand-50 to-stone-50">
      <div className="max-w-lg w-full mx-auto px-4 py-10 flex-1">
        <Link to="/" className="flex items-center gap-2 mb-8">
          <span className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center"><Sprout size={18} /></span>
          <span className="text-lg font-extrabold">Agri<span className="text-brand-600">Bulk</span></span>
        </Link>

        <Card className="p-6 shadow-pop">
          <h1 className="text-2xl font-extrabold">{t('register')} — {t('farmer')}</h1>
          <p className="text-sm text-gray-500 mt-1.5 mb-6">
            Takes 2 minutes. No paperwork — just your name, phone and village.
          </p>

          <div className="space-y-4">
            <Field label="Full Name" required>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ramesh Kumar" />
            </Field>

            <Field label="Mobile Number" required hint="Used for buyer offers and payment updates">
              <div className="flex">
                <span className="inline-flex items-center px-3.5 rounded-l-xl border border-r-0 border-gray-300 bg-stone-50 text-sm font-bold text-gray-600">+91</span>
                <Input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
                  placeholder="98765 43210"
                  className="rounded-l-none"
                />
              </div>
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Village" required>
                <Input value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} placeholder="Orathanadu" />
              </Field>
              <Field label="District" required>
                <Input value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} placeholder="Thanjavur" />
              </Field>
            </div>

            <Field label="State" required>
              <Select value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })}>
                {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
              </Select>
            </Field>

            <Field label="Land Size (acres)">
              <Input
                type="number"
                min={0.5}
                step={0.5}
                value={form.landAcres}
                onChange={(e) => setForm({ ...form, landAcres: Number(e.target.value) })}
              />
            </Field>

            <Field label="Main Crops (choose up to 6)" hint="Traders see this to find you faster">
              <div className="flex flex-wrap gap-2 pt-1">
                {CROP_OPTIONS.map((c) => (
                  <Chip key={c} active={form.crops.includes(c)} onClick={() => toggleCrop(c)}>
                    {form.crops.includes(c) && <Check size={11} className="inline mr-1" />}
                    {c}
                  </Chip>
                ))}
              </div>
            </Field>

            <label className="flex items-start gap-2.5 text-sm text-gray-600 cursor-pointer pt-2">
              <input
                type="checkbox"
                checked={form.agree}
                onChange={(e) => setForm({ ...form, agree: e.target.checked })}
                className="mt-0.5 w-4 h-4 accent-emerald-600"
              />
              <span>
                I agree to AgriBulk's farmer terms: complete-lot selling, escrow payments and honest grading.
              </span>
            </label>

            <Button size="xl" full onClick={submit}>
              {t('register')} <ArrowRight size={20} />
            </Button>
          </div>
        </Card>

        <p className="text-center text-sm text-gray-600 mt-6">
          Already selling? <Link to="/farmer/login" className="font-bold text-brand-700">{t('login')}</Link>
        </p>
      </div>
    </div>
  );
}
