import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, Sprout, ArrowRight, RotateCcw } from 'lucide-react';
import { usePageTitle, Card, Button, Badge } from '../../components/ui';
import { useStore } from '../../lib/store';
import { useI18n } from '../../lib/i18n';

export default function FarmerOtp() {
  usePageTitle('Verify OTP');
  const navigate = useNavigate();
  const location = useLocation();
  const { loginFarmerPhone, toast } = useStore();
  const { t } = useI18n();
  const phone = (location.state as { phone?: string } | null)?.phone || '9876543210';
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [seconds, setSeconds] = useState(30);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const setDigit = (i: number, v: string) => {
    const clean = v.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[i] = clean;
    setDigits(next);
    if (clean && i < 5) refs.current[i + 1]?.focus();
  };

  const verify = () => {
    const code = digits.join('');
    if (code.length !== 6) {
      toast('Please enter all 6 digits', 'error');
      return;
    }
    if (code !== '123456') {
      toast('Invalid OTP. Demo code is 123456', 'error');
      return;
    }
    loginFarmerPhone(phone);
    navigate('/farmer/dashboard');
  };

  const filled = digits.every((d) => d !== '');

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-brand-50 to-stone-50">
      <div className="max-w-md w-full mx-auto px-4 py-10 flex-1 flex flex-col">
        <Link to="/farmer/login" className="flex items-center gap-2 mb-8">
          <span className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center"><Sprout size={18} /></span>
          <span className="text-lg font-extrabold">Agri<span className="text-brand-600">Bulk</span></span>
        </Link>

        <Card className="p-6 shadow-pop">
          <span className="w-14 h-14 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center mb-4"><ShieldCheck size={26} /></span>
          <h1 className="text-2xl font-extrabold">{t('verifyOtp')}</h1>
          <p className="text-sm text-gray-500 mt-2 mb-6">
            {t('otpSent')} — <b className="text-gray-800">+91 {phone.slice(0, 5)} {phone.slice(5)}</b>
          </p>

          <div className="flex gap-2 justify-between mb-6">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => { refs.current[i] = el; }}
                value={d}
                onChange={(e) => setDigit(i, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus();
                }}
                inputMode="numeric"
                maxLength={1}
                className="w-12 h-14 text-center text-2xl font-extrabold rounded-xl border-2 border-gray-200 focus:border-brand-500 focus:outline-none"
              />
            ))}
          </div>

          <Button size="xl" full disabled={!filled} onClick={verify}>
            {t('verifyOtp')} <ArrowRight size={20} />
          </Button>

          <div className="text-center mt-5">
            {seconds > 0 ? (
              <span className="text-sm text-gray-400">Resend code in <b className="text-gray-600">{seconds}s</b></span>
            ) : (
              <button onClick={() => { setSeconds(30); toast('New OTP sent (demo: 123456)', 'info'); }} className="text-sm font-bold text-brand-700 inline-flex items-center gap-1.5">
                <RotateCcw size={14} /> {t('resend')} OTP
              </button>
            )}
          </div>
        </Card>

        <Badge tone="amber" className="self-center mt-8">Demo OTP is always 123456</Badge>
      </div>
    </div>
  );
}
