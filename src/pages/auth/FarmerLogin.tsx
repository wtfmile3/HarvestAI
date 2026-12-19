import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Phone, ArrowRight, Sprout, Globe, ChevronDown, PlayCircle } from 'lucide-react';
import { usePageTitle, Card, Button, Input, Field, Badge } from '../../components/ui';
import { useStore } from '../../lib/store';
import { useI18n, LANGS } from '../../lib/i18n';
import type { Lang } from '../../lib/types';

export default function FarmerLogin() {
  usePageTitle('Farmer Login');
  const navigate = useNavigate();
  const { loginDemoFarmer, toast } = useStore();
  const { lang, setLang, t } = useI18n();
  const [langOpen, setLangOpen] = useState(false);
  const [phone, setPhone] = useState('');

  const sendOtp = () => {
    if (phone.replace(/\D/g, '').length !== 10) {
      toast('Please enter a valid 10-digit mobile number', 'error');
      return;
    }
    toast(t('otpSent'));
    navigate('/farmer/otp', { state: { phone } });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-brand-50 to-stone-50">
      <div className="max-w-md w-full mx-auto px-4 py-10 flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center"><Sprout size={18} /></span>
            <span className="text-lg font-extrabold">Agri<span className="text-brand-600">Bulk</span></span>
          </Link>
          <div className="relative">
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-gray-200 text-sm font-semibold"
            >
              <Globe size={15} className="text-brand-600" />
              {LANGS.find((l) => l.code === lang)?.native}
              <ChevronDown size={13} />
            </button>
            {langOpen && (
              <div className="absolute right-0 mt-2 w-44 bg-white rounded-xl border border-gray-100 shadow-pop py-1.5 z-50">
                {LANGS.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => { setLang(l.code as Lang); setLangOpen(false); }}
                    className={`w-full text-left px-4 py-2.5 text-sm hover:bg-brand-50 ${lang === l.code ? 'text-brand-700 font-bold' : 'text-gray-700'}`}
                  >
                    {l.native} <span className="text-xs text-gray-400">{l.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <Card className="p-6 shadow-pop">
          <span className="w-14 h-14 rounded-2xl bg-brand-600 text-white flex items-center justify-center mb-4"><Sprout size={26} /></span>
          <h1 className="text-2xl font-extrabold">{t('login')} — {t('farmer')}</h1>
          <p className="text-sm text-gray-500 mt-1.5 mb-6">
            Enter your mobile number. We'll send a 6-digit code — no passwords to remember.
          </p>

          <div className="space-y-4">
            <Field label="Mobile Number" required>
              <div className="flex">
                <span className="inline-flex items-center px-3.5 rounded-l-xl border border-r-0 border-gray-300 bg-stone-50 text-sm font-bold text-gray-600">
                  +91
                </span>
                <Input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="98765 43210"
                  className="rounded-l-none"
                />
              </div>
            </Field>

            <Button size="xl" full onClick={sendOtp}>
              {t('sendOtp')} <ArrowRight size={20} />
            </Button>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-gray-400 font-semibold">OR</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            <Button
              size="xl"
              variant="secondary"
              full
              onClick={() => {
                loginDemoFarmer();
                navigate('/farmer/dashboard');
              }}
            >
              <PlayCircle size={20} /> {t('demoLogin')} — Ramesh Kumar
            </Button>
          </div>
        </Card>

        <p className="text-center text-sm text-gray-600 mt-6">
          New here? <Link to="/farmer/register" className="font-bold text-brand-700">Create farmer account</Link>
        </p>
        <Link to="/role-selection" className="text-center text-xs text-gray-400 mt-3">← Choose a different role</Link>

        <Badge tone="amber" className="mt-auto self-center mt-8">
          Demo OTP is always 123456
        </Badge>
      </div>
    </div>
  );
}
